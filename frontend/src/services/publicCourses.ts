import { api } from './api';
import type { ApiResponse } from '../types/api';
import type { PublicCourse, PublicCourseDetail } from '../types/course';

interface PublicCourseListParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: 'recent' | 'title';
}

interface PublicCourseListResponse {
  data: PublicCourse[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const publicCoursesService = {
  list: (params?: PublicCourseListParams) =>
    api
      .get<ApiResponse<PublicCourse[]> & { meta?: PublicCourseListResponse['meta'] }>(
        '/courses/public',
        { params }
      )
      .then((r): PublicCourseListResponse => ({
        data: r.data.data ?? [],
        meta: r.data.meta ?? { page: 1, limit: 12, total: 0, totalPages: 1 },
      })),

  get: (id: string) =>
    api.get<ApiResponse<PublicCourseDetail>>(`/courses/public/${id}`).then((r) => {
      if (!r.data.data) throw new Error('Curso público inválido');
      return r.data.data;
    }),
};
