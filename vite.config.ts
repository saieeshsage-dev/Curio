import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleApiRequest } from './server/apiHandler';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'curio-backend-api',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && (req.url.startsWith('/api/') || req.url === '/api' || req.url.startsWith('/api?'))) {
            handleApiRequest(req, res, next);
          } else {
            next();
          }
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && (req.url.startsWith('/api/') || req.url === '/api' || req.url.startsWith('/api?'))) {
            handleApiRequest(req, res, next);
          } else {
            next();
          }
        });
      },
    },
  ],
  server: {
    port: 5173,
    host: true,
  },
});
