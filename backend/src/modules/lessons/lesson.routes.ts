// Rotas de Lessons

import { Router } from 'express';
import { lessonController, lessonVideoUpload } from './lesson.controller';
import { requireCourseEdit } from '../../middlewares/courseAccess';
import { uploadRateLimiter } from '../../middlewares/rateLimiter';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import {
  createLessonSchema,
  updateLessonSchema,
  reorderLessonsSchema,
  lessonIdSchema,
} from './lesson.validation';

const router = Router({ mergeParams: true });

router.use(authMiddleware as any);

// Listar aulas
router.get('/', lessonController.list);

// Criar aula
router.post(
  '/',
  requireCourseEdit('courseId'),
  uploadRateLimiter,
  lessonVideoUpload,
  validate(createLessonSchema),
  lessonController.create
);

// Reordenar
router.put('/reorder', validate(reorderLessonsSchema), lessonController.reorder);

// Rotas com :id (devem vir depois das rotas fixas)
router.get('/:id', validate(lessonIdSchema), lessonController.getById);
router.put(
  '/:id',
  requireCourseEdit('courseId'),
  uploadRateLimiter,
  lessonVideoUpload,
  validate(updateLessonSchema),
  lessonController.update
);
router.delete('/:id', validate(lessonIdSchema), lessonController.delete);

export { router as lessonRoutes };
