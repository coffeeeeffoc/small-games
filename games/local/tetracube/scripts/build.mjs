import { mkdir, writeFile, readFile, cp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { brandCocos } from '../../carding-car/scripts/cocos-branding.mjs';
import path from 'node:path';
import { editor, runCreator } from '../../carding-car/scripts/toolchain.mjs';
import { prepareH5Ads } from '../../../../scripts/h5-ad-config.mjs';
import { prepareGameServices } from '../../../../scripts/h5-game-services.mjs';
import { guardArtifactRestore } from '../../bullet-garden/scripts/artifact-paths.mjs';
import { sourceHash, verifyPrebuilt, runtimeManifest } from './artifact.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
async function bundleHost(file) {
  const { build } = await import('vite');
  const built = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    build: {
      write: false,
      minify: true,
      target: 'es2018',
      lib: {
        entry: path.join(root, 'startup', file + '.js'),
        formats: ['iife'],
        name: 'TetraHost',
      },
    },
  });
  const chunks = (Array.isArray(built) ? built : [built]).flatMap((r) => r.output);
  if (chunks.length !== 1 || chunks[0].type !== 'chunk')
    throw Error('Invalid Tetracube host bundle');
  return chunks[0].code;
}
export async function buildTetracube(target = 'web-mobile', options = {}) {
  const native = target === 'wechatgame';
  if (!native && !['web-mobile', 'web-desktop'].includes(target))
    throw Error('Unsupported Tetracube target');
  const env = options.env || process.env;
  const platform = native ? await import('../../carrom-club/scripts/build-platform.mjs') : null;
  const wx = native
    ? platform.carromWechatConfiguration(
        {
          wechatAppId: env.WECHAT_APP_ID,
          wechatApiUrl: env.COMPETITION_PUBLIC_API_URL || '',
          wechatAdUnitId: env.WECHAT_AD_UNIT_ID || '',
        },
        !!options.production,
      )
    : null;
  if (target === 'web-mobile' && process.env.TETRACUBE_PREBUILT_DIR) {
    const source = await verifyPrebuilt(process.env.TETRACUBE_PREBUILT_DIR);
    const restore = await guardArtifactRestore(source, path.join(root, 'dist'), root);
    if (restore.copy) {
      await rm(path.join(root, 'dist'), { recursive: true, force: true });
      await cp(source, path.join(root, 'dist'), { recursive: true });
    }
    // The verified cache may be an offline Creator build. Pages and channel
    // releases must receive this invocation's public service configuration.
    const out = path.join(root, 'dist');
    await prepareGameServices('tetracube', out);
    await writeFile(
      path.join(out, 'build-info.json'),
      JSON.stringify({
        creator: '3.8.8',
        target,
        sourceHash: await sourceHash(),
        files: await runtimeManifest(out),
      }),
    );
    console.log('Restored verified Tetracube Creator artifact.');
  } else {
    if (!existsSync(editor))
      throw Error(
        'Install Cocos Creator 3.8.8 or provide a source-matching TETRACUBE_PREBUILT_DIR. No replacement engine is used.',
      );
    const enginePackage = path.join(
      path.dirname(editor),
      'resources/resources/3d/engine/package.json',
    );
    if (JSON.parse(await readFile(enginePackage, 'utf8')).version !== '3.8.8')
      throw Error('Tetracube requires Cocos Creator 3.8.8.');
    await mkdir(path.join(root, 'reports'), { recursive: true });
    const config = {
      name: 'tetracube',
      platform: target,
      debug: false,
      md5Cache: !native,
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
        background: { type: 'color', color: { x: 0.02, y: 0.06, z: 0.09, w: 1 } },
      },
      includeModules: ['base', 'gfx-webgl', 'gfx-webgl2', '2d', 'ui', 'graphics', 'audio'],
      startScene: 'c31e9d80-20b5-4f16-8ca2-d57ce5b178bc',
      scenes: [
        { url: 'db://assets/scenes/main.scene', uuid: 'c31e9d80-20b5-4f16-8ca2-d57ce5b178bc' },
      ],
      packages: native
        ? { wechatgame: { appid: wx.appId, orientation: 'portrait', separateEngine: false } }
        : { 'web-mobile': { embedWebDebugger: false, orientation: 'portrait' } },
    };
    const configPath = path.join(root, `reports/build-${target}.json`);
    await writeFile(configPath, JSON.stringify(config, null, 2));
    // A failed build cannot accidentally relabel yesterday's generated files.
    await rm(path.join(root, 'build', target), { recursive: true, force: true });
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
    if (native) {
      const { verifyNativeOutput } = await import('../../carding-car/scripts/native-targets.mjs');
      await brandCocos(out, path.join(root, 'startup/icon.png'));
      const buildType = options.buildType || (options.production ? 'production' : 'test');
      const bootstrap = await platform.wechatHost(wx, { buildType }, 'tetracube');
      await writeFile(path.join(out, 'orbit-host.js'), bootstrap + (await bundleHost('wechat')));
      const entry = path.join(out, 'game.js');
      await writeFile(entry, "require('./orbit-host.js');\n" + (await readFile(entry, 'utf8')));
      const projectFile = path.join(out, 'project.config.json');
      const project = JSON.parse(await readFile(projectFile, 'utf8'));
      project.projectname = '空间俄罗斯方块';
      project.setting ??= {};
      project.setting.urlCheck = !!options.production || wx.configured;
      await writeFile(projectFile, JSON.stringify(project, null, 2) + '\n');
      const budget = await verifyNativeOutput(out, {
        outputAppId: wx.appId,
        orientation: 'portrait',
        configured: wx.configured,
        variable: 'WECHAT_APP_ID',
      });
      const version = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')).version;
      await writeFile(
        path.join(out, 'wechat-manifest.json'),
        JSON.stringify(
          {
            game: 'tetracube',
            version,
            creator: '3.8.8',
            sourceHash: inputHash,
            buildType,
            appId: project.appid,
            previewOnly: !options.production,
            serviceEnabled: !!wx.apiUrl,
            adsEnabled: !!wx.adUnitId,
            ...budget,
          },
          null,
          2,
        ),
      );
      console.log('Built WeChat', budget, out);
      return { directory: out, version };
    }
    await brandCocos(out);
    let html = await readFile(path.join(out, 'index.html'), 'utf8');
    html = html
      .replace(/<title>.*?<\/title>/, '<title>空间俄罗斯方块 · Tetracube</title>')
      .replace(/<meta name="(?:full-screen|x5-fullscreen|360-fullscreen)"[^>]*>/g, '')
      .replace('minimal-ui=true', 'viewport-fit=cover')
      .replace(
        '</head>',
        '<link rel="icon" href="./icon.png"><style>:root{--safe-top:env(safe-area-inset-top,0px);--safe-right:env(safe-area-inset-right,0px);--safe-bottom:env(safe-area-inset-bottom,0px);--safe-left:env(safe-area-inset-left,0px)}html,body{height:100%;width:100%;margin:0;background:#0b1138;overflow:hidden}canvas{touch-action:none;outline:none}[hidden]{display:none!important}#GameDiv{position:fixed;inset:0;width:100%;height:100%;border:0;margin:0}#GameCanvas{width:100%;height:100%}</style><script src="./vault.js"></script><script src="./economy.js"></script><script src="./dev-mode.js"></script><script type="module" src="./host.js"></script></head>',
      );
    await writeFile(path.join(out, 'index.html'), html);
    for (const file of ['dev-mode.js'])
      await cp(path.join(root, 'scripts', file), path.join(out, file));
    await cp(path.join(root, 'startup/icon.png'), path.join(out, 'icon.png'));
    await cp(path.join(root, 'startup/host.js'), path.join(out, 'host.js'));
    await writeFile(path.join(out, 'vault.js'), await bundleHost('vault'));
    await writeFile(path.join(out, 'economy.js'), await bundleHost('economy'));
    await cp(
      new URL('../../../../platforms/h5/game-rewards.js', import.meta.url),
      path.join(out, 'game-rewards.js'),
    );
    for (const file of ['platform-ads.js', 'interstitial.js'])
      await cp(new URL('../../../../platforms/h5/' + file, import.meta.url), path.join(out, file));
    await prepareH5Ads('tetracube', out);
    await prepareGameServices('tetracube', out);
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
    console.log(`Built Tetracube with Creator 3.8.8: ${out}`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await buildTetracube(process.argv[2]);
