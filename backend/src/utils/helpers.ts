// Utilitários compartilhados

import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';

// ==========================================
// Erros da Aplicação
// ==========================================
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// Wrapper para async handlers (evita try/catch repetitivo)
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    void Promise.resolve(fn(req, res, next)).catch(next);
  };

// ==========================================
// Senhas (Bcrypt)
// ==========================================
const SALT_ROUNDS = 12;

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

// Validação de força da senha
export const validatePasswordStrength = (
  password: string
): { valid: boolean; message?: string } => {
  if (password.length < 8) return { valid: false, message: 'Mínimo 8 caracteres' };
  if (!/[A-Z]/.test(password)) return { valid: false, message: 'Pelo menos uma maiúscula' };
  if (!/[a-z]/.test(password)) return { valid: false, message: 'Pelo menos uma minúscula' };
  if (!/[0-9]/.test(password)) return { valid: false, message: 'Pelo menos um número' };
  if (!/[!@#$%^&*]/.test(password))
    return { valid: false, message: 'Pelo menos um símbolo (!@#$%^&*)' };
  return { valid: true };
};

// ==========================================
// Sanitização
// ==========================================
export const sanitizeFileName = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove acentos
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .substring(0, 100);

// ==========================================
// IDs
// ==========================================
export const generateId = (): string => randomUUID();

// ==========================================
// Formatação
// ==========================================
export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

export const formatRelativeTime = (date: Date | string): string => {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'agora mesmo';
  if (diffMins < 60) return `${diffMins}min atrás`;
  if (diffHours < 24) return `${diffHours}h atrás`;
  if (diffDays < 7) return `${diffDays}d atrás`;
  return then.toLocaleDateString('pt-BR');
};

// ==========================================
// Paginação
// ==========================================
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const getPaginationParams = (query: Record<string, unknown>): PaginationParams => {
  const page = Math.max(1, parseInt(String(query['page'] ?? '')) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(String(query['limit'] ?? '')) || 10));
  return { page, limit };
};

export const createPaginatedResponse = <T>(
  data: T[],
  total: number,
  params: PaginationParams
): PaginatedResponse<T> => ({
  data,
  meta: {
    page: params.page,
    limit: params.limit,
    total,
    totalPages: Math.ceil(total / params.limit),
  },
});

// ==========================================
// Validação de UUID
// ==========================================
export const isValidUUID = (str: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

// ==========================================
// Filtros de busca
// ==========================================
export interface SearchFilters {
  search?: string;
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const parseSearchFilters = (
  query: Record<string, unknown>,
  defaultSortBy = 'createdAt',
  defaultSortOrder: 'asc' | 'desc' = 'desc'
): SearchFilters => {
  const { page, limit } = getPaginationParams(query);
  const search = query['search'];
  const sortBy = query['sortBy'];
  const sortOrder = query['sortOrder'];
  return {
    search: typeof search === 'string' ? search.trim() : undefined,
    page,
    limit,
    sortBy: typeof sortBy === 'string' ? sortBy : defaultSortBy,
    sortOrder: sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : defaultSortOrder,
  };
};
