// Repository de Users

import { prisma } from '../../config/database';
import type { SafeUser, UserStats } from './user.types';

export const userRepository = {
  async search(query: string, currentUserId: string) {
    return prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        OR: [
          { login: { contains: query, mode: 'insensitive' } },
          { name: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: { id: true, login: true, name: true, avatarUrl: true },
      orderBy: { login: 'asc' },
      take: 10,
    });
  },

  // Buscar perfil completo com stats
  async findProfile(userId: string): Promise<{ user: SafeUser; stats: UserStats } | null> {
    const [user, stats] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          login: true,
          name: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      Promise.all([
        prisma.course.count({ where: { ownerId: userId } }),
        prisma.courseShare.count({ where: { userId } }),
        prisma.lesson.count({
          where: { course: { ownerId: userId } },
        }),
      ]),
    ]);

    if (!user) return null;

    return {
      user,
      stats: {
        ownedCourses: stats[0],
        sharedCourses: stats[1],
        totalLessons: stats[2],
      },
    };
  },

  // Atualizar perfil
  async update(userId: string, data: { name?: string; avatarUrl?: string }): Promise<SafeUser> {
    return prisma.user.update({
      where: { id: userId },
      data: { name: data.name, avatarUrl: data.avatarUrl },
      select: {
        id: true,
        login: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },
};
