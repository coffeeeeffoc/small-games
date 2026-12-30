import assert from 'node:assert/strict';
import path from 'node:path';
import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { editor, runCreator } from '../../carding-car/scripts/toolchain.mjs';
import { verifyNativeOutput } from '../../carding-car/scripts/native-targets.mjs';
import { clearOutput } from '../../carding-car/scripts/clear-output.mjs';
import { brandCocos } from '../../carding-car/scripts/cocos-branding.mjs';
import { wechatConfiguration } from '../../night-overwatch/scripts/wechat-build.mjs';
import { prepareH5Ads } from '../../../../scripts/h5-ad-config.mjs';
import { nativeConfigSource } from '../../../../platforms/bilibili/build.mjs';
import { artifactManifest, verifyPrebuilt } from './artifact.mjs';
import { stageProject } from './creator-project.mjs';
import { carromH5Client, carromLocalApi } from '../network-config.mjs';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const scene = 'ed412916-1e4e-4872-acd5-a60584ee95b0';
const gameGuestAppId = 'wx6ac3f5090a6b99c5';
const repo = path.resolve(root, '../../..');
const engineModules = [
  'base',
  'gfx-webgl',
  'gfx-webgl2',
  '2d',
  'ui',
  'tween',
  'graphics',
  'mask',
  'audio',
  'profiler',
];

export function carromWechatConfiguration(settings, production) {
  const config = wechatConfiguration(settings, {}, production, { bundledResources: true });
  // DevTools selects the simulator type from the AppID even for compileType "game".
  const configured = !['touristappid', gameGuestAppId].includes(config.appId.toLowerCase());
  if (production) assert(configured, 'WeChat release requires WECHAT_APP_ID');
  return { ...config, appId: configured ? config.appId : gameGuestAppId, configured };
}

export async function wechatHost(config, options,game='carrom-club') {
  const { build } = await import('vite');
  const platform = options.platform ?? 'wechat';
  assert(['wechat','bilibili'].includes(platform));
  const ads = {
    platform,
    adsEnabled: Boolean(config.adUnitId),
    adUnitId: config.adUnitId,
  };
  const service = {
    game,
    platform,
    enabled: Boolean(config.apiUrl),
    competitionEnabled: Boolean(config.apiUrl),
    apiUrl: config.apiUrl,
    appId: config.appId,
  };
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    resolve: {
      alias: {
        '@coffeeeeffoc/ad-runtime': path.join(repo, 'packages/ad-runtime/src/index.ts'),
        '@coffeeeeffoc/ad-config': path.join(repo, 'packages/ad-config/src/index.ts'),
        zod: createRequire(path.join(repo, 'packages/ad-config/package.json')).resolve('zod'),
      },
    },
    build: {
      write: false,
      minify: true,
      target: 'es2018',
      lib: {
        entry: path.join(root, 'scripts/wechat-host.mjs'),
        formats: ['iife'],
        name: 'CarromWechat',
      },
    },
  });
  const chunks = (Array.isArray(result) ? result : [result]).flatMap((part) => part.output);
  assert(
    chunks.length === 1 && chunks[0].type === 'chunk' && !chunks[0].imports.length,
    'Invalid WeChat bootstrap',
  );
  return (
    chunks[0].code +
    '\nCarromWechat.install(' +
    nativeConfigSource({
      service,
      ads,
      build: { type: options.buildType, endlessRules: options.endlessRules },
    }) +
    ');\n'
  );
}

async function configureClient(directory, env) {
  await writeFile(path.join(directory, 'competition-client.js'), await carromH5Client(env));
}

