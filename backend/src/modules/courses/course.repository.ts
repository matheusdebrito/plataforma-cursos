// Repository de Courses

import { prisma } from '../../config/database';
import type { Prisma } from '@prisma/client';
import { courseEditAccess, courseStatusFilter, libraryAccess } from './course-status';
import { getStorageProvider } from '../../config/storage';
import { storageKeyFromUrl } from '../../utils/storage/keys';
import type { CourseListQuery, CourseWithRelations } from './course.types';
import { summarizeProgress } from '../progress/progress-summary';

export const courseRepository = {
  async userExists(userId: string): Promise<boolean> {
    return (await prisma.user.count({ where: { id: userId } })) > 0;
  },

  // Listar cursos (meus + compartilhados)
  async findMany(userId: string, query: CourseListQuery) {
    const { page = 1, limit = 10, search, shared, isPublic, status, sort = 'updated' } = query;
    const skip = (page - 1) * limit;

    const filters: Prisma.CourseWhereInput[] = [libraryAccess(userId)];
    const where: Prisma.CourseWhereInput = { AND: filters };

    if (search) {
      filters.push({
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      });
    }

    if (shared === true) {
      where.ownerId = { not: userId };
    } else if (shared === false) {
      where.ownerId = userId;
    }

    if (isPublic !== undefined) {
      where.isPublic = isPublic;
    }

    if (status) filters.push(courseStatusFilter(userId, status));
    const orderBy: Prisma.CourseOrderByWithRelationInput[] =
      sort === 'title'
        ? [{ title: 'asc' }, { id: 'asc' }]
        : sort === 'added'
          ? [{ createdAt: 'desc' }, { id: 'asc' }]
          : [{ updatedAt: 'desc' }, { id: 'asc' }];

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: {
          owner: { select: { id: true, login: true, name: true, avatarUrl: true } },
          lessons: { select: { progresses: { where: { userId }, select: { completed: true } } } },
          shares: { where: { userId }, select: { permission: true } },
          progresses: {
            where: { userId },
            include: { lastLesson: { select: { id: true, title: true, orderIndex: true } } },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.course.count({ where }),
    ]);

    // Adicionar metadados de permissão
    const data = courses.map((course) => {
      const { shares, progresses, lessons, ...courseData } = course;
      const stored = progresses[0];
      return {
        ...courseData,
        isOwner: course.ownerId === userId,
        permission:
          course.ownerId === userId ? ('OWNER' as const) : shares[0]?.permission || 'VIEW',
        lessonsCount: lessons.length,
        progress: stored
          ? {
              ...stored,
              ...summarizeProgress(lessons),
              lastWatchedAt: stored.lastLesson ? stored.lastWatchedAt : null,
            }
          : undefined,
      };
    });

    return { data, total };
  },

  async summary(userId: string) {
    const access = libraryAccess(userId);
    const [
      totalCourses,
      totalLessons,
      completedLessons,
      inProgressCourses,
      completedCourses,
      recent,
    ] = await Promise.all([
      prisma.course.count({ where: access }),
      prisma.lesson.count({ where: { course: access } }),
      prisma.lessonProgress.count({
        where: { userId, completed: true, lesson: { course: access } },
      }),
      prisma.course.count({ where: { AND: [access, courseStatusFilter(userId, 'in-progress')] } }),
      prisma.course.count({ where: { AND: [access, courseStatusFilter(userId, 'completed')] } }),
      prisma.courseProgress.findMany({
        where: {
          userId,
          lastLessonId: { not: null },
          course: { AND: [access, courseStatusFilter(userId, 'in-progress')] },
        },
        orderBy: [{ lastWatchedAt: 'desc' }, { id: 'asc' }],
        take: 3,
        include: {
          lastLesson: { select: { id: true, title: true, orderIndex: true } },
          course: {
            select: {
              id: true,
              title: true,
              thumbnailUrl: true,
              updatedAt: true,
              lessons: {
                select: { progresses: { where: { userId }, select: { completed: true } } },
              },
            },
          },
        },
      }),
    ]);
    return {
      totalCourses,
      totalLessons,
      completedLessons,
      inProgressCourses,
      completedCourses,
      continueCourses: recent.map(({ course, lastLesson, lastWatchedAt }) => {
        const { lessons, ...info } = course;
        return { ...info, progress: { ...summarizeProgress(lessons), lastLesson, lastWatchedAt } };
      }),
    };
  },

  // Buscar curso por ID com relações
  async findById(courseId: string, userId: string): Promise<CourseWithRelations | null> {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        owner: { select: { id: true, login: true, name: true, avatarUrl: true } },
        lessons: {
          orderBy: [{ orderIndex: 'asc' }, { id: 'asc' }],
          include: { progresses: { where: { userId } } },
        },
        progresses: {
          where: { userId },
          include: { lastLesson: { select: { id: true, title: true, orderIndex: true } } },
        },
        shares: {
          include: { user: { select: { id: true, login: true, name: true } } },
        },
      },
    });

    if (!course) return null;

    const isOwner = course.ownerId === userId;
    const share = course.shares.find((s) => s.userId === userId);
    if (!isOwner && !share && !course.isPublic) return null;
    const permission = isOwner ? 'OWNER' : share?.permission || 'VIEW';

    const { progresses, lessons, shares, ...courseData } = course;
    return {
      ...courseData,
      lessons: lessons.map(({ progresses: lessonProgress, ...lesson }) => ({
        ...lesson,
        progress: lessonProgress[0] ?? undefined,
      })),
      isOwner,
      permission,
      lessonsCount: lessons.length,
      progress: progresses[0]
        ? {
            ...progresses[0],
            ...summarizeProgress(lessons),
            lastWatchedAt: progresses[0].lastLesson ? progresses[0].lastWatchedAt : null,
          }
        : undefined,
      shares: isOwner ? shares : undefined,
    };
  },

  // Criar curso
  async create(
    userId: string,
    data: { title: string; description?: string; isPublic?: boolean; thumbnailUrl?: string }
  ) {
    return prisma.course.create({
      data: {
        ...data,
        ownerId: userId,
      },
    });
  },

  // Atualizar curso
  async update(
    courseId: string,
    userId: string,
    data: {
      title?: string;
      description?: string;
      isPublic?: boolean;
      thumbnailUrl?: string | null;
    },
    expectedThumbnailUrl: string | null
  ) {
    return prisma.course.update({
      where: {
        id: courseId,
        ...(data.isPublic !== undefined ? { ownerId: userId } : courseEditAccess(userId)),
        ...(data.thumbnailUrl !== undefined ? { thumbnailUrl: expectedThumbnailUrl } : {}),
      },
      data,
    });
  },

  // Deletar curso (cascade remove lessons e shares)
  async delete(courseId: string, userId: string) {
    return prisma.course.delete({ where: { id: courseId, ownerId: userId } });
  },

  // Verificar se usuário é owner
  async isOwner(courseId: string, userId: string): Promise<boolean> {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { ownerId: true },
    });
    return course?.ownerId === userId;
  },

  // Verificar permissão de edição (owner ou shared com EDIT)
  async canEdit(courseId: string, userId: string): Promise<boolean> {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { shares: { where: { userId, permission: 'EDIT' } } },
    });
    return course?.ownerId === userId || (course?.shares?.length ?? 0) > 0;
  },

  // Compartilhar curso
  async share(courseId: string, userId: string, permission: 'VIEW' | 'EDIT') {
    return prisma.courseShare.upsert({
      where: { courseId_userId: { courseId, userId } },
      create: { courseId, userId, permission },
      update: { permission },
      include: { user: { select: { id: true, login: true, name: true } } },
    });
  },

  // Remover compartilhamento
  async unshare(courseId: string, userId: string) {
    return prisma.courseShare.delete({
      where: { courseId_userId: { courseId, userId } },
    });
  },

  // Listar compartilhamentos
  async getShares(courseId: string) {
    return prisma.courseShare.findMany({
      where: { courseId },
      include: { user: { select: { id: true, login: true, name: true, avatarUrl: true } } },
      orderBy: { sharedAt: 'desc' },
    });
  },

  // Cleanup após commit; falhas não apagam referências válidas.
  async deleteThumbnail(thumbnailUrl: string | null) {
    if (!thumbnailUrl) return;
    try {
      if (await prisma.course.count({ where: { thumbnailUrl } })) return;
      const local = getStorageProvider('local');
      const localKey = storageKeyFromUrl(thumbnailUrl, local.getUrl(''), 'thumbnails', true);
      const storage = localKey ? local : getStorageProvider('s3');
      const key =
        localKey ?? storageKeyFromUrl(thumbnailUrl, storage.getUrl(''), 'thumbnails', false);
      if (!key) {
        console.warn('Capa antiga não reconhecida para limpeza');
        return;
      }
      await storage.delete(key);
    } catch {
      console.warn('Falha ao remover capa antiga; limpeza pendente');
    }
  },
};
