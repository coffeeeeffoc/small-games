import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, copyFile, readdir, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { wechatPlatform } from '../../../../platforms/wechat/build.mjs';
import { bilibiliPlatform, nativeConfigSource } from '../../../../platforms/bilibili/build.mjs';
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
const paintingPacks = ['resources', 'atelier', 'horizon'];

// Android WeChat and the desktop simulator do not always use the same
// image decoder. Convert the actual bytes at package time. Keep the original
// logical keys so the H5 renderer and flight simulation stay identical.
async function packageArt(dir, key, folder, wechat) {
  const source = path.join(root, 'art', key);
  let asset = folder + 'art/' + key;
  await mkdir(path.dirname(path.join(dir, asset)), { recursive: true });
  if (!wechat) {
    await copyFile(source, path.join(dir, asset));
    return asset;
  }
  const { default: sharp } = await import('sharp');
  const input = sharp(source);
  const { width, height, hasAlpha } = await input.metadata();
  asset = asset.replace(/\.webp$/, hasAlpha ? '.png' : '.jpg');
  // Indexed PNG preserves partial transparency on foliage, the title and
  // sprite sheets without making the 4 MiB graphics subpackage overflow.
  const encoder = hasAlpha
    ? input.png({ palette: true, quality: 100, colours: 256, dither: 0.45, effort: 8 })
    : input.jpeg({
        quality: 90,
        progressive: false,
        optimiseCoding: true,
        chromaSubsampling: '4:2:0',
      });
  const result = await encoder.toFile(path.join(dir, asset));
  assert.equal(result.width, width);
  assert.equal(result.height, height);
  assert.equal(result.format, hasAlpha ? 'png' : 'jpeg');
  return asset;
}

async function compile(dir, config, library) {
  const { sdk } = library;
  const contents = `
    import './compat.mjs';
    import '../../../../platforms/competition/legacy-polyfills.js';
    import {start} from './main.mjs';
    const sdk=typeof ${sdk}!=='undefined'?${sdk}:globalThis.${sdk};
    globalThis.${sdk}??=sdk;
    const ready=start(sdk,${nativeConfigSource(config)},{${sdk}:sdk});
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
  const wechat = platform === 'wechat';
  const packages = wechat ? [...paintingPacks, 'music'] : paintingPacks;
  const directory = game + (job.ads ? '-ads' : '-no-ads') + (backend ? '-online' : '-offline');
  const dir = path.join(output, directory);
  await mkdir(dir);
  const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  const manifest = library.files({ game, appId, version });
  const settings = manifest['game.json'];
  settings.deviceOrientation = 'landscape';
  if (wechat) {
    // game.js has already been transpiled and minified by esbuild. Don't
    // expand it again in the phone preview compiler or drop dynamic files.
    Object.assign(manifest['project.config.json'].setting, {
      es6: false,
      uploadWithSourceMap: false,
      ignoreUploadUnusedFiles: false,
      ignoreDevUnusedFiles: false,
    });
  }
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
      await writeFile(path.join(dir, name, 'game.js'), '// Local Skybound resources.\n');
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
    const name = tap ? '' : wechat && key === 'relics.webp' ? 'atelier' : group(key);
    assets['./art/' + key] = await packageArt(dir, key, name ? name + '/' : '', wechat);
  }
  assert.equal(Object.keys(assets).length, 21);
  if (!wechat) await mkdir(path.join(dir, 'music'));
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
    // Leave space for WeChat's compile-time output, not only the raw files.
    if (wechat)
      assert(proof.mainBytes < 2 * 1024 * 1024, 'Keep WeChat entry under 2 MiB before compilation');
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
