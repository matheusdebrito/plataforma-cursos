# Banco de Dados - Schema, Migrações e Seeds

## 🗄️ Visão Geral

- **ORM**: Prisma 5+
- **Database**: PostgreSQL 16+
- **Migrações**: Versionadas em `prisma/migrations/`
- **Seeds**: `prisma/seed.ts` para dados iniciais
- **Naming**: snake_case no banco, camelCase no Prisma

---

## 📋 Schema Completo (prisma/schema.prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(uuid())
  login         String    @unique @db.VarChar(100)
  passwordHash  String    @db.VarChar(255)
  name          String?   @db.VarChar(150)
  avatarUrl     String?   @db.VarChar(500)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  ownedCourses  Course[]        @relation("CourseOwner")
  sharedCourses CourseShare[]   @relation("CourseShares")
  refreshTokens RefreshToken[]

  @@index([login])
  @@map("users")
}

model Course {
  id           String    @id @default(uuid())
  title        String    @db.VarChar(200)
  description  String?   @db.Text
  thumbnailUrl String?   @db.VarChar(500)
  ownerId      String
  isPublic     Boolean   @default(false)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  owner        User      @relation("CourseOwner", fields: [ownerId], references: [id], onDelete: Cascade)
  lessons      Lesson[]
  shares       CourseShare[]

  @@index([ownerId])
  @@index([isPublic])
  @@map("courses")
}

model CourseShare {
  courseId   String
  userId     String
  permission Permission @default(VIEW)
  sharedAt   DateTime   @default(now())

  course     Course     @relation(fields: [courseId], references: [id], onDelete: Cascade)
  user       User       @relation("CourseShares", fields: [userId], references: [id], onDelete: Cascade)

  @@id([courseId, userId])
  @@index([userId])
  @@map("course_shares")
}

model Lesson {
  id                 String       @id @default(uuid())
  courseId           String
  title              String       @db.VarChar(200)
  description        String?      @db.Text
  videoUrl           String       @db.VarChar(500)
  videoStorageType   StorageType  @default(LOCAL)
  durationSeconds    Int?
  orderIndex         Int
  createdAt          DateTime     @default(now())
  updatedAt          DateTime     @updatedAt

  course             Course       @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@index([courseId])
  @@index([courseId, orderIndex])
  @@map("lessons")
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique @db.VarChar(500)
  expiresAt DateTime
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([expiresAt])
  @@map("refresh_tokens")
}

model LessonProgress {
  id             String   @id @default(uuid())
  userId         String
  lessonId       String
  completed      Boolean  @default(false)
  watchedSeconds Int      @default(0)
  completedAt    DateTime?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  lesson         Lesson   @relation(fields: [lessonId], references: [id], onDelete: Cascade)

  @@unique([userId, lessonId])
  @@index([userId])
  @@map("lesson_progress")
}

model CourseProgress {
  id              String   @id @default(uuid())
  userId          String
  courseId        String
  lastLessonId    String?
  completedLessons Int     @default(0)
  totalLessons    Int      @default(0)
  progressPercent Float    @default(0)
  lastWatchedAt   DateTime @default(now())
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  course          Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)
  lastLesson      Lesson?  @relation(fields: [lastLessonId], references: [id], onDelete: SetNull)

  @@unique([userId, courseId])
  @@index([userId])
  @@map("course_progress")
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

## 🔗 Relacionamentos

```
User (1) ──────< (N) Course (owner)
User (N) ──────> (N) CourseShare <────── (N) Course
Course (1) ────< (N) Lesson
User (1) ──────< (N) RefreshToken
User (1) ──────< (N) LessonProgress
User (1) ──────< (N) CourseProgress
Lesson (1) ────< (N) LessonProgress
Course (1) ────< (N) CourseProgress
```

**Cascade Rules:**
- `User` deletado → `Course` (owned) deletados → `Lesson` deletados
- `Course` deletado → `Lesson` deletados, `CourseShare` deletados, `CourseProgress` deletados
- `User` deletado → `CourseShare` deletados, `RefreshToken` deletados, `LessonProgress` deletados, `CourseProgress` deletados
- `Lesson` deletado → `LessonProgress` deletados

---

## 🚀 Migrações

