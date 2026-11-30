// Service de Autenticação - Lógica de negócio

import { authRepository } from './auth.repository';
import { jwtService } from '../../config/jwt';
import { AppError } from '../../utils/helpers';
import type { LoginDTO, RegisterDTO, ChangePasswordDTO, SafeUser } from './auth.types';

export class AuthService {
  // Registrar novo usuário
  async register(
    data: RegisterDTO
  ): Promise<{ user: SafeUser; accessToken: string; refreshToken: string }> {
    // Verifica se login já existe
    const existing = await authRepository.findByLogin(data.login);
    if (existing) {
      throw new AppError('Login já cadastrado', 409);
    }

    // Cria usuário
    const user = await authRepository.create({
      login: data.login,
      password: data.password,
      name: data.name,
    });

    // Gera tokens
    const tokens = await jwtService.generateTokens(user.id, user.login);
    const refreshTokenHash = jwtService.hashRefreshToken(tokens.refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias

    // Salva refresh token
    await authRepository.saveRefreshToken(user.id, refreshTokenHash, expiresAt);

    return { user, ...tokens };
  }

  // Login
  async login(
    data: LoginDTO
  ): Promise<{ user: SafeUser; accessToken: string; refreshToken: string }> {
    const { prisma } = await import('../../config/database');
    const userFull = await prisma.user.findUnique({ where: { login: data.login } });
    if (!userFull) {
      throw new AppError('Credenciais inválidas', 401);
    }
 
    const { verifyPassword } = await import('../../utils/helpers');
    const valid = await verifyPassword(data.password, userFull.passwordHash);
    if (!valid) {
      throw new AppError('Credenciais inválidas', 401);
    }
 
    const user = await authRepository.findById(userFull.id);
    if (!user) {
      throw new AppError('Credenciais inválidas', 401);
    }
 
    // Gera tokens
    const tokens = await jwtService.generateTokens(user.id, user.login);
    const refreshTokenHash = jwtService.hashRefreshToken(tokens.refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await authRepository.saveRefreshToken(user.id, refreshTokenHash, expiresAt);

    return { user, ...tokens };
  }

  // Refresh token (rotation + reuse detection)
  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const tokenHash = jwtService.hashRefreshToken(refreshToken);

    const stored = await authRepository.findRefreshToken(tokenHash);
 
    if (!stored) {
      // Token desconhecido: possível reuso/roubo. Não conseguimos identificar o usuário.
      throw new AppError('Refresh token inválido', 401);
    }
 
    // Reuse detection: token já revogado foi reutilizado => possível roubo.
    // Revoga todos os tokens do usuário e força novo login.
    if (stored.revokedAt) {
      await authRepository.revokeAllUserTokens(stored.userId);
      throw new AppError('Refresh token reutilizado. Faça login novamente.', 401);
    }
 
    if (stored.expiresAt < new Date()) {
      await authRepository.revokeRefreshToken(tokenHash);
      throw new AppError('Refresh token expirado', 401);
    }
 
    // ROTATION: Revoga o token usado
    await authRepository.revokeRefreshToken(tokenHash);

    // Busca login do usuário
    const { prisma } = await import('../../config/database');
    const user = await prisma.user.findUnique({
      where: { id: stored.userId },
      select: { login: true },
    });

    // Gera novo par de tokens
    const tokens = await jwtService.generateTokens(stored.userId, user?.login || '');
    const newRefreshTokenHash = jwtService.hashRefreshToken(tokens.refreshToken);
    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await authRepository.saveRefreshToken(stored.userId, newRefreshTokenHash, newExpiresAt);

    return tokens;
  }

  // Obter usuário logado
  async me(userId: string): Promise<SafeUser | null> {
    return authRepository.findById(userId);
  }

  // Logout (revoga refresh token específico)
  async logout(userId: string, refreshToken: string): Promise<void> {
    const tokenHash = jwtService.hashRefreshToken(refreshToken);
    await authRepository.revokeRefreshToken(tokenHash);
  }

  // Logout everywhere (revoga todos os tokens do usuário)
  async logoutEverywhere(userId: string): Promise<void> {
    await authRepository.revokeAllUserTokens(userId);
  }

  // Alterar senha
  async changePassword(userId: string, data: ChangePasswordDTO): Promise<void> {
    // Busca usuário com senha
    const { prisma } = await import('../../config/database');
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new AppError('Usuário não encontrado', 404);
    }

    const { verifyPassword } = await import('../../utils/helpers');
    const valid = await verifyPassword(data.currentPassword, user.passwordHash);
    if (!valid) {
      throw new AppError('Senha atual incorreta', 401);
    }

    await authRepository.changePassword(userId, data.newPassword);

    // Revoga todos os tokens (força novo login)
    await authRepository.revokeAllUserTokens(userId);
  }

  // Atualizar perfil
  async updateProfile(
    userId: string,
    data: { name?: string; avatarUrl?: string }
  ): Promise<SafeUser> {
    return authRepository.update(userId, data);
  }
}

export const authService = new AuthService();
