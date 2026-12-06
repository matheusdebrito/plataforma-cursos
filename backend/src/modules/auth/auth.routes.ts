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
router.get('/me', authMiddleware, authController.me);
router.post('/logout', authMiddleware, authController.logout);
router.post('/logout-everywhere', authMiddleware, authController.logoutEverywhere);
router.put(
  '/password',
  authMiddleware,
  validate(changePasswordSchema),
  authController.changePassword
);
router.put('/profile', authMiddleware, authController.updateProfile);

export { router as authRoutes };
