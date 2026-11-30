// Types de curso (frontend)

export interface Course {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  isPublic: boolean;
  ownerId: string;
  owner: {
    id: string;
    login: string;
    name?: string;
    avatarUrl?: string;
  };
  isOwner: boolean;
  permission: 'VIEW' | 'EDIT' | 'OWNER';
  lessonsCount: number;
  lessons?: Lesson[];
  shares?: CourseShare[];
  progress?: CourseProgress;
  createdAt: string;
  updatedAt: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  videoUrl: string;
  videoStorageType: 'LOCAL' | 'S3';
  durationSeconds?: number;
  orderIndex: number;
  progress?: LessonProgress;
  createdAt: string;
  updatedAt: string;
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

export interface CourseShare {
  courseId: string;
  userId: string;
  user: {
    id: string;
    login: string;
    name?: string;
    avatarUrl?: string;
  };
  permission: 'VIEW' | 'EDIT';
  sharedAt: string;
}

export interface CourseFormData {
  title: string;
  description?: string;
  isPublic?: boolean;
  thumbnail?: File;
  removeThumbnail?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type CourseStatus = 'not-started' | 'in-progress' | 'completed';
export interface CourseListParams {
  page?: number;
  limit?: number;
  shared?: boolean;
  search?: string;
  status?: CourseStatus;
  sort?: 'updated' | 'added' | 'title';
}
export interface DashboardSummary {
  totalCourses: number;
  totalLessons: number;
  completedLessons: number;
  inProgressCourses: number;
  completedCourses: number;
  continueCourses: Array<{
    id: string;
    title: string;
    thumbnailUrl?: string | null;
    progress: Pick<
      CourseProgress,
      'completedLessons' | 'totalLessons' | 'progressPercent' | 'lastLesson' | 'lastWatchedAt'
    >;
  }>;
}
