import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { StatusBanner } from './components/StatusBanner';
import { StatsCard } from './components/StatsCard';
import { SettingsPanel } from './components/SettingsPanel';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { useSettings } from './hooks/useSettings';
import { ExtensionSettings } from './utils/types';
import { Loader2 } from 'lucide-react';

const SETTING_LABELS: Record<string, string> = {
  blockHomepageShorts: 'Homepage Shorts',
  blockSidebarShorts: 'Sidebar Tab',
  blockSearchShorts: 'Search & Recommendations',
  redirectShorts: 'Auto Redirect',
  enabled: 'Protection',
};

const App: React.FC = () => {
  const { settings, loading, updateSettings, resetStats, toggleEnabled } = useSettings();
  const [isOnYouTube, setIsOnYouTube] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '' });

  useEffect(() => {
    checkCurrentTab();
  }, []);

  const checkCurrentTab = async () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        setIsOnYouTube(tab?.url?.includes('youtube.com') || false);
      } else {
        setIsOnYouTube(true);
      }
    } catch {
      setIsOnYouTube(false);
    }
  };

  const showToast = useCallback((message: string) => {
    setToast({ visible: true, message });
  }, []);

  const handleToggleEnabled = async () => {
    await toggleEnabled();
    showToast(settings.enabled ? 'Protection paused' : 'Protection activated');
  };

  const handleUpdateSetting = async (key: keyof ExtensionSettings, value: boolean) => {
    await updateSettings({ [key]: value });
    const label = SETTING_LABELS[key] || key;
    showToast(`${label}: ${value ? 'ON' : 'OFF'}`);
  };

  const handleResetStats = async () => {
    await resetStats();
    showToast('Statistics reset');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[480px] bg-dark-900">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-accent-primary animate-spin" />
          <p className="text-sm text-dark-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col min-h-[480px] bg-dark-900">
      <Header 
        enabled={settings.enabled} 
        onToggle={handleToggleEnabled} 
      />

      <StatusBanner 
        enabled={settings.enabled} 
        isOnYouTube={isOnYouTube} 
      />

      <StatsCard 
        stats={settings.stats} 
        onReset={handleResetStats} 
      />

      <SettingsPanel 
        settings={settings} 
        onUpdateSetting={handleUpdateSetting} 
      />

      <Footer />

      {/* Toast notification */}
      <Toast
        message={toast.message}
        visible={toast.visible}
        onClose={() => setToast({ ...toast, visible: false })}
      />
    </div>
  );
};

export default App;