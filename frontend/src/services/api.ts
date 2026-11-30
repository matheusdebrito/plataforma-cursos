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
export const SESSION_KEY = 'cursos:session-id';
let sessionVersion = 0;
let refreshInFlight: Promise<string> | undefined;

function writeToken(token: string | null) {
  if (token) localStorage.setItem('accessToken', token);
  else localStorage.removeItem('accessToken');
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function sessionBoundary() {
  return { version: sessionVersion, marker: localStorage.getItem(SESSION_KEY) };
}
export function sameSession(boundary: ReturnType<typeof sessionBoundary>) {
  return (
    boundary.version === sessionVersion && boundary.marker === localStorage.getItem(SESSION_KEY)
  );
}

// Login, cadastro e logout são fronteiras de sessão.
export function replaceSession(token: string | null) {
  sessionVersion += 1;
  refreshInFlight = undefined;
  localStorage.setItem(
    SESSION_KEY,
    globalThis.crypto?.randomUUID?.() ?? String(Date.now()) + Math.random()
  );
  writeToken(token);
}

export function refreshAccessToken(): Promise<string> {
  if (refreshInFlight) return refreshInFlight;
  const boundary = sessionBoundary();
  const previousToken = localStorage.getItem('accessToken');
  const renew = async () => {
    if (!sameSession(boundary)) throw new Error('Sessão alterada durante a renovação');
    const current = localStorage.getItem('accessToken');
    // Uma aba pode ter renovado o token enquanto aguardávamos o lock.
    if (current && current !== previousToken) return current;
    const { data } = await refreshClient.post<{ success: boolean; data: { accessToken: string } }>(
      '/auth/refresh'
    );
    if (!sameSession(boundary) || localStorage.getItem('accessToken') !== previousToken) {
      throw new Error('Sessão alterada durante a renovação');
    }
    const token = data.data?.accessToken;
    if (!data.success || !token) throw new Error('Resposta de renovação inválida');
    writeToken(token);
    return token;
  };
  const pending = Promise.resolve(
    typeof navigator !== 'undefined' && navigator.locks
      ? navigator.locks.request('cursos:refresh', renew)
      : renew()
  );
  const promise = pending
    .catch((error: unknown) => {
      if (sameSession(boundary) && localStorage.getItem('accessToken') === previousToken) {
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
  _boundary?: ReturnType<typeof sessionBoundary>;
  _sentToken?: string | null;
};

const noRefresh = new Set(['/auth/login', '/auth/register', '/auth/refresh', '/auth/password']);
api.interceptors.request.use(
  (config: SessionRequest) => {
    if (config._boundary && !sameSession(config._boundary)) throw new Error('Sessão alterada');
    config._boundary = sessionBoundary();
    const token = localStorage.getItem('accessToken');
    config._sentToken = token;
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
    else config.headers.delete('Authorization');
    return config;
  },
  (error: unknown) => {
    throw error;
  },
  { synchronous: true }
);

api.interceptors.response.use(
  (response) => {
    const request = response.config as SessionRequest;
    if (!request._boundary || !sameSession(request._boundary)) throw new Error('Sessão alterada');
    return response;
  },
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const request = error.config as SessionRequest | undefined;
    if (
      !request ||
      !request._boundary ||
      !sameSession(request._boundary) ||
      error.response?.status !== 401 ||
      request._retry ||
      noRefresh.has(request.url ?? '') ||
      !request._sentToken
    )
      throw error;

    request._retry = true;
    const boundary = request._boundary;
    const current = localStorage.getItem('accessToken');
    if (!current) throw error;
    // Outra requisição pode ter concluído a renovação enquanto esta estava em voo.
    if (current === request._sentToken) await refreshAccessToken();
    if (!sameSession(boundary)) throw new Error('Sessão alterada');
    return api(request);
  }
);
