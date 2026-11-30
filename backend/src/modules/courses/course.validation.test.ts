import { describe, expect, it } from 'vitest';
import { createCourseSchema, listCoursesSchema } from './course.validation';

describe('course validation', () => {
  it('converte booleanos enviados por multipart sem transformar "false" em true', () => {
    const parsed = createCourseSchema.parse({
      body: { title: 'Curso de TypeScript', isPublic: 'false' },
    });

    expect(parsed.body.isPublic).toBe(false);
  });

  it('converte paginação e filtros da query string', () => {
    const parsed = listCoursesSchema.parse({
      query: { page: '2', limit: '20', shared: 'true' },
    });

    expect(parsed.query).toMatchObject({ page: 2, limit: 20, shared: true });
  });
});
