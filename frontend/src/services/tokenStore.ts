// Armazenamento do access token APENAS em memória.
// Nunca persistir em localStorage/sessionStorage: o refresh token fica no
// cookie httpOnly e é ele que mantém a sessão entre recarregamentos.

type TokenListener = (token: string | null) => void;

let accessToken: string | null = null;
const listeners = new Set<TokenListener>();

export const tokenStore = {
  get(): string | null {
    return accessToken;
  },

  set(token: string | null): void {
    accessToken = token;
    listeners.forEach((listener) => listener(token));
  },

  clear(): void {
    tokenStore.set(null);
  },

  /** Permite que a UI (AuthContext) reflita renovações feitas pelo interceptor. */
  subscribe(listener: TokenListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
