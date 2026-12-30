import assert from 'node:assert/strict';
import console from 'node:console';
import process from 'node:process';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, writeFile, mkdtemp, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { runCreator } from '../../games/local/carding-car/scripts/toolchain.mjs';
import { brandCocos } from '../../games/local/carding-car/scripts/cocos-branding.mjs';
import { stageProject } from '../../games/local/carrom-club/scripts/creator-project.mjs';
import { repo, save, json, wechatCreatorGames } from '../creator-club/stage.mjs';
import { compileCreator } from '../creator-club/build.mjs';

// The Bilibili 3.8 adapter consumes a Creator wechatgame engine export, before
// any channel services, app IDs or advertisements are installed.
const projects = {
  'carrom-club': ['ed412916-1e4e-4872-acd5-a60584ee95b0', 'scripts/startup.png'],
  tetracube: ['c31e9d80-20b5-4f16-8ca2-d57ce5b178bc', 'startup/icon.png'],
  'bullet-garden': ['727a052e-3331-4130-a1d4-f35a67322cba', 'assets/resources/art/icon.png'],
  'vibeJam-myself-nullrange': ['0dcf0c53-f0f9-48cd-a4d6-841508e72db5', 'startup/icon.png'],
  'night-overwatch': ['47889f0b-3be6-4dbd-a05d-b4381a0277e9', 'scripts/startup-logo.png'],
  'carding-car': ['47889f0b-3be6-4dbd-a05d-b4381a0277e9', 'scripts/startup-logo.png'],
};
export const creatorGames = [...wechatCreatorGames, ...Object.keys(projects)];
export const nightCdn =
  'https://small-games-1304037822.cos.ap-shanghai.myqcloud.com/small-games/releases/night-wechat/1.1.17/';
export async function compile(id, { revision = 'HEAD' } = {}) {
  assert(creatorGames.includes(id));
  if (wechatCreatorGames.includes(id)) {
    const { out } = await compileCreator(id, 'wechatgame', 'preview-only', {
      orchardPacks: id === 'my-orchard',
    });
    return out;
  }
  const [scene, logo] = projects[id];
  const night = id === 'night-overwatch',
    kart = id === 'carding-car',
    air = id === 'vibeJam-myself-nullrange';
  const carrom = id === 'carrom-club',
    garden = id === 'bullet-garden';
  const source = path.join(repo, 'games/local', id);
  const base = carrom ? path.join(source, 'reports') : path.join(repo, '.scratch/bilibili-creator');
  await mkdir(base, { recursive: true });
  const stage = await mkdtemp(path.join(base, 'creator-bili-' + id + '-'));
  const project = air ? path.join(stage, 'games/local', id) : stage;
  console.log('CREATOR_STAGE', id, stage);
  if (carrom) await stageProject(source, project);
  else if (air) {
    // Stage a single committed game and its shared modules even during parallel art work.
    assert(/^(HEAD|[a-f0-9]{40})$/.test(revision));
    const archive = path.join(stage, 'source.tar');
    execFileSync(
      'git',
      [
        'archive',
        '--format=tar',
        '--output=' + archive,
        revision,
        ...[
          'assets',
          'settings',
          'package.json',
          'tsconfig.json',
          'scripts',
          'art/sounds',
          'startup/icon.png',
        ].map((f) => 'games/local/' + id + '/' + f),
        'platforms/competition/sortie',
        'platforms/competition/game-services.js',
        'platforms/competition/client.js',
        'platforms/competition/legacy-polyfills.js',
        'games/local/carrom-club/src/club-wallet.mjs',
      ],
      { cwd: repo, windowsHide: true },
    );
    execFileSync('tar', ['-xf', archive, '-C', stage], { windowsHide: true });
    await (await import(pathToFileURL(path.join(project, 'scripts/prepare.mjs')).href)).prepare();
  } else {
    if (kart)
      await (await import('../../games/local/carding-car/scripts/prepare-art.mjs')).prepareArt();
    if (garden) await import('../../games/local/bullet-garden/scripts/prepare.mjs');
    for (const name of ['assets', 'settings', 'package.json', 'tsconfig.json'])
      await cp(path.join(source, name), path.join(project, name), { recursive: true });
    if (night || garden) {
      const file = path.join(project, 'settings/v2/packages/builder.json');
      if (night) {
        const builder = await json(file);
        builder.bundleConfig.custom['night-art'].configs.miniGame.overwriteSettings.wechatgame = {
          isRemote: true,
          compressionType: 'merge_dep',
        };
        await save(file, builder);
      } else {
        const meta = path.join(project, 'assets/resources.meta');
        const info = await json(meta);
        info.userData.bundleConfigID = 'garden-bili';
        await save(meta, info);
        const template = await json(
          path.join(repo, 'games/local/tetracube/settings/v2/packages/builder.json'),
        );
        const { configs } = template.bundleConfig.custom['tetracube-art'];
        await save(file, {
          __version__: template.__version__,
          bundleConfig: { custom: { 'garden-bili': { displayName: '花园资源', configs } } },
        });
        await writeFile(
          path.join(project, 'assets/scripts/generated/channel.ts'),
          'export default {platform:"bilibili",adsEnabled:false,appId:"",adUnitId:""};\n',
        );
      }
    }
  }
  const file = path.join(project, 'bili-build.json');
  const out = path.join(project, 'build/engine');
  const is3d = night || kart || air;
  await save(file, {
    name: id,
    platform: 'wechatgame',
    debug: false,
    md5Cache: !air && id !== 'tetracube',
    buildPath: 'project://build',
    outputName: 'engine',
    startScene: scene,
    scenes: [{ url: 'db://assets/scenes/' + (carrom ? 'Table' : 'main') + '.scene', uuid: scene }],
    includeModules: [
      'base',
      'gfx-webgl',
      'gfx-webgl2',
      '2d',
      'ui',
      'graphics',
      'audio',
      ...(is3d ? ['3d', 'primitive'] : []),
      ...(carrom || night ? ['tween', 'mask'] : []),
      ...(carrom || night || kart ? ['profiler'] : []),
    ],
    packages: {
      wechatgame: {
        appid: 'preview-only',
        orientation: is3d ? 'landscape' : 'portrait',
        separateEngine: false,
      },
    },
    ...(night ? { server: nightCdn } : {}),
  });
  const log = path.join(project, 'creator.log');
  const result = await runCreator(['--project', project, '--build', 'configPath=' + file], log);
  assert(
    [0, 36].includes(result.code) &&
      !/Missing class:|attached to .+ is missing or invalid|Build failed|Could not resolve import/i.test(
        result.output,
      ),
    'Creator failed. See ' + log,
  );
  await access(path.join(out, 'game.js'));
  await brandCocos(out, path.join(air ? project : source, logo));
  if (night) {
    const prior = path.join(source, 'outputs/wechat-release/1.1.17/game-remote/remote');
    const { readdir } = await import('node:fs/promises');
    const remote = path.join(out, 'remote');
    for (const entry of await readdir(remote, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const file = path.join(entry.parentPath, entry.name);
      assert(
        (await readFile(file)).equals(
          await readFile(path.join(prior, path.relative(remote, file))),
        ),
        'Unpublished Night asset: ' + entry.name,
      );
    }
  }
  return out;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const id of process.argv.slice(2)) {
    try {
      const out = await compile(id, { revision: process.env.BILIBILI_SOURCE_REVISION });
      console.log('BILI_READY', id, out);
    } catch (error) {
      console.error('BILI_FAIL', id, error);
      process.exitCode = 1;
    }
  }
}
