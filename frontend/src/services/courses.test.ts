import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';
import { coursesService } from './courses';

vi.mock('./api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('coursesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('desembrulha a resposta padronizada ao buscar um curso', async () => {
    const course = { id: 'course-1', title: 'Curso' };
    vi.mocked(api.get).mockResolvedValue({ data: { success: true, data: course } });

    await expect(coursesService.get('course-1')).resolves.toEqual(course);
  });

  it('monta multipart com false explícito ao criar um curso privado', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { success: true, data: { id: 'course-1' } } });

    await coursesService.create({ title: 'Curso privado', isPublic: false });

    const body = vi.mocked(api.post).mock.calls[0]?.[1];
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get('isPublic')).toBe('false');
  });
});
