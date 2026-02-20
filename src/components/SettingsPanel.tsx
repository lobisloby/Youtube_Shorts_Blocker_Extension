import React from 'react';
import { 
  Home, 
  Search, 
  PanelLeft,
  ExternalLink,
  Settings,
  Pause
} from 'lucide-react';
import { SettingItem } from './SettingItem';
import { ExtensionSettings } from '../utils/types';

interface SettingsPanelProps {
  settings: ExtensionSettings;
  onUpdateSetting: (key: keyof ExtensionSettings, value: boolean) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  settings, 
  onUpdateSetting 
}) => {
  const blockingSettings = [
    {
      key: 'blockHomepageShorts' as const,
      icon: Home,
      title: 'Homepage Shorts',
      description: 'Hide Shorts shelf on home page',
    },
    {
      key: 'blockSidebarShorts' as const,
      icon: PanelLeft,
      title: 'Sidebar Tab',
      description: 'Hide Shorts from navigation menu',
    },
    {
      key: 'blockSearchShorts' as const,
      icon: Search,
      title: 'Search & Recommendations',
      description: 'Hide Shorts from results & suggestions',
    },
    {
      key: 'redirectShorts' as const,
      icon: ExternalLink,
      title: 'Auto Redirect',
      description: 'Convert /shorts/ URLs to /watch/',
    },
  ];

  return (
    <div className="mx-4 mt-4">
      <div className="bg-dark-800/30 rounded-2xl border border-dark-700/50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-dark-700/50">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-dark-400" />
            <span className="text-sm font-medium text-dark-300">Blocking Options</span>
          </div>
          {!settings.enabled && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-500/10">
              <Pause className="w-3 h-3 text-amber-500" />
              <span className="text-[10px] font-medium text-amber-500">Paused</span>
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="p-2 space-y-0.5">
          {blockingSettings.map((setting) => (
            <SettingItem
              key={setting.key}
              icon={setting.icon}
              title={setting.title}
              description={setting.description}
              enabled={settings[setting.key] as boolean}
              onChange={(value) => onUpdateSetting(setting.key, value)}
              disabled={!settings.enabled}
            />
          ))}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2.5 bg-dark-900/30 border-t border-dark-700/30">
          <p className="text-[10px] text-dark-500 text-center">
            Changes apply instantly • Refresh YouTube tab if needed
          </p>
        </div>
      </div>
    </div>
  );
};