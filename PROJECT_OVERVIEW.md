# Plataforma de Cursos - Visão Geral do Projeto

## 🎯 Objetivo
Plataforma web para criação e gerenciamento de cursos com aulas em vídeo, suporte a múltiplos usuários, compartilhamento de cursos e autenticação JWT.

---

## 🏗️ Stack Tecnológica

| Camada | Tecnologia | Versão |
|--------|------------|--------|
| **Frontend** | React + Vite + TypeScript | 18+ / 5+ / 5+ |
| **Estilização** | Tailwind CSS | 3.4+ |
| **Roteamento** | React Router | 6+ |
| **Estado Global** | Context API + Hooks | - |
| **HTTP Client** | Axios | 1.7+ |
| **Backend** | Express + TypeScript | 4.18+ / 5+ |
| **Banco de Dados** | PostgreSQL | 16+ |
| **ORM** | Prisma | 5+ |
| **Auth** | JWT (jsonwebtoken) + bcrypt | 9+ / 5+ |
| **Upload** | Multer + Storage Abstraction | 1.4+ |
| **Containerização** | Docker + Docker Compose | 24+ / 2.24+ |
| **Dev Tools** | ESLint + Prettier + Husky | - |

---

## 📁 Estrutura de Pastas (Monorepo)

```
plataforma-cursos/
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
├── .gitignore
├── README.md
├── PROJECT_OVERVIEW.md          (este arquivo)
├── ARCHITECTURE.md
├── BACKEND_GUIDE.md
├── FRONTEND_GUIDE.md
├── DATABASE.md
├── AUTHENTICATION.md
├── STORAGE.md
├── DOCKER.md
├── DEVELOPMENT_WORKFLOW.md
├── API_ENDPOINTS.md
├── THEMING.md
├── DEPLOYMENT.md
│
├── backend/
│   ├── Dockerfile
│   ├── Dockerfile.prod
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── .eslintrc.json
│   ├── .prettierrc
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/
│       │   ├── env.ts
│       │   ├── database.ts
│       │   ├── jwt.ts
│       │   └── storage.ts
│       ├── modules/
│       │   ├── auth/
│       │   ├── users/
│       │   ├── courses/
│       │   ├── lessons/
│       │   └── shares/
│       ├── middlewares/
│       │   ├── auth.ts
│       │   ├── errorHandler.ts
│       │   ├── validation.ts
│       │   └── rateLimiter.ts
│       ├── routes.ts
│       ├── utils/
│       │   ├── storage/
│       │   │   ├── index.ts
│       │   │   ├── local.ts
│       │   │   └── s3.ts
│       │   ├── helpers.ts
│       │   └── constants.ts
│       └── types/
│           └── express.d.ts
│
├── frontend/
│   ├── Dockerfile
│   ├── Dockerfile.prod
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── .env.example
│   ├── .eslintrc.json
│   ├── .prettierrc
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── routes.tsx
│       ├── components/
│       │   ├── ui/
│       │   │   ├── Button.tsx
│       │   │   ├── Input.tsx
│       │   │   ├── Card.tsx
│       │   │   ├── Modal.tsx
│       │   │   ├── Dropdown.tsx
│       │   │   ├── Avatar.tsx
│       │   │   ├── Spinner.tsx
│       │   │   └── Toast.tsx
│       │   ├── layout/
│       │   │   ├── Header.tsx
│       │   │   ├── Sidebar.tsx
│       │   │   ├── Footer.tsx
│       │   │   └── ThemeToggle.tsx
│       │   └── forms/
│       │       ├── LoginForm.tsx
│       │       ├── RegisterForm.tsx
│       │       ├── CourseForm.tsx
│       │       └── LessonForm.tsx
│       ├── pages/
│       │   ├── LoginPage.tsx
│       │   ├── RegisterPage.tsx
│       │   ├── DashboardPage.tsx
│       │   ├── CourseDetailPage.tsx
│       │   ├── LessonPlayerPage.tsx
│       │   ├── CourseFormPage.tsx
│       │   ├── LessonsManagerPage.tsx
│       │   └── ShareCoursePage.tsx
│       ├── contexts/
│       │   ├── AuthContext.tsx
│       │   └── ThemeContext.tsx
│       ├── hooks/
│       │   ├── useAuth.ts
│       │   ├── useCourses.ts
│       │   ├── useLessons.ts
│       │   ├── useTheme.ts
│       │   └── useApi.ts
│       ├── services/
│       │   ├── api.ts
│       │   ├── auth.ts
│       │   ├── courses.ts
│       │   ├── lessons.ts
│       │   └── shares.ts
│       ├── styles/
│       │   ├── globals.css
│       │   ├── variables.css
│       │   └── themes.css
│       ├── types/
│       │   ├── api.ts
│       │   ├── user.ts
│       │   ├── course.ts
│       │   └── lesson.ts
│       └── utils/
│           ├── formatters.ts
│           ├── validators.ts
│           └── constants.ts
│
└── shared/
    └── types/
        └── index.ts
```

