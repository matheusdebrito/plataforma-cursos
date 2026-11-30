// Middleware de autenticação JWT

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { jwtService } from '../config/jwt';
import { AppError } from '../utils/helpers';


/**
 * Middleware obrigatório - exige token válido
 * Usa em todas as rotas protegidas
 */
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers?.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('Token de acesso não fornecido', 401);
    }

    const token = authHeader.split(' ')[1] as string;
    const payload = jwtService.verifyAccessToken(token);

    // Verifica se é access token (não refresh)
    if (payload.type !== 'access') {
      throw new AppError('Tipo de token inválido', 401);
    }

    (req as any).user = { id: payload.sub, login: payload.login };
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError('Token expirado', 401));
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Token inválido', 401));
      return;
    }
    next(new AppError('Falha na autenticação', 401));
    return;
  }
};


