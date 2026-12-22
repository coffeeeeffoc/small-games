import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  publicDir: 'public',
  // WeChat and H5 exports are swapped as directories. Do not hold handles on them.
  server: { watch: { ignored: ['**/outputs/**', '**/build/**'] } },
  build: { target: 'es2020' },
});
