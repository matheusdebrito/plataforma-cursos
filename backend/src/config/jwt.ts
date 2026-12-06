// Serviço JWT para access tokens e refresh tokens

import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import { createHash, randomBytes } from 'crypto';
import { env } from './env';

interface AccessTokenPayload {
  sub: string; // userId
  login: string; // user login
  type: 'access';
  iat: number;
  exp: number;
}

export const jwtService = {
  // Gera access token (JWT com payload)
  generateAccessToken(userId: string, login: string): string {
    const expiresIn = env.JWT_ACCESS_EXPIRY as SignOptions['expiresIn'];
    return jwt.sign({ sub: userId, login, type: 'access' }, env.JWT_SECRET, {
      expiresIn,
    });
  },

  // Verifica access token
  verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
  },

  // Gera refresh token (opaco - random bytes, não JWT)
  generateRefreshToken(): string {
    return randomBytes(64).toString('hex');
  },

  // Hash do refresh token para armazenamento seguro
  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  },

  // Gera par de tokens
  async generateTokens(userId: string, login: string) {
    const accessToken = this.generateAccessToken(userId, login);
    const refreshToken = this.generateRefreshToken();
    return { accessToken, refreshToken };
  },

  // Decodifica sem verificar (para debug/log)
  decodeAccessToken(token: string): AccessTokenPayload | null {
    try {
      return jwt.decode(token) as AccessTokenPayload;
    } catch {
      return null;
    }
  },

  // Extrai tempo de expiração do access token
  getAccessTokenExpiry(token: string): Date | null {
    const payload = this.decodeAccessToken(token);
    if (!payload?.exp) return null;
    return new Date(payload.exp * 1000);
  },
};
