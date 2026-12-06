# Documentação da API - Endpoints

## 📋 Base URL

| Ambiente | URL |
|----------|-----|
| Desenvolvimento | `http://localhost:3001/api/v1` |
| Produção | `https://api.meudominio.com/api/v1` |

---

## 🔐 Autenticação

Todas as rotas (exceto `/auth/login`, `/auth/register`, `/auth/refresh`) requerem:
```
Authorization: Bearer <access_token>
```

Refresh token é enviado via **httpOnly cookie** automaticamente.

---

## 📚 Endpoints

### 🔑 Auth

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| `POST` | `/auth/login` | ❌ | Login - retorna accessToken + seta refreshToken cookie |
| `POST` | `/auth/register` | ❌ | Registro - retorna accessToken + seta refreshToken cookie |
| `POST` | `/auth/refresh` | ❌ | Renovar access token (usa cookie refreshToken) |
| `GET` | `/auth/me` | ✅ | Dados do usuário logado |
| `POST` | `/auth/logout` | ✅ | Logout - revoga refresh token |
| `PUT` | `/auth/password` | ✅ | Alterar senha |

#### POST /auth/login
```json
// Request
{
  "login": "usuario",
  "password": "senha123"
}

// Response 200
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "login": "usuario",
      "name": "Nome do Usuário",
      "avatarUrl": "https://...",
      "createdAt": "2026-11-28T10:00:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
// Cookie: refreshToken=abc123; HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth; Max-Age=604800
```

#### POST /auth/register
```json
// Request
{
  "login": "novo_usuario",
  "password": "SenhaForte123!",
  "name": "Nome Completo"
}

// Response 201
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "eyJ..."
  }
}
```

#### POST /auth/refresh
```json
// Request: Cookie refreshToken automaticamente enviado

// Response 200
{
  "success": true,
  "data": {
    "accessToken": "novo_access_token"
  }
}
// Novo cookie refreshToken setado
```

#### GET /auth/me
```json
// Response 200
{
  "success": true,
  "data": {
    "id": "uuid",
    "login": "usuario",
    "name": "Nome",
    "avatarUrl": "https://...",
    "createdAt": "2026-11-28T10:00:00Z"
  }
}
```

#### PUT /auth/password
```json
// Request
{
  "currentPassword": "senhaAtual",
  "newPassword": "NovaSenha123!",
  "confirmPassword": "NovaSenha123!"
}

// Response 200
{
  "success": true,
  "message": "Senha alterada com sucesso"
}
```

---

### 👤 Users

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| `GET` | `/users/me` | ✅ | Perfil do usuário logado |
| `GET` | `/users/search?q=texto` | ✅ | Buscar usuários para compartilhamento |
| `PUT` | `/users/me` | ✅ | Atualizar perfil (name, avatarUrl) |
| `PUT` | `/users/me/password` | ✅ | Alterar senha (alias de /auth/password) |

#### GET /users/me
```json
// Response 200
{
  "success": true,
  "data": {
    "id": "uuid",
    "login": "usuario",
    "name": "Nome",
    "avatarUrl": "https://...",
    "createdAt": "2026-11-28T10:00:00Z",
    "stats": {
      "ownedCourses": 5,
      "sharedCourses": 3,
      "totalLessons": 42
    }
  }
}
```

#### GET /users/search

Busca até 10 usuários por login ou nome. O termo `q` deve ter entre 2 e 100 caracteres e o usuário autenticado não aparece no resultado.

```json
{
  "success": true,
  "data": [
    { "id": "uuid", "login": "aluno", "name": "Nome do Aluno", "avatarUrl": null }
  ]
}
```

---

### 📚 Courses

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| `GET` | `/courses/public` | ❌ | Catálogo público (somente cursos `isPublic`) |
| `GET` | `/courses/public/:id` | ❌ | Detalhe público + currículo (sem URLs de vídeo) |
| `GET` | `/courses` | ✅ | Listar cursos (meus + compartilhados) |
| `POST` | `/courses` | ✅ | Criar curso |
| `GET` | `/courses/:id` | ✅ | Detalhes do curso + aulas |
| `PUT` | `/courses/:id` | ✅ | Atualizar curso (owner ou permissão EDIT) |
| `DELETE` | `/courses/:id` | ✅ | Deletar curso (apenas owner) |
| `POST` | `/courses/:id/share` | ✅ | Compartilhar curso |
| `DELETE` | `/courses/:id/share/:userId` | ✅ | Remover compartilhamento |
| `GET` | `/courses/:id/shares` | ✅ | Listar compartilhamentos |

