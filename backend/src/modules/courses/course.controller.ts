// Controller de Courses

import { Response } from 'express';
import type { Request } from 'express';
import { courseService } from './course.service';
import { asyncHandler } from '../../utils/helpers';
import { AuthRequest } from '../../types/express';
import { uploadThumbnail } from '../../middlewares/upload';

export const courseController = {
  // GET /courses/public
  listPublic: asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 12 } = req.query as { page?: number; limit?: number };
    const result = await courseService.listPublic(
      req.query as { page?: number; limit?: number; search?: string; sort?: 'recent' | 'title' }
    );
    res.json({
      success: true,
      data: result.data,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / Number(limit))),
      },
    });
  }),

  // GET /courses/public/:id
  getPublicById: asyncHandler(async (req: Request, res: Response) => {
    const course = await courseService.getPublicById(String(req.params['id']));
    res.json({ success: true, data: course });
  }),

  // GET /courses
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await courseService.list((req as any).user.id, (req as any).query);
    const page = Number((req as any).query.page ?? 1);
    const limit = Number((req as any).query.limit ?? 10);
    res.json({
      success: true,
      data: result.data,
      meta: { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) },
    });
  }),

  // POST /courses
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const thumbnailFile = (req as any).file;
    const course = await courseService.create(
      (req as any).user.id,
      (req as any).body,
      thumbnailFile
    );
    res.status(201).json({ success: true, data: course });
  }),

  // GET /courses/:id
  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const course = await courseService.getById((req as any).params.id, (req as any).user.id);
    res.json({ success: true, data: course });
  }),

  // PUT /courses/:id
  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const thumbnailFile = (req as any).file;
    const course = await courseService.update(
      (req as any).params.id,
      (req as any).user.id,
      (req as any).body,
      thumbnailFile
    );
    res.json({ success: true, data: course });
  }),

  // DELETE /courses/:id
  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    await courseService.delete((req as any).params.id, (req as any).user.id);
    res.json({ success: true, message: 'Curso deletado com sucesso' });
  }),

  // POST /courses/:id/share
  share: asyncHandler(async (req: AuthRequest, res: Response) => {
    const share = await courseService.share(
      (req as any).params.id,
      (req as any).user.id,
      (req as any).body
    );
    res.json({ success: true, data: share });
  }),

  // DELETE /courses/:id/share/:userId
  unshare: asyncHandler(async (req: AuthRequest, res: Response) => {
    await courseService.unshare(
      (req as any).params.id,
      (req as any).user.id,
      (req as any).params.userId
    );
    res.json({ success: true, message: 'Compartilhamento removido' });
  }),

  // GET /courses/:id/shares
  getShares: asyncHandler(async (req: AuthRequest, res: Response) => {
    const shares = await courseService.getShares((req as any).params.id, (req as any).user.id);
    res.json({ success: true, data: shares });
  }),
};

// Middlewares de upload para rotas
export const courseUpload = uploadThumbnail;
