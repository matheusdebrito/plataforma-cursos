import { prisma } from '../../config/database';
import { progressRepository } from './progress.repository';
import { AppError } from '../../utils/helpers';

export class ProgressService {
  private async requireLessonAccess(userId: string, lessonId: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: { include: { shares: { where: { userId } } } } },
    });
    if (!lesson) throw new AppError('Aula não encontrada', 404);
    const { course } = lesson;
    if (course.ownerId !== userId && !course.isPublic && course.shares.length === 0) {
      throw new AppError('Sem acesso a este curso', 403);
    }
    return lesson;
  }

  async updateVideoPosition(userId: string, lessonId: string, watchedSeconds: number) {
    const lesson = await this.requireLessonAccess(userId, lessonId);
    const position =
      lesson.durationSeconds == null
        ? watchedSeconds
        : Math.min(watchedSeconds, lesson.durationSeconds);
    return progressRepository.recordPosition(userId, lesson.courseId, lessonId, position);
  }

  async completeLesson(userId: string, lessonId: string) {
    const lesson = await this.requireLessonAccess(userId, lessonId);
    return progressRepository.setCompletion(userId, lesson.courseId, lessonId, true);
  }

  async uncompleteLesson(userId: string, lessonId: string) {
    const lesson = await this.requireLessonAccess(userId, lessonId);
    return progressRepository.setCompletion(userId, lesson.courseId, lessonId, false);
  }

  async getCourseProgress(userId: string, courseId: string) {
    const progress = await progressRepository.readCourseProgress(userId, courseId);
    if (!progress) throw new AppError('Sem acesso a este curso', 403);
    return progress;
  }
}

export const progressService = new ProgressService();
