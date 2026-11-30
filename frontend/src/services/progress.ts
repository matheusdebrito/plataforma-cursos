import { api } from './api';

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
  lastWatchedAt: string;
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
    api.get<CourseProgress>(`/courses/${courseId}/progress`).then((r) => r.data),

  // POST /lessons/:lessonId/progress
  updateVideoPosition: (lessonId: string, watchedSeconds: number) =>
    api
      .post<LessonProgress>(`/lessons/${lessonId}/progress`, { watchedSeconds })
      .then((r) => r.data),

  // POST /lessons/:lessonId/complete
  completeLesson: (lessonId: string) =>
    api.post<CompleteLessonResponse>(`/lessons/${lessonId}/complete`).then((r) => r.data),

  // DELETE /lessons/:lessonId/complete
  uncompleteLesson: (lessonId: string) =>
    api.delete<CompleteLessonResponse>(`/lessons/${lessonId}/complete`).then((r) => r.data),
};
