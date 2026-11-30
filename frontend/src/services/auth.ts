import { api } from './api';
import type { SafeUser } from '../types/user';

interface AuthResponse {
  user: SafeUser;
  accessToken: string;
}

export const authService = {
  // POST /auth/login
  login: async (credentials: { login: string; password: string }) => {
    const { data } = await api.post<{ success: boolean; data: AuthResponse }>(
      '/auth/login',
      credentials
    );
    return data.data;
  },

  // POST /auth/register
  register: async (data: { login: string; password: string; name?: string }) => {
    const { data: response } = await api.post<{ success: boolean; data: AuthResponse }>(
      '/auth/register',
      data
    );
    return response.data;
  },

  // GET /auth/refresh
  refreshToken: async () => {
    const { data } = await api.get<{ success: boolean; data: { accessToken: string } }>(
      '/auth/refresh'
    );
    return data.data;
  },

  // GET /auth/me
  getMe: async () => {
    const { data } = await api.get<{ success: boolean; data: SafeUser }>('/auth/me');
    return data.data;
  },

  // POST /auth/logout
  logout: async () => {
    await api.post('/auth/logout');
  },

  // PUT /auth/password
  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    await api.put('/auth/password', data);
  },

  // PUT /auth/profile
  updateProfile: async (data: { name?: string; avatarUrl?: string }) => {
    const { data: user } = await api.put<SafeUser>('/auth/profile', data);
    return user;
  },
};
