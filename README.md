# Plataforma de Cursos

Sistema web para criação e gerenciamento de cursos online com aulas em vídeo, compartilhamento de cursos com permissões e rastreamento de progresso do usuário. A interface segue o layout de referência `layout-plataforma-cursos-preto.html` (tema claro, identidade preta).

## Stack

| Camada | Tecnologia |
|--------|------------|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS + React Query |
| Backend | Express + TypeScript + Prisma ORM + Zod |
| Database | PostgreSQL 16 |
| Auth | JWT de acesso (15min, em memória) + refresh token (7d, cookie httpOnly) |
| Storage | Abstração Local / S3 / MinIO |
| Infra | Docker + Docker Compose |
| Qualidade | ESLint + Prettier + Vitest (coverage v8) + GitHub Actions |

## Funcionalidades

- Autenticação com rotação de refresh token e detecção de reuso
- Catálogo público de cursos, landing, detalhe público e central de ajuda
- Área do aluno com dashboard, meus cursos e perfil (dados + senha)
- CRUD de cursos (thumbnail, público/privado)
- CRUD de aulas com upload de vídeo (sem limite de tamanho) e reordenação
- Compartilhamento de cursos com permissão VIEW/EDIT
- Progresso: posição do vídeo, aula concluída e percentual do curso
- Tema light/dark, layout responsivo

## Requisitos

- Node.js 20+
- Docker + Docker Compose (para o ambiente completo)

## Como rodar (Docker)

```bash
cp .env.example .env      # ajuste as variáveis
docker compose up -d --build

# Banco: aplica migrações e popula dados de exemplo
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npm run prisma:seed
```

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3001/api/v1 |
| Health check | http://localhost:3001/api/v1/health |
| pgAdmin | http://localhost:5050 |
| PostgreSQL (host) | localhost:5434 |

> A porta **5434** no host evita conflito com outros PostgreSQL rodando em 5432/5433.

Credenciais do seed: `admin` / `admin123` e `demo` / `demo123`.

## Desenvolvimento local

```bash
# Backend
cd backend
npm ci
npx prisma generate
npm run dev

# Frontend
cd frontend
npm ci
npm run dev
```

## Scripts de qualidade

Cada pacote (`backend/`, `frontend/`) expõe:

```bash
npm run typecheck     # TypeScript sem emitir
npm run lint          # ESLint
npm run format:check  # Prettier
npm test              # Vitest
npm run test:coverage # Vitest + coverage (v8)
npm run build         # Build de produção
```

## Estrutura

```text
plataforma-cursos/
├── backend/               # API Express + Prisma (modules, middlewares, utils)
├── frontend/              # SPA React + Vite (components, hooks, services, pages)
├── init-scripts/          # Scripts de inicialização do Postgres
├── docker-compose.yml     # Ambiente de desenvolvimento completo
└── *.md                   # Documentação do projeto
```

## Fluxo de trabalho

- `develop` é a base de integração; `main` é produção.
- Cada tarefa usa uma branch (`feature/*`, `fix/*`, `chore/*`) e PR para `develop`.
- O CI (`.github/workflows/ci.yml`) roda typecheck, lint, testes com coverage e build em backend e frontend.

## Segurança

- Refresh token em cookie `httpOnly` (rotation + reuse detection).
- Access token mantido **apenas em memória** (`frontend/src/services/tokenStore.ts`), nunca em `localStorage`.
- Validação Zod em todas as entradas, Helmet, CORS restrito e rate limiting.

## Documentação

| Arquivo | Conteúdo |
|---------|----------|
| [AGENTS.md](./AGENTS.md) | Guia de desenvolvimento para agentes e pessoas |
| [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) | Visão geral e stack |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Decisões arquiteturais |
| [API_ENDPOINTS.md](./API_ENDPOINTS.md) | Endpoints da API |
| [AUTHENTICATION.md](./AUTHENTICATION.md) | Fluxo de autenticação |
| [DATABASE.md](./DATABASE.md) | Schema e migrações |
| [DOCKER.md](./DOCKER.md) / [DEPLOYMENT.md](./DEPLOYMENT.md) | Infra e deploy |
| [HANDOFF.md](./HANDOFF.md) | Estado atual e pendências |
