import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService } from '../services/auth';
import { replaceSession, SESSION_EVENT, SESSION_KEY } from '../services/api';
import { useQueryClient } from '@tanstack/react-query';
import type { SafeUser } from '../types/user';

interface AuthContextType {
  user: SafeUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { login: string; password: string }) => Promise<void>;
  register: (data: {
    login: string;
    password: string;
    confirmPassword: string;
    name?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateProfile: (data: { name?: string; avatarUrl?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Export the type for consumers
export type { AuthContextType };
export { AuthContext };

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<SafeUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    localStorage.getItem('accessToken')
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const onSession = () => {
      const token = localStorage.getItem('accessToken');
      setAccessToken(token);
      if (!token) {
        void queryClient.cancelQueries();
        queryClient.clear();
        setUser(null);
      }
    };
    window.addEventListener(SESSION_EVENT, onSession);
    const onStorage = (event: StorageEvent) => {
      if (event.key === SESSION_KEY && event.oldValue !== event.newValue) {
        // Login/logout em outra aba, não uma simples renovação de access token.
        window.location.reload();
      } else if (event.key === 'accessToken') {
        onSession();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SESSION_EVENT, onSession);
      window.removeEventListener('storage', onStorage);
    };
  }, [queryClient]);

  // Inicializa - verifica se tem token e busca user
  useEffect(() => {
    let active = true;
    const init = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const userData = await authService.getMe();
          if (active) setUser(userData);
        } catch {
          if (active) replaceSession(null);
        }
      }
      if (active) setIsLoading(false);
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials: { login: string; password: string }) => {
    const { user: userData, accessToken: token } = await authService.login(credentials);
    await queryClient.cancelQueries();
    queryClient.clear();
    replaceSession(token);
    setAccessToken(token);
    setUser(userData);
  };

  const register = async (data: {
    login: string;
    password: string;
    confirmPassword: string;
    name?: string;
  }) => {
    const { user: userData, accessToken: token } = await authService.register(data);
    await queryClient.cancelQueries();
    queryClient.clear();
    replaceSession(token);
    setAccessToken(token);
    setUser(userData);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      replaceSession(null);
      await queryClient.cancelQueries();
      queryClient.clear();
      setAccessToken(null);
      setUser(null);
    }
  };

  const refreshToken = async () => {
    const { accessToken: token } = await authService.refreshToken();
    setAccessToken(token);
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

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return context;
};
