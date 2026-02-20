import React from 'react';
import { Shield, ShieldOff, Power } from 'lucide-react';

interface HeaderProps {
  enabled: boolean;
  onToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ enabled, onToggle }) => {
  return (
    <header className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-dark-800 via-dark-900 to-dark-950" />
      {enabled && (
        <div className="absolute top-0 right-0 w-40 h-40 bg-accent-primary/5 rounded-full blur-3xl" />
      )}

      <div className="relative px-5 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`
              p-2.5 rounded-xl transition-all duration-500
              ${enabled
                ? 'bg-accent-primary/20 shadow-lg shadow-accent-primary/10'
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
              <h1 className="text-base font-bold text-dark-50">Shorts Blocker</h1>
              <p className="text-[11px] text-dark-500">YouTube Focus Mode</p>
            </div>
          </div>

          <button
            onClick={onToggle}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm
              transition-all duration-300 group active:scale-95
              ${enabled
                ? 'bg-accent-primary text-white shadow-lg shadow-accent-primary/25 hover:shadow-accent-primary/40'
                : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
              }
            `}
          >
            <Power className={`w-4 h-4 transition-transform duration-500 ${enabled ? 'group-hover:rotate-180' : ''}`} />
            {enabled ? 'Active' : 'Paused'}
          </button>
        </div>
      </div>
    </header>
  );
};