# Storage Abstraction - Local e S3/MinIO

## 🎯 Objetivo
Abstrair o armazenamento de arquivos (vídeos, thumbnails, avatars) para permitir troca entre **Local** (desenvolvimento/produção simples) e **S3/MinIO** (produção escalável) sem alterar código de negócio.

---

## 🏗️ Arquitetura

```
┌─────────────────────────────────────┐
│         Business Logic              │
│  (Courses, Lessons, Users Services) │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      StorageProvider Interface      │
│  save() | delete() | getUrl()       │
└──────────────┬──────────────────────┘
               │
        ┌──────┴──────┐
        ▼             ▼
┌───────────────┐ ┌───────────────┐
│ LocalStorage  │ │  S3Storage    │
│ Provider      │ │  Provider     │
└───────────────┘ └───────────────┘
```

---

## 📝 Interface Comum

```typescript
// utils/storage/index.ts
export interface StorageProvider {
  /** Salva arquivo e retorna chave/URL pública */
  save(file: Buffer, key: string, options?: SaveOptions): Promise<string>;
  
  /** Remove arquivo pelo key */
  delete(key: string): Promise<void>;
  
  /** Retorna URL pública para acesso */
  getUrl(key: string): string;
  
  /** (Opcional) URL assinada para acesso temporário */
  getSignedUrl?(key: string, expiresInSeconds: number): Promise<string>;
  
  /** Verifica se arquivo existe */
  exists?(key: string): Promise<boolean>;
}

export interface SaveOptions {
  contentType?: string;
  cacheControl?: string;
  metadata?: Record<string, string>;
}

export type StorageType = 'local' | 's3';
```

---

## 💾 LocalStorage Provider

```typescript
// utils/storage/local.ts
import { StorageProvider, SaveOptions } from './index';
import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export class LocalStorageProvider implements StorageProvider {
  private basePath: string;
  private publicUrl: string;

  constructor(basePath: string = process.env.UPLOAD_DIR || './uploads', publicUrl: string = '') {
    this.basePath = path.resolve(basePath);
    this.publicUrl = publicUrl.replace(/\/$/, ''); // Remove trailing slash
    this.ensureBaseDir();
  }

  private async ensureBaseDir() {
    await fs.mkdir(this.basePath, { recursive: true });
  }

  async save(file: Buffer, key: string, options?: SaveOptions): Promise<string> {
    const filePath = path.join(this.basePath, key);
    const dir = path.dirname(filePath);
    
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, file);
    
    return this.getUrl(key);
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.basePath, key);
    try {
      await fs.unlink(filePath);
      // Remove diretórios vazios recursivamente
      await this.removeEmptyDirs(path.dirname(filePath));
    } catch (error: any) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  getUrl(key: string): string {
    if (this.publicUrl) {
      return `${this.publicUrl}/${key}`;
    }
    // Para desenvolvimento: servir via Express static
    return `/uploads/${key}`;
  }

  async exists(key: string): Promise<boolean> {
    const filePath = path.join(this.basePath, key);
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  private async removeEmptyDirs(dir: string) {
    if (dir === this.basePath) return;
    
    try {
      const entries = await fs.readdir(dir);
      if (entries.length === 0) {
        await fs.rmdir(dir);
        await this.removeEmptyDirs(path.dirname(dir));
      }
    } catch {
      // Ignora erros
    }
  }
}
```

### Estrutura de Pastas (Local)
```
uploads/
├── videos/
│   └── {courseId}/
│       ├── {uuid}.mp4
│       └── {uuid}.webm
├── thumbnails/
│   └── {courseId}/
│       └── {uuid}.webp
└── avatars/
    └── {userId}/
        └── {uuid}.webp
```

### Configuração Express (Servir arquivos estáticos)
```typescript
// app.ts
import express from 'express';
import path from 'path';

const app = express();

// Servir uploads em desenvolvimento
if (process.env.NODE_ENV === 'development') {
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
}

// Em produção com Local: usar Nginx/CloudFlare para servir /uploads
// Ou configurar publicUrl no provider
```

