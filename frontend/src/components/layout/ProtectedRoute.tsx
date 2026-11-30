import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { PageSpinner } from '../ui/Spinner';

export const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { resolvedTheme } = useTheme();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-primary">
        <PageSpinner message="Verificando autenticação..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redireciona para login preservando a URL original
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Aplica o tema no document
  document.documentElement.className = resolvedTheme;

  return <Outlet />;
};

export const PublicRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { resolvedTheme } = useTheme();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-primary">
        <PageSpinner message="Carregando..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  document.documentElement.className = resolvedTheme;

  return <Outlet />;
};


