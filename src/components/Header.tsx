import React from 'react';
import { Shield, ShieldOff } from 'lucide-react';

interface HeaderProps {
  enabled: boolean;
  onToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ enabled, onToggle }) => {
  return (
    <header className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark-800 via-dark-900 to-dark-950" />
      
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent-primary/5 rounded-full blur-2xl" />
      
      {/* Content */}
      <div className="relative px-5 py-6">
        <div className="flex items-center justify-between">
          {/* Logo and title */}
          <div className="flex items-center gap-3">
            <div className={`
              p-2.5 rounded-xl transition-all duration-300
              ${enabled 
                ? 'bg-accent-primary/20 shadow-lg shadow-accent-primary/20' 
                : 'bg-dark-700'
              }
            `}>
              {enabled ? (
                <Shield className="w-6 h-6 text-accent-primary" strokeWidth={2.5} />
              ) : (
                <ShieldOff className="w-6 h-6 text-dark-400" strokeWidth={2.5} />
              )}
            </div>
            
            <div>
              <h1 className="text-lg font-bold text-dark-50">
                Shorts Blocker
              </h1>
              <p className="text-xs text-dark-400">
                YouTube Focus Mode
              </p>
            </div>
          </div>
          
          {/* Main toggle */}
          <button
            onClick={onToggle}
            className={`
              px-4 py-2 rounded-lg font-medium text-sm
              transition-all duration-300 ease-out
              ${enabled
                ? 'bg-accent-primary text-white shadow-lg shadow-accent-primary/30 hover:bg-accent-secondary'
                : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
              }
            `}
          >
            {enabled ? 'Active' : 'Paused'}
          </button>
        </div>
      </div>
    </header>
  );
};