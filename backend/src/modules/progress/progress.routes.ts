// Rotas de Progress

import { Router } from 'express';
import { progressController } from './progress.controller';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { updateProgressSchema, completeLessonSchema } from './progress.validation';
import { progressRateLimiter } from '../../middlewares/rateLimiter';

const router = Router();

// Todas protegidas
router.use(authMiddleware as any);

// Progresso do curso
router.get('/courses/:courseId/progress', progressController.getCourseProgress);

// Progresso da aula (posição do vídeo) - com rate limit mais permissivo
router.post(
  '/lessons/:lessonId/progress',
  progressRateLimiter,
  validate(updateProgressSchema),
  progressController.updateVideoPosition
);

// Completar/descompletar aula
router.post(
  '/lessons/:lessonId/complete',
  validate(completeLessonSchema),
  progressController.completeLesson
);
router.delete(
  '/lessons/:lessonId/complete',
  validate(completeLessonSchema),
  progressController.uncompleteLesson
);

export { router as progressRoutes };
