# Guia de Desenvolvimento - Frontend

## 🚀 Setup Inicial

```bash
cd frontend
cp .env.example .env
# Configure VITE_API_URL=http://localhost:3001/api/v1

# Instalar dependências
npm install

# Dev server
npm run dev
```

---

## 📦 Package.json Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext .ts,.tsx",
    "lint:fix": "eslint src --ext .ts,.tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,css,md}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,css,md}\"",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "storybook": "storybook dev -p 6006",
    "build:storybook": "storybook build",
    "docker:build": "docker build -t plataforma-cursos-frontend .",
    "docker:build:prod": "docker build -f Dockerfile.prod -t plataforma-cursos-frontend:prod ."
  }
}
```

---

## ⚙️ Configuração de Ambiente (.env)

```env
# API
VITE_API_URL=http://localhost:3001/api/v1

# App
VITE_APP_NAME=Plataforma de Cursos
VITE_APP_VERSION=1.0.0

# Features flags
VITE_ENABLE_DARK_MODE=true
VITE_ENABLE_SHARE_COURSES=true
```

---

## 🏗️ Estrutura de Componentes

### Componentes UI (Atômicos)
```
components/ui/
├── Button.tsx           # Variants: primary, secondary, outline, ghost, danger
├── Input.tsx            # Label, error, helperText, icon
├── Card.tsx             # Header, Content, Footer
├── Modal.tsx            # Portal, focus trap, ESC para fechar
├── Dropdown.tsx         # Menu, trigger, items
├── Avatar.tsx           # Imagem, fallback inicial, sizes
├── Spinner.tsx          # Sizes, colors
├── Toast.tsx            # Success, error, warning, info
├── Badge.tsx            # Variants, dot indicator
├── Tabs.tsx             # Controlled/uncontrolled
├── Tooltip.tsx          # Positions, delay
└── index.ts             # Export all
```

### Componentes Layout
```
components/layout/
├── Header.tsx           # Logo, navegação, user menu, theme toggle
├── Sidebar.tsx          # Menu lateral (desktop), drawer (mobile)
├── Footer.tsx           # Links, copyright
├── ThemeToggle.tsx      # Botão sol/lua, persistência
├── ProtectedRoute.tsx   # Wrapper para rotas autenticadas
└── PublicRoute.tsx      # Wrapper para rotas públicas (login/register)
```

### Componentes Forms
```
components/forms/
├── LoginForm.tsx        # Email/login, senha, lembrar-me, link registro
├── RegisterForm.tsx     # Nome, login, senha, confirmar senha
├── CourseForm.tsx       # Título, descrição, thumbnail, público
├── LessonForm.tsx       # Título, descrição, upload vídeo, ordem
└── ShareCourseForm.tsx  # Buscar usuário, permissão view/edit
```

### Componentes Progress (Novos)
```
components/progress/
├── VideoPlayer.tsx          # Player com auto-save de posição (debounced)
├── LessonProgressBar.tsx    # Barra de progresso da aula (circular/linear)
├── CourseProgressRing.tsx   # Anel de progresso do curso no dashboard
├── LessonListItem.tsx       # Item da aula com checkbox + progresso
├── ContinueWatching.tsx     # Card "Continue assistindo" no dashboard
└── ProgressSync.tsx         # Componente para sincronizar posição (throttle)
```

---

## 🎣 Custom Hooks

### useAuth.ts
```typescript
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return context;
};

// Uso:
// const { user, login, logout, isLoading } = useAuth();
```

### useTheme.ts
```typescript
import { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  return context;
};

