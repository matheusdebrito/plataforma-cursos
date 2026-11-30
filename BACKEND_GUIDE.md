# Guia de Desenvolvimento - Backend

## 🚀 Setup Inicial

```bash
cd backend
cp .env.example .env
# Configure as variáveis no .env

# Instalar dependências
npm install

# Gerar Prisma Client
npx prisma generate

# Rodar migrações
npx prisma migrate dev --name init

# (Opcional) Seed inicial
npx prisma db seed

# Dev server com hot reload
npm run dev
```

---

## 📦 Package.json Scripts

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix",
    "format": "prettier --write \"src/**/*.ts\"",
    "format:check": "prettier --check \"src/**/*.ts\"",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:migrate:prod": "prisma migrate deploy",
    "prisma:studio": "prisma studio",
    "prisma:seed": "tsx prisma/seed.ts",
    "docker:build": "docker build -t plataforma-cursos-backend .",
    "docker:build:prod": "docker build -f Dockerfile.prod -t plataforma-cursos-backend:prod ."
  }
}
```

---

## ⚙️ Configuração de Ambiente (.env)

```env
# App
NODE_ENV=development
PORT=3001
API_PREFIX=/api/v1
FRONTEND_URL=http://localhost:5173

# Database
DATABASE_URL="postgresql://app:password@localhost:5432/plataforma_cursos?schema=public"

# JWT
JWT_SECRET="seu-super-secreto-jwt-min-32-chars"
JWT_REFRESH_SECRET="outro-secreto-refresh-min-32-chars"
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Storage
STORAGE_TYPE=local  # local | s3
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=524288000  # 500MB
ALLOWED_VIDEO_TYPES=video/mp4,video/webm,video/quicktime
ALLOWED_IMAGE_TYPES=image/jpeg,image/png,image/webp

# S3 (se STORAGE_TYPE=s3)
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_BUCKET=plataforma-cursos
S3_PUBLIC_URL=https://plataforma-cursos.s3.amazonaws.com

# Rate Limit
RATE_LIMIT_WINDOW_MS=900000  # 15 min
RATE_LIMIT_MAX_REQUESTS=100

# Email (futuro)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
```

---

## 🗂️ Estrutura de Módulo (Padrão)

```
src/modules/auth/
├── auth.routes.ts        # Rotas do módulo
├── auth.controller.ts    # Controllers (req/res)
├── auth.service.ts       # Lógica de negócio
├── auth.repository.ts    # Acesso a dados (Prisma)
├── auth.types.ts         # Types, DTOs, Interfaces
├── auth.validation.ts    # Schemas Zod
├── auth.middleware.ts    # Middlewares específicos do módulo
└── index.ts              # Export: { router, service, repository }

src/modules/progress/
├── progress.routes.ts    # Rotas: /courses/:courseId/progress, /lessons/:lessonId/progress, /lessons/:lessonId/complete
├── progress.controller.ts
├── progress.service.ts   # Lógica: upsert position, mark complete, recalculate course progress
├── progress.repository.ts # Queries: lessonProgress, courseProgress
├── progress.types.ts     # Types: ProgressDTO, CourseProgressResponse
├── progress.validation.ts # Schemas: updateProgressSchema, completeLessonSchema
└── index.ts
```

### Exemplo: auth.routes.ts
```typescript
import { Router } from 'express';
import { authController } from './auth.controller';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { loginSchema, registerSchema, refreshSchema } from './auth.validation';

const router = Router();

// Públicas
router.post('/login', validate(loginSchema), authController.login);
router.post('/register', validate(registerSchema), authController.register);
router.post('/refresh', validate(refreshSchema), authController.refresh);

// Protegidas
router.get('/me', authMiddleware, authController.me);
router.post('/logout', authMiddleware, authController.logout);
router.put('/password', authMiddleware, validate(changePasswordSchema), authController.changePassword);

export { router as authRoutes };
```

### Exemplo: auth.service.ts
```typescript
import { prisma } from '../../config/database';
import { jwtService } from '../../config/jwt';
import { hashPassword, verifyPassword } from '../../utils/helpers';
import { AppError } from '../../utils/helpers';

