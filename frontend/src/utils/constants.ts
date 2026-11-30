// Constantes do frontend

export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'] as const;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const MAX_FILE_SIZES = {
  VIDEO: 500 * 1024 * 1024, // 500MB
  IMAGE: 5 * 1024 * 1024, // 5MB
  AVATAR: 2 * 1024 * 1024, // 2MB
} as const;

export const STORAGE_KEYS = {
  THEME: 'theme',
  ACCESS_TOKEN: 'accessToken',
  VIDEO_POSITION_PREFIX: 'video_pos_',
} as const;

export const DEBOUNCE_DELAYS = {
  SEARCH: 300,
  VIDEO_POSITION: 2000,
  AUTO_SAVE: 1000,
} as const;

export const QUERY_STALE_TIMES = {
  SHORT: 10000, // 10s
  MEDIUM: 30000, // 30s
  LONG: 60000, // 1min
  VERY_LONG: 300000, // 5min
} as const;

export const TOAST_DURATIONS = {
  SHORT: 3000,
  MEDIUM: 5000,
  LONG: 8000,
} as const;

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
} as const;
