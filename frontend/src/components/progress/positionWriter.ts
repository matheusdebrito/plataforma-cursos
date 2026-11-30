// Serializa gravações e conserva a última posição solicitada (inclusive zero).
export function createPositionWriter(
  send: (seconds: number) => Promise<void>,
  report: (status: 'saving' | 'saved' | 'error') => void
) {
  let pending: number | undefined;
  let active: Promise<void> | undefined;
  let lastSaved: number | undefined;
  async function drain() {
    while (pending !== undefined) {
      const seconds = pending;
      pending = undefined;
      if (seconds === lastSaved) continue;
      report('saving');
      try {
        await send(seconds);
        lastSaved = seconds;
        report('saved');
      } catch {
        report('error');
      }
    }
  }
  return {
    submit(seconds: number) {
      if (!Number.isFinite(seconds) || seconds < 0) return Promise.resolve();
      pending = Math.floor(seconds);
      if (!active) {
        // Microtask: garante que active seja atribuída antes de drain começar.
        active = Promise.resolve().then(async () => {
          try {
            do {
              await drain();
            } while (pending !== undefined);
          } finally {
            active = undefined;
          }
        });
      }
      return active;
    },
  };
}
