// Extensões de tipos do Express

import { Request } from 'express';
import { User } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        login: string;
      };
    }
  }
}

// Tipos para requests autenticados
export interface AuthRequest extends Request {
  user?: {
    id: string;
    login: string;
  };
}

// Tipos para requests com arquivo (Multer)
export interface MulterRequest extends Request {
  file?: Express.Multer.File;
  files?: Express.Multer.File[];
}

// Tipos de resposta padronizados
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Array<{ field: string; message: string }>;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// User sem campos sensíveis
export type SafeUser = Omit<User, 'passwordHash'> & {
  passwordHash?: never;
};

// Tipos para paginação
export interface PaginationQuery {
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

// Tipos para upload
export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}
