import React from 'react';
import { CheckCircle, PauseCircle, AlertCircle } from 'lucide-react';

interface StatusBannerProps {
  enabled: boolean;
  isOnYouTube: boolean;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({ enabled, isOnYouTube }) => {
  if (!isOnYouTube) {
    return (
      <div className="mx-4 mt-4">
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-400">Not on YouTube</p>
            <p className="text-xs text-amber-500/70 mt-0.5">
              Visit YouTube to see the blocker in action
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-4 mt-4">
      <div className={`
        flex items-center gap-3 px-4 py-3 rounded-xl border
        transition-all duration-300
        ${enabled 
          ? 'bg-accent-primary/10 border-accent-primary/20' 
          : 'bg-dark-700/50 border-dark-600/50'
        }
      `}>
        {enabled ? (
          <CheckCircle className="w-5 h-5 text-accent-primary flex-shrink-0" />
        ) : (
          <PauseCircle className="w-5 h-5 text-dark-400 flex-shrink-0" />
        )}
        <div>
          <p className={`text-sm font-medium ${enabled ? 'text-accent-primary' : 'text-dark-300'}`}>
            {enabled ? 'Protection Active' : 'Protection Paused'}
          </p>
          <p className="text-xs text-dark-400 mt-0.5">
            {enabled 
              ? 'Shorts are being blocked on this page' 
              : 'Enable to start blocking Shorts'
            }
          </p>
        </div>
      </div>
    </div>
  );
};