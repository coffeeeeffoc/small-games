import { existsSync } from 'node:fs';
import { cp, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = fileURLToPath(new URL('../', import.meta.url));
const repo = path.resolve(root, '../../..');
const adEntry = path.join(repo, 'packages/native-game-shell/src/creator-ads.ts');

export function biliConfig(env) {
  const adUnitId = (env.TOWER_BRAKE_BILIBILI_AD_UNIT_ID || '').trim();
  if (adUnitId && (!/^[\w-]{1,160}$/.test(adUnitId) || /^(YOUR_|REPLACE_|TODO)/i.test(adUnitId)))
    throw Error('Invalid TOWER_BRAKE_BILIBILI_AD_UNIT_ID');
  return { platform: 'bilibili', adsEnabled: !!adUnitId, adUnitId };
}
export async function requireBiliBuilder() {
  const extension = path.join(root, 'extensions/biligame-builder');
  if (!existsSync(path.join(extension, 'package.json'))) {
    const shared = path.join(root, '../carding-car/extensions/biligame-builder');
    if (!existsSync(path.join(shared, 'package.json')))
      throw Error(
        'Run node games/local/carding-car/scripts/setup.mjs --bilibili to install the official extension.',
      );
    await cp(shared, extension, { recursive: true });
  }
  const meta = JSON.parse(await readFile(path.join(extension, 'package.json'), 'utf8'));
  if (meta.version !== '1.0.3') throw Error('This game requires biligame-builder 1.0.3.');
}

// Package the same Creator bridge as WeChat, explicitly selecting bl. No wx fallback.
export async function biliHost(ads, buildType) {
  const { build } = await import('vite');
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
      lib: { entry: adEntry, formats: ['iife'], name: 'TowerBiliAds' },
    },
  });
  const chunks = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output);
  if (chunks.length !== 1 || chunks[0].type !== 'chunk' || chunks[0].imports.length)
    throw Error('Invalid Bilibili Creator bridge');
  return (
    chunks[0].code +
    '\n' +
    'globalThis.__COMPETITION_CONFIG__=Object.freeze({enabled:false,platform:"bilibili",game:"tower-brake"});\n' +
    'globalThis.__SMALL_GAMES_BUILD__=Object.freeze(' +
    JSON.stringify({ type: buildType }) +
    ');\n' +
    'globalThis.SmallGamesPublishingConfig=Object.freeze(' +
    JSON.stringify(ads) +
    ');\n' +
    'TowerBiliAds.installCreatorAdBridge(globalThis.SmallGamesPublishingConfig);\n'
  );
}
export async function identifyBiliGame(dir, appId) {
  const entry = await readFile(path.join(dir, 'game.js'), 'utf8');
  const adapters = [...entry.matchAll(/require\(['"]\.\/(blapp-adapter[^'"]+)['"]\)/g)];
  const js = (await Promise.all(adapters.map((m) => readFile(path.join(dir, m[1]), 'utf8')))).join(
    '\n',
  );
  if (!adapters.length || !/\bwx\s*=\s*bl\b/.test(js))
    throw Error('Official Bilibili engine adapter is missing');
  const gameFile = path.join(dir, 'game.json');
  const game = JSON.parse(await readFile(gameFile, 'utf8'));
  game.appId = appId;
  await writeFile(gameFile, JSON.stringify(game, null, 2) + '\n');
}
