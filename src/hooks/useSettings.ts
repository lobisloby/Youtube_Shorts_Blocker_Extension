import { useState, useEffect, useCallback } from 'react';
import { ExtensionSettings, DEFAULT_SETTINGS, ExtensionMessage } from '../utils/types';

const STORAGE_KEY = 'ytShortsBlockerSettings';

/**
 * Custom hook for managing extension settings
 */
export function useSettings() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  // Listen for storage changes
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      const handleChange = (changes: { [key: string]: chrome.StorageChange }) => {
        if (changes[STORAGE_KEY]) {
          setSettings(changes[STORAGE_KEY].newValue);
        }
      };

      chrome.storage.onChanged.addListener(handleChange);
      return () => chrome.storage.onChanged.removeListener(handleChange);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.sync.get([STORAGE_KEY], (result) => {
          const stored = result[STORAGE_KEY] as ExtensionSettings | undefined;
          setSettings(stored ? { ...DEFAULT_SETTINGS, ...stored } : DEFAULT_SETTINGS);
          setLoading(false);
        });
      } else {
        // Development fallback
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
        }
        setLoading(false);
      }
    } catch (err) {
      setError('Failed to load settings');
      setLoading(false);
    }
  }, []);

  const updateSettings = useCallback(async (newSettings: Partial<ExtensionSettings>) => {
    try {
      const updated = { ...settings, ...newSettings };
      
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.sync.set({ [STORAGE_KEY]: updated });
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
      
      setSettings(updated);
      return updated;
    } catch (err) {
      setError('Failed to save settings');
      throw err;
    }
  }, [settings]);

  const resetStats = useCallback(async () => {
    const resetStatsData = {
      totalBlocked: 0,
      totalRedirects: 0,
      lastUpdated: new Date().toISOString(),
    };
    
    await updateSettings({ stats: resetStatsData });
  }, [updateSettings]);

  const toggleEnabled = useCallback(async () => {
    await updateSettings({ enabled: !settings.enabled });
  }, [settings.enabled, updateSettings]);

  return {
    settings,
    loading,
    error,
    updateSettings,
    resetStats,
    toggleEnabled,
    reload: loadSettings,
  };
}