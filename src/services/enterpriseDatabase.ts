// Enterprise Database System with Role-Based Access Control
// Supports Admin, Field Worker, and Local User roles with fraud detection

export type UserRole = 'admin' | 'field_worker' | 'local_user';

export interface User {
  uid: string;
  name: string;
  employeeId?: string; // Only for admin and field workers
  email: string;
  phone: string;
  region: string;
  role: UserRole;
  joinDate: string;
  totalScans: number;
  accuracy: number;
  avatar?: string;
  isActive: boolean;
  createdBy?: string; // Who created this user (for field workers created by admin)
  lastLogin?: Date;
  // Field worker specific
  assignedRegions?: string[];
  verificationCount?: number; // Number of ownerships verified
  fraudScore?: number; // Risk score for fraud detection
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
  // Fraud detection fields
  imageHash?: string; // For duplicate detection
  gpsCoordinates?: { lat: number; lng: number };
  deviceInfo?: string;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
}

export interface AnimalRecord {
  pashuAadharId: string; // Unique ID format: PA-STATE-DISTRICT-YYYYMMDD-XXXX
  ownerName: string;
  ownerPhone: string;
  ownerAadhar: string;
  animalType: 'cattle' | 'buffalo';
  breed: string;
  age: number;
  weight?: number;
  color: string;
  markings?: string;
  verifiedBy: string; // Field worker UID
  verificationDate: Date;
  isActive: boolean;
  location: string;
  animalImage: string;
  scanRecordIds: string[]; // All scan records for this animal
}

export interface FraudDetection {
  id: string;
  userId: string;
  scanIds: string[];
  fraudType: 'duplicate_image' | 'multiple_angles' | 'location_mismatch' | 'time_clustering';
  severity: 'low' | 'medium' | 'high';
  description: string;
  detectedAt: Date;
  reviewed: boolean;
  reviewedBy?: string;
  action?: 'cleared' | 'warning' | 'suspended';
}

class EnterpriseDatabaseService {
  private dbName = 'BPA_Enterprise_DB';
  private dbVersion = 2;
  private db: IDBDatabase | null = null;
  private currentUser: User | null = null;

  constructor() {
    this.initializeDB();
    this.loadCurrentUser();
    this.cleanupUserData();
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
        
        // Users table
        if (!db.objectStoreNames.contains('users')) {
          const userStore = db.createObjectStore('users', { keyPath: 'uid' });
          userStore.createIndex('email', 'email', { unique: true });
          userStore.createIndex('role', 'role', { unique: false });
          userStore.createIndex('employeeId', 'employeeId', { unique: true });
          userStore.createIndex('region', 'region', { unique: false });
        }
        
        // Scans table
        if (!db.objectStoreNames.contains('scans')) {
          const scanStore = db.createObjectStore('scans', { keyPath: 'id' });
          scanStore.createIndex('userId', 'userId', { unique: false });
          scanStore.createIndex('timestamp', 'timestamp', { unique: false });
          scanStore.createIndex('imageHash', 'imageHash', { unique: false });
          scanStore.createIndex('verificationStatus', 'verificationStatus', { unique: false });
        }
        
        // Animal records table
        if (!db.objectStoreNames.contains('animals')) {
          const animalStore = db.createObjectStore('animals', { keyPath: 'pashuAadharId' });
          animalStore.createIndex('ownerPhone', 'ownerPhone', { unique: false });
          animalStore.createIndex('verifiedBy', 'verifiedBy', { unique: false });
          animalStore.createIndex('breed', 'breed', { unique: false });
          animalStore.createIndex('location', 'location', { unique: false });
        }
        
        // Fraud detection table
        if (!db.objectStoreNames.contains('fraudDetection')) {
          const fraudStore = db.createObjectStore('fraudDetection', { keyPath: 'id' });
          fraudStore.createIndex('userId', 'userId', { unique: false });
          fraudStore.createIndex('severity', 'severity', { unique: false });
          fraudStore.createIndex('reviewed', 'reviewed', { unique: false });
        }
        
        // Sessions table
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
        const user = JSON.parse(userData);
        
        // Migrate existing users without role property
        if (user && !user.role) {
          user.role = 'local_user'; // Default role for existing users
          this.saveCurrentUser(user); // Save the updated user
        }
        
        this.currentUser = user;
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
    
    // Emit custom event to notify React components of authentication state change
    window.dispatchEvent(new CustomEvent('bpa_auth_change', { 
      detail: { user } 
    }));
  }

