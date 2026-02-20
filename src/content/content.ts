/**
 * YouTube Shorts Blocker - Content Script v5
 * One toggle: ON = all shorts gone, OFF = all shorts visible
 * Fixed: Statistics reporting
 */

(() => {
  const STORAGE_KEY = 'ytShortsBlockerSettings';
  const TAG = '[YTB]';

  let enabled = true;
  let observerPaused = false;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  
  // Stats tracking
  let blockedThisSession = 0;
  let lastReportedCount = 0;
  let reportTimer: ReturnType<typeof setTimeout> | null = null;

  // ============================================
  // CHROME CHECK
  // ============================================

  function isChromeOk(): boolean {
    try {
      return !!(chrome && chrome.runtime && chrome.runtime.id);
    } catch {
      return false;
    }
  }

  // ============================================
  // LOAD ENABLED STATE
  // ============================================

  function loadEnabled(): Promise<boolean> {
    return new Promise((resolve) => {
      if (!isChromeOk()) {
        resolve(enabled);
        return;
      }
      try {
        chrome.storage.sync.get([STORAGE_KEY], (result) => {
          if (chrome.runtime.lastError) {
            resolve(enabled);
            return;
          }
          const s = result[STORAGE_KEY];
          resolve(s ? s.enabled !== false : true);
        });
      } catch {
        resolve(enabled);
      }
    });
  }

  // ============================================
  // REPORT STATS TO BACKGROUND
  // ============================================

  function reportStats(): void {
    if (!isChromeOk()) return;
    
    const newBlocks = blockedThisSession - lastReportedCount;
    if (newBlocks <= 0) return;

    try {
      chrome.runtime.sendMessage({
        type: 'INCREMENT_BLOCKED',
        payload: { count: newBlocks }
      }).then(() => {
        lastReportedCount = blockedThisSession;
        console.log(TAG, `📊 Reported ${newBlocks} blocks to stats`);
      }).catch(() => {
        // Extension might be reloading
      });
    } catch {
      // Ignore
    }
  }

  function scheduleStatsReport(): void {
    // Report stats every 5 seconds max
    if (reportTimer) return;
    reportTimer = setTimeout(() => {
      reportTimer = null;
      reportStats();
    }, 5000);
  }

  // ============================================
  // HIDE / SHOW
  // ============================================

  function hide(el: Element): boolean {
    if (!el || el.getAttribute('data-ytb') === '1') return false;
    el.setAttribute('data-ytb', '1');
    (el as HTMLElement).style.setProperty('display', 'none', 'important');
    blockedThisSession++;
    scheduleStatsReport();
    return true;
  }

  function showAll(): void {
    document.querySelectorAll('[data-ytb="1"]').forEach((el) => {
      el.removeAttribute('data-ytb');
      (el as HTMLElement).style.removeProperty('display');
    });
  }

  // ============================================
  // TEXT HELPERS
  // ============================================

  function isShortsText(text: string): boolean {
    return text.trim().toLowerCase() === 'shorts';
  }

  // ============================================
  // BLOCK ALL SHORTS EVERYWHERE
  // ============================================

  function blockAllShorts(): number {
    let count = 0;

    // ---- SHORTS SHELVES ----

    // Shorts shelf with is-shorts attribute (homepage)
    document.querySelectorAll('ytd-rich-shelf-renderer[is-shorts]').forEach((el) => {
      if (hide(el)) count++;
    });

    // Reel shelf renderer (homepage, watch page, search, channel)
    document.querySelectorAll('ytd-reel-shelf-renderer').forEach((el) => {
      if (hide(el)) count++;
    });

    // Parent sections containing shorts shelves
    document.querySelectorAll('ytd-rich-section-renderer').forEach((section) => {
      if (section.getAttribute('data-ytb') === '1') return;
      const hasShorts = section.querySelector(
        'ytd-rich-shelf-renderer[is-shorts], ytd-reel-shelf-renderer'
      );
      if (hasShorts && hide(section)) count++;
    });

    // ---- SIDEBAR NAVIGATION ----

    // Full sidebar "Shorts" tab
    document.querySelectorAll('ytd-guide-entry-renderer').forEach((entry) => {
      if (entry.getAttribute('data-ytb') === '1') return;
      const link = entry.querySelector('a');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      const title = link.getAttribute('title') || '';
      if (href === '/shorts' || href.startsWith('/shorts') || isShortsText(title)) {
        if (hide(entry)) count++;
        return;
      }
      // Check inner formatted string
      const formatted = entry.querySelector('yt-formatted-string');
      if (formatted && isShortsText(formatted.textContent || '')) {
        if (hide(entry)) count++;
      }
    });

    // Mini/collapsed sidebar "Shorts" tab
    document.querySelectorAll('ytd-mini-guide-entry-renderer').forEach((entry) => {
      if (entry.getAttribute('data-ytb') === '1') return;
      const link = entry.querySelector('a');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      const title = link.getAttribute('title') || '';
      const text = entry.textContent || '';
      if (href === '/shorts' || href.startsWith('/shorts') || isShortsText(title) || isShortsText(text)) {
        if (hide(entry)) count++;
      }
    });

    // ---- INDIVIDUAL SHORTS ITEMS ----

    // Rich items linking to shorts (homepage feed)
    document.querySelectorAll('ytd-rich-item-renderer').forEach((item) => {
      if (item.getAttribute('data-ytb') === '1') return;
      const link = item.querySelector('a[href*="/shorts/"]');
      if (link && hide(item)) count++;
    });

    // Video renderers linking to shorts (search results)
    document.querySelectorAll('ytd-video-renderer').forEach((el) => {
      if (el.getAttribute('data-ytb') === '1') return;
      const link = el.querySelector('a[href*="/shorts/"]');
      if (link && hide(el)) count++;
    });

    // Grid video renderers (channel pages, subscriptions)
    document.querySelectorAll('ytd-grid-video-renderer').forEach((el) => {
      if (el.getAttribute('data-ytb') === '1') return;
      const link = el.querySelector('a[href*="/shorts/"]');
      if (link && hide(el)) count++;
    });

    // Compact video renderers (watch page sidebar)
    document.querySelectorAll('ytd-compact-video-renderer').forEach((el) => {
      if (el.getAttribute('data-ytb') === '1') return;
      const link = el.querySelector('a[href*="/shorts/"]');
      if (link && hide(el)) count++;
    });

    // Reel item renderers
    document.querySelectorAll('ytd-reel-item-renderer').forEach((el) => {
      if (hide(el)) count++;
    });

    // ---- NEW YOUTUBE ELEMENTS ----

    // New shorts lockup models (2024+ YouTube UI)
    document.querySelectorAll('ytm-shorts-lockup-view-model-v2, ytm-shorts-lockup-view-model').forEach((el) => {
      if (hide(el)) count++;
    });

    // Shorts container
    const container = document.getElementById('shorts-container');
    if (container && hide(container)) count++;

    // Reel video renderer
    document.querySelectorAll('ytd-reel-video-renderer').forEach((el) => {
      if (hide(el)) count++;
    });

    // ---- CHANNEL PAGE SHORTS TAB ----

    document.querySelectorAll('yt-tab-shape').forEach((tab) => {
      if (tab.getAttribute('data-ytb') === '1') return;
      const title = tab.getAttribute('tab-title') || '';
      if (isShortsText(title) && hide(tab)) count++;
    });

    document.querySelectorAll('tp-yt-paper-tab').forEach((tab) => {
      if (tab.getAttribute('data-ytb') === '1') return;
      const text = tab.textContent || '';
      if (isShortsText(text) && hide(tab)) count++;
    });

    // ---- SHORTS CHIP IN FILTERS ----

    document.querySelectorAll('yt-chip-cloud-chip-renderer').forEach((chip) => {
      if (chip.getAttribute('data-ytb') === '1') return;
      const formatted = chip.querySelector('yt-formatted-string');
      const text = formatted?.textContent?.trim() || chip.textContent?.trim() || '';
      if (isShortsText(text) && hide(chip)) count++;
    });

    // ---- SHORTS OVERLAY BADGES ----

    document.querySelectorAll(
      'ytd-thumbnail-overlay-time-status-renderer[overlay-style="SHORTS"]'
    ).forEach((badge) => {
      const parent = badge.closest(
        'ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer, ytd-rich-item-renderer'
      );
      if (parent && parent.getAttribute('data-ytb') !== '1') {
        if (hide(parent)) count++;
      }
    });

    // ---- NOTIFICATION SHORTS ----

    document.querySelectorAll('ytd-notification-renderer').forEach((notif) => {
      if (notif.getAttribute('data-ytb') === '1') return;
      const link = notif.querySelector('a[href*="/shorts/"]');
      if (link && hide(notif)) count++;
    });

    return count;
  }

  // ============================================
  // MAIN
  // ============================================

  async function run(): Promise<void> {
    if (observerPaused) return;

    enabled = await loadEnabled();

    if (!enabled) {
      showAll();
      return;
    }

    const count = blockAllShorts();
    if (count > 0) {
      console.log(TAG, `🚫 Blocked ${count} shorts (session: ${blockedThisSession})`);
    }
  }

  // ============================================
  // FULL REFRESH (settings change)
  // ============================================

  async function fullRefresh(): Promise<void> {
    observerPaused = true;
    showAll();
    await new Promise((r) => setTimeout(r, 200));

    enabled = await loadEnabled();
    console.log(TAG, enabled ? '🛡️ Enabled - blocking shorts' : '⏸️ Disabled - shorts visible');

    if (enabled) {
      const count = blockAllShorts();
      console.log(TAG, `🚫 Blocked ${count} after refresh`);
    }

    await new Promise((r) => setTimeout(r, 100));
    observerPaused = false;
  }

  // ============================================
  // OBSERVERS
  // ============================================

  function startObserver(): void {
    new MutationObserver(() => {
      if (observerPaused) return;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => run(), 300);
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  function listenSettings(): void {
    if (!isChromeOk()) return;
    try {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'sync' && changes[STORAGE_KEY]) {
          fullRefresh();
        }
      });
    } catch {}
  }

  function listenNavigation(): void {
    let lastUrl = location.href;
    setInterval(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        console.log(TAG, '🔄 Page changed');
        showAll();
        setTimeout(() => run(), 500);
        setTimeout(() => run(), 1500);
      }
    }, 1000);
  }

  // Report stats before page unload
  function listenUnload(): void {
    window.addEventListener('beforeunload', () => {
      reportStats();
    });
    
    // Also report when visibility changes (tab switch)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        reportStats();
      }
    });
  }

  // ============================================
  // INIT
  // ============================================

  async function init(): Promise<void> {
    console.log(
      `%c${TAG} YouTube Shorts Blocker`,
      'background: #10a37f; color: white; padding: 4px 12px; border-radius: 6px; font-weight: bold;'
    );

    while (!document.body) {
      await new Promise((r) => setTimeout(r, 50));
    }

    enabled = await loadEnabled();
    console.log(TAG, enabled ? '🛡️ Active' : '⏸️ Paused');

    listenSettings();
    startObserver();
    listenNavigation();
    listenUnload();

    await run();
    setTimeout(() => run(), 500);
    setTimeout(() => run(), 1500);
    setTimeout(() => run(), 3000);

    console.log(TAG, '✅ Ready');
  }

  init();
})();