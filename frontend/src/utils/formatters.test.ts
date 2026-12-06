import { describe, it, expect } from 'vitest';
import { formatDuration, formatNumber, formatPercent, truncate, slugify } from './formatters';

describe('formatters', () => {
  it('formatDuration', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3661)).toBe('1:01:01');
  });
  it('formatNumber', () => {
    expect(formatNumber(1500)).toBe('1.5K');
    expect(formatNumber(2000000)).toBe('2.0M');
    expect(formatNumber(42)).toBe('42');
  });
  it('formatPercent', () => {
    expect(formatPercent(33.6)).toBe('34%');
  });
  it('truncate', () => {
    expect(truncate('hello world', 5)).toBe('hello...');
    expect(truncate('hi', 5)).toBe('hi');
  });
  it('slugify', () => {
    expect(slugify('Olá Mundo!')).toBe('ola-mundo');
  });
});
