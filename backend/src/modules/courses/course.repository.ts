// Repository de Courses

import { prisma } from '../../config/database';
import { getStorageProvider } from '../../config/storage';
import type { CourseListQuery, CourseWithRelations, PublicCourseListQuery } from './course.types';

export const courseRepository = {
  async userExists(userId: string): Promise<boolean> {
    return (await prisma.user.count({ where: { id: userId } })) > 0;
  },

  // Listar cursos (meus + compartilhados)
  async findMany(userId: string, query: CourseListQuery) {
    const { page = 1, limit = 10, search, shared, isPublic } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [{ ownerId: userId }, { shares: { some: { userId } } }],
    };

    if (search) {
      where.AND = [
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    if (shared === true) {
      where.ownerId = { not: userId };
    } else if (shared === false) {
      where.ownerId = userId;
    }

    if (isPublic !== undefined) {
      where.isPublic = isPublic;
    }

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: {
          owner: { select: { id: true, login: true, name: true, avatarUrl: true } },
          _count: { select: { lessons: true } },
          shares: { where: { userId }, select: { permission: true } },
          progresses: {
            where: { userId },
            include: { lastLesson: { select: { id: true, title: true, orderIndex: true } } },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.course.count({ where }),
    ]);

    // Adicionar metadados de permissão
    const data = courses.map((course) => {
      const { shares, progresses, _count, ...courseData } = course;
      return {
        ...courseData,
        isOwner: course.ownerId === userId,
        permission:
          course.ownerId === userId ? ('OWNER' as const) : shares[0]?.permission || 'VIEW',
        lessonsCount: _count.lessons,
        progress: progresses[0] ?? undefined,
      };
    });

    return { data, total };
  },

  // Catálogo público: cursos marcados como públicos
  async findPublic(query: PublicCourseListQuery) {
    const { page = 1, limit = 12, search, sort = 'recent' } = query;
    const skip = (page - 1) * limit;

    const where = {
      isPublic: true,
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              { description: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: {
          owner: { select: { id: true, login: true, name: true, avatarUrl: true } },
          _count: { select: { lessons: true } },
        },
        orderBy: sort === 'title' ? { title: 'asc' } : { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.course.count({ where }),
    ]);

    const data = courses.map((course) => {
      const { _count, ...courseData } = course;
      return { ...courseData, lessonsCount: _count.lessons };
    });

    return { data, total };
  },

  // Detalhe público: metadados + currículo, sem URLs de vídeo
  async findPublicById(courseId: string) {
    return prisma.course.findFirst({
      where: { id: courseId, isPublic: true },
      include: {
        owner: { select: { id: true, login: true, name: true, avatarUrl: true } },
        lessons: {
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            durationSeconds: true,
            orderIndex: true,
          },
        },
      },
    });
  },

  // Buscar curso por ID com relações
  async findById(courseId: string, userId: string): Promise<CourseWithRelations | null> {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        owner: { select: { id: true, login: true, name: true, avatarUrl: true } },
        lessons: {
          orderBy: { orderIndex: 'asc' },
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
      progress: progresses[0] ?? undefined,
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
    data: { title?: string; description?: string; isPublic?: boolean; thumbnailUrl?: string | null }
  ) {
    return prisma.course.update({
      where: { id: courseId },
      data,
    });
  },

  // Deletar curso (cascade remove lessons e shares)
  async delete(courseId: string) {
    return prisma.course.delete({ where: { id: courseId } });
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

  // Deletar thumbnail antigo
  async deleteThumbnail(thumbnailUrl: string | null) {
    if (!thumbnailUrl) return;
    const storage = getStorageProvider();
    try {
      const key = this.extractKeyFromUrl(thumbnailUrl);
      await storage.delete(key);
    } catch {
      // Ignora erro se não conseguir deletar
    }
  },

  // Extrair key da URL
  extractKeyFromUrl(url: string): string {
    const storage = getStorageProvider();
    const baseUrl = storage.getUrl('');
    if (url.startsWith(baseUrl)) {
      return url.slice(baseUrl.length).replace(/^\//, '');
    }
    return url;
  },
};
