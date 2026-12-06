import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';
import { publicCoursesService } from './publicCourses';

vi.mock('./api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('publicCoursesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('desembrulha catálogo público com metadados', async () => {
    const course = { id: 'course-1', title: 'Curso público', lessonsCount: 3 };
    vi.mocked(api.get).mockResolvedValue({
      data: {
        success: true,
        data: [course],
        meta: { page: 1, limit: 12, total: 1, totalPages: 1 },
      },
    });

    const result = await publicCoursesService.list({ search: 'curso' });

    expect(result.data).toEqual([course]);
    expect(result.meta.total).toBe(1);
    expect(api.get).toHaveBeenCalledWith('/courses/public', {
      params: { search: 'curso' },
    });
  });

  it('busca o detalhe público do curso', async () => {
    const course = { id: 'course-1', title: 'Curso público', lessons: [] };
    vi.mocked(api.get).mockResolvedValue({ data: { success: true, data: course } });

    await expect(publicCoursesService.get('course-1')).resolves.toEqual(course);
  });
});
