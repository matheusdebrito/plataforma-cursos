import type { Prisma } from '@prisma/client';

export type CourseStatus = 'not-started' | 'in-progress' | 'completed';

export function libraryAccess(userId: string): Prisma.CourseWhereInput {
  return { OR: [{ ownerId: userId }, { shares: { some: { userId } } }] };
}

export function courseEditAccess(userId: string) {
  return {
    OR: [{ ownerId: userId }, { shares: { some: { userId, permission: 'EDIT' } } }],
  } satisfies Prisma.CourseWhereInput;
}

export function courseStatusFilter(userId: string, status: CourseStatus): Prisma.CourseWhereInput {
  const completed: Prisma.CourseWhereInput = {
    lessons: { some: {}, every: { progresses: { some: { userId, completed: true } } } },
  };
  const started: Prisma.CourseWhereInput = {
    OR: [
      { progresses: { some: { userId, lastLessonId: { not: null } } } },
      {
        lessons: {
          some: {
            progresses: {
              some: { userId, OR: [{ completed: true }, { watchedSeconds: { gt: 0 } }] },
            },
          },
        },
      },
    ],
  };
  if (status === 'completed') return completed;
  if (status === 'in-progress') return { AND: [started, { NOT: completed }] };
  return { NOT: { OR: [started, completed] } };
}
