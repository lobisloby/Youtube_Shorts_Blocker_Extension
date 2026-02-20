import React from 'react';
import { 
  Home, 
  Search, 
  Sidebar,
  ExternalLink,
  Bell,
  Settings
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
      description: 'Remove Shorts shelf from home',
    },
    {
      key: 'blockSidebarShorts' as const,
      icon: Sidebar,
      title: 'Sidebar Tab',
      description: 'Hide Shorts from navigation',
    },
    {
      key: 'blockSearchShorts' as const,
      icon: Search,
      title: 'Search & Recommendations',
      description: 'Filter Shorts from results',
    },
    {
      key: 'redirectShorts' as const,
      icon: ExternalLink,
      title: 'Auto Redirect',
      description: 'Convert Shorts to regular videos',
    },
  ];

  return (
    <div className="mx-4 mt-4">
      <div className="bg-dark-800/30 rounded-2xl border border-dark-700/50 overflow-hidden">
        {/* Section header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-dark-700/50">
          <Settings className="w-4 h-4 text-dark-400" />
          <span className="text-sm font-medium text-dark-300">Blocking Options</span>
        </div>

        {/* Settings list */}
        <div className="p-2">
          {blockingSettings.map((setting, index) => (
            <React.Fragment key={setting.key}>
              <SettingItem
                icon={setting.icon}
                title={setting.title}
                description={setting.description}
                enabled={settings[setting.key]}
                onChange={(value) => onUpdateSetting(setting.key, value)}
                disabled={!settings.enabled}
              />
              {index < blockingSettings.length - 1 && (
                <div className="h-px bg-dark-700/30 mx-3" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};