import { createContext, useEffect, useState, ReactNode } from 'react';
import { authService } from '../services/auth';
import { tokenStore } from '../services/tokenStore';
import type { SafeUser } from '../types/user';

interface AuthContextType {
  user: SafeUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { login: string; password: string }) => Promise<void>;
  register: (data: { login: string; password: string; name?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateProfile: (data: { name?: string; avatarUrl?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Export the type for consumers
export type { AuthContextType };
export { AuthContext };

// Sessão restaurada via refresh token (cookie httpOnly) + /auth/me.
// Promise única para evitar refresh duplicado (StrictMode) e rotação/reuse detection.
let sessionBootstrap: Promise<SafeUser | null> | null = null;

const bootstrapSession = (): Promise<SafeUser | null> => {
  if (!sessionBootstrap) {
    sessionBootstrap = authService
      .refreshToken()
      .then(({ accessToken }) => {
        tokenStore.set(accessToken);
        return authService.getMe();
      })
      .catch(() => {
        tokenStore.clear();
        return null;
      });
  }

  return sessionBootstrap;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<SafeUser | null>(null);
  // Access token vive apenas em memória (nunca localStorage).
  const [accessToken, setAccessToken] = useState<string | null>(() => tokenStore.get());
  const [isLoading, setIsLoading] = useState(true);

  // Reflete renovações de token feitas pelo interceptor da API.
  useEffect(() => tokenStore.subscribe(setAccessToken), []);

  // Inicializa - tenta restaurar a sessão pelo refresh token httpOnly
  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const userData = await bootstrapSession();
        if (active) setUser(userData);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void init();

    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials: { login: string; password: string }) => {
    const { user: userData, accessToken: token } = await authService.login(credentials);
    tokenStore.set(token);
    sessionBootstrap = Promise.resolve(userData);
    setUser(userData);
  };

  const register = async (data: { login: string; password: string; name?: string }) => {
    const { user: userData, accessToken: token } = await authService.register(data);
    tokenStore.set(token);
    sessionBootstrap = Promise.resolve(userData);
    setUser(userData);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      tokenStore.clear();
      sessionBootstrap = null;
      setUser(null);
    }
  };

  const refreshToken = async () => {
    const { accessToken: token } = await authService.refreshToken();
    tokenStore.set(token);
  };

  const updateProfile = async (data: { name?: string; avatarUrl?: string }) => {
    const updatedUser = await authService.updateProfile(data);
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshToken,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
