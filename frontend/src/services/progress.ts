import { api } from './api';
import type { ApiResponse } from '../types/api';

function unwrap<T>(response: { data: ApiResponse<T> }): T {
  if (response.data.data === undefined || response.data.data === null)
    throw new Error('Resposta de progresso inválida');
  return response.data.data;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  watchedSeconds: number;
  completedAt: string | null;
  updatedAt: string;
}

export interface CourseProgress {
  courseId: string;
  userId: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  lastLesson: {
    id: string;
    title: string;
    orderIndex: number;
  } | null;
  lastWatchedAt: string | null;
  lessonsProgress: LessonProgress[];
}

export interface CompleteLessonResponse {
  lessonProgress: { completed: boolean };
  courseProgress: {
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
  };
}

export const progressService = {
  // GET /courses/:courseId/progress
  getCourseProgress: (courseId: string) =>
    api.get<ApiResponse<CourseProgress>>(`/courses/${courseId}/progress`).then(unwrap),

  // POST /lessons/:lessonId/progress
  updateVideoPosition: (lessonId: string, watchedSeconds: number) =>
    api
      .post<ApiResponse<LessonProgress>>(`/lessons/${lessonId}/progress`, { watchedSeconds })
      .then(unwrap),

  // POST /lessons/:lessonId/complete
  completeLesson: (lessonId: string) =>
    api.post<ApiResponse<CompleteLessonResponse>>(`/lessons/${lessonId}/complete`).then(unwrap),

  // DELETE /lessons/:lessonId/complete
  uncompleteLesson: (lessonId: string) =>
    api.delete<ApiResponse<CompleteLessonResponse>>(`/lessons/${lessonId}/complete`).then(unwrap),
};
