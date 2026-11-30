// Schemas de validação Zod para Auth

import { z } from 'zod';
import { validatePasswordStrength } from '../../utils/helpers';

// Schema de login
export const loginSchema = z.object({
  body: z.object({
    login: z.string().min(1, 'Login é obrigatório').max(100),
    password: z.string().min(1, 'Senha é obrigatória').max(128),
  }),
});

// Schema de registro
export const registerSchema = z.object({
  body: z
    .object({
      login: z
        .string()
        .min(3, 'Login deve ter no mínimo 3 caracteres')
        .max(100, 'Login deve ter no máximo 100 caracteres')
        .regex(
          /^[a-zA-Z0-9_.-]+$/,
          'Login pode conter apenas letras, números, ponto, underscore e hífen'
        ),
      password: z
        .string()
        .min(8, 'Senha deve ter no mínimo 8 caracteres')
        .max(128)
        .superRefine((val, ctx) => {
          const result = validatePasswordStrength(val);
          if (!result.valid) {
            ctx.addIssue({ code: 'custom', message: result.message ?? 'Senha inválida' });
          }
        }),
      name: z.string().max(150, 'Nome deve ter no máximo 150 caracteres').optional(),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Senhas não coincidem',
      path: ['confirmPassword'],
    }),
});

// Schema de refresh token
export const refreshSchema = z.object({
  // Refresh token vem no cookie, não no body
});

// Schema de alteração de senha
export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1, 'Senha atual é obrigatória').max(128),
      newPassword: z
        .string()
        .min(8, 'Nova senha deve ter no mínimo 8 caracteres')
        .max(128)
        .superRefine((val, ctx) => {
          const result = validatePasswordStrength(val);
          if (!result.valid) {
            ctx.addIssue({ code: 'custom', message: result.message ?? 'Senha inválida' });
          }
        }),
      confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: 'Nova senha e confirmação não coincidem',
      path: ['confirmPassword'],
    }),
});

// Tipos inferidos
export type LoginDTO = z.infer<typeof loginSchema>['body'];
export type RegisterDTO = z.infer<typeof registerSchema>['body'];
export type ChangePasswordDTO = z.infer<typeof changePasswordSchema>['body'];
