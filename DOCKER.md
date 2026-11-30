# Docker - Desenvolvimento e Produção

## 🐳 Visão Geral

| Arquivo | Propósito |
|---------|-----------|
| `docker-compose.yml` | Desenvolvimento completo (hot reload) |
| `docker-compose.prod.yml` | Produção (builds otimizados) |
| `backend/Dockerfile` | Backend dev |
| `backend/Dockerfile.prod` | Backend prod (multi-stage) |
| `frontend/Dockerfile` | Frontend dev |
| `frontend/Dockerfile.prod` | Frontend prod (nginx) |

---

## 📋 docker-compose.yml (Desenvolvimento)

```yaml
version: '3.8'

services:
  # ==========================================
  # PostgreSQL 16
  # ==========================================
  postgres:
    image: postgres:16-alpine
    container_name: plataforma-postgres
    environment:
      POSTGRES_DB: plataforma_cursos
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD:-app_password}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-scripts:/docker-entrypoint-initdb.d  # Scripts init opcionais
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d plataforma_cursos"]
      interval: 5s
      timeout: 5s
      retries: 10
    networks:
      - plataforma-network

  # ==========================================
  # pgAdmin 4 (Interface Web para PostgreSQL)
  # ==========================================
  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: plataforma-pgadmin
    environment:
      PGADMIN_DEFAULT_EMAIL: ${PGADMIN_EMAIL:-admin@local.com}
      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD:-admin}
      PGADMIN_CONFIG_SERVER_MODE: 'False'
    volumes:
      - pgadmin_data:/var/lib/pgadmin
    ports:
      - "5050:80"
    depends_on:
      - postgres
    networks:
      - plataforma-network

  # ==========================================
  # Backend - Express + TypeScript
  # ==========================================
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
      target: development
    container_name: plataforma-backend
    environment:
      NODE_ENV: development
      PORT: 3001
      DATABASE_URL: postgresql://app:${DB_PASSWORD:-app_password}@postgres:5432/plataforma_cursos?schema=public
      JWT_SECRET: ${JWT_SECRET:-dev-secret-change-in-production-min-32-chars}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET:-dev-refresh-secret-change-in-production-min-32-chars}
      JWT_ACCESS_EXPIRY: 15m
      JWT_REFRESH_EXPIRY: 7d
      STORAGE_TYPE: local
      UPLOAD_DIR: /app/uploads
      STORAGE_PUBLIC_URL: http://localhost:3001/uploads
      MAX_FILE_SIZE: 524288000
      FRONTEND_URL: http://localhost:5173
      RATE_LIMIT_WINDOW_MS: 900000
      RATE_LIMIT_MAX_REQUESTS: 100
    volumes:
      - ./backend:/app
      - /app/node_modules  # Preserva node_modules do container
      - uploads:/app/uploads
    ports:
      - "3001:3001"
    depends_on:
      postgres:
        condition: service_healthy
    command: npm run dev
    networks:
      - plataforma-network
    develop:
      watch:
        - action: sync
          path: ./backend/src
          target: /app/src
        - action: rebuild
          path: ./backend/package.json

  # ==========================================
  # Frontend - React + Vite
  # ==========================================
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      target: development
    container_name: plataforma-frontend
    environment:
      VITE_API_URL: http://localhost:3001/api/v1
      VITE_APP_NAME: Plataforma de Cursos
    volumes:
      - ./frontend:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    depends_on:
      - backend
    command: npm run dev -- --host
    networks:
      - plataforma-network
    develop:
      watch:
        - action: sync
          path: ./frontend/src
          target: /app/src
        - action: rebuild
          path: ./frontend/package.json

  # ==========================================
  # (Opcional) MinIO para testar S3 local
  # ==========================================
  minio:
    image: minio/minio:latest
    container_name: plataforma-minio
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"   # API S3
      - "9001:9001"   # Console Web
    networks:
      - plataforma-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 30s
      timeout: 20s
      retries: 3

volumes:
  postgres_data:
  pgadmin_data:
  uploads:
  minio_data:

networks:
  plataforma-network:
    driver: bridge
```

---

## 🏗️ Backend Dockerfiles

