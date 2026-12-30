import { parseArgs } from 'node:util';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build } from 'vite';
import { nativeConfigSource } from '@coffeeeeffoc/platform-bilibili/build';
import { games, platforms } from './games.mjs';
import { nativeCompetitionConfiguration } from './competition-config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const repo = path.resolve(root, '../..');
const { values } = parseArgs({
  options: {
    platform: { type: 'string' },
    game: { type: 'string' },
    'app-id': { type: 'string' },
    'ad-unit-id': { type: 'string' },
    config: { type: 'string' },
    preview: { type: 'boolean' },
    'bilibili-runner': { type: 'boolean' },
    all: { type: 'boolean' },
  },
});
let config = {};
const runner = values['bilibili-runner'];
if (
  runner &&
  (values.platform !== 'bilibili' || !['moss-garden', 'wulong-city'].includes(values.game))
)
  throw new Error('--bilibili-runner requires a supported Bilibili Canvas game');
if (values.config) config = JSON.parse(await readFile(path.resolve(values.config), 'utf8'));
if (values.all && (values.platform || values.game || values['app-id'] || values['ad-unit-id']))
  throw new Error('--all uses per-game configuration, not single-target flags');
if (
  !values.all &&
  (!Object.hasOwn(platforms, values.platform) || !Object.hasOwn(games, values.game))
)
  throw new Error(
    `Choose --platform ${Object.keys(platforms).join('|')} --game ${Object.keys(games).join('|')}`,
  );
const targets = values.all
  ? Object.keys(games).flatMap((game) =>
      Object.keys(platforms).map((platform) => ({ game, platform })),
    )
  : [{ game: values.game, platform: values.platform }];
const checked = targets.map(({ game, platform }) => {
  const options = config[game]?.[platform] ?? {};
  const appId = values['app-id'] ?? options.appId ?? '';
  const adUnitId = values['ad-unit-id'] ?? options.adUnitId ?? '';
  if (typeof appId !== 'string' || (appId && !platforms[platform].appId.test(appId)))
    throw new Error(`Invalid ${platform}/${game} AppID`);
  if (!values.preview && !appId)
    throw new Error(`Release needs ${platform}/${game} AppID; use --preview only for local checks`);
  if (typeof adUnitId !== 'string' || (adUnitId && !/^[\w-]+$/.test(adUnitId)))
    throw new Error('Invalid advertising placement');
  if (adUnitId && platforms[platform].advertising === false)
    throw new Error(`${platform} rewarded advertising is not yet verified; omit the placement`);
  if (runner && adUnitId && values.preview)
    throw new Error('Bilibili runner requires a supported release for advertising');
  const competitionConfig = nativeCompetitionConfiguration({
    enabled: games[game].configureCompetition,
    platform,
    appId,
    preview: Boolean(values.preview),
    apiUrl:
      options.apiUrl ??
      process.env.VITE_PLACE_AND_CLEAR_API_URL ??
      process.env.PLACE_AND_CLEAR_API_URL ??
      process.env.VITE_THREE_CHOOSE_TWO_API_URL ??
      process.env.THREE_CHOOSE_TWO_API_URL,
  });
  return { game, platform, appId, adUnitId, competitionConfig };
});

