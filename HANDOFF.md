# HANDOFF - Plataforma de Cursos

> Documento de transição para continuidade do desenvolvimento.  
> Última atualização: 2026-11-28

---

## 1. Objetivo e Escopo

**Plataforma de Cursos** - Sistema web para criação e gerenciamento de cursos online com aulas em vídeo.

### Funcionalidades Principais
- **Autenticação**: JWT (access token 15min + refresh token 7d em httpOnly cookie)
- **Cursos**: CRUD completo, thumbnail, público/privado
- **Aulas**: CRUD dentro de cursos, upload de vídeo (até 500MB), reordenação (drag-and-drop)
- **Compartilhamento**: Cursos compartilhados com permissões VIEW/EDIT
- **Progresso do Usuário**:
  - Marcar aula como concluída/não concluída
  - Salvar posição do vídeo (timestamp) com resume automático
  - Continuar assistindo da última aula
  - Barra de progresso do curso (% concluído)
- **Temas**: Light/Dark mode com persistência no localStorage
- **Responsivo**: Mobile-first (Tailwind CSS)

### Stack Tecnológica
| Camada | Tecnologia |
|--------|------------|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS |
| Backend | Express + TypeScript + Prisma ORM |
| Database | PostgreSQL 16 |
| Auth | JWT (HS256) + bcrypt cost 12 |
| Storage | Abstração Local/S3/MinIO |
| Container | Docker + Docker Compose |

---

## 2. Arquitetura Atual

```
plataforma-cursos/
├── docker-compose.yml          # Orquestração completa (dev)
├── docker-compose.prod.yml     # Produção (nginx + SSL)
├── .env / .env.example         # Variáveis de ambiente
├── backend/
│   ├── Dockerfile / Dockerfile.prod
│   ├── package.json / tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma       # Models: User, Course, Lesson, CourseShare, LessonProgress, CourseProgress, RefreshToken
│   │   └── seed.ts
│   └── src/
│       ├── app.ts / server.ts  # Express setup
│       ├── routes.ts           # Registro de rotas
│       ├── config/             # env, database, jwt, storage
│       ├── middlewares/        # auth, errorHandler, validation, rateLimiter, upload
│       ├── utils/              # helpers, constants, storage abstraction
│       └── modules/            # Domain modules
│           ├── auth/           # Login, register, refresh, me, logout
│           ├── users/          # Profile, stats
│           ├── courses/        # CRUD + share + thumbnail
│           ├── lessons/        # CRUD + reorder + video upload
│           ├── progress/       # Video position, complete/uncomplete, course progress
│           └── shares/         # Share/unshare course
└── frontend/
    ├── Dockerfile / Dockerfile.prod
    ├── nginx.conf              # Production reverse proxy
    ├── package.json / tsconfig.json
    ├── vite.config.ts / tailwind.config.js
    └── src/
        ├── main.tsx / App.tsx  # Entry + routes
        ├── components/
        │   ├── ui/             # Button, Input, Card, Modal, Toast, Dropdown, Avatar, Spinner, Badge, Tabs, Tooltip
        │   ├── layout/         # Header, Sidebar, Footer, ThemeToggle, ProtectedRoute, Layout
        │   ├── forms/          # LoginForm, RegisterForm, CourseForm, LessonForm, ShareCourseForm
        │   └── progress/       # VideoPlayer, LessonProgressBar, CourseProgressRing, LessonListItem, ContinueWatching
        ├── contexts/           # AuthContext, ThemeContext
        ├── hooks/              # useAuth, useTheme, useApi (React Query)
        ├── services/           # api, auth, courses, lessons, progress, shares
        ├── pages/              # LoginPage, RegisterPage, DashboardPage, CourseDetailPage, LessonPlayerPage, CourseFormPage, LessonsManagerPage, ShareCoursePage
        ├── services/           # api, auth, courses, lessons, progress, shares
        ├── styles/             # globals.css, variables.css, themes.css (CSS Variables + Tailwind darkMode: 'class')
        ├── types/              # user, course, lesson, api
        └── utils/              # formatters, validators, constants, hooks
```

---

## 3. Decisões Técnicas e Justificativas

