// Service de Shares

import { shareRepository } from './share.repository';
import { courseRepository } from '../courses/course.repository';
import { AppError } from '../../utils/helpers';

export class ShareService {
  // Compartilhar curso
  async share(courseId: string, ownerId: string, userId: string, permission: 'VIEW' | 'EDIT') {
    const isOwner = await courseRepository.isOwner(courseId, ownerId);
    if (!isOwner) {
      throw new AppError('Apenas o dono pode compartilhar o curso', 403);
    }

    if (userId === ownerId) {
      throw new AppError('Não é possível compartilhar com você mesmo', 400);
    }

    // Verifica se usuário existe
    const { prisma } = await import('../../config/database');
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError('Usuário não encontrado', 404);
    }

    return shareRepository.share(courseId, userId, permission);
  }

  // Remover compartilhamento
  async unshare(courseId: string, ownerId: string, userId: string) {
    const isOwner = await courseRepository.isOwner(courseId, ownerId);
    if (!isOwner) {
      throw new AppError('Apenas o dono pode remover compartilhamento', 403);
    }

    return shareRepository.unshare(courseId, userId);
  }

  // Listar compartilhamentos
  async getShares(courseId: string, userId: string) {
    const isOwner = await courseRepository.isOwner(courseId, userId);
    if (!isOwner) {
      throw new AppError('Apenas o dono pode ver compartilhamentos', 403);
    }

    return shareRepository.getShares(courseId);
  }

  // Verificar permissão
  async checkPermission(courseId: string, userId: string): Promise<'VIEW' | 'EDIT' | null> {
    return shareRepository.getPermission(courseId, userId);
  }
}

export const shareService = new ShareService();
