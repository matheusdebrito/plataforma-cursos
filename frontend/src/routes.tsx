// Configuração centralizada de rotas
// Este arquivo pode ser importado para testes ou SSR

export const routes = [
  // Públicas
  { path: '/login', component: 'LoginPage', public: true },
  { path: '/register', component: 'RegisterPage', public: true },

  // Protegidas
  { path: '/', component: 'DashboardPage', protected: true },
  { path: '/courses', component: 'CourseLibraryPage', protected: true },
  { path: '/manage/courses', component: 'CoursesManagerPage', protected: true },
  { path: '/courses/new', component: 'CourseFormPage', protected: true },
  { path: '/courses/:id', component: 'CourseDetailPage', protected: true },
  { path: '/courses/:id/edit', component: 'CourseFormPage', protected: true },
  { path: '/courses/:id/lessons', component: 'LessonsManagerPage', protected: true },
  { path: '/courses/:id/lessons/:lessonId', component: 'LessonPlayerPage', protected: true },
  { path: '/courses/:id/share', component: 'ShareCoursePage', protected: true },
] as const;

export type RouteConfig = (typeof routes)[number];