// Uso:
// const { theme, toggleTheme, resolvedTheme } = useTheme();
// <html className={resolvedTheme}> // ou data-theme
```

### useApi.ts (TanStack Query / React Query)
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

// Query Keys centralizadas
export const queryKeys = {
  user: ['user'] as const,
  courses: ['courses'] as const,
  course: (id: string) => ['course', id] as const,
  lessons: (courseId: string) => ['lessons', courseId] as const,
  lesson: (courseId: string, lessonId: string) => ['lesson', courseId, lessonId] as const,
};

// Auth
export const useUser = () => useQuery({
  queryKey: queryKeys.user,
  queryFn: () => api.get('/auth/me').then(r => r.data),
  retry: false,
});

// Courses
export const useCourses = () => useQuery({
  queryKey: queryKeys.courses,
  queryFn: () => coursesService.list(),
});

export const useCourse = (id: string) => useQuery({
  queryKey: queryKeys.course(id),
  queryFn: () => coursesService.get(id),
  enabled: !!id,
});

export const useCreateCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: coursesService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.courses }),
  });
};

export const useUpdateCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CourseFormData }) => coursesService.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.courses });
      qc.invalidateQueries({ queryKey: queryKeys.course(id) });
    },
  });
};

export const useDeleteCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: coursesService.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.courses }),
  });
};

// Lessons
export const useLessons = (courseId: string) => useQuery({
  queryKey: queryKeys.lessons(courseId),
  queryFn: () => lessonsService.list(courseId),
  enabled: !!courseId,
});

export const useCreateLesson = (courseId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: LessonFormData) => lessonsService.create(courseId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.lessons(courseId) }),
  });
};

export const useReorderLessons = (courseId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lessons: { id: string; orderIndex: number }[]) => lessonsService.reorder(courseId, lessons),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.lessons(courseId) }),
  });
};

// Progress Tracking
export const queryKeysProgress = {
  courseProgress: (courseId: string) => ['courseProgress', courseId] as const,
  lessonProgress: (lessonId: string) => ['lessonProgress', lessonId] as const,
};

export const useCourseProgress = (courseId: string) => useQuery({
  queryKey: queryKeysProgress.courseProgress(courseId),
  queryFn: () => progressService.getCourseProgress(courseId),
  enabled: !!courseId,
  staleTime: 30000, // 30s cache
});

export const useUpdateVideoPosition = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lessonId, watchedSeconds }: { lessonId: string; watchedSeconds: number }) => 
      progressService.updateVideoPosition(lessonId, watchedSeconds),
    onSuccess: (_, { lessonId }) => {
      // Invalidar progresso do curso relacionado
      qc.invalidateQueries({ queryKey: ['courseProgress'] });
    },
  });
};

export const useCompleteLesson = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lessonId: string) => progressService.completeLesson(lessonId),
    onSuccess: (_, lessonId) => {
      qc.invalidateQueries({ queryKey: ['courseProgress'] });
      qc.invalidateQueries({ queryKey: ['lessonProgress', lessonId] });
    },
  });
};

export const useUncompleteLesson = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lessonId: string) => progressService.uncompleteLesson(lessonId),
    onSuccess: (_, lessonId) => {
      qc.invalidateQueries({ queryKey: ['courseProgress'] });
      qc.invalidateQueries({ queryKey: ['lessonProgress', lessonId] });
    },
  });
};
```

---

## 🌐 Services (API Layer)

```typescript
// services/api.ts
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Importante para cookies httpOnly (refresh token)
});

// Request interceptor - injeta access token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor - handle 401 + refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: Function; reject: Function }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => error ? prom.reject(error) : prom.resolve(token));
  failedQueue = [];
};

api.interceptors.response.use(
  res => res,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post('/auth/refresh');
        const { accessToken } = data;
        localStorage.setItem('accessToken', accessToken);
        api.defaults.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Redireciona para login
        if (window.location.pathname !== '/login') {
          localStorage.removeItem('accessToken');
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
```

```typescript
// services/courses.ts
import { api } from './api';
import type { Course, CourseFormData, PaginatedResponse } from '../types/course';

export const coursesService = {
  list: (params?: { page?: number; limit?: number; shared?: boolean }) =>
    api.get<PaginatedResponse<Course>>('/courses', { params }).then(r => r.data),

  get: (id: string) =>
    api.get<Course>(`/courses/${id}`).then(r => r.data),

  create: (data: CourseFormData) =>
    api.post<Course>('/courses', data).then(r => r.data),

  update: (id: string, data: Partial<CourseFormData>) =>
    api.put<Course>(`/courses/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/courses/${id}`).then(r => r.data),

  share: (id: string, userId: string, permission: 'VIEW' | 'EDIT') =>
    api.post(`/courses/${id}/share`, { userId, permission }).then(r => r.data),

  unshare: (id: string, userId: string) =>
    api.delete(`/courses/${id}/share/${userId}`).then(r => r.data),

  getShares: (id: string) =>
    api.get(`/courses/${id}/shares`).then(r => r.data),
};
```