export class AuthService {
  async register(data: RegisterDTO) {
    // Verifica se login já existe
    const existing = await prisma.user.findUnique({ where: { login: data.login } });
    if (existing) throw new AppError('Login já cadastrado', 409);

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: { login: data.login, passwordHash, name: data.name },
      select: { id: true, login: true, name: true, createdAt: true },
    });

    const tokens = await jwtService.generateTokens(user.id);
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return { user, ...tokens };
  }

  async login(data: LoginDTO) {
    const user = await prisma.user.findUnique({ where: { login: data.login } });
    if (!user) throw new AppError('Credenciais inválidas', 401);

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) throw new AppError('Credenciais inválidas', 401);

    const tokens = await jwtService.generateTokens(user.id);
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return { user: this.sanitizeUser(user), ...tokens };
  }

  async refresh(refreshToken: string) {
    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored || stored.expiresAt < new Date()) {
      throw new AppError('Refresh token inválido ou expirado', 401);
    }

    // Rotation: revoga o antigo
    await prisma.refreshToken.delete({ where: { id: stored.id } });

    const tokens = await jwtService.generateTokens(stored.userId);
    await this.saveRefreshToken(stored.userId, tokens.refreshToken);

    return tokens;
  }

  async logout(userId: string, refreshToken: string) {
    await prisma.refreshToken.deleteMany({ where: { userId, token: refreshToken } });
  }

  private async saveRefreshToken(userId: string, token: string) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias
    await prisma.refreshToken.create({ data: { userId, token, expiresAt } });
  }

  private sanitizeUser(user: any) {
    const { passwordHash, ...safe } = user;
    return safe;
  }
}
```

---

## 🛡️ Middlewares Essenciais

### auth.ts (JWT Validation)
```typescript
import { Request, Response, NextFunction } from 'express';
import { jwtService } from '../config/jwt';
import { AppError } from '../utils/helpers';

export interface AuthRequest extends Request {
  user?: { id: string; login: string };
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('Token não fornecido', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = jwtService.verifyAccessToken(token);

    req.user = { id: payload.sub, login: payload.login };
    next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError('Token inválido ou expirado', 401);
  }
};

// Middleware opcional - não falha se não tiver token
export const optionalAuthMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const payload = jwtService.verifyAccessToken(token);
      req.user = { id: payload.sub, login: payload.login };
    }
    next();
  } catch {
    next(); // Ignora erro, continua sem user
  }
};
```

### errorHandler.ts
```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/helpers';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(`[ERROR] ${req.method} ${req.path}`, err);

  // AppError (nossos erros controlados)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(err.details && { details: err.details }),
    });
  }

  // Zod Validation Error
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: 'Dados inválidos',
      details: err.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  // Prisma Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const field = (err.meta?.target as string[])?.join(', ') || 'campo';
      return res.status(409).json({ success: false, error: `${field} já existe` });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Registro não encontrado' });
    }
  }

  // Erro genérico
  return res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' 
      ? 'Erro interno do servidor' 
      : err.message,
  });
};
```

### validation.ts (Zod)
```typescript
import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { AppError } from '../utils/helpers';

export const validate = (schema: AnyZodObject) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        throw new AppError('Validação falhou', 400, error.errors);
      }
      next(error);
    }
  };
```

---

## 🔧 Utils Helpers

```typescript
// utils/helpers.ts
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const asyncHandler = (fn: Function) =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);

// Hash de senha
import bcrypt from 'bcrypt';
const SALT_ROUNDS = 12;

export const hashPassword = (password: string) => bcrypt.hash(password, SALT_ROUNDS);
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

// Sanitização de nome de arquivo
export const sanitizeFileName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove acentos
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .substring(0, 100);

