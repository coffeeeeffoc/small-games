import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import {
  cp,
  readFile,
  writeFile,
  mkdir,
  lstat,
  readdir,
  realpath,
  stat,
  access,
  mkdtemp,
  rename,
} from 'node:fs/promises';
import path from 'node:path';
import { Script } from 'node:vm';
import { bilibiliPlatform, nativeConfigSource } from '../platforms/bilibili/build.mjs';
import { catalog, testAppId } from '../platforms/bilibili/catalog.mjs';
import { creatorGames, compile, nightCdn } from '../platforms/bilibili/creator.mjs';
import { repo, json, save } from '../platforms/creator-club/stage.mjs';
import { wechatHost } from '../games/local/carrom-club/scripts/build-platform.mjs';

const skyRequire = createRequire(path.join(repo, 'games/local/skybound-odyssey/package.json'));
const { build } = skyRequire('esbuild');
const sharp = skyRequire('sharp');
const { zipSync } = createRequire(path.join(repo, 'games/local/my-orchard/package.json'))('fflate');
const sha = (data) => createHash('sha256').update(data).digest('hex');
const mib = 1024 * 1024;
const adapters = [
  [
    'blapp-adapter-wasm-for-cocos-v3.js',
    'a508bc1ae2272b860248ec3f3d10fb0969d47222245864db3b169b76f7ed06bf',
  ],
  [
    'blapp-adapter-downgrade-for-cocos-v3.6-and-above.js',
    'b0460b0ea28a971d827c7787d7fd0e6988fc1c11ccdd6255bf2648c7c6eeb1b2',
  ],
];
const text = (file) => readFile(file, 'utf8');
async function bundle(file, globalName) {
  const result = await build({
    entryPoints: [path.join(repo, file)],
    format: 'iife',
    globalName,
    platform: 'browser',
    bundle: true,
    minify: true,
    target: 'es2018',
    write: false,
  });
  return result.outputFiles[0].text;
}
async function installAdapters(dir, cache) {
  let prefix = '';
  for (const [file, hash] of adapters) {
    const local = path.join(cache, file);
    const bytes = await readFile(local).catch(async (error) => {
      if (error.code !== 'ENOENT') throw error;
      const url =
        'https://s1.hdslb.com/bfs/activity-plat/static/73f3a556933e82f9d1fbf98bf3a8ff8b/' + file;
      const response = await fetch(url, { redirect: 'error' });
      assert(response.ok, 'Bilibili Creator adapter download failed');
      const raw = Buffer.from(await response.arrayBuffer());
      assert.equal(sha(raw), hash);
      await mkdir(cache, { recursive: true });
      await writeFile(local, raw);
      return raw;
    });
    assert.equal(sha(bytes), hash, 'Bilibili adapter integrity mismatch');
    await writeFile(path.join(dir, file), bytes);
    prefix += "require('./" + file + "');\n";
  }
  return prefix;
}
async function filesIn(root) {
  const files = Object.create(null);
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    assert(!entry.isSymbolicLink());
    if (!entry.isFile()) continue;
    const full = path.join(entry.parentPath, entry.name);
    files[path.relative(root, full).replaceAll('\\', '/')] = await readFile(full);
  }
  return files;
}
function validatePacks(packs) {
  assert(Array.isArray(packs), 'Invalid subpackage list');
  const names = new Set(['main', 'total', '__proto__', 'constructor', 'prototype']);
  const roots = new Set();
  for (const { name, root } of packs) {
    assert(
      typeof name === 'string' && /^[\w-]+$/.test(name) && !names.has(name),
      'Invalid subpackage name',
    );
    assert(
      typeof root === 'string' &&
        /^(?:[\w-][\w.-]*\/)+$/.test(root) &&
        !root.includes('..') &&
        !roots.has(root),
      'Invalid subpackage root',
    );
    for (const prefix of roots)
      assert(!root.startsWith(prefix), 'Child package must precede parent');
    roots.add(root);
    names.add(name);
  }
}
export function packageSizes(files, packs) {
  validatePacks(packs);
  const result = { main: 0 };
  for (const item of packs) {
    assert(files[item.root + 'game.js'], 'Missing ' + item.root + 'game.js');
    result[item.name] = 0;
  }
  let total = 0;
  for (const [file, content] of Object.entries(files)) {
    const name = packs.find((p) => file.startsWith(p.root))?.name ?? 'main';
    result[name] += content.length;
    total += content.length;
  }
  for (const [name, value] of Object.entries(result))
    assert(value <= 4 * mib, name + ' exceeds 4 MiB: ' + value);
  assert(total <= 30 * mib, 'Exceeds Bilibili 30 MiB limit: ' + total);
  return { total, ...result };
}
// Bilibili supports nested packages. Keep Creator asset URLs intact and load
// these leaf directories before the engine opens the parent resource bundle.
async function splitArt(dir, game) {
  const all = await filesIn(dir),
    preload = [];
  const packs = game.subpackages ?? game.subPackages ?? [];
  for (const pack of packs) pack.root = pack.root.replace(/\/?$/, '/');
  validatePacks(packs);
  for (const pack of [...packs]) {
    const { root } = pack;
    let bytes = 0;
    const groups = new Map();
    for (const [name, data] of Object.entries(all)) {
      if (!name.startsWith(root) || packs.find((p) => name.startsWith(p.root)) !== pack) continue;
      bytes += data.length;
      const child = name.slice(root.length).match(/^native\/[\w-]+\//)?.[0];
      if (child) groups.set(child, (groups.get(child) || 0) + data.length);
    }
    for (const [child, size] of [...groups].sort((a, b) => b[1] - a[1])) {
      if (bytes <= 4 * mib - 16384) break;
      const name = 'bili-art-' + preload.length;
      const target = root + child;
      await writeFile(path.join(dir, target, 'game.js'), '// Static game resources.\n', {
        flag: 'wx',
      });
      packs.unshift({ name, root: target });
      preload.push(name);
      bytes -= size;
    }
  }
  if (packs.length) game.subpackages = packs;
  delete game.subPackages;
  return preload;
}
export async function kartBridge(job) {
  assert.equal(job.game, 'carding-car');
  return (
    '\nglobalThis.__kartServerUrl=' +
    JSON.stringify(job.multiplayerServerUrl) +
    ';globalThis.__installCompetition(globalThis.__COMPETITION_CONFIG__,bl);\n' +
    (await text(path.join(repo, 'platforms/kart-sharing.js')))
  );
}
export async function creatorHost(job) {
  const { game, appId, apiUrl, platform, buildType, adUnitId } = job;
  if (game === 'night-overwatch') {
    const { wechatBootstrapSource } = await import(
      '../games/local/night-overwatch/scripts/wechat-build.mjs'
    );
    return wechatBootstrapSource(
      {
        service: { game, platform, apiUrl, appId, competitionEnabled: !!apiUrl },
        ads: { platform, adsEnabled: job.ads, adUnitId },
      },
      nativeConfigSource,
    );
  }
  const host = await wechatHost({ apiUrl, appId, adUnitId }, { platform, buildType }, game);
  if (game === 'tetracube')
    return host + (await bundle('games/local/tetracube/startup/wechat.js', 'TetraHost'));
  if (game === 'carding-car') return host + (await kartBridge(job));
  return host;
}
async function assemble(item, job, out, cache, input) {
  const { id, title, color, accent } = item;
  const shell = ['game-moss-garden', 'wulong-city'].includes(id);
  const engine = creatorGames.includes(id)
    ? 'creator'
    : id === 'skybound-odyssey'
      ? 'three'
      : 'canvas';
  let source;
  if (shell) {
    const game = id === 'game-moss-garden' ? 'moss-garden' : id;
    execFileSync(
      process.execPath,
      [
        'apps/shell-minigame/scripts/build.mjs',
        '--bilibili-runner',
        '--game',
        game,
        '--platform',
        'bilibili',
        '--app-id',
        job.appId,
        ...(job.ads ? ['--ad-unit-id', job.adUnitId] : []),
        ...(job.release ? [] : ['--preview']),
      ],
      { cwd: repo, windowsHide: true },
    );
    source = path.join(repo, 'apps/shell-minigame/dist/bilibili-runner', game);
  } else if (engine === 'creator') {
    assert(!job.release || !input, 'Release must compile fresh sources');
    source = input || (await compile(id));
  } else if (engine === 'three') {
    const { buildNative } = await import('../games/local/skybound-odyssey/native/build.mjs');
    await mkdir(path.join(repo, '.scratch'), { recursive: true });
    const root = await mkdtemp(path.join(repo, '.scratch/bili-sky-'));
    source = path.join(root, (await buildNative(job, root)).directory);
    console.log('SKY_STAGE', root);
  } else if (id === 'letters-words2') {
    source = (
      await (await import('../games/local/letters-words2/native/build.mjs')).buildCiyu(job, {})
    ).directory;
  } else {
    assert.equal(id, 'cage-rescue');
    source = (await (await import('../games/local/cage-rescue/native/build.mjs')).buildRescue(job))
      .directory;
  }
  await cp(source, out, {
    recursive: true,
    filter: async (p) => {
      assert(!(await lstat(p)).isSymbolicLink(), 'Unexpected symlink in game output');
      return ![
        'remote',
        'project.private.config.json',
        'release.json',
        'bilibili-manifest.json',
        'project.config.json',
      ].includes(path.basename(p));
    },
  });
  const main = path.join(out, 'game.js');
  const game = await json(path.join(out, 'game.json'));
  const version = job.version || game.version || '1.0.0';
  Object.assign(game, { appId: job.appId, version });
  const manifest = bilibiliPlatform.files({ game: id, appId: job.appId, version });
  const project = manifest['project.config.json'];
  project.projectname = title + (job.release ? '' : '-联调');
  project.setting.es6 = false;
  await save(path.join(out, 'project.config.json'), project);
  const preload = await splitArt(out, game);
  let code = await text(main),
    prefix =
      'if(typeof globalThis==="undefined")GameGlobal.globalThis=GameGlobal;\nif(!globalThis.bl)globalThis.bl=bl;\n';
  const webgl2 = engine === 'three' || /firstScreen\.start\([^)]*,\s*'true'\)/.test(code);
  if (game.deviceOrientation === 'landscape' && !job.release) {
    prefix += await bundle('platforms/bilibili/landscape.mjs', 'BiliLandscape');
    prefix += '\nBiliLandscape.alignSimulatorMenu(bl);\n';
  }
  if (engine === 'creator') {
    prefix += await installAdapters(out, cache);
    const matches = [...code.matchAll(/require\(['"]\.\/web-adapter(?:\.[\w-]+)?['"]\);/g)];
    assert.equal(matches.length, 1, 'Unexpected Creator bootstrap');
    code = code.replace(matches[0][0], '');
    await access(path.join(out, 'web-adapter.js'));
    await access(path.join(out, 'first-screen.js'));
    await writeFile(path.join(out, 'bili-host.js'), await creatorHost(job));
    code = "require('./bili-host.js');\n" + code;
    if (id === 'night-overwatch') {
      const src = path.join(out, 'src');
      const cfg = await json(
        path.join(
          src,
          (await readdir(src)).find((f) => /^settings.*\.json$/.test(f)),
        ),
      );
      assert.equal(cfg.assets.server, nightCdn);
      assert(cfg.assets.remoteBundles.includes('resources'));
    }
  } else {
    await sharp(path.join(repo, 'games/local', id, 'publishing/icon', item.icon))
      .resize(256, 256)
      .png()
      .toFile(path.join(out, 'logo.png'));
  }
  const options = { gameId: id, title, icon: 'logo.png', color, accent, engine, webgl2, preload };
  await writeFile(path.join(out, 'run.js'), code);
  await writeFile(
    path.join(out, 'welcome.js'),
    (await bundle('platforms/bilibili/welcome.mjs', 'BiliWelcome')) +
      '\nmodule.exports=BiliWelcome;',
  );
  await writeFile(
    main,
    prefix +
      "require('./welcome.js').welcome(bl," +
      JSON.stringify(options) +
      ",function(canvas){globalThis.__biliGameCanvas=canvas;require('./run.js');});\nbl.launchSuccess();\n",
  );
  await save(path.join(out, 'game.json'), game);
  return game;
}
export async function verify(dir, appId) {
  assert(typeof appId === 'string' && bilibiliPlatform.appId.test(appId), 'Invalid AppID');
  const files = await filesIn(dir),
    game = JSON.parse(files['game.json']),
    project = JSON.parse(files['project.config.json']);
  assert.equal(game.appId, appId);
  assert.equal(project.appid, appId);
  assert.equal(project.compileType, 'game');
  assert.equal(project.miniprogramRoot, './');
  assert.equal(project.setting.es6, false);
  assert(/^\d+\.\d+\.\d+$/.test(game.version), 'Invalid version: ' + game.version);
  assert(['portrait', 'landscape'].includes(game.deviceOrientation));
  assert.equal(files['game.js'].toString().match(/\bbl\.launchSuccess\(\)/g)?.length, 1);
  for (const [name, data] of Object.entries(files)) {
    assert(
      !/(?:\.private\.|\.map$|\.env|\.pem$|\.key$|\.html$|\.log$)/i.test(name),
      'Unexpected file ' + name,
    );
    if (!/\.(js|json)$/.test(name)) continue;
    const code = data.toString();
    if (name.endsWith('.js')) new Script(code, { filename: name });
    else JSON.parse(code);
    assert(
      !/-----BEGIN [A-Z ]*PRIVATE KEY-----|["'](?:appSecret|client_secret|access_token)["']\s*:\s*["'][^"']+/i.test(
        code,
      ),
      'Unexpected credential in ' + name,
    );
    if (appId !== testAppId) assert(!code.includes(testAppId), 'Test AppID in official build');
    assert(
      !/\bwx[0-9a-f]{16}\b|https?:\/\/(?:localhost|127\.0\.0\.1)[:/]|wx6ac3f5090a6b99c5/i.test(
        code,
      ),
      'Foreign ID or loopback endpoint in ' + name,
    );
  }
  const sizes = packageSizes(files, game.subpackages || []);
  return { files, sizes };
}
function serviceEndpoint(value, protocol, release) {
  const url = new URL(value);
  assert(
    url.protocol === protocol + ':' &&
      value.startsWith(protocol + '://') &&
      !/[\s\\?#]/.test(value) &&
      !url.username &&
      !url.password,
    'Expected a public ' + protocol + ' endpoint without credentials, query or fragment',
  );
  assert(!/^(?:localhost|127\.|\[::1\]|0\.0\.0\.0)/i.test(url.hostname), 'No loopback address');
  if (release) {
    assert(!/localhost|games-test|nyat\.app|\.local\b/i.test(url.href), 'Test endpoint in release');
    assert(
      url.hostname.includes('.') &&
        !/^(?:10\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.|169\.254\.)/.test(url.hostname),
      'Only public endpoints in release',
    );
  }
}
export function jobFor(item, config, release) {
  if (config !== undefined) {
    assert(config && typeof config === 'object' && !Array.isArray(config), 'Invalid game config');
    const fields = ['appId', 'apiUrl', 'version', 'adUnitId'];
    if (item.id === 'carding-car') fields.push('multiplayerServerUrl');
    assert(
      Object.keys(config).every((k) => fields.includes(k)),
      'Only public game configuration is allowed',
    );
    if (config.version !== undefined)
      assert(
        typeof config.version === 'string' && /^\d+\.\d+\.\d+$/.test(config.version),
        'Invalid version',
      );
  }
  const appId = release ? config?.appId : testAppId;
  assert(
    typeof appId === 'string' &&
      bilibiliPlatform.appId.test(appId) &&
      (!release ||
        (appId.toLowerCase() !== testAppId &&
          !/^biligame(?:test|demo|preview|example|placeholder|replace|your|todo|mock|0+$|x+$)/i.test(
            appId,
          ))),
    'Missing or invalid Bilibili app ID for ' + item.id,
  );
  const apiUrl = config?.apiUrl ?? '';
  assert(typeof apiUrl === 'string');
  if (apiUrl) {
    assert(
      !['game-moss-garden', 'wulong-city', 'bullet-garden'].includes(item.id),
      'Online mode not wired for ' + item.id,
    );
    serviceEndpoint(apiUrl, 'https', release);
  }
  const multiplayerServerUrl = config?.multiplayerServerUrl ?? '';
  assert(typeof multiplayerServerUrl === 'string');
  if (multiplayerServerUrl) {
    assert(apiUrl, 'Kart rooms require an identity API');
    assert(/^wss:\/\/[^\s/@\\#?]+\/kart$/.test(multiplayerServerUrl), 'Expected wss://host/kart');
    serviceEndpoint(multiplayerServerUrl, 'wss', release);
  }
  const adUnitId = config?.adUnitId ?? '';
  assert(typeof adUnitId === 'string', 'Invalid ad unit');
  if (adUnitId) {
    assert(release, 'Preview uses no live advertisements');
    assert(
      /^[\w-]{1,160}$/.test(adUnitId) &&
        !/^(adunit-|test|mock|your_|replace_|todo|biligame)/i.test(adUnitId),
      'Invalid Bilibili ad unit',
    );
  }
  return {
    game: item.id,
    appId,
    configured: release,
    version: config?.version,
    platform: 'bilibili',
    type: 'minigame',
    release,
    buildType: release ? 'production' : 'test',
    apiUrl,
    multiplayerServerUrl,
    backend: Boolean(apiUrl),
    ads: Boolean(adUnitId),
    adUnitId,
  };
}
export function batchJobs(items, config = {}, release = false) {
  assert(config && typeof config === 'object' && !Array.isArray(config), 'Expected map by game id');
  assert(
    Object.keys(config).every((id) => catalog.some((item) => item.id === id)),
    'Unknown game config',
  );
  const jobs = items.map((item) => jobFor(item, config[item.id], release));
  if (release) {
    const checked = Object.entries(config).filter(([, v]) => v?.appId);
    assert.equal(
      new Set(checked.map(([, v]) => String(v.appId).toLowerCase())).size,
      checked.length,
      'Repeated AppID',
    );
    const units = checked.map(([, v]) => v.adUnitId).filter(Boolean);
    assert.equal(new Set(units).size, units.length, 'Repeated ad unit');
  }
  return jobs;
}
export async function previewEngine(id, source) {
  assert(creatorGames.includes(id) && typeof source === 'string', 'Invalid engine entry');
  const absolute = path.resolve(repo, source);
  const relative = path.relative(repo, absolute).replaceAll('\\', '/');
  const inside =
    relative === '.scratch/creator-club/' + id + '/wechatgame/build/wechatgame' ||
    (relative.startsWith(
      id === 'carrom-club' ? 'games/local/carrom-club/reports/' : '.scratch/bilibili-creator/',
    ) &&
      new RegExp('/creator-bili-' + id + '-[a-zA-Z0-9]+/build/engine$').test(relative)) ||
    (id === 'vibeJam-myself-nullrange' &&
      /^\.scratch\/bilibili-creator\/nullrange-[a-f0-9]+-bili\/games\/local\/vibeJam-myself-nullrange\/build\/engine$/.test(
        relative,
      ));
  assert(inside, 'Engine must be from the game’s isolated Creator stage');
  assert.equal(
    path.relative(await realpath(repo), await realpath(absolute)).replaceAll('\\', '/'),
    relative,
    'Redirected engine path',
  );
  await access(path.join(absolute, 'game.js'));
  return absolute;
}
async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      batch: { type: 'string' },
      release: { type: 'boolean' },
      config: { type: 'string' },
      engines: { type: 'string' },
    },
  });
  assert(/^[a-zA-Z0-9_-]{3,64}$/.test(values.batch || ''), 'Specify --batch <name>');
  const base = path.join(repo, 'outputs', values.batch),
    release = !!values.release;
  assert(!release || !values.engines, 'Release must compile fresh sources');
  const config = values.config ? await json(values.config) : {};
  const engines = values.engines ? await json(values.engines) : {};
  const mode = release ? 'release' : 'preview';
  const picked = positionals.length
    ? positionals.map((id) => catalog.find((i) => i.id === id))
    : catalog;
  assert(
    picked.every(Boolean) && new Set(picked).size === picked.length,
    'Invalid or repeated game',
  );
  const jobs = batchJobs(picked, config, release);
  for (const { id } of picked)
    if (Object.hasOwn(engines, id)) engines[id] = await previewEngine(id, engines[id]);
  await mkdir(path.join(base, mode), { recursive: true });
  for (const [idx, item] of picked.entries()) {
    const { id, title, tap } = item;
    const target = path.join(base, mode, id),
      job = jobs[idx];
    try {
      assert(!(await stat(target).catch(() => null)), 'Output already exists. Use a fresh batch');
      const stage = await mkdtemp(path.join(base, 'stage-' + id + '-')),
        dir = path.join(stage, 'game');
      const game = await assemble(item, job, dir, path.join(base, 'adapters'), engines[id]);
      const { files, sizes } = await verify(dir, job.appId);
      const zip = zipSync(files, { level: 6 });
      const report = {
        id,
        title,
        tap,
        appId: job.appId,
        mode,
        version: game.version,
        orientation: game.deviceOrientation,
        apiUrl: job.apiUrl,
        ...(job.multiplayerServerUrl ? { multiplayerServerUrl: job.multiplayerServerUrl } : {}),
        ads: job.ads,
        sizes,
        sha256: sha(zip),
        files: Object.fromEntries(Object.entries(files).map(([file, data]) => [file, sha(data)])),
      };
      await writeFile(path.join(stage, id + '.zip'), zip);
      await save(path.join(stage, 'build.json'), report);
      await rename(stage, target);
      console.log('BILI_PACKAGE', id, sizes.main, sizes.total, report.sha256);
    } catch (error) {
      process.exitCode = 1;
      console.error('BILI_FAIL', id, error);
    }
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main();