| Decisão | Justificativa |
|---------|---------------|
| **Monorepo (backend + frontend)** | Simplicidade de deploy, compartilhamento de types, CI/CD único |
| **Express + TypeScript** | Leve, flexível, equipe familiarizada, performance adequada |
| **Prisma ORM** | Type-safe, migrações versionadas, Prisma Studio para debug |
| **JWT em httpOnly cookie (refresh)** | Segurança contra XSS, rotation + reuse detection implementados |
| **Storage Abstraction (Local/S3)** | Desenvolvimento local simples, produção escalável sem mudar código |
| **React Query (TanStack Query)** | Cache inteligente, deduping, invalidação automática, devtools |
| **CSS Variables + Tailwind `darkMode: 'class'`** | Temas dinâmicos sem rebuild, zero flash (FOUC) com script inline |
| **Docker Multi-stage** | Imagens pequenas em produção, hot-reload em dev |
| **Zod Validation** | Schema-first, type-safe, mensagens de erro consistentes |
| **Componentes UI Atômicos** | Reutilização, consistência visual, testes isolados |

---

## 4. Funcionalidades Implementadas ✅

### Backend
- [x] **Auth Module**: Register, Login, Refresh, Logout, Me, Change Password, Update Profile
- [x] **JWT**: Access (15min) + Refresh (7d httpOnly cookie) + Rotation + Reuse Detection
- [x] **Users Module**: Profile + Stats (owned/shared courses, total lessons)
- [x] **Courses Module**: CRUD + Thumbnail upload + Public/Private + Share/Unshare (VIEW/EDIT)
- [x] **Lessons Module**: CRUD + Video Upload (500MB) + Reorder + Duration
- [x] **Progress Module**: 
  - Video position tracking (debounced 2s)
  - Mark/Unmark lesson complete
  - Course progress recalculation (%, completed lessons, last lesson)
- [x] **Shares Module**: Share/Unshare/List + Permission check
- [x] **Storage Abstraction**: Local (dev) / S3/MinIO (prod) com factory
- [x] **Prisma Schema**: User, Course, Lesson, CourseShare, LessonProgress, CourseProgress, RefreshToken
- [x] **Seed**: Admin + Demo user + Curso exemplo + Compartilhamento
- [x] **Rate Limiting**: Global + Auth endpoints específicos
- [x] **Docker**: Multi-stage builds, health checks, non-root user

### Frontend
- [x] **AuthContext**: Login, Register, Logout, Refresh, Me, Update Profile
- [x] **ThemeContext**: Light/Dark + localStorage + System preference + Anti-FOUC
- [x] **React Query Hooks**: useCourses, useCourse, useLessons, useCourseProgress, useCompleteLesson, etc.
- [x] **UI Components**: Button, Input, Card, Modal, Toast, Dropdown, Avatar, Spinner, Badge, Tabs, Tooltip
- [x] **Layout**: Header (logo, nav, user menu, theme toggle), Sidebar (mobile drawer), Footer
- [x] **Pages**: 
  - LoginPage / RegisterPage (form validation, password strength meter)
  - DashboardPage (stats cards, continue watching, my courses, shared courses)
  - CourseDetailPage (header, progress bar, lessons list with progress)
  - LessonPlayerPage (video player com auto-save posição, sidebar com lista de aulas)
  - CourseFormPage (criar/editar com thumbnail upload)
  - LessonsManagerPage (listar, criar, editar, excluir, reorder)
  - ShareCoursePage (buscar usuário, permissão VIEW/EDIT, listar compartilhamentos)
- [x] **Progress Components**: 
  - VideoPlayer (auto-save posição, resume, custom controls)
  - CourseProgressRing / MiniProgressRing (SVG animado)
  - LessonProgressBar / MiniProgressBar
  - LessonListItem / CompactLessonItem (status visual: concluído, em progresso, não iniciado)
  - ContinueWatching (dashboard)
- [x] **CSS Variables + Themes**: Light/Dark completo, anti-FOUC script no index.html
- [x] **Docker**: Dev (hot reload) + Prod (Nginx + multi-stage)

### Database (Prisma)
- [x] **Models**: User, Course, Lesson, CourseShare, LessonProgress, CourseProgress, RefreshToken
- [x] **Relations**: Cascade deletes configurados, índices otimizados
- [x] **Enums**: Permission (VIEW/EDIT), StorageType (LOCAL/S3)
- [x] **Seed**: Admin, Demo, Curso TS com 3 aulas, compartilhamento

### DevOps
- [x] **Docker Compose**: Postgres, pgAdmin, Backend, Frontend, MinIO (opcional)
- [x] **Docker Compose Prod**: Nginx reverse proxy, SSL ready, resource limits
- [x] **Scripts**: build, dev, test, lint, format, typecheck, prisma commands
- [x] **Git Hooks**: Husky + lint-staged + commitlint (conventional commits)

