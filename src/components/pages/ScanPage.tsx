import React, { useState } from 'react';
import { Camera, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardHeader, CardTitle } from '../ui/card';
import { CameraCapture } from '../CameraCapture';
import { BreedResult } from '../BreedResult';
import { OwnershipVerification } from '../OwnershipVerification';
import { mlService } from '../../services/mlService';
import { User, ScanRecord, AnimalRecord } from '../../services/enterpriseDatabase';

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

interface ScanPageProps {
  onNavigate: (page: string) => void;
  onConfirmBreed: (selectedBreed: BreedMatch, imageData: string) => void;
  onScanAttempt: (imageData: string, isValid: boolean, detectedBreed?: string, confidence?: number) => void;
  onOwnershipVerified?: (animalRecord: AnimalRecord) => void;
  userProfile?: User;
}

export function ScanPage({ onNavigate, onConfirmBreed, onScanAttempt, onOwnershipVerified, userProfile }: ScanPageProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [breedResults, setBreedResults] = useState<BreedMatch[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isInvalidImage, setIsInvalidImage] = useState(false);
  const [showOwnershipVerification, setShowOwnershipVerification] = useState(false);
  const [selectedBreedForVerification, setSelectedBreedForVerification] = useState<BreedMatch | null>(null);
  const [currentScanRecord, setCurrentScanRecord] = useState<ScanRecord | null>(null);

  // Simulate animal detection (replace with your ML model)
  const simulateAnimalDetection = async (imageData: string): Promise<boolean> => {
    // In real implementation, this would be your trained ML model
    // that first detects if the image contains cattle/buffalo
    
    // Simulate different scenarios for demo:
    const scenarios = [
      { probability: 0.75, isValid: true },   // 75% - Valid cattle/buffalo
      { probability: 0.15, isValid: false },  // 15% - Person/human
      { probability: 0.05, isValid: false },  // 5% - Other animals
      { probability: 0.03, isValid: false },  // 3% - Objects/landscapes
      { probability: 0.02, isValid: false },  // 2% - Blurry/unclear images
    ];
    
    const random = Math.random();
    let cumulative = 0;
    
    for (const scenario of scenarios) {
      cumulative += scenario.probability;
      if (random <= cumulative) {
        return scenario.isValid;
      }
    }
    
    return false; // Default to invalid
  };

  // UPDATED: Real ML Model Integration
  // This function now calls your actual trained model via the ML service
  const processImage = async (imageData: string): Promise<BreedMatch[] | null> => {
    setIsProcessing(true);
    
    try {
      // Call your actual ML model API
      const result = await mlService.predictBreed(imageData);
      
      if (!result.success || !result.isValid) {
        // Track invalid scan attempt
        onScanAttempt(imageData, false);
        setIsProcessing(false);
        return null;
      }
      
      // Convert ML service response to BreedMatch format
      const predictions = [result.prediction!];
      
      // Track valid scan attempt
      onScanAttempt(imageData, true, predictions[0].breed, predictions[0].confidence);
      
      setIsProcessing(false);
      return predictions;
    } catch (error) {
      console.error('ML prediction failed:', error);
      // Track failed scan attempt
      onScanAttempt(imageData, false);
      setIsProcessing(false);
      return null;
    }
  };

  const handleImageCapture = async (imageData: string) => {
    setCapturedImage(imageData);
    setIsInvalidImage(false);
    setShowOwnershipVerification(false);
    
    const results = await processImage(imageData);
    
    if (results === null) {
      setIsInvalidImage(true);
      setBreedResults(null);
    } else {
      setBreedResults(results);
    }
  };

  const handleConfirmBreed = (selectedBreed: BreedMatch) => {
    if (capturedImage) {
      onConfirmBreed(selectedBreed, capturedImage);
      // Reset state
      resetScanState();
      // Navigate to home with success
      onNavigate('home');
    }
  };

  const handleVerifyOwnership = (selectedBreed: BreedMatch) => {
    if (capturedImage && userProfile) {
      // Create a scan record for ownership verification
      const scanRecord: ScanRecord = {
        id: Date.now().toString(),
        userId: userProfile.uid,
        timestamp: new Date(),
        animalImage: capturedImage,
        detectedBreed: selectedBreed.breed,
        confidence: selectedBreed.confidence,
        animalType: selectedBreed.animalType,
        location: userProfile.region || 'Unknown',
        confirmed: true,
        verificationStatus: 'pending'
      };
      
      setCurrentScanRecord(scanRecord);
      setSelectedBreedForVerification(selectedBreed);
      setShowOwnershipVerification(true);
    }
  };

  const handleOwnershipComplete = (animalRecord: AnimalRecord) => {
    if (onOwnershipVerified) {
      onOwnershipVerified(animalRecord);
    }
    // Reset state
    resetScanState();
    // Navigate to home with success
    onNavigate('home');
  };

  const handleBackFromVerification = () => {
    setShowOwnershipVerification(false);
    setSelectedBreedForVerification(null);
    setCurrentScanRecord(null);
  };

  const resetScanState = () => {
    setCapturedImage(null);
    setBreedResults(null);
    setShowOwnershipVerification(false);
    setSelectedBreedForVerification(null);
    setCurrentScanRecord(null);
    setIsInvalidImage(false);
  };

  const handleRetakePhoto = () => {
    resetScanState();
  };

  const getScanView = () => {
    // Show ownership verification form
    if (showOwnershipVerification && selectedBreedForVerification && capturedImage && currentScanRecord) {
      return (
        <OwnershipVerification
          selectedBreed={selectedBreedForVerification}
          capturedImage={capturedImage}
          scanRecord={currentScanRecord}
          onBack={handleBackFromVerification}
          onComplete={handleOwnershipComplete}
        />
      );
    }

    if (isInvalidImage && capturedImage) {
      return (
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="text-center">
            <div className="mx-auto w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Camera className="h-10 w-10 text-red-500" />
            </div>
            <CardTitle className="text-red-700">❌ Invalid Image</CardTitle>
            <p className="text-sm text-red-600 mt-2">
              No cattle or buffalo detected in this image. Please ensure you're photographing:
            </p>
            <div className="text-sm text-red-600 mt-3 space-y-1">
              <div>✓ Clear view of the animal</div>
              <div>✓ Cattle or Buffalo only</div>
              <div>✓ Good lighting conditions</div>
              <div>✓ Animal fills most of the frame</div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button 
                onClick={handleRetakePhoto}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                📷 Try Again
              </Button>
              <Button 
                variant="outline"
                onClick={() => onNavigate('home')}
                className="flex-1 border-red-200 text-red-700 hover:bg-red-50"
              >
                Cancel
              </Button>
            </div>
          </CardHeader>
        </Card>
      );
    }

    if (breedResults && capturedImage) {
      return (
        <BreedResult
          matches={breedResults}
          capturedImage={capturedImage}
          onConfirm={handleConfirmBreed}
          onRetake={handleRetakePhoto}
          onVerifyOwnership={userProfile?.role === 'field_worker' ? handleVerifyOwnership : undefined}
          userRole={userProfile?.role}
        />
      );
    }

    return (
      <CameraCapture
        onImageCapture={handleImageCapture}
        isProcessing={isProcessing}
      />
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => onNavigate('home')}
          className="text-gray-600 hover:bg-gray-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Breed Scanner</h1>
          <p className="text-sm text-gray-500">AI-powered identification</p>
        </div>
      </div>

      {/* Scan Instructions */}
      {!capturedImage && !breedResults && !isInvalidImage && !showOwnershipVerification && (
        <Card className="bg-slate-50 border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-700">
              <Camera className="h-5 w-5" />
              Ready to Scan
            </CardTitle>
            <p className="text-sm text-slate-600">
              Take a clear photo of the cattle or buffalo for accurate breed identification
              {userProfile?.role === 'field_worker' && ' and ownership verification'}
            </p>
          </CardHeader>
        </Card>
      )}

      {/* Main Scan Content */}
      {getScanView()}

      {/* Tips Section */}
      {!breedResults && !isInvalidImage && !showOwnershipVerification && (
        <Card className="bg-emerald-50 border-emerald-200">
          <CardHeader>
            <CardTitle className="text-emerald-700">📸 Photography Tips</CardTitle>
            <div className="text-sm text-emerald-600 space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <div>• Clear side profile view</div>
                <div>• Good natural lighting</div>
                <div>• Full animal in frame</div>
                <div>• Avoid shadows</div>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Field Worker Info */}
      {userProfile?.role === 'field_worker' && !showOwnershipVerification && !breedResults && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-700">👨‍💼 Field Worker Mode</CardTitle>
            <p className="text-sm text-blue-600 mt-2">
              As a Field Worker, you can scan breeds for identification and verify animal ownership to assign Pashu Aadhar IDs.
            </p>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}