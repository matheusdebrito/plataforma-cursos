// Configuração centralizada de rotas
// Este arquivo pode ser importado para testes ou SSR

export const routes = [
  // Públicas
  { path: '/', component: 'HomePage', public: true },
  { path: '/cursos', component: 'CatalogPage', public: true },
  { path: '/cursos/:id', component: 'PublicCoursePage', public: true },
  { path: '/ajuda', component: 'HelpPage', public: true },
  { path: '/login', component: 'LoginPage', public: true },
  { path: '/register', component: 'RegisterPage', public: true },

  // Protegidas
  { path: '/meus-cursos', component: 'MyCoursesPage', protected: true },
  { path: '/perfil', component: 'ProfilePage', protected: true },
  { path: '/courses/new', component: 'CourseFormPage', protected: true },
  { path: '/courses/:id', component: 'CourseDetailPage', protected: true },
  { path: '/courses/:id/edit', component: 'CourseFormPage', protected: true },
  { path: '/courses/:id/lessons', component: 'LessonsManagerPage', protected: true },
  { path: '/courses/:id/lessons/:lessonId', component: 'LessonPlayerPage', protected: true },
  { path: '/courses/:id/share', component: 'ShareCoursePage', protected: true },
] as const;

export type RouteConfig = (typeof routes)[number];
