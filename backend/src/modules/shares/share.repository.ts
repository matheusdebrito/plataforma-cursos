// Repository de Shares

import { prisma } from '../../config/database';

export const shareRepository = {
  // Compartilhar curso
  async share(courseId: string, userId: string, permission: 'VIEW' | 'EDIT') {
    return prisma.courseShare.upsert({
      where: { courseId_userId: { courseId, userId } },
      create: { courseId, userId, permission },
      update: { permission },
      include: {
        user: { select: { id: true, login: true, name: true, avatarUrl: true } },
      },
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
      include: {
        user: { select: { id: true, login: true, name: true, avatarUrl: true } },
      },
      orderBy: { sharedAt: 'desc' },
    });
  },

  // Verificar permissão
  async getPermission(courseId: string, userId: string): Promise<'VIEW' | 'EDIT' | null> {
    const share = await prisma.courseShare.findUnique({
      where: { courseId_userId: { courseId, userId } },
      select: { permission: true },
    });
    return share?.permission || null;
  },
};