---

## 5. Funcionalidades Parcialmente Implementadas ⚠️

| Funcionalidade | Status | O que falta |
|----------------|--------|-------------|
| **Video Streaming (Range Requests)** | Parcial | Backend tem `streamVideo` utility, mas não integrado nas rotas de lessons |
| **Busca de usuários para compartilhar** | Parcial | Backend endpoint existe, frontend hook `useSearchUsers` criado mas serviço `searchUsers` adicionado recentemente |
| **Notificações (Toast)** | Parcial | `ToastProvider` existe, mas não integrado em `main.tsx` |
| **Testes Automatizados** | Inicial | Estrutura Vitest + RTL criada, poucos testes escritos |
| **Storybook** | Configurado | Nenhum story escrito |
| **Video Duration Extraction** | Não implementado | Frontend envia duração manual, poderia extrair via metadata |
| **Pagination/Infinite Scroll** | Parcial | Backend suporta, frontend usa paginação básica |
| **File Upload Progress** | Parcial | Frontend mostra progress bar, backend não expõe progress event |
| **Email/Password Reset** | Não implementado | Apenas change password logado |
| **Avatar Upload** | Parcial | Backend suporta, frontend não integrado no perfil |

---

## 6. Tarefas Pendentes 📋

### Prioridade Alta (Blocking)
- [x] **Corrigir erros TypeScript restantes** - Backend 100% ✅, Frontend 100% ✅
- [x] **Rodar migrações no banco**: `npx prisma migrate dev --name init` ✅
- [x] **Seed do banco**: `npx prisma db seed` ✅ (Admin + Demo + Curso TS com 3 aulas)
- [x] **Subir containers**: `docker-compose up -d --build` ✅ (Todos os containers rodando)
- [ ] **Testar fluxo completo**: Register → Login → Criar Curso → Adicionar Aula → Upload Vídeo → Assistir → Progresso

### Prioridade Média
- [ ] Integrar `ToastProvider` no `main.tsx`
- [ ] Conectar `searchUsers` no `ShareCourseForm`
- [ ] Implementar video streaming (Range Requests) no backend
- [ ] Adicionar extração automática de duração do vídeo (ffprobe)
- [ ] Implementar avatar upload no perfil do usuário
- [ ] Escrever testes unitários (services, hooks, components)
- [ ] Configurar CI/CD (GitHub Actions)

### Prioridade Baixa
- [ ] Stories no Storybook
- [ ] Infinite scroll no dashboard
- [ ] Notificações push / email
- [ ] Analytics / relatórios de progresso
- [ ] Internacionalização (i18n)

---

## 7. Problemas Conhecidos 🐛

| Problema | Localização | Impacto | Workaround |
|----------|-------------|---------|------------|
| **Erros TS de tipo (~100)** | Frontend (hooks, components, pages) | Build falha | ✅ Corrigidos - Build passando |
| **`vite.config.ts` no include** | `tsconfig.json` | Erro TS6305 | Remover do include ✅ |
| **`@tanstack/react-query-devtools`** | `package.json` | Dependency warning | Instalar versão compatível |
| **Video `disabled` prop** | `VideoPlayer.tsx` | Type error | Remover prop `disabled` do video element |
| **Duplicate `getColorFromName`** | `Avatar.tsx` | TS2300 | Consolidar constantes ✅ |
| **`useState` duplicate** | `ProgressSync.tsx`, `Toast.tsx` | TS2300 | Remover imports duplicados ✅ |
| **`LessonForm` props** | `LessonsManagerPage.tsx` | TS2322 | Ajustar interface do componente |
| **Missing exports** | `AuthContext`, `ThemeContext` | TS2459 | Exportar types ✅ |
| **`searchUsers` não exportado** | `sharesService` | TS2339 | Adicionado ✅ |

---

## 8. Estado Atual dos Testes 🧪

| Tipo | Framework | Status | Cobertura |
|------|-----------|--------|-----------|
| Unit (Backend) | Vitest | Configurado | 0% |
| Unit (Frontend) | Vitest + RTL | Configurado | 0% |
| Integration | Vitest + Test DB | Não configurado | - |
| E2E | Playwright | Não configurado | - |
| Storybook | @storybook/react | Configurado | 0 stories |

