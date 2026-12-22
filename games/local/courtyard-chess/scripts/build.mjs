import assert from 'node:assert/strict';
import path from 'node:path';
import { cp, readFile } from 'node:fs/promises';
import { clearOutput } from '../../carding-car/scripts/clear-output.mjs';
import { gameRoot, save } from '../../../../platforms/creator-club/stage.mjs';
import { artifactManifest, verifyPrebuilt } from './artifact.mjs';

const id = 'courtyard-chess',
  root = gameRoot(id);
const target = process.argv[2] ?? 'web-mobile';
assert.equal(target, 'web-mobile', 'Use the channel build profile for native exports');
const prebuilt = process.env.COURTYARD_CHESS_PREBUILT_DIR;
const dist = path.join(root, 'dist');
if (prebuilt) {
  const source = await verifyPrebuilt(path.resolve(prebuilt));
  if (source !== dist) {
    await clearOutput(dist);
    await cp(source, dist, { recursive: true });
  }
} else {
  const { compileCreator, installWeb } = await import(
    '../../../../platforms/creator-club/build.mjs'
  );
  const { game, out } = await compileCreator(id, target);
  // Standalone and Shell builds are playable offline and honour ?dev=1.
  // The separate channel builder installs the chosen service and ad settings.
  await installWeb(out, game, { COMPETITION_SERVICE_ENABLED: '0', H5_ADS_ENABLED: '0' });
  assert(
    (await readFile(path.join(out, 'dev-mode.js'))).equals(
      await readFile(path.join(root, 'dev-mode.js')),
    ),
  );
  await save(path.join(out, 'build-info.json'), await artifactManifest(out));
  await clearOutput(dist);
  await cp(out, dist, { recursive: true });
}
console.log('童年石子棋 Web ' + dist);