---

## ☁️ S3/MinIO Provider

```typescript
// utils/storage/s3.ts
import { StorageProvider, SaveOptions } from './index';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export class S3StorageProvider implements StorageProvider {
  private client: S3Client;
  private bucket: string;
  private publicUrl: string;

  constructor() {
    this.client = new S3Client({
      region: process.env.S3_REGION || 'us-east-1',
      endpoint: process.env.S3_ENDPOINT, // Para MinIO
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
      forcePathStyle: !!process.env.S3_ENDPOINT, // Necessário para MinIO
    });
    this.bucket = process.env.S3_BUCKET!;
    this.publicUrl = process.env.S3_PUBLIC_URL?.replace(/\/$/, '') || '';
  }

  async save(file: Buffer, key: string, options?: SaveOptions): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: file,
      ContentType: options?.contentType,
      CacheControl: options?.cacheControl || 'public, max-age=31536000',
      Metadata: options?.metadata,
    });
    
    await this.client.send(command);
    return this.getUrl(key);
  }

  async delete(key: string): Promise<void> {
    const command = new DeleteObjectCommand({ Bucket: this.bucket, Key: key });
    await this.client.send(command);
  }

  getUrl(key: string): string {
    if (this.publicUrl) {
      return `${this.publicUrl}/${key}`;
    }
    // URL padrão S3
    return `https://${this.bucket}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`;
  }

  async getSignedUrl(key: string, expiresInSeconds: number = 3600): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  async exists(key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({ Bucket: this.bucket, Key: key });
      await this.client.send(command);
      return true;
    } catch (error: any) {
      if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
        return false;
      }
      throw error;
    }
  }
}
```

---

## 🏭 Factory

```typescript
// utils/storage/index.ts
import { LocalStorageProvider } from './local';
import { S3StorageProvider } from './s3';
import { StorageProvider, StorageType } from './index';

let storageInstance: StorageProvider | null = null;

export const getStorageProvider = (): StorageProvider => {
  if (storageInstance) return storageInstance;

  const type = (process.env.STORAGE_TYPE as StorageType) || 'local';

  switch (type) {
    case 's3':
      storageInstance = new S3StorageProvider();
      break;
    case 'local':
    default:
      storageInstance = new LocalStorageProvider(
        process.env.UPLOAD_DIR,
        process.env.STORAGE_PUBLIC_URL // Opcional: URL base para arquivos locais
      );
      break;
  }

  return storageInstance;
};

// Para testes - permite mock
export const setStorageProvider = (provider: StorageProvider) => {
  storageInstance = provider;
};

export const resetStorageProvider = () => {
  storageInstance = null;
};
```

---

## 🔧 Uso nos Services

```typescript
// modules/lessons/lesson.service.ts
import { getStorageProvider } from '../../utils/storage';
import { v4 as uuidv4 } from 'uuid';

export class LessonService {
  private storage = getStorageProvider();

  async createLesson(courseId: string, data: CreateLessonDTO, videoFile?: Express.Multer.File) {
    let videoUrl: string | undefined;
    let videoStorageType: StorageType = 'local';

    if (videoFile) {
      const key = `videos/${courseId}/${uuidv4()}-${this.sanitizeFileName(videoFile.originalname)}`;
      videoUrl = await this.storage.save(videoFile.buffer, key, {
        contentType: videoFile.mimetype,
      });
      videoStorageType = process.env.STORAGE_TYPE as StorageType || 'local';
    }

    return prisma.lesson.create({
      data: {
        courseId,
        title: data.title,
        description: data.description,
        videoUrl,
        videoStorageType,
        durationSeconds: data.durationSeconds,
        orderIndex: data.orderIndex,
      },
    });
  }

