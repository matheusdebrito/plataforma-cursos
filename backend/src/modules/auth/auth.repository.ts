// Repository de Autenticação - Acesso a dados

import { prisma } from '../../config/database';
import { hashPassword } from '../../utils/helpers';

export const authRepository = {
  // Buscar usuário por login
  async findByLogin(login: string) {
    return prisma.user.findUnique({
      where: { login },
    });
  },

  // Buscar usuário por ID
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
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

  // Criar usuário
  async create(data: { login: string; password: string; name?: string }) {
    const passwordHash = await hashPassword(data.password);
    return prisma.user.create({
      data: {
        login: data.login,
        passwordHash,
        name: data.name,
      },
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

  // Atualizar usuário
  async update(id: string, data: { name?: string; avatarUrl?: string }) {
    return prisma.user.update({
      where: { id },
      data,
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

  // Alterar senha
  async changePassword(userId: string, newPassword: string) {
    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  },

  // ==========================================
  // Refresh Tokens
  // ==========================================

  // Salvar refresh token
  async saveRefreshToken(userId: string, token: string, expiresAt: Date) {
    return prisma.refreshToken.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });
  },

  // Buscar refresh token por hash
  async findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({
      where: { token: tokenHash },
    });
  },

  // Revogar refresh token específico (marca como revogado, mantém para reuse detection)
  async revokeRefreshToken(tokenHash: string) {
    return prisma.refreshToken
      .update({
        where: { token: tokenHash },
        data: { revokedAt: new Date() },
      })
      .catch(() => null); // Ignora se não existir
  },

  // Revogar todos os refresh tokens do usuário (logout everywhere / reuse detection)
  async revokeAllUserTokens(userId: string) {
    return prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  // Limpar tokens expirados (job periódico)
  async cleanExpiredTokens() {
    return prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  },
};
