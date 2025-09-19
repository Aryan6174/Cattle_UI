import React from 'react';
import { Calendar, MapPin, Check, AlertCircle, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';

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

interface ScanHistoryProps {
  records: ScanRecord[];
  onViewDetails: (record: ScanRecord) => void;
}

export function ScanHistory({ records, onViewDetails }: ScanHistoryProps) {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (records.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <Calendar className="h-8 w-8 mx-auto mb-2" />
          <p>No scan history yet.</p>
          <p className="text-sm mt-1">Start by capturing animal photos for breed identification.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2>Scan History</h2>
        <Badge variant="secondary">{records.length} scans</Badge>
      </div>

      <div className="space-y-3">
        {records.map((record) => (
          <Card key={record.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex gap-4">
                <ImageWithFallback
                  src={record.animalImage}
                  alt="Scanned animal"
                  className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                />
                
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{record.detectedBreed}</p>
                      <p className="text-sm text-muted-foreground">
                        {record.animalType === 'cattle' ? 'Cattle' : 'Buffalo'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {record.confirmed ? (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          <Check className="h-3 w-3 mr-1" />
                          Confirmed
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {formatDate(record.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">{record.location}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${getConfidenceColor(record.confidence)}`}>
                      {record.confidence}% confidence
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewDetails(record)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </div>

                  {record.notes && (
                    <p className="text-sm text-muted-foreground bg-gray-50 p-2 rounded">
                      Note: {record.notes}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}