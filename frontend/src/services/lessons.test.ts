import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';
import { lessonsService } from './lessons';

vi.mock('./api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('lessonsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('desembrulha a lista de aulas da API', async () => {
    const lessons = [{ id: 'lesson-1', title: 'Introdução' }];
    vi.mocked(api.get).mockResolvedValue({ data: { success: true, data: lessons } });

    await expect(lessonsService.list('course-1')).resolves.toEqual(lessons);
  });

  it('envia ordem e vídeo pelo multipart de criação', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { success: true, data: { id: 'lesson-1' } } });
    const video = new File(['video'], 'aula.mp4', { type: 'video/mp4' });

    await lessonsService.create('course-1', { title: 'Aula', orderIndex: 2, video });

    const body = vi.mocked(api.post).mock.calls[0]?.[1] as FormData;
    expect(body.get('orderIndex')).toBe('2');
    expect(body.get('video')).toBe(video);
  });
});
