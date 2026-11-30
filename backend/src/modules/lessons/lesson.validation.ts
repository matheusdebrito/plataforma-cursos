// Schemas de validação para Lessons

import { z } from 'zod';

export const lessonIdSchema = z.object({
  params: z.object({
    courseId: z.string().uuid('ID do curso inválido'),
    id: z.string().uuid('ID da aula inválido'),
  }),
});

export const createLessonSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1, 'Título é obrigatório').max(200),
    description: z.string().max(50000).optional(),
    orderIndex: z.coerce.number().int().min(0, 'Índice deve ser >= 0').max(2147483646),
  }),
  params: z.object({
    courseId: z.string().uuid('ID do curso inválido'),
  }),
});

export const updateLessonSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().max(50000).optional(),
    orderIndex: z.coerce.number().int().min(0).max(2147483647).optional(),
  }),
  params: z.object({
    courseId: z.string().uuid('ID do curso inválido'),
    id: z.string().uuid('ID da aula inválido'),
  }),
});

export const reorderLessonsSchema = z.object({
  body: z.object({
    lessons: z
      .array(
        z.object({
          id: z.string().uuid(),
          orderIndex: z.number().int().min(0).max(2147483646),
        })
      )
      .min(1, 'Pelo menos uma aula deve ser fornecida'),
  }),
  params: z.object({
    courseId: z.string().uuid('ID do curso inválido'),
  }),
});

export type CreateLessonDTO = z.infer<typeof createLessonSchema>['body'];
export type UpdateLessonDTO = z.infer<typeof updateLessonSchema>['body'];
export type ReorderLessonsDTO = z.infer<typeof reorderLessonsSchema>['body'];