  async deleteLesson(lessonId: string) {
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) throw new AppError('Aula não encontrada', 404);

    if (lesson.videoUrl) {
      // Extrair key da URL
      const key = this.extractKeyFromUrl(lesson.videoUrl);
      await this.storage.delete(key);
    }

    return prisma.lesson.delete({ where: { id: lessonId } });
  }

  private extractKeyFromUrl(url: string): string {
    // Para local: remove /uploads/ ou /api/v1/uploads/
    // Para S3: remove bucket URL
    const baseUrl = this.storage.getUrl('');
    if (url.startsWith(baseUrl)) {
      return url.slice(baseUrl.length + 1);
    }
    // Fallback: assume que é key direta
    return url;
  }

  private sanitizeFileName(name: string): string {
    return name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .substring(0, 100);
  }
}
```

---

## 📤 Upload com Multer (Backend)

```typescript
// middlewares/upload.ts
import multer from 'multer';
import { AppError } from '../utils/helpers';

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '524288000'); // 500MB
const ALLOWED_VIDEO_TYPES = (process.env.ALLOWED_VIDEO_TYPES || 'video/mp4,video/webm,video/quicktime').split(',');
const ALLOWED_IMAGE_TYPES = (process.env.ALLOWED_IMAGE_TYPES || 'image/jpeg,image/png,image/webp').split(',');

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = [...ALLOWED_VIDEO_TYPES, ...ALLOWED_IMAGE_TYPES];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(`Tipo de arquivo não permitido: ${file.mimetype}`, 400));
  }
};

export const upload = multer({
  storage: multer.memoryStorage(), // Buffer em memória para storage abstraction
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
});

// Middlewares específicos
export const uploadVideo = upload.single('video');
export const uploadThumbnail = upload.single('thumbnail');
export const uploadAvatar = upload.single('avatar');
```

### Uso no Controller
```typescript
// modules/lessons/lesson.controller.ts
import { uploadVideo } from '../../middlewares/upload';

router.post(
  '/', 
  authMiddleware, 
  uploadVideo, 
  validate(createLessonSchema), 
  lessonController.create
);

// Controller
create = async (req: AuthRequest, res: Response) => {
  const videoFile = req.file;
  const lesson = await lessonService.createLesson(req.params.courseId, req.body, videoFile);
  res.status(201).json({ success: true, data: lesson });
};
```

---

## 🎬 Video Streaming (Range Requests)

Para vídeos grandes, suporte a **streaming com Range Requests**:

```typescript
// utils/videoStream.ts
import { Request, Response } from 'express';
import { getStorageProvider } from '../utils/storage';
import { promises as fs } from 'fs';
import path from 'path';

