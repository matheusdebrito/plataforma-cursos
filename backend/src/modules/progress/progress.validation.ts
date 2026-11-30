// Schemas de validação para Progress

import { z } from 'zod';

export const updateProgressSchema = z.object({
  body: z.object({
    watchedSeconds: z.number().int().min(0, 'Tempo assistido deve ser >= 0').max(2147483647),
  }),
  params: z.object({
    lessonId: z.string().uuid('ID da aula inválido'),
  }),
});

export const completeLessonSchema = z.object({
  params: z.object({
    lessonId: z.string().uuid('ID da aula inválido'),
  }),
});

export type UpdateProgressDTO = z.infer<typeof updateProgressSchema>['body'];