export async function buildPlatform(target = 'web-mobile', options = {}) {
  assert(['web-mobile', 'wechatgame'].includes(target), 'Unsupported Creator target');
  const env = options.env ?? process.env;
  const native = target === 'wechatgame';
  if (!native && env.CARROM_CLUB_PREBUILT_DIR) {
    const source = await verifyPrebuilt(env.CARROM_CLUB_PREBUILT_DIR);
    const directory = path.join(root, 'dist');
    if (path.relative(source, directory)) {
      await clearOutput(directory);
      await cp(source, directory, { recursive: true });
    }
    await configureClient(directory, env);
    await prepareH5Ads('carrom-club', directory, { env });
    await writeFile(
      path.join(directory, 'build-info.json'),
      JSON.stringify(await artifactManifest(directory)),
    );
    return { directory, version: '1.1.0' };
  }
  await access(editor);
  const wx =
    native &&
    carromWechatConfiguration(
      {
        wechatAppId: env.WECHAT_APP_ID,
        wechatApiUrl: env.COMPETITION_PUBLIC_API_URL || '',
        wechatAdUnitId: env.CARROM_WECHAT_AD_UNIT_ID || '',
      },
      Boolean(options.production),
    );
  const stage = path.join(root, 'reports', 'creator-' + target);
  await stageProject(root, stage);
  const log = path.join(root, 'reports', 'build-' + target + '.log');
  const config = {
    name: 'carrom-club',
    platform: target,
    outputName: target,
    buildPath: 'project://build',
    debug: false,
    md5Cache: true,
    startScene: scene,
    scenes: [{ url: 'db://assets/scenes/Table.scene', uuid: scene }],
    includeModules: engineModules,
    packages: native
      ? { wechatgame: { appid: wx.appId, orientation: 'portrait', separateEngine: false } }
      : { 'web-mobile': { orientation: 'portrait', embedWebDebugger: false } },
  };
  const settings = path.join(stage, 'build-config.json');
  await writeFile(settings, JSON.stringify(config));
  const out = path.join(stage, 'build', target);
  await clearOutput(out);
  const result = await runCreator(['--project', stage, '--build', 'configPath=' + settings], log);
  assert(
    [0, 36].includes(result.code) &&
      !/Missing class:|attached to .+ is missing or invalid|Build failed|Could not resolve import/i.test(
        result.output,
      ),
    'Creator failed. See ' + log,
  );
  let entry = path.join(out, native ? 'game.js' : 'index.html');
  const bootstrap = await readFile(entry, 'utf8');
  if (native) {
    await brandCocos(out, path.join(root, 'scripts/startup.png'));
    await writeFile(path.join(out, 'carrom-host.js'), await wechatHost(wx, options));
    await writeFile(entry, "require('./carrom-host.js');\n" + (await readFile(entry, 'utf8')));
    const budget = await verifyNativeOutput(out, {
      outputAppId: wx.appId,
      orientation: 'portrait',
      configured: wx.configured,
      variable: 'WECHAT_APP_ID',
    });
    const project = JSON.parse(await readFile(path.join(out, 'project.config.json')));
    // WeChat test AppIDs may have no registered request domains. This applies only to
    // the local Sakura preview in DevTools. Release packages keep domain validation on.
    project.setting ??= {};
    project.setting.urlCheck = !(options.buildType === 'development' && !options.production && wx.apiUrl === carromLocalApi);
    await writeFile(path.join(out, 'project.config.json'), JSON.stringify(project, null, 2) + '\n');
    const game = JSON.parse(await readFile(path.join(out, 'game.json')));
    assert.equal(project.appid, wx.appId);
    assert.equal(game.deviceOrientation, 'portrait');
    await writeFile(
      path.join(out, 'wechat-manifest.json'),
      JSON.stringify(
        {
          game: 'carrom-club',
          creator: '3.8.8',
          version: '1.1.0',
          ...budget,
          appId: project.appid,
          buildType: options.buildType,
          endlessRules: options.endlessRules,
          previewOnly: !options.production,
          serviceEnabled: Boolean(wx.apiUrl),
          adsEnabled: Boolean(wx.adUnitId),
        },
        null,
        2,
      ),
    );
  } else {
    await configureClient(out, env);
    await cp(path.join(root, 'dev-mode.js'), path.join(out, 'dev-mode.js'));
    await cp(path.join(root, 'favicon.svg'), path.join(out, 'favicon.svg'));
    await cp(path.join(root, 'scripts/startup.png'), path.join(out, 'startup.png'));
    await writeFile(
      entry,
      bootstrap
        .replace(/<title>.*?<\/title>/, '<title>克朗棋 · Carrom Club</title>')
        .replace(
          '</head>',
          '<link rel="icon" href="./favicon.svg"><style>canvas{touch-action:none}body,#GameDiv{background:#123c34 url(./startup.png) no-repeat center/100px}</style><script src="./dev-mode.js"></script><script src="./competition-client.js"></script></head>',
        ),
    );
    await brandCocos(out);
    await prepareH5Ads('carrom-club', out, { env });
    await writeFile(path.join(out, 'build-info.json'), JSON.stringify(await artifactManifest(out)));
  }
  const directory = native ? path.join(root, 'build/wechatgame') : path.join(root, 'dist');
  await clearOutput(directory);
  await cp(out, directory, { recursive: true });
  console.log('CARROM_CREATOR_OUTPUT ' + directory);
  return { directory, version: '1.1.0' };
}
