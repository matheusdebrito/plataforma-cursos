# Plataforma de Cursos - Guia para Agentes e Desenvolvimento

> **Este arquivo deve ser lido por TODOS os agentes antes de iniciar qualquer tarefa no projeto.**
> **Atualize este arquivo sempre que houver mudanças significativas na arquitetura, processos ou decisões técnicas.**

---

## 🎯 Visão Geral do Projeto

**Plataforma de Cursos** - Sistema para criação e gerenciamento de cursos com aulas em vídeo, suporte a múltiplos usuários, compartilhamento de cursos, autenticação JWT e **rastreamento de progresso do usuário**.

### Stack Principal
| Camada | Tecnologia |
|--------|------------|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS |
| Backend | Express + TypeScript + Prisma ORM |
| Database | PostgreSQL 16 |
| Auth | JWT (Access 15min + Refresh 7d httpOnly cookie) |
| Storage | Abstração Local/S3/MinIO |
| Container | Docker + Docker Compose |

---

## 📚 Documentação Obrigatória

**Antes de iniciar QUALQUER tarefa, leia os arquivos relevantes:**

| Arquivo | Quando Ler |
|---------|------------|
| `PROJECT_OVERVIEW.md` | Sempre - visão geral, stack, estrutura |
| `ARCHITECTURE.md` | Decisões arquiteturais, padrões, segurança |
| `BACKEND_GUIDE.md` | Desenvolvimento backend, módulos, middlewares |
| `FRONTEND_GUIDE.md` | Desenvolvimento frontend, hooks, componentes |
| `DATABASE.md` | Schema Prisma, migrações, queries, seeds |
| `AUTHENTICATION.md` | JWT, refresh tokens, middlewares de auth |
| `STORAGE.md` | Abstração de storage, upload, streaming |
| `API_ENDPOINTS.md` | Documentação completa da API REST |
| `THEMING.md` | Sistema de temas light/dark |
| `DOCKER.md` | Docker Compose dev/prod, builds, nginx |
| `DEVELOPMENT_WORKFLOW.md` | Git flow, commits, CI/CD, scripts |
| `DEPLOYMENT.md` | Deploy produção, SSL, backup, monitoramento |

---

## 🔄 Fluxo de Trabalho Obrigatório

### Para TODAS as tarefas (features, fixes, refactors):

```mermaid
graph TD
    A[Iniciar Tarefa] --> B{Ler documentação<br/>relacionada}
    B --> C[Verificar se já existe<br/>implementação similar]
    C --> D[Criar branch feature/fix]
    D --> E[Implementar seguindo<br/>padrões do projeto]
    E --> F[Escrever/Atualizar testes]
    F --> G[Atualizar documentação<br/>afetada]
    G --> H[Typecheck + Lint + Build]
    I[Testes passam?] --> H
    H --> I{Validação completa?}
    I -->|Sim| J[Commit + Push]
    I -->|Não| E
    J --> K[Abrir PR para develop]
    K --> L[Code Review]
    L --> M[Merge → develop]
```

### Checklist Pré-Commit (OBRIGATÓRIO)
- [ ] `npm run typecheck` - TypeScript sem erros
- [ ] `npm run lint` - ESLint passa
- [ ] `npm run format:check` - Prettier formatado
- [ ] `npm test` - Testes passam
- [ ] `npm run build` - Build de produção funciona
- [ ] Documentação atualizada (API_ENDPOINTS.md, DATABASE.md, etc.)
- [ ] Migração Prisma criada se alterou schema
- [ ] `.env.example` atualizado se novas variáveis

---

## 🏗️ Padrões de Código

### Backend (Express + TypeScript)

#### Estrutura de Módulo (OBRIGATÓRIA)
```
src/modules/<nome>/
├── <nome>.routes.ts      # Rotas + middlewares
├── <nome>.controller.ts  # Handlers HTTP
├── <nome>.service.ts     # Lógica de negócio
├── <nome>.repository.ts  # Prisma queries
├── <nome>.types.ts       # Types, DTOs, Interfaces
├── <nome>.validation.ts  # Schemas Zod
└── index.ts              # Export público
```

#### Regras
- ✅ **Sempre** use `asyncHandler` wrapper nos controllers
- ✅ **Sempre** valide com Zod (`validate(schema)` middleware)
- ✅ **Sempre** use `AppError` para erros controlados
- ✅ **Sempre** use Repository pattern (não Prisma direto no service)
- ✅ **Nunca** exponha `passwordHash` ou tokens em responses
- ✅ **Sempre** verifique permissões (owner, shared, public)
- ❌ **Não** use `any` - use `unknown` + type guards
- ❌ **Não** faça queries Prisma no controller

