import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { LessonPlayerPage } from './pages/LessonPlayerPage';
import { CourseFormPage } from './pages/CourseFormPage';
import { LessonsManagerPage } from './pages/LessonsManagerPage';
import { ShareCoursePage } from './pages/ShareCoursePage';

// Rotas públicas
const PublicRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { resolvedTheme } = useTheme();

  if (isLoading)
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  if (isAuthenticated) return <Navigate to="/" replace />;

  document.documentElement.className = resolvedTheme;
  return <Outlet />;
};

// Rotas protegidas
const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { resolvedTheme } = useTheme();

  if (isLoading)
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  document.documentElement.className = resolvedTheme;
  return <Outlet />;
};

// Componente Outlet helper
import { Outlet } from 'react-router-dom';

function App() {
  return (
    <Routes>
      {/* Rotas públicas */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Rotas protegidas com Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/courses/new" element={<CourseFormPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/courses/:id/edit" element={<CourseFormPage />} />
          <Route path="/courses/:id/lessons" element={<LessonsManagerPage />} />
          <Route path="/courses/:id/lessons/:lessonId" element={<LessonPlayerPage />} />
          <Route path="/courses/:id/share" element={<ShareCoursePage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
