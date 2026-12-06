import { afterEach, describe, expect, it } from 'vitest';
import { api } from './api';

describe('api client', () => {
  const originalAdapter = api.defaults.adapter;

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it('envia FormData como multipart, sem converter para JSON', async () => {
    let receivedData: unknown;
    let receivedContentType: string | undefined;

    api.defaults.adapter = async (config) => {
      receivedData = config.data;
      receivedContentType = config.headers.getContentType()?.toString();
      return {
        data: { success: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const formData = new FormData();
    formData.append('video', new File(['conteudo'], 'aula.mp4', { type: 'video/mp4' }));

    await api.post('/courses/course-1/lessons', formData);

    expect(receivedData).toBe(formData);
    expect(receivedContentType ?? '').not.toContain('application/json');
  });
});
