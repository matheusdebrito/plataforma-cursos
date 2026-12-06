import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import { tokenStore } from './tokenStore';

// Instância axios com interceptors
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // Importante para cookies httpOnly (refresh token)
});
// Não definir Content-Type global: o Axios converte FormData em JSON se o
// content-type padrão for application/json, descartando arquivos no upload.

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

// Endpoints de auth não devem disparar o fluxo de refresh (evita loop/401 em cascata)
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];
const isAuthEndpoint = (url?: string): boolean =>
  !!url && AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));

const redirectToLogin = () => {
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

// Request interceptor - injeta access token (somente da memória)
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor - handle 401 + refresh
let isRefreshing = false;
type PendingRequest = {
  resolve: (token: string | null) => void;
  reject: (reason?: unknown) => void;
};
let failedQueue: PendingRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => (error ? prom.reject(error) : prom.resolve(token)));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.get('/auth/refresh');
        const accessToken: string = data.data.accessToken;
        tokenStore.set(accessToken);
        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        tokenStore.clear();
        redirectToLogin();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
