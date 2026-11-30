// Controller de Shares

import { Response } from 'express';
import { shareService } from './share.service';
import { asyncHandler } from '../../utils/helpers';
import { AuthRequest } from '../../types/express';

export const shareController = {
  // POST /courses/:id/share
  share: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { userId, permission } = (req as any).body;
    const share = await shareService.share(
      (req as any).params.id,
      (req as any).user.id,
      userId,
      permission
    );
    res.json({ success: true, data: share });
  }),

  // DELETE /courses/:id/share/:userId
  unshare: asyncHandler(async (req: AuthRequest, res: Response) => {
    await shareService.unshare(
      (req as any).params.id,
      (req as any).user.id,
      (req as any).params.userId
    );
    res.json({ success: true, message: 'Compartilhamento removido' });
  }),

  // GET /courses/:id/shares
  getShares: asyncHandler(async (req: AuthRequest, res: Response) => {
    const shares = await shareService.getShares((req as any).params.id, (req as any).user.id);
    res.json({ success: true, data: shares });
  }),
};
