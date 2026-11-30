// Constantes da aplicação

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export const MIME_TYPES = {
  // Vídeo
  VIDEO_MP4: 'video/mp4',
  VIDEO_WEBM: 'video/webm',
  VIDEO_QUICKTIME: 'video/quicktime',
  VIDEO_X_MSVIDEO: 'video/x-msvideo', // AVI

  // Imagem
  IMAGE_JPEG: 'image/jpeg',
  IMAGE_PNG: 'image/png',
  IMAGE_WEBP: 'image/webp',
  IMAGE_GIF: 'image/gif',
} as const;

export const ALLOWED_VIDEO_TYPES = [
  MIME_TYPES.VIDEO_MP4,
  MIME_TYPES.VIDEO_WEBM,
  MIME_TYPES.VIDEO_QUICKTIME,
] as const;

export const ALLOWED_IMAGE_TYPES = [
  MIME_TYPES.IMAGE_JPEG,
  MIME_TYPES.IMAGE_PNG,
  MIME_TYPES.IMAGE_WEBP,
] as const;

export const MAX_FILE_SIZES = {
  VIDEO: 500 * 1024 * 1024, // 500MB
  IMAGE: 5 * 1024 * 1024, // 5MB
  AVATAR: 2 * 1024 * 1024, // 2MB
} as const;

export const STORAGE_PATHS = {
  VIDEOS: 'videos',
  THUMBNAILS: 'thumbnails',
  AVATARS: 'avatars',
} as const;

export const JWT_DEFAULTS = {
  ACCESS_EXPIRY: '15m',
  REFRESH_EXPIRY: '7d',
} as const;

export const RATE_LIMIT_DEFAULTS = {
  WINDOW_MS: 15 * 60 * 1000, // 15 min
  MAX_REQUESTS: 100,
  AUTH_WINDOW_MS: 60 * 1000, // 1 min
  AUTH_MAX_REQUESTS: 5,
} as const;

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 50,
} as const;

export const CACHE_DEFAULTS = {
  SHORT: 30, // 30 segundos
  MEDIUM: 300, // 5 minutos
  LONG: 3600, // 1 hora
} as const;
