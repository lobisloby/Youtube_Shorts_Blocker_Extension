/**
 * YouTube Shorts Blocker - Content Script
 * Removes Shorts elements from YouTube pages
 */

import { ExtensionSettings, DEFAULT_SETTINGS } from '../utils/types';

// Storage key
const STORAGE_KEY = 'ytShortsBlockerSettings';

// Track removed elements for stats
let removedCount = 0;
let lastReportedCount = 0;

/**
 * Selectors for Shorts elements on YouTube
 */
const SHORTS_SELECTORS = {
  // Homepage Shorts shelf
  homepageShelf: [
    'ytd-rich-shelf-renderer[is-shorts]',
    'ytd-reel-shelf-renderer',
    'ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])',
    'ytd-rich-section-renderer:has([is-shorts])',
  ],
  
  // Sidebar/Navigation Shorts tab
  sidebarTab: [
    'ytd-guide-entry-renderer a[title="Shorts"]',
    'ytd-mini-guide-entry-renderer a[title="Shorts"]',
    'ytd-guide-entry-renderer:has(a[title="Shorts"])',
    'ytd-mini-guide-entry-renderer:has(a[title="Shorts"])',
    // Multiple language support
    'ytd-guide-entry-renderer a[href="/shorts"]',
    'ytd-mini-guide-entry-renderer a[href="/shorts"]',
  ],
  
  // Search results Shorts
  searchResults: [
    'ytd-reel-shelf-renderer',
    'ytd-video-renderer:has(a[href*="/shorts/"])',
    'ytd-grid-video-renderer:has(a[href*="/shorts/"])',
  ],
  
  // Shorts in video recommendations
  recommendations: [
    'ytd-compact-video-renderer:has(a[href*="/shorts/"])',
    'ytd-thumbnail-overlay-time-status-renderer[overlay-style="SHORTS"]',
    'ytd-grid-video-renderer:has(a[href*="/shorts/"])',
  ],
  
  // Shorts tab on channel pages
  channelTab: [
    'yt-tab-shape[tab-title="Shorts"]',
    'tp-yt-paper-tab:has([title="Shorts"])',
    'yt-chip-cloud-chip-renderer:has(yt-formatted-string[title="Shorts"])',
  ],
  
  // General Shorts links and overlays
  general: [
    '#shorts-container',
    'ytd-reel-video-renderer',
    '[is-shorts]',
  ],
};

/**
 * Get settings from storage
 */
async function getSettings(): Promise<ExtensionSettings> {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.get([STORAGE_KEY], (result) => {
        const settings = result[STORAGE_KEY] as ExtensionSettings | undefined;
        resolve(settings ? { ...DEFAULT_SETTINGS, ...settings } : DEFAULT_SETTINGS);
      });
    } else {
      resolve(DEFAULT_SETTINGS);
    }
  });
}

/**
 * Remove an element from the DOM
 */
function removeElement(element: Element): boolean {
  if (element && element.parentNode) {
    element.remove();
    removedCount++;
    return true;
  }
  return false;
}

/**
 * Hide element (alternative to removal)
 */
function hideElement(element: HTMLElement): void {
  element.style.display = 'none';
  element.style.visibility = 'hidden';
  element.style.height = '0';
  element.style.overflow = 'hidden';
  element.setAttribute('data-shorts-blocked', 'true');
  removedCount++;
}

/**
 * Remove elements by selectors
 */
function removeBySelectors(selectors: string[]): number {
  let count = 0;
  
  selectors.forEach((selector) => {
    try {
      const elements = document.querySelectorAll(selector);
      elements.forEach((element) => {
        if (!element.hasAttribute('data-shorts-blocked')) {
          if (removeElement(element)) {
            count++;
          }
        }
      });
    } catch (error) {
      // Selector might be invalid in some browsers
      console.debug(`[YT Shorts Blocker] Selector error: ${selector}`);
    }
  });
  
  return count;
}

/**
 * Remove Shorts based on current settings
 */
