import { describe, expect, it, vi } from 'vitest';
import { createPositionWriter } from './positionWriter';

describe('gravação de posição de vídeo', () => {
  it('serializa gravações e preserva a última posição, mesmo ao voltar para zero', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const send = vi.fn(async (value: number) => {
      if (value === 12) await gate;
    });
    const writer = createPositionWriter(send, vi.fn());
    const first = writer.submit(12);
    await Promise.resolve();
    void writer.submit(25);
    void writer.submit(0);
    expect(send.mock.calls).toEqual([[12]]);
    release();
    await first;
    expect(send.mock.calls).toEqual([[12], [0]]);
  });
  it('permite tentar novamente uma posição cuja gravação falhou', async () => {
    const send = vi.fn().mockRejectedValueOnce(new Error('rede')).mockResolvedValue(undefined);
    const report = vi.fn();
    const writer = createPositionWriter(send, report);
    await writer.submit(7);
    await writer.submit(7);
    expect(send).toHaveBeenCalledTimes(2);
    expect(report.mock.calls).toEqual([['saving'], ['error'], ['saving'], ['saved']]);
  });
});
