import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig(({ mode }) => {
  const isHttps = mode === 'https';
  return {
    base: './',
    plugins: isHttps ? [basicSsl()] : [],
    server: {
      host: true,
      port: 5173,
      https: isHttps,
    },
    preview: {
      host: true,
      port: 4173,
    },
  };
});
