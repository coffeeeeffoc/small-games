import { defineConfig } from 'vite';

export default defineConfig({ publicDir: 'assets', base: './', build: { target: 'es2022' } });