#### Exemplo de Service Correto
```typescript
// ✅ CORRETO
export class LessonService {
  async create(userId: string, courseId: string, data: CreateLessonDTO, videoFile?: Express.Multer.File) {
    // 1. Verifica permissão (owner ou shared com EDIT)
    const hasAccess = await this.checkEditPermission(userId, courseId);
    if (!hasAccess) throw new AppError('Sem permissão', 403);
    
    // 2. Upload via storage abstraction
    let videoUrl: string | undefined;
    if (videoFile) {
      videoUrl = await this.storage.saveFromPath(videoFile.path, `videos/${courseId}/${uuidv4()}.mp4`);
    }
    
    // 3. Cria via repository
    return this.repository.create({ courseId, ...data, videoUrl });
  }
}
```

### Frontend (React + TypeScript)

#### Estrutura de Componentes
```
components/
├── ui/           # Atômicos (Button, Input, Card, Modal)
├── layout/       # Header, Sidebar, ThemeToggle
├── forms/        # Formulários complexos
├── progress/     # VideoPlayer, ProgressRing, ContinueWatching
└── pages/        # Páginas roteadas
```

#### Regras
- ✅ **Sempre** use `useTheme()` e classes semânticas (`bg-bg-primary`, `text-text-primary`)
- ✅ **Sempre** use React Query (`useQuery`, `useMutation`) para data fetching
- ✅ **Sempre** tipagem estrita - evite `any`
- ✅ **Sempre** trate loading/error states
- ✅ **Sempre** use `queryKeys` centralizadas
- ✅ **Sempre** invalidade queries após mutations
- ✅ **Sempre** teste responsividade (mobile, tablet, desktop)
- ✅ **Sempre** teste tema light/dark
- ❌ **Não** faça fetch direto com axios - use services
- ❌ **Não** use `localStorage` direto para auth - use `AuthContext`
- ❌ **Não** hardcode cores - use CSS variables

#### Exemplo de Hook Correto
```typescript
// ✅ CORRETO
export const useCourseProgress = (courseId: string) => useQuery({
  queryKey: queryKeysProgress.courseProgress(courseId),
  queryFn: () => progressService.getCourseProgress(courseId),
  enabled: !!courseId,
  staleTime: 30000,
});
```

---

## 🗄️ Banco de Dados (Prisma)

### Regras de Migração
- ✅ **Sempre** `npx prisma migrate dev --name descricao` em dev
- ✅ **Sempre** revise o SQL gerado em `prisma/migrations/*/migration.sql`
- ✅ **Sempre** teste rollback localmente
- ✅ **Sempre** atualize `prisma/seed.ts` se necessário
- ❌ **Nunca** edite migrações já aplicadas
- ❌ **Nunca** use `db push` em produção

### Convenções de Schema
- `snake_case` no banco (`@@map("table_name")`)
- `camelCase` no Prisma model
- UUID para IDs (`@default(uuid())`)
- Índices compostos para queries frequentes
- `onDelete: Cascade` apenas onde semânticamente correto

---

## 🔐 Autenticação e Segurança

### Regras Obrigatórias
- ✅ Access Token: 15min, JWT HS256, header `Authorization: Bearer`
- ✅ Refresh Token: 7d, httpOnly cookie, **rotation + reuse detection**
- ✅ Bcrypt cost 12 para senhas
- ✅ Rate limiting: 5 req/min em `/auth/*`, 100 req/15min global
- ✅ Helmet + CORS configurado apenas para frontend
- ✅ Validação Zod em **todas** entradas (body, query, params)
- ✅ Sanitização de nomes de arquivo no upload

### Middleware de Auth
```typescript
// SEMPRE use authMiddleware em rotas protegidas
router.use('/courses', authMiddleware, courseRoutes);
router.use('/lessons', authMiddleware, lessonRoutes);
router.use('/progress', authMiddleware, progressRoutes);

// Rotas públicas: APENAS /auth/login, /auth/register, /auth/refresh
```

---

## 📤 Storage e Upload

### Abstração Obrigatória
```typescript
// SEMPRE use getStorageProvider()
const storage = getStorageProvider();
const url = await storage.saveFromPath(tempFilePath, key, { contentType });
```

