import assert from 'node:assert/strict';
import path from 'node:path';
import { access, cp, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { editor, runCreator } from '../../games/local/carding-car/scripts/toolchain.mjs';
import { verifyNativeOutput } from '../../games/local/carding-car/scripts/native-targets.mjs';
import { clearOutput } from '../../games/local/carding-car/scripts/clear-output.mjs';
import { brandCocos } from '../../games/local/carding-car/scripts/cocos-branding.mjs';
import {
  carromWechatConfiguration,
  wechatHost,
} from '../../games/local/carrom-club/scripts/build-platform.mjs';
import { prepareBuildType } from '../../scripts/h5-build-type.mjs';
import { prepareH5Service } from '../../scripts/competition-h5-service.mjs';
import { prepareH5Ads } from '../../scripts/h5-ad-config.mjs';
import { gameRoot, repo, stageProject, json, save, localApi } from './stage.mjs';

const scene = 'f27199d8-c180-4b95-b262-6c55c538c3b2';
export async function compileCreator(id, target, appId, { orchardPacks = false } = {}) {
  await access(editor);
  const { stage, game, root } = await stageProject(id, target);
  if (orchardPacks) {
    assert(id === 'my-orchard' && target === 'wechatgame');
    const { preparePacks } = await import('../../games/local/my-orchard/wechat-packs.mjs');
    await preparePacks(path.join(stage, 'assets'));
  }
  const file = path.join(stage, 'build-config.json');
  const { orientation } = game;
  const config = {
    name: id,
    platform: target,
    outputName: target,
    buildPath: 'project://build',
    debug: false,
    md5Cache: true,
    startScene: scene,
    scenes: [{ url: 'db://assets/scenes/Club.scene', uuid: scene }],
    includeModules: [
      'base',
      'gfx-webgl',
      'gfx-webgl2',
      ...(id === 'my-orchard' || id === 'chase-thief' ? ['3d', 'primitive'] : []),
      '2d',
      'ui',
      'tween',
      'graphics',
      'mask',
      'audio',
      'profiler',
    ],
    packages:
      target === 'wechatgame'
        ? { wechatgame: { appid: appId, orientation, separateEngine: false } }
        : { 'web-mobile': { orientation, embedWebDebugger: false } },
  };
  await save(file, config);
  const out = path.join(stage, 'build', target),
    log = path.join(stage, 'creator.log');
  await clearOutput(out);
  const result = await runCreator(['--project', stage, '--build', 'configPath=' + file], log);
  assert(
    [0, 36].includes(result.code) &&
      !/Missing class:|attached to .+ is missing or invalid|Build failed|Could not resolve import/i.test(
        result.output,
      ),
    'Creator failed. See ' + log,
  );
  await access(path.join(out, target === 'wechatgame' ? 'game.js' : 'index.html'));
  await brandCocos(
    out,
    target === 'wechatgame' ? path.join(root, 'creator/startup.png') : undefined,
  );
  return { out, game };
}
export async function installWeb(directory, game, env, buildType) {
  const id = game.id,
    root = gameRoot(id);
  const enabled = env.COMPETITION_SERVICE_ENABLED === '1';
  const entry = path.join(directory, 'index.html');
  const source = await readFile(entry, 'utf8');
  await cp(path.join(repo, 'platforms/h5/dev-mode.js'), path.join(directory, 'dev-mode.js'));
  await cp(path.join(root, 'creator/startup.png'), path.join(directory, 'startup.png'));
  await cp(
    path.join(repo, 'platforms/competition/client.js'),
    path.join(directory, 'competition-client.js'),
  );
  await cp(
    path.join(repo, 'platforms/competition/legacy-polyfills.js'),
    path.join(directory, 'legacy-polyfills.js'),
  );
  await cp(
    path.join(repo, 'platforms/creator-club/safe-area.js'),
    path.join(directory, 'safe-area.js'),
  );
  const head = `<meta name="creator-club" content="${id}"><link rel="icon" href="./startup.png"><style>canvas{touch-action:none}body,#GameDiv{background:#102634 url(./startup.png) center/88px no-repeat}</style><script src="./legacy-polyfills.js"></script><script src="./safe-area.js"></script><script src="./dev-mode.js"></script><script src="./competition-client.js"></script>`;
  await writeFile(
    entry,
    source
      .replace(/<meta name="(?:full-screen|x5-fullscreen|360-fullscreen|x5-page-mode)"[^>]*>/g, '')
      .replace('minimal-ui=true', 'viewport-fit=cover')
      .replace(/<title>.*?<\/title>/, '<title>' + game.title + '</title>')
      .replace('</head>', head + '</head>'),
  );
  await prepareH5Ads(id, directory, { env });
  await prepareH5Service(id, directory, {
    env,
    local: buildType !== 'production' && env.COMPETITION_LOCAL_BACKEND === '1',
    identityMode: 'persistent',
  });
  if (buildType !== undefined) await prepareBuildType(directory, buildType);
  await save(path.join(directory, 'build-info.json'), {
    game: id,
    version: game.version,
    creator: game.creator,
    buildType,
    serviceEnabled: enabled,
  });
}
export async function buildClub(id, target, options = {}) {
  const root = gameRoot(id),
    env = options.env ?? process.env;
  const buildType = options.buildType ?? env.SMALL_GAMES_BUILD_TYPE ?? 'development';
  assert(['development', 'test', 'production'].includes(buildType));
  const production = buildType === 'production' || !!options.production;
  assert(!production || buildType === 'production');
  const native = target === 'wechatgame';
  const wx =
    native &&
    carromWechatConfiguration(
      {
        wechatAppId: env.WECHAT_APP_ID,
        wechatApiUrl:
          env.COMPETITION_SERVICE_ENABLED === '1' ? env.COMPETITION_PUBLIC_API_URL || '' : '',
        wechatAdUnitId: env.WECHAT_AD_UNIT_ID || '',
      },
      production,
    );
  if (native && env.COMPETITION_SERVICE_ENABLED === '1')
    assert(wx.apiUrl, 'Missing WeChat API URL');
  // TapTap conversion calls compileCreator directly with a WeChat intermediate.
  const orchardPacks = native && id === 'my-orchard';
  const { out, game } = await compileCreator(id, target, wx?.appId, { orchardPacks });
  if (native) {
    const entry = path.join(out, 'game.js');
    await writeFile(path.join(out, 'club-host.js'), await wechatHost(wx, { buildType }, id));
    await writeFile(entry, "require('./club-host.js');\n" + (await readFile(entry, 'utf8')));
    const project = await json(path.join(out, 'project.config.json'));
    project.setting ??= {};
    project.setting.urlCheck = !(
      !wx.configured &&
      (buildType === 'development' ||
        (['chase-thief', 'courtyard-chess'].includes(id) && buildType === 'test')) &&
      wx.apiUrl === localApi
    );
    project.projectname = id;
    await save(path.join(out, 'project.config.json'), project);
    const budget = await verifyNativeOutput(out, {
      outputAppId: wx.appId,
      orientation: game.orientation,
      configured: wx.configured,
      variable: 'WECHAT_APP_ID',
    });
    if (orchardPacks) {
      const { verifyPacks } = await import('../../games/local/my-orchard/wechat-packs.mjs');
      budget.subpackageBytes = await verifyPacks(out);
    }
    await save(path.join(out, 'wechat-manifest.json'), {
      game: id,
      version: game.version,
      creator: game.creator,
      ...budget,
      appId: wx.appId,
      previewOnly: !production,
      buildType,
      serviceEnabled: Boolean(wx.apiUrl),
      adsEnabled: Boolean(wx.adUnitId),
    });
  } else await installWeb(out, game, env, buildType);
  const directory = path.join(root, native ? 'build/wechatgame' : 'dist');
  await clearOutput(directory);
  await cp(out, directory, { recursive: true });
  if (
    !native &&
    !production &&
    env.COMPETITION_SERVICE_ENABLED === '1' &&
    env.COMPETITION_PUBLIC_API_URL === localApi
  ) {
    const preview = path.join(repo, '.scratch/carrom-selftest/play', id);
    await clearOutput(preview);
    await cp(out, preview, { recursive: true });
  }
  console.log('CLUB_CREATOR_OUTPUT ' + directory);
  return { directory, version: game.version };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [id, target = 'web-mobile'] = process.argv.slice(2);
  await buildClub(id, target, {
    env: {
      ...process.env,
      COMPETITION_SERVICE_ENABLED: process.env.COMPETITION_SERVICE_ENABLED ?? '1',
      COMPETITION_PUBLIC_API_URL: process.env.COMPETITION_PUBLIC_API_URL ?? localApi,
    },
  });
}
