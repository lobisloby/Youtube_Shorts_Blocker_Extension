import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { StatusBanner } from './components/StatusBanner';
import { StatsCard } from './components/StatsCard';
import { RedirectToggle } from './components/RedirectToggle';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { useSettings } from './hooks/useSettings';
import { Loader2 } from 'lucide-react';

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
    showToast(settings.enabled ? 'Shorts blocker paused' : 'Shorts blocker activated');
  };

  const handleToggleRedirect = async (value: boolean) => {
    await updateSettings({ redirectShorts: value });
    showToast(value ? 'Auto redirect enabled' : 'Auto redirect disabled');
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
      <Header enabled={settings.enabled} onToggle={handleToggleEnabled} />
      <StatusBanner enabled={settings.enabled} isOnYouTube={isOnYouTube} />
      <StatsCard stats={settings.stats} onReset={handleResetStats} />
      <RedirectToggle
        enabled={settings.enabled}
        redirectEnabled={settings.redirectShorts}
        onToggle={handleToggleRedirect}
      />
      <BlockingInfo enabled={settings.enabled} />
      <Footer />
      <Toast
        message={toast.message}
        visible={toast.visible}
        onClose={() => setToast({ ...toast, visible: false })}
      />
    </div>
  );
};

// What's being blocked info
const BlockingInfo: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const items = [
    { emoji: '🏠', text: 'Homepage shelf' },
    { emoji: '📱', text: 'Sidebar tab' },
    { emoji: '🔍', text: 'Search results' },
    { emoji: '📺', text: 'Watch page recs' },
    { emoji: '👤', text: 'Channel shorts' },
    { emoji: '🔔', text: 'Notifications' },
  ];

  return (
    <div className="mx-4 mt-4">
      <div className="bg-dark-800/30 rounded-2xl border border-dark-700/50 overflow-hidden">
        <div className="px-4 py-3 border-b border-dark-700/50">
          <span className="text-sm font-medium text-dark-300">
            {enabled ? "What's being blocked" : "What will be blocked"}
          </span>
        </div>
        <div className="p-3 grid grid-cols-2 gap-2">
          {items.map((item) => (
            <div
              key={item.text}
              className={`
                flex items-center gap-2 px-3 py-2 rounded-lg text-xs
                transition-all duration-300
                ${enabled
                  ? 'bg-accent-primary/10 text-accent-primary'
                  : 'bg-dark-700/30 text-dark-500'
                }
              `}
            >
              <span>{item.emoji}</span>
              <span className="truncate">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default App;