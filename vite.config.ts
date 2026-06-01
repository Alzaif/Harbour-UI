import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

const portcullisTarget =
  process.env.VITE_PORTCULLIS_PROXY_TARGET ?? 'http://localhost:3000';
const stackTarget =
  process.env.VITE_STACK_PROXY_TARGET ?? 'http://localhost:3010';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  envPrefix: 'VITE_',
  server: {
    proxy: {
      // Portcullis completes login here (code + state). Shell callback is state-only — serve SPA.
      '/oauth/callback': {
        target: portcullisTarget,
        changeOrigin: true,
        bypass(req) {
          const url = new URL(req.url ?? '', 'http://vite.local');
          if (!url.searchParams.has('code')) {
            return '/index.html';
          }
        },
      },
      '/oauth/authorize': { target: portcullisTarget, changeOrigin: true },
      '/oauth/userinfo': { target: portcullisTarget, changeOrigin: true },
      '/oauth/logout': { target: portcullisTarget, changeOrigin: true },
      '/auth': { target: portcullisTarget, changeOrigin: true },
      '/.well-known': { target: portcullisTarget, changeOrigin: true },
      '/api/stack': { target: stackTarget, changeOrigin: true },
    },
  },
});
