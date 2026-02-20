export interface ExtensionSettings {
  enabled: boolean;
  redirectShorts: boolean;
  stats: BlockingStats;
}

export interface BlockingStats {
  totalBlocked: number;
  totalRedirects: number;
  lastUpdated: string;
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  redirectShorts: true,
  stats: {
    totalBlocked: 0,
    totalRedirects: 0,
    lastUpdated: new Date().toISOString(),
  },
};

export const STORAGE_KEY = 'ytShortsBlockerSettings';