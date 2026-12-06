import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { HomePage } from './pages/HomePage';
import { MyCoursesPage } from './pages/MyCoursesPage';
import { ProfilePage } from './pages/ProfilePage';
import { CatalogPage } from './pages/CatalogPage';
import { PublicCoursePage } from './pages/PublicCoursePage';
import { HelpPage } from './pages/HelpPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { LessonPlayerPage } from './pages/LessonPlayerPage';
import { CourseFormPage } from './pages/CourseFormPage';
import { LessonsManagerPage } from './pages/LessonsManagerPage';
import { ShareCoursePage } from './pages/ShareCoursePage';

// Rotas públicas (login/cadastro) — redireciona autenticados para a origem
const PublicRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { resolvedTheme } = useTheme();
  const location = useLocation();

  if (isLoading)
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  if (isAuthenticated) {
    const state = location.state as { from?: { pathname?: string } } | null;
    return <Navigate to={state?.from?.pathname ?? '/'} replace />;
  }

  document.documentElement.className = resolvedTheme;
  return <Outlet />;
};

// Rotas protegidas
const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { resolvedTheme } = useTheme();
  const location = useLocation();

  if (isLoading)
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;

  document.documentElement.className = resolvedTheme;
  return <Outlet />;
};

function App() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/" element={<HomePage />} />
      <Route path="/cursos" element={<CatalogPage />} />
      <Route path="/cursos/:id" element={<PublicCoursePage />} />
      <Route path="/ajuda" element={<HelpPage />} />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protegidas */}
      <Route element={<ProtectedRoute />}>
        <Route path="/courses/:id/lessons/:lessonId" element={<LessonPlayerPage />} />

        <Route element={<Layout />}>
          <Route path="/meus-cursos" element={<MyCoursesPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/courses/new" element={<CourseFormPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/courses/:id/edit" element={<CourseFormPage />} />
          <Route path="/courses/:id/lessons" element={<LessonsManagerPage />} />
          <Route path="/courses/:id/share" element={<ShareCoursePage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
