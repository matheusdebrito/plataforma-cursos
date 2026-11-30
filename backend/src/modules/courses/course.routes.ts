// Rotas de Courses

import { Router } from 'express';
import { courseController, courseUpload } from './course.controller';
import { requireCourseEdit } from '../../middlewares/courseAccess';
import { uploadRateLimiter } from '../../middlewares/rateLimiter';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import {
  createCourseSchema,
  updateCourseSchema,
  shareCourseSchema,
  listCoursesSchema,
  courseIdSchema,
} from './course.validation';

const router = Router();

router.use(authMiddleware as any);

// Listar cursos
router.get('/', validate(listCoursesSchema), courseController.list);
router.get('/summary', courseController.summary);

// Criar curso
router.post(
  '/',
  uploadRateLimiter,
  courseUpload,
  validate(createCourseSchema),
  courseController.create
);

// Rotas com :id
router.get('/:id', validate(courseIdSchema), courseController.getById);
router.put(
  '/:id',
  requireCourseEdit('id'),
  uploadRateLimiter,
  courseUpload,
  validate(updateCourseSchema),
  courseController.update
);
router.delete('/:id', validate(courseIdSchema), courseController.delete);

// Compartilhamento
router.post('/:id/share', validate(shareCourseSchema), courseController.share);
router.delete('/:id/share/:userId', courseController.unshare);
router.get('/:id/shares', courseController.getShares);

export { router as courseRoutes };
