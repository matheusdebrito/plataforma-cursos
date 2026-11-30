import type { RequestHandler } from 'express';
import { courseRepository } from '../modules/courses/course.repository';
import { AppError, asyncHandler, isValidUUID } from '../utils/helpers';

export const requireCourseEdit = (param: 'id' | 'courseId'): RequestHandler =>
  asyncHandler(async (req, _res, next) => {
    const courseId = req.params[param];
    const user = (req as typeof req & { user?: { id: string } }).user;
    if (!courseId || !isValidUUID(courseId)) throw new AppError('ID do curso inválido', 400);
    if (!user || !(await courseRepository.canEdit(courseId, user.id))) {
      throw new AppError('Sem permissão para editar este curso', 403);
    }
    next();
  });
