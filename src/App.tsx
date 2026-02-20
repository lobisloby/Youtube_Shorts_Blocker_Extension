import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { StatusBanner } from './components/StatusBanner';
import { StatsCard } from './components/StatsCard';
import { SettingsPanel } from './components/SettingsPanel';
import { Footer } from './components/Footer';
import { useSettings } from './hooks/useSettings';
import { ExtensionSettings } from './utils/types';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const { settings, loading, updateSettings, resetStats, toggleEnabled } = useSettings();
  const [isOnYouTube, setIsOnYouTube] = useState(false);

  // Check if current tab is YouTube
  useEffect(() => {
    checkCurrentTab();
  }, []);

  const checkCurrentTab = async () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        setIsOnYouTube(tab?.url?.includes('youtube.com') || false);
      } else {
        // Development mode
        setIsOnYouTube(true);
      }
    } catch (error) {
      console.error('Error checking tab:', error);
      setIsOnYouTube(false);
    }
  };

  const handleUpdateSetting = async (key: keyof ExtensionSettings, value: boolean) => {
    await updateSettings({ [key]: value });
  };

  const handleResetStats = async () => {
    if (window.confirm('Reset all statistics? This cannot be undone.')) {
      await resetStats();
    }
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
    <div className="flex flex-col min-h-[480px] bg-dark-900">
      {/* Header with main toggle */}
      <Header 
        enabled={settings.enabled} 
        onToggle={toggleEnabled} 
      />

      {/* Status banner */}
      <StatusBanner 
        enabled={settings.enabled} 
        isOnYouTube={isOnYouTube} 
      />

      {/* Statistics */}
      <StatsCard 
        stats={settings.stats} 
        onReset={handleResetStats} 
      />

      {/* Settings */}
      <SettingsPanel 
        settings={settings} 
        onUpdateSetting={handleUpdateSetting} 
      />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default App;