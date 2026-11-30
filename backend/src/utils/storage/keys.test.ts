import { describe, expect, it } from 'vitest';
import path from 'path';
import { isSafeStorageKey, resolveStoragePath, storageKeyFromUrl } from './keys';

describe('Confinamento de arquivos de cursos', () => {
  it('resolve chaves locais legadas sem depender do host antigo', () => {
    expect(
      storageKeyFromUrl('http://localhost:3001/uploads/videos/a/a.mp4', '/uploads/', 'videos', true)
    ).toBe('videos/a/a.mp4');
  });
  it.each([
    '../secret',
    '/etc/passwd',
    'videos/../secret',
    'videos/%2e%2e/a',
    'videos//a',
    'videos\\a',
  ])('rejeita chave insegura %s', (key) => expect(isSafeStorageKey(key)).toBe(false));
  it('não confunde imagem, vídeo e URL externa', () => {
    expect(storageKeyFromUrl('/uploads/thumbnails/a.jpg', '/uploads/', 'videos', true)).toBeNull();
    expect(storageKeyFromUrl('https://example.com/a.mp4', '/uploads/', 'videos', true)).toBeNull();
  });
  it('resolve arquivo dentro da raiz e rejeita travessia', () => {
    const root = path.resolve('uploads-test');
    expect(resolveStoragePath(root, 'videos/a.mp4')).toBe(path.join(root, 'videos/a.mp4'));
    expect(() => resolveStoragePath(root, '../other')).toThrow();
  });
});
