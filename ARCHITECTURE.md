# Arquitetura e Decisões Técnicas

## 🎯 Princípios Arquiteturais

| Princípio | Descrição |
|-----------|-----------|
| **Separação de responsabilidades** | Backend e frontend independentes, comunicam via REST API |
| **Modularidade** | Código organizado em módulos por domínio (auth, courses, lessons, shares) |
| **Inversão de dependência** | Interfaces/abstrações para storage, database, auth |
| **Single Responsibility** | Cada arquivo/classe tem uma responsabilidade clara |
| **DRY + KISS** | Evitar duplicação, preferir soluções simples |
| **Type Safety** | TypeScript strict mode em todo projeto |
| **Testabilidade** | Código desacoplado, fácil de mockar |

---

## 🏛️ Padrões Adotados

### Backend - Express + TypeScript

```
src/
├── config/           # Configurações centralizadas (env, db, jwt, storage)
├── modules/          # Módulos de domínio (cada um: routes, controller, service, repository, types)
├── middlewares/      # Middlewares globais (auth, error, validation, rate-limit)
├── routes.ts         # Registro centralizado de rotas
├── app.ts            # Setup do Express (middlewares globais, rotas, error handler)
├── server.ts         # Entry point (listen, graceful shutdown)
└── utils/            # Helpers, storage abstraction, constants
```

**Padrão Module (cada módulo):**
```
modules/auth/
├── auth.routes.ts       # Definição das rotas do módulo
├── auth.controller.ts   # Handlers HTTP (req/res)
├── auth.service.ts      # Lógica de negócio
├── auth.repository.ts   # Acesso a dados (Prisma)
├── auth.types.ts        # Types/DTS/Interfaces do módulo
├── auth.validation.ts   # Schemas Zod/Joi
└── index.ts             # Export público do módulo
```

### Frontend - React + Vite + TypeScript

```
src/
├── components/       # Componentes reutilizáveis (ui, layout, forms)
├── pages/            # Páginas/telas (roteadas)
├── contexts/         # Context API providers (Auth, Theme)
├── hooks/            # Custom hooks (useAuth, useCourses, etc.)
├── services/         # Camada de API (axios instances, endpoints)
├── styles/           # CSS global, variáveis, temas
├── types/            # Types compartilhados (API, domain)
└── utils/            # Helpers, formatters, validators
```

---

## 🔐 Segurança

| Camada | Medida |
|--------|--------|
| **Autenticação** | JWT HS256, access token 15min, refresh token 7d (httpOnly cookie) |
| **Senhas** | bcrypt cost 12 |
| **Rate Limiting** | express-rate-limit (100 req/15min global, 5 req/min auth) |
| **CORS** | Configurado para origem do frontend apenas |
| **Helmet** | Headers de segurança padrão |
| **Validação** | Zod em todas entradas (body, query, params) |
| **Sanitização** | XSS protection via helmet + validação estrita |
| **Upload** | Validação MIME type, tamanho máximo, nomes seguros |

---

## 📦 Storage Abstraction

```typescript
// Interface única para storage
interface StorageProvider {
  save(file: Buffer, key: string, options?: SaveOptions): Promise<string>;
  delete(key: string): Promise<void>;
  getUrl(key: string): string;
  getSignedUrl?(key: string, expiresIn: number): Promise<string>;
}

// Implementações
- LocalStorageProvider  (desenvolvimento, produção simples)
- S3StorageProvider     (produção escalável, MinIO compatible)
- Factory: getStorageProvider() baseado em env STORAGE_TYPE
```

**Estrutura de pastas (local):**
```
uploads/
├── videos/
│   └── {courseId}/
│       └── {uuid}.mp4
├── thumbnails/
│   └── {courseId}/
│       └── {uuid}.webp
└── avatars/
    └── {userId}/
        └── {uuid}.webp
```

---

## 🗄️ Banco de Dados - Prisma

**Por que Prisma?**
- Type-safe database access
- Migrações versionadas
- Prisma Studio para debug
- Boa performance com connection pooling

**Connection Pool:**
```typescript
// prisma/client.ts
const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL }},
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Para serverless/edge: usar @prisma/extension-accelerate ou connection pool externo (PgBouncer)
```

