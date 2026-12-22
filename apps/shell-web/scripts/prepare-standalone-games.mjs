import { writeLegacyGameRedirects } from './legacy-game-redirects.mjs';
import { spawnSync } from 'node:child_process';
import { access, cp, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  localClientEnv,
  carromH5Client,
} from '../../../games/local/carrom-club/network-config.mjs';
import { buildCompetition } from '../../../scripts/competition-build.mjs';

const workspace = new URL('../../../', import.meta.url);
const catalog = JSON.parse(
  await readFile(new URL('../src/standalone-games.json', import.meta.url)),
);
for (const game of catalog) {
  try {
    await access(new URL(`${game.source}/package.json`, workspace));
  } catch {
    throw new Error(`Game source missing: ${game.source}. For submodules, run pnpm games:init.`);
  }
}
// Turbo reuses the Game builds when the parent build has already completed them.
const result = spawnSync(
  process.env.npm_execpath || (process.platform === 'win32' ? 'pnpm.exe' : 'pnpm'),
  [
    'exec',
    'turbo',
    'run',
    'build',
    ...catalog.map((game) => `--filter=./${game.source}`),
    '--concurrency=1',
  ],
  { cwd: fileURLToPath(workspace), stdio: 'inherit' },
);
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
// Both Shell build tasks disable caching: this step also patches dependency dist files,
// which Turbo may restore independently. Always apply it before copying the Pages site.
await buildCompetition();

const destination = new URL('../public/games/', import.meta.url);
// This is only the Shell's generated directory, never a submodule checkout.
await rm(destination, { recursive: true, force: true });
for (const game of catalog) {
  const source = new URL(`${game.source}/${game.output}/`, workspace);
  await access(new URL('index.html', source));
  const gameDir = new URL(`${game.id}/`, destination);
  await cp(source, gameDir, { recursive: true });
  // Existing native clients still resolve their pinned remote assets here.
  // They are not part of the new Web/WeChat game's dist or its loading path.
  if (game.id === 'travel-bund') {
    for (const name of ['life', 'world']) {
      await cp(new URL(`assets/bund/runtime/${name}/`, workspace), new URL(`${name}/`, gameDir), {
        recursive: true,
        filter: (file) => !/\.[^/\\]+$/.test(file) || /(?:\.glb|[/\\]world\.json)$/.test(file),
      });
    }
  }
  if (game.id === 'carrom-club' && process.argv.includes('--local')) {
    await writeFile(
      new URL('competition-client.js', gameDir),
      await carromH5Client(localClientEnv()),
    );
  }
}

await writeLegacyGameRedirects(
  fileURLToPath(destination),
  catalog.map((game) => game.id),
);
