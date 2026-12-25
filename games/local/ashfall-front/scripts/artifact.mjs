import { hashSortie } from '../../../../platforms/competition/sortie/stage.mjs';
import { createHash } from 'node:crypto';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { h5AdConfig } from '../../../../scripts/h5-ad-config.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
export async function sourceHash(directory = root) {
  const files = [
    'package.json',
    'tsconfig.json',
    'src/core.mjs',
    'src/duel.mjs',
    'src/levels.mjs',
    'src/progress.mjs',
    'src/host.mjs',
    'src/rewards.mjs',
    'src/weapons.mjs',
    'src/render.mjs',
  ];
  for (const folder of ['assets', 'scripts', 'settings', 'startup']) {
    for (const entry of await readdir(path.join(directory, folder), {
      recursive: true,
      withFileTypes: true,
    })) {
      const relative = path
        .relative(directory, path.join(entry.parentPath, entry.name))
        .replaceAll('\\', '/');
      if (
        entry.isFile() &&
        !/^assets\/scripts\/sortie(?:\/|\.meta$)/.test(relative) &&
        relative !== 'assets/scripts/core.meta' &&
        !relative.startsWith('assets/scripts/core/')
      )
        files.push(relative);
    }
  }
  const hash = createHash('sha256');
  await hashSortie(hash);
  hash.update(JSON.stringify(h5AdConfig('ashfall-front')));
  for (const file of files.sort()) {
    const bytes = await readFile(path.join(directory, file));
    hash.update(file + '\0');
    hash.update(
      /\.(ts|js|mjs|json|meta|scene|mtl|html|css|svg)$/.test(file)
        ? bytes.toString('utf8').replaceAll('\r\n', '\n')
        : bytes,
    );
  }
  // Runtime wrappers and the actual Creator launcher participate in provenance.
  for (const file of [
    '../../carding-car/scripts/toolchain.mjs',
    '../../carding-car/scripts/cocos-branding.mjs',
    '../../../../scripts/h5-ad-config.mjs',
    '../../../../platforms/h5/game-rewards.js',
    '../../../../platforms/h5/platform-ads.js',
    '../../../../platforms/h5/interstitial.js',
    '../../../../platforms/h5/dev-mode.js',
  ]) {
    hash.update((await readFile(new URL(file, import.meta.url), 'utf8')).replaceAll('\r\n', '\n'));
  }
  return hash.digest('hex');
}
export async function verifyPrebuilt(directory) {
  const dist = path.resolve(directory, 'dist');
  const info = JSON.parse(await readFile(path.join(dist, 'build-info.json'), 'utf8'));
  const currentSourceHash = await sourceHash();
  if (
    info.creator !== '3.8.8' ||
    info.target !== 'web-mobile' ||
    info.sourceHash !== currentSourceHash
  )
    throw Error(
      `Ashfall artifact does not match current sources; rebuild with Creator 3.8.8. ` +
        `Artifact: ${info.sourceHash} (${info.creator}/${info.target}); current: ${currentSourceHash}.`,
    );
  await access(path.join(dist, 'index.html'));
  await access(path.resolve(directory, 'cc.d.ts'));
  const files = info.files;
  if (
    !files ||
    typeof files !== 'object' ||
    Array.isArray(files) ||
    !Object.keys(files).some((file) => /^assets\/.+\.(js|json)$/.test(file)) ||
    !Object.keys(files).some((file) => /\.js$/.test(file)) ||
    !files['index.html']
  )
    throw Error('Incomplete Creator runtime manifest; rebuild Ashfall Front.');
  for (const [file, expected] of Object.entries(files)) {
    const resolved = path.resolve(dist, file);
    if (!resolved.startsWith(dist + path.sep) || !/^[a-f0-9]{64}$/.test(String(expected)))
      throw Error('Invalid Creator runtime manifest entry.');
    const actual = createHash('sha256')
      .update(await readFile(resolved))
      .digest('hex');
    if (actual !== expected) throw Error(`Creator runtime integrity mismatch: ${file}`);
  }
  return dist;
}

export async function runtimeManifest(dist) {
  const files = {};
  for (const file of (await readdir(dist, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(dist, path.join(entry.parentPath, entry.name)).replaceAll('\\', '/'),
    )
    .sort()) {
    if (file !== 'build-info.json')
      files[file] = createHash('sha256')
        .update(await readFile(path.join(dist, file)))
        .digest('hex');
  }
  return files;
}
