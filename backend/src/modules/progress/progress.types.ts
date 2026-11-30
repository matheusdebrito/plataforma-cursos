// Types do módulo Progress

export interface UpdateProgressDTO {
  watchedSeconds: number;
}

export interface LessonProgressResponse {
  lessonId: string;
  userId: string;
  completed: boolean;
  watchedSeconds: number;
  completedAt: Date | null;
  updatedAt: Date;
}

export interface CourseProgressResponse {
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
  lastWatchedAt: Date | null;
  lessonsProgress: LessonProgressResponse[];
}

export interface CompleteLessonResponse {
  lessonProgress: {
    completed: boolean;
  };
  courseProgress: {
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
  };
}
