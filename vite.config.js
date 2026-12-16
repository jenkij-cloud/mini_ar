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
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'vendor-three';
            if (id.includes('node_modules/mind-ar') || id.includes('@tensorflow/tfjs')) {
              return 'vendor-mindar';
            }
          },
        },
      },
    },
  };
});