// Gerar UUID v4 simples
export const generateId = () => crypto.randomUUID();
```

---

## 📝 Prisma Schema (Referência)

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(uuid())
  login         String    @unique
  passwordHash  String
  name          String?
  avatarUrl     String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  ownedCourses  Course[]        @relation("CourseOwner")
  sharedCourses CourseShare[]   @relation("CourseShares")
  refreshTokens RefreshToken[]

  @@map("users")
}

model Course {
  id          String    @id @default(uuid())
  title       String
  description String?
  thumbnailUrl String?
  ownerId     String
  isPublic    Boolean   @default(false)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  owner       User      @relation("CourseOwner", fields: [ownerId], references: [id], onDelete: Cascade)
  lessons     Lesson[]
  shares      CourseShare[]

  @@index([ownerId])
  @@map("courses")
}

model CourseShare {
  courseId    String
  userId      String
  permission  Permission @default(VIEW)
  sharedAt    DateTime  @default(now())

  course      Course    @relation(fields: [courseId], references: [id], onDelete: Cascade)
  user        User      @relation("CourseShares", fields: [userId], references: [id], onDelete: Cascade)

  @@id([courseId, userId])
  @@map("course_shares")
}

model Lesson {
  id              String   @id @default(uuid())
  courseId        String
  title           String
  description     String?
  videoUrl        String
  videoStorageType StorageType @default(LOCAL)
  durationSeconds Int?
  orderIndex      Int
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  course          Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@index([courseId])
  @@map("lessons")
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("refresh_tokens")
}

enum Permission {
  VIEW
  EDIT
}

enum StorageType {
  LOCAL
  S3
}
```

---

## 🧪 Testes (Vitest)

```typescript
// tests/auth.service.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthService } from '../src/modules/auth/auth.service';
import { prisma } from '../src/config/database';

// Mock Prisma
vi.mock('../src/config/database', () => ({
  prisma: {
    user: { findUnique: vi.fn(), create: vi.fn() },
    refreshToken: { create: vi.fn(), findUnique: vi.fn(), delete: vi.fn(), deleteMany: vi.fn() },
  },
}));

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    vi.clearAllMocks();
  });

  it('deve registrar novo usuário', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: '1', login: 'test', name: 'Test', createdAt: new Date(),
    });

    const result = await authService.register({ login: 'test', password: '123456', name: 'Test' });

    expect(result.user.login).toBe('test');
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
  });

  it('deve falhar se login já existe', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: '1', login: 'test' });

    await expect(authService.register({ login: 'test', password: '123456' }))
      .rejects.toThrow('Login já cadastrado');
  });
});
```

---

## 📊 Exemplo: Progress Module

### progress.types.ts
```typescript
export interface UpdateProgressDTO {
  watchedSeconds: number;
}

export interface LessonProgressResponse {
  lessonId: string;
  userId: string;
  completed: boolean;
  watchedSeconds: number;
  completedAt: Date | null;
  updatedAt: Date;
}

export interface CourseProgressResponse {
  courseId: string;
  userId: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  lastLesson: {
    id: string;
    title: string;
    orderIndex: number;
  } | null;
  lastWatchedAt: Date;
  lessonsProgress: LessonProgressResponse[];
}
```

### progress.validation.ts
```typescript
import { z } from 'zod';

export const updateProgressSchema = z.object({
  body: z.object({
    watchedSeconds: z.number().int().min(0),
  }),
  params: z.object({
    lessonId: z.string().uuid(),
  }),
});

export const completeLessonSchema = z.object({
  params: z.object({
    lessonId: z.string().uuid(),
  }),
});
```

### progress.repository.ts
```typescript
import { prisma } from '../../config/database';

export const progressRepository = {
  // Lesson Progress
  async findLessonProgress(userId: string, lessonId: string) {
    return prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
  },

  async upsertLessonProgress(userId: string, lessonId: string, data: { watchedSeconds: number; completed?: boolean }) {
    return prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId, ...data },
      update: { ...data, updatedAt: new Date() },
    });
  },

  async getCourseLessonsProgress(userId: string, courseId: string) {
    return prisma.lessonProgress.findMany({
      where: { userId, lesson: { courseId } },
      select: { lessonId: true, completed: true, watchedSeconds: true, completedAt: true },
    });
  },

  // Course Progress
  async findCourseProgress(userId: string, courseId: string) {
    return prisma.courseProgress.findUnique({
      where: { userId_courseId: { userId, courseId } },
      include: { lastLesson: true },
    });
  },

  async upsertCourseProgress(userId: string, courseId: string, data: Partial<{
    lastLessonId: string | null;
    completedLessons: number;
    totalLessons: number;
    progressPercent: number;
  }>) {
    return prisma.courseProgress.upsert({
      where: { userId_courseId: { userId, courseId } },
      create: { userId, courseId, ...data, lastWatchedAt: new Date() },
      update: { ...data, lastWatchedAt: new Date() },
    });
  },

  async getTotalLessons(courseId: string) {
    return prisma.lesson.count({ where: { courseId } });
  },

  async getCompletedLessonsCount(userId: string, courseId: string) {
    return prisma.lessonProgress.count({
      where: { userId, completed: true, lesson: { courseId } },
    });
  },

  async getLastCompletedLesson(userId: string, courseId: string) {
    return prisma.lessonProgress.findFirst({
      where: { userId, completed: true, lesson: { courseId } },
      orderBy: { completedAt: 'desc' },
      include: { lesson: true },
    });
  },
};
```

