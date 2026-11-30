import { api } from './api';
import type { ApiResponse } from '../types/api';

export interface ShareData {
  courseId: string;
  userId: string;
  permission: 'VIEW' | 'EDIT';
  sharedAt: string;
  user: {
    id: string;
    login: string;
    name: string;
    avatarUrl?: string;
  };
}

export const sharesService = {
  // POST /courses/:id/share
  share: (courseId: string, userId: string, permission: 'VIEW' | 'EDIT') =>
    api
      .post<ApiResponse<ShareData>>(`/courses/${courseId}/share`, { userId, permission })
      .then((r) => r.data.data as ShareData),

  // DELETE /courses/:id/share/:userId
  unshare: (courseId: string, userId: string) =>
    api.delete(`/courses/${courseId}/share/${userId}`).then((r) => r.data),

  // GET /courses/:id/shares
  getShares: (courseId: string) =>
    api.get<ApiResponse<ShareData[]>>(`/courses/${courseId}/shares`).then((r) => r.data.data ?? []),

  // Search users for sharing
  searchUsers: (query: string) =>
    api
      .get<ApiResponse<ShareData['user'][]>>(`/users/search`, { params: { q: query } })
      .then((r) => r.data.data ?? []),
};
