import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { coursesService } from '../services/courses';
import { lessonsService } from '../services/lessons';
import { progressService } from '../services/progress';
import { authService } from '../services/auth';
import type { CourseFormData, LessonFormData, CourseListParams } from '../types';

// Query Keys centralizadas
export const queryKeys = {
  user: ['user'] as const,
  courses: ['courses'] as const,
  course: (id: string) => ['course', id] as const,
  lessons: (courseId: string) => ['lessons', courseId] as const,
  lesson: (courseId: string, lessonId: string) => ['lesson', courseId, lessonId] as const,
  courseProgress: (courseId: string) => ['courseProgress', courseId] as const,
  lessonProgress: (lessonId: string) => ['lessonProgress', lessonId] as const,
};

// Auth
export const useUser = () =>
  useQuery({
    queryKey: queryKeys.user,
    queryFn: () => authService.getMe(),
    retry: false,
  });

// Courses
export const useCourses = (params?: CourseListParams) =>
  useQuery({
    queryKey: [...queryKeys.courses, params],
    queryFn: () => coursesService.list(params),
  });

export const useDashboardSummary = () =>
  useQuery({
    queryKey: [...queryKeys.courses, 'summary'],
    queryFn: coursesService.summary,
  });

export const useCourse = (id: string) =>
  useQuery({
    queryKey: queryKeys.course(id),
    queryFn: () => coursesService.get(id),
    enabled: !!id,
  });

export const useCreateCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CourseFormData) => coursesService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.courses }),
  });
};

export const useUpdateCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CourseFormData> }) =>
      coursesService.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.courses });
      qc.invalidateQueries({ queryKey: queryKeys.course(id) });
    },
  });
};

export const useDeleteCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => coursesService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.courses }),
  });
};

export const useShareCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      userId,
      permission,
    }: {
      id: string;
      userId: string;
      permission: 'VIEW' | 'EDIT';
    }) => coursesService.share(id, userId, permission),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.course(id) });
      qc.invalidateQueries({ queryKey: ['courseShares', id] });
    },
  });
};

export const useUnshareCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) =>
      coursesService.unshare(id, userId),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.course(id) });
      qc.invalidateQueries({ queryKey: ['courseShares', id] });
    },
  });
};

export const useCourseShares = (id: string) =>
  useQuery({
    queryKey: ['courseShares', id],
    queryFn: () => coursesService.getShares(id),
    enabled: !!id,
  });

// Lessons
export const useLessons = (courseId: string) =>
  useQuery({
    queryKey: queryKeys.lessons(courseId),
    queryFn: () => lessonsService.list(courseId),
    enabled: !!courseId,
  });

export const useLesson = (courseId: string, lessonId: string) =>
  useQuery({
    queryKey: queryKeys.lesson(courseId, lessonId),
    queryFn: () => lessonsService.get(courseId, lessonId),
    enabled: !!courseId && !!lessonId,
  });

export const useCreateLesson = (courseId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: LessonFormData) => lessonsService.create(courseId, data),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.lessons(courseId) }),
        qc.invalidateQueries({ queryKey: queryKeys.course(courseId) }),
        qc.invalidateQueries({ queryKey: queryKeys.courses }),
        qc.invalidateQueries({ queryKey: queryKeys.courseProgress(courseId) }),
      ]);
    },
  });
};

export const useUpdateLesson = (courseId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lessonId, data }: { lessonId: string; data: Partial<LessonFormData> }) =>
      lessonsService.update(courseId, lessonId, data),
    onSuccess: (_, { lessonId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.lessons(courseId) });
      qc.invalidateQueries({ queryKey: queryKeys.lesson(courseId, lessonId) });
      qc.invalidateQueries({ queryKey: queryKeys.course(courseId) });
      qc.invalidateQueries({ queryKey: queryKeys.courses });
      qc.invalidateQueries({ queryKey: queryKeys.courseProgress(courseId) });
    },
  });
};

export const useDeleteLesson = (courseId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lessonId: string) => lessonsService.delete(courseId, lessonId),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.lessons(courseId) }),
        qc.invalidateQueries({ queryKey: queryKeys.course(courseId) }),
        qc.invalidateQueries({ queryKey: queryKeys.courses }),
        qc.invalidateQueries({ queryKey: queryKeys.courseProgress(courseId) }),
      ]);
    },
  });
};

export const useReorderLessons = (courseId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lessons: { id: string; orderIndex: number }[]) =>
      lessonsService.reorder(courseId, lessons),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.lessons(courseId) }),
        qc.invalidateQueries({ queryKey: queryKeys.course(courseId) }),
        qc.invalidateQueries({ queryKey: queryKeys.courses }),
        qc.invalidateQueries({ queryKey: queryKeys.courseProgress(courseId) }),
      ]);
    },
  });
};

// Progress Tracking
export const useCourseProgress = (courseId: string) =>
  useQuery({
    queryKey: queryKeys.courseProgress(courseId),
    queryFn: () => progressService.getCourseProgress(courseId),
    enabled: !!courseId,
    staleTime: 30000, // 30s cache
  });

export const useUpdateVideoPosition = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lessonId, watchedSeconds }: { lessonId: string; watchedSeconds: number }) =>
      progressService.updateVideoPosition(lessonId, watchedSeconds),
    onSuccess: () => {
      // Marcar como stale sem recarregar o vídeo a cada atualização de posição.
      for (const key of ['courseProgress', 'courses', 'course', 'lesson']) {
        void qc.invalidateQueries({ queryKey: [key], refetchType: 'none' });
      }
    },
  });
};

export const useCompleteLesson = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lessonId: string) => progressService.completeLesson(lessonId),
    onSuccess: async (_, lessonId) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['courseProgress'] }),
        qc.invalidateQueries({ queryKey: queryKeys.lessonProgress(lessonId) }),
        qc.invalidateQueries({ queryKey: ['courses'] }),
        qc.invalidateQueries({ queryKey: ['course'] }),
        qc.invalidateQueries({ queryKey: ['lesson'] }),
      ]);
    },
  });
};

export const useUncompleteLesson = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lessonId: string) => progressService.uncompleteLesson(lessonId),
    onSuccess: async (_, lessonId) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['courseProgress'] }),
        qc.invalidateQueries({ queryKey: queryKeys.lessonProgress(lessonId) }),
        qc.invalidateQueries({ queryKey: ['courses'] }),
        qc.invalidateQueries({ queryKey: ['course'] }),
        qc.invalidateQueries({ queryKey: ['lesson'] }),
      ]);
    },
  });
};

// Shares
export const useSearchUsers = (query: string) =>
  useQuery({
    queryKey: ['searchUsers', query],
    queryFn: () => import('../services/shares').then((m) => m.sharesService.searchUsers(query)),
    enabled: query.length >= 2,
    staleTime: 60000,
  });
