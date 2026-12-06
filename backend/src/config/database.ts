// Cliente Prisma singleton com configuração otimizada

import { Prisma, PrismaClient } from '@prisma/client';
import { isDevelopment } from './env';

// Evita múltiplas instâncias em desenvolvimento (hot reload)
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: isDevelopment ? ['query', 'error', 'warn'] : ['error'],
    errorFormat: 'pretty',
  });

if (isDevelopment) globalForPrisma.prisma = prisma;

// Helper para transações com retry
export async function withTransaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  options?: { maxRetries?: number; timeout?: number }
): Promise<T> {
  const maxRetries = options?.maxRetries ?? 3;
  const timeout = options?.timeout ?? 5000;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await prisma.$transaction(fn, { timeout });
    } catch (error: unknown) {
      // Retry em erros de deadlock/serialization
      const prismaError = error as { code?: string; message?: string };
      const isRetryable =
        prismaError.code === 'P2034' || // Transaction conflict
        prismaError.code === 'P2002' || // Unique constraint (race condition)
        prismaError.message?.includes('deadlock');

      if (isRetryable && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 100 * attempt));
        continue;
      }
      throw error;
    }
  }

  throw new Error('Max retries exceeded');
}

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});