---

## 🔄 Fluxo de Requisição (Backend)

```
Request
  │
  ▼
┌─────────────────┐
│  Global Middlewares         │
│  - helmet, cors             │
│  - express.json()           │
│  - rateLimiter              │
│  - requestId (correlation)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Router (routes.ts)       │
│  /api/v1/...              │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Module Routes          │
│  (auth, courses, etc)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Controller             │
│  - validação (Zod)      │
│  - extrai dados         │
│  - chama Service        │
│  - formata resposta     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Service                │
│  - lógica de negócio    │
│  - transações           │
│  - orquestra Repository │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Repository             │
│  - Prisma queries       │
│  - mapeamento DB↔Domain │
└────────┬────────┘
         │
         ▼
   Database / Storage
```

---

## 🎨 Frontend - Estado e Data Fetching

### Estado Global (Context API)
```
AuthContext
  - user: User | null
  - accessToken: string | null
  - login(credentials)
  - register(data)
  - logout()
  - refreshToken()
  - isAuthenticated: boolean

ThemeContext
  - theme: 'light' | 'dark'
  - toggleTheme()
  - initFromLocalStorage()
```

### Data Fetching (Custom Hooks + Axios)
```typescript
// services/api.ts - Axios instance com interceptors
const api = axios.create({ baseURL: '/api/v1' });

// Request interceptor: injeta access token (mantido apenas em memória via tokenStore)
// Response interceptor: 401 -> tenta refresh (cookie httpOnly) -> retry original

// hooks/useCourses.ts
export function useCourses() {
  return useQuery({
    queryKey: ['courses'],
    queryFn: coursesService.list,
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: coursesService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['courses'] }),
  });
}
```

---

## 🐳 Docker - Multi-stage Builds

### Backend
```dockerfile
# Dockerfile (dev)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 3001
CMD ["npm", "run", "dev"]

# Dockerfile.prod (multi-stage)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
EXPOSE 3001
CMD ["node", "dist/server.js"]
```

### Frontend
```dockerfile
# Dockerfile (dev)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host"]

# Dockerfile.prod (nginx)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 📝 Convenções de Código

### TypeScript
- `strict: true` no tsconfig
- Interfaces para contratos públicos, types para internos
- Evitar `any` - usar `unknown` + type guards
- Generics em utilities/repositories

### Naming
| Tipo | Convenção | Exemplo |
|------|-----------|---------|
| Arquivos | kebab-case | `auth.service.ts` |
| Classes | PascalCase | `AuthService` |
| Interfaces | PascalCase + I prefixo opcional | `IStorageProvider` |
| Types | PascalCase | `UserResponse` |
| Funções/Variáveis | camelCase | `getUserById` |
| Constantes | UPPER_SNAKE_CASE | `MAX_FILE_SIZES` |
| Enums | PascalCase singular | `Role` |

### Git Commits (Conventional Commits)
```
<type>(<scope>): <description>

[body]

[footer]

Types: feat, fix, docs, style, refactor, test, chore, perf
Scopes: auth, courses, lessons, shares, users, ui, config, docker
```

Exemplos:
```
feat(auth): add refresh token rotation
fix(courses): handle cascade delete on course removal
docs(api): update endpoints documentation
refactor(storage): extract S3 provider implementation
```

---

## 🔍 Observabilidade (Futuro)

| Item | Ferramenta Sugerida |
|------|---------------------|
| Logs estruturados | pino + pino-pretty |
| Métricas | Prometheus + Grafana |
| Tracing | OpenTelemetry + Jaeger |
| Error tracking | Sentry |
| Health checks | `/health` endpoint (liveness/readiness) |

---

## 📋 Checklist de Qualidade (PR)

- [ ] TypeScript compila sem erros (`npm run typecheck`)
- [ ] ESLint passa (`npm run lint`)
- [ ] Prettier formatado (`npm run format:check`)
- [ ] Testes unitários passam (`npm test`)
- [ ] Build de produção funciona (`npm run build`)
- [ ] Docker build funciona (`docker build`)
- [ ] Migrações Prisma aplicadas (`npx prisma migrate deploy`)
- [ ] Variáveis de ambiente documentadas no `.env.example`
- [ ] README atualizado se necessário