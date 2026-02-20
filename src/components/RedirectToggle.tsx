import React from 'react';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { Toggle } from './Toggle';

interface RedirectToggleProps {
  enabled: boolean;
  redirectEnabled: boolean;
  onToggle: (value: boolean) => void;
}

export const RedirectToggle: React.FC<RedirectToggleProps> = ({
  enabled,
  redirectEnabled,
  onToggle,
}) => {
  return (
    <div className="mx-4 mt-4">
      <div className={`
        bg-dark-800/30 rounded-2xl border border-dark-700/50 overflow-hidden
        transition-opacity duration-300
        ${!enabled ? 'opacity-40 pointer-events-none' : ''}
      `}>
        <div
          className="flex items-center justify-between p-4 cursor-pointer hover:bg-dark-700/30 transition-colors"
          onClick={() => enabled && onToggle(!redirectEnabled)}
        >
          <div className="flex items-center gap-3">
            <div className={`
              p-2 rounded-lg transition-all duration-300
              ${redirectEnabled
                ? 'bg-accent-primary/20 text-accent-primary'
                : 'bg-dark-700 text-dark-500'
              }
            `}>
              <ExternalLink className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-dark-100">Auto Redirect</h3>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[11px] text-dark-500">/shorts/</span>
                <ArrowRight className="w-3 h-3 text-dark-500" />
                <span className="text-[11px] text-dark-500">/watch?v=</span>
              </div>
            </div>
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <Toggle
              enabled={redirectEnabled}
              onChange={onToggle}
              size="sm"
              disabled={!enabled}
            />
          </div>
        </div>
      </div>
    </div>
  );
};