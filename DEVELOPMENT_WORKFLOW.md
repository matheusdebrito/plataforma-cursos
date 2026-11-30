# Workflow de Desenvolvimento

## 🌿 Git Flow

### Branches

| Branch | Propósito | Proteção |
|--------|-----------|----------|
| `main` | Produção (releases) | ✅ Protected, PR required |
| `develop` | Integração contínua | ✅ Protected, PR required |
| `feature/*` | Novas funcionalidades | - |
| `fix/*` | Correções de bugs | - |
| `refactor/*` | Refatorações | - |
| `hotfix/*` | Correções urgentes em prod | - |
| `release/*` | Preparação de release | - |

### Fluxo Padrão

```mermaid
graph LR
    A[main] --> B[develop]
    B --> C[feature/nova-funcionalidade]
    C --> D[PR → develop]
    D --> B
    B --> E[release/v1.2.0]
    E --> F[PR → main]
    F --> A
    A --> G[Tag v1.2.0]
    G --> H[Deploy]
    H --> I[Hotfix se necessário]
    I --> A
```

### Comandos

```bash
# Nova feature
git checkout develop
git pull origin develop
git checkout -b feature/cursos-compartilhamento

# Trabalhar...
git add .
git commit -m "feat(courses): add course sharing with permissions"

# Push e PR
git push origin feature/cursos-compartilhamento
# Abrir PR: feature/cursos-compartilhamento → develop

# Após merge no develop
git checkout develop
git pull origin develop
git branch -d feature/cursos-compartilhamento
```

---

## 📝 Commits (Conventional Commits)

### Formato
```
<type>(<scope>): <description>

[body]

[footer]
```

### Types
| Type | Descrição |
|------|-----------|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `docs` | Documentação |
| `style` | Formatação (prettier, etc) |
| `refactor` | Refatoração sem mudança de comportamento |
| `test` | Testes |
| `chore` | Manutenção (deps, config, build) |
| `perf` | Performance |
| `ci` | CI/CD |
| `build` | Build system |

### Scopes (Backend)
`auth`, `users`, `courses`, `lessons`, `shares`, `storage`, `config`, `middleware`, `db`

### Scopes (Frontend)
`ui`, `pages`, `hooks`, `services`, `contexts`, `components`, `styles`, `types`, `routing`

### Exemplos
```bash
# Feature
git commit -m "feat(courses): add course sharing with view/edit permissions"

# Fix
git commit -m "fix(auth): handle refresh token rotation on reuse detection"

# Refactor
git commit -m "refactor(storage): extract S3 provider implementation"

# Docs
git commit -m "docs(api): update endpoints documentation for lessons"

# Chore
git commit -m "chore(deps): update prisma to 5.10.0"
```

---

## 🔀 Pull Requests

### Template (.github/pull_request_template.md)
```markdown
## 📋 Descrição
<!-- Descreva o que foi feito -->

## 🎯 Tipo de Mudança
- [ ] Bug fix
- [ ] Nova feature
- [ ] Breaking change
- [ ] Refatoração
- [ ] Documentação

## ✅ Checklist
- [ ] TypeScript compila sem erros (`npm run typecheck`)
- [ ] ESLint passa (`npm run lint`)
- [ ] Prettier formatado (`npm run format:check`)
- [ ] Testes passam (`npm test`)
- [ ] Build de produção funciona (`npm run build`)
- [ ] Docker build funciona
- [ ] Migrações Prisma aplicadas (se houver)
- [ ] Variáveis de ambiente documentadas no `.env.example`
- [ ] Documentação atualizada (API_ENDPOINTS.md, etc)

## 🧪 Como Testar
1. Passo 1
2. Passo 2
3. Resultado esperado

## 📸 Screenshots (se UI)
<!-- Adicionar screenshots -->

## 🔗 Issues Relacionadas
Closes #123
```

### Regras de PR
- ✅ Título segue Conventional Commits
- ✅ Descrição clara do que e por que
- ✅ Tests passam no CI
- ✅ Code review aprovado (mín 1 reviewer)
- ✅ Sem conflitos com `develop`
- ✅ Branch atualizada com `develop` antes do merge

