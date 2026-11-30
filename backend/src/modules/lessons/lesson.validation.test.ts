import { describe, expect, it } from 'vitest';
import { createLessonSchema, reorderLessonsSchema } from './lesson.validation';

const courseId = '123e4567-e89b-42d3-a456-426614174000';
const lessonId = '123e4567-e89b-42d3-a456-426614174001';

describe('lesson validation', () => {
  it('converte o índice enviado por multipart para número', () => {
    const parsed = createLessonSchema.parse({
      body: { title: 'Introdução', orderIndex: '3' },
      params: { courseId },
    });

    expect(parsed.body.orderIndex).toBe(3);
  });

  it('aceita a carga usada para reordenar aulas', () => {
    const parsed = reorderLessonsSchema.parse({
      body: { lessons: [{ id: lessonId, orderIndex: 0 }] },
      params: { courseId },
    });

    expect(parsed.body.lessons).toHaveLength(1);
  });
});