#### GET /courses/public
```bash
# Catálogo público (somente cursos isPublic)
GET /courses/public?page=1&limit=12&search=typescript&sort=recent
```
Retorna `data` com os cursos públicos e `meta` de paginação. Não exige autenticação.

#### GET /courses/public/:id
```bash
# Detalhe público (metadados + currículo, sem URLs de vídeo)
GET /courses/public/uuid
```
Retorna 404 se o curso não existir ou não for público.

#### GET /courses
```bash
# Query params
GET /courses?page=1&limit=10&shared=false&search=typescript
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Curso TypeScript",
      "description": "Aprenda TypeScript do zero",
      "thumbnailUrl": "https://.../thumb.webp",
      "isPublic": true,
      "owner": {
        "id": "uuid",
        "login": "owner",
        "name": "Dono do Curso",
        "avatarUrl": "https://..."
      },
      "isOwner": true,
      "permission": "EDIT",
      "lessonsCount": 10,
      "createdAt": "2026-11-28T10:00:00Z",
      "updatedAt": "2026-11-28T15:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

#### POST /courses
```json
// Request (multipart/form-data)
{
  "title": "Novo Curso",
  "description": "Descrição do curso",
  "isPublic": false
}
// thumbnail: file (opcional)
```

Na atualização, envie `removeThumbnail=true` para remover a imagem atual sem substituí-la.

```json
// Response 201
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Novo Curso",
    "description": "Descrição do curso",
    "thumbnailUrl": "https://.../thumb.webp",
    "isPublic": false,
    "ownerId": "uuid",
    "createdAt": "2026-11-28T10:00:00Z",
    "updatedAt": "2026-11-28T10:00:00Z"
  }
}
```

#### GET /courses/:id
```json
// Response 200
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Curso TypeScript",
    "description": "Aprenda TypeScript do zero",
    "thumbnailUrl": "https://.../thumb.webp",
    "isPublic": true,
    "owner": { ... },
    "isOwner": true,
    "permission": "EDIT",
    "lessons": [
      {
        "id": "uuid",
        "title": "1. Introdução",
        "description": "O que é TypeScript",
        "videoUrl": "https://.../video.mp4",
        "videoStorageType": "LOCAL",
        "durationSeconds": 600,
        "orderIndex": 0,
        "createdAt": "2026-11-28T10:00:00Z"
      }
    ],
    "shares": [
      {
        "userId": "uuid",
        "userLogin": "aluno1",
        "userName": "Aluno Um",
        "permission": "VIEW",
        "sharedAt": "2026-11-28T12:00:00Z"
      }
    ],
    "createdAt": "2026-11-28T10:00:00Z",
    "updatedAt": "2026-11-28T15:00:00Z"
  }
}
```

#### PUT /courses/:id
```json
// Request (multipart/form-data)
{
  "title": "Curso Atualizado",
  "description": "Nova descrição",
  "isPublic": true
}
// thumbnail: file (opcional)
```

#### POST /courses/:id/share
```json
// Request
{
  "userId": "uuid-do-usuario",
  "permission": "VIEW"  // ou "EDIT"
}

