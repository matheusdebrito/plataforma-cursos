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
  lastWatchedAt: string;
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

export interface PublicCourse {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  isPublic: boolean;
  owner: {
    id: string;
    login: string;
    name?: string;
    avatarUrl?: string;
  };
  lessonsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PublicLesson {
  id: string;
  title: string;
  description?: string;
  durationSeconds?: number;
  orderIndex: number;
}

export interface PublicCourseDetail extends PublicCourse {
  lessons: PublicLesson[];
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
