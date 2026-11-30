// Rotas de Autenticação

import { Router } from 'express';
import { updateProfileSchema } from '../users/user.validation';
import { env } from '../../config/env';
import { authController } from './auth.controller';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { loginSchema, registerSchema, changePasswordSchema } from './auth.validation';
import { authRateLimiter } from '../../middlewares/rateLimiter';

const router = Router();

// Públicas (com rate limiting)
router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/register', authRateLimiter, validate(registerSchema), authController.register);
// Refresh altera estado. O cookie é HttpOnly, SameSite=Lax; rejeitar origem externa.
router.post(
  '/refresh',
  authRateLimiter,
  (req, res, next) => {
    const origin = req.get('Origin');
    res.setHeader('Cache-Control', 'no-store');
    if (origin && origin !== new URL(env.FRONTEND_URL).origin) {
      res.status(403).json({ success: false, error: 'Origem não permitida' });
      return;
    }
    next();
  },
  authController.refresh
);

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
router.put(
  '/profile',
  authMiddleware as any,
  validate(updateProfileSchema),
  authController.updateProfile
);

export { router as authRoutes };
