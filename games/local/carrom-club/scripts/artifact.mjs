import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
async function files(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  assert(!entries.some((e) => e.isSymbolicLink()), 'Creator artifacts must contain regular files');
  return entries
    .filter((e) => e.isFile())
    .map((e) => path.relative(directory, path.join(e.parentPath, e.name)).replaceAll('\\', '/'))
    .sort();
}
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

export async function sourceHash() {
  const inputs = [
    'package.json',
    'tsconfig.json',
    'build.mjs',
    'network-config.mjs',
    'favicon.svg',
    'dev-mode.js',
    '../../../platforms/dev-tools/session.mjs',
    '../../../platforms/competition/client.js',
    '../../../platforms/competition/legacy-polyfills.js',
    '../../../scripts/h5-ad-config.mjs',
    '../../../platforms/h5/platform-ads.js',
    '../../../platforms/h5/interstitial.js',
    '../../../platforms/h5/game-rewards.js',
    '../carding-car/scripts/cocos-branding.mjs',
    '../carding-car/scripts/toolchain.mjs',
    '../carding-car/scripts/clear-output.mjs',
    '../carding-car/scripts/native-targets.mjs',
    '../night-overwatch/scripts/wechat-build.mjs',
  ];
  for (const dir of ['assets', 'settings', 'scripts', 'src'])
    for (const file of await files(path.join(root, dir))) inputs.push(dir + '/' + file);
  const hash = createHash('sha256');
  for (const file of inputs.sort()) {
    const bytes = await readFile(path.join(root, file));
    const content = /\.(?:png|jpe?g|webp|wav)$/i.test(file)
      ? bytes
      : bytes.toString('utf8').replaceAll('\r\n', '\n');
    hash.update(file + '\0' + sha256(content) + '\0');
  }
  return hash.digest('hex');
}

export async function artifactManifest(dist) {
  const manifest = {};
  for (const file of await files(dist))
    if (file !== 'build-info.json') manifest[file] = sha256(await readFile(path.join(dist, file)));
  return {
    creator: '3.8.8',
    target: 'web-mobile',
    sourceHash: await sourceHash(),
    files: manifest,
  };
}

export async function verifyPrebuilt(directory) {
  const dist = path.resolve(directory, 'dist');
  const metadata = JSON.parse(await readFile(path.join(dist, 'build-info.json'), 'utf8'));
  assert(
    metadata.files?.['index.html'] &&
      metadata.files['competition-client.js'] &&
      Object.keys(metadata.files).some((file) => /^assets\/main\/index.*\.js$/.test(file)),
    'Incomplete Carrom Creator artifact',
  );
  assert.deepEqual(
    metadata,
    await artifactManifest(dist),
    'Carrom Creator artifact differs from the current sources or file inventory',
  );
  await access(path.resolve(directory, 'cc.d.ts'));
  return dist;
}
