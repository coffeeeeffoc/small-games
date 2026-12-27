import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cp, mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { preparePacks } from '../wechat-packs.mjs';
import { bundleLoader } from '../creator/BundleLoader.ts';
import { modelBuffer, routes } from '../creator/PackagePlan.ts';
import { animalFiles } from '../creator/HerdRig.ts';
import { outdoors, indoors, insects } from '../creator/Soundscape.ts';

test('only WeChat stages the seven bundles, with lossless models and on-demand audio', async (t) => {
  const stage = await mkdtemp(path.join(tmpdir(), 'orchard-packs-'));
  t.after(() => rm(stage, { recursive: true, force: true }));
  const art = fileURLToPath(new URL('../creator/art', import.meta.url));
  const resources = path.join(stage, 'resources');
  await cp(art, resources, { recursive: true });
  await cp(
    new URL('../../../../platforms/creator-club/project/assets/resources.meta', import.meta.url),
    resources + '.meta',
  );
  await mkdir(path.join(stage, 'scripts'));
  await preparePacks(stage);
  const plan = await import(pathToFileURL(path.join(stage, 'scripts/PackagePlan.ts')).href);
  assert.deepEqual(routes, {});
  assert(!plan.routes.logo && !plan.routes.tap && !plan.routes.orchard);
  for (const name of [...outdoors, ...indoors, ...insects]) {
    assert.equal(plan.routes[name], outdoors.includes(name) ? 'orchard-music' : 'orchard-cabin');
  }
  const original = (await readdir(art)).sort();
  const files = [];
  const ids = new Set();
  for (const pack of ['resources', ...new Set(Object.values(plan.routes))]) {
    const dir = path.join(stage, pack);
    const meta = JSON.parse(await readFile(dir + '.meta'));
    assert.equal(meta.userData.bundleName, pack);
    assert.equal(meta.userData.bundleConfigID, 'club-art');
    ids.add(meta.uuid);
    for (const name of await readdir(dir)) {
      files.push(name);
      assert.equal(plan.routes[path.parse(name).name] ?? 'resources', pack);
    }
  }
  assert.equal(ids.size, 7);
  assert.deepEqual(files.sort(), original);
  let saved = 0;
  for (const name of animalFiles) {
    const file = name + '.bin';
    const source = await readFile(path.join(art, file));
    const compressed = await readFile(path.join(stage, plan.routes[name] || 'resources', file));
    const buffer = Uint8Array.from(compressed).buffer;
    assert.equal(modelBuffer(buffer), buffer);
    assert.deepEqual(Buffer.from(plan.modelBuffer(buffer)), source);
    saved += source.length - compressed.length;
  }
  assert(saved > 2 * 1024 * 1024);
});

test('failed load can retry, concurrent requests share a pack and other packs remain available', async () => {
  const attempts = [];
  const load = bundleLoader(async (key) => {
    attempts.push(key);
    if (attempts.length === 1) throw Error('offline');
    return key;
  });
  const first = load('music');
  assert.equal(load('music'), first);
  assert.equal(await load('pets'), 'pets');
  await assert.rejects(first, /offline/);
  assert.equal(await load('music'), 'music');
  assert.equal(await load('pets'), 'pets');
  assert.deepEqual(attempts, ['music', 'pets', 'music']);
});
