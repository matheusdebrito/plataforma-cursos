# HANDOFF - Plataforma de Cursos

> Documento de transição para continuidade do desenvolvimento.
> Última atualização: 2026-12-05

---

## 1. Objetivo e Escopo

**Plataforma de Cursos** - Sistema web para criação e gerenciamento de cursos online com aulas em vídeo.

### Funcionalidades Principais
- **Autenticação**: JWT (access token 15min em memória + refresh token 7d em cookie httpOnly)
- **Cursos**: CRUD completo, thumbnail, público/privado
- **Aulas**: CRUD dentro de cursos, upload de vídeo (até 500MB), reordenação
- **Compartilhamento**: Cursos compartilhados com permissões VIEW/EDIT
- **Progresso do Usuário**: aula concluída, posição do vídeo (resume) e percentual do curso
- **Temas**: Light/Dark com persistência no localStorage (somente o tema; nunca tokens)
- **Responsivo**: Mobile-first (Tailwind CSS)

### Stack Tecnológica
| Camada | Tecnologia |
|--------|------------|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS + React Query |
| Backend | Express + TypeScript + Prisma ORM + Zod |
| Database | PostgreSQL 16 |
| Auth | JWT (HS256) + bcrypt cost 12 |
| Storage | Abstração Local/S3/MinIO |
| Container | Docker + Docker Compose |
| Qualidade | ESLint + Prettier + Vitest (coverage v8) + GitHub Actions |

---

## 2. Arquitetura

```
plataforma-cursos/
├── docker-compose.yml          # Postgres, pgAdmin, backend, frontend
├── .env / .env.example         # Variáveis de ambiente (raiz)
├── .github/workflows/ci.yml    # Pipeline de CI
├── backend/
│   ├── prisma/                 # schema.prisma, migrations, seed.ts
│   └── src/
│       ├── app.ts / server.ts
│       ├── routes.ts
│       ├── config/             # env, database, jwt
│       ├── middlewares/        # auth, errorHandler, validation, rateLimiter, upload
│       ├── utils/              # helpers, constants, storage abstraction
│       ├── types/              # express.d.ts
│       └── modules/            # auth, users, courses, lessons, progress, shares
└── frontend/
    ├── vite.config.ts / vitest.config.ts
    └── src/
        ├── components/         # ui, layout, forms, progress
        ├── contexts/           # AuthContext, ThemeContext
        ├── hooks/              # useAuth, useTheme, useToast, useTabs, useTooltip, useApi
        ├── services/           # api, auth, courses, lessons, progress, shares, tokenStore
        ├── pages/              # 9 páginas roteadas
        ├── styles/             # globals.css, variables.css, themes.css
        ├── test/               # setup do Vitest (jest-dom)
        └── types/ / utils/
```

---

## 3. Decisões Técnicas e Justificativas

| Decisão | Justificativa |
|---------|---------------|
| Monorepo (backend + frontend) | Deploy e CI únicos, tipos compartilhados no domínio |
| Express + TypeScript | Leve, flexível, performance adequada |
| Prisma ORM | Type-safe, migrações versionadas, Prisma Studio |
| Access token em memória + refresh httpOnly | Reduz superfície de XSS; sessão restaurada via cookie |
| Storage Abstraction (Local/S3) | Dev local simples, produção escalável sem mudar código |
| React Query | Cache, deduping e invalidação |
| CSS Variables + Tailwind `darkMode: 'class'` | Temas sem rebuild, anti-FOUC |
| Zod Validation | Schema-first, mensagens consistentes |
| Vitest + coverage v8 | Testes rápidos e cobertura unificada backend/frontend |

---

## 4. Estado Atual Validado (2026-12-05)

| Verificação | Backend | Frontend |
|-------------|---------|----------|
| `npm run typecheck` | ✅ 0 erros | ✅ 0 erros |
| `npm run lint` | ✅ 0 erros / 0 warnings | ✅ 0 erros / 0 warnings |
| `npm test` | ✅ 12 testes / 5 arquivos | ✅ 14 testes / 6 arquivos |
| `npm run test:coverage` | ✅ 11,29% linhas | ✅ 4,36% linhas |
| `npm run build` | ✅ | ✅ |

**Ambiente Docker**: `docker compose up -d --build` validado com Postgres em **localhost:5434**, migrações aplicadas (`prisma migrate deploy`) e seed executado.

**Fluxo crítico validado via API** (E2E manual, 2026-12-05):
registro → login/me → criar curso → criar aula com upload de vídeo → salvar posição → concluir aula → progresso do curso (100%) → refresh token (rotação) → logout.

---

## 5. Funcionalidades Implementadas ✅

### Backend
- Auth: register, login, refresh (rotation + reuse detection), logout, logout-everywhere, me, change password, update profile
- Users: profile + stats + busca de usuários para compartilhamento
- Courses: CRUD, thumbnail, público/privado, share/unshare (VIEW/EDIT)
- Lessons: CRUD, upload de vídeo (500MB), reorder
- Progress: posição do vídeo, completar/descompletar, recálculo do curso
- Storage abstraction: Local (dev) / S3/MinIO (prod)
- Prisma: User, Course, Lesson, CourseShare, LessonProgress, CourseProgress, RefreshToken
- Seed: admin, demo, curso de exemplo com 3 aulas e compartilhamento
- Rate limiting global + específico por rota

