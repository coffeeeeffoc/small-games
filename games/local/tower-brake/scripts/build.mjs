import { mkdir, writeFile, readFile, cp, rm, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { editor, runCreator } from '../../carding-car/scripts/toolchain.mjs';
import { brandCocos } from '../../carding-car/scripts/cocos-branding.mjs';
import { biliConfig, biliHost, identifyBiliGame, requireBiliBuilder } from './bilibili.mjs';
import { nativeTarget, verifyNativeOutput } from '../../carding-car/scripts/native-targets.mjs';
import { prepare, sceneUuid } from './prepare.mjs';
import { competitionBootstrapSource } from '../api-config.mjs';
import { pathToFileURL } from 'node:url';
import { sourceHash, verifyPrebuilt, runtimeManifest } from './artifact.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
export async function buildTower(target = 'web-mobile', options = {}) {
  await prepare();
  const bili = target === 'bilibili',
    native = target === 'wechatgame' || bili;
  const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  const env = options.env || process.env;
  const biliEnv = { BILIBILI_APP_ID: env.TOWER_BRAKE_BILIBILI_APP_ID || env.BILIBILI_APP_ID || '' };
  const descriptor = bili ? nativeTarget('bilibili', {}, biliEnv) : null;
  const channel = descriptor?.channel || 'wechat';
  const outputName = descriptor?.outputName || target;
  if (bili && options.production && !descriptor.configured)
    throw Error('Bilibili release requires TOWER_BRAKE_BILIBILI_APP_ID');
  const platform =
    native && !bili ? await import('../../carrom-club/scripts/build-platform.mjs') : null;
  const nativeSettings = bili
    ? { ...descriptor, ...biliConfig(env), appId: descriptor.outputAppId }
    : native
      ? platform.carromWechatConfiguration(
          {
            wechatAppId: env.WECHAT_APP_ID,
            wechatApiUrl: env.COMPETITION_PUBLIC_API_URL,
            wechatAdUnitId: env.WECHAT_AD_UNIT_ID,
          },
          !!options.production,
        )
      : null;
  if (!['web-mobile', 'web-desktop', 'wechatgame', 'bilibili'].includes(target))
    throw Error('Unsupported Tower Brake build target.');
  if (target === 'web-mobile' && process.env.TOWER_BRAKE_PREBUILT_DIR) {
    const source = await verifyPrebuilt(process.env.TOWER_BRAKE_PREBUILT_DIR);
    if (source !== path.join(root, 'dist')) {
      await rm(path.join(root, 'dist'), { recursive: true, force: true });
      await cp(source, path.join(root, 'dist'), { recursive: true });
    }
    console.log('Restored verified Tower Brake Creator artifact.');
  } else {
    if (!existsSync(editor))
      throw Error(
        'Install Cocos Creator 3.8.8 or provide a source-matching TOWER_BRAKE_PREBUILT_DIR. No replacement engine is used.',
      );
    const enginePackage = path.join(
      path.dirname(editor),
      'resources/resources/3d/engine/package.json',
    );
    if (JSON.parse(await readFile(enginePackage, 'utf8')).version !== '3.8.8')
      throw Error('Tower Brake requires Cocos Creator 3.8.8.');
    await mkdir(path.join(root, 'reports'), { recursive: true });
    if (bili) await requireBiliBuilder();
    const config = {
      name: 'tower-brake',
      platform: descriptor?.platform || target,
      debug: false,
      md5Cache: !native,
      buildPath: 'project://build',
      outputName,
      replaceSplashScreen: true,
      useSplashScreen: true,
      splashScreen: {
        totalTime: 0,
        displayRatio: 1,
        autoFit: true,
        watermarkLocation: 'default',
        logo: { type: 'none' },
        background: { type: 'color', color: { x: 0.02, y: 0.06, z: 0.09, w: 1 } },
      },
      includeModules: [
        'base',
        'gfx-webgl',
        'gfx-webgl2',
        '2d',
        '3d',
        'ui',
        'graphics',
        'audio',
        'primitive',
      ],
      startScene: sceneUuid,
      scenes: [{ url: 'db://assets/scenes/main.scene', uuid: sceneUuid }],
      packages: native
        ? {
            wechatgame: {
              appid: nativeSettings.appId,
              orientation: 'portrait',
              separateEngine: false,
            },
            ...(bili
              ? {
                  'biligame-builder': {
                    isBiliGame: true,
                    biliGameAppId: nativeSettings.appId,
                    biliGameVersion: version,
                  },
                }
              : existsSync(path.join(root, 'extensions/biligame-builder/package.json'))
                ? { 'biligame-builder': { isBiliGame: false } }
                : {}),
          }
        : { 'web-mobile': { embedWebDebugger: false, orientation: 'portrait' } },
    };
    const configPath = path.join(root, `reports/build-${target}.json`);
    await writeFile(configPath, JSON.stringify(config, null, 2));
    // A failed build cannot accidentally relabel yesterday's generated files.
    await rm(path.join(root, 'build', outputName), { recursive: true, force: true });
    if (bili) await rm(path.join(root, 'build', 'biligame'), { recursive: true, force: true });
    const inputHash = await sourceHash();
    const { code, output } = await runCreator(
      ['--project', root, '--build', `configPath=${configPath}`],
      path.join(root, `reports/build-${target}.log`),
    );
    if (
      ![0, 36].includes(code) ||
      /Missing class:|attached to .+ is missing or invalid|Build failed/i.test(output)
    )
      throw Error(`Creator failed (${code}); inspect reports/build-${target}.log.`);
    if ((await sourceHash()) !== inputHash)
      throw Error('Source changed during Creator build; rebuild before publishing.');
    const out = path.join(root, 'build', target);
    // The official plugin treats biligame/ as scratch space when generating WeChat projects.
    if (bili) {
      await rm(path.join(root, 'build', 'bilibili'), { recursive: true, force: true });
      await rename(path.join(root, 'build', 'biligame'), out);
    }
    if (native) {
      if (bili) await identifyBiliGame(out, nativeSettings.appId);
      await brandCocos(out, path.join(root, 'startup/icon.png'));
      const buildType = options.buildType || 'test';
      const bootstrap = bili
        ? await biliHost(biliConfig(env), buildType)
        : await platform.wechatHost(nativeSettings, { buildType }, 'tower-brake');
      const { build } = await import('vite');
      const result = await build({
        configFile: false,
        publicDir: false,
        logLevel: 'silent',
        build: {
          write: false,
          minify: true,
          target: 'es2018',
          lib: {
            entry: path.join(root, 'startup/wechat.js'),
            formats: ['iife'],
            name: 'TowerNative',
          },
        },
      });
      const chunks = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output);
      if (chunks.length !== 1 || chunks[0].type !== 'chunk')
        throw Error('Expected one Creator host bundle');
      await writeFile(path.join(out, 'tower-host.js'), bootstrap + chunks[0].code);
      const entry = path.join(out, 'game.js');
      await writeFile(entry, "require('./tower-host.js');\n" + (await readFile(entry, 'utf8')));
      const projectFile = path.join(out, 'project.config.json');
      const project = JSON.parse(await readFile(projectFile, 'utf8'));
      if (bili) project.appid = nativeSettings.appId;
      project.projectname = bili
        ? '穿云落星' + (descriptor.configured ? '' : '-preview-only')
        : '穿云落星';
      project.setting ??= {};
      project.setting.urlCheck = !!options.production || nativeSettings.configured;
      await writeFile(projectFile, JSON.stringify(project, null, 2) + '\n');
      await writeFile(
        path.join(out, 'build-info.json'),
        JSON.stringify({ creator: '3.8.8', target, sourceHash: inputHash }),
      );
      const budget = await verifyNativeOutput(out, {
        outputAppId: nativeSettings.appId,
        orientation: 'portrait',
        configured: nativeSettings.configured,
        variable: bili ? 'TOWER_BRAKE_BILIBILI_APP_ID' : 'WECHAT_APP_ID',
      });

      await writeFile(
        path.join(out, channel + '-manifest.json'),
        JSON.stringify(
          {
            game: 'tower-brake',
            version,
            creator: '3.8.8',
            sourceHash: inputHash,
            buildType,
            serviceEnabled: !!nativeSettings.apiUrl,
            adsEnabled: !!nativeSettings.adUnitId,
            ...budget,
          },
          null,
          2,
        ),
      );
      console.log('Built ' + channel, budget, out);
      return { directory: out, version };
    }
    await brandCocos(out);
    let html = await readFile(path.join(out, 'index.html'), 'utf8');
    html = html
      .replace(/<title>.*?<\/title>/, '<title>穿云落星</title>')
      .replace(/<meta name="(?:full-screen|x5-fullscreen|360-fullscreen)"[^>]*>/g, '')
      .replace('minimal-ui=true', 'viewport-fit=cover')
      .replace(
        /<body([^>]*)>/,
        '<body$1><div id="tower-loading" role="status" style="position:fixed;inset:0;z-index:20;display:grid;place-content:center;justify-items:center;gap:18px;background:radial-gradient(ellipse at bottom,#bb79c4,#583d9a 56%,#25195d);color:#fff3d6;font:18px sans-serif"><img src="./icon.png" width="96" height="96" style="border:3px solid #ffd394;border-radius:32px" alt=""><strong>穿云落星</strong><span style="font-size:13px;color:#b8c9df">云朵正在铺床…</span></div>',
      )
      .replace(
        '</head>',
        '<link rel="icon" href="./icon.png"><style>html,body{height:100%;width:100%;margin:0;background:linear-gradient(#25195d,#8a60b5);overflow:hidden}canvas{touch-action:none;outline:none}[hidden]{display:none!important}#GameDiv{position:fixed;inset:0;width:100%;height:100%;border:0;margin:0}#GameCanvas{width:100%;height:100%}</style><script src="./dev-mode.js"></script><script src="./competition-config.js"></script><script type="module" src="./host.js"></script></head>',
      );
    await writeFile(path.join(out, 'index.html'), html);
    for (const file of ['dev-mode.js'])
      await cp(path.join(root, 'scripts', file), path.join(out, file));
    await cp(path.join(root, 'startup/host.js'), path.join(out, 'host.js'));
    const outUrl = pathToFileURL(out + path.sep);
    await cp(
      new URL('../../../../platforms/competition/game-services.js', import.meta.url),
      new URL('game-services.js', outUrl),
    );
    await cp(
      new URL('../../../../platforms/competition/client.js', import.meta.url),
      new URL('client.js', outUrl),
    );
    await cp(
      new URL('../../../../platforms/h5/publishing.js', import.meta.url),
      new URL('publishing.js', outUrl),
    );
    await cp(path.join(root, 'startup/icon.png'), path.join(out, 'icon.png'));
    await writeFile(path.join(out, 'competition-config.js'), competitionBootstrapSource());
    await writeFile(
      path.join(out, 'build-info.json'),
      JSON.stringify({
        creator: '3.8.8',
        target,
        sourceHash: await sourceHash(),
        files: await runtimeManifest(out),
      }),
    );
    if (target === 'web-mobile') {
      await rm(path.join(root, 'dist'), { recursive: true, force: true });
      await cp(out, path.join(root, 'dist'), { recursive: true });
    }
    console.log(`Built Tower Brake with Creator 3.8.8: ${out}`);
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await buildTower(process.argv[2]);
