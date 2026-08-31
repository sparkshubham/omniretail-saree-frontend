import { defineConfig, type Connect, type ViteDevServer, type PreviewServer } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

function isSpaNavigation(req: Connect.IncomingMessage) {
  const url = (req.originalUrl ?? req.url ?? '').split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  if (url.startsWith('/api') || url.startsWith('/@') || url.startsWith('/src') || url.startsWith('/node_modules')) {
    return false;
  }
  const last = url.split('/').pop() ?? '';
  return !last.includes('.');
}

function spaFallback() {
  const middleware: Connect.NextHandleFunction = (req, _res, next) => {
    if (isSpaNavigation(req)) {
      req.url = '/index.html';
    }
    next();
  };

  return {
    name: 'spa-fallback',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  appType: 'spa',
  plugins: [react(), spaFallback()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
