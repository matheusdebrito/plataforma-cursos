import axios, { type InternalAxiosRequestConfig } from 'axios';

const options = {
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
};

export const api = axios.create(options);
// Não instalar o interceptor de 401 neste cliente.
const refreshClient = axios.create({ ...options, timeout: 15000 });
export const SESSION_EVENT = 'cursos:session';
let sessionVersion = 0;
let refreshInFlight: Promise<string> | undefined;

function writeToken(token: string | null) {
  if (token) localStorage.setItem('accessToken', token);
  else localStorage.removeItem('accessToken');
  window.dispatchEvent(new Event(SESSION_EVENT));
}

// Login, cadastro e logout são fronteiras de sessão.
export function replaceSession(token: string | null) {
  sessionVersion += 1;
  refreshInFlight = undefined;
  writeToken(token);
}

export function refreshAccessToken(): Promise<string> {
  if (refreshInFlight) return refreshInFlight;
  const version = sessionVersion;
  const previousToken = localStorage.getItem('accessToken');
  const promise = refreshClient
    .post<{ success: boolean; data: { accessToken: string } }>('/auth/refresh')
    .then(({ data }) => {
      if (version !== sessionVersion || localStorage.getItem('accessToken') !== previousToken) {
        throw new Error('Sessão alterada durante a renovação');
      }
      const token = data.data?.accessToken;
      if (!data.success || !token) throw new Error('Resposta de renovação inválida');
      writeToken(token);
      return token;
    })
    .catch((error: unknown) => {
      if (version === sessionVersion && localStorage.getItem('accessToken') === previousToken) {
        // Não apagar sessão por falha de rede/servidor transitória.
        if (axios.isAxiosError(error) && error.response?.status === 401) replaceSession(null);
      }
      throw error;
    })
    .finally(() => {
      if (refreshInFlight === promise) refreshInFlight = undefined;
    });
  refreshInFlight = promise;
  return promise;
}

type SessionRequest = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _sessionVersion?: number;
  _sentToken?: string | null;
};

const noRefresh = new Set(['/auth/login', '/auth/register', '/auth/refresh', '/auth/password']);
api.interceptors.request.use((config: SessionRequest) => {
  config._sessionVersion = sessionVersion;
  const token = localStorage.getItem('accessToken');
  config._sentToken = token;
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  else config.headers.delete('Authorization');
  return config;
});

api.interceptors.response.use(
  (response) => {
    const request = response.config as SessionRequest;
    if (request._sessionVersion !== sessionVersion) throw new Error('Sessão alterada');
    return response;
  },
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const request = error.config as SessionRequest | undefined;
    if (!request || request._sessionVersion !== sessionVersion ||
        error.response?.status !== 401 || request._retry ||
        noRefresh.has(request.url ?? '') || !request._sentToken) throw error;

    request._retry = true;
    const version = sessionVersion;
    const current = localStorage.getItem('accessToken');
    if (!current) throw error;
    // Outra requisição pode ter concluído a renovação enquanto esta estava em voo.
    if (current === request._sentToken) await refreshAccessToken();
    if (version !== sessionVersion) throw new Error('Sessão alterada');
    return api(request);
  }
);
