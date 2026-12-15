import { cp, mkdir, rm } from 'node:fs/promises';
import { build } from 'esbuild';

const dist = new URL('./dist/', import.meta.url);
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const entry of [
  'index.html',
  'style.css',
  'dev-mode.js',
  'art',
  'node_modules/three/LICENSE',
]) {
  await cp(
    new URL(entry, import.meta.url),
    new URL(entry.endsWith('LICENSE') ? 'THREE-LICENSE.txt' : entry, dist),
    { recursive: true },
  );
}
await build({
  entryPoints: ['src/main.mjs'],
  bundle: true,
  minify: true,
  legalComments: 'eof',
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  outfile: 'dist/flight.js',
  logLevel: 'info',
});
console.log('无界滑行 · 静态资源已写入 dist/');
