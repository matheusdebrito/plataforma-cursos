// Controller de Courses

import { Response } from 'express';
import { courseService } from './course.service';
import { presentCourse } from '../media/media.presentation';
import { asyncHandler } from '../../utils/helpers';
import { AuthRequest } from '../../types/express';
import { uploadThumbnail } from '../../middlewares/upload';

export const courseController = {
  // GET /courses
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await courseService.list((req as any).user.id, (req as any).query);
    const page = Number((req as any).query.page ?? 1);
    const limit = Number((req as any).query.limit ?? 10);
    res.json({
      success: true,
      data: result.data.map(presentCourse),
      meta: { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) },
    });
  }),

  // GET /courses/summary
  summary: asyncHandler(async (req: AuthRequest, res: Response) => {
    const summary = await courseService.summary((req as any).user.id);
    res.json({
      success: true,
      data: { ...summary, continueCourses: summary.continueCourses.map(presentCourse) },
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
    res.status(201).json({ success: true, data: presentCourse(course) });
  }),

  // GET /courses/:id
  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const course = await courseService.getById((req as any).params.id, (req as any).user.id);
    res.json({ success: true, data: presentCourse(course) });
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
    res.json({ success: true, data: presentCourse(course) });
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
