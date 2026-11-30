// Schemas de validação para Shares

import { z } from 'zod';

export const shareCourseSchema = z.object({
  body: z.object({
    userId: z.string().uuid('ID do usuário inválido'),
    permission: z.enum(['VIEW', 'EDIT']),
  }),
  params: z.object({
    id: z.string().uuid('ID do curso inválido'),
  }),
});

export const unshareCourseSchema = z.object({
  params: z.object({
    id: z.string().uuid('ID do curso inválido'),
    userId: z.string().uuid('ID do usuário inválido'),
  }),
});