for (const { game, platform, appId, adUnitId, competitionConfig } of checked) {
  const selected = games[game],
    adapter = platforms[platform];
  const gameRoot = path.join(repo, 'games/local', selected.root ?? `game-${game}`);
  const manifest = JSON.parse(
    await readFile(path.join(gameRoot, selected.manifest ?? 'src/manifest.json'), 'utf8'),
  );
  const version = manifest.version;
  const outDir = path.join(root, 'dist', runner ? 'bilibili-runner' : platform, game);
  const virtual = '\0standalone-game';
  const entry = path.join(root, 'src/index.ts').replaceAll('\\', '/');
  await build({
    configFile: false,
    root,
    publicDir: false,
    build: {
      outDir,
      emptyOutDir: true,
      minify: false,
      lib: { entry, formats: ['cjs'], fileName: () => 'game.js' },
    },
    plugins: [
      ...(selected.plugins ?? []).map((createPlugin) => createPlugin(gameRoot)),
      {
        name: 'single-reviewed-game',
        enforce: 'pre',
        resolveId(id) {
          if (id.replaceAll('\\', '/') === entry) return virtual;
        },
        load(id) {
          if (id !== virtual) return;
          // The batch launcher owns the one visible canvas and bl.launchSuccess().
          // A runner is staged separately and only mounted after the welcome screen.
          const start = runner
            ? `import { startNativeGame } from '@coffeeeeffoc/native-game-shell';`
            : `import { ${adapter.start} } from ${JSON.stringify(adapter.module)};`;
          const guarded = runner && adUnitId;
          const runtime = guarded
            ? `const biliAds = ${nativeConfigSource({ platform, adUnitId, adsEnabled: true })};`
            : '';
          const unit = guarded ? 'adUnitId: biliAds.adUnitId,' : '';
          const configured = guarded ? 'biliAds.adsEnabled' : Boolean(adUnitId);
          const mount = runner
            ? `startNativeGame(bl, async () => reviewed, { ${unit} platformId: 'bilibili', canvas: globalThis.__biliGameCanvas, sessionId: 'bilibili-' + Date.now() + '-' + Math.random().toString(36).slice(2) })`
            : `${adapter.start}(typeof ${adapter.sdk} === 'undefined' ? undefined : ${adapter.sdk}, reviewed${adapter.entryArguments({ title: selected.title, adUnitId }) ? ', ' + adapter.entryArguments({ title: selected.title, adUnitId }) : ''})`;
          return `${start}
          import { ${selected.definition} as original, ${selected.content} as content } from ${JSON.stringify(selected.module ?? `@coffeeeeffoc/game-${game}/canvas`)};
          ${competitionConfig ? `globalThis.__COMPETITION_CONFIG__ = ${JSON.stringify(competitionConfig)};` : ''}
          ${runtime}
          const definition = { ...original, manifest: { ...original.manifest, entry: 'game.js', loadModes: ['native-package'] } };
          ${guarded && !manifest.capabilities.includes('advertising') ? "if (biliAds.adsEnabled) definition.manifest.capabilities = [...definition.manifest.capabilities, 'advertising'];" : ''}
          const reviewedContent = ${selected.configureAdvertising || guarded ? `{...content,payload:{...content.payload,advertisingConfigured:${configured}}}` : 'content'};
          const reviewed = { definition, content: reviewedContent, storageGameId: ${JSON.stringify(selected.storageGameId)} };
          export const ready = ${mount};
          ready.catch(error => { console.error('小游戏启动失败', error); });`;
        },
        async generateBundle() {
          for (const [fileName, config] of Object.entries(
            adapter.files({ game, appId, version }),
          )) {
            const gameConfig =
              fileName === 'game.json' && selected.orientation
                ? { ...config, deviceOrientation: selected.orientation }
                : config;
            this.emitFile({ type: 'asset', fileName, source: JSON.stringify(gameConfig, null, 2) });
          }
          for (const asset of selected.assets) {
            const directory = path.join(gameRoot, asset.source);
            for (const relative of await readdir(directory, { recursive: true })) {
              if (!/\.(wav|aac|mp3|png|webp|jpg)$/i.test(relative)) continue;
              this.emitFile({
                type: 'asset',
                fileName: `${asset.target}/${relative.replaceAll('\\', '/')}`,
                source: await readFile(path.join(directory, relative)),
              });
            }
          }
        },
      },
    ],
  });
  await mkdir(outDir, { recursive: true });
  await writeFile(
    path.join(outDir, 'release.json'),
    JSON.stringify(
      {
        platform,
        gameId: game,
        title: selected.title,
        appId,
        version,
        mode: values.preview ? 'preview' : 'release',
        advertisingConfigured: !!adUnitId,
        ...(selected.configureCompetition ? { competitionConfigured: !!competitionConfig } : {}),
      },
      null,
      2,
    ) + '\n',
  );
  console.log(
    `${platform}/${game}: ${values.preview ? 'PREVIEW (not a release)' : 'release'} -> ${outDir}`,
  );
}
