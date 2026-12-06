// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { tokenStore } from './tokenStore';

describe('tokenStore', () => {
  beforeEach(() => {
    tokenStore.clear();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('mantém o access token apenas em memória', () => {
    const localStorageSpy = vi.spyOn(Storage.prototype, 'setItem');

    tokenStore.set('access-token-123');

    expect(tokenStore.get()).toBe('access-token-123');
    expect(localStorageSpy).not.toHaveBeenCalled();
    expect(localStorage.getItem('accessToken')).toBeNull();
  });

  it('notifica subscribers quando o token muda', () => {
    const listener = vi.fn();
    const unsubscribe = tokenStore.subscribe(listener);

    tokenStore.set('new-token');
    tokenStore.clear();
    unsubscribe();
    tokenStore.set('ignored-token');

    expect(listener).toHaveBeenNthCalledWith(1, 'new-token');
    expect(listener).toHaveBeenNthCalledWith(2, null);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
