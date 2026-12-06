import { api } from './api';
import type { AxiosProgressEvent } from 'axios';
import type { Lesson, LessonFormData } from '../types';
import type { ApiResponse } from '../types/api';

export type UploadProgressHandler = (percent: number) => void;

const uploadConfig = (onProgress?: UploadProgressHandler) =>
  onProgress
    ? {
        onUploadProgress: (event: AxiosProgressEvent) => {
          if (event.total) {
            onProgress(Math.round((event.loaded / event.total) * 100));
          }
        },
      }
    : {};

export const lessonsService = {
  // GET /courses/:courseId/lessons
  list: (courseId: string) =>
    api.get<ApiResponse<Lesson[]>>(`/courses/${courseId}/lessons`).then((r) => r.data.data ?? []),

  // POST /courses/:courseId/lessons
  create: (courseId: string, data: LessonFormData, onProgress?: UploadProgressHandler) => {
    const formData = new FormData();
    formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    formData.append('orderIndex', String(data.orderIndex));
    if (data.video) formData.append('video', data.video);

    return api
      .post<ApiResponse<Lesson>>(`/courses/${courseId}/lessons`, formData, {
        ...uploadConfig(onProgress),
      })
      .then((r) => r.data.data as Lesson);
  },

  // GET /courses/:courseId/lessons/:id
  get: (courseId: string, lessonId: string) =>
    api.get<ApiResponse<Lesson>>(`/courses/${courseId}/lessons/${lessonId}`).then((r) => {
      if (!r.data.data) throw new Error('Resposta de aula inválida');
      return r.data.data;
    }),

  // PUT /courses/:courseId/lessons/:id
  update: (
    courseId: string,
    lessonId: string,
    data: Partial<LessonFormData>,
    onProgress?: UploadProgressHandler
  ) => {
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.description !== undefined) formData.append('description', data.description);
    if (data.orderIndex !== undefined) formData.append('orderIndex', String(data.orderIndex));
    if (data.video) formData.append('video', data.video);

    return api
      .put<ApiResponse<Lesson>>(`/courses/${courseId}/lessons/${lessonId}`, formData, {
        ...uploadConfig(onProgress),
      })
      .then((r) => r.data.data as Lesson);
  },

  // DELETE /courses/:courseId/lessons/:id
  delete: (courseId: string, lessonId: string) =>
    api.delete(`/courses/${courseId}/lessons/${lessonId}`).then((r) => r.data),

  // PUT /courses/:courseId/lessons/reorder
  reorder: (courseId: string, lessons: { id: string; orderIndex: number }[]) =>
    api.put(`/courses/${courseId}/lessons/reorder`, { lessons }).then((r) => r.data),
};