---

## ✨ Funcionalidades Principais

### 🔐 Autenticação
- [x] Registro de usuário (login único, senha com hash)
- [x] Login com JWT (access token 15min + refresh token 7d)
- [x] Refresh token automático (httpOnly cookie + rotation)
- [x] Middleware de proteção de rotas
- [x] Logout (revogação de refresh token)

### 👤 Usuários
- [x] Perfil do usuário (nome, avatar)
- [x] Alteração de senha
- [x] Listar meus cursos
- [x] Listar cursos compartilhados comigo

### 📚 Cursos
- [x] CRUD completo (criar, ler, atualizar, deletar)
- [x] Thumbnail do curso
- [x] Curso público/privado
- [x] Listar: meus cursos + cursos compartilhados
- [x] Compartilhar curso com outro usuário (permissão: view/edit)

### 🎬 Aulas (Lessons)
- [x] CRUD de aulas dentro de um curso
- [x] Upload de vídeo (storage local/S3)
- [x] Reordenação de aulas (drag-and-drop)
- [x] Player de vídeo responsivo
- [x] Duração automática do vídeo

### 📊 Progresso do Usuário
- [x] Marcar aula como concluída / não concluída
- [x] Continuar curso da última aula assistida
- [x] Salvar posição do vídeo (timestamp) - resume automático
- [x] Barra de progresso do curso (percentual concluído)
- [x] Sincronização em tempo real (debounced) da posição do vídeo

### 🎨 UI/UX
- [x] Tema Light/Dark (persistido no localStorage)
- [x] Responsivo (mobile-first, breakpoints Tailwind)
- [x] Componentes reutilizáveis (Button, Input, Card, Modal, etc.)
- [x] Loading states, error handling, toasts
- [x] Acessibilidade básica (ARIA, focus management)

---

## 🔄 Fluxo de Dados Principal

```mermaid
graph TD
    A[Usuário] -->|Login/Register| B[Auth Module]
    B -->|JWT Tokens| C[Frontend Context]
    C -->|Headers Authorization| D[Backend Middleware]
    D -->|Validado| E[Modules: Courses/Lessons/Shares]
    E -->|Prisma| F[(PostgreSQL)]
    E -->|Storage| G[Local/S3]
    G -->|URLs| E
    E -->|JSON| C
    C -->|React State| H[UI Components]
```

---

## 📋 Regras de Negócio

| Regra | Descrição |
|-------|-----------|
| **Login único** | `users.login` tem constraint `UNIQUE` no banco |
| **Dono do curso** | Apenas `owner_id` pode editar/deletar o curso |
| **Compartilhamento** | Usuário compartilhado vê curso no dashboard com badge "Compartilhado" |
| **Permissão edit** | Se compartilhado com `edit`, pode gerenciar aulas |
| **Vídeo local** | Salvos em `/uploads/videos/{courseId}/{uuid}.mp4` |
| **Thumbnail** | Salvos em `/uploads/thumbnails/{courseId}/{uuid}.webp` |
| **Soft delete** | Não implementado v1 - delete cascata real |

---

## 🚀 Como Iniciar (Resumo)

```bash
# 1. Clone e configure
cp .env.example .env
# Edite .env com seus valores

# 2. Suba tudo com Docker
docker-compose up -d --build

# 3. Acesse
# Frontend: http://localhost:5173
# Backend API: http://localhost:3001
# pgAdmin: http://localhost:5050
# PostgreSQL: localhost:5432
```

---

## 📚 Documentação Relacionada

| Arquivo | Descrição |
|---------|-----------|
| [AGENTS.md](./AGENTS.md) | **Guia obrigatório para agentes e desenvolvedores** |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Decisões arquiteturais e padrões |
| [BACKEND_GUIDE.md](./BACKEND_GUIDE.md) | Guia completo do backend |
| [FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md) | Guia completo do frontend |
| [DATABASE.md](./DATABASE.md) | Schema, migrações, seeds |
| [AUTHENTICATION.md](./AUTHENTICATION.md) | JWT, tokens, middlewares |
| [STORAGE.md](./STORAGE.md) | Abstração de storage local/S3 |
| [DOCKER.md](./DOCKER.md) | Docker Compose, builds, produção |
| [DEVELOPMENT_WORKFLOW.md](./DEVELOPMENT_WORKFLOW.md) | Git, commits, branches, CI |
| [API_ENDPOINTS.md](./API_ENDPOINTS.md) | Documentação de todas as rotas |
| [THEMING.md](./THEMING.md) | Sistema de temas light/dark |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Deploy em produção |

---

## 📝 Versionamento

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.1.1 | 2026-11-29 | Correção e integração do CRUD de cursos/aulas, dashboard real e gerenciamento de compartilhamentos |
| 1.0.0 | 2026-11-28 | Estrutura inicial e documentação base |

---

> **Nota**: Este documento deve ser mantido atualizado conforme o projeto evolui. Todas as decisões técnicas significativas devem ser registradas aqui ou nos arquivos específicos.
