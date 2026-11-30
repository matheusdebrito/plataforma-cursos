// Middleware global de tratamento de erros

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/helpers';
import { isDevelopment } from '../config/env';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (res.headersSent) {
    _next(err);
    return;
  }
  // Log do erro
  console.error(`[ERROR] ${req.method} ${req.path}`, {
    message: err.message,
    stack: isDevelopment ? err.stack : undefined,
    timestamp: new Date().toISOString(),
  });

  // AppError (nossos erros controlados)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(err.details && { details: err.details }),
    });
    return;
  }

  // Zod Validation Error
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: 'Dados inválidos',
      details: err.issues.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Prisma Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const prismaErr = err as any;
    switch (prismaErr.code) {
      case 'P2002': {
        const field = (err.meta as any)?.target?.join(', ') || 'campo';
        res.status(409).json({ success: false, error: `${field} já existe` });
        return;
      }
      case 'P2025':
        res.status(404).json({ success: false, error: 'Registro não encontrado' });
        return;
      case 'P2003':
        res.status(400).json({ success: false, error: 'Referência inválida (chave estrangeira)' });
        return;
      default:
        console.error('Prisma error:', err.code, err.message);
    }
  }

  // Prisma Validation Error
  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({
      success: false,
      error: 'Dados inválidos para o banco de dados',
      ...(isDevelopment && { details: err.message }),
    });
    return;
  }

  // Multer Errors (upload)
  if (err.name === 'MulterError') {
    const multerErr = err as any;
    switch (multerErr.code) {
      case 'LIMIT_FILE_SIZE':
        res.status(413).json({ success: false, error: 'Arquivo muito grande' });
        return;
      case 'LIMIT_FILE_COUNT':
        res.status(400).json({ success: false, error: 'Muitos arquivos' });
        return;
      case 'LIMIT_UNEXPECTED_FILE':
        res.status(400).json({ success: false, error: 'Campo de arquivo inesperado' });
        return;
      default:
        res.status(400).json({ success: false, error: 'Erro no upload do arquivo' });
        return;
    }
  }

  // Erro genérico
  const message = isDevelopment ? err.message : 'Erro interno do servidor';

  res.status(500).json({
    success: false,
    error: message,
    ...(isDevelopment && { stack: err.stack }),
  });
};

// Handler para rotas não encontradas
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: `Rota não encontrada: ${req.method} ${req.path}`,
  });
};
