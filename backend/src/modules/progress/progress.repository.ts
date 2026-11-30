// Repository de Progress
import { Prisma } from '@prisma/client';
import { prisma, withTransaction } from '../../config/database';
import { summarizeProgress } from './progress-summary';

export const progressRepository = {
  async findLessonProgress(userId: string, lessonId: string) {
    return prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
  },

  // As duas alterações são atômicas; posição não altera conclusão.
  async recordPosition(userId: string, courseId: string, lessonId: string, watchedSeconds: number) {
    return withTransaction(async (tx: Prisma.TransactionClient) => {
      const now = new Date();
      await tx.courseProgress.upsert({
        where: { userId_courseId: { userId, courseId } },
        create: { userId, courseId, lastLessonId: lessonId, lastWatchedAt: now },
        update: { lastLessonId: lessonId, lastWatchedAt: now },
      });
      return tx.lessonProgress.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        create: { userId, lessonId, watchedSeconds },
        update: { watchedSeconds },
      });
    });
  },

  async setCompletion(userId: string, courseId: string, lessonId: string, completed: boolean) {
    return withTransaction(async (tx: Prisma.TransactionClient) => {
      // Mesma ordem de locks que recordPosition; serializa writes de progresso
      // para um usuário/curso. Não alterar a última aula assistida ao marcar.
      await tx.courseProgress.upsert({
        where: { userId_courseId: { userId, courseId } },
        create: { userId, courseId },
        update: { updatedAt: new Date() },
      });
      const where = { userId_lessonId: { userId, lessonId } };
      const previous = await tx.lessonProgress.findUnique({ where });
      const completedAt = completed ? (previous?.completedAt ?? new Date()) : null;
      const lessonProgress = await tx.lessonProgress.upsert({
        where,
        create: { userId, lessonId, completed, completedAt },
        update: { completed, completedAt },
      });
      const lessons = await tx.lesson.findMany({
        where: { courseId },
        select: { progresses: { where: { userId }, select: { completed: true } } },
      });
      const summary = summarizeProgress(lessons);
      const courseProgress = await tx.courseProgress.update({
        where: { userId_courseId: { userId, courseId } },
        data: summary,
      });
      return { lessonProgress: { completed: lessonProgress.completed }, courseProgress };
    });
  },

  async readCourseProgress(userId: string, courseId: string) {
    // A relação de aulas e suas conclusões é a fonte de verdade, inclusive
    // após criação/exclusão de aulas. O registro agregado guarda a retomada.
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        OR: [{ ownerId: userId }, { shares: { some: { userId } } }, { isPublic: true }],
      },
      select: {
        lessons: {
          select: { progresses: { where: { userId } } },
        },
        progresses: {
          where: { userId },
          include: { lastLesson: { select: { id: true, title: true, orderIndex: true } } },
        },
      },
    });
    if (!course) return null;
    const stored = course.progresses[0];
    return {
      courseId,
      userId,
      ...summarizeProgress(course.lessons),
      lastLesson: stored?.lastLesson ?? null,
      lastWatchedAt: stored?.lastLesson ? stored.lastWatchedAt : null,
      lessonsProgress: course.lessons.flatMap((lesson) => lesson.progresses),
    };
  },
};
