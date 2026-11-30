import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';
import { authService } from './auth';

vi.mock('./api', () => ({
  api: { post: vi.fn(), put: vi.fn() },
  refreshAccessToken: vi.fn(),
}));

describe('Contrato de autenticação', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it('envia a confirmação de senha no cadastro', async () => {
    const input = { login: 'estudante', password: 'Teste123!', confirmPassword: 'Teste123!' };
    vi.mocked(api.post).mockResolvedValue({
      data: { success: true, data: { accessToken: 'token' } },
    });
    await authService.register(input);
    expect(api.post).toHaveBeenCalledWith('/auth/register', input);
  });
  it('retorna o usuário, não o envelope da API', async () => {
    const user = { id: 'user-1', login: 'estudante' };
    vi.mocked(api.put).mockResolvedValue({ data: { success: true, data: user } });
    await expect(authService.updateProfile({ name: 'Estudante' })).resolves.toEqual(user);
  });
});