### Frontend
- AuthContext com restauração de sessão via refresh httpOnly e access token em memória
- ThemeContext (light/dark + preferência do sistema + anti-FOUC)
- React Query hooks para cursos, aulas e progresso
- Componentes UI atômicos, layout responsivo e 9 páginas
- Player de vídeo com auto-save de posição e resume
- ToastProvider integrado ao App (via `main.tsx`)
- Busca de usuários integrada ao fluxo de compartilhamento

### DevOps / Qualidade
- Docker Compose com healthchecks e hot reload
- CI (GitHub Actions): typecheck, lint, test:coverage e build em backend e frontend
- Branch `develop` criada como base de PRs
- Vitest configurado com coverage v8 nos dois pacotes

---

## 6. Pendências e Itens Parciais ⚠️

| Item | Status | O que falta |
|------|--------|-------------|
| Cobertura de testes | Baixa (11,29% backend / 3,80% frontend) | Testar services/controllers e fluxos de UI; definir thresholds no CI |
| Video Streaming (Range Requests) | Não implementado | Servir vídeo com `Range` para seek/streaming eficiente |
| Extração de duração do vídeo | Não implementado | ffprobe no upload |
| Avatar upload no perfil | Parcial | Backend suporta; frontend não integrado |
| Upload com progresso real | ✅ | Barra de progresso (`onUploadProgress`) e drag-and-drop na criação/edição de aula |
| Vídeos do seed | ⚠️ | Seed referencia `/uploads/videos/*.mp4` que não existem; aulas do curso demo não tocam |
| Paginação/infinite scroll | Parcial | Dashboard usa paginação básica |
| Recuperação de senha por e-mail | Não implementado | Apenas troca de senha logado |
| Storybook | Dependência instalada | Sem `.storybook/` e sem stories |
| `as any` remanescente | Parcial | Controllers de courses/lessons/progress/shares/users e storage ainda usam `(req as any)` |

---

## 7. Testes e Cobertura 🧪

| Pacote | Framework | Arquivos | Testes | Cobertura (linhas) |
|--------|-----------|----------|--------|--------------------|
| Backend | Vitest | 5 | 12 | 11,29% |
| Frontend | Vitest + RTL + jsdom | 6 | 14 | 4,36% |
| E2E | — | Manual via API | Fluxo crítico | — |

- `backend/vitest.config.ts`: ambiente node, coverage v8 (`text`, `html`, `lcov`)
- `frontend/vitest.config.ts`: jsdom, setup `src/test/setup.ts`, coverage v8
- Cobertura ainda **não bloqueia** o CI (sem thresholds)

Cobertos hoje: validações Zod (cursos/aulas), helpers, jwt, middlewares de validação, serviços de cursos/aulas, cliente axios (FormData), formatters, Dropdown e tokenStore.

---

## 8. Comandos de Validação

```bash
# Subir ambiente completo
docker compose up -d --build

# Banco (rodar dentro do container backend)
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npm run prisma:seed

# Qualidade
cd backend && npm run typecheck && npm run lint && npm run test:coverage && npm run build
cd frontend && npm run typecheck && npm run lint && npm run test:coverage && npm run build

# Logs
docker compose logs -f backend
docker compose logs -f frontend
```

---

## 9. Infra e Portas

| Serviço | Host |
|---------|------|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3001 (`/api/v1`) |
| pgAdmin | http://localhost:5050 |
| PostgreSQL | **localhost:5434** |

> A porta 5434 foi escolhida para evitar conflito com outros PostgreSQL locais (5432/5433). Se mudar, atualize `docker-compose.yml` e `backend/.env` (`DATABASE_URL`).

---

## 10. Regras e Restrições ⚠️

### Arquitetura
- **NÃO** alterar estrutura de pastas (monorepo, modules pattern)
- **NÃO** remover abstração de storage (Local/S3)
- **NÃO** fazer queries Prisma direto no controller (usar Repository)
- **NÃO** expor `passwordHash` ou tokens em responses

### Segurança / Auth
- **SEMPRE** refresh token em cookie httpOnly com rotation + reuse detection
- **SEMPRE** access token apenas em memória (`frontend/src/services/tokenStore.ts`) — nunca localStorage/sessionStorage
- **SEMPRE** bcrypt cost 12+, rate limiting em `/auth/*`, Helmet e CORS restrito

### Código
- **SEMPRE** `asyncHandler` nos controllers, validação Zod, `AppError`
- **SEMPRE** React Query para data fetching e CSS variables para cores

### Git / CI
- Fluxo: branch por tarefa → PR para `develop` → CI verde → merge
- **NUNCA** commitar direto em `main`/`develop`
- Conventional Commits (`feat(scope): desc`)

---

## 11. Próximos Passos Recomendados 🎯

1. Aumentar cobertura (services/controllers + fluxos críticos de UI) e definir thresholds no CI
2. Implementar streaming de vídeo com Range Requests
3. Extrair duração de vídeo no upload (ffprobe)
4. Concluir avatar upload no perfil
5. Tipar controllers restantes (remover `(req as any)`)
6. Configurar Storybook (`.storybook/` + stories) ou remover a dependência
7. Adicionar E2E automatizado (Playwright) do fluxo crítico

---

> Versão: 1.2.0 (estabilização de ambiente, auth em memória, CI e coverage)
> Próxima revisão: a cada release ou mudança arquitetural significativa
