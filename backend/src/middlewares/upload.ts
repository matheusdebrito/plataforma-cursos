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

/**
 * Cria o middleware de upload. Quando `maxSize` não é informado, o arquivo
 * não possui limite de tamanho (vídeos); imagens continuam com seus limites.
 */
const createUpload = (maxSize?: number) =>
  multer({
    storage: multer.memoryStorage(), // Buffer em memória para storage abstraction
    fileFilter,
    limits: {
      ...(maxSize !== undefined ? { fileSize: maxSize } : {}),
      files: 1,
    },
  });

// Vídeo sem limite de tamanho
export const uploadVideo = createUpload().single('video');
// Imagens mantêm seus limites
export const uploadThumbnail = createUpload(MAX_FILE_SIZES.IMAGE).single('thumbnail');
export const uploadAvatar = createUpload(MAX_FILE_SIZES.AVATAR).single('avatar');

// Compatibilidade (deprecated): upload genérico de vídeo sem limite
export const upload = createUpload();
