# Backend Dockerfile - Multi-stage para desenvolvimento e produção

# ==========================================
# Stage 1: Base
# ==========================================
FROM node:22-alpine AS base

# Instalar dependências do sistema para Prisma e Sharp
RUN apk add --no-cache \
    openssl \
    libc6-compat \
    python3 \
    make \
    g++

WORKDIR /app

# ==========================================
# Stage 2: Development
# ==========================================
FROM base AS development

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

# ==========================================
# Stage 3: Builder (Production)
# ==========================================
FROM base AS builder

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
# Stage 4: Production Dependencies
# ==========================================
FROM base AS deps

COPY package*.json ./
COPY prisma ./prisma/

# Instalar APENAS dependências de produção
RUN PRISMA_SKIP_POSTINSTALL_GENERATE=true npm ci --omit=dev

# ==========================================
# Stage 5: Runner (Final)
# ==========================================
FROM node:22-alpine AS runner

RUN apk add --no-cache openssl libc6-compat

# Criar usuário não-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Copiar dependências de produção
COPY --from=deps --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/node_modules/.prisma ./node_modules/.prisma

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
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/api/v1/health || exit 1

CMD ["node", "dist/server.js"]