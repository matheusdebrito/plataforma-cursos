// Rotas públicas de Courses (catálogo)

import { Router } from 'express';
import { courseController } from './course.controller';
import { validate } from '../../middlewares/validation';
import { listPublicCoursesSchema, courseIdSchema } from './course.validation';

const router = Router();

// Catálogo público: somente cursos marcados como públicos
router.get('/', validate(listPublicCoursesSchema), courseController.listPublic);
router.get('/:id', validate(courseIdSchema), courseController.getPublicById);

export { router as coursePublicRoutes };
