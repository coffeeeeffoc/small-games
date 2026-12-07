import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { editorRoot } from '../../carding-car/scripts/toolchain.mjs';
import { verifyPrebuilt } from './artifact.mjs';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const prebuilt = process.env.CARROM_CLUB_PREBUILT_DIR;
if (prebuilt) await verifyPrebuilt(prebuilt);
const types = prebuilt
  ? path.resolve(prebuilt, 'cc.d.ts')
  : path.join(editorRoot, 'resources/resources/3d/engine/bin/.declarations/cc.d.ts');
const dir = path.join(root, 'reports');
await mkdir(dir, { recursive: true });
const config = path.join(dir, 'typecheck.json');
await writeFile(
  config,
  JSON.stringify({
    compilerOptions: {
      target: 'ES2021',
      module: 'ESNext',
      moduleResolution: 'Bundler',
      experimentalDecorators: true,
      skipLibCheck: true,
      noEmit: true,
      strict: false,
      types: [],
    },
    include: [
      path.join(root, 'assets/scripts/**/*.ts').replaceAll('\\', '/'),
      types.replaceAll('\\', '/'),
    ],
  }),
);
const tsc = fileURLToPath(new URL('bin/tsc', import.meta.resolve('typescript/package.json')));
process.exitCode =
  spawnSync(process.execPath, [tsc, '-p', config], { stdio: 'inherit' }).status ?? 1;
