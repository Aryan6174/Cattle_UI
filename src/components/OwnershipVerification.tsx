import React, { useState } from 'react';
import { User, Phone, IdCard, Calendar, Weight, Palette, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { enterpriseDB, AnimalRecord, ScanRecord } from '../services/enterpriseDatabase';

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

interface OwnershipVerificationProps {
  selectedBreed: BreedMatch;
  capturedImage: string;
  scanRecord: ScanRecord;
  onBack: () => void;
  onComplete: (animalRecord: AnimalRecord) => void;
}

export function OwnershipVerification({ 
  selectedBreed, 
  capturedImage, 
  scanRecord, 
  onBack, 
  onComplete 
}: OwnershipVerificationProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ownerForm, setOwnerForm] = useState({
    name: '',
    phone: '',
    aadhar: ''
  });
  
  const [animalForm, setAnimalForm] = useState({
    age: '',
    weight: '',
    color: '',
    markings: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validation
      if (!ownerForm.name.trim()) {
        toast.error('Owner name is required');
        setIsSubmitting(false);
        return;
      }

      if (!ownerForm.phone.trim() || ownerForm.phone.length < 10) {
        toast.error('Valid phone number is required');
        setIsSubmitting(false);
        return;
      }

      if (!ownerForm.aadhar.trim() || ownerForm.aadhar.length !== 12) {
        toast.error('Valid 12-digit Aadhar number is required');
        setIsSubmitting(false);
        return;
      }

      if (!animalForm.age || parseInt(animalForm.age) < 0) {
        toast.error('Valid animal age is required');
        setIsSubmitting(false);
        return;
      }

      if (!animalForm.color.trim()) {
        toast.error('Animal color is required');
        setIsSubmitting(false);
        return;
      }

      const ownerDetails = {
        name: ownerForm.name.trim(),
        phone: ownerForm.phone.trim(),
        aadhar: ownerForm.aadhar.trim()
      };

      const animalDetails = {
        type: selectedBreed.animalType,
        breed: selectedBreed.breed,
        age: parseInt(animalForm.age),
        weight: animalForm.weight ? parseInt(animalForm.weight) : undefined,
        color: animalForm.color.trim(),
        markings: animalForm.markings.trim() || undefined
      };

      // Verify ownership and create Pashu Aadhar ID
      const animalRecord = await enterpriseDB.verifyAnimalOwnership(
        ownerDetails,
        animalDetails,
        scanRecord
      );

      toast.success(`Pashu Aadhar ID assigned: ${animalRecord.pashuAadharId}`);
      onComplete(animalRecord);

    } catch (error: any) {
      console.error('Ownership verification failed:', error);
      toast.error(error.message || 'Failed to verify ownership. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onBack}
          className="text-gray-600 hover:bg-gray-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Ownership Verification</h1>
          <p className="text-sm text-gray-500">Assign Pashu Aadhar ID</p>
        </div>
      </div>

      {/* Breed Summary */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <img 
              src={capturedImage} 
              alt="Captured animal"
              className="w-20 h-20 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h3 className="font-medium text-green-800">{selectedBreed.breed}</h3>
              <p className="text-sm text-green-600 capitalize">{selectedBreed.animalType}</p>
              <Badge variant="secondary" className="mt-1">
                {selectedBreed.confidence}% Confidence
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Verification Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Owner Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              Owner Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="owner-name">Full Name *</Label>
              <Input
                id="owner-name"
                placeholder="Enter owner's full name"
                value={ownerForm.name}
                onChange={(e) => setOwnerForm(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="owner-phone">Phone Number *</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="owner-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={ownerForm.phone}
                  onChange={(e) => setOwnerForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="pl-10"
                  maxLength={13}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="owner-aadhar">Aadhar Number *</Label>
              <div className="relative">
                <IdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="owner-aadhar"
                  type="text"
                  placeholder="1234 5678 9012"
                  value={ownerForm.aadhar}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    setOwnerForm(prev => ({ ...prev, aadhar: value }));
                  }}
                  className="pl-10"
                  maxLength={12}
                  required
                />
              </div>
              <p className="text-xs text-gray-500">12-digit Aadhar number (digits only)</p>
            </div>
          </CardContent>
        </Card>

        {/* Animal Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Animal Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="animal-age">Age (Years) *</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    id="animal-age"
                    type="number"
                    placeholder="5"
                    value={animalForm.age}
                    onChange={(e) => setAnimalForm(prev => ({ ...prev, age: e.target.value }))}
                    className="pl-10"
                    min="0"
                    max="25"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="animal-weight">Weight (kg)</Label>
                <div className="relative">
                  <Weight className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    id="animal-weight"
                    type="number"
                    placeholder="450"
                    value={animalForm.weight}
                    onChange={(e) => setAnimalForm(prev => ({ ...prev, weight: e.target.value }))}
                    className="pl-10"
                    min="0"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="animal-color">Primary Color *</Label>
              <div className="relative">
                <Palette className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="animal-color"
                  placeholder="Brown, White, Black, etc."
                  value={animalForm.color}
                  onChange={(e) => setAnimalForm(prev => ({ ...prev, color: e.target.value }))}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="animal-markings">Special Markings</Label>
              <Input
                id="animal-markings"
                placeholder="White spot on forehead, scar on left leg, etc."
                value={animalForm.markings}
                onChange={(e) => setAnimalForm(prev => ({ ...prev, markings: e.target.value }))}
              />
              <p className="text-xs text-gray-500">Optional: Any distinctive markings or scars</p>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            type="button"
            variant="outline" 
            onClick={onBack}
            className="flex-1"
            disabled={isSubmitting}
          >
            Back to Results
          </Button>
          <Button 
            type="submit"
            className="flex-1 bg-green-600 hover:bg-green-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Assigning ID...' : 'Assign Pashu Aadhar ID'}
          </Button>
        </div>
      </form>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-blue-800">
                <strong>Field Worker Verification:</strong> By submitting this form, you're confirming that you have physically verified the ownership of this animal and the provided information is accurate.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}