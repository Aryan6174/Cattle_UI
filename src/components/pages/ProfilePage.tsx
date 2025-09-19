import React, { useState } from 'react';
import { ArrowLeft, User, Edit3, MapPin, Phone, Mail, Calendar, Award, TrendingUp, Target, BarChart3 } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Separator } from '../ui/separator';

interface UserProfile {
  name: string;
  employeeId: string;
  region: string;
  phone: string;
  email: string;
  joinDate: string;
  totalScans: number;
  accuracy: number;
  avatar?: string;
}

interface ProfilePageProps {
  onNavigate: (page: string) => void;
  userProfile: UserProfile;
  scanHistory: any[];
  onUpdateProfile: (profile: UserProfile) => void;
}

export function ProfilePage({ onNavigate, userProfile, scanHistory, onUpdateProfile }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(userProfile);

  const handleSaveProfile = () => {
    onUpdateProfile(editedProfile);
    setIsEditing(false);
  };

  const confirmedScans = scanHistory.filter(scan => scan.confirmed).length;
  const accuracyRate = scanHistory.length > 0 ? Math.round((confirmedScans / scanHistory.length) * 100) : 0;
  
  const thisMonthScans = scanHistory.filter(scan => {
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    return new Date(scan.timestamp) > monthAgo;
  }).length;

  const avgConfidence = scanHistory.length > 0 ? 
    Math.round(scanHistory.reduce((acc, scan) => acc + scan.confidence, 0) / scanHistory.length) : 0;

  const breedsCounted = {
    cattle: scanHistory.filter(scan => scan.animalType === 'cattle').length,
    buffalo: scanHistory.filter(scan => scan.animalType === 'buffalo').length
  };

  return (
    <div className="space-y-6">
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
          <h1 className="text-xl font-bold text-gray-800">My Profile</h1>
          <p className="text-sm text-gray-500">Manage your account & view statistics</p>
        </div>
      </div>

      {/* Profile Header */}
      <Card className="bg-gradient-to-r from-slate-700 to-slate-800 border-0 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20 border-4 border-white/20">
              <AvatarImage src={userProfile.avatar} />
              <AvatarFallback className="bg-white/20 text-white text-2xl">
                {userProfile.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">{userProfile.name}</h2>
              <p className="opacity-90">Field Level Worker</p>
              <Badge variant="secondary" className="mt-2 bg-white/20 text-white border-white/30">
                ID: {userProfile.employeeId}
              </Badge>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setIsEditing(!isEditing)}
              className="text-white hover:bg-white/20"
            >
              <Edit3 className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Overview */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-emerald-600 border-0 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{scanHistory.length}</div>
                <div className="text-sm opacity-90">Total Scans</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-600 border-0 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{accuracyRate}%</div>
                <div className="text-sm opacity-90">Accuracy Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-600 border-0 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{thisMonthScans}</div>
                <div className="text-sm opacity-90">This Month</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-600 border-0 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{avgConfidence}%</div>
                <div className="text-sm opacity-90">Avg Confidence</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <User className="h-5 w-5" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={editedProfile.name}
                  onChange={(e) => setEditedProfile({...editedProfile, name: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={editedProfile.phone}
                  onChange={(e) => setEditedProfile({...editedProfile, phone: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  value={editedProfile.email}
                  onChange={(e) => setEditedProfile({...editedProfile, email: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="region">Region</Label>
                <Input
                  id="region"
                  value={editedProfile.region}
                  onChange={(e) => setEditedProfile({...editedProfile, region: e.target.value})}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSaveProfile} className="flex-1">
                  Save Changes
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(false)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gray-500" />
                <span>{userProfile.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gray-500" />
                <span>{userProfile.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span>{userProfile.region}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span>Joined {userProfile.joinDate}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-800">Activity Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-slate-600">{breedsCounted.cattle}</div>
              <div className="text-sm text-slate-500">Cattle Scanned</div>
            </div>
            <div className="bg-emerald-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-emerald-600">{breedsCounted.buffalo}</div>
              <div className="text-sm text-emerald-500">Buffalo Scanned</div>
            </div>
          </div>
          
          <Separator />
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Confirmed Identifications</span>
              <Badge className="bg-emerald-100 text-emerald-800">{confirmedScans}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Pending Reviews</span>
              <Badge variant="secondary">{scanHistory.length - confirmedScans}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="bg-amber-50 border-amber-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-700">
            <Award className="h-5 w-5" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {scanHistory.length >= 10 && (
              <Badge className="bg-amber-100 text-amber-800 p-2 justify-center">
                🏆 10+ Scans
              </Badge>
            )}
            {accuracyRate >= 80 && (
              <Badge className="bg-emerald-100 text-emerald-800 p-2 justify-center">
                🎯 High Accuracy
              </Badge>
            )}
            {thisMonthScans >= 5 && (
              <Badge className="bg-slate-100 text-slate-800 p-2 justify-center">
                📈 Active Scanner
              </Badge>
            )}
            {avgConfidence >= 85 && (
              <Badge className="bg-blue-100 text-blue-800 p-2 justify-center">
                ⭐ Quality Expert
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}