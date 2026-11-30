// Service de Progress

import { prisma } from '../../config/database';
import { progressRepository } from './progress.repository';
import { AppError } from '../../utils/helpers';

export class ProgressService {
  // Atualizar posição do vídeo (chamado com debounce no frontend)
  async updateVideoPosition(userId: string, lessonId: string, watchedSeconds: number) {
    // Verifica se aula existe
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true },
    });
    if (!lesson) throw new AppError('Aula não encontrada', 404);

    // Verifica acesso ao curso
    const hasAccess = await this.checkCourseAccess(userId, lesson.courseId);
    if (!hasAccess) throw new AppError('Sem acesso a este curso', 403);

    const progress = await progressRepository.upsertLessonProgress(userId, lessonId, {
      watchedSeconds,
      completed: false,
    });

    // Atualiza último curso acessado
    await progressRepository.upsertCourseProgress(userId, lesson.courseId, {
      lastLessonId: lessonId,
    });

    return progress;
  }

  // Marcar aula como concluída
  async completeLesson(userId: string, lessonId: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true },
    });
    if (!lesson) throw new AppError('Aula não encontrada', 404);

    const hasAccess = await this.checkCourseAccess(userId, lesson.courseId);
    if (!hasAccess) throw new AppError('Sem acesso a este curso', 403);

    // Marca como concluída
    await progressRepository.upsertLessonProgress(userId, lessonId, {
      completed: true,
      watchedSeconds: lesson.durationSeconds || 0,
    });

    // Recalcula progresso do curso
    const courseProgress = await this.recalculateCourseProgress(userId, lesson.courseId);

    return {
      lessonProgress: { completed: true },
      courseProgress,
    };
  }

  // Desmarcar aula como concluída
  async uncompleteLesson(userId: string, lessonId: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true },
    });
    if (!lesson) throw new AppError('Aula não encontrada', 404);

    const hasAccess = await this.checkCourseAccess(userId, lesson.courseId);
    if (!hasAccess) throw new AppError('Sem acesso a este curso', 403);

    await progressRepository.upsertLessonProgress(userId, lessonId, {
      watchedSeconds: 0,
      completed: false,
    });

    const courseProgress = await this.recalculateCourseProgress(userId, lesson.courseId);
    return {
      lessonProgress: { completed: false },
      courseProgress,
    };
  }

  // Obter progresso completo do curso
  async getCourseProgress(userId: string, courseId: string) {
    const hasAccess = await this.checkCourseAccess(userId, courseId);
    if (!hasAccess) throw new AppError('Sem acesso a este curso', 403);

    const [courseProgress, lessonsProgress, totalLessons] = await Promise.all([
      progressRepository.findCourseProgress(userId, courseId),
      progressRepository.getCourseLessonsProgress(userId, courseId),
      progressRepository.getTotalLessons(courseId),
    ]);

    return {
      courseId,
      userId,
      progressPercent: courseProgress?.progressPercent || 0,
      completedLessons: courseProgress?.completedLessons || 0,
      totalLessons,
      lastLesson: courseProgress?.lastLesson || null,
      lastWatchedAt: courseProgress?.lastWatchedAt || new Date(),
      lessonsProgress,
    };
  }

  // Recalcular progresso do curso (chamado ao completar/descompletar aula)
  private async recalculateCourseProgress(userId: string, courseId: string) {
    const [totalLessons, completedCount, lastCompleted] = await Promise.all([
      progressRepository.getTotalLessons(courseId),
      progressRepository.getCompletedLessonsCount(userId, courseId),
      progressRepository.getLastCompletedLesson(userId, courseId),
    ]);

    const progressPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    return progressRepository.upsertCourseProgress(userId, courseId, {
      totalLessons,
      completedLessons: completedCount,
      progressPercent,
      lastLessonId: lastCompleted?.lessonId || null,
    });
  }

  // Verifica se usuário tem acesso ao curso (owner ou compartilhado)
  private async checkCourseAccess(userId: string, courseId: string): Promise<boolean> {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { shares: { where: { userId } } },
    });
    if (!course) return false;
    if (course.ownerId === userId) return true;
    return course.shares.length > 0;
  }
}

export const progressService = new ProgressService();