async function removeShorts(): Promise<void> {
  const settings = await getSettings();
  
  if (!settings.enabled) {
    return;
  }
  
  const currentPath = window.location.pathname;
  let totalRemoved = 0;
  
  // Block Shorts page access
  if (settings.blockShortsPage && currentPath.startsWith('/shorts')) {
    // This is handled by background script redirect
    // But we can also show a message or redirect here as backup
    console.log('[YT Shorts Blocker] On Shorts page - should redirect');
  }
  
  // Remove homepage Shorts shelf
  if (settings.blockHomepageShorts) {
    totalRemoved += removeBySelectors(SHORTS_SELECTORS.homepageShelf);
  }
  
  // Remove sidebar Shorts tab
  if (settings.blockSidebarShorts) {
    totalRemoved += removeBySelectors(SHORTS_SELECTORS.sidebarTab);
  }
  
  // Remove Shorts from search results
  if (settings.blockSearchShorts) {
    totalRemoved += removeBySelectors(SHORTS_SELECTORS.searchResults);
    totalRemoved += removeBySelectors(SHORTS_SELECTORS.recommendations);
    totalRemoved += removeBySelectors(SHORTS_SELECTORS.channelTab);
  }
  
  // Remove general Shorts elements
  totalRemoved += removeBySelectors(SHORTS_SELECTORS.general);
  
  // Remove Shorts links by href
  removeShortsByHref();
  
  // Report stats periodically
  if (removedCount > lastReportedCount + 5) {
    reportBlockedCount();
  }
}

/**
 * Remove elements that link to Shorts
 */
function removeShortsByHref(): void {
  // Find all links to Shorts
  const shortsLinks = document.querySelectorAll('a[href*="/shorts/"]');
  
  shortsLinks.forEach((link) => {
    // Find the parent renderer element
    const renderer = link.closest(`
      ytd-video-renderer,
      ytd-grid-video-renderer,
      ytd-compact-video-renderer,
      ytd-rich-item-renderer,
      ytd-reel-item-renderer
    `);
    
    if (renderer && !renderer.hasAttribute('data-shorts-blocked')) {
      renderer.setAttribute('data-shorts-blocked', 'true');
      removeElement(renderer);
    }
  });
}

/**
 * Report blocked count to background script
 */
function reportBlockedCount(): void {
  const newBlocks = removedCount - lastReportedCount;
  
  if (newBlocks > 0 && typeof chrome !== 'undefined' && chrome.runtime) {
    chrome.runtime.sendMessage({
      type: 'INCREMENT_BLOCKED',
      payload: { count: newBlocks },
    }).catch(() => {
      // Ignore errors (e.g., when popup is closed)
    });
    
    lastReportedCount = removedCount;
  }
}

/**
 * Create and setup MutationObserver to watch for new Shorts
 */
function setupObserver(): MutationObserver {
  const observer = new MutationObserver((mutations) => {
    let shouldCheck = false;
    
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        shouldCheck = true;
        break;
      }
    }
    
    if (shouldCheck) {
      // Debounce the removal check
      requestAnimationFrame(() => {
        removeShorts();
      });
    }
  });
  
  return observer;
}

/**
 * Start observing the page
 */
function startObserving(observer: MutationObserver): void {
  // Observe the entire document for changes
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

/**
 * Initialize the content script
 */
async function initialize(): Promise<void> {
  console.log('[YT Shorts Blocker] Content script initializing...');
  
  // Run initial cleanup
  await removeShorts();
  
  // Setup observer for dynamic content
  const observer = setupObserver();
  
  // Start observing when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      startObserving(observer);
      removeShorts();
    });
  } else {
    startObserving(observer);
  }
  
  // Also run on page visibility change
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      removeShorts();
    }
  });
  
  // Run periodically as backup
  setInterval(() => {
    removeShorts();
  }, 2000);
  
  // Listen for URL changes (YouTube SPA navigation)
  let lastUrl = location.href;
  const urlObserver = new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      setTimeout(() => removeShorts(), 500);
    }
  });
  
  urlObserver.observe(document.body, {
    childList: true,
    subtree: true,
  });
  
  console.log('[YT Shorts Blocker] Content script ready');
}

/**
 * Listen for settings changes
 */
if (typeof chrome !== 'undefined' && chrome.storage) {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'sync' && changes[STORAGE_KEY]) {
      console.log('[YT Shorts Blocker] Settings changed, re-running...');
      removeShorts();
    }
  });
}

// Initialize when script loads
initialize();

export {};