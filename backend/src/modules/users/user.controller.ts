// Controller de Users

import { Response } from 'express';
import { userService } from './user.service';
import { asyncHandler } from '../../utils/helpers';
import { AuthRequest } from '../../types/express';

export const userController = {
  search: asyncHandler(async (req: AuthRequest, res: Response) => {
    const users = await userService.search(String((req as any).query.q), (req as any).user.id);
    res.json({ success: true, data: users });
  }),

  // GET /users/me
  getProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await userService.getProfile((req as any).user.id);
    res.json({ success: true, data: profile });
  }),

  // PUT /users/me
  updateProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await userService.updateProfile((req as any).user.id, (req as any).body);
    res.json({ success: true, data: user });
  }),
};