### Configuração por Ambiente
| Ambiente | STORAGE_TYPE | Configuração |
|----------|--------------|--------------|
| Dev | `local` | `./uploads`, entregue pela API autenticada |
| Prod Local | `local` | `/var/app/uploads`, Nginx encaminha API, nunca expõe uploads |
| Prod Cloud | `s3` | S3/MinIO com credenciais no `.env` |

---

## 🎨 Temas (Light/Dark)

### Regras
- ✅ **Sempre** use CSS variables (`var(--color-bg-primary)`)
- ✅ **Sempre** teste ambos os temas
- ✅ **Sempre** use `darkMode: 'class'` no Tailwind
- ✅ Script anti-FOUC no `index.html` (inline no `<head>`)
- ❌ **Nunca** hardcode cores (`bg-white`, `text-gray-900`)

### Classes Semânticas Tailwind
```tsx
// ✅ CORRETO
<div className="bg-bg-primary text-text-primary border-border">
<button className="bg-primary text-primary-on hover:bg-primary-hover">

// ❌ ERRADO
<div className="bg-white text-gray-900 border-gray-200">
<button className="bg-blue-500 text-white hover:bg-blue-600">
```

---

## 🐳 Docker

### Desenvolvimento
```bash
docker-compose up -d --build
# Hot reload ativo via volumes
```

### Produção
```bash
docker-compose -f docker-compose.prod.yml up -d --build
# Multi-stage builds, Nginx reverse proxy, SSL
```

### Regras
- ✅ `node_modules` em volume anonimo (preserva cache container)
- ✅ Health checks em todos os serviços
- ✅ Non-root user nas imagens de produção
- ✅ Resource limits (memory) definidos

---

## 🧪 Testes

### Estrutura
```
tests/
├── unit/           # Services, utils, helpers
├── integration/    # API endpoints, database
├── e2e/            # Fluxos completos (Playwright)
└── components/     # React components (RTL)
```

### Cobertura Mínima
- Services: 80%+
- Controllers: 70%+
- Components: 60%+
- Utils/Helpers: 90%+

### Comandos
```bash
npm test           # Unit/contrato
npm run test:integration # Backend: PostgreSQL descartável via Docker
npm run test:watch # Watch mode
npm run test:coverage # Com relatório
```

---

## 📝 Git e Commits

### Branch Naming
```
feature/<descricao-curta>     # Nova funcionalidade
fix/<descricao-curta>         # Correção de bug
refactor/<descricao-curta>    # Refatoração
chore/<descricao-curta>       # Manutenção
docs/<descricao-curta>        # Documentação
```

### Commit Message (Conventional Commits)
```
<type>(<scope>): <description>

[body]

[footer]

Types: feat, fix, docs, style, refactor, test, chore, perf, ci, build
Scopes: auth, courses, lessons, progress, shares, users, ui, config, docker, db
```

### Exemplos
```
feat(progress): add video position tracking with debounced save
fix(auth): handle refresh token rotation on reuse detection
refactor(storage): extract S3 provider implementation
docs(api): update endpoints for lesson progress tracking
```

---

## 🔄 Atualização de Documentação (OBRIGATÓRIO)

**Sempre que fizer mudanças, atualize:**

| Mudança | Arquivos para Atualizar |
|---------|------------------------|
| Novo endpoint | `API_ENDPOINTS.md` |
| Schema Prisma | `DATABASE.md` (schema + queries + migração) |
| Novo módulo backend | `BACKEND_GUIDE.md` (estrutura + exemplo) |
| Novo hook/service frontend | `FRONTEND_GUIDE.md` |
| Nova variável de ambiente | `.env.example` (raiz, backend, frontend) |
| Nova regra de negócio | `PROJECT_OVERVIEW.md` + `ARCHITECTURE.md` |
| Mudança no Docker | `DOCKER.md` + `DEPLOYMENT.md` |
| Nova feature de UI | `THEMING.md` + `FRONTEND_GUIDE.md` |
| Mudança de auth | `AUTHENTICATION.md` |
| Mudança de storage | `STORAGE.md` |

### Template de Atualização
```markdown
## 📝 Versionamento

| Versão | Data | Descrição | Autor |
|--------|------|-----------|-------|
| 1.1.0 | 2026-11-28 | Add progress tracking (lesson/video position, course completion) | @agent |
```

---

## 🚨 Checklist de Code Review

