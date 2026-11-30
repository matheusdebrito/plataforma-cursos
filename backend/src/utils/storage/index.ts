// Interface comum para Storage Providers

export type StorageType = 'local' | 's3';

export interface SaveOptions {
  contentType?: string;
  cacheControl?: string;
  metadata?: Record<string, string>;
}

export interface StorageProvider {
  /** Salva arquivo e retorna chave/URL pública */
  save(file: Buffer, key: string, options?: SaveOptions): Promise<string>;

  /** Copia/stream de arquivo temporário sem carregar o vídeo em RAM. */
  saveFromPath(filePath: string, key: string, options?: SaveOptions): Promise<string>;

  /** Remove arquivo pela key */
  delete(key: string): Promise<void>;

  /** Retorna URL pública para acesso */
  getUrl(key: string): string;

  /** (Opcional) URL assinada para acesso temporário */
  getSignedUrl?(key: string, expiresInSeconds: number): Promise<string>;

  /** Verifica se arquivo existe */
  exists?(key: string): Promise<boolean>;
}
