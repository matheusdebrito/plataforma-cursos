// Controller de Autenticação - Handlers HTTP

import { Response } from 'express';
import { authService } from './auth.service';
import { asyncHandler, AppError } from '../../utils/helpers';
import { AuthRequest } from '../../types/express';
import { env } from '../../config/env';
import type { LoginDTO, RegisterDTO, ChangePasswordDTO } from './auth.types';

// Helpers tipados para evitar casts `any` no fluxo de autenticação
const getUserId = (req: AuthRequest): string => {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError('Usuário não autenticado', 401);
  }
  return userId;
};

const getRefreshTokenFromCookie = (req: AuthRequest): string | undefined => {
  const value: unknown = req.cookies?.['refreshToken'];
  return typeof value === 'string' ? value : undefined;
};

export const authController = {
  // POST /auth/login
  login: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { user, accessToken, refreshToken } = await authService.login(req.body as LoginDTO);

    // Set httpOnly cookie para refresh token
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
      path: '/',
    });

    res.json({
      success: true,
      data: { user, accessToken },
    });
  }),

  // POST /auth/register
  register: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { user, accessToken, refreshToken } = await authService.register(req.body as RegisterDTO);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
      path: '/',
    });

    res.status(201).json({
      success: true,
      data: { user, accessToken },
    });
  }),

  // POST /auth/refresh
  refresh: asyncHandler(async (req: AuthRequest, res: Response) => {
    const refreshToken = getRefreshTokenFromCookie(req);

    if (!refreshToken) {
      throw new AppError('Refresh token não encontrado', 401);
    }

    const tokens = await authService.refresh(refreshToken);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    res.json({
      success: true,
      data: { accessToken: tokens.accessToken },
    });
  }),

  // GET /auth/me
  me: asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await authService.me(getUserId(req));

    if (!user) {
      throw new AppError('Usuário não encontrado', 404);
    }

    res.json({
      success: true,
      data: user,
    });
  }),

  // POST /auth/logout
  logout: asyncHandler(async (req: AuthRequest, res: Response) => {
    const refreshToken = getRefreshTokenFromCookie(req);

    if (refreshToken) {
      await authService.logout(getUserId(req), refreshToken);
    }

    res.clearCookie('refreshToken', { path: '/' });

    res.json({
      success: true,
      message: 'Logout realizado com sucesso',
    });
  }),

  // POST /auth/logout-everywhere
  logoutEverywhere: asyncHandler(async (req: AuthRequest, res: Response) => {
    await authService.logoutEverywhere(getUserId(req));
    res.clearCookie('refreshToken', { path: '/' });

    res.json({
      success: true,
      message: 'Logout de todos os dispositivos realizado',
    });
  }),

  // PUT /auth/password
  changePassword: asyncHandler(async (req: AuthRequest, res: Response) => {
    await authService.changePassword(getUserId(req), req.body as ChangePasswordDTO);

    res.clearCookie('refreshToken', { path: '/' });

    res.json({
      success: true,
      message: 'Senha alterada com sucesso. Faça login novamente.',
    });
  }),

  // PUT /auth/profile
  updateProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await authService.updateProfile(
      getUserId(req),
      req.body as { name?: string; avatarUrl?: string }
    );

    res.json({
      success: true,
      data: user,
    });
  }),
};
