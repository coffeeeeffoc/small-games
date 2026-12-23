import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build } from 'vite';
import { wechatPlatform } from '../../../../platforms/wechat/build.mjs';
import { localApi } from '../../../../platforms/creator-club/stage.mjs';
import { verifyNativeOutput } from '../../carding-car/scripts/native-targets.mjs';
import { wechatHost } from '../../carrom-club/scripts/build-platform.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export async function buildBund(job) {
  assert(job.game === 'travel-bund' && job.platform === 'wechat' && job.type === 'minigame');
  const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  const directory = path.join(root, 'build', 'wechatgame');
  const { appId, configured, backend, ads, buildType } = job;
  const adUnitId = ads && buildType !== 'development' ? job.adUnitId : '';
  const apiUrl = backend ? job.apiUrl : '';
  assert(!ads || adUnitId, 'Explicit WeChat ad unit required');
  assert(!backend || apiUrl, 'Server URL required');
  const files = wechatPlatform.files({ game: job.game, appId, version });
  const game = files['game.json'];
  game.deviceOrientation = 'landscape';
  game.subpackages = [{ name: 'resources', root: 'resources/' }];
  Object.assign(files['project.config.json'].setting, {
    es6: false,
    uploadWithSourceMap: false,
    ignoreUploadUnusedFiles: false,
    ignoreDevUnusedFiles: false,
  });
  if (!configured && !job.release && apiUrl === localApi)
    files['project.private.config.json'] = { setting: { urlCheck: false } };
  const prelude = await wechatHost({ apiUrl, appId, adUnitId }, { buildType }, job.game);
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    build: {
      target: 'es2018',
      minify: true,
      write: false,
      lib: { entry: path.join(root, 'native/wechat.mjs'), formats: ['iife'], name: 'BundGame' },
    },
  });
  const chunks = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output);
  assert(chunks.length === 1 && chunks[0].type === 'chunk' && !chunks[0].imports.length);
  const polyfill =
    'if(typeof globalThis==="undefined"&&typeof GameGlobal!=="undefined")GameGlobal.globalThis=GameGlobal;' +
    'if(typeof wx!=="undefined"&&!globalThis.wx)globalThis.wx=wx;\n';
  await rm(directory, { recursive: true, force: true });
  const pack = path.join(directory, 'resources');
  await mkdir(pack, { recursive: true });
  for (const [name, value] of Object.entries(files))
    await writeFile(path.join(directory, name), JSON.stringify(value, null, 2) + '\n');
  await cp(path.join(root, 'public/city-data.json'), path.join(pack, 'city-data.json'));
  await cp(path.join(root, 'public/roll'), path.join(pack, 'roll'), { recursive: true });
  await cp(path.join(root, 'public/sound'), path.join(directory, 'sound'), { recursive: true });
  await writeFile(path.join(pack, 'game.js'), '// Local painting and sound resources.\n');
  await writeFile(path.join(directory, 'game.js'), polyfill + prelude + chunks[0].code);
  const proof = await verifyNativeOutput(directory, {
    outputAppId: appId,
    configured,
    variable: 'wechat',
    orientation: 'landscape',
  });
  assert(proof.mainBytes < 2 * 1024 * 1024, 'Keep room for compiled WeChat code');
  assert(
    proof.totalBytes - proof.mainBytes < 4 * 1024 * 1024,
    'WeChat resource subpackage must fit 4 MiB',
  );
  console.log(
    'BUND_WECHAT_BYTES main=' +
      proof.mainBytes +
      ' resources=' +
      (proof.totalBytes - proof.mainBytes),
  );
  return { directory, version };
}
