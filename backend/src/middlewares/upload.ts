import multer from 'multer';
import { randomUUID } from 'crypto';
import os from 'os';
import { promises as fs } from 'fs';
import type { RequestHandler } from 'express';
import { AppError } from '../utils/helpers';
import { ALLOWED_VIDEO_TYPES, ALLOWED_IMAGE_TYPES, MAX_FILE_SIZES } from '../utils/constants';
import { env } from '../config/env';
import { matchesMediaSignature } from './upload-content';

function createUpload(maxSize: number, allowedTypes: readonly string[]) {
  return multer({
    storage: multer.diskStorage({
      destination: os.tmpdir(),
      filename: (_req, _file, callback) => callback(null, 'cursos-upload-' + randomUUID()),
    }),
    fileFilter: (_req, file, callback) => {
      if (allowedTypes.includes(file.mimetype)) callback(null, true);
      else callback(new AppError('Tipo de arquivo não permitido', 415));
    },
    limits: { fileSize: maxSize, files: 1, fields: 12, fieldSize: 256 * 1024, parts: 14 },
  });
}

let activeVideos = 0;
function validatedUpload(handler: RequestHandler, video = false): RequestHandler {
  return (req, res, next) => {
    if (video && activeVideos >= 2) {
      next(new AppError('Aguarde o término dos outros uploads', 429));
      return;
    }
    if (video) activeVideos++;
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      if (video) activeVideos--;
    };
    const cleanup = () => {
      release();
      if (req.file?.path)
        void fs.rm(req.file.path, { force: true }).catch(() => {
          console.warn('Falha ao remover arquivo temporário de upload');
        });
    };
    res.once('finish', cleanup);
    res.once('close', cleanup);
    handler(req, res, (error?: unknown) => {
      if (error || res.destroyed) {
        cleanup();
        if (error) next(error);
        return;
      }
      if (!req.file) {
        next();
        return;
      }
      const file = req.file;
      void (async () => {
        const handle = await fs.open(file.path, 'r');
        try {
          const header = Buffer.alloc(16);
          const { bytesRead } = await handle.read(header, 0, header.length, 0);
          if (!matchesMediaSignature(header.subarray(0, bytesRead), file.mimetype)) {
            throw new AppError('Conteúdo do arquivo incompatível com o formato', 415);
          }
        } finally {
          await handle.close();
        }
        next();
      })().catch((err) => {
        cleanup();
        next(err);
      });
    });
  };
}

const configuredVideos = env.ALLOWED_VIDEO_TYPES.split(',').map((type) => type.trim());
const configuredImages = env.ALLOWED_IMAGE_TYPES.split(',').map((type) => type.trim());
const videoTypes = ALLOWED_VIDEO_TYPES.filter((type) => configuredVideos.includes(type));
const imageTypes = ALLOWED_IMAGE_TYPES.filter((type) => configuredImages.includes(type));
export const uploadVideo = validatedUpload(
  createUpload(Math.min(env.MAX_FILE_SIZE, MAX_FILE_SIZES.VIDEO), videoTypes).single('video'),
  true
);
export const uploadThumbnail = validatedUpload(
  createUpload(MAX_FILE_SIZES.IMAGE, imageTypes).single('thumbnail')
);
export const uploadAvatar = validatedUpload(
  createUpload(MAX_FILE_SIZES.AVATAR, imageTypes).single('avatar')
);
