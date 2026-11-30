// Controller de Lessons

import { Response } from 'express';
import { lessonService } from './lesson.service';
import { presentLesson, presentCourse } from '../media/media.presentation';
import { asyncHandler } from '../../utils/helpers';
import { AuthRequest } from '../../types/express';
import { uploadVideo } from '../../middlewares/upload';

export const lessonController = {
  // GET /courses/:courseId/lessons
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const lessons = await lessonService.list((req as any).params.courseId, (req as any).user.id);
    res.json({ success: true, data: lessons.map(presentLesson) });
  }),

  // GET /courses/:courseId/lessons/:id
  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const lesson = await lessonService.getById(
      (req as any).params.courseId,
      (req as any).params.id,
      (req as any).user.id
    );
    res.json({
      success: true,
      data: presentLesson({ ...lesson, course: presentCourse(lesson.course) }),
    });
  }),

  // POST /courses/:courseId/lessons
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const videoFile = (req as any).file;
    const lesson = await lessonService.create(
      (req as any).params.courseId,
      (req as any).user.id,
      (req as any).body,
      videoFile
    );
    res.status(201).json({ success: true, data: presentLesson(lesson) });
  }),

  // PUT /courses/:courseId/lessons/:id
  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const videoFile = (req as any).file;
    const lesson = await lessonService.update(
      (req as any).params.courseId,
      (req as any).params.id,
      (req as any).user.id,
      (req as any).body,
      videoFile
    );
    res.json({ success: true, data: presentLesson(lesson) });
  }),

  // DELETE /courses/:courseId/lessons/:id
  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    await lessonService.delete(
      (req as any).params.courseId,
      (req as any).params.id,
      (req as any).user.id
    );
    res.json({ success: true, message: 'Aula deletada com sucesso' });
  }),

  // PUT /courses/:courseId/lessons/reorder
  reorder: asyncHandler(async (req: AuthRequest, res: Response) => {
    await lessonService.reorder(
      (req as any).params.courseId,
      (req as any).user.id,
      (req as any).body
    );
    res.json({ success: true, message: 'Aulas reordenadas com sucesso' });
  }),
};

// Middlewares de upload
export const lessonVideoUpload = uploadVideo;
