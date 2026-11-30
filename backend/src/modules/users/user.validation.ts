// Schemas de validação para Users

import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().max(150).optional(),
      avatarUrl: z
        .string()
        .max(500)
        .url()
        .refine((value) => /^https?:\/\//i.test(value), 'URL inválida')
        .or(z.literal(''))
        .optional(),
    })
    .strict()
    .refine((data) => data.name !== undefined || data.avatarUrl !== undefined, {
      message: 'Pelo menos um campo deve ser fornecido',
    }),
});

export type UpdateProfileDTO = z.infer<typeof updateProfileSchema>['body'];

export const searchUsersSchema = z.object({
  query: z.object({ q: z.string().trim().min(2).max(100) }),
});
