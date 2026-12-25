import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const modules = {
  'Archive.ts': './Archive.ts',
  'Squadron.ts': './Squadron.ts',
  'Operations.ts': './Operations.ts',
  'Fight.ts': './Fight.ts',
  'Deck.ts': './Deck.ts',
  'Panels.ts': './Panels.ts',
  'arena.ts': './arena.ts',
  'club-wallet.js': '../../../games/local/carrom-club/src/club-wallet.mjs',
  'game-services.js': '../game-services.js',
  'client.js': '../client.js',
  'legacy-polyfills.js': '../legacy-polyfills.js',
};

// The two projects have independent Creator AssetDBs. Their actual common source and its
// loader, including the identity adapter and economy rules, are part of both artifact hashes.
export async function hashSortie(hash) {
  for (const file of ['./stage.mjs', ...Object.values(modules)]) {
    hash.update(file + '\0');
    hash.update((await readFile(new URL(file, import.meta.url), 'utf8')).replaceAll('\r\n', '\n'));
  }
}
export async function stageSortie(root) {
  const dir = path.join(root, 'assets/scripts/sortie');
  await mkdir(dir, { recursive: true });
  for (const [name, file] of Object.entries(modules)) {
    const raw = await readFile(fileURLToPath(new URL(file, import.meta.url)), 'utf8');
    // Creator treats array spread as concat, including for Set, strings and URL iterators.
    const source = raw
      .replaceAll('[...candidate.searchParams.keys()]', 'Array.from(candidate.searchParams.keys())')
      .replaceAll('[...volatile,', '[...Array.from(volatile),')
      .replaceAll('[...scopes]', 'Array.from(scopes)')
      .replaceAll('[...value].reduce', 'Array.from(value).reduce')
      .replaceAll('../game-services.js', './game-services.js')
      .replaceAll('../../../games/local/carrom-club/src/club-wallet.mjs', './club-wallet.js')
      .replace(/(from ['"]\.\/\w+)\.ts(['"])/g, '$1$2');
    await writeFile(path.join(dir, name), source);
  }
}
