import React from 'react';
import { Home, Camera, Database, History, User } from 'lucide-react';
import { Button } from './ui/button';

interface BottomNavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function BottomNavigation({ currentPage, onNavigate }: BottomNavigationProps) {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home', color: 'text-slate-600' },
    { id: 'scan', icon: Camera, label: 'Scan', color: 'text-slate-600' },
    { id: 'database', icon: Database, label: 'Breeds', color: 'text-emerald-600' },
    { id: 'history', icon: History, label: 'History', color: 'text-slate-600' },
    { id: 'profile', icon: User, label: 'Profile', color: 'text-amber-600' },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 px-2 py-2 z-50">
      <div className="flex justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => onNavigate(item.id)}
              className={`flex-col gap-1 h-auto py-2 px-3 min-w-0 ${
                isActive 
                  ? `${item.color} bg-slate-50`
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
              <span className={`text-xs ${isActive ? 'font-medium' : ''}`}>
                {item.label}
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}