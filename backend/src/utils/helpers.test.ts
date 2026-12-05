import { describe, it, expect } from 'vitest';
import { sanitizeFileName, formatDuration, getPaginationParams, isValidUUID } from './helpers';

describe('helpers', () => {
  it('sanitizeFileName removes accents and special chars', () => {
    expect(sanitizeFileName('Vídeo Aula #1.mp4')).toBe('Video_Aula__1.mp4'.slice(0, 100));
  });

  it('formatDuration formats seconds', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3661)).toBe('1:01:01');
  });

  it('getPaginationParams clamps values', () => {
    expect(getPaginationParams({ page: '0', limit: '1000' })).toEqual({ page: 1, limit: 50 });
    expect(getPaginationParams({})).toEqual({ page: 1, limit: 10 });
  });

  it('isValidUUID validates uuid v4', () => {
    expect(isValidUUID('123e4567-e89b-42d3-a456-426614174000')).toBe(true);
    expect(isValidUUID('not-a-uuid')).toBe(false);
  });
});
