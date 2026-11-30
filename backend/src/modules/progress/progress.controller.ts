// Controller de Progress

import { Response } from 'express';
import { progressService } from './progress.service';
import { asyncHandler } from '../../utils/helpers';
import { AuthRequest } from '../../types/express';

export const progressController = {
  // GET /courses/:courseId/progress
  getCourseProgress: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { courseId } = (req as any).params;
    const progress = await progressService.getCourseProgress((req as any).user.id, courseId);
    res.json({ success: true, data: progress });
  }),

  // POST /lessons/:lessonId/progress
  updateVideoPosition: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { lessonId } = (req as any).params;
    const { watchedSeconds } = (req as any).body;
    const progress = await progressService.updateVideoPosition(
      (req as any).user.id,
      lessonId,
      watchedSeconds
    );
    res.json({ success: true, data: progress });
  }),

  // POST /lessons/:lessonId/complete
  completeLesson: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { lessonId } = (req as any).params;
    const result = await progressService.completeLesson((req as any).user.id, lessonId);
    res.json({ success: true, data: result });
  }),

  // DELETE /lessons/:lessonId/complete
  uncompleteLesson: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { lessonId } = (req as any).params;
    const result = await progressService.uncompleteLesson((req as any).user.id, lessonId);
    res.json({ success: true, data: result });
  }),
};
