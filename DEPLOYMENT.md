# Deploy - Produção

## 🎯 Visão Geral

| Componente | Tecnologia | Porta |
|------------|------------|-------|
| **Reverse Proxy** | Nginx | 80/443 |
| **Frontend** | Nginx (static) | 80 (interno) |
| **Backend** | Node.js (Express) | 3001 (interno) |
| **Database** | PostgreSQL 16 | 5432 (interno) |
| **SSL/TLS** | Let's Encrypt (Certbot) | 443 |

---

## 🏗️ Arquitetura de Produção

```
                    ┌─────────────────┐
                    │   Internet      │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   Nginx (SSL)   │
                    │   Port 80/443   │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
       ┌────────────┐ ┌────────────┐ ┌────────────┐
       │  Frontend  │ │  Backend   │ │  PostgreSQL │
       │  (Nginx)   │ │  (Node.js) │ │  (Docker)  │
       │  Port 80   │ │  Port 3001 │ │  Port 5432 │
       └────────────┘ └────────────┘ └────────────┘
```

---

## 📋 Checklist Pré-Deploy

### Secrets e Configuração
- [ ] `JWT_SECRET` - 32+ chars aleatórios (`openssl rand -base64 32`)
- [ ] `JWT_REFRESH_SECRET` - 32+ chars diferente do acima
- [ ] `DB_PASSWORD` - Senha forte PostgreSQL
- [ ] `FRONTEND_URL` - `https://meudominio.com`
- [ ] `STORAGE_TYPE` - `local` ou `s3`
- [ ] Credenciais S3/MinIO (se aplicável)
- [ ] `PGADMIN_EMAIL` / `PGADMIN_PASSWORD` (se usar pgAdmin)

### Domínio e SSL
- [ ] Domínio configurado (A record → IP do servidor)
- [ ] Certbot/Let's Encrypt configurado
- [ ] Renovação automática de certificado testada

### Infraestrutura
- [ ] Servidor com Docker + Docker Compose instalado
- [ ] Portas 80, 443, 22 (SSH) abertas no firewall
- [ ] Swap configurado (mín 2GB)
- [ ] Backup automático do PostgreSQL agendado
- [ ] Log rotation configurado
- [ ] Monitoramento (Prometheus/Grafana/Sentry) - opcional

---

## 🐳 Docker Compose Produção

### docker-compose.prod.yml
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
      - ./backups:/backups  # Para scripts de backup
    networks:
      - plataforma-network
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 1G
        reservations:
          memory: 512M
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d plataforma_cursos"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 30s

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
      JWT_ACCESS_EXPIRY: 15m
      JWT_REFRESH_EXPIRY: 7d
      STORAGE_TYPE: ${STORAGE_TYPE:-local}
      UPLOAD_DIR: /app/uploads
      STORAGE_PUBLIC_URL: ${STORAGE_PUBLIC_URL}
      FRONTEND_URL: ${FRONTEND_URL}
      RATE_LIMIT_WINDOW_MS: 900000
      RATE_LIMIT_MAX_REQUESTS: 200
      # S3
      S3_ENDPOINT: ${S3_ENDPOINT}
      S3_REGION: ${S3_REGION}
      S3_ACCESS_KEY_ID: ${S3_ACCESS_KEY_ID}
      S3_SECRET_ACCESS_KEY: ${S3_SECRET_ACCESS_KEY}
      S3_BUCKET: ${S3_BUCKET}
      S3_PUBLIC_URL: ${S3_PUBLIC_URL}
    volumes:
      - uploads:/app/uploads
    networks:
      - plataforma-network
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 512M
        reservations:
          memory: 256M
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 10s
    depends_on:
      postgres:
        condition: service_healthy

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    container_name: plataforma-frontend-prod
    networks:
      - plataforma-network
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 128M
        reservations:
          memory: 64M
    depends_on:
      - backend

  nginx:
    image: nginx:alpine
    container_name: plataforma-nginx-prod
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/prod.conf:/etc/nginx/conf.d/default.conf:ro
      - ./certs:/etc/nginx/certs:ro
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
    networks:
      - plataforma-network
    restart: unless-stopped
    depends_on:
      - frontend
      - backend

volumes:
  postgres_data:
  uploads:

networks:
  plataforma-network:
    driver: bridge
