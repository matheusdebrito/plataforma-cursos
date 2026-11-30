// Types do módulo Lessons

import { Lesson } from '@prisma/client';

export interface CreateLessonDTO {
  title: string;
  description?: string;
  orderIndex: number;
}

export interface UpdateLessonDTO {
  title?: string;
  description?: string;
  orderIndex?: number;
}

export interface ReorderLessonDTO {
  id: string;
  orderIndex: number;
}

export interface ReorderLessonsDTO {
  lessons: ReorderLessonDTO[];
}

export interface LessonWithProgress extends Lesson {
  progress?: {
    completed: boolean;
    watchedSeconds: number;
    completedAt: Date | null;
  };
}
