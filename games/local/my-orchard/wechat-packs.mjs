import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, readdir, rename, stat } from 'node:fs/promises';
import path from 'node:path';
import { deflateSync } from 'node:zlib';
import { build } from 'esbuild';

// Each group is a sibling of resources. Keep the Creator asset IDs stable on rebuild.
const groups = [
  ['orchard-land', '8cb1d926-5860-465d-9e4f-ed93237262a9', /^(terrain|plants|fur)\.(jpg|png)$/],
  [
    'orchard-sky',
    '745cc379-982d-4d31-b484-6e00a2b7a449',
    /^(horizon[A-Z]|sunrise|starlight)\.jpg$/,
  ],
  ['orchard-pets', '690779bb-ddba-495c-bcc1-43ed0d0849c3', /^paw\d+\.bin$/],
  ['orchard-herd', 'b9ab5c48-e1d3-49bf-9e23-5c1b30466020', /^herd\d+\.bin$/],
  [
    'orchard-cabin',
    'aaeb42f3-0f82-4ebb-8ce4-d2b0728d7c74',
    /^(willow|reed|crickets|chirrup|meadow-night)\.mp3$/,
  ],
  ['orchard-music', 'ec8bcc0f-fbbe-4e71-8b32-b9382ecb5343', /^(garden|canopy|orchard-waltz)\.mp3$/],
];
const read = async (file) => JSON.parse(await readFile(file, 'utf8'));
const budget = 4 * 1024 * 1024;

export async function preparePacks(assets) {
  const root = path.join(assets, 'resources');
  const meta = await read(root + '.meta');
  const routes = {};
  for (const [name, uuid] of groups) {
    await mkdir(path.join(assets, name));
    const userData = { ...meta.userData, bundleName: name };
    await writeFile(path.join(assets, name + '.meta'), JSON.stringify({ ...meta, uuid, userData }));
  }
  for (const file of (await readdir(root)).sort()) {
    const matches = groups.filter(([, , pattern]) => pattern.test(file));
    assert(matches.length <= 1, 'Ambiguous orchard asset: ' + file);
    const source = path.join(root, file);
    if (file.endsWith('.bin')) {
      const raw = await readFile(source);
      await writeFile(source, deflateSync(raw, { level: 9 }));
    }
    if (!matches.length) continue;
    const [name] = matches[0];
    const key = path.parse(file).name;
    assert(!Object.hasOwn(routes, key), 'Duplicate orchard asset: ' + key);
    routes[key] = name;
    await rename(source, path.join(assets, name, file));
  }
  // Only the synchronous inflater is bundled. It runs locally without a worker
  // or dynamic code generation, and returns an exactly sized model buffer.
  const license = await readFile(
    path.join(import.meta.dirname, 'node_modules/fflate/LICENSE'),
    'utf8',
  );
  const { outputFiles } = await build({
    stdin: {
      resolveDir: import.meta.dirname,
      contents: `import { unzlibSync } from 'fflate/browser';
        export const routes = ${JSON.stringify(routes)};
        export function modelBuffer(data) {
          const bytes = unzlibSync(new Uint8Array(data));
          return bytes.byteLength === bytes.buffer.byteLength ? bytes.buffer : bytes.slice().buffer;
        }`,
    },
    bundle: true,
    platform: 'browser',
    format: 'esm',
    target: 'es2018',
    write: false,
    banner: { js: '/*! ' + license + ' */' },
  });
  await writeFile(path.join(assets, 'scripts/PackagePlan.ts'), outputFiles[0].contents);
}

export async function verifyPacks(out) {
  const game = await read(path.join(out, 'game.json'));
  const src = path.join(out, 'src');
  const settings = await read(
    path.join(
      src,
      (await readdir(src)).find((f) => /^settings.*\.json$/.test(f)),
    ),
  );
  const expected = ['resources', ...groups.map(([name]) => name)].sort();
  const packs = game.subpackages ?? game.subPackages;
  assert.deepEqual(packs.map((p) => p.name).sort(), expected);
  assert.deepEqual(settings.assets.subpackages.slice().sort(), expected);
  const sizes = {};
  for (const { name, root } of packs) {
    assert.equal(root.replace(/\/$/, ''), 'subpackages/' + name);
    const dir = path.join(out, root);
    const files = await readdir(dir, { recursive: true, withFileTypes: true });
    let bytes = 0;
    for (const f of files) {
      if (f.isFile()) bytes += (await stat(path.join(f.parentPath, f.name))).size;
    }
    assert(
      files.some((f) => /\.(bin|jpg|png|mp3|wav)$/.test(f.name)),
      'Empty orchard pack: ' + name,
    );
    assert(
      bytes <= budget,
      `${name}: ${bytes} bytes, split this orchard bundle before adding more assets`,
    );
    sizes[name] = bytes;
  }
  return sizes;
}