### Dockerfile (Desenvolvimento)
```dockerfile
# backend/Dockerfile
FROM node:20-alpine

# Instalar dependências do sistema para Prisma e Sharp
RUN apk add --no-cache \
    openssl \
    libc6-compat \
    python3 \
    make \
    g++

WORKDIR /app

# Copiar package files primeiro (cache de layers)
COPY package*.json ./

# Instalar dependências
RUN npm ci

# Copiar código fonte
COPY . .

# Gerar Prisma Client
RUN npx prisma generate

# Expor porta
EXPOSE 3001

# Comando padrão (sobrescrito no docker-compose)
CMD ["npm", "run", "dev"]
```

### Dockerfile.prod (Multi-stage Produção)
```dockerfile
# backend/Dockerfile.prod
# ==========================================
# Stage 1: Builder
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copiar package files
COPY package*.json ./
COPY prisma ./prisma/

# Instalar TODAS as dependências (incluindo dev para build)
RUN npm ci

# Copiar código fonte
COPY . .

# Gerar Prisma Client
RUN npx prisma generate

# Build TypeScript
RUN npm run build

# ==========================================
# Stage 2: Production Dependencies
# ==========================================
FROM node:20-alpine AS deps

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

# Instalar APENAS dependências de produção
RUN npm ci --omit=dev

# Gerar Prisma Client
RUN npx prisma generate

# ==========================================
# Stage 3: Runner (Final)
# ==========================================
FROM node:20-alpine AS runner

# Criar usuário não-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Copiar dependências de produção
COPY --from=deps --chown=nodejs:nodejs /app/node_modules ./node_modules

# Copiar build
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nodejs:nodejs /app/package.json ./

# Criar diretório uploads
RUN mkdir -p uploads && chown -R nodejs:nodejs uploads

USER nodejs

EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

CMD ["node", "dist/server.js"]
```

---

## 🏗️ Frontend Dockerfiles

### Dockerfile (Desenvolvimento)
```dockerfile
# frontend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
```

