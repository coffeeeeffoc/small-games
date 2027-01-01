import { fileURLToPath } from 'node:url';
import { packArt } from './scripts/pack-art.mjs';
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
// Only ship the pinned engine, its licence and the verification record.
await mkdir(new URL('vendor/cocos/', output), { recursive: true });
for (const file of ['cc.js', 'LICENSE', 'provenance.json']) {
  const name = 'vendor/cocos/' + file;
  await cp(new URL(name, root), new URL(name, output));
}
await packArt(fileURLToPath(new URL('art/', output)), { web: true });
const hashes = [];
const shared = {
  '../../../carrom-club/src/club-wallet.mjs': 'wallet.js',
  '../../../../../platforms/competition/game-services.js': 'services.js',
  '../../../../../platforms/competition/client.js': 'client.js',
};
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
    let code = stripTypeScriptTypes(source, { mode: 'strip' })
      .replace(/(from\s+['"][^'"]+)\.ts(['"])/g, '$1.js$2')
      .replace(
        /from\s+['"]cc['"]/g,
        `from '${'../'.repeat(path.split('/').length)}vendor/cocos/cc.js'`,
      );
    for (const [from, to] of Object.entries(shared)) code = code.replaceAll(from, './' + to);
    await writeFile(new URL(entry.name.replace(/\.ts$/, '.js'), destination), code);
    hashes.push([path + entry.name, createHash('sha256').update(source).digest('hex')]);
  }
}
await compile();
for (const [from, to] of Object.entries(shared)) {
  const module = new URL('assets/scripts/' + from, root);
  const bytes = await readFile(module);
  hashes.push([from, createHash('sha256').update(bytes).digest('hex')]);
  await writeFile(new URL('game/' + to, output), bytes);
}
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