### Backend
- [ ] Tipos TypeScript corretos (sem `any`)
- [ ] Validação Zod em todas entradas
- [ ] Tratamento de erros com `AppError`
- [ ] Permissões verificadas (owner/shared/public)
- [ ] Queries Prisma otimizadas (select, include, índices)
- [ ] Transações onde necessário
- [ ] Testes unitários para service
- [ ] Documentação da API atualizada

### Frontend
- [ ] TypeScript strict mode
- [ ] React Query para data fetching
- [ ] Loading/Error states tratados
- [ ] Responsivo (mobile-first)
- [ ] Tema light/dark funcionando
- [ ] Acessibilidade (ARIA, labels, focus)
- [ ] Componentes reutilizáveis (não duplicados)
- [ ] Testes de componente

### Geral
- [ ] Build passa (`npm run build`)
- [ ] Lint passa (`npm run lint`)
- [ ] Typecheck passa (`npm run typecheck`)
- [ ] Testes passam (`npm test`)
- [ ] Documentação atualizada
- [ ] Migração Prisma se aplicável
- [ ] `.env.example` atualizado

---

## 📋 Checklist de Deploy

- [ ] `JWT_SECRET` e `JWT_REFRESH_SECRET` únicos e fortes (32+ chars)
- [ ] `DB_PASSWORD` forte
- [ ] `FRONTEND_URL` correto (CORS)
- [ ] SSL/TLS configurado (Nginx + Certbot)
- [ ] Health checks passando
- [ ] Backup automático do PostgreSQL
- [ ] Logs estruturados (JSON)
- [ ] Monitoramento configurado
- [ ] Rate limiting ajustado para produção

---

## 🆘 Troubleshooting Comum

| Problema | Solução |
|----------|---------|
| Prisma Client não gerado | `npx prisma generate` |
| Migração falha | Verificar SQL, testar rollback, corrigir schema |
| Hot reload não funciona | Verificar volumes no docker-compose.yml |
| CORS error | Verificar `FRONTEND_URL` no backend |
| Refresh token não funciona | Verificar cookie httpOnly, sameSite, secure |
| Upload falha arquivo grande | Verificar `client_max_body_size` no Nginx + `MAX_FILE_SIZE` no backend |
| Tema não persiste | Verificar script anti-FOUC no index.html |
| Build falha no Docker | Verificar multi-stage, .dockerignore, cache |

---

## 📞 Contatos e Escalação

| Área | Responsável |
|------|-------------|
| Arquitetura/Decisões técnicas | Tech Lead |
| Backend/API | Backend Team |
| Frontend/UI | Frontend Team |
| Database/Migrações | DBA / Backend |
| DevOps/Docker/Deploy | DevOps |
| Segurança/Auth | Security Team |

---

## 📌 Lembretes Finais para Agentes

1. **LEIA** a documentação relevante ANTES de codificar
2. **SIGA** os padrões estabelecidos (não reinvente a roda)
3. **TESTE** localmente antes de commitar
4. **ATUALIZE** a documentação JUNTO com o código
5. **COMUNIQUE** decisões técnicas significativas
6. **NÃO QUEBRE** o build principal (`develop`/`main`)
7. **USE** as abstrações existentes (storage, auth, database)
8. **PENSE** em performance, segurança e manutenibilidade
9. **DOCUMENTE** decisões não óbvias no código (comentários) e nos .md
10. **REVISE** seu próprio código antes de pedir review

---

> **Última atualização**: 2026-11-28  
> **Versão**: 1.1.0 (com progress tracking)  
> **Próxima revisão**: A cada release ou mudança arquitetural significativa

## Continuidade obrigatória
Leia docs/PROGRESSO.md, docs/ROADMAP.md, docs/DECISOES-TECNICAS.md, docs/VALIDACAO.md e AUDITORIA.md. Produto pessoal. Não executar migrações em banco persistente, merge ou deploy sem aprovação explícita. PR #2 é draft enquanto gates não forem executados. As referências originais são guia de produto, não autorização para reescrever a stack. Não usar seed em dados pessoais.

### Gates obrigatórios de estabilização
Usar Node 22 (>=22.12), npm ci com locks versionados, Prisma Client gerado antes do typecheck, lint, Prettier, unitários, build, request specs em banco efêmero, `npm audit --omit=dev --audit-level=high` e `npm audit --audit-level=high` nos dois workspaces. Não enfraquecer gates para aprovar CI; registrar o SHA e resultados reais. CI verde não substitui homologação visual, de storage ou produção. Não reintroduzir Storybook sem necessidade real.
