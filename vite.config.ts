import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsDir: 'bundle',
    emptyOutDir: true,
    sourcemap: false,
  },
});