```typescript
// services/progress.ts
import { api } from './api';

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  watchedSeconds: number;
  completedAt: string | null;
  updatedAt: string;
}

export interface CourseProgress {
  courseId: string;
  userId: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  lastLesson: {
    id: string;
    title: string;
    orderIndex: number;
  } | null;
  lastWatchedAt: string;
  lessonsProgress: LessonProgress[];
}

export interface CompleteLessonResponse {
  lessonProgress: { completed: boolean };
  courseProgress: {
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
  };
}

export const progressService = {
  // GET /courses/:courseId/progress
  getCourseProgress: (courseId: string) =>
    api.get<CourseProgress>(`/courses/${courseId}/progress`).then(r => r.data),

  // POST /lessons/:lessonId/progress
  updateVideoPosition: (lessonId: string, watchedSeconds: number) =>
    api.post<LessonProgress>(`/lessons/${lessonId}/progress`, { watchedSeconds }).then(r => r.data),

  // POST /lessons/:lessonId/complete
  completeLesson: (lessonId: string) =>
    api.post<CompleteLessonResponse>(`/lessons/${lessonId}/complete`).then(r => r.data),

  // DELETE /lessons/:lessonId/complete
  uncompleteLesson: (lessonId: string) =>
    api.delete<CompleteLessonResponse>(`/lessons/${lessonId}/complete`).then(r => r.data),
};
```

---

## 🎨 Temas (Light/Dark)

### CSS Variables (styles/variables.css)
```css
:root {
  /* Light theme (default) */
  --color-bg-primary: #ffffff;
  --color-bg-secondary: #f3f4f6;
  --color-bg-tertiary: #e5e7eb;
  --color-text-primary: #111827;
  --color-text-secondary: #4b5563;
  --color-text-muted: #9ca3af;
  --color-border: #e5e7eb;
  --color-border-focus: #3b82f6;
  --color-accent: #3b82f6;
  --color-accent-hover: #2563eb;
  --color-accent-light: #dbeafe;
  --color-success: #10b981;
  --color-success-light: #d1fae5;
  --color-warning: #f59e0b;
  --color-warning-light: #fef3c7;
  --color-error: #ef4444;
  --color-error-light: #fee2e2;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-full: 9999px;
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
}

.dark {
  --color-bg-primary: #1f2937;
  --color-bg-secondary: #374151;
  --color-bg-tertiary: #4b5563;
  --color-text-primary: #f9fafb;
  --color-text-secondary: #d1d5db;
  --color-text-muted: #9ca3af;
  --color-border: #4b5563;
  --color-border-focus: #60a5fa;
  --color-accent: #60a5fa;
  --color-accent-hover: #93c5fd;
  --color-accent-light: #1e3a5f;
  --color-success: #34d399;
  --color-success-light: #064e3b;
  --color-warning: #fbbf24;
  --color-warning-light: #78350f;
  --color-error: #f87171;
  --color-error-light: #7f1d1d;
}
```

### ThemeContext.tsx
```typescript
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as Theme) || 'light';
    }
    return 'light';
  });
  const [resolvedTheme, setResolvedTheme] = useState<Theme>(theme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('theme') as Theme | null;
    if (stored) {
      setThemeState(stored);
      setResolvedTheme(stored);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setResolvedTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
    setResolvedTheme(theme);
  }, [theme, mounted]);

  const toggleTheme = () => setThemeState(prev => prev === 'light' ? 'dark' : 'light');
  const setTheme = (t: Theme) => setThemeState(t);

  if (!mounted) return <>{children}</>; // Evita flash no SSR

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  return context;
};
```

### Uso nos Componentes
```tsx
// Com Tailwind (recomendado)
// tailwind.config.js
module.exports = {
  darkMode: 'class', // Usa classe .dark no html
  // ...
}

// No componente
const { resolvedTheme, toggleTheme } = useTheme();

return (
  <div className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">
    <button 
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)]"
    >
      {resolvedTheme === 'dark' ? '☀️' : '🌙'}
    </button>
  </div>
);
```

---

## 📱 Responsividade (Mobile-First)

