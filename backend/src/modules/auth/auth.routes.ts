// Rotas de Autenticação

import { Router } from 'express';
import { authController } from './auth.controller';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { loginSchema, registerSchema, changePasswordSchema } from './auth.validation';
import { authRateLimiter } from '../../middlewares/rateLimiter';

const router = Router();

// Públicas (com rate limiting)
router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/register', authRateLimiter, validate(registerSchema), authController.register);
router.get('/refresh', authController.refresh);

// Protegidas
router.get('/me', authMiddleware as any, authController.me);
router.post('/logout', authMiddleware as any, authController.logout);
router.post('/logout-everywhere', authMiddleware as any, authController.logoutEverywhere);
router.put(
  '/password',
  authMiddleware as any,
  validate(changePasswordSchema),
  authController.changePassword
);
router.put('/profile', authMiddleware as any, authController.updateProfile);

export { router as authRoutes };
