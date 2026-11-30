import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService } from '../services/auth';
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

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    localStorage.getItem('accessToken')
  );
  const [isLoading, setIsLoading] = useState(true);

  // Inicializa - verifica se tem token e busca user
  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const userData = await authService.getMe();
          setUser(userData);
        } catch {
          localStorage.removeItem('accessToken');
          setAccessToken(null);
        }
      }
      setIsLoading(false);
    };
    init();
  }, []);

  const login = async (credentials: { login: string; password: string }) => {
    const { user: userData, accessToken: token } = await authService.login(credentials);
    localStorage.setItem('accessToken', token);
    setAccessToken(token);
    setUser(userData);
  };

  const register = async (data: { login: string; password: string; name?: string }) => {
    const { user: userData, accessToken: token } = await authService.register(data);
    localStorage.setItem('accessToken', token);
    setAccessToken(token);
    setUser(userData);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      localStorage.removeItem('accessToken');
      setAccessToken(null);
      setUser(null);
    }
  };

  const refreshToken = async () => {
    const { accessToken: token } = await authService.refreshToken();
    localStorage.setItem('accessToken', token);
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
