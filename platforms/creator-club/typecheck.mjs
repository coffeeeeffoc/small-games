import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { editorRoot } from '../../games/local/carding-car/scripts/toolchain.mjs';
import { creatorClubAdapters, gameRoot, repo, save, shared } from './stage.mjs';

// Type-check the actual adapters with their original JavaScript rule modules.
// Only the ./game/Game import is virtual until the Creator project is assembled.
const selected = process.argv[2];
if (selected && !creatorClubAdapters.includes(selected)) throw Error('Unknown Creator adapter');
const prebuilt = selected === 'courtyard-chess' && process.env.COURTYARD_CHESS_PREBUILT_DIR;
const types = prebuilt
  ? path.resolve(prebuilt, 'cc.d.ts')
  : path.join(editorRoot, 'resources/resources/3d/engine/bin/.declarations/cc.d.ts');
await access(types);
const require = createRequire(
  path.join(
    repo,
    selected === 'courtyard-chess'
      ? 'games/local/courtyard-chess/package.json'
      : 'games/local/carrom-club/package.json',
  ),
);
const tsc = path.resolve(path.dirname(require.resolve('typescript/package.json')), 'bin/tsc');
for (const id of selected ? [selected] : creatorClubAdapters) {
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
