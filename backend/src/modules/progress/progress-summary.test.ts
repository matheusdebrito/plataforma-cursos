import { describe, expect, it } from 'vitest';
import { summarizeProgress } from './progress-summary';

describe('Progresso derivado das aulas', () => {
  const completed = { progresses: [{ completed: true }] };
  const unfinished = { progresses: [{ completed: false }] };
  const newLesson = { progresses: [] };
  it('retorna zero para um curso vazio', () => {
    expect(summarizeProgress([])).toEqual({
      totalLessons: 0,
      completedLessons: 0,
      progressPercent: 0,
    });
  });
  it('recalcula o percentual ao adicionar ou remover aulas', () => {
    expect(summarizeProgress([completed, unfinished])).toEqual({
      totalLessons: 2,
      completedLessons: 1,
      progressPercent: 50,
    });
    expect(summarizeProgress([completed, unfinished, newLesson]).progressPercent).toBe(33);
    expect(summarizeProgress([completed]).progressPercent).toBe(100);
  });
  it('não arredonda um curso incompleto para 100%', () => {
    expect(summarizeProgress([...Array(199).fill(completed), unfinished]).progressPercent).toBe(99);
  });
  it('não considera uma posição parcial como conclusão', () => {
    expect(summarizeProgress([unfinished, newLesson]).completedLessons).toBe(0);
  });
});
