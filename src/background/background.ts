/**
 * YouTube Shorts Blocker - Background Script
 */

const STORAGE_KEY = 'ytShortsBlockerSettings';

const DEFAULT_SETTINGS = {
  enabled: true,
  blockHomepageShorts: true,
  blockSidebarShorts: true,
  blockSearchShorts: true,
  blockShortsPage: true,
  redirectShorts: true,
  showNotifications: false,
  stats: {
    totalBlocked: 0,
    totalRedirects: 0,
    lastUpdated: new Date().toISOString(),
  },
};

// Batch stats to avoid quota
let pendingBlocked = 0;
let pendingRedirects = 0;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

async function getSettings(): Promise<typeof DEFAULT_SETTINGS> {
  return new Promise((resolve) => {
    chrome.storage.sync.get([STORAGE_KEY], (result) => {
      if (chrome.runtime.lastError) {
        resolve({ ...DEFAULT_SETTINGS });
        return;
      }
      resolve(result[STORAGE_KEY] 
        ? { ...DEFAULT_SETTINGS, ...result[STORAGE_KEY] } 
        : { ...DEFAULT_SETTINGS });
    });
  });
}

async function saveSettings(s: typeof DEFAULT_SETTINGS): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ [STORAGE_KEY]: s }, () => {
      if (chrome.runtime.lastError) {
        console.error('[YTB]', chrome.runtime.lastError.message);
      }
      resolve();
    });
  });
}

function flushStats(): void {
  if (saveTimer) return;
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    if (pendingBlocked === 0 && pendingRedirects === 0) return;
    
    const s = await getSettings();
    s.stats.totalBlocked += pendingBlocked;
    s.stats.totalRedirects += pendingRedirects;
    s.stats.lastUpdated = new Date().toISOString();
    pendingBlocked = 0;
    pendingRedirects = 0;
    await saveSettings(s);
  }, 10000); // Save at most every 10 seconds
}

// Redirect shorts URLs
async function checkRedirect(tabId: number, url: string): Promise<void> {
  try {
    const u = new URL(url);
    if (!u.hostname.includes('youtube.com') || !u.pathname.startsWith('/shorts/')) return;
    
    const s = await getSettings();
    if (!s.enabled || !s.redirectShorts) return;
    
    const videoId = u.pathname.split('/shorts/')[1]?.split('/')[0]?.split('?')[0];
    if (!videoId) return;
    
    const newUrl = `https://www.youtube.com/watch?v=${videoId}`;
    chrome.tabs.update(tabId, { url: newUrl });
    
    pendingRedirects++;
    flushStats();
  } catch {
    // Ignore
  }
}

// Navigation listeners
chrome.webNavigation.onBeforeNavigate.addListener(
  (d) => { if (d.frameId === 0) checkRedirect(d.tabId, d.url); },
  { url: [{ hostContains: 'youtube.com' }] }
);

chrome.webNavigation.onHistoryStateUpdated.addListener(
  (d) => { if (d.frameId === 0) checkRedirect(d.tabId, d.url); },
  { url: [{ hostContains: 'youtube.com' }] }
);

// Message handler
chrome.runtime.onMessage.addListener((msg, _sender, respond) => {
  (async () => {
    try {
      if (msg.type === 'INCREMENT_BLOCKED') {
        pendingBlocked += (msg.payload?.count || 1);
        flushStats();
        respond({ success: true });
      } else if (msg.type === 'RESET_STATS') {
        pendingBlocked = 0;
        pendingRedirects = 0;
        const s = await getSettings();
        s.stats = { totalBlocked: 0, totalRedirects: 0, lastUpdated: new Date().toISOString() };
        await saveSettings(s);
        respond({ success: true, data: s.stats });
      } else {
        respond({ success: false });
      }
    } catch (e) {
      respond({ success: false });
    }
  })();
  return true;
});

// Install handler
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    await saveSettings(DEFAULT_SETTINGS);
  }
});

console.log('[YTB] Background loaded');