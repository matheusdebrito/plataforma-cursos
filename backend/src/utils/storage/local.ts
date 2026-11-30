// Local Storage Provider - salva arquivos no filesystem

import { promises as fs, constants } from 'fs';
import { resolveStoragePath } from './keys';
import path from 'path';
import { randomUUID as uuidv4 } from 'crypto';
import { StorageProvider, SaveOptions } from './index';

export class LocalStorageProvider implements StorageProvider {
  private basePath: string;
  private publicUrl: string;

  constructor(basePath: string = './uploads', publicUrl: string = '') {
    this.basePath = path.resolve(basePath);
    this.publicUrl = publicUrl.replace(/\/$/, '');
    // O diretório é criado de forma aguardada antes de cada gravação.
  }

  async save(file: Buffer, key: string, _options?: SaveOptions): Promise<string> {
    const filePath = resolveStoragePath(this.basePath, key);
    const dir = path.dirname(filePath);

    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, file);

    return this.getUrl(key);
  }

  async saveFromPath(source: string, key: string, _options?: SaveOptions): Promise<string> {
    const filePath = resolveStoragePath(this.basePath, key);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.copyFile(source, filePath, constants.COPYFILE_EXCL);
    return this.getUrl(key);
  }

  async readPath(key: string): Promise<string> {
    const candidate = resolveStoragePath(this.basePath, key);
    const root = await fs.realpath(this.basePath);
    const actual = await fs.realpath(candidate);
    const relative = path.relative(root, actual);
    if (
      !relative ||
      relative === '..' ||
      relative.startsWith('..' + path.sep) ||
      path.isAbsolute(relative)
    ) {
      throw new Error('Arquivo fora da raiz');
    }
    return actual;
  }

  async delete(key: string): Promise<void> {
    const filePath = resolveStoragePath(this.basePath, key);
    try {
      await fs.unlink(filePath);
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
    const filePath = resolveStoragePath(this.basePath, key);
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

  // Helper para gerar key estruturada
  static generateKey(
    type: 'videos' | 'thumbnails' | 'avatars',
    entityId: string,
    originalName: string
  ): string {
    const ext = path.extname(originalName).toLowerCase();
    const sanitized = originalName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .substring(0, 100);
    return `${type}/${entityId}/${uuidv4()}-${sanitized}${ext}`;
  }
}