### Breakpoints Tailwind
```css
/* sm: 640px   - Tablets portrait */
/* md: 768px   - Tablets landscape */
/* lg: 1024px  - Laptops */
/* xl: 1280px  - Desktops */
/* 2xl: 1536px - Large screens */
```

### Padrões Comuns
```tsx
// Grid responsivo
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
  {courses.map(course => <CourseCard key={course.id} course={course} />)}
</div>

// Sidebar colapsável no mobile
<aside className="fixed inset-y-0 left-0 z-50 w-64 bg-white transform transition-transform duration-300 
  lg:relative lg:translate-x-0" 
  className={sidebarOpen ? 'translate-x-0' : '-translate-x-full'}>
  {/* Menu */}
</aside>

// Container principal
<main className="lg:ml-64 min-h-screen">
  <header className="sticky top-0 z-40 bg-white border-b lg:ml-0">
    {/* Header */}
  </header>
  <div className="p-4 lg:p-6">
    {/* Content */}
  </div>
</main>

// Formulários empilhados no mobile
<form className="space-y-4 sm:space-y-6">
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <Input label="Título" ... />
    <Input label="Duração" ... />
  </div>
</form>
```

---

## 🔐 Rotas Protegidas

```tsx
// routes.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';

const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { resolvedTheme } = useTheme();

  if (isLoading) return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  document.documentElement.className = resolvedTheme;
  return <Outlet />;
};

const PublicRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { resolvedTheme } = useTheme();

  if (isLoading) return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  if (isAuthenticated) return <Navigate to="/" replace />;

  document.documentElement.className = resolvedTheme;
  return <Outlet />;
};

// App routes
<Routes>
  <Route element={<PublicRoute />}>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
  </Route>
  
  <Route element={<ProtectedRoute />}>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/courses/new" element={<CourseFormPage />} />
    <Route path="/courses/:id" element={<CourseDetailPage />} />
    <Route path="/courses/:id/edit" element={<CourseFormPage />} />
    <Route path="/courses/:id/lessons" element={<LessonsManagerPage />} />
    <Route path="/courses/:id/lessons/:lessonId" element={<LessonPlayerPage />} />
    <Route path="/courses/:id/share" element={<ShareCoursePage />} />
  </Route>
  
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
```

---

## 🧪 Testes (Vitest + React Testing Library)

```typescript
// tests/components/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from '../src/components/ui/Button';

describe('Button', () => {
  it('renderiza com texto correto', () => {
    render(<Button>Clique aqui</Button>);
    expect(screen.getByRole('button', { name: /clique aqui/i })).toBeInTheDocument();
  });

  it('chama onClick quando clicado', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Botão</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('aplica variant danger', () => {
    render(<Button variant="danger">Excluir</Button>);
    expect(screen.getByRole('button')).toHaveClass('bg-red-600');
  });

  it('mostra loading state', () => {
    render(<Button loading>Carregando</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByText(/carregando/i)).toBeInTheDocument();
  });
});
```

```typescript
// tests/hooks/useAuth.test.tsx
import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { authService } from '../src/services/auth';

vi.mock('../src/services/auth');

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('login define usuário e token', async () => {
    authService.login.mockResolvedValue({
      user: { id: '1', login: 'test', name: 'Test' },
      accessToken: 'token-123',
      refreshToken: 'refresh-123',
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login({ login: 'test', password: '123456' });
    });

    expect(result.current.user?.login).toBe('test');
    expect(result.current.isAuthenticated).toBe(true);
    expect(localStorage.getItem('accessToken')).toBe('token-123');
  });
});
```

---

## 🎬 Exemplos de Componentes de Progresso

