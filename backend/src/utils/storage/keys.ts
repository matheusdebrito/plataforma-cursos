import path from 'path';

// Chaves são geradas no servidor. Não aceitar URLs arbitrárias, caminhos
// absolutos, barras invertidas, percent-encoding ou segmentos de navegação.
export function isSafeStorageKey(key: string): boolean {
  return key.length > 0 && key.length <= 400 &&
    /^[a-zA-Z0-9._/-]+$/.test(key) &&
    key.split('/').every((part) => part !== '' && part !== '.' && part !== '..');
}

export function storageKeyFromUrl(url: string, baseUrl: string, folder: 'videos' | 'thumbnails', local: boolean): string | null {
  const base = baseUrl.replace(/\/+$/, '') + '/';
  let key = url.startsWith(base) ? url.slice(base.length) : null;
  if (!key && local) {
    // Compatibilidade com os URLs locais antigos após mudança de host/porta.
    try {
      const parsed = new URL(url, 'http://storage.local');
      if (parsed.pathname.startsWith('/uploads/') && !parsed.search && !parsed.hash) {
        key = parsed.pathname.slice('/uploads/'.length);
      }
    } catch { return null; }
  }
  return key && key.startsWith(folder + '/') && isSafeStorageKey(key) ? key : null;
}

export function resolveStoragePath(root: string, key: string): string {
  if (!isSafeStorageKey(key)) throw new Error('Chave de armazenamento inválida');
  const resolved = path.resolve(root, key);
  const relative = path.relative(path.resolve(root), resolved);
  if (!relative || relative.startsWith('..' + path.sep) || relative === '..' || path.isAbsolute(relative)) {
    throw new Error('Arquivo fora da raiz de armazenamento');
  }
  return resolved;
}