// Response 200
{
  "success": true,
  "data": {
    "courseId": "uuid",
    "userId": "uuid",
    "permission": "VIEW",
    "sharedAt": "2026-11-28T15:00:00Z"
  }
}
```

---

### 🎬 Lessons

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| `GET` | `/courses/:courseId/lessons` | ✅ | Listar aulas do curso |
| `POST` | `/courses/:courseId/lessons` | ✅ | Criar aula (com upload vídeo) |
| `GET` | `/courses/:courseId/lessons/:id` | ✅ | Detalhes da aula |
| `PUT` | `/courses/:courseId/lessons/:id` | ✅ | Atualizar aula |
| `DELETE` | `/courses/:courseId/lessons/:id` | ✅ | Deletar aula |
| `PUT` | `/courses/:courseId/lessons/reorder` | ✅ | Reordenar aulas |
| `GET` | `/courses/:courseId/progress` | ✅ | Progresso do curso + aulas |
| `POST` | `/lessons/:lessonId/progress` | ✅ | Atualizar posição do vídeo |
| `POST` | `/lessons/:lessonId/complete` | ✅ | Marcar aula como concluída |
| `DELETE` | `/lessons/:lessonId/complete` | ✅ | Desmarcar aula como concluída |

#### GET /courses/:courseId/lessons
```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "1. Introdução",
      "description": "O que é TypeScript",
      "videoUrl": "https://.../video.mp4",
      "videoStorageType": "LOCAL",
      "durationSeconds": 600,
      "orderIndex": 0,
      "createdAt": "2026-11-28T10:00:00Z"
    }
  ]
}
```

#### POST /courses/:courseId/lessons
```bash
# multipart/form-data
title: "Nova Aula"
description: "Descrição da aula"
orderIndex: 3
video: [file] (opcional)
```

```json
// Response 201
{
  "success": true,
  "data": {
    "id": "uuid",
    "courseId": "uuid",
    "title": "Nova Aula",
    "description": "Descrição da aula",
    "videoUrl": "https://.../video.mp4",
    "videoStorageType": "LOCAL",
    "durationSeconds": null,
    "orderIndex": 3,
    "createdAt": "2026-11-28T10:00:00Z"
  }
}
```

#### PUT /courses/:courseId/lessons/reorder
```json
// Request
{
  "lessons": [
    { "id": "uuid-1", "orderIndex": 0 },
    { "id": "uuid-2", "orderIndex": 1 },
    { "id": "uuid-3", "orderIndex": 2 }
  ]
}

// Response 200
{
  "success": true,
  "message": "Aulas reordenadas com sucesso"
}
```

---

### 📊 Progress Tracking

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| `GET` | `/courses/:courseId/progress` | ✅ | Progresso completo do curso |
| `POST` | `/lessons/:lessonId/progress` | ✅ | Atualizar posição do vídeo (timestamp) |
| `POST` | `/lessons/:lessonId/complete` | ✅ | Marcar aula como concluída |
| `DELETE` | `/lessons/:lessonId/complete` | ✅ | Desmarcar aula como concluída |

#### GET /courses/:courseId/progress
```json
// Response 200
{
  "success": true,
  "data": {
    "courseId": "uuid",
    "userId": "uuid",
    "progressPercent": 45,
    "completedLessons": 5,
    "totalLessons": 11,
    "lastLesson": {
      "id": "uuid",
      "title": "5. Types Avançados",
      "orderIndex": 4
    },
    "lastWatchedAt": "2026-11-28T15:30:00Z",
    "lessonsProgress": [
      {
        "lessonId": "uuid-1",
        "completed": true,
        "watchedSeconds": 600,
        "completedAt": "2026-11-28T10:15:00Z"
      },
      {
        "lessonId": "uuid-2",
        "completed": true,
        "watchedSeconds": 900,
        "completedAt": "2026-11-28T11:30:00Z"
      },
      {
        "lessonId": "uuid-3",
        "completed": false,
        "watchedSeconds": 450,
        "completedAt": null
      }
    ]
  }
}
```

#### POST /lessons/:lessonId/progress
```json
// Request
{
  "watchedSeconds": 300  // Posição atual do vídeo em segundos
}

