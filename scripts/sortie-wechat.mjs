import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { editorRoot, runCreator } from '../games/local/carding-car/scripts/toolchain.mjs';
import { clearOutput } from '../games/local/carding-car/scripts/clear-output.mjs';
import { brandCocos } from '../games/local/carding-car/scripts/cocos-branding.mjs';
import { verifyNativeOutput } from '../games/local/carding-car/scripts/native-targets.mjs';
import {
  wechatHost,
  carromWechatConfiguration,
} from '../games/local/carrom-club/scripts/build-platform.mjs';

export const sortieGames = ['ashfall-front', 'vibeJam-myself-nullrange'];
export async function buildSortieWechat(job) {
  const { game, release, apiUrl, adUnitId, appId } = job;
  if (!sortieGames.includes(game)) throw Error('Unknown Sortie game');
  const air = game === sortieGames[1],
    title = air ? '零域' : '灰烬防线';
  const wx = carromWechatConfiguration(
    { wechatAppId: appId, wechatApiUrl: apiUrl || '', wechatAdUnitId: adUnitId || '' },
    release,
  );
  const root = fileURLToPath(new URL('../games/local/' + game + '/', import.meta.url));
  const local = (name) => import(pathToFileURL(path.join(root, 'scripts', name + '.mjs')).href);
  const { prepare, sceneUuid } = await local('prepare');
  const { sourceHash } = await local('artifact');
  const version = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')).version;
  if (
    JSON.parse(
      await readFile(path.join(editorRoot, 'resources/resources/3d/engine/package.json'), 'utf8'),
    ).version !== '3.8.8'
  )
    throw Error('Creator 3.8.8 required');
  await prepare();
  for (const dir of [
    'reports',
    'temp/programming/packer-driver/targets/editor',
    'temp/programming/packer-driver/targets/preview',
  ])
    await mkdir(path.join(root, dir), { recursive: true });
  const target = 'wechatgame',
    out = path.join(root, 'build', target),
    configPath = path.join(root, 'reports/build-wechatgame.json');
  const config = {
    name: air ? 'null-range-mobile-cn' : game,
    platform: target,
    debug: false,
    md5Cache: false,
    buildPath: 'project://build',
    outputName: target,
    replaceSplashScreen: true,
    useSplashScreen: true,
    splashScreen: {
      totalTime: 0,
      displayRatio: 1,
      autoFit: true,
      watermarkLocation: 'default',
      logo: { type: 'none' },
      background: { type: 'color', color: { x: 0.04, y: 0.08, z: 0.1, w: 1 } },
    },
    includeModules: [
      'base',
      'gfx-webgl',
      'gfx-webgl2',
      '2d',
      'ui',
      'graphics',
      'audio',
      ...(air ? ['3d', 'primitive'] : []),
    ],
    startScene: sceneUuid,
    scenes: [{ url: 'db://assets/scenes/main.scene', uuid: sceneUuid }],
    packages: { wechatgame: { appid: wx.appId, orientation: 'landscape', separateEngine: false } },
  };
  await writeFile(configPath, JSON.stringify(config, null, 2));
  await clearOutput(out);
  const before = await sourceHash();
  const { code, output } = await runCreator(
    ['--project', root, '--build', 'configPath=' + configPath],
    path.join(root, 'reports/build-wechatgame.log'),
  );
  if (
    ![0, 36].includes(code) ||
    /Missing class:|attached to .+ is missing or invalid|Build failed/i.test(output)
  )
    throw Error(game + ' Creator build failed (' + code + ')');
  if ((await sourceHash()) !== before)
    throw Error(game + ' source changed during build. Rebuild before packaging.');
  await brandCocos(out, path.join(root, 'startup/icon.png'));
  const buildType = job.buildType || (release ? 'production' : 'test');
  const entry = path.join(out, 'game.js'),
    projectFile = path.join(out, 'project.config.json');
  const bootstrap = await wechatHost(wx, { buildType }, game);
  await writeFile(path.join(out, 'sortie-host.js'), bootstrap);
  await writeFile(entry, "require('./sortie-host.js');\n" + (await readFile(entry, 'utf8')));
  const project = JSON.parse(await readFile(projectFile, 'utf8'));
  project.projectname = title;
  project.setting ??= {};
  project.setting.urlCheck = !!release || wx.configured;
  await writeFile(projectFile, JSON.stringify(project, null, 2) + '\n');
  const descriptor = {
    outputAppId: wx.appId,
    orientation: 'landscape',
    configured: wx.configured,
    variable: 'WECHAT_APP_ID',
  };
  const manifest = {
    game,
    version,
    creator: '3.8.8',
    sourceHash: before,
    buildType,
    appId: wx.appId,
    previewOnly: !release,
    serviceEnabled: !!wx.apiUrl,
    adsEnabled: !!wx.adUnitId,
  };
  await writeFile(
    path.join(out, 'wechat-manifest.json'),
    JSON.stringify({ ...manifest, ...(await verifyNativeOutput(out, descriptor)) }, null, 2) + '\n',
  );
  const budget = await verifyNativeOutput(out, descriptor);
  console.log(game + ' WeChat landscape ' + JSON.stringify(budget));
  return { directory: out, version };
}
