import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Toggle } from './Toggle';

interface SettingItemProps {
  icon: LucideIcon;
  title: string;
  description: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  disabled?: boolean;
}

export const SettingItem: React.FC<SettingItemProps> = ({
  icon: Icon,
  title,
  description,
  enabled,
  onChange,
  disabled = false,
}) => {
  return (
    <div 
      className={`
        flex items-center justify-between p-3 rounded-xl
        transition-all duration-200
        ${disabled ? 'opacity-40 pointer-events-none' : 'hover:bg-dark-700/50 cursor-pointer'}
      `}
      onClick={() => !disabled && onChange(!enabled)}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className={`
          p-2 rounded-lg transition-all duration-300
          ${enabled && !disabled 
            ? 'bg-accent-primary/20 text-accent-primary' 
            : 'bg-dark-700 text-dark-500'
          }
        `}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className={`
            text-sm font-medium truncate transition-colors
            ${enabled && !disabled ? 'text-dark-100' : 'text-dark-400'}
          `}>
            {title}
          </h3>
          <p className="text-xs text-dark-500 mt-0.5 truncate">{description}</p>
        </div>
      </div>
      <div className="ml-3 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        <Toggle 
          enabled={enabled} 
          onChange={onChange} 
          size="sm" 
          disabled={disabled}
        />
      </div>
    </div>
  );
};