### Criar Nova Migração
```bash
# Desenvolvimento
npx prisma migrate dev --name descricao_da_mudanca

# Produção (aplicar pendentes)
npx prisma migrate deploy

# Reset completo (CUIDADO: apaga dados)
npx prisma migrate reset
```

### Histórico de Migrações
| Migração | Descrição |
|----------|-----------|
| `20261128000000_init` | Schema inicial (users, courses, lessons, shares, refresh_tokens) |
| `20261128000001_progress` | Progress tracking (lesson_progress, course_progress) |

### Boas Práticas
- ✅ Sempre usar `migrate dev` em desenvolvimento
- ✅ Nome descritivo: `add_avatar_to_user`, `add_duration_to_lesson`
- ✅ Revisar SQL gerado em `prisma/migrations/*/migration.sql`
- ✅ Testar rollback localmente antes de commit
- ❌ Não editar migrações já aplicadas em produção
- ❌ Não fazer `db push` em produção (usa `migrate deploy`)

---

## 🌱 Seed (prisma/seed.ts)

```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // Limpar dados existentes (apenas dev)
  if (process.env.NODE_ENV === 'development') {
    await prisma.refreshToken.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.courseShare.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
  }

  // Usuário admin
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { login: 'admin' },
    update: {},
    create: {
      login: 'admin',
      passwordHash: adminPassword,
      name: 'Administrador',
    },
  });
  console.log('✅ Admin criado:', admin.login);

  // Usuário demo
  const demoPassword = await bcrypt.hash('demo123', 12);
  const demo = await prisma.user.upsert({
    where: { login: 'demo' },
    update: {},
    create: {
      login: 'demo',
      passwordHash: demoPassword,
      name: 'Usuário Demo',
    },
  });
  console.log('✅ Demo criado:', demo.login);

  // Curso de exemplo
  const course = await prisma.course.create({
    data: {
      title: 'Introdução ao TypeScript',
      description: 'Curso completo de TypeScript do básico ao avançado',
      ownerId: admin.id,
      isPublic: true,
      lessons: {
        create: [
          {
            title: '1. O que é TypeScript?',
            description: 'Introdução e benefícios do TypeScript',
            videoUrl: '/uploads/videos/intro-ts.mp4',
            videoStorageType: 'LOCAL',
            durationSeconds: 600,
            orderIndex: 0,
          },
          {
            title: '2. Tipos Básicos',
            description: 'string, number, boolean, array, tuple',
            videoUrl: '/uploads/videos/tipos-basicos.mp4',
            videoStorageType: 'LOCAL',
            durationSeconds: 900,
            orderIndex: 1,
          },
          {
            title: '3. Interfaces e Types',
            description: 'Diferença entre interface e type alias',
            videoUrl: '/uploads/videos/interfaces-types.mp4',
            videoStorageType: 'LOCAL',
            durationSeconds: 1200,
            orderIndex: 2,
          },
        ],
      },
    },
    include: { lessons: true },
  });
  console.log('✅ Curso criado:', course.title, `(${course.lessons.length} aulas)`);

  // Compartilhar curso com demo
  await prisma.courseShare.create({
    data: {
      courseId: course.id,
      userId: demo.id,
      permission: 'VIEW',
    },
  });
  console.log('✅ Curso compartilhado com demo');

  console.log('🎉 Seed concluído!');
}

main()
  .catch(e => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

### Rodar Seed
```bash
npx prisma db seed
# ou
npm run prisma:seed
```

---

## 📊 Queries Comuns (Prisma)

### Usuários
```typescript
// Buscar por login (login)
const user = await prisma.user.findUnique({ where: { login } });

// Buscar por ID com cursos
const user = await prisma.user.findUnique({
  where: { id },
  include: { ownedCourses: true, sharedCourses: { include: { course: true } } },
});

// Criar
const user = await prisma.user.create({
  data: { login, passwordHash, name },
  select: { id: true, login: true, name: true, createdAt: true },
});

// Atualizar perfil
const user = await prisma.user.update({
  where: { id },
  data: { name, avatarUrl },
  select: { id: true, login: true, name: true, avatarUrl: true },
});
```

### Cursos
```typescript
// Meus cursos (owned)
const courses = await prisma.course.findMany({
  where: { ownerId: userId },
  include: { _count: { select: { lessons: true } } },
  orderBy: { updatedAt: 'desc' },
});

