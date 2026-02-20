import { useState, useEffect, useCallback } from 'react';
import { ExtensionSettings, DEFAULT_SETTINGS, STORAGE_KEY } from '../utils/types';

export function useSettings() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
        return new Promise<void>((resolve) => {
          chrome.storage.sync.get([STORAGE_KEY], (result) => {
            if (chrome.runtime.lastError) {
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
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSettings(); }, [loadSettings]);

  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      const handler = (changes: { [key: string]: chrome.StorageChange }, area: string) => {
        if (area === 'sync' && changes[STORAGE_KEY]?.newValue) {
          setSettings({ ...DEFAULT_SETTINGS, ...changes[STORAGE_KEY].newValue });
        }
      };
      chrome.storage.onChanged.addListener(handler);
      return () => chrome.storage.onChanged.removeListener(handler);
    }
  }, []);

  const updateSettings = useCallback(async (updates: Partial<ExtensionSettings>) => {
    const updated = { ...settings, ...updates };
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      return new Promise<void>((resolve) => {
        chrome.storage.sync.set({ [STORAGE_KEY]: updated }, () => {
          setSettings(updated);
          resolve();
        });
      });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSettings(updated);
    }
  }, [settings]);

  const toggleEnabled = useCallback(async () => {
    await updateSettings({ enabled: !settings.enabled });
  }, [settings.enabled, updateSettings]);

  const resetStats = useCallback(async () => {
    await updateSettings({
      stats: { totalBlocked: 0, totalRedirects: 0, lastUpdated: new Date().toISOString() },
    });
  }, [updateSettings]);

  return { settings, loading, error, updateSettings, toggleEnabled, resetStats, reload: loadSettings };
}