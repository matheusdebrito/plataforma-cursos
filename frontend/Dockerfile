# Frontend Dockerfile - Multi-stage para desenvolvimento e produção

# ==========================================
# Stage 1: Base
# ==========================================
FROM node:22-alpine AS base

WORKDIR /app

# ==========================================
# Stage 2: Development
# ==========================================
FROM base AS development

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]

# ==========================================
# Stage 3: Builder (Production)
# ==========================================
FROM base AS builder

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

# ==========================================
# Stage 4: Production (Nginx)
# ==========================================
FROM nginx:alpine AS runner

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]