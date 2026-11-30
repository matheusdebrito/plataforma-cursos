// Types e DTOs do módulo de Autenticação

import { User } from '@prisma/client';

// DTOs de entrada
export interface LoginDTO {
  login: string;
  password: string;
}

export interface RegisterDTO {
  login: string;
  password: string;
  name?: string;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// DTOs de resposta
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: SafeUser;
  accessToken: string;
  refreshToken?: string; // O refresh token vai no cookie, não no body
}

export interface TokenPayload {
  sub: string;
  login: string;
  type: 'access' | 'refresh';
  iat: number;
  exp: number;
}

// User seguro (sem passwordHash)
export type SafeUser = Omit<User, 'passwordHash'>;

// Tipos para cookies
export interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax' | 'strict' | 'none';
  maxAge: number;
  path: string;
}
