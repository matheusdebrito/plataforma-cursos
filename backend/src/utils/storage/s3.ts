// S3/MinIO Storage Provider

import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID as uuidv4 } from 'crypto';
import { createReadStream, promises as fs } from 'fs';
import { StorageProvider, SaveOptions } from './index';

export interface S3Config {
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicUrl?: string;
}

export class S3StorageProvider implements StorageProvider {
  private client: S3Client;
  private bucket: string;
  private publicUrl: string;
  private region: string;
  private endpoint: string;

  constructor(config: S3Config) {
    this.client = new S3Client({
      region: config.region,
      endpoint: config.endpoint || undefined,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      forcePathStyle: !!config.endpoint, // Necessário para MinIO
    });
    this.bucket = config.bucket;
    this.region = config.region;
    this.endpoint = config.endpoint.replace(/\/$/, '');
    this.publicUrl = config.publicUrl?.replace(/\/$/, '') || '';
  }

  async save(file: Buffer, key: string, options?: SaveOptions): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: file,
      ContentType: options?.contentType,
      CacheControl: options?.cacheControl || 'private, no-store',
      Metadata: options?.metadata,
    });

    await this.client.send(command);
    return this.getUrl(key);
  }

  async saveFromPath(filePath: string, key: string, options?: SaveOptions): Promise<string> {
    const { size } = await fs.stat(filePath);
    const body = createReadStream(filePath);
    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: body,
          ContentLength: size,
          ContentType: options?.contentType,
          CacheControl: 'private, no-store',
          Metadata: options?.metadata,
        })
      );
      return this.getUrl(key);
    } finally {
      body.destroy();
    }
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
    if (this.endpoint) return `${this.endpoint}/${this.bucket}/${key}`;
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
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

  // Helper para gerar key estruturada
  static generateKey(
    type: 'videos' | 'thumbnails' | 'avatars',
    entityId: string,
    originalName: string
  ): string {
    const ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase();
    const sanitized = originalName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .substring(0, 100);
    return `${type}/${entityId}/${uuidv4()}-${sanitized}${ext}`;
  }
}
