// Entry point do servidor

import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/database';

const app = createApp();

const startServer = async () => {
  try {
    // Testa conexão com banco
    await prisma.$connect();
    console.log('✅ Conectado ao PostgreSQL');

    // Inicia servidor
    const server = app.listen(env.PORT, () => {
      console.log(
        `
🚀 Servidor rodando em http://localhost:${env.PORT}
📚 API: http://localhost:${env.PORT}${env.API_PREFIX}
🌍 Ambiente: ${env.NODE_ENV}
      `.trim()
      );
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`\n⚠️  Recebido ${signal}. Encerrando...`);
      server.close(async () => {
        await prisma.$disconnect();
        console.log('✅ Servidor encerrado com sucesso');
        process.exit(0);
      });

      // Force close após 10s
      setTimeout(() => {
        console.error('❌ Forçando encerramento');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
