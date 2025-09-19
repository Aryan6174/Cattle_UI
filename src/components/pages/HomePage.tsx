import React from 'react';
import { Camera, Database, History, User, TrendingUp, Award, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface HomePageProps {
  scanHistory: any[];
  onNavigate: (page: string) => void;
  userProfile: {
    name: string;
    employeeId?: string;
    region: string;
    totalScans: number;
    accuracy: number;
    role?: string;
  };
}

export function HomePage({ scanHistory, onNavigate, userProfile }: HomePageProps) {
  const todayScans = scanHistory.filter(scan => {
    const today = new Date();
    const scanDate = new Date(scan.timestamp);
    return scanDate.toDateString() === today.toDateString();
  }).length;

  const weeklyScans = scanHistory.filter(scan => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(scan.timestamp) > weekAgo;
  }).length;

  const confirmedScans = scanHistory.filter(scan => scan.confirmed).length;
  const accuracyRate = scanHistory.length > 0 ? Math.round((confirmedScans / scanHistory.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-800 p-6 rounded-lg text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {userProfile.name}!</h1>
            <p className="opacity-90 mt-1">Let's help identify more breeds today</p>
            <Badge variant="secondary" className="mt-3 bg-white/20 text-white border-white/30">
              {userProfile.role ? userProfile.role.replace('_', ' ') : 'User'} • {userProfile.region}
            </Badge>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{todayScans}</div>
            <div className="text-sm opacity-90">Scans Today</div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-emerald-600 border-0 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{weeklyScans}</div>
                <div className="text-sm opacity-90">This Week</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-600 border-0 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{accuracyRate}%</div>
                <div className="text-sm opacity-90">Accuracy</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Card */}
      <Card className="border border-slate-200 bg-slate-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-700">
            <Target className="h-5 w-5" />
            Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-600">{scanHistory.length}</div>
              <div className="text-sm text-slate-500">Total Scans</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">{confirmedScans}</div>
              <div className="text-sm text-emerald-500">Confirmed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {scanHistory.length > 0 ? Math.round(scanHistory.reduce((acc, scan) => acc + scan.confidence, 0) / scanHistory.length) : 0}%
              </div>
              <div className="text-sm text-blue-500">Avg Confidence</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <Button 
            onClick={() => onNavigate('scan')}
            className="h-20 bg-slate-700 hover:bg-slate-800 border-0 flex-col gap-2"
          >
            <Camera className="h-6 w-6" />
            <span>Start Scanning</span>
          </Button>
          
          <Button 
            onClick={() => onNavigate('database')}
            variant="outline"
            className="h-20 border-2 border-emerald-200 hover:bg-emerald-50 flex-col gap-2 text-emerald-700"
          >
            <Database className="h-6 w-6" />
            <span>Browse Breeds</span>
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <Button 
            onClick={() => onNavigate('history')}
            variant="outline"
            className="h-20 border-2 border-slate-200 hover:bg-slate-50 flex-col gap-2 text-slate-700"
          >
            <History className="h-6 w-6" />
            <span>View History</span>
          </Button>
          
          <Button 
            onClick={() => onNavigate('profile')}
            variant="outline"
            className="h-20 border-2 border-amber-200 hover:bg-amber-50 flex-col gap-2 text-amber-700"
          >
            <User className="h-6 w-6" />
            <span>My Profile</span>
          </Button>
        </div>
      </div>

      {/* Recent Activity */}
      {scanHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-800">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {scanHistory.slice(0, 2).map((scan) => (
                <div key={scan.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <img 
                    src={scan.animalImage} 
                    alt="Scanned animal"
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{scan.detectedBreed}</p>
                    <p className="text-sm text-gray-500">
                      {scan.confidence}% confidence • {new Date(scan.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  {scan.confirmed ? (
                    <Badge className="bg-emerald-100 text-emerald-800">
                      Confirmed
                    </Badge>
                  ) : scan.detectedBreed === 'Invalid Image' ? (
                    <Badge className="bg-red-100 text-red-800">
                      Invalid
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-100 text-amber-800">
                      Pending
                    </Badge>
                  )}
                </div>
              ))}
              
              <Button 
                variant="ghost" 
                onClick={() => onNavigate('history')}
                className="w-full text-blue-600 hover:bg-blue-50"
              >
                View All History
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}