  // Authentication methods
  async signInWithEmailAndPassword(email: string, password: string): Promise<User> {
    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const index = store.index('email');
      const request = index.get(email);
      
      request.onsuccess = () => {
        const user = request.result;
        
        // Demo credentials for different roles
        if (email === 'admin@bpa.gov.in' && password === 'admin123') {
          const adminUser: User = {
            uid: 'admin-001',
            name: 'System Administrator',
            employeeId: 'ADM001',
            email: 'admin@bpa.gov.in',
            phone: '+91 99999 00001',
            region: 'All India',
            role: 'admin',
            joinDate: 'January 2024',
            totalScans: 0,
            accuracy: 100,
            isActive: true
          };
          
          // Save admin user if not exists
          const addRequest = store.put(adminUser);
          addRequest.onsuccess = () => {
            this.saveCurrentUser(adminUser);
            resolve(adminUser);
          };
          return;
        }
        
        if (email === 'rajesh@bpa.gov.in' && password === 'password123') {
          const fieldWorkerUser: User = {
            uid: 'fw-001',
            name: 'Rajesh Kumar',
            employeeId: 'FLW001234',
            email: 'rajesh@bpa.gov.in',
            phone: '+91 98765 43210',
            region: 'Gujarat, Ahmedabad',
            role: 'field_worker',
            joinDate: 'March 2024',
            totalScans: 0,
            accuracy: 0,
            isActive: true,
            assignedRegions: ['Gujarat', 'Rajasthan'],
            verificationCount: 0,
            fraudScore: 0
          };
          
          // Save field worker if not exists
          const addRequest = store.put(fieldWorkerUser);
          addRequest.onsuccess = () => {
            this.saveCurrentUser(fieldWorkerUser);
            resolve(fieldWorkerUser);
          };
          return;
        }
        
        if (user) {
          // Migrate existing users without role property
          if (!user.role) {
            user.role = 'local_user'; // Default role for existing users
          }
          
          // Update last login
          user.lastLogin = new Date();
          store.put(user);
          this.saveCurrentUser(user);
          resolve(user);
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
    userData: Omit<User, 'uid' | 'isActive' | 'totalScans' | 'accuracy'>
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
        accuracy: 0,
        isActive: true,
        lastLogin: new Date()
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

  // Cleanup and migrate user data
  private async cleanupUserData(): Promise<void> {
    try {
      await this.initializeDB();
      
      if (!this.db) return;

      const transaction = this.db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const request = store.getAll();
      
      request.onsuccess = () => {
        const users = request.result || [];
        
        users.forEach(user => {
          let needsUpdate = false;
          
          // Ensure all users have a role
          if (!user.role) {
            user.role = 'local_user';
            needsUpdate = true;
          }
          
          // Ensure all users have required properties
          if (user.totalScans === undefined) {
            user.totalScans = 0;
            needsUpdate = true;
          }
          
          if (user.accuracy === undefined) {
            user.accuracy = 0;
            needsUpdate = true;
          }
          
          if (user.isActive === undefined) {
            user.isActive = true;
            needsUpdate = true;
          }
          
          if (needsUpdate) {
            store.put(user);
          }
        });
      };
    } catch (error) {
      console.error('Failed to cleanup user data:', error);
    }
  }

  // Admin Functions
  async createFieldWorker(
    userData: Omit<User, 'uid' | 'role' | 'isActive' | 'totalScans' | 'accuracy'>,
    createdBy: string
  ): Promise<User> {
    if (!this.currentUser || this.currentUser.role !== 'admin') {
      throw new Error('Unauthorized: Only admins can create field workers');
    }

    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const newFieldWorker: User = {
        uid: Date.now().toString(),
        ...userData,
        role: 'field_worker',
        totalScans: 0,
        accuracy: 0,
        isActive: true,
        createdBy,
        verificationCount: 0,
        fraudScore: 0,
        assignedRegions: userData.region ? [userData.region] : []
      };

      const transaction = this.db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const request = store.add(newFieldWorker);
      
      request.onsuccess = () => resolve(newFieldWorker);
      request.onerror = () => {
        if (request.error?.name === 'ConstraintError') {
          reject(new Error('Employee ID or email already exists'));
        } else {
          reject(request.error);
        }
      };
    });
  }

  async getAllUsers(): Promise<User[]> {
    if (!this.currentUser || this.currentUser.role !== 'admin') {
      throw new Error('Unauthorized: Only admins can view all users');
    }

    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['users'], 'readonly');
      const store = transaction.objectStore('users');
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  // Fraud Detection System
  private async calculateImageHash(imageData: string): Promise<string> {
    // Simple hash for duplicate detection
    let hash = 0;
    for (let i = 0; i < imageData.length; i++) {
      const char = imageData.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }

  private async detectFraud(scanRecord: ScanRecord): Promise<void> {
    if (!this.currentUser || this.currentUser.role !== 'field_worker') return;

    await this.initializeDB();
    
    if (!this.db) return;

    const transaction = this.db.transaction(['scans', 'fraudDetection'], 'readwrite');
    const scanStore = transaction.objectStore('scans');
    const fraudStore = transaction.objectStore('fraudDetection');
    
    // Get user's recent scans (last 24 hours)
    const userIndex = scanStore.index('userId');
    const userScansRequest = userIndex.getAll(this.currentUser.uid);
    
    userScansRequest.onsuccess = () => {
      const userScans = userScansRequest.result || [];
      const recentScans = userScans.filter(scan => {
        const timeDiff = Date.now() - new Date(scan.timestamp).getTime();
        return timeDiff < 24 * 60 * 60 * 1000; // 24 hours
      });

      // Check for duplicate images
      const currentHash = scanRecord.imageHash;
      const duplicateScans = recentScans.filter(scan => scan.imageHash === currentHash);
      
      if (duplicateScans.length > 0) {
        const fraudRecord: FraudDetection = {
          id: Date.now().toString(),
          userId: this.currentUser!.uid,
          scanIds: [scanRecord.id, ...duplicateScans.map(s => s.id)],
          fraudType: 'duplicate_image',
          severity: 'high',
          description: 'Duplicate image detected within 24 hours',
          detectedAt: new Date(),
          reviewed: false
        };
        
        fraudStore.add(fraudRecord);
      }

      // Check for time clustering (too many scans in short time)
      if (recentScans.length >= 10) {
        const timeClusteringFraud: FraudDetection = {
          id: Date.now().toString() + 1,
          userId: this.currentUser!.uid,
          scanIds: recentScans.map(s => s.id),
          fraudType: 'time_clustering',
          severity: 'medium',
          description: `${recentScans.length} scans in 24 hours - unusual activity`,
          detectedAt: new Date(),
          reviewed: false
        };
        
        fraudStore.add(timeClusteringFraud);
      }
    };
  }

  // Animal Registration & Pashu Aadhar
  private generatePashuAadharId(region: string, animalType: string): string {
    const date = new Date();
    const dateStr = date.getFullYear().toString() + 
                   (date.getMonth() + 1).toString().padStart(2, '0') + 
                   date.getDate().toString().padStart(2, '0');
    
    const regionCode = region.substring(0, 3).toUpperCase();
    const typeCode = animalType === 'cattle' ? 'CT' : 'BF';
    const randomId = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    
    return `PA-${regionCode}-${typeCode}-${dateStr}-${randomId}`;
  }

  async verifyAnimalOwnership(
    ownerDetails: {
      name: string;
      phone: string;
      aadhar: string;
    },
    animalDetails: {
      type: 'cattle' | 'buffalo';
      breed: string;
      age: number;
      weight?: number;
      color: string;
      markings?: string;
    },
    scanRecord: ScanRecord
  ): Promise<AnimalRecord> {
    if (!this.currentUser || this.currentUser.role !== 'field_worker') {
      throw new Error('Unauthorized: Only field workers can verify ownership');
    }

    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const pashuAadharId = this.generatePashuAadharId(this.currentUser!.region, animalDetails.type);
      
      const animalRecord: AnimalRecord = {
        pashuAadharId,
        ownerName: ownerDetails.name,
        ownerPhone: ownerDetails.phone,
        ownerAadhar: ownerDetails.aadhar,
        animalType: animalDetails.type,
        breed: animalDetails.breed,
        age: animalDetails.age,
        weight: animalDetails.weight,
        color: animalDetails.color,
        markings: animalDetails.markings,
        verifiedBy: this.currentUser!.uid,
        verificationDate: new Date(),
        isActive: true,
        location: this.currentUser!.region,
        animalImage: scanRecord.animalImage,
        scanRecordIds: [scanRecord.id]
      };

      const transaction = this.db.transaction(['animals', 'users'], 'readwrite');
      const animalStore = transaction.objectStore('animals');
      const userStore = transaction.objectStore('users');
      
      const request = animalStore.add(animalRecord);
      
      request.onsuccess = () => {
        // Update field worker's verification count
        const userRequest = userStore.get(this.currentUser!.uid);
        userRequest.onsuccess = () => {
          const user = userRequest.result;
          if (user) {
            user.verificationCount = (user.verificationCount || 0) + 1;
            userStore.put(user);
            
            if (this.currentUser!.uid === user.uid) {
              this.saveCurrentUser(user);
            }
          }
          resolve(animalRecord);
        };
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  // Enhanced scan saving with fraud detection
  async saveScanRecord(scanRecord: ScanRecord): Promise<void> {
    await this.initializeDB();
    
    // Calculate image hash for fraud detection
    scanRecord.imageHash = await this.calculateImageHash(scanRecord.animalImage);
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['scans', 'users'], 'readwrite');
      const scanStore = transaction.objectStore('scans');
      const userStore = transaction.objectStore('users');
      
      const scanRequest = scanStore.add(scanRecord);
      
      scanRequest.onsuccess = () => {
        // Run fraud detection for field workers
        if (this.currentUser?.role === 'field_worker') {
          this.detectFraud(scanRecord);
        }
        
        // Update user statistics
        const userRequest = userStore.get(scanRecord.userId);
        userRequest.onsuccess = () => {
          const user = userRequest.result;
          if (user) {
            user.totalScans = (user.totalScans || 0) + 1;
            user.lastLogin = new Date();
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

  // Rest of the methods remain similar but with role-based access control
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

      const transaction = this.db.transaction(['scans'], 'readwrite');
      const store = transaction.objectStore('scans');
      const request = store.put(scanRecord);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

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

  // Get fraud alerts for admins
  async getFraudAlerts(): Promise<FraudDetection[]> {
    if (!this.currentUser || this.currentUser.role !== 'admin') {
      throw new Error('Unauthorized: Only admins can view fraud alerts');
    }

    await this.initializeDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['fraudDetection'], 'readonly');
      const store = transaction.objectStore('fraudDetection');
      const request = store.getAll();
      
      request.onsuccess = () => {
        const alerts = request.result || [];
        resolve(alerts.sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()));
      };
      
      request.onerror = () => reject(request.error);
    });
  }
}

// Export singleton instance
export const enterpriseDB = new EnterpriseDatabaseService();

// React hooks for easy integration
import { useState, useEffect } from 'react';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = enterpriseDB.getCurrentUser();
    setUser(currentUser);
    setLoading(false);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'bpa_current_user') {
        const newUser = e.newValue ? JSON.parse(e.newValue) : null;
        setUser(newUser);
      }
    };

    const handleAuthChange = (e: CustomEvent) => {
      setUser(e.detail.user);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('bpa_auth_change', handleAuthChange as EventListener);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('bpa_auth_change', handleAuthChange as EventListener);
    };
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

    enterpriseDB.getUserScans(userId)
      .then(setScans)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userId]);

  const addScan = async (scanRecord: ScanRecord) => {
    await enterpriseDB.saveScanRecord(scanRecord);
    setScans(prev => [scanRecord, ...prev]);
  };

  const updateScan = async (scanRecord: ScanRecord) => {
    await enterpriseDB.updateScanRecord(scanRecord);
    setScans(prev => prev.map(scan => 
      scan.id === scanRecord.id ? scanRecord : scan
    ));
  };

  return { scans, loading, addScan, updateScan };
}