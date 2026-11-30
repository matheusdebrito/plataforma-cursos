import { Router, type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { jwtService } from '../../config/jwt';
import { getStorageProvider } from '../../config/storage';
import { authRepository } from '../auth/auth.repository';
import { LocalStorageProvider } from '../../utils/storage/local';
import { storageKeyFromUrl } from '../../utils/storage/keys';
import { AppError, asyncHandler, isValidUUID } from '../../utils/helpers';
import rateLimit from 'express-rate-limit';

const media = Router();
media.use(rateLimit({ windowMs: 60000, max: 300, standardHeaders: true, legacyHeaders: false }));

async function requireMediaUser(req: Request): Promise<string> {
  // O HTMLVideoElement não pode anexar o Bearer. A sessão HttpOnly do
  // mesmo domínio é conferida no banco, sem renovar/consumir o token.
  const token: unknown = req.cookies?.['refreshToken'];
  if (typeof token !== 'string' || !/^[a-f0-9]{128}$/.test(token)) {
    throw new AppError('Autenticação necessária', 401);
  }
  const session = await authRepository.findRefreshToken(jwtService.hashRefreshToken(token));
  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    throw new AppError('Sessão inválida', 401);
  }
  return session.userId;
}

function courseAccess(userId: string) {
  return { OR: [{ ownerId: userId }, { isPublic: true }, { shares: { some: { userId } } }] };
}

const mimeByExt: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

async function sendMedia(
  req: Request,
  res: Response,
  next: NextFunction,
  url: string,
  kind: 'videos' | 'thumbnails',
  storageType: 'local' | 's3'
) {
  const storage = getStorageProvider(storageType);
  const key = storageKeyFromUrl(url, storage.getUrl(''), kind, storageType === 'local');
  if (!key) throw new AppError('Arquivo não encontrado', 404);
  const mime = mimeByExt[path.extname(key).toLowerCase()];
  if (!mime || (kind === 'videos' ? !mime.startsWith('video/') : !mime.startsWith('image/'))) {
    throw new AppError('Formato de mídia não suportado', 415);
  }
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (storage instanceof LocalStorageProvider) {
    let filePath: string;
    try {
      filePath = await storage.readPath(key);
    } catch {
      throw new AppError('Arquivo não encontrado', 404);
    }
    res.type(mime);
    res.sendFile(
      filePath,
      { acceptRanges: true, cacheControl: false, dotfiles: 'deny' },
      (error) => {
        if (!error || res.destroyed) return;
        if (res.headersSent) {
          next(error);
          return;
        }
        const status = (error as Error & { statusCode?: number }).statusCode;
        next(
          new AppError(
            status === 416 ? 'Intervalo inválido' : 'Não foi possível acessar o arquivo',
            status === 416 ? 416 : 404
          )
        );
      }
    );
    return;
  }
  // S3/MinIO exige bucket privado e endpoint acessível ao navegador.
  // A URL temporária tem janela residual de 5 minutos após revogação.
  if (!storage.getSignedUrl) throw new AppError('Storage indisponível', 503);
  res.redirect(307, await storage.getSignedUrl(key, 300));
}

media.get(
  '/lessons/:id',
  asyncHandler(async (req, res, next) => {
    const userId = await requireMediaUser(req);
    const id = req.params['id'];
    if (!id || !isValidUUID(id)) throw new AppError('Aula não encontrada', 404);
    const lesson = await prisma.lesson.findFirst({
      where: { id, course: courseAccess(userId) },
      select: { videoUrl: true, videoStorageType: true },
    });
    if (!lesson?.videoUrl) throw new AppError('Arquivo não encontrado', 404);
    await sendMedia(
      req,
      res,
      next,
      lesson.videoUrl,
      'videos',
      lesson.videoStorageType === 'LOCAL' ? 'local' : 's3'
    );
  })
);

media.get(
  '/courses/:id',
  asyncHandler(async (req, res, next) => {
    const userId = await requireMediaUser(req);
    const id = req.params['id'];
    if (!id || !isValidUUID(id)) throw new AppError('Curso não encontrado', 404);
    const course = await prisma.course.findFirst({
      where: { id, ...courseAccess(userId) },
      select: { thumbnailUrl: true },
    });
    if (!course?.thumbnailUrl) throw new AppError('Arquivo não encontrado', 404);
    // Capas legadas não guardam o tipo; testar referência local primeiro.
    const local = getStorageProvider('local');
    const type = storageKeyFromUrl(course.thumbnailUrl, local.getUrl(''), 'thumbnails', true)
      ? 'local'
      : env.STORAGE_TYPE;
    await sendMedia(req, res, next, course.thumbnailUrl, 'thumbnails', type);
  })
);

export { media as mediaRoutes };