### progress.service.ts
```typescript
import { prisma } from '../../config/database';
import { progressRepository } from './progress.repository';
import { AppError } from '../../utils/helpers';

export class ProgressService {
  // Atualizar posição do vídeo (chamado com debounce no frontend)
  async updateVideoPosition(userId: string, lessonId: string, watchedSeconds: number) {
    // Verifica se aula existe e pertence a um curso acessível
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true },
    });
    if (!lesson) throw new AppError('Aula não encontrada', 404);

    // Verifica acesso ao curso
    const hasAccess = await this.checkCourseAccess(userId, lesson.courseId);
    if (!hasAccess) throw new AppError('Sem acesso a este curso', 403);

    const progress = await progressRepository.upsertLessonProgress(userId, lessonId, {
      watchedSeconds,
      completed: false,
    });

    // Atualiza último curso acessado
    await progressRepository.upsertCourseProgress(userId, lesson.courseId, {
      lastLessonId: lessonId,
    });

    return progress;
  }

  // Marcar aula como concluída
  async completeLesson(userId: string, lessonId: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true },
    });
    if (!lesson) throw new AppError('Aula não encontrada', 404);

    const hasAccess = await this.checkCourseAccess(userId, lesson.courseId);
    if (!hasAccess) throw new AppError('Sem acesso a este curso', 403);

    // Marca como concluída
    await progressRepository.upsertLessonProgress(userId, lessonId, {
      completed: true,
      watchedSeconds: lesson.durationSeconds || 0,
    });

    // Recalcula progresso do curso
    const courseProgress = await this.recalculateCourseProgress(userId, lesson.courseId);

    return { lessonProgress: { completed: true }, courseProgress };
  }

  // Desmarcar aula como concluída
  async uncompleteLesson(userId: string, lessonId: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true },
    });
    if (!lesson) throw new AppError('Aula não encontrada', 404);

    await progressRepository.upsertLessonProgress(userId, lessonId, {
      completed: false,
    });

    const courseProgress = await this.recalculateCourseProgress(userId, lesson.courseId);
    return { lessonProgress: { completed: false }, courseProgress };
  }

  // Obter progresso completo do curso
  async getCourseProgress(userId: string, courseId: string) {
    const hasAccess = await this.checkCourseAccess(userId, courseId);
    if (!hasAccess) throw new AppError('Sem acesso a este curso', 403);

    const [courseProgress, lessonsProgress, totalLessons] = await Promise.all([
      progressRepository.findCourseProgress(userId, courseId),
      progressRepository.getCourseLessonsProgress(userId, courseId),
      progressRepository.getTotalLessons(courseId),
    ]);

    return {
      courseId,
      userId,
      progressPercent: courseProgress?.progressPercent || 0,
      completedLessons: courseProgress?.completedLessons || 0,
      totalLessons,
      lastLesson: courseProgress?.lastLesson || null,
      lastWatchedAt: courseProgress?.lastWatchedAt || new Date(),
      lessonsProgress,
    };
  }

  // Recalcular progresso do curso (chamado ao completar/descompletar aula)
  private async recalculateCourseProgress(userId: string, courseId: string) {
    const [totalLessons, completedCount, lastCompleted] = await Promise.all([
      progressRepository.getTotalLessons(courseId),
      progressRepository.getCompletedLessonsCount(userId, courseId),
      progressRepository.getLastCompletedLesson(userId, courseId),
    ]);

    const progressPercent = totalLessons > 0 
      ? Math.round((completedCount / totalLessons) * 100) 
      : 0;

    return progressRepository.upsertCourseProgress(userId, courseId, {
      totalLessons,
      completedLessons: completedCount,
      progressPercent,
      lastLessonId: lastCompleted?.lessonId || null,
    });
  }

  // Verifica se usuário tem acesso ao curso (owner ou compartilhado)
  private async checkCourseAccess(userId: string, courseId: string): Promise<boolean> {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { shares: { where: { userId } } },
    });
    if (!course) return false;
    if (course.ownerId === userId) return true;
    return course.shares.length > 0;
  }
}
```

