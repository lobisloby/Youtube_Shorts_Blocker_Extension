import React from 'react';
import { Power } from 'lucide-react';

interface HeaderProps {
  enabled: boolean;
  onToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ enabled, onToggle }) => {
  return (
    <header className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark-800 via-dark-900 to-dark-950" />
      
      {/* Glow effect when enabled */}
      {enabled && (
        <div className="absolute top-0 right-0 w-40 h-40 bg-accent-primary/5 rounded-full blur-3xl" />
      )}

      {/* Content */}
      <div className="relative px-5 py-5">
        <div className="flex items-center justify-between">
          {/* Logo and title */}
          <div className="flex items-center gap-3">
            {/* Extension Icon - Using actual PNG */}
            <div className={`
              relative w-12 h-12 rounded-xl overflow-hidden
              transition-all duration-500 flex items-center justify-center
              ${enabled
                ? 'shadow-lg shadow-accent-primary/20 ring-2 ring-accent-primary/30'
                : 'opacity-50 grayscale'
              }
            `}>
              <img 
                src="icons/icon48.png" 
                alt="Shorts Blocker"
                className="w-10 h-10 object-contain"
              />
              
              {/* Active indicator dot */}
              {enabled && (
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-accent-primary rounded-full border-2 border-dark-900 animate-pulse" />
              )}
            </div>

            {/* Title */}
            <div>
              <h1 className="text-base font-bold text-dark-50">
                Shorts Blocker
              </h1>
              <p className={`text-[11px] transition-colors duration-300 ${
                enabled ? 'text-accent-primary' : 'text-dark-500'
              }`}>
                {enabled ? 'Protection Active' : 'Protection Paused'}
              </p>
            </div>
          </div>

          {/* Power toggle button */}
          <button
            onClick={onToggle}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm
              transition-all duration-300 group active:scale-95
              ${enabled
                ? 'bg-accent-primary text-white shadow-lg shadow-accent-primary/25 hover:shadow-accent-primary/40 hover:bg-accent-secondary'
                : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
              }
            `}
          >
            <Power className={`
              w-4 h-4 transition-transform duration-500 
              ${enabled ? 'group-hover:rotate-180' : ''}
            `} />
            {enabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
    </header>
  );
};