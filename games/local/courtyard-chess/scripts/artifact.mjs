import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
async function files(dir) {
  const names = await readdir(dir, { recursive: true, withFileTypes: true });
  return names
    .filter((d) => d.isFile())
    .map((d) => path.relative(dir, path.join(d.parentPath, d.name)).replaceAll('\\', '/'))
    .sort();
}
// Runs on a clean producer checkout, before installation of any packages.
export async function sourceHash() {
  const inputs = [
    'package.json',
    'dev-mode.js',
    '../carding-car/scripts/cocos-branding.mjs',
    '../carding-car/scripts/toolchain.mjs',
    '../carding-car/scripts/clear-output.mjs',
    '../carding-car/scripts/native-targets.mjs',
    '../carrom-club/scripts/build-platform.mjs',
    '../carrom-club/src/club-wallet.mjs',
    '../../../platforms/creator-club/stage.mjs',
    '../../../platforms/creator-club/build.mjs',
    '../../../platforms/creator-club/safe-area.js',
    '../../../platforms/dev-tools/session.mjs',
    '../../../platforms/competition/client.js',
    '../../../platforms/competition/legacy-polyfills.js',
    '../../../platforms/h5/dev-mode.js',
    '../../../platforms/h5/platform-ads.js',
    '../../../platforms/h5/interstitial.js',
    '../../../platforms/h5/game-rewards.js',
    '../../../scripts/h5-ad-config.mjs',
    '../../../scripts/competition-h5-service.mjs',
    '../../../scripts/competition-service-config.mjs',
    '../../../scripts/taptap-services-config.mjs',
  ];
  for (const dir of [
    'creator',
    'rules',
    'scripts',
    '../../../platforms/creator-club/project',
    '../../../platforms/creator-club/src',
  ]) {
    for (const file of await files(path.join(root, dir))) inputs.push(dir + '/' + file);
  }
  const digest = createHash('sha256');
  for (const file of inputs.sort()) {
    const bytes = await readFile(path.join(root, file));
    digest.update(
      file +
        '\0' +
        hash(
          /\.(png|jpe?g|wav|mp3|webp)$/i.test(file)
            ? bytes
            : bytes.toString('utf8').replaceAll('\r\n', '\n'),
        ) +
        '\0',
    );
  }
  return digest.digest('hex');
}
export async function artifactManifest(dist) {
  const inventory = {};
  for (const file of await files(dist))
    if (file !== 'build-info.json') inventory[file] = hash(await readFile(path.join(dist, file)));
  return {
    game: 'courtyard-chess',
    creator: '3.8.8',
    target: 'web-mobile',
    sourceHash: await sourceHash(),
    files: inventory,
  };
}
export async function verifyPrebuilt(directory) {
  const dist = path.resolve(directory, 'dist');
  const data = JSON.parse(await readFile(path.join(dist, 'build-info.json'), 'utf8'));
  assert(
    ['index.html', 'startup.png', 'dev-mode.js', 'competition-client.js'].every(
      (f) => data.files?.[f],
    ) && Object.keys(data.files).some((f) => /^assets\/main\/index.*\.js$/.test(f)),
    'Missing courtyard game files',
  );
  assert.deepEqual(
    data,
    await artifactManifest(dist),
    'Courtyard artifact differs from current sources or file inventory',
  );
  assert((await stat(path.resolve(directory, 'cc.d.ts'))).size > 0);
  return dist;
}
