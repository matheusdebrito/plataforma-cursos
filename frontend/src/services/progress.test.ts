import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';
import { progressService } from './progress';

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

describe('Contrato de progresso', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it('retorna os dados de progresso e não o envelope', async () => {
    const progress = { progressPercent: 50, totalLessons: 2, completedLessons: 1 };
    vi.mocked(api.get).mockResolvedValue({ data: { success: true, data: progress } });
    await expect(progressService.getCourseProgress('course')).resolves.toEqual(progress);
  });
  it('rejeita resposta sem os dados de progresso', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { success: true } });
    await expect(progressService.updateVideoPosition('lesson', 45)).rejects.toThrow(
      'Resposta de progresso inválida'
    );
  });
});
