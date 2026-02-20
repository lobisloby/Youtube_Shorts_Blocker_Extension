/**
 * YouTube Shorts Blocker - Background Service Worker
 * Handles URL redirects and message passing
 */

import { 
  ExtensionSettings, 
  DEFAULT_SETTINGS, 
  ExtensionMessage, 
  MessageResponse 
} from '../utils/types';

// Storage key
const STORAGE_KEY = 'ytShortsBlockerSettings';

/**
 * Get settings from storage
 */
async function getSettings(): Promise<ExtensionSettings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get([STORAGE_KEY], (result) => {
      const settings = result[STORAGE_KEY] as ExtensionSettings | undefined;
      resolve(settings ? { ...DEFAULT_SETTINGS, ...settings } : DEFAULT_SETTINGS);
    });
  });
}

/**
 * Save settings to storage
 */
async function saveSettings(settings: ExtensionSettings): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ [STORAGE_KEY]: settings }, resolve);
  });
}

/**
 * Check if URL is a YouTube Shorts URL
 */
function isShortsUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.includes('youtube.com') && 
           urlObj.pathname.startsWith('/shorts/');
  } catch {
    return false;
  }
}

/**
 * Convert Shorts URL to regular video URL
 */
function convertShortsUrl(shortsUrl: string): string {
  const url = new URL(shortsUrl);
  const videoId = url.pathname.replace('/shorts/', '').split('/')[0];
  return `https://www.youtube.com/watch?v=${videoId}`;
}

/**
 * Handle Shorts URL redirect
 */
async function handleShortsRedirect(
  tabId: number, 
  url: string
): Promise<void> {
  const settings = await getSettings();
  
  if (!settings.enabled || !settings.redirectShorts) {
    return;
  }
  
  if (isShortsUrl(url)) {
    const newUrl = convertShortsUrl(url);
    
    // Update the tab with the new URL
    chrome.tabs.update(tabId, { url: newUrl });
    
    // Increment redirect counter
    const newStats = {
      ...settings.stats,
      totalRedirects: settings.stats.totalRedirects + 1,
      lastUpdated: new Date().toISOString(),
    };
    
    await saveSettings({ ...settings, stats: newStats });
    
    console.log(`[YT Shorts Blocker] Redirected: ${url} → ${newUrl}`);
  }
}

/**
 * Listen for navigation events to redirect Shorts
 */
chrome.webNavigation.onBeforeNavigate.addListener(
  async (details) => {
    // Only handle main frame navigation
    if (details.frameId !== 0) return;
    
    await handleShortsRedirect(details.tabId, details.url);
  },
  { url: [{ hostContains: 'youtube.com' }] }
);

/**
 * Also listen for history state updates (YouTube uses SPA navigation)
 */
chrome.webNavigation.onHistoryStateUpdated.addListener(
  async (details) => {
    if (details.frameId !== 0) return;
    
    await handleShortsRedirect(details.tabId, details.url);
  },
  { url: [{ hostContains: 'youtube.com' }] }
);

/**
 * Handle messages from popup and content scripts
 */
chrome.runtime.onMessage.addListener(
  (
    message: ExtensionMessage, 
    _sender, 
    sendResponse: (response: MessageResponse) => void
  ) => {
    handleMessage(message)
      .then(sendResponse)
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });
    
    // Return true to indicate async response
    return true;
  }
);

/**
 * Process incoming messages
 */
async function handleMessage(message: ExtensionMessage): Promise<MessageResponse> {
  const settings = await getSettings();
  
  switch (message.type) {
    case 'GET_SETTINGS':
      return { success: true, data: settings };
    
    case 'UPDATE_SETTINGS':
      if (message.payload) {
        const updated = { ...settings, ...message.payload };
        await saveSettings(updated);
        return { success: true, data: updated };
      }
      return { success: false, error: 'No payload provided' };
    
    case 'INCREMENT_BLOCKED':
      const blockedStats = {
        ...settings.stats,
        totalBlocked: settings.stats.totalBlocked + 1,
        lastUpdated: new Date().toISOString(),
      };
      await saveSettings({ ...settings, stats: blockedStats });
      return { success: true, data: blockedStats };
    
    case 'INCREMENT_REDIRECTS':
      const redirectStats = {
        ...settings.stats,
        totalRedirects: settings.stats.totalRedirects + 1,
        lastUpdated: new Date().toISOString(),
      };
      await saveSettings({ ...settings, stats: redirectStats });
      return { success: true, data: redirectStats };
    
    case 'GET_STATS':
      return { success: true, data: settings.stats };
    
    case 'RESET_STATS':
      const resetStatsData = {
        totalBlocked: 0,
        totalRedirects: 0,
        lastUpdated: new Date().toISOString(),
      };
      await saveSettings({ ...settings, stats: resetStatsData });
      return { success: true, data: resetStatsData };
    
    default:
      return { success: false, error: 'Unknown message type' };
  }
}

/**
 * Initialize extension on install
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // Set default settings on first install
    await saveSettings(DEFAULT_SETTINGS);
    console.log('[YT Shorts Blocker] Extension installed with default settings');
  }
});

// Log that background script is running
console.log('[YT Shorts Blocker] Background service worker loaded');

export {};