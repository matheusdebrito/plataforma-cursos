// Rotas de Shares

import { Router } from 'express';
import { shareController } from './share.controller';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { shareCourseSchema, unshareCourseSchema } from './share.validation';

const router = Router();

router.use(authMiddleware as any);

// Compartilhar
router.post('/:id/share', validate(shareCourseSchema), shareController.share);

// Remover compartilhamento
router.delete('/:id/share/:userId', validate(unshareCourseSchema), shareController.unshare);

// Listar compartilhamentos
router.get('/:id/shares', shareController.getShares);

export { router as shareRoutes };
