import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AppError } from '../utils/helpers';
import { validate } from './validation';

describe('validate middleware', () => {
  it('encaminha erros do Zod ao error handler sem rejeitar a promise', async () => {
    const middleware = validate(z.object({ body: z.object({ title: z.string().min(1) }) }));
    const next = vi.fn<NextFunction>();

    await middleware(
      { body: { title: '' }, query: {}, params: {} } as Request,
      {} as Response,
      next
    );

    expect(next).toHaveBeenCalledOnce();
    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(AppError);
  });
});