// Cursos compartilhados comigo
const shares = await prisma.courseShare.findMany({
  where: { userId },
  include: { course: { include: { owner: { select: { id: true, login: true, name: true } } } } },
  orderBy: { sharedAt: 'desc' },
});

// Curso completo com aulas
const course = await prisma.course.findUnique({
  where: { id },
  include: {
    owner: { select: { id: true, login: true, name: true, avatarUrl: true } },
    lessons: { orderBy: { orderIndex: 'asc' } },
    shares: { include: { user: { select: { id: true, login: true, name: true } } } },
  },
});

// Criar curso
const course = await prisma.course.create({
  data: { title, description, thumbnailUrl, ownerId: userId, isPublic },
});

// Atualizar curso
const course = await prisma.course.update({
  where: { id },
  data: { title, description, thumbnailUrl, isPublic },
});

// Deletar (cascade remove lessons e shares)
await prisma.course.delete({ where: { id } });
```

### Aulas (Lessons)
```typescript
// Listar aulas do curso
const lessons = await prisma.lesson.findMany({
  where: { courseId },
  orderBy: { orderIndex: 'asc' },
});

// Criar aula
const lesson = await prisma.lesson.create({
  data: { courseId, title, description, videoUrl, videoStorageType, durationSeconds, orderIndex },
});

// Reordenar aulas (transação)
await prisma.$transaction(
  lessons.map((l, i) => 
    prisma.lesson.update({ where: { id: l.id }, data: { orderIndex: i } })
  )
);

// Deletar aula
await prisma.lesson.delete({ where: { id } });
```

### Compartilhamento
```typescript
// Compartilhar curso
const share = await prisma.courseShare.upsert({
  where: { courseId_userId: { courseId, userId } },
  create: { courseId, userId, permission },
  update: { permission },
});

// Remover compartilhamento
await prisma.courseShare.delete({ where: { courseId_userId: { courseId, userId } } });

// Verificar permissão
const share = await prisma.courseShare.findUnique({
  where: { courseId_userId: { courseId, userId } },
});
// share?.permission === 'EDIT' -> pode editar
```

### Refresh Tokens
```typescript
// Salvar
await prisma.refreshToken.create({
  data: { userId, token: refreshToken, expiresAt: new Date(Date.now() + 7*24*60*60*1000) },
});

// Validar
const stored = await prisma.refreshToken.findUnique({ where: { token } });
if (!stored || stored.expiresAt < new Date()) throw new Error('Invalid');

// Revogar (logout)
await prisma.refreshToken.delete({ where: { token } });

// Revogar todos do usuário (logout everywhere)
await prisma.refreshToken.deleteMany({ where: { userId } });

// Limpeza periódica (job)
await prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });
```

### Progresso de Aulas (LessonProgress)
```typescript
// Obter progresso de uma aula
const progress = await prisma.lessonProgress.findUnique({
  where: { userId_lessonId: { userId, lessonId } },
});

// Atualizar posição do vídeo (debounced no frontend)
await prisma.lessonProgress.upsert({
  where: { userId_lessonId: { userId, lessonId } },
  create: { userId, lessonId, watchedSeconds, completed: false },
  update: { watchedSeconds, updatedAt: new Date() },
});

// Marcar aula como concluída
await prisma.lessonProgress.upsert({
  where: { userId_lessonId: { userId, lessonId } },
  create: { userId, lessonId, completed: true, completedAt: new Date(), watchedSeconds },
  update: { completed: true, completedAt: new Date(), watchedSeconds },
});

// Listar progresso de todas as aulas de um curso
const lessonProgress = await prisma.lessonProgress.findMany({
  where: { userId, lesson: { courseId } },
  select: { lessonId: true, completed: true, watchedSeconds: true, completedAt: true },
});
```

### Progresso de Curso (CourseProgress)
```typescript
// Obter progresso do curso
const courseProgress = await prisma.courseProgress.findUnique({
  where: { userId_courseId: { userId, courseId } },
  include: { lastLesson: true },
});

