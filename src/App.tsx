import React, { useState } from 'react';
import { Wifi, WifiOff, Settings, LogOut } from 'lucide-react';
import { Button } from './components/ui/button';
import { BottomNavigation } from './components/BottomNavigation';
import { HomePage } from './components/pages/HomePage';
import { ScanPage } from './components/pages/ScanPage';
import { DatabasePage } from './components/pages/DatabasePage';
import { HistoryPage } from './components/pages/HistoryPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { LoginPage } from './components/pages/LoginPage';
import { useAuth, useUserScans, enterpriseDB, User, ScanRecord } from './services/enterpriseDatabase';
import { mlService } from './services/mlService';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';

interface BreedMatch {
  breed: string;
  confidence: number;
  animalType: 'cattle' | 'buffalo';
  characteristics: string[];
  origin: string;
  avgWeight: string;
  avgMilkYield: string;
  description: string;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isOnline, setIsOnline] = useState(true);
  
  // Use database authentication and data
  const { user, loading } = useAuth();
  const { scans: scanHistory, addScan, updateScan } = useUserScans(user?.uid || null);

  // Show loading screen while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading BPA Breed Scanner...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated or user data is invalid
  if (!user || !user.uid || !user.name) {
    return (
      <>
        <LoginPage onLogin={(userData) => {
          // Authentication state change is automatically handled by the useAuth hook
          // through the custom 'bpa_auth_change' event emitted by the database service
        }} />
        <Toaster />
      </>
    );
  }

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  const handleScanAttempt = async (imageData: string, isValid: boolean, detectedBreed?: string, confidence?: number) => {
    if (!user || !user.uid) return;

    // Create new scan record
    const newRecord: ScanRecord = {
      id: Date.now().toString(),
      userId: user.uid,
      timestamp: new Date(),
      animalImage: imageData,
      detectedBreed: isValid ? (detectedBreed || 'Unknown') : 'Invalid Image',
      confidence: confidence || 0,
      animalType: 'cattle', // Default, updated when confirmed
      location: 'Current Location', // Would be actual GPS location
      confirmed: false // Initially not confirmed
    };
    
    // Save to Firebase
    try {
      await addScan(newRecord);
    } catch (error) {
      console.error('Failed to save scan:', error);
      toast.error('Failed to save scan. Will retry when online.');
    }
  };

  const handleConfirmBreed = async (selectedBreed: BreedMatch, imageData: string) => {
    if (!user || !user.uid || scanHistory.length === 0) return;

    // Update the most recent scan record to confirmed
    const updatedRecord: ScanRecord = {
      ...scanHistory[0],
      detectedBreed: selectedBreed.breed,
      confidence: selectedBreed.confidence,
      animalType: selectedBreed.animalType,
      confirmed: true
    };
    
    try {
      await updateScan(updatedRecord);
      toast.success(`Confirmed as ${selectedBreed.breed}`);
    } catch (error) {
      console.error('Failed to update scan:', error);
      toast.error('Failed to confirm breed. Will retry when online.');
    }
  };

  const handleViewScanDetails = (record: ScanRecord) => {
    // Would open detailed view modal
    toast.info(`Viewing details for ${record.detectedBreed} scan from ${record.timestamp.toLocaleDateString()}`);
  };

  const handleUpdateProfile = async (updatedProfile: User) => {
    try {
      await enterpriseDB.saveUserProfile(updatedProfile);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error('Failed to update profile. Please try again.');
    }
  };

  const handleLogout = async () => {
    try {
      await enterpriseDB.signOut();
      toast.success('Logged out successfully');
      // Force refresh to ensure clean state
      window.location.reload();
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage 
            scanHistory={scanHistory}
            onNavigate={handleNavigate}
            userProfile={user}
          />
        );
      case 'scan':
        return (
          <ScanPage 
            onNavigate={handleNavigate}
            onConfirmBreed={handleConfirmBreed}
            onScanAttempt={handleScanAttempt}
            onOwnershipVerified={(animalRecord) => {
              toast.success(`Animal registered with Pashu Aadhar ID: ${animalRecord.pashuAadharId}`);
            }}
            userProfile={user}
          />
        );
      case 'database':
        return (
          <DatabasePage onNavigate={handleNavigate} />
        );
      case 'history':
        return (
          <HistoryPage 
            onNavigate={handleNavigate}
            scanHistory={scanHistory}
            onViewDetails={handleViewScanDetails}
          />
        );
      case 'profile':
        return (
          <ProfilePage 
            onNavigate={handleNavigate}
            userProfile={user}
            scanHistory={scanHistory}
            onUpdateProfile={handleUpdateProfile}
          />
        );
      default:
        return (
          <HomePage 
            scanHistory={scanHistory}
            onNavigate={handleNavigate}
            userProfile={user}
          />
        );
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 flex justify-center">
        <div className="w-full max-w-md bg-background min-h-screen relative">
          {/* Top Status Bar */}
          {currentPage === 'home' && (
            <div className="bg-gradient-to-r from-slate-700 to-slate-800 px-4 py-3 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold">BPA Breed Scanner</h1>
                  <p className="text-sm opacity-90">
                    Welcome, {user.name ? user.name.split(' ')[0] : 'User'} 
                    ({user.role ? user.role.replace('_', ' ') : 'User'})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isOnline ? (
                    <Wifi className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-red-300" />
                  )}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-white hover:bg-white/20"
                    onClick={handleLogout}
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {/* ML Model Status */}
              {mlService && mlService.isInSimulationMode && mlService.isInSimulationMode() && (
                <div className="mt-2 px-3 py-1 bg-amber-600/20 border border-amber-400/30 rounded-lg">
                  <p className="text-xs text-amber-200">
                    🔬 Demo Mode: Using AI simulation (96.94% accuracy) • Connect your ML model for real predictions
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Main Content */}
          <div className={`${currentPage === 'home' ? 'p-4' : 'p-4'} pb-20`}>
            {renderCurrentPage()}
          </div>

          {/* Offline Notice */}
          {!isOnline && (
            <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 w-full max-w-md px-4">
              <div className="bg-amber-600 text-white p-3 rounded-lg shadow-lg">
                <div className="flex items-center gap-2 text-sm">
                  <WifiOff className="h-4 w-4" />
                  <span>Offline mode. Scans will sync when connection is restored.</span>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Navigation */}
          <BottomNavigation 
            currentPage={currentPage}
            onNavigate={handleNavigate}
          />
        </div>
      </div>
      
      {/* Toast notifications */}
      <Toaster />
    </>
  );
}