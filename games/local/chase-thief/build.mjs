import { cp, mkdir, rm, readFile, readdir, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { createHash } from 'node:crypto';
import { verifyEngine } from './scripts/cocos-engine-integrity.mjs';
const root = new URL('./', import.meta.url),
  output = new URL('dist/', root);
const provenance = await verifyEngine();
const engine = await readFile(new URL('vendor/cocos/cc.js', root));
if (engine.length < 1_000_000 || !provenance)
  throw new Error('Pinned Cocos engine missing. Run build:engine.');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const name of ['index.html', 'style.css', 'bootstrap.mjs', 'dev-mode.js'])
  await cp(new URL(name, root), new URL(name, output));
await cp(new URL('vendor/', root), new URL('vendor/', output), { recursive: true });
// Keep Creator's PNGs in resources. Publish only the matching lossless WebP
// versions to the browser, including the file inventory below.
const art = new URL('assets/resources/art/', root);
const webArt = new Map([
  ['icon.png', '3af42be6f2a794bc9f62d36ebeb374b852a659b1cff6c7512fddf2fce3b9bbb2'],
  ['facades.png', 'aa4541196f122c5a1d6a47f3f2431eed83a6b480a3b1d168953ea18ea20ebcdf'],
]);
for (const name of await readdir(art)) {
  if (webArt.has(name)) {
    const png = await readFile(new URL(name, art));
    if (createHash('sha256').update(png).digest('hex') !== webArt.get(name))
      throw new Error('Regenerate the lossless WebP for ' + name + ' (see assets/ASSETS.md)');
    const file = name.replace('.png', '.webp');
    await cp(new URL('web-art/' + file, root), new URL('art/' + file, output));
  } else {
    await cp(new URL(name, art), new URL('art/' + name, output), { recursive: true });
  }
}
const hashes = [];
async function compile(path = '') {
  const input = new URL('assets/scripts/' + path, root),
    destination = new URL('game/' + path, output);
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(input, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      await compile(path + entry.name + '/');
      continue;
    }
    if (!entry.name.endsWith('.ts') || entry.name === 'Entry.ts') continue;
    const source = await readFile(new URL(entry.name, input), 'utf8');
    const code = stripTypeScriptTypes(source, { mode: 'strip' })
      .replace(/(from\s+['"][^'"]+)\.ts(['"])/g, '$1.js$2')
      .replace(
        /from\s+['"]cc['"]/g,
        `from '${'../'.repeat(path.split('/').length)}vendor/cocos/cc.js'`,
      );
    await writeFile(new URL(entry.name.replace(/\.ts$/, '.js'), destination), code);
    hashes.push([path + entry.name, createHash('sha256').update(source).digest('hex')]);
  }
}
await compile();
const runtimeFiles = [];
async function inventory(path = '') {
  for (const entry of await readdir(new URL(path, output), { withFileTypes: true })) {
    if (entry.isDirectory()) await inventory(path + entry.name + '/');
    else {
      const data = await readFile(new URL(path + entry.name, output));
      runtimeFiles.push({
        path: path + entry.name,
        bytes: data.length,
        sha256: createHash('sha256').update(data).digest('hex'),
      });
    }
  }
}
await inventory();
runtimeFiles.sort((a, b) => a.path.localeCompare(b.path));
const artifactSha256 = createHash('sha256').update(JSON.stringify(runtimeFiles)).digest('hex');
await writeFile(
  new URL('build-info.json', output),
  JSON.stringify(
    {
      game: 'chase-thief',
      engine: 'Cocos Engine 3.8.8',
      kind: 'official-engine-source-web',
      creatorEditorBuild: false,
      sourceCommit: provenance.sourceCommit,
      engineSha256: createHash('sha256').update(engine).digest('hex'),
      sources: hashes,
      artifactSha256,
      runtimeFiles,
    },
    null,
    2,
  ),
);
console.log('小贼哪里跑：真实 Cocos 3D Web 制品已生成至 dist/（非 Creator 编辑器导出）。');
