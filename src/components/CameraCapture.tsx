import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Check, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';

interface CameraCaptureProps {
  onImageCapture: (imageData: string, file?: File) => void;
  isProcessing?: boolean;
}

export function CameraCapture({ onImageCapture, isProcessing }: CameraCaptureProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setCameraError(null);
    
    // Check if mediaDevices is supported
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera not supported on this device or browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setShowCamera(true);
        setHasCameraPermission(true);
        setCameraError(null);
      }
    } catch (error: any) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      
      let errorMessage = 'Unable to access camera. Please use the upload option instead.';
      
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Camera permission denied. Please allow camera access in your browser settings or use the upload option.';
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'No camera found on this device. Please use the upload option.';
      } else if (error.name === 'NotSupportedError') {
        errorMessage = 'Camera not supported on this browser. Please use the upload option.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Camera is already in use by another application. Please close other apps and try again.';
      }
      
      setCameraError(errorMessage);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        context.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageData);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageData = e.target?.result as string;
        setCapturedImage(imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  const confirmImage = () => {
    if (capturedImage) {
      onImageCapture(capturedImage);
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setCameraError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (showCamera) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col">
        <div className="flex-1 relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4 right-4 flex justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={stopCamera}
              className="bg-white/20 border-white/30 text-white hover:bg-white/30"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="p-6 bg-black/50">
          <Button 
            onClick={capturePhoto}
            className="w-full bg-white text-black hover:bg-gray-200"
            size="lg"
          >
            <Camera className="h-5 w-5 mr-2" />
            Capture Photo
          </Button>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  if (capturedImage) {
    return (
      <Card className="w-full">
        <CardContent className="p-4">
          <div className="space-y-4">
            <img 
              src={capturedImage} 
              alt="Captured animal"
              className="w-full h-64 object-cover rounded-lg"
            />
            <div className="flex gap-2">
              <Button 
                onClick={retakePhoto}
                variant="outline"
                className="flex-1"
                disabled={isProcessing}
              >
                <X className="h-4 w-4 mr-2" />
                Retake
              </Button>
              <Button 
                onClick={confirmImage}
                className="flex-1"
                disabled={isProcessing}
              >
                <Check className="h-4 w-4 mr-2" />
                {isProcessing ? 'Processing...' : 'Confirm'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="space-y-4 text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <Camera className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h3>Capture Animal Photo</h3>
            <p className="text-muted-foreground mt-1">
              Take a clear photo of the cattle or buffalo for breed identification
            </p>
          </div>

          {/* Camera Error Alert */}
          {cameraError && (
            <Alert className="text-left">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {cameraError}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <Button 
              onClick={startCamera}
              className="w-full"
              size="lg"
              disabled={hasCameraPermission === false}
            >
              <Camera className="h-5 w-5 mr-2" />
              {hasCameraPermission === false ? 'Camera Unavailable' : 'Open Camera'}
            </Button>
            <Button 
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Upload className="h-5 w-5 mr-2" />
              Upload from Gallery
            </Button>
          </div>

          {/* Helpful tips */}
          <div className="text-sm text-muted-foreground space-y-2">
            <p>💡 <strong>Tips for best results:</strong></p>
            <ul className="text-left space-y-1 max-w-sm mx-auto">
              <li>• Ensure good lighting</li>
              <li>• Capture full animal profile</li>
              <li>• Keep camera steady</li>
              <li>• Avoid shadows on the animal</li>
            </ul>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      </CardContent>
    </Card>
  );
}