import { mirrorConfig } from './scripts/mirror-config.mjs';
import { writeKit } from './scripts/offline-kit.mjs';
import { writePublicBooks } from './scripts/public-books.mjs';
import { fileURLToPath } from 'node:url';
import { basename } from 'node:path';
import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';

const output = new URL('./dist/', import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const name of [
  'index.html',
  'dev-mode.js',
  'app.js',
  'mobile-ui.js',
  'engine.js',
  'challenge.js',
  'word-flow.js',
  'library.js',
  'competition-renderer.js',
  'styles.css',
  'favicon.svg',
  'assets',
  'voyage',
]) {
  await cp(new URL(name, import.meta.url), new URL(name, output), {
    recursive: true,
    filter: (source) => name !== 'assets' || basename(source.toString()) !== 'books',
  });
}
await writePublicBooks(fileURLToPath(new URL('assets/english-dict', output)));
await cp(
  new URL('../carrom-club/src/club-wallet.mjs', import.meta.url),
  new URL('voyage/wallet.js', output),
);
const mirror = mirrorConfig();
if (mirror.url) {
  const target = new URL('voyage/resources.js', output);
  const original = await readFile(target, 'utf8');
  if (!original.includes('__CIYU_ASSETS__'))
    throw new Error('Missing mirror configuration placeholder');
  await writeFile(
    target,
    original.replaceAll('__CIYU_ASSETS__', () => JSON.stringify(mirror)),
  );
}
await writeKit(output);
