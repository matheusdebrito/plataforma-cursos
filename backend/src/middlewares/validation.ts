// Middleware de validação com Zod

import { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodObject } from 'zod';
import { AppError } from '../utils/helpers';

/**
 * Middleware genérico de validação
 * Valida body, query e params
 */
export const validate =
  (schema: ZodObject) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      if (parsed['body'] !== undefined) req.body = parsed['body'];
      if (parsed['query'] !== undefined) req.query = parsed['query'] as Request['query'];
      if (parsed['params'] !== undefined) req.params = parsed['params'] as Request['params'];
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(
          new AppError(
            'Validação falhou',
            400,
            error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
          )
        );
        return;
      }
      next(error);
    }
  };

/**
 * Valida apenas body
 */
export const validateBody =
  (schema: ZodObject) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(
          new AppError(
            'Validação falhou',
            400,
            error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
          )
        );
        return;
      }
      next(error);
    }
  };

/**
 * Valida apenas query params
 */
export const validateQuery =
  (schema: ZodObject) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.query = (await schema.parseAsync(req.query)) as Request['query'];
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(
          new AppError(
            'Validação falhou',
            400,
            error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
          )
        );
        return;
      }
      next(error);
    }
  };

/**
 * Valida apenas route params
 */
export const validateParams =
  (schema: ZodObject) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.params = (await schema.parseAsync(req.params)) as Request['params'];
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(
          new AppError(
            'Validação falhou',
            400,
            error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
          )
        );
        return;
      }
      next(error);
    }
  };
