// Rotas principais da API

import { Router } from 'express';
import { authRoutes } from './modules/auth';
import { userRoutes } from './modules/users';
import { courseRoutes } from './modules/courses';
import { lessonRoutes } from './modules/lessons';
import { progressRoutes } from './modules/progress';
import { shareRoutes } from './modules/shares';
import { mediaRoutes } from './modules/media/media.routes';
import { authMiddleware } from './middlewares/auth';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Rotas públicas
router.use('/auth', authRoutes);
// Autenticação própria por cookie; não é uma rota pública de arquivos.
router.use('/media', mediaRoutes);

// Rotas protegidas
router.use(authMiddleware as any);

router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/courses/:courseId/lessons', lessonRoutes);
router.use('/', progressRoutes);
router.use('/', shareRoutes);

export { router };