### VideoPlayer.tsx (com auto-save)
```tsx
import { useRef, useEffect, useCallback } from 'react';
import { useUpdateVideoPosition, useCompleteLesson } from '../../hooks/useApi';
import { ProgressSync } from './ProgressSync';

interface VideoPlayerProps {
  lessonId: string;
  videoUrl: string;
  durationSeconds?: number;
  onEnded?: () => void;
}

export const VideoPlayer = ({ lessonId, videoUrl, durationSeconds, onEnded }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { mutate: updatePosition } = useUpdateVideoPosition();
  const { mutate: completeLesson } = useCompleteLesson();
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [progress, setProgress] = useState(0);

  // Carregar posição salva
  useEffect(() => {
    // Em produção: buscar de useCourseProgress ou localStorage temporário
    const saved = localStorage.getItem(`video_pos_${lessonId}`);
    if (saved && videoRef.current) {
      videoRef.current.currentTime = parseInt(saved, 10);
    }
  }, [lessonId]);

  const handleTimeUpdate = useCallback(() => {
    if (!videoRef.current) return;
    const current = Math.floor(videoRef.current.currentTime);
    setWatchedSeconds(current);
    setProgress((current / (durationSeconds || 1)) * 100);
  }, [durationSeconds]);

  // Debounced save (via ProgressSync component ou useDebounce hook)
  useEffect(() => {
    if (watchedSeconds > 0) {
      localStorage.setItem(`video_pos_${lessonId}`, watchedSeconds.toString());
      updatePosition({ lessonId, watchedSeconds });
    }
  }, [watchedSeconds, lessonId, updatePosition]);

  const handleEnded = () => {
    if (durationSeconds && watchedSeconds >= durationSeconds * 0.9) {
      completeLesson(lessonId);
      onEnded?.();
    }
  };

  return (
    <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
      <video
        ref={videoRef}
        src={videoUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        controls
        className="w-full h-full"
        playsInline
      />
      {/* Barra de progresso customizada */}
      <div className="absolute bottom-0 left-0 right-0 h-2 bg-gray-800/50">
        <div 
          className="h-full bg-primary transition-all duration-100" 
          style={{ width: `${progress}%` }}
        />
      </div>
      
      {/* Indicador de posição salva */}
      {watchedSeconds > 0 && (
        <div className="absolute bottom-8 left-4 text-sm text-white/80 bg-black/50 px-2 py-1 rounded">
          Retomado em {formatTime(watchedSeconds)}
        </div>
      )}
    </div>
  );
};

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};
```

