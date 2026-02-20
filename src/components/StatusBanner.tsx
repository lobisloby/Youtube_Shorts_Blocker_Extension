import React from 'react';
import { CheckCircle, PauseCircle, AlertCircle, ExternalLink } from 'lucide-react';

interface StatusBannerProps {
  enabled: boolean;
  isOnYouTube: boolean;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({ enabled, isOnYouTube }) => {
  if (!isOnYouTube) {
    return (
      <div className="mx-4 mt-4">
        <div className="flex items-center gap-3 px-4 py-3 bg-dark-800/50 border border-dark-700/50 rounded-xl">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-dark-200">Not on YouTube</p>
            <p className="text-[11px] text-dark-500 mt-0.5">
              Open YouTube to see the blocker in action
            </p>
          </div>
          <a
            href="https://www.youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-dark-700 hover:bg-dark-600 transition-colors"
            title="Open YouTube"
          >
            <ExternalLink className="w-3.5 h-3.5 text-dark-300" />
          </a>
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
          <p className="text-[11px] text-dark-500 mt-0.5">
            {enabled 
              ? 'YouTube Shorts are being blocked' 
              : 'Toggle above to resume blocking'
            }
          </p>
        </div>
      </div>
    </div>
  );
};