// Atualizar último curso acessado (chamado ao entrar no player)
await prisma.courseProgress.upsert({
  where: { userId_courseId: { userId, courseId } },
  create: { 
    userId, 
    courseId, 
    lastLessonId, 
    lastWatchedAt: new Date() 
  },
  update: { 
    lastLessonId, 
    lastWatchedAt: new Date() 
  },
});

// Recalcular progresso do curso (chamado ao concluir aula)
async function recalculateCourseProgress(userId: string, courseId: string) {
  const [totalLessons, completedCount, lastCompleted] = await Promise.all([
    prisma.lesson.count({ where: { courseId } }),
    prisma.lessonProgress.count({ 
      where: { 
        userId, 
        completed: true, 
        lesson: { courseId } 
      } 
    }),
    prisma.lessonProgress.findFirst({
      where: { userId, completed: true, lesson: { courseId } },
      orderBy: { completedAt: 'desc' },
      include: { lesson: true },
    }),
  ]);

  const progressPercent = totalLessons > 0 
    ? Math.round((completedCount / totalLessons) * 100) 
    : 0;

  await prisma.courseProgress.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: {
      userId,
      courseId,
      totalLessons,
      completedLessons: completedCount,
      progressPercent,
      lastLessonId: lastCompleted?.lessonId,
    },
    update: {
      totalLessons,
      completedLessons: completedCount,
      progressPercent,
      lastLessonId: lastCompleted?.lessonId,
    },
  });
}

// Listar cursos com progresso (para dashboard)
const coursesWithProgress = await prisma.course.findMany({
  where: { 
    OR: [
      { ownerId: userId },
      { shares: { some: { userId } } },
    ],
  },
  include: {
    _count: { select: { lessons: true } },
    progress: { where: { userId } },
  },
});
```

### Índices Adicionais para Progresso
```prisma
// Adicionar no schema.prisma nos modelos LessonProgress e CourseProgress

model LessonProgress {
  // ... campos existentes
  @@index([userId, completed])  // Para buscar aulas concluídas do usuário
  @@index([lessonId, completed]) // Para estatísticas da aula
}

model CourseProgress {
  // ... campos existentes
  @@index([userId, progressPercent]) // Para ordenar por progresso
  @@index([lastWatchedAt]) // Para "continuar assistindo"
}
```

---

## 🔧 Prisma Studio

```bash
npx prisma studio
# Acesse: http://localhost:5555
```

Útil para:
- Visualizar dados
- Debugar relacionamentos
- Executar queries ad-hoc
- Verificar seeds

---

## 📈 Índices e Performance

| Tabela | Índice | Justificativa |
|--------|--------|---------------|
| `users` | `login` (unique) | Lookup no login |
| `users` | `login` (btree) | Busca por login |
| `courses` | `owner_id` | Meus cursos |
| `courses` | `is_public` | Cursos públicos |
| `course_shares` | `(course_id, user_id)` PK | Lookup compartilhamento |
| `course_shares` | `user_id` | Cursos compartilhados comigo |
| `lessons` | `course_id` | Aulas do curso |
| `lessons` | `(course_id, order_index)` | Ordenação |
| `refresh_tokens` | `token` (unique) | Validação |
| `refresh_tokens` | `user_id` | Logout everywhere |
| `refresh_tokens` | `expires_at` | Limpeza expirados |

---

## 🛠️ Manutenção

### Limpeza de Refresh Tokens Expirados (Cron Job)
```typescript
// scripts/cleanup-tokens.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

await prisma.refreshToken.deleteMany({
  where: { expiresAt: { lt: new Date() } },
});

console.log('Tokens expirados removidos');
await prisma.$disconnect();
```

### Backup (pg_dump)
```bash
# Backup completo
pg_dump -h localhost -U app -d plataforma_cursos > backup_$(date +%Y%m%d).sql

# Restore
psql -h localhost -U app -d plataforma_cursos < backup_20261128.sql
```

---

## 📝 Checklist de Mudança no Schema

- [ ] Atualizar `prisma/schema.prisma`
- [ ] Gerar migração: `npx prisma migrate dev --name descricao`
- [ ] Revisar SQL da migração
- [ ] Atualizar `prisma/seed.ts` se necessário
- [ ] Rodar testes para validar
- [ ] Commit: `feat(db): add <tabela/campo> - <descrição>`
- [ ] Deploy: `npx prisma migrate deploy` (produção)