### Dockerfile.prod (Nginx Multi-stage)
```dockerfile
# frontend/Dockerfile.prod
# ==========================================
# Stage 1: Builder
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Build de produção
RUN npm run build

# ==========================================
# Stage 2: Nginx
# ==========================================
FROM nginx:alpine AS runner

# Copiar build
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuração nginx personalizada
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf (Frontend Produção)
```nginx
# frontend/nginx.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Cache para assets estáticos
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # SPA fallback - todas as rotas para index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy para API backend (evita CORS)
    location /api/ {
        proxy_pass http://backend:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 90s;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}
```

---

## 🚀 docker-compose.prod.yml (Produção)

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: plataforma-postgres-prod
    environment:
      POSTGRES_DB: plataforma_cursos
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d plataforma_cursos"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - plataforma-network
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 1G
        reservations:
          memory: 512M

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    container_name: plataforma-backend-prod
    environment:
      NODE_ENV: production
      PORT: 3001
      DATABASE_URL: postgresql://app:${DB_PASSWORD}@postgres:5432/plataforma_cursos?schema=public
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      STORAGE_TYPE: ${STORAGE_TYPE:-local}
      UPLOAD_DIR: /app/uploads
      STORAGE_PUBLIC_URL: ${STORAGE_PUBLIC_URL}
      MAX_FILE_SIZE: 524288000
      FRONTEND_URL: ${FRONTEND_URL}
      # S3 (se aplicável)
      S3_ENDPOINT: ${S3_ENDPOINT}
      S3_REGION: ${S3_REGION}
      S3_ACCESS_KEY_ID: ${S3_ACCESS_KEY_ID}
      S3_SECRET_ACCESS_KEY: ${S3_SECRET_ACCESS_KEY}
      S3_BUCKET: ${S3_BUCKET}
      S3_PUBLIC_URL: ${S3_PUBLIC_URL}
    volumes:
      - uploads:/app/uploads
    ports:
      - "3001:3001"
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - plataforma-network
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 512M
        reservations:
          memory: 256M

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    container_name: plataforma-frontend-prod
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    networks:
      - plataforma-network
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 128M
        reservations:
          memory: 64M

  # (Opcional) Nginx Reverse Proxy para SSL/TLS
  # nginx:
  #   image: nginx:alpine
  #   volumes:
  #     - ./nginx/prod.conf:/etc/nginx/conf.d/default.conf
  #     - ./certs:/etc/nginx/certs
  #   ports:
  #     - "80:80"
  #     - "443:443"
  #   depends_on:
  #     - frontend
  #     - backend

volumes:
  postgres_data:
  uploads:

networks:
  plataforma-network:
    driver: bridge
```

---

## 📦 .env.example (Raiz do Projeto)

```env
# ==========================================
# Database
# ==========================================
DB_PASSWORD=senha_super_segura_aqui
PGADMIN_EMAIL=admin@meudominio.com
PGADMIN_PASSWORD=senha_pgadmin

# ==========================================
# JWT (GERAR COM: openssl rand -base64 32)
# ==========================================
JWT_SECRET=sua_chave_secreta_jwt_minimo_32_caracteres_aqui
JWT_REFRESH_SECRET=outra_chave_secreta_refresh_minimo_32_caracteres

# ==========================================
# Frontend/Backend URLs
# ==========================================
FRONTEND_URL=https://meudominio.com
# Para desenvolvimento local:
# FRONTEND_URL=http://localhost:5173

# ==========================================
# Storage
# ==========================================
STORAGE_TYPE=local  # ou s3
STORAGE_PUBLIC_URL=https://api.meudominio.com/uploads

# S3/MinIO (se STORAGE_TYPE=s3)
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_BUCKET=plataforma-cursos
S3_PUBLIC_URL=https://plataforma-cursos.s3.amazonaws.com
```

---

## 🛠️ Comandos Úteis

### Desenvolvimento
```bash
# Subir tudo
docker-compose up -d --build

# Ver logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Parar
docker-compose down

# Parar e remover volumes (CUIDADO: apaga banco!)
docker-compose down -v

# Rebuild apenas um serviço
docker-compose up -d --build backend

# Acessar container
docker-compose exec backend sh
docker-compose exec postgres psql -U app -d plataforma_cursos

# Prisma commands no container
docker-compose exec backend npx prisma migrate dev
docker-compose exec backend npx prisma studio
```

### Produção
```bash
# Build imagens
docker-compose -f docker-compose.prod.yml build

# Subir
docker-compose -f docker-compose.prod.yml up -d

# Ver logs
docker-compose -f docker-compose.prod.yml logs -f

# Deploy update (zero-downtime com 2+ replicas)
docker-compose -f docker-compose.prod.yml up -d --no-deps --build backend

# Backup banco
docker-compose -f docker-compose.prod.yml exec postgres pg_dump -U app plataforma_cursos > backup_$(date +%Y%m%d).sql
```

---

## 🔧 Troubleshooting

### Porta já em uso
```bash
# Verificar o que usa a porta
lsof -i :5432
lsof -i :3001
lsof -i :5173

# Matar processo
kill -9 <PID>
```

### Permissão negada em uploads
```bash
# No container backend
docker-compose exec backend chown -R nodejs:nodejs /app/uploads
```

### Prisma Client não gerado
```bash
docker-compose exec backend npx prisma generate
```

### Migrações não aplicadas
```bash
docker-compose exec backend npx prisma migrate deploy
```

### Hot reload não funciona
```yaml
# Verificar se volumes estão corretos no docker-compose.yml
volumes:
  - ./backend:/app
  - /app/node_modules  # Importante: preserva node_modules do container
```

---

## 📋 Checklist de Deploy

- [ ] `.env.production` configurado com secrets reais
- [ ] `JWT_SECRET` e `JWT_REFRESH_SECRET` únicos e fortes (32+ chars)
- [ ] `DB_PASSWORD` forte
- [ ] `FRONTEND_URL` correto (CORS)
- [ ] `STORAGE_TYPE` e credenciais S3 (se aplicável)
- [ ] SSL/TLS configurado (Nginx reverse proxy + Certbot/Let's Encrypt)
- [ ] Health checks passando
- [ ] Logs estruturados (JSON) para agregação
- [ ] Backup automático do PostgreSQL configurado
- [ ] Monitoramento (Prometheus/Grafana/Sentry)
- [ ] Rate limiting ajustado para produção

> Atualização PR #2: consulte docs/DECISOES-TECNICAS.md e docs/VALIDACAO.md para os contratos alterados e o estado de validação. Refresh por POST, mídia privada por GET /api/v1/media/lessons/:id e /api/v1/media/courses/:id (sessão HttpOnly + autorização), listagem com status/sort e GET /api/v1/courses/summary. Upload temporário e sem servir /uploads publicamente. A entrega está em draft, não homologada.
