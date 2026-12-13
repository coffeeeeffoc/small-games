import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { editorRoot } from '../../games/local/carding-car/scripts/toolchain.mjs';
import { clubGames, gameRoot, repo, save, shared } from './stage.mjs';

// Type-check the actual adapters with their original JavaScript rule modules.
// Only the ./game/Game import is virtual until the Creator project is assembled.
const types = path.join(editorRoot, 'resources/resources/3d/engine/bin/.declarations/cc.d.ts');
await access(types);
const require = createRequire(path.join(repo, 'games/local/carrom-club/package.json'));
const tsc = path.resolve(path.dirname(require.resolve('typescript/package.json')), 'bin/tsc');
for (const id of clubGames) {
  const dir = path.join(repo, '.scratch/creator-club/types', id);
  const adapter = path.join(dir, 'game');
  const game = path.join(gameRoot(id), 'creator/Game');
  await mkdir(adapter, { recursive: true });
  const local = path.relative(adapter, game).replaceAll('\\', '/');
  await writeFile(
    path.join(adapter, 'Game.ts'),
    'export { Game } from ' + JSON.stringify(local) + ';\n',
  );
  const src = path.join(shared, 'src');
  const config = path.join(dir, 'tsconfig.json');
  await save(config, {
    compilerOptions: {
      target: 'ES2021',
      module: 'ESNext',
      moduleResolution: 'Bundler',
      experimentalDecorators: true,
      types: [],
      skipLibCheck: true,
      noEmit: true,
      allowJs: true,
      strict: false,
      rootDirs: [src, dir],
    },
    files: [path.join(src, 'Club.ts'), types],
  });
  const result = spawnSync(process.execPath, [tsc, '-p', config], { stdio: 'inherit' });
  if (result.status !== 0) process.exitCode = 1;
  else console.log('CREATOR_TYPES_OK ' + id);
}
