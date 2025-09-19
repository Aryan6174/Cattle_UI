import React, { useState } from 'react';
import { Search, Filter, MapPin, Milk, Weight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Breed {
  id: string;
  name: string;
  type: 'cattle' | 'buffalo';
  origin: string;
  avgWeight: string;
  avgMilkYield: string;
  characteristics: string[];
  description: string;
  imageUrl: string;
  commonStates: string[];
}

// Your ML Model's 6 Indian Bovine Breeds Database (96.94% accuracy model)
const breedData: Breed[] = [
  {
    id: '1',
    name: 'Deoni',
    type: 'cattle',
    origin: 'Maharashtra, Karnataka',
    avgWeight: '400-500 kg',
    avgMilkYield: '6-8 L/day',
    characteristics: ['Grey-white coat', 'Black points on head/legs', 'Medium to large size', 'Good draught capability'],
    description: 'Dual-purpose breed known for excellent draught power and moderate milk production. Distinguished by grey-white coat with black markings.',
    imageUrl: 'https://images.unsplash.com/photo-1635183067334-c0dbdac46c73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHhpbmRpYW4lMjBjYXR0bGUlMjBjb3clMjBmaWVsZHxlbnwxfHx8fDE3NTgwMzE4Mzh8MA&ixlib=rb-4.1.0&q=80&w=400',
    commonStates: ['Maharashtra', 'Karnataka', 'Andhra Pradesh']
  },
  {
    id: '2',
    name: 'Gir',
    type: 'cattle',
    origin: 'Gujarat',
    avgWeight: '350-400 kg',
    avgMilkYield: '8-12 L/day',
    characteristics: ['Distinctive dished forehead', 'Long pendulous ears', 'White/red coat', 'Heat tolerant'],
    description: 'One of the most important indigenous cattle breeds of India, known for high milk yield and heat tolerance. Features a distinctive dished forehead.',
    imageUrl: 'https://images.unsplash.com/photo-1635183067334-c0dbdac46c73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHhpbmRpYW4lMjBjYXR0bGUlMjBjb3clMjBmaWVsZHxlbnwxfHx8fDE3NTgwMzE4Mzh8MA&ixlib=rb-4.1.0&q=80&w=400',
    commonStates: ['Gujarat', 'Rajasthan', 'Maharashtra']
  },
  {
    id: '3',
    name: 'Hallikar',
    type: 'cattle',
    origin: 'Karnataka',
    avgWeight: '350-450 kg',
    avgMilkYield: '3-5 L/day',
    characteristics: ['Grey coat', 'Long straight horns', 'Compact body', 'Strong draught animal'],
    description: 'Excellent draught breed from Karnataka, known for strength and endurance. Primarily used for agricultural work with moderate milk production.',
    imageUrl: 'https://images.unsplash.com/photo-1635183067334-c0dbdac46c73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHhpbmRpYW4lMjBjYXR0bGUlMjBjb3clMjBmaWVsZHxlbnwxfHx8fDE3NTgwMzE4Mzh8MA&ixlib=rb-4.1.0&q=80&w=400',
    commonStates: ['Karnataka', 'Tamil Nadu', 'Andhra Pradesh']
  },
  {
    id: '4',
    name: 'Hariana',
    type: 'cattle',
    origin: 'Haryana',
    avgWeight: '300-400 kg',
    avgMilkYield: '6-10 L/day',
    characteristics: ['White to light grey coat', 'Medium size', 'Strong build', 'Good milk producer'],
    description: 'Hardy breed from Haryana known for good milk production and adaptability. Light colored coat with strong build.',
    imageUrl: 'https://images.unsplash.com/photo-1635183067334-c0dbdac46c73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHhpbmRpYW4lMjBjYXR0bGUlMjBjb3clMjBmaWVsZHxlbnwxfHx8fDE3NTgwMzE4Mzh8MA&ixlib=rb-4.1.0&q=80&w=400',
    commonStates: ['Haryana', 'Punjab', 'Uttar Pradesh']
  },
  {
    id: '5',
    name: 'Sahiwal',
    type: 'cattle',
    origin: 'Punjab, Pakistan',
    avgWeight: '300-400 kg',
    avgMilkYield: '8-12 L/day',
    characteristics: ['Reddish dun color', 'Loose skin', 'Medium size', 'Heat tolerant'],
    description: 'Heat tolerant breed with excellent milk production capacity. Reddish brown coat with loose, pendulous skin.',
    imageUrl: 'https://images.unsplash.com/photo-1635183067334-c0dbdac46c73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHhpbmRpYW4lMjBjYXR0bGUlMjBjb3clMjBmaWVsZHxlbnwxfHx8fDE3NTgwMzE4Mzh8MA&ixlib=rb-4.1.0&q=80&w=400',
    commonStates: ['Punjab', 'Haryana', 'Rajasthan']
  },
  {
    id: '6',
    name: 'Sindhi',
    type: 'cattle',
    origin: 'Sindh, Pakistan',
    avgWeight: '300-350 kg',
    avgMilkYield: '6-10 L/day',
    characteristics: ['Deep red color', 'Compact body', 'Heat resistant', 'Good milk producer'],
    description: 'Hardy breed with excellent heat tolerance and good milk production. Deep red colored coat with compact build.',
    imageUrl: 'https://images.unsplash.com/photo-1635183067334-c0dbdac46c73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHhpbmRpYW4lMjBjYXR0bGUlMjBjb3clMjBmaWVsZHxlbnwxfHx8fDE3NTgwMzE4Mzh8MA&ixlib=rb-4.1.0&q=80&w=400',
    commonStates: ['Rajasthan', 'Gujarat', 'Maharashtra']
  }
];

export function BreedDatabase() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'cattle' | 'buffalo'>('all');

  const filteredBreeds = breedData.filter(breed => {
    const matchesSearch = breed.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         breed.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         breed.characteristics.some(char => char.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = selectedType === 'all' || breed.type === selectedType;
    
    return matchesSearch && matchesType;
  });

  const cattleBreeds = filteredBreeds.filter(breed => breed.type === 'cattle');
  const buffaloBreeds = filteredBreeds.filter(breed => breed.type === 'buffalo');

  return (
    <div className="space-y-4">
      {/* Header Note */}
      <div className="bg-slate-50 p-4 rounded-lg border">
        <h3 className="font-medium text-slate-700 mb-2">🤖 AI Model Coverage</h3>
        <p className="text-sm text-slate-600">
          This database contains the <strong>6 Indian bovine breeds</strong> that our AI model can identify with <strong>96.94% accuracy</strong>. 
          All breeds are indigenous cattle varieties trained on field images.
        </p>
      </div>

      {/* Search and Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search breeds, origin, or characteristics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabs for Animal Types */}
      <Tabs value={selectedType} onValueChange={(value) => setSelectedType(value as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All Breeds ({filteredBreeds.length})</TabsTrigger>
          <TabsTrigger value="cattle">Cattle ({cattleBreeds.length})</TabsTrigger>
          <TabsTrigger value="buffalo">Buffalo ({buffaloBreeds.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {filteredBreeds.map(breed => (
            <BreedCard key={breed.id} breed={breed} />
          ))}
        </TabsContent>

        <TabsContent value="cattle" className="space-y-4">
          {cattleBreeds.map(breed => (
            <BreedCard key={breed.id} breed={breed} />
          ))}
        </TabsContent>

        <TabsContent value="buffalo" className="space-y-4">
          {buffaloBreeds.length > 0 ? (
            buffaloBreeds.map(breed => (
              <BreedCard key={breed.id} breed={breed} />
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <p>No buffalo breeds in current AI model. Model focuses on 6 indigenous cattle breeds.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {filteredBreeds.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <Filter className="h-8 w-8 mx-auto mb-2" />
            <p>No breeds found matching your search criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function BreedCard({ breed }: { breed: Breed }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <ImageWithFallback
            src={breed.imageUrl}
            alt={breed.name}
            className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
          />
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">{breed.name}</h3>
              <Badge variant={breed.type === 'cattle' ? 'default' : 'secondary'}>
                {breed.type === 'cattle' ? 'Cattle' : 'Buffalo'}
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">Origin:</span>
                <span>{breed.origin}</span>
              </div>
              <div className="flex items-center gap-1">
                <Milk className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">Milk:</span>
                <span>{breed.avgMilkYield}</span>
              </div>
              <div className="flex items-center gap-1">
                <Weight className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">Weight:</span>
                <span>{breed.avgWeight}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {breed.characteristics.slice(0, 3).map((char, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {char}
                </Badge>
              ))}
              {breed.characteristics.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{breed.characteristics.length - 3} more
                </Badge>
              )}
            </div>

            <p className="text-sm text-muted-foreground line-clamp-2">
              {breed.description}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}