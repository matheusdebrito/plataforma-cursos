// Repository de Progress

import { prisma } from '../../config/database';

export const progressRepository = {
  // ==========================================
  // Lesson Progress
  // ==========================================

  // Buscar progresso de uma aula
  async findLessonProgress(userId: string, lessonId: string) {
    return prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
  },

  // Criar/atualizar progresso da aula
  async upsertLessonProgress(
    userId: string,
    lessonId: string,
    data: { watchedSeconds: number; completed?: boolean }
  ) {
    return prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId, ...data },
      update: { ...data, updatedAt: new Date() },
    });
  },

  // Buscar progresso de todas as aulas de um curso
  async getCourseLessonsProgress(userId: string, courseId: string) {
    return prisma.lessonProgress.findMany({
      where: { userId, lesson: { courseId } },
      select: {
        lessonId: true,
        completed: true,
        watchedSeconds: true,
        completedAt: true,
      },
    });
  },

  // ==========================================
  // Course Progress
  // ==========================================

  // Buscar progresso do curso
  async findCourseProgress(userId: string, courseId: string) {
    return prisma.courseProgress.findUnique({
      where: { userId_courseId: { userId, courseId } },
      include: { lastLesson: true },
    });
  },

  // Criar/atualizar progresso do curso
  async upsertCourseProgress(
    userId: string,
    courseId: string,
    data: Partial<{
      lastLessonId: string | null;
      completedLessons: number;
      totalLessons: number;
      progressPercent: number;
    }>
  ) {
    return prisma.courseProgress.upsert({
      where: { userId_courseId: { userId, courseId } },
      create: { userId, courseId, ...data, lastWatchedAt: new Date() },
      update: { ...data, lastWatchedAt: new Date() },
    });
  },

  // Contar total de aulas do curso
  async getTotalLessons(courseId: string) {
    return prisma.lesson.count({ where: { courseId } });
  },

  // Contar aulas concluídas
  async getCompletedLessonsCount(userId: string, courseId: string) {
    return prisma.lessonProgress.count({
      where: { userId, completed: true, lesson: { courseId } },
    });
  },

  // Buscar última aula concluída
  async getLastCompletedLesson(userId: string, courseId: string) {
    return prisma.lessonProgress.findFirst({
      where: { userId, completed: true, lesson: { courseId } },
      orderBy: { completedAt: 'desc' },
      include: { lesson: true },
    });
  },
};
