import React from 'react';
import { ArrowLeft, Database } from 'lucide-react';
import { Button } from '../ui/button';
import { BreedDatabase } from '../BreedDatabase';

interface DatabasePageProps {
  onNavigate: (page: string) => void;
}

export function DatabasePage({ onNavigate }: DatabasePageProps) {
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
          <h1 className="text-xl font-bold text-gray-800">Breed Database</h1>
          <p className="text-sm text-gray-500">Browse Indian cattle & buffalo breeds</p>
        </div>
      </div>

      {/* Database Content */}
      <BreedDatabase />
    </div>
  );
}