---

## 🔄 CI/CD (GitHub Actions)

### .github/workflows/ci.yml
```yaml
name: CI

on:
  push:
    branches: [develop, main]
  pull_request:
    branches: [develop, main]

env:
  NODE_VERSION: '20'

jobs:
  # ==========================================
  # Lint & Typecheck
  # ==========================================
  lint-and-typecheck:
    name: Lint & Typecheck
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
        working-directory: ./backend
      
      - name: Install dependencies
        run: npm ci
        working-directory: ./frontend
      
      - name: Typecheck Backend
        run: npm run typecheck
        working-directory: ./backend
      
      - name: Typecheck Frontend
        run: npm run typecheck
        working-directory: ./frontend
      
      - name: Lint Backend
        run: npm run lint
        working-directory: ./backend
      
      - name: Lint Frontend
        run: npm run lint
        working-directory: ./frontend
      
      - name: Format Check Backend
        run: npm run format:check
        working-directory: ./backend
      
      - name: Format Check Frontend
        run: npm run format:check
        working-directory: ./frontend

  # ==========================================
  # Testes
  # ==========================================
  test:
    name: Tests
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: plataforma_cursos_test
          POSTGRES_USER: app
          POSTGRES_PASSWORD: test
        ports: 5432:5432
        options: >-
          --health-cmd "pg_isready -U app"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install Backend
        run: npm ci
        working-directory: ./backend
      
      - name: Install Frontend
        run: npm ci
        working-directory: ./frontend
      
      - name: Generate Prisma Client
        run: npx prisma generate
        working-directory: ./backend
        env:
          DATABASE_URL: postgresql://app:test@localhost:5432/plataforma_cursos_test
      
      - name: Run Migrations
        run: npx prisma migrate deploy
        working-directory: ./backend
        env:
          DATABASE_URL: postgresql://app:test@localhost:5432/plataforma_cursos_test
      
      - name: Test Backend
        run: npm test
        working-directory: ./backend
        env:
          DATABASE_URL: postgresql://app:test@localhost:5432/plataforma_cursos_test
          JWT_SECRET: test-secret-min-32-characters-long
          JWT_REFRESH_SECRET: test-refresh-secret-min-32-characters-long
      
      - name: Test Frontend
        run: npm test
        working-directory: ./frontend

  # ==========================================
  # Build
  # ==========================================
  build:
    name: Build
    runs-on: ubuntu-latest
    needs: [lint-and-typecheck, test]
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Build Backend
        run: |
          npm ci
          npm run build
        working-directory: ./backend
      
      - name: Build Frontend
        run: |
          npm ci
          npm run build
        working-directory: ./frontend
        env:
          VITE_API_URL: /api/v1

  # ==========================================
  # Docker Build (apenas main/develop)
  # ==========================================
  docker:
    name: Docker Build
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/develop'
    steps:
      - uses: actions/checkout@v4
      
      - name: Build Backend Image
        run: docker build -t plataforma-cursos-backend:test ./backend
      
      - name: Build Frontend Image
        run: docker build -t plataforma-cursos-frontend:test ./frontend
```

---

## 🏷️ Versionamento e Releases

### Semantic Versioning
```
MAJOR.MINOR.PATCH
  │      │      └── Patch: bug fixes, hotfixes
  │      └──────── Minor: novas features (backward compatible)
  └────────────── Major: breaking changes
```

### Tags
```bash
# Criar tag
git tag -a v1.2.0 -m "Release v1.2.0"
git push origin v1.2.0

# GitHub Release (via CLI)
gh release create v1.2.0 --generate-notes
```

### Changelog (CHANGELOG.md)
```markdown
# Changelog

## [1.2.0] - 2026-11-28
### Added
- Compartilhamento de cursos com permissões view/edit
- Player de vídeo com streaming (Range requests)
- Tema dark/light persistido

### Fixed
- Refresh token rotation em reuso detectado
- Upload de arquivos grandes (>100MB)

### Changed
- Migração para Prisma 5.10
- Atualização React 18.3

## [1.1.0] - 2026-11-15
### Added
- Autenticação JWT com refresh token
- CRUD de cursos e aulas
```

