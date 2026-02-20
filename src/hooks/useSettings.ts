import { useState, useEffect, useCallback } from 'react';
import { ExtensionSettings, DEFAULT_SETTINGS, STORAGE_KEY } from '../utils/types';

export function useSettings() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load settings from storage
  const loadSettings = useCallback(async () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
        return new Promise<void>((resolve) => {
          chrome.storage.sync.get([STORAGE_KEY], (result) => {
            if (chrome.runtime.lastError) {
              console.error('Storage error:', chrome.runtime.lastError);
              setError('Failed to load settings');
              setLoading(false);
              resolve();
              return;
            }
            
            const stored = result[STORAGE_KEY];
            setSettings(stored ? { ...DEFAULT_SETTINGS, ...stored } : DEFAULT_SETTINGS);
            setLoading(false);
            resolve();
          });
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
      console.error('Load settings error:', err);
      setError('Failed to load settings');
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Listen for external changes
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      const handler = (changes: { [key: string]: chrome.StorageChange }, areaName: string) => {
        if (areaName === 'sync' && changes[STORAGE_KEY]?.newValue) {
          setSettings({ ...DEFAULT_SETTINGS, ...changes[STORAGE_KEY].newValue });
        }
      };

      chrome.storage.onChanged.addListener(handler);
      return () => chrome.storage.onChanged.removeListener(handler);
    }
  }, []);

  // Update a single setting
  const updateSettings = useCallback(async (updates: Partial<ExtensionSettings>): Promise<void> => {
    const newSettings = { ...settings, ...updates };
    
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      return new Promise((resolve, reject) => {
        chrome.storage.sync.set({ [STORAGE_KEY]: newSettings }, () => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          setSettings(newSettings);
          resolve();
        });
      });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    }
  }, [settings]);

  // Toggle enabled state
  const toggleEnabled = useCallback(async () => {
    await updateSettings({ enabled: !settings.enabled });
  }, [settings.enabled, updateSettings]);

  // Reset statistics
  const resetStats = useCallback(async () => {
    const newStats = {
      totalBlocked: 0,
      totalRedirects: 0,
      lastUpdated: new Date().toISOString(),
    };
    await updateSettings({ stats: newStats });
  }, [updateSettings]);

  return {
    settings,
    loading,
    error,
    updateSettings,
    toggleEnabled,
    resetStats,
    reload: loadSettings,
  };
}