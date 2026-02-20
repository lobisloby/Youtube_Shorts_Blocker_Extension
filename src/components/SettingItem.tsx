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
    <div className={`
      flex items-center justify-between p-3 rounded-xl
      transition-all duration-200
      ${disabled ? 'opacity-50' : 'hover:bg-dark-700/50'}
    `}>
      <div className="flex items-center gap-3">
        <div className={`
          p-2 rounded-lg transition-colors duration-200
          ${enabled && !disabled ? 'bg-accent-primary/20 text-accent-primary' : 'bg-dark-700 text-dark-400'}
        `}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-medium text-dark-100">{title}</h3>
          <p className="text-xs text-dark-400 mt-0.5">{description}</p>
        </div>
      </div>
      <Toggle 
        enabled={enabled} 
        onChange={onChange} 
        size="sm" 
        disabled={disabled}
      />
    </div>
  );
};