---

## 🛠️ Ferramentas de Desenvolvimento

### Husky (Git Hooks)
```json
// package.json (root ou cada app)
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "commit-msg": "commitlint -E HUSKY_GIT_PARAMS"
    }
  },
  "lint-staged": {
    "*.{ts,tsx,json,css,md}": ["prettier --write", "eslint --fix"],
    "*.{ts,tsx}": ["tsc --noEmit"]
  }
}
```

### Commitlint
```javascript
// commitlint.config.js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', [
      'feat', 'fix', 'docs', 'style', 'refactor', 
      'test', 'chore', 'perf', 'ci', 'build'
    ]],
    'scope-case': [2, 'always', 'lower-case'],
    'subject-case': [2, 'always', 'sentence-case'],
    'subject-empty': [2, 'never'],
    'header-max-length': [2, 'always', 100],
  },
};
```

### VS Code Settings (.vscode/settings.json)
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "files.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/.git": true
  },
  "search.exclude": {
    "**/node_modules": true,
    "**/dist": true
  }
}
```

### Extensões Recomendadas (.vscode/extensions.json)
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "bradlc.vscode-tailwindcss",
    "prisma.prisma",
    "vitest.explorer",
    "ms-azuretools.vscode-docker",
    "github.vscode-pull-request-github"
  ]
}
```

---

## 📋 Checklist Diário

### Início do Dia
- [ ] `git checkout develop && git pull`
- [ ] `docker-compose up -d` (se parado)
- [ ] Verificar se migrações pendentes: `npx prisma migrate status`
- [ ] Rodar testes: `npm test`

### Durante Desenvolvimento
- [ ] Commits pequenos e frequentes
- [ ] Testes escritos junto com código
- [ ] TypeScript sem erros (`npm run typecheck`)
- [ ] Lint limpo (`npm run lint`)

### Fim do Dia / Antes do PR
- [ ] `git rebase develop` (manter branch atualizada)
- [ ] Todos testes passam
- [ ] Build funciona (`npm run build`)
- [ ] Documentação atualizada
- [ ] `.env.example` atualizado se novas vars

---

## 🔧 Scripts Úteis (package.json root)

```json
{
  "scripts": {
    "dev": "concurrently \"npm:dev:backend\" \"npm:dev:frontend\"",
    "dev:backend": "cd backend && npm run dev",
    "dev:frontend": "cd frontend && npm run dev",
    "build": "npm run build:backend && npm run build:frontend",
    "build:backend": "cd backend && npm run build",
    "build:frontend": "cd frontend && npm run build",
    "test": "npm run test:backend && npm run test:frontend",
    "test:backend": "cd backend && npm test",
    "test:frontend": "cd frontend && npm test",
    "lint": "npm run lint:backend && npm run lint:frontend",
    "lint:backend": "cd backend && npm run lint",
    "lint:frontend": "cd frontend && npm run lint",
    "format": "npm run format:backend && npm run format:frontend",
    "format:backend": "cd backend && npm run format",
    "format:frontend": "cd frontend && npm run format",
    "typecheck": "npm run typecheck:backend && npm run typecheck:frontend",
    "db:generate": "cd backend && npx prisma generate",
    "db:migrate": "cd backend && npx prisma migrate dev",
    "db:studio": "cd backend && npx prisma studio",
    "db:seed": "cd backend && npx prisma db seed",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down",
    "docker:logs": "docker-compose logs -f",
    "prepare": "husky install"
  },
  "devDependencies": {
    "concurrently": "^8.2.0",
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0",
    "@commitlint/cli": "^19.0.0",
    "@commitlint/config-conventional": "^19.0.0"
  }
}
```

> Atualização PR #2: consulte docs/DECISOES-TECNICAS.md e docs/VALIDACAO.md para os contratos alterados e o estado de validação. Refresh por POST, mídia privada por GET /api/v1/media/lessons/:id e /api/v1/media/courses/:id (sessão HttpOnly + autorização), listagem com status/sort e GET /api/v1/courses/summary. Upload temporário e sem servir /uploads publicamente. A entrega está em draft, não homologada.
