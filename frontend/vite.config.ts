import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 通过 dev server 把 /api 代理到后端，避免 CORS 麻烦
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