**Scripts disponíveis:**
```bash
# Backend
cd backend && npm test           # Unit tests
npm run test:watch              # Watch mode
npm run test:coverage           # Coverage report

# Frontend
cd frontend && npm test         # Unit tests
npm run test:watch
npm run test:coverage
```

---

## 9. Comandos de Validação ✅

### Desenvolvimento
```bash
# Subir tudo (dev)
docker-compose up -d --build

# Logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Backend standalone
cd backend && npm run dev

# Frontend standalone
cd frontend && npm run dev

# Database
cd backend && npx prisma studio
cd backend && npx prisma migrate dev --name <nome>
cd backend && npx prisma db seed
```

### Qualidade de Código
```bash
# Backend
cd backend && npm run typecheck
cd backend && npm run lint
cd backend && npm run format:check
cd backend && npm test

# Frontend
cd frontend && npm run typecheck
cd frontend && npm run lint
cd frontend && npm run format:check
cd frontend && npm test
cd frontend && npm run build
```

### Produção
```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.prod.yml up -d

# Backup DB
docker-compose -f docker-compose.prod.yml exec postgres pg_dump -U app plataforma_cursos > backup_$(date +%Y%m%d).sql

# Health checks
curl https://api.dominio.com/health
curl https://dominio.com/
```

---

## 10. Próximas Etapas Recomendadas 🎯

### Semana 1: Estabilização
1. Corrigir todos os erros TypeScript restantes
2. Rodar `prisma migrate dev` e `prisma db seed`
3. Subir `docker-compose up -d --build`
4. Testar fluxo crítico end-to-end
5. Corrigir bugs encontrados

### Semana 2: Qualidade
1. Implementar testes unitários (meta: 50% coverage services)
2. Configurar GitHub Actions (lint + typecheck + test + build)
3. Implementar video streaming (Range Requests)
4. Adicionar extração de duração do vídeo

### Semana 3: Features
1. Avatar upload no perfil
2. Notificações toast integradas
3. Paginação/infinite scroll no dashboard
5. Documentação da API (OpenAPI/Swagger)

---

## 11. Restrições e Regras Obrigatórias ⚠️

### Arquitetura
- **NÃO** alterar estrutura de pastas (monorepo, modules pattern)
- **NÃO** remover abstração de storage (Local/S3)
- **NÃO** usar `any` - usar `unknown` + type guards
- **NÃO** fazer queries Prisma direto no controller (usar Repository)
- **NÃO** expor `passwordHash` ou tokens em responses

### Git/Commits
- **OBRIGATÓRIO**: Conventional Commits (`feat(scope): desc`)
- **OBRIGATÓRIO**: Branch por feature (`feature/...`, `fix/...`)
- **OBRIGATÓRIO**: PR para `develop` com CI verde
- **NUNCA** commit direto em `main`/`develop`

### Código
- **SEMPRE** `asyncHandler` nos controllers
- **SEMPRE** validação Zod (`validate(schema)`)
- **SEMPRE** `AppError` para erros controlados
- **SEMPRE** React Query para data fetching (nunca axios direto)
- **SEMPRE** CSS Variables para cores (nunca hardcode)
- **SEMPRE** `darkMode: 'class'` no Tailwind
- **SEMPRE** `useDebouncedCallback` para video position (2s)

### Segurança
- **SEMPRE** bcrypt cost 12+
- **SEMPRE** Rate limiting em auth endpoints
- **SEMPRE** Helmet + CORS configurado
- **SEMPRE** Refresh token em httpOnly cookie (não localStorage)
- **SEMPRE** Sanitização de filename no upload

### Documentação
- **SEMPRE** atualizar `API_ENDPOINTS.md` ao criar endpoint
- **SEMPRE** atualizar `DATABASE.md` ao mudar schema
- **SEMPRE** atualizar `.env.example` ao adicionar variável
- **SEMPRE** registrar decisões no `CHANGELOG.md`

---

## 12. Contatos e Escalação

| Área | Responsável |
|------|-------------|
| Arquitetura/Decisões técnicas | Tech Lead |
| Backend/API | Backend Team |
| Frontend/UI | Frontend Team |
| Database/Migrações | DBA / Backend |
| DevOps/Docker/Deploy | DevOps |
| Segurança/Auth | Security Team |

---

> **Nota**: Este documento deve ser atualizado a cada release ou mudança arquitetural significativa.  
> Versão: 1.1.0 (com progress tracking)  
> Próxima revisão: A cada release ou mudança arquitetural significativa