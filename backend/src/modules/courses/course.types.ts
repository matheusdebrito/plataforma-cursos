// Types do módulo Courses

import { Course, CourseShare, Lesson, User } from '@prisma/client';

// DTOs de entrada
export interface CreateCourseDTO {
  title: string;
  description?: string;
  isPublic?: boolean;
}

export interface UpdateCourseDTO {
  title?: string;
  description?: string;
  isPublic?: boolean;
  removeThumbnail?: boolean;
}

export interface ShareCourseDTO {
  userId: string;
  permission: 'VIEW' | 'EDIT';
}

// DTOs de resposta
export interface CourseWithRelations extends Course {
  owner: Pick<User, 'id' | 'login' | 'name' | 'avatarUrl'>;
  lessons?: (Lesson & { progress?: any })[];
  shares?: (CourseShare & { user: Pick<User, 'id' | 'login' | 'name'> })[];
  isOwner?: boolean;
  permission?: 'VIEW' | 'EDIT' | 'OWNER';
  lessonsCount?: number;
  progress?: {
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
    lastLesson: { id: string; title: string; orderIndex: number } | null;
    lastWatchedAt: Date;
  };
}

export interface PaginatedCoursesResponse {
  data: Array<
    Course & {
      owner: Pick<User, 'id' | 'login' | 'name' | 'avatarUrl'>;
      isOwner: boolean;
      permission: 'VIEW' | 'EDIT' | 'OWNER';
      lessonsCount: number;
    }
  >;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CourseListQuery {
  page?: number;
  limit?: number;
  search?: string;
  shared?: boolean;
  isPublic?: boolean;
}

export interface PublicCourseListQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: 'recent' | 'title';
}
