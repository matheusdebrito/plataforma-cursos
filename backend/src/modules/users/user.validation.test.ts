import { describe, expect, it } from 'vitest';
import { updateProfileSchema } from './user.validation';

describe('Validação de perfil', () => {
  it('aceita os campos de perfil permitidos', () => {
    expect(updateProfileSchema.parse({ body: { name: 'Estudante', avatarUrl: '' } }).body).toEqual({
      name: 'Estudante',
      avatarUrl: '',
    });
  });
  it.each(['passwordHash', 'id', 'login', 'ownedCourses', 'refreshTokens'])(
    'rejeita campo protegido %s mesmo quando um campo permitido é enviado',
    (field) => {
      expect(
        updateProfileSchema.safeParse({ body: { name: 'Estudante', [field]: 'alterado' } }).success
      ).toBe(false);
    }
  );
  it('rejeita URL que não usa HTTP/HTTPS', () => {
    expect(
      updateProfileSchema.safeParse({ body: { avatarUrl: 'javascript:alert(1)' } }).success
    ).toBe(false);
  });
  it('rejeita corpo vazio', () => {
    expect(updateProfileSchema.safeParse({ body: {} }).success).toBe(false);
  });
});
