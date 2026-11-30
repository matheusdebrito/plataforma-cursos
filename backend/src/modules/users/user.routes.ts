// Rotas de Users

import { Router } from 'express';
import { userController } from './user.controller';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { searchUsersSchema, updateProfileSchema } from './user.validation';

const router = Router();

router.use(authMiddleware as any);

router.get('/search', validate(searchUsersSchema), userController.search);
router.get('/me', userController.getProfile);
router.put('/me', validate(updateProfileSchema), userController.updateProfile);

export { router as userRoutes };
