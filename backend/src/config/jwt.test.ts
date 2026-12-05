import { beforeAll, describe, expect, it } from 'vitest';

// env.ts valida as variáveis no import: definimos antes do import dinâmico
process.env['NODE_ENV'] = 'test';
process.env['JWT_SECRET'] = 'test-access-secret-with-32-characters!!';
process.env['JWT_REFRESH_SECRET'] = 'test-refresh-secret-with-32-characters';
process.env['DATABASE_URL'] = 'postgresql://app:app@localhost:5432/test';

type JwtModule = typeof import('./jwt');
let jwtService: JwtModule['jwtService'];

beforeAll(async () => {
  ({ jwtService } = await import('./jwt'));
});

describe('jwtService', () => {
  it('gera access token verificável com o payload esperado', () => {
    const token = jwtService.generateAccessToken('user-1', 'demo');
    const payload = jwtService.verifyAccessToken(token);

    expect(payload.sub).toBe('user-1');
    expect(payload.login).toBe('demo');
    expect(payload.type).toBe('access');
  });

  it('rejeita token adulterado', () => {
    const token = jwtService.generateAccessToken('user-1', 'demo');
    const tampered = `${token.slice(0, -2)}xx`;

    expect(() => jwtService.verifyAccessToken(tampered)).toThrow();
  });

  it('gera refresh tokens opacos e faz hash determinístico', () => {
    const first = jwtService.generateRefreshToken();
    const second = jwtService.generateRefreshToken();

    expect(first).not.toBe(second);
    expect(first).toHaveLength(128);
    expect(jwtService.hashRefreshToken(first)).toBe(jwtService.hashRefreshToken(first));
    expect(jwtService.hashRefreshToken(first)).not.toBe(jwtService.hashRefreshToken(second));
  });
});
