import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, copyFile, readdir, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { wechatPlatform } from '../../../../platforms/wechat/build.mjs';
import { bilibiliPlatform } from '../../../../platforms/bilibili/build.mjs';
import { taptapPlatform } from '../../../../platforms/taptap/build.mjs';
import { localApi } from '../../../../platforms/creator-club/stage.mjs';
import { verifyNativeOutput } from '../../carding-car/scripts/native-targets.mjs';
import { verifyTapProject } from '../../../../apps/shell-minigame/scripts/taptap-package.mjs';
import { tree, digest } from '../scripts/identity.mjs';
import { sounds } from './sounds.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const repo = path.resolve(root, '../../..');
const platforms = { wechat: wechatPlatform, bilibili: bilibiliPlatform, taptap: taptapPlatform };
const group = (file) =>
  file.startsWith('brushes/') || file === 'vistas/snow.webp'
    ? 'atelier'
    : [
          'poses.webp',
          'couriers.webp',
          'skyport.webp',
          'vistas/rail.webp',
          'vistas/falls.webp',
          'vistas/orbit.webp',
        ].includes(file)
      ? 'resources'
      : file.startsWith('vistas/')
        ? 'horizon'
        : '';
const packages = ['resources', 'atelier', 'horizon'];

async function compile(dir, config, library) {
  const { sdk } = library;
  const contents = `
    import './compat.mjs';
    import '../../../../platforms/competition/legacy-polyfills.js';
    import {start} from './main.mjs';
    const sdk=typeof ${sdk}!=='undefined'?${sdk}:globalThis.${sdk};
    globalThis.${sdk}??=sdk;
    const ready=start(sdk,${JSON.stringify(config)},{${sdk}:sdk});
    ${config.buildType === 'development' ? 'globalThis.__skyboundDebug=ready;' : ''}
    ready.catch(e=>{
      console.error('Skybound startup',e.message);
      sdk?.showModal?.({title:'画卷暂未展开',content:e.message,showCancel:false});
    });
  `;
  const globalPolyfill =
    'if(typeof globalThis==="undefined"&&typeof GameGlobal!=="undefined")GameGlobal.globalThis=GameGlobal;';
  const result = await build({
    stdin: { contents, resolveDir: path.join(root, 'native'), sourcefile: 'game-entry.js' },
    bundle: true,
    platform: 'neutral',
    mainFields: ['module', 'main'],
    format: 'iife',
    target: 'es2018',
    minify: true,
    legalComments: 'eof',
    banner: { js: globalPolyfill },
    define: { self: 'globalThis' },
    write: false,
    alias: {
      '@coffeeeeffoc/ad-runtime': path.join(repo, 'packages/ad-runtime/src/index.ts'),
      '@coffeeeeffoc/ad-config': path.join(repo, 'packages/ad-config/src/index.ts'),
      zod: createRequire(path.join(repo, 'packages/ad-config/package.json')).resolve('zod'),
    },
  });
  assert.equal(result.outputFiles.length, 1);
  const code = result.outputFiles[0].text;
  assert.equal(code.includes('__skyboundDebug'), config.buildType === 'development');
  await writeFile(path.join(dir, 'game.js'), code);
}

export async function buildNative(job, output) {
  const { platform, game, appId, apiUrl, backend, adUnitId, buildType, release } = job;
  assert.equal(game, 'skybound-odyssey');
  const library = platforms[platform];
  assert(library);
  const tap = platform === 'taptap';
  const directory = game + (job.ads ? '-ads' : '-no-ads') + (backend ? '-online' : '-offline');
  const dir = path.join(output, directory);
  await mkdir(dir);
  const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  const manifest = library.files({ game, appId, version });
  const settings = manifest['game.json'];
  settings.deviceOrientation = 'landscape';
  if (platform === 'bilibili')
    Object.assign(settings, {
      androidHighPerformance: true,
      'androidHighPerformance+': true,
      iOSHighPerformance: true,
      'iOSHighPerformance+': true,
    });
  if (!tap) {
    settings.subpackages = packages.map((name) => ({ name, root: name + '/' }));
    for (const name of packages) {
      await mkdir(path.join(dir, name));
      await writeFile(path.join(dir, name, 'game.js'), '// Local Skybound paintings.\n');
    }
  }
  if (platform === 'wechat' && !job.configured && !release && apiUrl === localApi) {
    manifest['project.private.config.json'] = { setting: { urlCheck: false } };
  }
  for (const [name, info] of Object.entries(manifest))
    await writeFile(path.join(dir, name), JSON.stringify(info, null, 2) + '\n');
  const assets = {};
  for (const file of await readdir(path.join(root, 'art'), { recursive: true })) {
    const key = file.replaceAll('\\', '/');
    if (
      !/^(?:vistas\/[a-z]+|brushes\/(foliage|islands|port|silk|textures)|cover|title|skyport|poses|relics|couriers)\.webp$/.test(
        key,
      )
    )
      continue;
    const name = tap ? '' : group(key);
    const asset = (name ? name + '/' : '') + 'art/' + key;
    await mkdir(path.dirname(path.join(dir, asset)), { recursive: true });
    await copyFile(path.join(root, 'art', file), path.join(dir, asset));
    assets['./art/' + key] = asset;
  }
  assert.equal(Object.keys(assets).length, 21);
  await mkdir(path.join(dir, 'music'));
  await sounds(path.join(dir, 'music'));
  await copyFile(
    path.join(root, 'node_modules/three/LICENSE'),
    path.join(dir, 'THREE-LICENSE.txt'),
  );
  await compile(
    dir,
    {
      platform,
      appId,
      buildType,
      apiUrl,
      backend,
      adsEnabled: !!adUnitId,
      adUnitId,
      assets,
      packages: tap ? [] : packages,
    },
    library,
  );
  const files = await tree(dir),
    hashes = Object.fromEntries(
      Object.entries(files).map(([file, hash]) => [
        path.relative(dir, file).replaceAll('\\', '/'),
        hash,
      ]),
    );
  const proof = { hash: digest(hashes), files: Object.keys(hashes).length };
  if (!tap) {
    await writeFile(
      path.join(dir, platform + '-manifest.json'),
      JSON.stringify({ game, platform, version, buildType, ...proof }, null, 2) + '\n',
    );
    Object.assign(
      proof,
      await verifyNativeOutput(dir, {
        outputAppId: appId,
        configured: job.configured,
        variable: platform,
        orientation: 'landscape',
      }),
    );
    const sizes = {};
    for (const name of packages) {
      let bytes = 0;
      for (const file of Object.keys(hashes).filter((k) => k.startsWith(name + '/')))
        bytes += (await stat(path.join(dir, file))).size;
      assert(bytes < 4 * 1024 * 1024, name + ' exceeds 4 MiB');
      sizes[name] = bytes;
    }
    proof.sizes = sizes;
  } else {
    const report = await verifyTapProject({
      directory: dir,
      appId,
      orientation: 'landscape',
      mode: release ? 'release' : 'preview',
    });
    proof.totalBytes = report.totalBytes;
    proof.inventory = report.sourceInventorySha256;
  }
  return { ...job, directory, version, ...proof };
}
