// Configuração do Express App

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import { env, isDevelopment } from './config/env';
import { router } from './routes';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import { globalRateLimiter } from './middlewares/rateLimiter';

export const createApp = () => {
  const app = express();

  // Trust proxy (para rate limiting e IPs reais atrás de proxy)
  app.set('trust proxy', 1);

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false, // Desabilita CSP para desenvolvimento
    })
  );

  // CORS
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true, // Permite cookies
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Rate limiting global
  app.use(globalRateLimiter);

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Cookie parser (para refresh token)
  app.use(cookieParser());

  // Servir arquivos estáticos em desenvolvimento
  if (isDevelopment) {
    app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
  }

  // Request ID para tracing
  app.use((req, res, next) => {
    req.headers['x-request-id'] = req.headers['x-request-id'] || crypto.randomUUID();
    res.setHeader('X-Request-ID', req.headers['x-request-id']);
    next();
  });

  // Rotas da API
  app.use(env.API_PREFIX, router);

  // 404 handler
  app.use(notFoundHandler);

  // Error handler (deve ser o último middleware)
  app.use(errorHandler);

  return app;
};