```

---

## 🌐 Nginx Configuração (SSL + Reverse Proxy)

### nginx/prod.conf
```nginx
# Redirect HTTP -> HTTPS
server {
    listen 80;
    server_name meudominio.com www.meudominio.com;
    
    # Let's Encrypt challenge
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    # Redirect all other traffic to HTTPS
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# HTTPS Server
server {
    listen 443 ssl http2;
    server_name meudominio.com www.meudominio.com;

    # SSL Certificates (Let's Encrypt)
    ssl_certificate /etc/nginx/certs/live/meudominio.com/fullchain.pem;
    ssl_certificate_key /etc/nginx/certs/live/meudominio.com/privkey.pem;
    
    # SSL Security
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;

    # Gzip
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json application/manifest+json;

    # Frontend (React SPA)
    location / {
        proxy_pass http://frontend:80;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # SPA fallback handled by frontend nginx
    }

    # Backend API
    location /api/ {
        proxy_pass http://backend:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 90s;
        proxy_send_timeout 90s;
        
        # Para uploads grandes
        client_max_body_size 500M;
        proxy_request_buffering off;
    }

    # Health checks (não log)
    location /health {
        access_log off;
        proxy_pass http://backend:3001/health;
    }
    
    location /nginx-health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

---

## 🔐 SSL com Let's Encrypt (Certbot)

### Instalação e Configuração
```bash
# No servidor
sudo apt update && sudo apt install -y certbot

# Obter certificado (standalone - para na porta 80 temporariamente)
sudo certbot certonly --standalone -d meudominio.com -d www.meudominio.com

# Ou com nginx rodando (webroot)
sudo certbot certonly --webroot -w /var/www/certbot -d meudominio.com -d www.meudominio.com

# Verificar renovação automática
sudo certbot renew --dry-run

# Certificados ficam em: /etc/letsencrypt/live/meudominio.com/
```

### Renovação Automática (cron)
```bash
# Editar crontab root
sudo crontab -e

# Adicionar (renova às 3:00 AM todo dia)
0 3 * * * /usr/bin/certbot renew --quiet --post-hook "docker-compose -f /opt/plataforma-cursos/docker-compose.prod.yml restart nginx"
```

### Docker Volume para Certificados
```yaml
# No docker-compose.prod.yml
volumes:
  - ./certs:/etc/nginx/certs:ro
# OU montar diretamente do letsencrypt
  - /etc/letsencrypt:/etc/nginx/certs:ro
```

---

## 🗄️ Backup PostgreSQL

### Script de Backup (backup.sh)
```bash
#!/bin/bash
# /opt/plataforma-cursos/scripts/backup.sh

set -e

CONTAINER="plataforma-postgres-prod"
DB_NAME="plataforma_cursos"
DB_USER="app"
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
FILENAME="plataforma_cursos_${DATE}.sql.gz"
RETENTION_DAYS=30

echo "[$(date)] Iniciando backup..."

# Criar backup comprimido
docker exec -t ${CONTAINER} pg_dump -U ${DB_USER} -d ${DB_NAME} | gzip > ${BACKUP_DIR}/${FILENAME}

# Verificar se backup não está vazio
if [ ! -s "${BACKUP_DIR}/${FILENAME}" ]; then
    echo "ERRO: Backup vazio!"
    rm -f "${BACKUP_DIR}/${FILENAME}"
    exit 1
fi

echo "[$(date)] Backup salvo: ${FILENAME} ($(du -h ${BACKUP_DIR}/${FILENAME} | cut -f1))"

# Remover backups antigos
find ${BACKUP_DIR} -name "plataforma_cursos_*.sql.gz" -mtime +${RETENTION_DAYS} -delete

echo "[$(date)] Backup concluído."
```

### Cron para Backup Diário
```bash
# Crontab root
0 2 * * * /opt/plataforma-cursos/scripts/backup.sh >> /var/log/plataforma-backup.log 2>&1
```

### Restore
```bash
# Parar aplicação
docker-compose -f docker-compose.prod.yml stop backend frontend

# Restore
gunzip -c /backups/plataforma_cursos_20261128_020000.sql.gz | docker exec -i plataforma-postgres-prod psql -U app -d plataforma_cursos

# Subir aplicação
docker-compose -f docker-compose.prod.yml start backend frontend
```

---

## 🚀 Deploy Script

### deploy.sh
```bash
#!/bin/bash
# /opt/plataforma-cursos/deploy.sh

set -e

PROJECT_DIR="/opt/plataforma-cursos"
COMPOSE_FILE="docker-compose.prod.yml"

echo "=== Iniciando Deploy ==="
cd ${PROJECT_DIR}

# 1. Pull latest code
echo "1. Atualizando código..."
git pull origin main

# 2. Backup database (antes de migrações)
echo "2. Backup do banco..."
./scripts/backup.sh

# 3. Build novas imagens
echo "3. Building imagens..."
docker-compose -f ${COMPOSE_FILE} build --no-cache

# 4. Aplicar migrações (backend precisa estar rodando)
echo "4. Aplicando migrações..."
docker-compose -f ${COMPOSE_FILE} up -d postgres
sleep 10  # Aguardar postgres ready
docker-compose -f ${COMPOSE_FILE} run --rm backend npx prisma migrate deploy

# 5. Deploy zero-downtime (rolling update)
echo "5. Deploy rolling update..."
docker-compose -f ${COMPOSE_FILE} up -d --no-deps --build backend
sleep 5
docker-compose -f ${COMPOSE_FILE} up -d --no-deps --build frontend
sleep 3
docker-compose -f ${COMPOSE_FILE} up -d --no-deps --build nginx

# 6. Verificar saúde
echo "6. Verificando saúde..."
sleep 10
if curl -f -s https://meudominio.com/health > /dev/null; then
    echo "✅ Deploy bem-sucedido!"
else
    echo "❌ Health check falhou!"
    exit 1
fi

# 7. Limpar imagens antigas
echo "7. Limpando imagens antigas..."
docker image prune -f

echo "=== Deploy Concluído ==="
```

---

## 📊 Monitoramento e Logs

### Logs Estruturados (Backend)
```typescript
// utils/logger.ts
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV === 'development' 
    ? { target: 'pino-pretty', options: { colorize: true } }
    : undefined,
  formatters: {
    level: (label) => ({ level: label }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});
```

### Health Check Endpoint
```typescript
// app.ts
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version,
    environment: process.env.NODE_ENV,
  });
});
```

### Docker Logs
```bash
# Ver logs em tempo real
docker-compose -f docker-compose.prod.yml logs -f --tail=100 backend

# Logs do nginx
docker-compose -f docker-compose.prod.yml logs -f nginx

# Salvar logs em arquivo (json)
docker-compose -f docker-compose.prod.yml logs --no-color backend > backend.log
```

---

## 🔄 Rollback

### Rollback de Imagem
```bash
# Listar tags disponíveis
docker images plataforma-cursos-backend

# Rollback para tag anterior
docker-compose -f docker-compose.prod.yml up -d --no-deps \
  --build backend:tag-anterior

# Ou usar imagem específica
docker tag plataforma-cursos-backend:v1.1.0 plataforma-cursos-backend:latest
docker-compose -f docker-compose.prod.yml up -d --no-deps backend
```

### Rollback de Banco (Migração)
```bash
# Ver migrações aplicadas
docker-compose -f docker-compose.prod.yml exec backend npx prisma migrate status

# Rollback última migração (CUIDADO: perda de dados!)
docker-compose -f docker-compose.prod.yml exec backend npx prisma migrate reset --force
# Ou restaurar backup
```

---

## 📋 Checklist Pós-Deploy

- [ ] Health check passando: `curl https://meudominio.com/health`
- [ ] Frontend carrega: `https://meudominio.com`
- [ ] Login funciona
- [ ] Criação de curso funciona
- [ ] Upload de vídeo funciona
- [ ] Player de vídeo funciona (streaming)
- [ ] Compartilhamento funciona
- [ ] Tema dark/light funciona
- [ ] SSL válido (cadeado verde)
- [ ] Headers de segurança presentes
- [ ] Rate limiting funcionando
- [ ] Backup executou com sucesso
- [ ] Logs sem erros críticos
- [ ] Monitoramento alertando se down

---

## 🆘 Troubleshooting Comum

### Backend não conecta no Postgres
```bash
# Verificar se postgres está healthy
docker-compose -f docker-compose.prod.yml ps postgres

# Ver logs do postgres
docker-compose -f docker-compose.prod.yml logs postgres

# Testar conexão manual
docker-compose -f docker-compose.prod.yml exec backend \
  pg_isready -h postgres -U app -d plataforma_cursos
```

### Frontend não carrega (página branca)
```bash
# Verificar build
docker-compose -f docker-compose.prod.yml exec frontend ls -la /usr/share/nginx/html/

# Verificar nginx config
docker-compose -f docker-compose.prod.yml exec frontend nginx -t

# Ver logs nginx frontend
docker-compose -f docker-compose.prod.yml logs frontend
```

### SSL não funciona
```bash
# Verificar certificado
sudo certbot certificates

# Testar config nginx
docker-compose -f docker-compose.prod.yml exec nginx nginx -t

# Ver logs nginx
docker-compose -f docker-compose.prod.yml logs nginx
```

### Upload falha (arquivo grande)
```bash
# Verificar client_max_body_size no nginx
grep client_max_body_size /opt/plataforma-cursos/nginx/prod.conf

# Uploads de vídeo não têm limite de tamanho; confirme o Nginx
docker-compose -f docker-compose.prod.yml exec frontend nginx -T | grep client_max_body_size
```

---

## 📞 Contatos de Emergência

| Serviço | Contato |
|---------|---------|
| Servidor/Infra | DevOps Team |
| Domínio/DNS | Registro.br / Cloudflare |
| SSL | Let's Encrypt (auto) |
| Database Backup | Script automático (cron) |