// Schemas de validação para Courses

import { z } from 'zod';

const formBoolean = z.preprocess((value) => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}, z.boolean());

export const courseIdSchema = z.object({
  params: z.object({ id: z.string().uuid('ID do curso inválido') }),
});

export const createCourseSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Título é obrigatório').max(200),
    description: z.string().optional(),
    isPublic: formBoolean.optional(),
  }),
});

export const updateCourseSchema = z.object({
  body: z
    .object({
      title: z.string().min(1).max(200).optional(),
      description: z.string().optional(),
      isPublic: formBoolean.optional(),
      removeThumbnail: formBoolean.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Pelo menos um campo deve ser fornecido',
    }),
  params: z.object({
    id: z.string().uuid('ID inválido'),
  }),
});

export const shareCourseSchema = z.object({
  body: z.object({
    userId: z.string().uuid('ID do usuário inválido'),
    permission: z.enum(['VIEW', 'EDIT']),
  }),
  params: z.object({
    id: z.string().uuid('ID do curso inválido'),
  }),
});

export const listCoursesSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(10),
    search: z.string().optional(),
    shared: formBoolean.optional(),
    isPublic: formBoolean.optional(),
  }),
});

export const listPublicCoursesSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(12),
    search: z.string().optional(),
    sort: z.enum(['recent', 'title']).default('recent'),
  }),
});

export type CreateCourseDTO = z.infer<typeof createCourseSchema>['body'];
export type UpdateCourseDTO = z.infer<typeof updateCourseSchema>['body'];
export type ShareCourseDTO = z.infer<typeof shareCourseSchema>['body'];
