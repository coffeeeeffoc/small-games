import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
if (!process.argv.includes('--dist')) await import('./build.mjs');
const server = await createServer({
  root: fileURLToPath(new URL('../dist/', import.meta.url)),
  configFile: false,
  server: { host: '127.0.0.1', port: 5184, hmr: false },
  appType: 'mpa',
});
await server.listen();
server.printUrls();
