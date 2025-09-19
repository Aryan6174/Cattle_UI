import React from 'react';
import { ArrowLeft, History } from 'lucide-react';
import { Button } from '../ui/button';
import { ScanHistory } from '../ScanHistory';

interface ScanRecord {
  id: string;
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

interface HistoryPageProps {
  onNavigate: (page: string) => void;
  scanHistory: ScanRecord[];
  onViewDetails: (record: ScanRecord) => void;
}

export function HistoryPage({ onNavigate, scanHistory, onViewDetails }: HistoryPageProps) {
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
          <h1 className="text-xl font-bold text-gray-800">Scan History</h1>
          <p className="text-sm text-gray-500">All your breed identifications</p>
        </div>
      </div>

      {/* History Content */}
      <ScanHistory 
        records={scanHistory}
        onViewDetails={onViewDetails}
      />
    </div>
  );
}