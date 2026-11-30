import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(root, './src'),
      '@components': path.resolve(root, './src/components'),
      '@pages': path.resolve(root, './src/pages'),
      '@hooks': path.resolve(root, './src/hooks'),
      '@services': path.resolve(root, './src/services'),
      '@contexts': path.resolve(root, './src/contexts'),
      '@types': path.resolve(root, './src/types'),
      '@utils': path.resolve(root, './src/utils'),
      '@styles': path.resolve(root, './src/styles'),
    },
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET || 'http://localhost:3001',
        changeOrigin: true, cookieDomainRewrite: 'localhost',
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});

