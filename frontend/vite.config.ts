import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import process from 'node:process';

const apiProxyTarget = process.env.API_PROXY_TARGET || 'http://127.0.0.1:3001';
const devServerPort = Number(process.env.DEV_SERVER_PORT) || 5173;

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: devServerPort,
    strictPort: Boolean(process.env.DEV_SERVER_PORT),
    host: true,
    proxy: {
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
    host: true,
    proxy: {
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
});