export const streamVideo = async (req: Request, res: Response, videoKey: string) => {
  const storage = getStorageProvider();
  const range = req.headers.range;

  if (!range) {
    // Sem range - envia arquivo completo (para arquivos pequenos)
    const url = storage.getUrl(videoKey);
    return res.redirect(url);
  }

  // Para LocalStorage - implementar streaming com fs
  if (storage instanceof LocalStorageProvider) {
    const filePath = path.join(process.env.UPLOAD_DIR || './uploads', videoKey);
    
    try {
      const stat = await fs.stat(filePath);
      const fileSize = stat.size;
      
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;
      
      const file = await fs.open(filePath, 'r');
      const buffer = Buffer.alloc(chunkSize);
      await file.read(buffer, 0, chunkSize, start);
      await file.close();
      
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': 'video/mp4',
      });
      
      res.end(buffer);
    } catch (error) {
      res.status(404).end();
    }
  } else {
    // S3: redirecionar para signed URL com Range header
    // Ou usar CloudFront/CDN para streaming
    const signedUrl = await storage.getSignedUrl(videoKey, 3600);
    res.redirect(signedUrl);
  }
};
```

---

## 🔧 Configuração por Ambiente

### Desenvolvimento (.env)
```env
STORAGE_TYPE=local
UPLOAD_DIR=./uploads
STORAGE_PUBLIC_URL=http://localhost:3001/uploads
MAX_FILE_SIZE=524288000
```

### Produção Local (.env.production)
```env
STORAGE_TYPE=local
UPLOAD_DIR=/var/app/uploads
STORAGE_PUBLIC_URL=https://api.meudominio.com/uploads
# Nginx serve /var/app/uploads em https://api.meudominio.com/uploads
```

### Produção S3 (.env.production)
```env
STORAGE_TYPE=s3
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=AKIA...
S3_SECRET_ACCESS_KEY=...
S3_BUCKET=plataforma-cursos-prod
S3_PUBLIC_URL=https://plataforma-cursos-prod.s3.amazonaws.com
```

### Produção MinIO (.env.production)
```env
STORAGE_TYPE=s3
S3_ENDPOINT=https://minio.meudominio.com
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY=minioadmin
S3_BUCKET=plataforma-cursos
S3_PUBLIC_URL=https://minio.meudominio.com/plataforma-cursos
```

---

## 🧪 Testes

```typescript
// tests/storage.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LocalStorageProvider } from '../src/utils/storage/local';
import { S3StorageProvider } from '../src/utils/storage/s3';
import { setStorageProvider, resetStorageProvider } from '../src/utils/storage';

describe('Storage Providers', () => {
  beforeEach(() => {
    resetStorageProvider();
  });

  describe('LocalStorageProvider', () => {
    it('salva e recupera arquivo', async () => {
      const provider = new LocalStorageProvider('./test-uploads', 'http://localhost:3001');
      const content = Buffer.from('test video content');
      const key = 'videos/test/course1/video.mp4';
      
      const url = await provider.save(content, key);
      expect(url).toContain('course1/video.mp4');
      
      const exists = await provider.exists(key);
      expect(exists).toBe(true);
      
      await provider.delete(key);
      const existsAfter = await provider.exists(key);
      expect(existsAfter).toBe(false);
    });
  });

  describe('S3StorageProvider', () => {
    it('usa mock para testes', async () => {
      const mockProvider = {
        save: vi.fn().mockResolvedValue('https://bucket.s3.amazonaws.com/key'),
        delete: vi.fn().mockResolvedValue(undefined),
        getUrl: vi.fn().mockReturnValue('https://bucket.s3.amazonaws.com/key'),
        getSignedUrl: vi.fn().mockResolvedValue('signed-url'),
        exists: vi.fn().mockResolvedValue(true),
      };
      
      setStorageProvider(mockProvider as any);
      
      const provider = getStorageProvider();
      const url = await provider.save(Buffer.from('test'), 'key');
      
      expect(provider.save).toHaveBeenCalled();
      expect(url).toBe('https://bucket.s3.amazonaws.com/key');
    });
  });
});
```

---

## 📋 Checklist de Migração Local → S3

- [ ] Configurar bucket S3/MinIO com CORS adequado
- [ ] Definir `STORAGE_TYPE=s3` no .env
- [ ] Configurar credenciais S3
- [ ] Testar upload/download
- [ ] Configurar CDN/CloudFront para performance (opcional)
- [ ] Migrar arquivos existentes (script de migração)
- [ ] Atualizar `STORAGE_PUBLIC_URL` ou configurar CDN
- [ ] Testar streaming de vídeo (Range requests)
- [ ] Configurar backup/versionamento no bucket

> Atualização PR #2: consulte docs/DECISOES-TECNICAS.md e docs/VALIDACAO.md para os contratos alterados e o estado de validação. Refresh por POST, mídia privada por GET /api/v1/media/lessons/:id e /api/v1/media/courses/:id (sessão HttpOnly + autorização), listagem com status/sort e GET /api/v1/courses/summary. Upload temporário e sem servir /uploads publicamente. A entrega está em draft, não homologada.
