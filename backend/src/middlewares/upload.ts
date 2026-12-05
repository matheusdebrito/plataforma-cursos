// Middleware de upload com Multer

import multer from 'multer';
import type { Request } from 'express';
import { AppError } from '../utils/helpers';
import { ALLOWED_VIDEO_TYPES, ALLOWED_IMAGE_TYPES, MAX_FILE_SIZES } from '../utils/constants';

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes: readonly string[] = [...ALLOWED_VIDEO_TYPES, ...ALLOWED_IMAGE_TYPES];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(`Tipo de arquivo não permitido: ${file.mimetype}`, 415));
  }
};

const createUpload = (maxSize: number) =>
  multer({
    storage: multer.memoryStorage(), // Buffer em memória para storage abstraction
    fileFilter,
    limits: {
      fileSize: maxSize,
      files: 1,
    },
  });

// Middlewares específicos por tipo de arquivo
export const uploadVideo = createUpload(MAX_FILE_SIZES.VIDEO).single('video');
export const uploadThumbnail = createUpload(MAX_FILE_SIZES.IMAGE).single('thumbnail');
export const uploadAvatar = createUpload(MAX_FILE_SIZES.AVATAR).single('avatar');

// Compatibilidade (deprecated): upload genérico com limite de vídeo
export const upload = createUpload(MAX_FILE_SIZES.VIDEO);
