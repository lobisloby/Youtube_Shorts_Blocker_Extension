import { ExtensionSettings, DEFAULT_SETTINGS, BlockingStats } from './types';

// Storage key
const STORAGE_KEY = 'ytShortsBlockerSettings';

/**
 * Get settings from Chrome storage
 */
export async function getSettings(): Promise<ExtensionSettings> {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.get([STORAGE_KEY], (result) => {
        const settings = result[STORAGE_KEY] as ExtensionSettings | undefined;
        resolve(settings ? { ...DEFAULT_SETTINGS, ...settings } : DEFAULT_SETTINGS);
      });
    } else {
      // Fallback for development
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        resolve({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
      } else {
        resolve(DEFAULT_SETTINGS);
      }
    }
  });
}

/**
 * Save settings to Chrome storage
 */
export async function saveSettings(settings: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
  const current = await getSettings();
  const updated = { ...current, ...settings };
  
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.set({ [STORAGE_KEY]: updated }, () => {
        resolve(updated);
      });
    } else {
      // Fallback for development
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      resolve(updated);
    }
  });
}

/**
 * Increment blocked counter
 */
export async function incrementBlocked(count: number = 1): Promise<BlockingStats> {
  const settings = await getSettings();
  const newStats: BlockingStats = {
    ...settings.stats,
    totalBlocked: settings.stats.totalBlocked + count,
    lastUpdated: new Date().toISOString(),
  };
  
  await saveSettings({ stats: newStats });
  return newStats;
}

/**
 * Increment redirects counter
 */
export async function incrementRedirects(): Promise<BlockingStats> {
  const settings = await getSettings();
  const newStats: BlockingStats = {
    ...settings.stats,
    totalRedirects: settings.stats.totalRedirects + 1,
    lastUpdated: new Date().toISOString(),
  };
  
  await saveSettings({ stats: newStats });
  return newStats;
}

/**
 * Reset all statistics
 */
export async function resetStats(): Promise<BlockingStats> {
  const newStats: BlockingStats = {
    totalBlocked: 0,
    totalRedirects: 0,
    lastUpdated: new Date().toISOString(),
  };
  
  await saveSettings({ stats: newStats });
  return newStats;
}