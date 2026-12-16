import assert from 'node:assert/strict';
import { copyFile, lstat, mkdir, readFile, realpath } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { sha256 } from './identity.mjs';

// Reuse the exact files in a test batch. Neither an arbitrary dist nor the
// build manifest (which includes private workspace paths) belongs on this mount.
export async function readTestBatch(batch, extracted, rewards = false) {
  const meta = JSON.parse(await readFile(path.join(batch, 'builds.json'), 'utf8'));
  const { directory, variants } = meta.targets.find(
    (t) => t.platform === 'taptap' && t.type === 'h5',
  );
  assert.equal(directory, 'taptap-h5');
  const pkg = variants.find(
    (v) => v.game === 'skybound-odyssey' && v.effectiveAdsEnabled === rewards,
  );
  assert.ok(pkg && ['development', 'test'].includes(pkg.buildType));
  if (rewards) assert.ok(!pkg.serviceEnabled && pkg.buildType === 'test' && !pkg.devMode);
  if (pkg.serviceEnabled) {
    assert.equal(pkg.buildType, 'test');
    assert.match(pkg.apiUrl, /^https:\/\/[a-z0-9.-]+(?::\d+)?\/games-test\/api\/competition\/v1$/);
  }
  assert.equal(path.basename(pkg.zip), pkg.zip);
  const zip = path.join(batch, directory, pkg.zip);
  assert.equal(await sha256(zip), pkg.sha256);
  assert.equal(pkg.entry, 'dist/index.html');
  const root = await realpath(path.resolve(extracted || zip.slice(0, -4), 'dist'));
  const files = new Map();
  for (const file of pkg.files) {
    assert.match(file.path, /^(?:[\w-]+\/)*[\w-]+\.[\w-]+$/);
    const source = path.join(root, file.path);
    assert.equal(await realpath(source), source);
    assert.equal(await sha256(source), file.sha256, file.path);
    files.set(file.path, source);
  }
  for (const required of [
    'index.html',
    'flight.js',
    'game-service-config.js',
    'platform-config.js',
  ])
    assert.ok(files.has(required));
  return { pkg, files };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { pkg, files } = await readTestBatch(path.resolve(process.argv[2]));
  assert.ok(
    pkg.serviceEnabled && !pkg.devMode && !pkg.adsEnabled,
    'Use the online ad-free test batch',
  );
  const mount = fileURLToPath(
    new URL('../../../../.scratch/carrom-selftest/play/skybound-odyssey', import.meta.url),
  );
  assert.equal(await realpath(mount), mount, 'Start the isolated Docker preview first');
  // Only write package entries under our own mount, swapping the entry last.
  for (const rel of [...files.keys()].filter((f) => f !== 'index.html').concat('index.html')) {
    let folder = mount;
    for (const sub of rel.split('/').slice(0, -1)) {
      folder = path.join(folder, sub);
      await mkdir(folder, { recursive: true });
      assert.equal(await realpath(folder), folder);
    }
    const dest = path.join(mount, rel);
    const existing = await lstat(dest).catch((e) => {
      if (e.code !== 'ENOENT') throw e;
    });
    if (existing) assert.ok(existing.isFile() && existing.nlink === 1);
    await copyFile(files.get(rel), dest);
    assert.equal(await sha256(dest), pkg.files.find((f) => f.path === rel).sha256);
  }
  console.log('Docker preview', new URL('/games-test/play/skybound-odyssey/', pkg.apiUrl).href);
}
