// Types de aula (frontend)

import type { Lesson } from './course';

export type { Lesson };

export interface LessonFormData {
  title: string;
  description?: string;
  orderIndex: number;
  video?: File;
}

export interface ReorderLessonDTO {
  id: string;
  orderIndex: number;
}

export interface ReorderLessonsDTO {
  lessons: ReorderLessonDTO[];
}
