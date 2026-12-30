import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { mirrorConfig } from '../scripts/mirror-config.mjs';
import { writePublicBooks } from '../scripts/public-books.mjs';
import { build } from 'vite';
import { wechatPlatform } from '../../../../platforms/wechat/build.mjs';
import { bilibiliPlatform } from '../../../../platforms/bilibili/build.mjs';
import { localApi } from '../../../../platforms/creator-club/stage.mjs';
import { verifyNativeOutput } from '../../carding-car/scripts/native-targets.mjs';
import { wechatHost } from '../../carrom-club/scripts/build-platform.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export async function buildCiyu(job, env = process.env) {
  const bili = job.platform === 'bilibili';
  assert(job.game === 'letters-words2' && (bili || job.platform === 'wechat') && job.type === 'minigame');
  const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  const directory = path.join(root, 'build', bili ? 'biligame' : 'wechatgame');
  const { appId, configured, backend, ads, buildType } = job;
  const adUnitId = ads && buildType !== 'development' ? job.adUnitId : '';
  const apiUrl = backend ? job.apiUrl : '';
  assert(!ads || adUnitId, 'Explicit channel ad unit required');
  assert(!backend || apiUrl, 'Server URL required');
  const files = (bili ? bilibiliPlatform : wechatPlatform).files({ game: job.game, appId, version });
  files['game.json'].subpackages = [{ name: 'resources', root: 'resources/' }];
  Object.assign(files['project.config.json'].setting, {
    es6: false,
    uploadWithSourceMap: false,
    ignoreUploadUnusedFiles: false,
    ignoreDevUnusedFiles: false,
  });
  if (!bili && !configured && !job.release && apiUrl === localApi)
    files['project.private.config.json'] = { setting: { urlCheck: false } };
  const prelude = await wechatHost({ apiUrl, appId, adUnitId }, { buildType, platform: job.platform }, job.game);
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    define: { __CIYU_ASSETS__: JSON.stringify(mirrorConfig(env)) },
    build: {
      target: 'es2018',
      minify: true,
      write: false,
      lib: { entry: path.join(root, 'native/main.mjs'), formats: ['iife'], name: 'CiyuVoyage' },
    },
  });
  const chunks = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output);
  assert(chunks.length === 1 && chunks[0].type === 'chunk' && !chunks[0].imports.length);
  const boot =
    'if(typeof globalThis==="undefined"&&typeof GameGlobal!=="undefined")GameGlobal.globalThis=GameGlobal;' +
    (bili ? 'globalThis.bl=bl;\n' : 'if(typeof wx!=="undefined"&&!globalThis.wx)globalThis.wx=wx;\n');
  await rm(directory, { recursive: true, force: true });
  const pack = path.join(directory, 'resources');
  await mkdir(pack, { recursive: true });
  const assets = path.join(root, 'assets');
  for (const [name, value] of Object.entries(files))
    await writeFile(path.join(directory, name), JSON.stringify(value, null, 2) + '\n');
  for (const name of ['ui', 'voice'])
    await cp(path.join(assets, name), path.join(directory, 'assets', name), {
      recursive: true,
      filter: (p) => !p.endsWith('.svg'),
    });
  const dictionary = path.join(pack,'english-dict');
  await cp(path.join(assets, 'english-dict'), dictionary, { recursive: true,filter:(p)=>path.basename(p)!=='books' });
  await writePublicBooks(dictionary);
  await writeFile(path.join(pack, 'game.js'), '// Static textbook resources.\n');
  await writeFile(path.join(directory, 'game.js'), boot + prelude + chunks[0].code);
  const proof = await verifyNativeOutput(directory, {
    outputAppId: appId,
    configured,
    variable: job.platform,
    orientation: 'portrait',
  });
  const resourceBytes = proof.totalBytes - proof.mainBytes;
  assert(proof.mainBytes < 2 * 1024 * 1024, 'Main package exceeds project budget');
  assert(resourceBytes < 4 * 1024 * 1024, 'Textbook subpackage exceeds 4 MiB');
  console.log('CIYU_' + job.platform.toUpperCase() + '_BYTES main=' + proof.mainBytes + ' books=' + resourceBytes);
  return { directory, version };
}