### progress.controller.ts
```typescript
import { AuthRequest } from '../../middlewares/auth';
import { progressService } from './progress.service';
import { asyncHandler } from '../../utils/helpers';

export const progressController = {
  // GET /courses/:courseId/progress
  getCourseProgress: asyncHandler(async (req: AuthRequest, res) => {
    const { courseId } = req.params;
    const progress = await progressService.getCourseProgress(req.user!.id, courseId);
    res.json({ success: true, data: progress });
  }),

  // POST /lessons/:lessonId/progress
  updateVideoPosition: asyncHandler(async (req: AuthRequest, res) => {
    const { lessonId } = req.params;
    const { watchedSeconds } = req.body;
    const progress = await progressService.updateVideoPosition(req.user!.id, lessonId, watchedSeconds);
    res.json({ success: true, data: progress });
  }),

  // POST /lessons/:lessonId/complete
  completeLesson: asyncHandler(async (req: AuthRequest, res) => {
    const { lessonId } = req.params;
    const result = await progressService.completeLesson(req.user!.id, lessonId);
    res.json({ success: true, data: result });
  }),

  // DELETE /lessons/:lessonId/complete
  uncompleteLesson: asyncHandler(async (req: AuthRequest, res) => {
    const { lessonId } = req.params;
    const result = await progressService.uncompleteLesson(req.user!.id, lessonId);
    res.json({ success: true, data: result });
  }),
};
```

### progress.routes.ts
```typescript
import { Router } from 'express';
import { progressController } from './progress.controller';
import { authMiddleware } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { updateProgressSchema, completeLessonSchema } from './progress.validation';

const router = Router();

// Todas protegidas
router.use(authMiddleware);

// Progresso do curso
router.get('/courses/:courseId/progress', progressController.getCourseProgress);

// Progresso da aula (posição do vídeo)
router.post('/lessons/:lessonId/progress', validate(updateProgressSchema), progressController.updateVideoPosition);

// Completar/descompletar aula
router.post('/lessons/:lessonId/complete', validate(completeLessonSchema), progressController.completeLesson);
router.delete('/lessons/:lessonId/complete', validate(completeLessonSchema), progressController.uncompleteLesson);

export { router as progressRoutes };
```

### Registro no routes.ts
```typescript
// src/routes.ts
import { progressRoutes } from './modules/progress/progress.routes';

// ... outras rotas
router.use('/courses/:courseId/progress', progressRoutes); // Ou registrar direto
router.use('/', progressRoutes); // Como as rotas já têm prefixo completo
```

---

## 📋 Checklist de Novo Módulo

- [ ] Criar pasta em `src/modules/<nome>/`
- [ ] Definir types em `<nome>.types.ts`
- [ ] Criar schemas Zod em `<nome>.validation.ts`
- [ ] Implementar repository (`<nome>.repository.ts`)
- [ ] Implementar service (`<nome>.service.ts`)
- [ ] Implementar controller (`<nome>.controller.ts`)
- [ ] Definir rotas em `<nome>.routes.ts`
- [ ] Registrar rotas em `src/routes.ts`
- [ ] Adicionar testes unitários
- [ ] Atualizar documentação (API_ENDPOINTS.md)

---

## Atualização 2026-11-29 — contratos multipart e CRUD

- O middleware `validate` substitui `body`, `query` e `params` pelos valores parseados pelo Zod. Isso garante que booleanos e números recebidos por `multipart/form-data` cheguem tipados aos services.
- Falhas de validação são encaminhadas com `next(AppError)` ao error handler; o middleware nunca lança uma rejeição não tratada que possa encerrar o processo Express.
- A criação de aula exige um vídeo; atualização permite substituir o arquivo mantendo a abstração Local/S3.
- Exclusões removem os arquivos de thumbnail e vídeo associados antes do registro no banco.
- `GET /users/search?q=` fornece a busca segura usada no compartilhamento de cursos.
