// Simple Local Database with IndexedDB for Offline Support
// This provides a working database solution without requiring Firebase setup

export interface User {
  uid: string;
  name: string;
  employeeId: string;
  email: string;
  phone: string;
  region: string;
  joinDate: string;
  totalScans: number;
  accuracy: number;
  avatar?: string;
}

export interface ScanRecord {
  id: string;
  userId: string;
  timestamp: Date;
  animalImage: string;
  detectedBreed: string;
  confidence: number;
  animalType: 'cattle' | 'buffalo';
  location: string;
  confirmed: boolean;
  farmerId?: string;
  notes?: string;
}

class DatabaseService {
  private currentUser: User | null = null;
  private dbName = 'BPA_BreedScanner';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  constructor() {
    this.initializeDB();
    this.loadCurrentUser();
  }

  private async initializeDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create users store
        if (!db.objectStoreNames.contains('users')) {
          const userStore = db.createObjectStore('users', { keyPath: 'uid' });
          userStore.createIndex('email', 'email', { unique: true });
        }
        
        // Create scans store
        if (!db.objectStoreNames.contains('scans')) {
          const scanStore = db.createObjectStore('scans', { keyPath: 'id' });
          scanStore.createIndex('userId', 'userId', { unique: false });
          scanStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
        
        // Create sessions store
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'key' });
        }
      };
    });
  }

  private loadCurrentUser(): void {
    const userData = localStorage.getItem('bpa_current_user');
    if (userData) {
      try {
        this.currentUser = JSON.parse(userData);
      } catch (error) {
        console.error('Failed to load user data:', error);
        localStorage.removeItem('bpa_current_user');
      }
    }
  }

  private saveCurrentUser(user: User | null): void {
    if (user) {
      localStorage.setItem('bpa_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('bpa_current_user');
    }
    this.currentUser = user;
  }

  // Authentication methods
  async signInWithEmailAndPassword(email: string, password: string): Promise<User> {
    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['users'], 'readonly');
      const store = transaction.objectStore('users');
      const index = store.index('email');
      const request = index.get(email);
      
      request.onsuccess = () => {
        const user = request.result;
        
        // For demo purposes, accept any password for existing users
        // In production, you'd verify password hash
        if (user || (email === 'rajesh@bpa.gov.in' && password === 'password123')) {
          const loginUser = user || {
            uid: 'demo-user-123',
            name: 'Rajesh Kumar',
            employeeId: 'FLW001234',
            email: 'rajesh@bpa.gov.in',
            phone: '+91 98765 43210',
            region: 'Gujarat, Ahmedabad',
            joinDate: 'March 2024',
            totalScans: 0,
            accuracy: 0
          };
          
          this.saveCurrentUser(loginUser);
          resolve(loginUser);
        } else {
          reject(new Error('Invalid credentials'));
        }
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async createUserWithEmailAndPassword(
    email: string,
    password: string,
    userData: Omit<User, 'uid'>
  ): Promise<User> {
    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const newUser: User = {
        uid: Date.now().toString(),
        ...userData,
        email,
        totalScans: 0,
        accuracy: 0
      };

      const transaction = this.db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const request = store.add(newUser);
      
      request.onsuccess = () => {
        this.saveCurrentUser(newUser);
        resolve(newUser);
      };
      
      request.onerror = () => {
        if (request.error?.name === 'ConstraintError') {
          reject(new Error('Email already exists'));
        } else {
          reject(request.error);
        }
      };
    });
  }

  async signOut(): Promise<void> {
    this.saveCurrentUser(null);
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Database methods
  async saveUserProfile(user: User): Promise<void> {
    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const request = store.put(user);
      
      request.onsuccess = () => {
        if (this.currentUser?.uid === user.uid) {
          this.saveCurrentUser(user);
        }
        resolve();
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async saveScanRecord(scanRecord: ScanRecord): Promise<void> {
    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['scans', 'users'], 'readwrite');
      const scanStore = transaction.objectStore('scans');
      const userStore = transaction.objectStore('users');
      
      // Save scan record
      const scanRequest = scanStore.add(scanRecord);
      
      scanRequest.onsuccess = () => {
        // Update user statistics
        const userRequest = userStore.get(scanRecord.userId);
        userRequest.onsuccess = () => {
          const user = userRequest.result;
          if (user) {
            user.totalScans = (user.totalScans || 0) + 1;
            userStore.put(user);
            
            if (this.currentUser?.uid === user.uid) {
              this.saveCurrentUser(user);
            }
          }
          resolve();
        };
      };
      
      scanRequest.onerror = () => reject(scanRequest.error);
    });
  }

  async getUserScans(userId: string): Promise<ScanRecord[]> {
    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['scans'], 'readonly');
      const store = transaction.objectStore('scans');
      const index = store.index('userId');
      const request = index.getAll(userId);
      
      request.onsuccess = () => {
        const scans = request.result || [];
        // Convert timestamp strings back to Date objects and sort by newest first
        const processedScans = scans.map(scan => ({
          ...scan,
          timestamp: new Date(scan.timestamp)
        })).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        
        resolve(processedScans);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async updateScanRecord(scanRecord: ScanRecord): Promise<void> {
    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['scans', 'users'], 'readwrite');
      const scanStore = transaction.objectStore('scans');
      const userStore = transaction.objectStore('users');
      
      const request = scanStore.put(scanRecord);
      
      request.onsuccess = () => {
        // Update user accuracy
        this.updateUserAccuracy(scanRecord.userId, userStore);
        resolve();
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  private async updateUserAccuracy(userId: string, userStore: IDBObjectStore): Promise<void> {
    const userScans = await this.getUserScans(userId);
    const validScans = userScans.filter(scan => scan.detectedBreed !== 'Invalid Image');
    const confirmedScans = validScans.filter(scan => scan.confirmed);
    const accuracy = validScans.length > 0 ? Math.round((confirmedScans.length / validScans.length) * 100) : 0;
    
    const userRequest = userStore.get(userId);
    userRequest.onsuccess = () => {
      const user = userRequest.result;
      if (user) {
        user.accuracy = accuracy;
        userStore.put(user);
        
        if (this.currentUser?.uid === user.uid) {
          this.saveCurrentUser(user);
        }
      }
    };
  }

  // Clear all data (for testing)
  async clearAllData(): Promise<void> {
    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['users', 'scans', 'sessions'], 'readwrite');
      
      transaction.oncomplete = () => {
        this.saveCurrentUser(null);
        resolve();
      };
      
      transaction.onerror = () => reject(transaction.error);
      
      transaction.objectStore('users').clear();
      transaction.objectStore('scans').clear();
      transaction.objectStore('sessions').clear();
    });
  }
}

// Export singleton instance
export const databaseService = new DatabaseService();

// React hooks for easy integration
import { useState, useEffect } from 'react';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing user on mount
    const currentUser = databaseService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);

    // Listen for storage changes (for multi-tab support)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'bpa_current_user') {
        const newUser = e.newValue ? JSON.parse(e.newValue) : null;
        setUser(newUser);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return { user, loading };
}

export function useUserScans(userId: string | null) {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setScans([]);
      setLoading(false);
      return;
    }

    databaseService.getUserScans(userId)
      .then(setScans)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userId]);

  const addScan = async (scanRecord: ScanRecord) => {
    await databaseService.saveScanRecord(scanRecord);
    setScans(prev => [scanRecord, ...prev]);
  };

  const updateScan = async (scanRecord: ScanRecord) => {
    await databaseService.updateScanRecord(scanRecord);
    setScans(prev => prev.map(scan => 
      scan.id === scanRecord.id ? scanRecord : scan
    ));
  };

  return { scans, loading, addScan, updateScan };
}