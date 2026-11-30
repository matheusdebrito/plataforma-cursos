import { api } from './api';
import type {
  Course,
  CourseFormData,
  PaginatedResponse,
  CourseListParams,
  DashboardSummary,
} from '../types/course';
import type { ApiResponse } from '../types/api';

export const coursesService = {
  // GET /courses
  list: (params?: CourseListParams) =>
    api.get<ApiResponse<Course[]>>('/courses', { params }).then(
      (r) =>
        ({
          data: r.data.data ?? [],
          meta: r.data.meta ?? { page: 1, limit: 10, total: 0, totalPages: 0 },
        }) satisfies PaginatedResponse<Course>
    ),

  summary: () =>
    api.get<ApiResponse<DashboardSummary>>('/courses/summary').then((r) => {
      if (!r.data.data) throw new Error('Resumo de cursos indisponível');
      return r.data.data;
    }),

  // GET /courses/:id
  get: (id: string) =>
    api.get<ApiResponse<Course>>(`/courses/${id}`).then((r) => {
      if (!r.data.data) throw new Error('Resposta de curso inválida');
      return r.data.data;
    }),

  // POST /courses
  create: (data: CourseFormData) => {
    const formData = new FormData();
    formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    if (data.isPublic !== undefined) formData.append('isPublic', String(data.isPublic));
    if (data.thumbnail) formData.append('thumbnail', data.thumbnail);

    return api
      .post<ApiResponse<Course>>('/courses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data as Course);
  },

  // PUT /courses/:id
  update: (id: string, data: Partial<CourseFormData>) => {
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.description !== undefined) formData.append('description', data.description);
    if (data.isPublic !== undefined) formData.append('isPublic', String(data.isPublic));
    if (data.thumbnail) formData.append('thumbnail', data.thumbnail);
    if (data.removeThumbnail !== undefined)
      formData.append('removeThumbnail', String(data.removeThumbnail));

    return api
      .put<ApiResponse<Course>>(`/courses/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data as Course);
  },

  // DELETE /courses/:id
  delete: (id: string) => api.delete(`/courses/${id}`).then((r) => r.data),

  // POST /courses/:id/share
  share: (id: string, userId: string, permission: 'VIEW' | 'EDIT') =>
    api.post(`/courses/${id}/share`, { userId, permission }).then((r) => r.data),

  // DELETE /courses/:id/share/:userId
  unshare: (id: string, userId: string) =>
    api.delete(`/courses/${id}/share/${userId}`).then((r) => r.data),

  // GET /courses/:id/shares
  getShares: (id: string) =>
    api.get<ApiResponse<Course['shares']>>(`/courses/${id}/shares`).then((r) => r.data.data ?? []),
};
