// Firebase Configuration and Services
// This file contains Firebase setup for authentication and database operations

import { useState, useEffect } from 'react';

// Firebase configuration interface
interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

// User interface matching your app's user profile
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

// Scan record interface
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

// Mock Firebase service (replace with actual Firebase implementation)
class FirebaseService {
  private users: Map<string, User> = new Map();
  private scans: Map<string, ScanRecord[]> = new Map();
  private currentUser: User | null = null;

  constructor() {
    // Initialize with demo data
    this.initializeDemoData();
  }

  private initializeDemoData() {
    const demoUser: User = {
      uid: 'demo-user-123',
      name: 'Rajesh Kumar',
      employeeId: 'FLW001234',
      email: 'rajesh@bpa.gov.in',
      phone: '+91 98765 43210',
      region: 'Gujarat, Ahmedabad',
      joinDate: 'March 2024',
      totalScans: 0,
      accuracy: 0,
      avatar: undefined
    };
    
    this.users.set(demoUser.uid, demoUser);
    this.scans.set(demoUser.uid, []);
  }

  // Authentication methods
  async signInWithEmailAndPassword(email: string, password: string): Promise<User> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock authentication
    if (email === 'rajesh@bpa.gov.in' && password === 'password123') {
      const user = this.users.get('demo-user-123')!;
      this.currentUser = user;
      return user;
    }
    
    throw new Error('Invalid credentials');
  }

  async createUserWithEmailAndPassword(
    email: string, 
    password: string, 
    userData: Omit<User, 'uid'>
  ): Promise<User> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newUser: User = {
      uid: Date.now().toString(),
      ...userData,
      email,
      totalScans: 0,
      accuracy: 0
    };
    
    this.users.set(newUser.uid, newUser);
    this.scans.set(newUser.uid, []);
    this.currentUser = newUser;
    
    return newUser;
  }

  async signOut(): Promise<void> {
    this.currentUser = null;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Database methods
  async saveUserProfile(user: User): Promise<void> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    this.users.set(user.uid, user);
    if (this.currentUser?.uid === user.uid) {
      this.currentUser = user;
    }
  }

  async saveScanRecord(scanRecord: ScanRecord): Promise<void> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const userScans = this.scans.get(scanRecord.userId) || [];
    userScans.unshift(scanRecord); // Add to beginning
    this.scans.set(scanRecord.userId, userScans);
    
    // Update user's total scans
    const user = this.users.get(scanRecord.userId);
    if (user) {
      user.totalScans = userScans.length;
      
      // Calculate accuracy
      const validScans = userScans.filter(scan => scan.detectedBreed !== 'Invalid Image');
      const confirmedScans = validScans.filter(scan => scan.confirmed);
      user.accuracy = validScans.length > 0 ? Math.round((confirmedScans.length / validScans.length) * 100) : 0;
      
      this.users.set(user.uid, user);
      if (this.currentUser?.uid === user.uid) {
        this.currentUser = user;
      }
    }
  }

  async getUserScans(userId: string): Promise<ScanRecord[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    return this.scans.get(userId) || [];
  }

  async updateScanRecord(scanRecord: ScanRecord): Promise<void> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const userScans = this.scans.get(scanRecord.userId) || [];
    const index = userScans.findIndex(scan => scan.id === scanRecord.id);
    
    if (index !== -1) {
      userScans[index] = scanRecord;
      this.scans.set(scanRecord.userId, userScans);
    }
  }

  // Real-time listener simulation
  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    // In real Firebase, this would listen to auth state changes
    const interval = setInterval(() => {
      callback(this.currentUser);
    }, 1000);
    
    // Return unsubscribe function
    return () => clearInterval(interval);
  }

  // Sync with cloud (for offline functionality)
  async syncOfflineData(): Promise<void> {
    // Simulate sync
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Offline data synced to cloud');
  }
}

// Export singleton instance
export const firebaseService = new FirebaseService();

// Custom hook for authentication state
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = firebaseService.onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { user, loading };
}

// Custom hook for user scans
export function useUserScans(userId: string | null) {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setScans([]);
      setLoading(false);
      return;
    }

    firebaseService.getUserScans(userId)
      .then(setScans)
      .finally(() => setLoading(false));
  }, [userId]);

  const addScan = async (scanRecord: ScanRecord) => {
    await firebaseService.saveScanRecord(scanRecord);
    setScans(prev => [scanRecord, ...prev]);
  };

  const updateScan = async (scanRecord: ScanRecord) => {
    await firebaseService.updateScanRecord(scanRecord);
    setScans(prev => prev.map(scan => 
      scan.id === scanRecord.id ? scanRecord : scan
    ));
  };

  return { scans, loading, addScan, updateScan };
}

/* 
REAL FIREBASE IMPLEMENTATION GUIDE:

1. Install Firebase:
   npm install firebase

2. Replace this file with:

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot 
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

3. Set up Firestore rules:
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /scans/{scanId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}

4. Database structure:
/users/{userId}
  - name: string
  - employeeId: string
  - email: string
  - phone: string
  - region: string
  - joinDate: string
  - totalScans: number
  - accuracy: number

/scans/{scanId}
  - userId: string
  - timestamp: timestamp
  - animalImage: string
  - detectedBreed: string
  - confidence: number
  - animalType: string
  - location: string
  - confirmed: boolean
  - farmerId?: string
  - notes?: string
*/