// Response 200
{
  "success": true,
  "data": {
    "lessonId": "uuid",
    "userId": "uuid",
    "watchedSeconds": 300,
    "completed": false,
    "updatedAt": "2026-11-28T15:35:00Z"
  }
}
```

#### POST /lessons/:lessonId/complete
```json
// Request (body vazio ou opcional watchedSeconds final)
// Response 200
{
  "success": true,
  "data": {
    "lessonId": "uuid",
    "userId": "uuid",
    "completed": true,
    "watchedSeconds": 1200,
    "completedAt": "2026-11-28T15:40:00Z",
    "courseProgress": {
      "progressPercent": 55,
      "completedLessons": 6,
      "totalLessons": 11
    }
  }
}
```

#### DELETE /lessons/:lessonId/complete
```json
// Response 200
{
  "success": true,
  "data": {
    "lessonId": "uuid",
    "userId": "uuid",
    "completed": false,
    "watchedSeconds": 1200,
    "completedAt": null,
    "courseProgress": {
      "progressPercent": 45,
      "completedLessons": 5,
      "totalLessons": 11
    }
  }
}
```

---

## 📤 Upload de Arquivos

### Tipos Permitidos

| Tipo | MIME Types | Tamanho Máximo |
|------|------------|----------------|
| **Vídeo** | `video/mp4`, `video/webm`, `video/quicktime` | Sem limite |
| **Imagem** | `image/jpeg`, `image/png`, `image/webp` | 5MB |

### Headers de Upload
```
Content-Type: multipart/form-data
```

### Campos de Formulário

| Endpoint | Campo | Tipo | Obrigatório |
|----------|-------|------|-------------|
| `POST /courses` | `thumbnail` | File | Não |
| `POST /courses/:id/lessons` | `video` | File | Não |
| `PUT /users/me` | `avatar` | File | Não |

---

## ❌ Códigos de Erro

| Código | Descrição |
|--------|-----------|
| `400` | Dados inválidos (validação Zod) |
| `401` | Não autenticado / Token expirado / Inválido |
| `403` | Sem permissão (ex: não é owner do curso) |
| `404` | Recurso não encontrado |
| `409` | Conflito (ex: login já existe) |
| `413` | Arquivo muito grande |
| `415` | Tipo de arquivo não suportado |
| `429` | Rate limit excedido |
| `500` | Erro interno do servidor |

### Formato de Erro
```json
{
  "success": false,
  "error": "Mensagem de erro amigável",
  "details": [
    { "field": "email", "message": "Email inválido" }
  ]
}
```

---

## 📄 Paginação

### Request
```
GET /courses?page=1&limit=10
```

### Response
```json
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

## 🔍 Filtros e Busca

### Courses
```
GET /courses?search=typescript&isPublic=true&ownerId=uuid
```

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `search` | string | Busca em title, description |
| `isPublic` | boolean | Filtrar cursos públicos |
| `ownerId` | uuid | Filtrar por dono |
| `shared` | boolean | `true` = apenas compartilhados, `false` = apenas próprios |
| `page` | int | Página (default: 1) |
| `limit` | int | Itens por página (default: 10, max: 50) |

---

## 🌐 CORS

```
Access-Control-Allow-Origin: http://localhost:5173 (dev) / https://meudominio.com (prod)
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

---

## 📝 Rate Limiting

| Endpoint | Limite | Janela |
|----------|--------|--------|
| Global | 100 req | 15 min |
| `/auth/login` | 5 req | 1 min |
| `/auth/register` | 5 req | 1 min |
| `/auth/refresh` | 10 req | 1 min |
| Upload | 10 req | 1 min |
| `/lessons/:id/progress` | 30 req | 1 min | (debounced no frontend)
| `/lessons/:id/complete` | 10 req | 1 min |

---

## 🧪 Exemplos cURL

### Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"admin","password":"admin123"}' \
  -c cookies.txt -v
```

### Listar Cursos (com token)
```bash
curl -X GET http://localhost:3001/api/v1/courses \
  -H "Authorization: Bearer SEU_ACCESS_TOKEN" \
  -b cookies.txt
```

### Criar Curso (com thumbnail)
```bash
curl -X POST http://localhost:3001/api/v1/courses \
  -H "Authorization: Bearer SEU_ACCESS_TOKEN" \
  -F "title=Meu Curso" \
  -F "description=Descrição" \
  -F "isPublic=false" \
  -F "thumbnail=@/path/to/image.webp" \
  -b cookies.txt
```

### Upload Vídeo na Aula
```bash
curl -X POST http://localhost:3001/api/v1/courses/COURSE_ID/lessons \
  -H "Authorization: Bearer SEU_ACCESS_TOKEN" \
  -F "title=Aula 1" \
  -F "orderIndex=0" \
  -F "video=@/path/to/video.mp4" \
  -b cookies.txt
```

### Refresh Token
```bash
curl -X POST http://localhost:3001/api/v1/auth/refresh \
  -b cookies.txt -c cookies.txt
```

---

## 📋 Checklist de Novos Endpoints

- [ ] Definir rota em `modules/<nome>/<nome>.routes.ts`
- [ ] Adicionar validação Zod em `<nome>.validation.ts`
- [ ] Implementar controller, service, repository
- [ ] Registrar em `src/routes.ts`
- [ ] Adicionar autenticação se necessário
- [ ] Documentar aqui (API_ENDPOINTS.md)
- [ ] Adicionar testes de integração
- [ ] Atualizar OpenAPI/Swagger (se usar)
