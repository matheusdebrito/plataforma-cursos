// Rate Limiting com express-rate-limit

import rateLimit from 'express-rate-limit';
import type { Request } from 'express';
import { env } from '../config/env';

export const isPositionRequest = (req: Request) =>
  (req.method === 'POST' &&
      req.path.startsWith(`${env.API_PREFIX}/lessons/`) &&
      /^\/lessons\/[^/]+\/progress$/.test(req.path.slice(env.API_PREFIX.length)));

// Rate limiter global
export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: {
    success: false,
    error: 'Muitas requisições, tente novamente mais tarde',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Contar também requisições inválidas.
  skipFailedRequests: false,
  // Skip para health checks
  skip: (req) =>
    req.path === `${env.API_PREFIX}/health` ||
    ((req.method === 'GET' || req.method === 'HEAD') &&
      req.path.startsWith(`${env.API_PREFIX}/media/`)) ||
    isPositionRequest(req),
});

// Rate limiter específico para auth (mais restritivo)
export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 5, // 5 tentativas por minuto
  message: {
    success: false,
    error: 'Muitas tentativas de login, aguarde 1 minuto',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Não contar sucessos (apenas falhas)
  skipSuccessfulRequests: true,
  keyGenerator: (req) => (req as any).ip || 'unknown',
});

// Rate limiter para upload (mais restritivo)
export const uploadRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // 10 uploads por minuto
  message: {
    success: false,
    error: 'Muitos uploads, aguarde um momento',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? req.ip ?? 'unknown',
});

// Rate limiter para progress tracking (mais permissivo - chamado com debounce no frontend)
export const progressRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 30, // 30 requests por minuto
  message: {
    success: false,
    error: 'Muitas atualizações de progresso, aguarde',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter customizado por IP + User
export const createCustomRateLimiter = (options: {
  windowMs: number;
  max: number;
  message?: string;
  keyGenerator?: (req: any) => string;
}) => {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    message: {
      success: false,
      error: options.message || 'Limite de requisições excedido',
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: options.keyGenerator || ((req) => (req as any).ip || 'unknown'),
  });
};
