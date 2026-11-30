// Configuração e Factory de Storage (Local/S3/MinIO)

import { env } from './env';
import { LocalStorageProvider } from '../utils/storage/local';
import { S3StorageProvider } from '../utils/storage/s3';
import { StorageProvider, StorageType } from '../utils/storage';

let storageInstance: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (storageInstance) return storageInstance;

  const type = env.STORAGE_TYPE as StorageType;

  switch (type) {
    case 's3':
      storageInstance = new S3StorageProvider({
        endpoint: env.S3_ENDPOINT || '',
        region: env.S3_REGION || 'us-east-1',
        accessKeyId: env.S3_ACCESS_KEY_ID || '',
        secretAccessKey: env.S3_SECRET_ACCESS_KEY || '',
        bucket: env.S3_BUCKET || 'plataforma-cursos',
        publicUrl: env.S3_PUBLIC_URL,
      });
      break;
    case 'local':
    default:
      storageInstance = new LocalStorageProvider(env.UPLOAD_DIR, env.STORAGE_PUBLIC_URL);
      break;
  }

  return storageInstance;
}

// Para testes - permite mock
export function setStorageProvider(provider: StorageProvider) {
  storageInstance = provider;
}

export function resetStorageProvider() {
  storageInstance = null;
}
