// Extension Settings Types
export interface ExtensionSettings {
  enabled: boolean;
  blockHomepageShorts: boolean;
  blockSidebarShorts: boolean;
  blockSearchShorts: boolean;
  blockShortsPage: boolean;
  redirectShorts: boolean;
  showNotifications: boolean;
  stats: BlockingStats;
}

export interface BlockingStats {
  totalBlocked: number;
  totalRedirects: number;
  lastUpdated: string;
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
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

// Message types for communication between scripts
export type MessageType = 
  | 'GET_SETTINGS'
  | 'UPDATE_SETTINGS'
  | 'INCREMENT_BLOCKED'
  | 'INCREMENT_REDIRECTS'
  | 'GET_STATS'
  | 'RESET_STATS';

export interface ExtensionMessage {
  type: MessageType;
  payload?: Partial<ExtensionSettings> | null;
}

export interface MessageResponse {
  success: boolean;
  data?: ExtensionSettings | BlockingStats | null;
  error?: string;
}