### LessonListItem.tsx
```tsx
interface LessonListItemProps {
  lesson: Lesson & { progress?: LessonProgress };
  isCurrent: boolean;
  onClick: () => void;
}

export const LessonListItem = ({ lesson, isCurrent, onClick }: LessonListItemProps) => {
  const { progress } = lesson;
  const isCompleted = progress?.completed;
  const watchedPercent = progress && lesson.durationSeconds 
    ? Math.round((progress.watchedSeconds / lesson.durationSeconds) * 100)
    : 0;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg transition-all flex items-center gap-4 
        ${isCurrent ? 'bg-primary/10 border border-primary' : 'bg-bg-secondary hover:bg-bg-tertiary'}`}
    >
      {/* Checkbox/Status */}
      <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center
        border-2 transition-colors
        ${isCompleted 
          ? 'bg-success border-success text-white' 
          : watchedPercent > 0 
            ? 'border-warning text-warning' 
            : 'border-border text-text-muted'
        }">
        {isCompleted ? (
          <CheckIcon className="w-5 h-5" />
        ) : watchedPercent > 0 ? (
          <span className="text-xs font-medium">{watchedPercent}%</span>
        ) : (
          <span className="text-lg font-light">{lesson.orderIndex + 1}</span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-text-primary truncate">{lesson.title}</h4>
        <div className="flex items-center gap-2 text-sm text-text-muted mt-1">
          {lesson.durationSeconds && (
            <span className="flex items-center gap-1">
              <ClockIcon className="w-4 h-4" />
              {formatTime(lesson.durationSeconds)}
            </span>
          )}
          {progress?.watchedSeconds && (
            <span className="flex items-center gap-1 text-warning">
              <PlayIcon className="w-4 h-4" />
              {formatTime(progress.watchedSeconds)} assistido
            </span>
          )}
        </div>
        
        {/* Mini progress bar */}
        {!isCompleted && watchedPercent > 0 && (
          <div className="mt-2 h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
            <div 
              className="h-full bg-warning rounded-full transition-all duration-300"
              style={{ width: `${watchedPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Chevron */}
      <ChevronRightIcon className="w-5 h-5 text-text-muted flex-shrink-0" />
    </button>
  );
};
```

### CourseProgressRing.tsx (Dashboard)
```tsx
interface CourseProgressRingProps {
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  size?: number;
  strokeWidth?: number;
}

export const CourseProgressRing = ({ 
  progressPercent, 
  completedLessons, 
  totalLessons,
  size = 80,
  strokeWidth = 6
}: CourseProgressRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progressPercent / 100);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-bg-tertiary)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-text-primary">{progressPercent}%</span>
        <span className="text-xs text-text-muted">{completedLessons}/{totalLessons} aulas</span>
      </div>
    </div>
  );
};
```

### ContinueWatching.tsx (Dashboard)
```tsx
interface ContinueWatchingProps {
  courses: Array<{
    id: string;
    title: string;
    thumbnailUrl?: string;
    progressPercent: number;
    lastLesson: { id: string; title: string } | null;
    lastWatchedAt: string;
  }>;
}

export const ContinueWatching = ({ courses }: ContinueWatchingProps) => {
  const filtered = courses
    .filter(c => c.progressPercent > 0 && c.progressPercent < 100)
    .sort((a, b) => new Date(b.lastWatchedAt).getTime() - new Date(a.lastWatchedAt).getTime())
    .slice(0, 4);

  if (filtered.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
        <PlayCircleIcon className="w-6 h-6 text-primary" />
        Continue Assistindo
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map(course => (
          <Link key={course.id} to={`/courses/${course.id}/lessons/${course.lastLesson?.id}`} 
            className="group bg-bg-secondary rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all">
            {course.thumbnailUrl && (
              <div className="relative aspect-video overflow-hidden">
                <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <PlayIcon className="w-12 h-12 text-white/90" />
                </div>
                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {course.lastLesson?.title}
                </div>
              </div>
            )}
            <div className="p-4">
              <h3 className="font-medium text-text-primary truncate group-hover:text-primary transition-colors">
                {course.title}
              </h3>
              <div className="mt-2 h-2 bg-bg-tertiary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${course.progressPercent}%` }}
                />
              </div>
              <p className="text-xs text-text-muted mt-1">
                {course.progressPercent}% concluído • {formatRelativeTime(course.lastWatchedAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
```

### ProgressSync.tsx (Hook para debounce)
```tsx
import { useRef, useCallback, useEffect } from 'react';

export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = useCallback(
    ((...args: any[]) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    }) as T,
    [delay]
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return debouncedCallback;
}

// Uso no VideoPlayer:
const debouncedUpdatePosition = useDebouncedCallback(
  (lessonId: string, watchedSeconds: number) => {
    updatePosition({ lessonId, watchedSeconds });
  },
  2000 // 2 segundos
);
```

---

## 📋 Checklist de Nova Página/Componente

- [ ] Criar componente em `src/pages/` ou `src/components/`
- [ ] Adicionar tipos em `src/types/`
- [ ] Criar hooks em `src/hooks/` se necessário
- [ ] Adicionar serviço em `src/services/` se nova API
- [ ] Registrar rota em `src/routes.tsx`
- [ ] Adicionar testes unitários
- [ ] Testar responsividade (mobile, tablet, desktop)
- [ ] Testar tema light/dark
- [ ] Verificar acessibilidade (labels, ARIA, focus)
- [ ] Documentar na API_ENDPOINTS.md se nova rota backend

---

## Atualização 2026-11-29 — CRUD de cursos e aulas

- Os services desembrulham a resposta padrão `{ success, data, meta }`; componentes recebem diretamente `Course` e `Lesson`.
- Formulários enviam objetos tipados aos services, que são os únicos responsáveis por montar `FormData`.
- `LessonsManagerPage` usa React Query para criar, editar, excluir e reordenar aulas.
- O dashboard usa dados reais de cursos, aulas, compartilhamentos e progresso, sem contadores fixos.
- O proxy de desenvolvimento encaminha `/api` e `/uploads` ao backend para reprodução do storage local.

## Atualização 2026-11-30 — Menu de perfil

- O `Dropdown` mantém o gatilho na árvore e na posição original ao abrir o menu; apenas a lista de opções é exibida sobre o conteúdo.
- Gatilhos personalizados controlam a própria aparência, evitando botões aninhados e duplicação de ícones.
- O componente fecha ao selecionar uma opção, clicar fora ou pressionar `Escape`, com suporte a teclado e atributos ARIA.
