import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        contact: resolve(import.meta.dirname, 'contact.html'),
        payments: resolve(import.meta.dirname, 'payments.html'),
        privacy: resolve(import.meta.dirname, 'privacy.html'),
        preston: resolve(import.meta.dirname, 'preston.html'),
        lancaster: resolve(import.meta.dirname, 'lancaster.html'),
        chorley: resolve(import.meta.dirname, 'chorley.html'),
        blackpool: resolve(import.meta.dirname, 'blackpool.html'),
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
