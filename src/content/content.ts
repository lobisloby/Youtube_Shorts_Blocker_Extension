/**
 * YouTube Shorts Blocker - Content Script v2
 * Fixed: proper toggle support, no selector overlap, observer pause
 */

(() => {
  const STORAGE_KEY = 'ytShortsBlockerSettings';
  const TAG = '[YTB]';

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

  let settings = { ...DEFAULT_SETTINGS };
  let observer: MutationObserver | null = null;
  let observerPaused = false;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  // ============================================
  // SAFE CHROME CHECK
  // ============================================

  function isChromeOk(): boolean {
    try {
      return !!(chrome && chrome.runtime && chrome.runtime.id);
    } catch {
      return false;
    }
  }

  // ============================================
  // LOAD SETTINGS
  // ============================================

  function loadSettings(): Promise<typeof DEFAULT_SETTINGS> {
    return new Promise((resolve) => {
      if (!isChromeOk()) {
        resolve(settings);
        return;
      }
      try {
        chrome.storage.sync.get([STORAGE_KEY], (result) => {
          if (chrome.runtime.lastError) {
            resolve(settings);
            return;
          }
          const s = result[STORAGE_KEY];
          resolve(s ? { ...DEFAULT_SETTINGS, ...s } : { ...DEFAULT_SETTINGS });
        });
      } catch {
        resolve(settings);
      }
    });
  }

  // ============================================
  // HIDE / SHOW
  // ============================================

  function hide(el: Element, category: string): boolean {
    if (!el) return false;
    // Already hidden by this category or any category
    if (el.getAttribute('data-ytb') === '1') return false;

    el.setAttribute('data-ytb', '1');
    el.setAttribute('data-ytb-cat', category);
    (el as HTMLElement).style.setProperty('display', 'none', 'important');
    return true;
  }

  function showAll(): void {
    document.querySelectorAll('[data-ytb="1"]').forEach((el) => {
      el.removeAttribute('data-ytb');
      el.removeAttribute('data-ytb-cat');
      (el as HTMLElement).style.removeProperty('display');
    });
  }

  function showByCategory(category: string): void {
    document.querySelectorAll(`[data-ytb-cat="${category}"]`).forEach((el) => {
      el.removeAttribute('data-ytb');
      el.removeAttribute('data-ytb-cat');
      (el as HTMLElement).style.removeProperty('display');
    });
  }

  // ============================================
  // DETECT CURRENT PAGE
  // ============================================

  function getCurrentPage(): string {
    const path = window.location.pathname;
    if (path === '/' || path === '') return 'home';
    if (path.startsWith('/results')) return 'search';
    if (path.startsWith('/watch')) return 'watch';
    if (path.startsWith('/shorts')) return 'shorts';
    if (path.startsWith('/@') || path.startsWith('/channel') || path.startsWith('/c/')) return 'channel';
    return 'other';
  }

  // ============================================
  // BLOCK: HOMEPAGE SHORTS
  // ============================================

  function blockHomepage(): number {
    let count = 0;

    // Shorts shelf with is-shorts attribute
    document.querySelectorAll('ytd-rich-shelf-renderer[is-shorts]').forEach((el) => {
      if (hide(el, 'homepage')) count++;
    });

    // Parent section containing shorts shelf
    document.querySelectorAll('ytd-rich-section-renderer').forEach((section) => {
      if (section.getAttribute('data-ytb') === '1') return;
      const inner = section.querySelector(
        'ytd-rich-shelf-renderer[is-shorts], ytd-reel-shelf-renderer'
      );
      if (inner) {
        if (hide(section, 'homepage')) count++;
      }
    });

    // Individual video items that link to shorts (ONLY on homepage)
    const page = getCurrentPage();
    if (page === 'home') {
      document.querySelectorAll('ytd-rich-item-renderer').forEach((item) => {
        if (item.getAttribute('data-ytb') === '1') return;
        const link = item.querySelector('a[href*="/shorts/"]');
        if (link) {
          if (hide(item, 'homepage')) count++;
        }
      });
    }

    return count;
  }

  // ============================================
  // BLOCK: SIDEBAR SHORTS TAB
  // ============================================

  function blockSidebar(): number {
    let count = 0;

    // Full sidebar
    document.querySelectorAll('ytd-guide-entry-renderer').forEach((entry) => {
      if (entry.getAttribute('data-ytb') === '1') return;
      const link = entry.querySelector('a');
      if (!link) return;

      const href = link.getAttribute('href') || '';
      const title = link.getAttribute('title') || '';
      const text = link.textContent || '';

      if (
        href === '/shorts' ||
        href.startsWith('/shorts') ||
        title.toLowerCase() === 'shorts' ||
        text.trim().toLowerCase() === 'shorts'
      ) {
        if (hide(entry, 'sidebar')) count++;
      }
    });

    // Collapsed sidebar
    document.querySelectorAll('ytd-mini-guide-entry-renderer').forEach((entry) => {
      if (entry.getAttribute('data-ytb') === '1') return;
      const link = entry.querySelector('a');
      if (!link) return;

      const href = link.getAttribute('href') || '';
      const title = link.getAttribute('title') || '';
      const text = link.textContent || '';

      if (
        href === '/shorts' ||
        href.startsWith('/shorts') ||
        title.toLowerCase() === 'shorts' ||
        text.trim().toLowerCase() === 'shorts'
      ) {
        if (hide(entry, 'sidebar')) count++;
      }
    });

    return count;
  }

  // ============================================
  // BLOCK: SEARCH & RECOMMENDATIONS
  // ============================================

  function blockSearch(): number {
    let count = 0;
    const page = getCurrentPage();

    // Reel shelf (in search results and channel pages)
    if (page === 'search' || page === 'channel') {
      document.querySelectorAll('ytd-reel-shelf-renderer').forEach((el) => {
        if (hide(el, 'search')) count++;
      });
    }

    // Reel items anywhere
    document.querySelectorAll('ytd-reel-item-renderer').forEach((el) => {
      if (hide(el, 'search')) count++;
    });

    // Video renderers with shorts links (search results)
    if (page === 'search') {
      document.querySelectorAll('ytd-video-renderer').forEach((el) => {
        if (el.getAttribute('data-ytb') === '1') return;
        const link = el.querySelector('a[href*="/shorts/"]');
        if (link) {
          if (hide(el, 'search')) count++;
        }
      });
    }

    // Grid video renderers with shorts links
    document.querySelectorAll('ytd-grid-video-renderer').forEach((el) => {
      if (el.getAttribute('data-ytb') === '1') return;
      const link = el.querySelector('a[href*="/shorts/"]');
      if (link) {
        if (hide(el, 'search')) count++;
      }
    });

    // Sidebar recommendations (watch page)
    if (page === 'watch') {
      document.querySelectorAll('ytd-compact-video-renderer').forEach((el) => {
        if (el.getAttribute('data-ytb') === '1') return;
        const link = el.querySelector('a[href*="/shorts/"]');
        if (link) {
          if (hide(el, 'search')) count++;
        }
      });
    }

    // Shorts tab on channel pages
    document.querySelectorAll('yt-tab-shape').forEach((tab) => {
      if (tab.getAttribute('data-ytb') === '1') return;
      const title = tab.getAttribute('tab-title') || '';
      if (title.toLowerCase() === 'shorts') {
        if (hide(tab, 'search')) count++;
      }
    });

    // Shorts chip in filter bar
    document.querySelectorAll('yt-chip-cloud-chip-renderer').forEach((chip) => {
      if (chip.getAttribute('data-ytb') === '1') return;
      const formatted = chip.querySelector('yt-formatted-string');
      const text = formatted?.textContent?.trim() || chip.textContent?.trim() || '';
      if (text.toLowerCase() === 'shorts') {
        if (hide(chip, 'search')) count++;
      }
    });

    return count;
  }

  // ============================================
  // MAIN BLOCKER
  // ============================================

  async function runBlocker(): Promise<void> {
    if (observerPaused) return;

    settings = await loadSettings();

    if (!settings.enabled) {
      showAll();
      return;
    }

    let total = 0;
    const page = getCurrentPage();

    console.log(TAG, `Page: ${page} | Settings: homepage=${settings.blockHomepageShorts}, sidebar=${settings.blockSidebarShorts}, search=${settings.blockSearchShorts}`);

    // HOMEPAGE SHORTS
    if (settings.blockHomepageShorts) {
      total += blockHomepage();
    }

    // SIDEBAR
    if (settings.blockSidebarShorts) {
      total += blockSidebar();
    }

    // SEARCH & RECOMMENDATIONS
    if (settings.blockSearchShorts) {
      total += blockSearch();
    }

    if (total > 0) {
      console.log(TAG, `Blocked ${total} elements`);
    }
  }

  // ============================================
  // FULL REFRESH (when settings change)
  // ============================================

  async function fullRefresh(): Promise<void> {
    console.log(TAG, '⚡ Full refresh triggered');

    // 1. Pause observer to prevent loop
    observerPaused = true;

    // 2. Show all hidden elements
    showAll();

    // 3. Wait for DOM to settle
    await new Promise((r) => setTimeout(r, 200));

    // 4. Reload settings
    settings = await loadSettings();

    console.log(TAG, 'New settings:', JSON.stringify({
      enabled: settings.enabled,
      homepage: settings.blockHomepageShorts,
      sidebar: settings.blockSidebarShorts,
      search: settings.blockSearchShorts,
      redirect: settings.redirectShorts,
    }));

    // 5. Apply new blocking
    if (settings.enabled) {
      let total = 0;

      if (settings.blockHomepageShorts) {
        total += blockHomepage();
      }
      if (settings.blockSidebarShorts) {
        total += blockSidebar();
      }
      if (settings.blockSearchShorts) {
        total += blockSearch();
      }

      console.log(TAG, `After refresh: blocked ${total} elements`);
    } else {
      console.log(TAG, 'Extension disabled - all shorts visible');
    }

    // 6. Resume observer
    await new Promise((r) => setTimeout(r, 100));
    observerPaused = false;
  }

  // ============================================
  // MUTATION OBSERVER
  // ============================================

  function startObserver(): void {
    observer = new MutationObserver(() => {
      if (observerPaused) return;

      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => runBlocker(), 400);
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  // ============================================
  // SETTINGS LISTENER
  // ============================================

  function listenForSettings(): void {
    if (!isChromeOk()) return;

    try {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'sync' && changes[STORAGE_KEY]) {
          fullRefresh();
        }
      });
    } catch {
      // Ignore
    }
  }

  // ============================================
  // URL CHANGE LISTENER
  // ============================================

  function listenForNavigation(): void {
    let lastUrl = location.href;

    setInterval(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        console.log(TAG, 'Navigation:', getCurrentPage());
        setTimeout(() => runBlocker(), 800);
      }
    }, 1000);
  }

  // ============================================
  // INIT
  // ============================================

  async function init(): Promise<void> {
    console.log(
      `%c${TAG} YouTube Shorts Blocker v2`,
      'background: #10a37f; color: white; padding: 4px 12px; border-radius: 4px; font-weight: bold; font-size: 13px;'
    );

    while (!document.body) {
      await new Promise((r) => setTimeout(r, 50));
    }

    settings = await loadSettings();

    console.log(TAG, 'Settings:', JSON.stringify({
      enabled: settings.enabled,
      homepage: settings.blockHomepageShorts,
      sidebar: settings.blockSidebarShorts,
      search: settings.blockSearchShorts,
    }));

    // Start systems
    listenForSettings();
    startObserver();
    listenForNavigation();

    // Run blocker as page loads
    await runBlocker();
    setTimeout(() => runBlocker(), 1000);
    setTimeout(() => runBlocker(), 2500);
    setTimeout(() => runBlocker(), 5000);

    console.log(TAG, '✅ Ready!');
  }

  init();
})();