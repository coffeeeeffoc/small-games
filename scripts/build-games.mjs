import { bilibiliPlatform } from '../platforms/bilibili/build.mjs';
import { taptapPlatform } from '../platforms/taptap/build.mjs';
import { buildSortieWechat, sortieGames } from './sortie-wechat.mjs';
import { creatorGames, wechatCreatorGames } from '../platforms/creator-club/stage.mjs';
import { buildClub } from '../platforms/creator-club/build.mjs';
import { planTapClub, buildTapClubs } from './build-tap-club.mjs';
import { endlessRules } from '../games/local/carrom-club/src/content.mjs';
import { validateTapServices, tapServicesVariable } from './taptap-services-config.mjs';
import assert from 'node:assert/strict';
import {
  cp,
  readFile,
  mkdir,
  writeFile,
  realpath,
  lstat,
  readdir,
  mkdtemp,
  rename,
  rm,
} from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import {
  buildH5Packages,
  h5ExpandedBudgetBytes,
  gameSourceDirectory,
  root,
  compilerEnvironment,
  ordinaryDirectory,
  validateTapIdentityAppIds,
} from './h5-taptap-build.mjs';
import { h5AdGames, h5PackageGames, additionalH5Games } from './h5-ad-config.mjs';
import { competitionService } from './competition-service-config.mjs';
import { h5BasicServiceGames } from './h5-game-services.mjs';
import { packageModes } from './h5-taptap-matrix.mjs';
import { buildTypes } from './h5-build-type.mjs';
import {
  buildPlatform as buildCarrom,
  carromWechatConfiguration,
} from '../games/local/carrom-club/scripts/build-platform.mjs';
import { reserveNightVersion } from './night-build-version.mjs';
import { wechatConfiguration } from '../games/local/night-overwatch/scripts/wechat-build.mjs';
import { buildPlatform as buildWechat } from '../games/local/night-overwatch/platforms/build.mjs';
import {
  digest,
  inventory,
  localPath,
  relativeFile,
  zipInventory,
} from '../apps/shell-minigame/scripts/taptap-package.mjs';

export const localConfig = 'game-build.local.mjs';
const record = (value) => value && typeof value === 'object' && !Array.isArray(value);
const skybound = 'skybound-odyssey';
const supportedTargets = new Map([
  ['taptap-h5', { games: h5PackageGames }],
  [
    'taptap-minigame',
    { games: [...creatorGames, skybound], plan: planTapClub, build: buildTapClubs },
  ],
  ['bilibili-minigame', { games: [skybound] }],
  [
    'wechat-minigame',
    {
      games: [
        'night-overwatch',
        'carrom-club',
        'tower-brake',
        'cage-rescue',
        'letters-words2',
        'travel-bund',
        'tetracube',
        skybound,
        ...sortieGames,
        ...wechatCreatorGames,
      ],
      plan: planWechatJob,
      build: buildWechatJobs,
    },
  ],
]);
const targetKey = ({ platform, type }) => `${platform}-${type}`;
const supportedGames = [...new Set([...supportedTargets.values()].flatMap(({ games }) => games))];
function validGames(games, allowed) {
  return (
    Array.isArray(games) &&
    games.length &&
    new Set(games).size === games.length &&
    Array.from(games).every((game) => allowed.includes(game))
  );
}
function validateApiUrls(value = {}, local = false) {
  assert(record(value), 'BUILD_API_URLS');
  for (const [type, apiUrl] of Object.entries(value)) {
    assert(['test', 'production'].includes(type) && typeof apiUrl === 'string', 'BUILD_API_URLS');
    validateService({ apiUrl }, type === 'test' && local);
    if (type === 'production') {
      assert(
        !['localhost', '127.0.0.1', '[::1]'].includes(new URL(apiUrl).hostname),
        'BUILD_PRODUCTION_API',
      );
    }
  }
}
export function gameBuildSettings(config, game, target, cliBuildType) {
  const override = config.gameOverrides?.[game];
  const buildType = override?.buildType ?? cliBuildType ?? target?.buildType ?? config.buildType;
  if (!buildType) return {};
  const urls = { ...config.apiUrls, ...override?.apiUrls };
  if (buildType !== 'production' && urls.test && urls.production)
    assert(
      new URL(urls.test).href.replace(/\/+$/, '') !==
        new URL(urls.production).href.replace(/\/+$/, ''),
      'BUILD_TEST_PRODUCTION_API_CONFLICT',
    );
  return {
    buildType,
    ...(game === 'carrom-club' ? { endlessRules: endlessRules(override?.endlessRules) } : {}),
    devMode: buildType === 'development',
    apiUrl: urls[buildType === 'production' ? 'production' : 'test'] ?? config.apiUrl ?? '',
  };
}
function validateService(config, local = Boolean(config.localBackend)) {
  assert(config.apiUrl, 'BUILD_API_URL_REQUIRED: backend=true requires apiUrl');
  try {
    competitionService({
      env: { COMPETITION_SERVICE_ENABLED: '1', COMPETITION_PUBLIC_API_URL: config.apiUrl },
      local,
    });
  } catch {
    assert.fail(
      'BUILD_API_URL_INVALID: use public HTTPS without credentials, query or fragment; localBackend only allows H5 loopback HTTP',
    );
  }
}
function variants(ads, backend) {
  for (const axis of [ads, backend])
    assert(
      Array.isArray(axis) &&
        axis.length &&
        new Set(axis).size === axis.length &&
        Array.from(axis).every((v) => typeof v === 'boolean'),
      'BUILD_VARIANTS',
    );
  return backend.flatMap((service) =>
    ads.flatMap((advertising) =>
      packageModes({
        [service ? 'with-service' : 'without-service']: true,
        [advertising ? 'with-ads' : 'without-ads']: true,
      }),
    ),
  );
}
function identifiers(value = {}, games, label, legacy = false) {
  assert(record(value), `BUILD_${label}`);
  for (const [game, id] of Object.entries(value))
    assert(
      games.includes(game) &&
        typeof id === 'string' &&
        (!id ||
          (/^[\w-]+$/.test(id) &&
            id.length <= (label === 'AD_UNITS' ? 160 : 128) &&
            (legacy || !/^(YOUR_|REPLACE_|TODO)/i.test(id)))),
      `BUILD_${label}`,
    );
  return value;
}
export function parseGameBuildConfig(config) {
  assert(record(config) && [1, 2].includes(config.version), 'BUILD_CONFIG');
  const allowed = [
    'version',
    'games',
    'ads',
    'backend',
    'apiUrl',
    'localBackend',
    ...(config.version === 2 ? ['buildType', 'apiUrls', 'gameOverrides', 'outputRoot'] : []),
    config.version === 1 ? 'adUnits' : 'targets',
  ];
  assert(
    Object.keys(config).every((key) => allowed.includes(key)),
    'BUILD_CONFIG',
  );
  assert(
    validGames(config.games, config.version === 1 ? h5PackageGames : supportedGames),
    'BUILD_GAMES',
  );
  const modes = variants(config.ads, config.backend);
  assert(
    config.localBackend === undefined || typeof config.localBackend === 'boolean',
    'BUILD_CONFIG',
  );
  assert(config.apiUrl === undefined || typeof config.apiUrl === 'string', 'BUILD_CONFIG');
  assert(
    config.outputRoot === undefined ||
      (typeof config.outputRoot === 'string' &&
        config.outputRoot.trim() &&
        !config.outputRoot.includes('\0')),
    'BUILD_OUTPUT_ROOT',
  );
  if (config.buildType !== undefined) {
    assert(buildTypes.includes(config.buildType), 'BUILD_TYPE');
    assert(config.apiUrl === undefined, 'BUILD_API_URL_CONFLICT: use apiUrls with buildType');
    validateApiUrls(config.apiUrls, Boolean(config.localBackend));
    assert(
      config.gameOverrides === undefined || record(config.gameOverrides),
      'BUILD_GAME_OVERRIDES',
    );
    for (const [game, override] of Object.entries(config.gameOverrides ?? {})) {
      assert(supportedGames.includes(game) && record(override), 'BUILD_GAME_OVERRIDE');
      assert(
        Object.keys(override).every(
          (key) =>
            ['buildType', 'apiUrls'].includes(key) ||
            (key === 'endlessRules' && game === 'carrom-club'),
        ),
        'BUILD_GAME_OVERRIDE',
      );
      assert(
        override.buildType === undefined || buildTypes.includes(override.buildType),
        'BUILD_TYPE',
      );
      if (override.endlessRules !== undefined) endlessRules(override.endlessRules);
      validateApiUrls(override.apiUrls, Boolean(config.localBackend));
    }
  } else {
    assert(
      config.apiUrls === undefined && config.gameOverrides === undefined,
      'BUILD_TYPE_REQUIRED',
    );
  }
  if (config.apiUrl || (config.version === 1 && config.backend.includes(true)))
    validateService(config);
  if (config.version === 1) {
    const adUnits = identifiers(config.adUnits ?? {}, config.games, 'AD_UNITS', true);
    return {
      ...config,
      adUnits,
      modes,
      targets: [{ platform: 'taptap', type: 'h5', modes, adUnits }],
    };
  }
  assert(Array.isArray(config.targets) && config.targets.length, 'BUILD_TARGETS');
  const seen = new Set();
  const targets = Array.from(config.targets, (target) => {
    assert(
      record(target) && typeof target.platform === 'string' && typeof target.type === 'string',
      'BUILD_TARGET',
    );
    const { platform, type } = target;
    const key = targetKey(target);
    const allowedGames = supportedTargets.get(key)?.games;
    assert(allowedGames, 'BUILD_PLATFORM_TYPE');
    assert(!seen.has(key), 'BUILD_DUPLICATE_TARGET');
    seen.add(key);
    assert(
      Object.keys(target).every((field) =>
        [
          'platform',
          'type',
          'games',
          'buildType',
          'ads',
          'backend',
          'adUnits',
          ...(type === 'h5'
            ? ['tapServices', 'tapIdentityAppIds']
            : platform === 'taptap'
              ? ['release', 'appIds', 'pluginArchive', 'tapLogin']
              : ['release', 'appIds', 'resourceUrls', 'latestDirs']),
        ].includes(field),
      ),
      'BUILD_TARGET',
    );
    const games = target.games === undefined ? config.games : target.games;
    assert(
      validGames(
        games,
        allowedGames.filter((game) => config.games.includes(game)),
      ),
      `BUILD_TARGET_GAMES: ${key}`,
    );
    assert(target.buildType === undefined || buildTypes.includes(target.buildType), 'BUILD_TYPE');
    const common = {
      ...target,
      games,
      adUnits: identifiers(target.adUnits, allowedGames, 'AD_UNITS'),
      modes: variants(
        target.ads === 'configured' ? [false] : (target.ads ?? config.ads),
        target.backend ?? config.backend,
      ),
    };
    if (type === 'minigame') {
      assert(target.release === undefined || typeof target.release === 'boolean', 'BUILD_RELEASE');
      if (platform === 'bilibili') {
        assert(!target.latestDirs && !target.resourceUrls, 'BUILD_BUNDLED_RESOURCES');
      }
      if (platform === 'taptap') {
        if (games.some((id) => id !== skybound))
          assert(
            typeof target.pluginArchive === 'string' &&
              target.pluginArchive.trim() &&
              /\.zip$/i.test(target.pluginArchive) &&
              !target.pluginArchive.includes('\0'),
            'BUILD_TAPTAP_PLUGIN_ARCHIVE',
          );
        const tapLogin = target.tapLogin ?? {};
        assert(
          record(tapLogin) &&
            Object.entries(tapLogin).every(
              ([id, enabled]) => allowedGames.includes(id) && typeof enabled === 'boolean',
            ),
          'BUILD_TAPTAP_LOGIN',
        );
        assert(!tapLogin[skybound], 'BUILD_TAPTAP_LOGIN');
        return { ...common, appIds: identifiers(target.appIds, allowedGames, 'APP_IDS'), tapLogin };
      }
      const resourceUrls = target.resourceUrls === undefined ? {} : target.resourceUrls;
      const latestDirs = target.latestDirs === undefined ? {} : target.latestDirs;
      assert(
        record(resourceUrls) &&
          Object.entries(resourceUrls).every(
            ([game, url]) =>
              allowedGames.includes(game) &&
              ((typeof url === 'string' && url.trim()) ||
                (game === 'night-overwatch' &&
                  record(url) &&
                  Object.keys(url).length === 2 &&
                  ['test', 'production'].every(
                    (key) =>
                      Object.hasOwn(url, key) && typeof url[key] === 'string' && url[key].trim(),
                  ) &&
                  url.test !== url.production)),
          ),
        'BUILD_RESOURCE_URLS',
      );
      assert(
        record(latestDirs) &&
          Object.entries(latestDirs).every(
            ([game, directory]) =>
              games.includes(game) &&
              typeof directory === 'string' &&
              directory.trim() &&
              !directory.includes('\0'),
          ),
        'BUILD_LATEST_DIRS',
      );
      return {
        ...common,
        appIds: identifiers(target.appIds, allowedGames, 'APP_IDS'),
        resourceUrls,
        latestDirs,
      };
    }
    const tapServices = Object.fromEntries(
      Object.entries(target.tapServices || {}).map(([game, value]) => {
        assert(h5AdGames.includes(game), 'Unknown TapTap services game');
        const service = validateTapServices(value);
        return [game, service];
      }),
    );
    return {
      ...common,
      tapServices,
      tapIdentityAppIds: validateTapIdentityAppIds(target.tapIdentityAppIds),
      release: false,
    };
  });
  return { ...config, modes, targets };
}

function planSkybound(job, target, settings, config) {
  const { platform, game, release, ads, backend } = job;
  const buildType = settings.buildType || (release ? 'production' : 'test');
  assert.equal(release, buildType === 'production', 'BUILD_RELEASE');
  assert(!target.resourceUrls?.[game], 'BUILD_BUNDLED_RESOURCES');
  const apiUrl = backend ? (settings.apiUrl ?? config.apiUrl) : '';
  if (backend) validateService({ apiUrl }, false);
  const adUnitId = ads ? target.adUnits[game] : '';
  if (ads) assert(adUnitId, 'BUILD_AD_UNIT_REQUIRED: ' + game + '/' + platform);
  let appId = target.appIds[game] || '',
    configured = !!appId;
  if (platform === 'wechat') {
    ({ appId, configured } = carromWechatConfiguration(
      { wechatAppId: appId, wechatApiUrl: apiUrl, wechatAdUnitId: adUnitId },
      release,
    ));
  } else {
    const rule = platform === 'bilibili' ? bilibiliPlatform : taptapPlatform;
    if (appId)
      assert(
        rule.appId.test(appId) && !/^wx[a-f0-9]{16}$|^touristappid$/i.test(appId),
        'BUILD_APP_IDS: ' + platform,
      );
    if (release) assert(appId, 'BUILD_APP_IDS: release requires ' + platform + ' AppID');
  }
  return {
    ...job,
    buildType,
    devMode: buildType === 'development',
    appId,
    configured,
    apiUrl,
    adUnitId,
    effectiveAdsEnabled: !!adUnitId,
    delivery: 'minigame-directory',
  };
}

function planWechatJob(job, target, settings, config) {
  const { game, ads, backend, release } = job;
  const bundled =
    game === 'travel-bund' ||
    game === 'cage-rescue' ||
    game === 'letters-words2' ||
    game === 'tetracube' ||
    sortieGames.includes(game) ||
    game === 'tower-brake' ||
    game === 'carrom-club' ||
    wechatCreatorGames.includes(game);
  const resources = target.resourceUrls[game];
  const resourceUrl = record(resources) ? resources[release ? 'production' : 'test'] : resources;
  if (bundled) assert(!resourceUrl, 'BUILD_BUNDLED_RESOURCES: ' + game);
  if (
    (wechatCreatorGames.includes(game) || record(resources)) &&
    settings.buildType &&
    release !== (settings.buildType === 'production')
  )
    assert.fail('BUILD_RELEASE: ' + game + ' uses production for a release');
  const apiUrl = backend ? (settings.apiUrl ?? config.apiUrl) : '';
  if (backend) assert(apiUrl, 'BUILD_API_URL_REQUIRED: backend=true requires apiUrl');
  if (ads) assert(target.adUnits[game], `BUILD_AD_UNIT_REQUIRED: ${game}/wechat/minigame`);
  let wechat;
  try {
    const options = {
      wechatAppId: target.appIds[game],
      wechatResourceUrl: resourceUrl?.replaceAll('{version}', '0.0.0'),
      wechatApiUrl: apiUrl,
      wechatAdUnitId: ads ? target.adUnits[game] : '',
    };
    wechat = bundled
      ? carromWechatConfiguration(options, release)
      : wechatConfiguration(options, {}, release);
  } catch (error) {
    assert.fail(`${game}/wechat/minigame: ${error.message}`);
  }
  return {
    ...job,
    ...(settings.buildType
      ? {
          buildType: settings.buildType,
          devMode: bundled && settings.devMode,
          ...(settings.endlessRules ? { endlessRules: settings.endlessRules } : {}),
        }
      : {}),
    appId: wechat.appId,
    ...(['cage-rescue', 'travel-bund', 'letters-words2'].includes(game)
      ? { configured: wechat.configured }
      : {}),
    apiUrl: wechat.apiUrl,
    adUnitId: wechat.adUnitId,
    ...(bundled
      ? { delivery: 'minigame-directory' }
      : {
          resourceUrl: resourceUrl ?? wechat.resourceUrl,
          delivery: 'main-and-remote-directories',
        }),
    effectiveAdsEnabled: Boolean(wechat.adUnitId),
  };
}

export function gameBuildPlan(config, cliBuildType) {
  return config.targets.flatMap((target) =>
    (target.games ?? config.games).flatMap((game) =>
      target.modes.map(([variantAds, backend]) => {
        const settings = gameBuildSettings(config, game, target, cliBuildType);
        const ads =
          ['cage-rescue', 'travel-bund', 'letters-words2'].includes(game) && settings.devMode
            ? false
            : target.ads === 'configured'
              ? Boolean(target.adUnits[game])
              : variantAds;
        const job = {
          game,
          platform: target.platform,
          type: target.type,
          release: target.release ?? settings.buildType === 'production',
          ads,
          backend,
        };
        if (game === skybound && job.type === 'minigame')
          return planSkybound(job, target, settings, config);
        const plan = supportedTargets.get(targetKey(target)).plan;
        if (plan) return plan(job, target, settings, config);
        if (config.version === 2 && ads && !additionalH5Games.includes(game))
          assert(
            target.adUnits[game],
            `BUILD_AD_UNIT_REQUIRED: ${game}/${target.platform}/${target.type}`,
          );
        if (backend)
          validateService(
            settings.buildType ? settings : config,
            settings.buildType !== 'production' && Boolean(config.localBackend),
          );
        assert(
          !backend || h5AdGames.includes(game) || h5BasicServiceGames.includes(game),
          `BUILD_SERVICE_UNSUPPORTED: ${game}/taptap/h5`,
        );
        return {
          ...job,
          ...(settings.buildType ? { ...settings, apiUrl: backend ? settings.apiUrl : '' } : {}),
          delivery: 'upload-zip',
          effectiveAdsEnabled: ads && Boolean(target.adUnits[game]),
          ...(backend && target.tapIdentityAppIds?.[game]
            ? {
                identityProvider: 'taptap',
                identityAppId: target.tapIdentityAppIds[game],
              }
            : {}),
        };
      }),
    ),
  );
}

// Developer tools may hold the project directory open on Windows. Keep the
// directory handle valid, journal changed files and publish build.json last.
async function updateOpenProject(destination, next, previous, move) {
  const hashes = async (dir) => new Map((await inventory(dir)).map((f) => [f.path, f.sha256]));
  const before = await hashes(destination);
  const after = await hashes(next);
  const changes = new Set([...after.keys(), ...before.keys()]);
  if (changes.delete('build.json')) changes.add('build.json');
  const undo = [];
  async function transfer(from, to, name) {
    const source = path.join(from, name);
    const target = path.join(to, name);
    await mkdir(path.dirname(target), { recursive: true });
    await move(source, target);
    undo.push([target, source]);
  }
  try {
    for (const name of changes) {
      if (before.get(name) === after.get(name)) continue;
      if (before.has(name)) await transfer(destination, previous, name);
      if (after.has(name)) await transfer(next, destination, name);
    }
  } catch (error) {
    const failures = [];
    for (const [from, to] of undo.reverse()) {
      try {
        await move(from, to);
      } catch (failure) {
        failures.push(failure);
      }
    }
    if (failures.length)
      throw new AggregateError([error, ...failures], 'Open project rollback incomplete');
    throw error;
  }
}

export async function replaceLatest(destination, prepare, move = rename) {
  const parent = path.dirname(destination);
  await mkdir(parent, { recursive: true });
  assert.equal(
    path.relative(await realpath(parent), parent),
    '',
    'Latest package parent cannot be a link',
  );
  const stage = await mkdtemp(path.join(parent, '.package-sync-'));
  const next = path.join(stage, 'next');
  const previous = path.join(stage, 'previous');
  let displaced = false;
  try {
    const existing = await lstat(destination).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
      return null;
    });
    if (existing) {
      assert(
        existing.isDirectory() && !existing.isSymbolicLink(),
        'Latest package must be a regular directory',
      );
    }
    await prepare(next, existing ? destination : null);
    if (existing) {
      try {
        await move(destination, previous);
      } catch (error) {
        if (!['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) throw error;
        try {
          await updateOpenProject(destination, next, previous, move);
        } catch (failure) {
          displaced = failure instanceof AggregateError;
          throw failure;
        }
        return;
      }
      displaced = true;
    }
    try {
      await move(next, destination);
      displaced = false;
    } catch (error) {
      if (displaced) {
        await move(previous, destination);
        displaced = false;
      }
      throw error;
    }
  } catch (error) {
    const backup = displaced ? ` Previous copy: ${previous}.` : '';
    assert.fail(`Latest package sync failed for ${destination}: ${error.message}.${backup}`);
  } finally {
    if (!displaced) await rm(stage, { recursive: true, force: true });
  }
}

const privateConfig = 'project.private.config.json';
const copyPackage = (source, destination) =>
  cp(source, destination, { recursive: true, force: false, errorOnExist: true });

async function preserveWechatSettings(previous, next) {
  if (!previous) return;
  assert((await lstat(previous)).isDirectory(), 'WeChat project must be a regular directory');
  const source = path.join(previous, privateConfig);
  const info = await lstat(source).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (info) {
    assert(info.isFile(), 'WeChat private config must be a regular file');
    await cp(source, path.join(next, privateConfig));
  }
}

async function syncWechatMain(source, destination) {
  await replaceLatest(destination, async (next, previous) => {
    if (previous) {
      const files = await readdir(previous);
      assert(
        files.every((file) => file === privateConfig) || files.includes('wechat-manifest.json'),
        'WeChat latest must be empty or contain a WeChat build',
      );
    }
    await copyPackage(source, next);
    await preserveWechatSettings(previous, next);
  });
}

const fixedDirectory = (game, key) =>
  path.posix.join(gameSourceDirectory(game), 'outputs/platform-packages', key);

async function syncGamePackages(workspace, source, key, variants, batch) {
  const latest = new Map(variants.map((variant) => [variant.game, variant]));
  const failures = [];
  for (const [game, variant] of latest) {
    try {
      await syncGamePackage(workspace, source, key, variant, batch);
    } catch (error) {
      failures.push(`${game} ${key}: ${error.message}`);
    }
  }
  return failures;
}

async function syncGamePackage(workspace, source, key, variant, batch) {
  const { game } = variant;
  const destination = path.join(workspace, fixedDirectory(game, key));
  await ordinaryDirectory(workspace, path.dirname(destination));
  await replaceLatest(destination, async (next, previous) => {
    let recorded;
    if (previous && (await readdir(previous)).length) {
      const manifest = path.join(previous, 'build.json');
      assert((await lstat(manifest)).isFile(), 'Latest package requires a regular build.json');
      recorded = JSON.parse(await readFile(manifest, 'utf8'));
      assert(recorded.game === game && recorded.target === key, 'Latest package identity mismatch');
    }
    await mkdir(next);
    // Repackaging an unchanged ZIP must not discard compiler metadata or
    // the original TapTap conversion receipt. Never reuse it across hashes.
    const reuse = variant.localCollection && recorded?.sha256 === variant.sha256;
    const info = { ...(reuse ? recorded : {}), ...variant, target: key, batch };
    if (variant.zip) {
      await copyPackage(path.join(source, variant.zip), path.join(next, 'game.zip'));
      info.zip = 'game.zip';
    } else {
      const project = path.join(next, 'game');
      await copyPackage(path.join(source, variant.directory), project);
      info.directory = 'game';
      if (variant.remoteDirectory) {
        await copyPackage(
          path.join(source, variant.remoteDirectory),
          path.join(next, 'game-remote'),
        );
        info.remoteDirectory = 'game-remote';
      }
      if (variant.package || variant.archive) {
        const archive = path.join(source, variant.package ?? variant.archive);
        await copyPackage(archive, path.join(next, 'game.zip'));
        if (variant.package) {
          await copyPackage(
            path.join(path.dirname(archive), 'conversion.json'),
            path.join(next, 'conversion.json'),
          );
          info.package = 'game.zip';
        } else if (reuse && recorded.package === 'game.zip') {
          const proof = path.join(previous, 'conversion.json');
          assert(
            (await lstat(proof)).isFile() &&
              JSON.parse(await readFile(proof, 'utf8')).sha256 === variant.sha256,
            'Invalid conversion receipt',
          );
          await copyPackage(proof, path.join(next, 'conversion.json'));
        } else info.archive = 'game.zip';
      }
      if (key === 'wechat-minigame' && previous)
        await preserveWechatSettings(path.join(previous, 'game'), project);
    }
    await writeFile(path.join(next, 'build.json'), JSON.stringify(info, null, 2) + '\n');
  });
  console.log(`GAME_BUILD_LATEST ${game} ${key} ${destination}`);
}

// Local test collections may combine ZIPs and Creator projects built outside
// this process. Validate the whole collection before replacing any latest copy.
async function localPackages(file) {
  const manifestFile = await realpath(file);
  const source = path.dirname(manifestFile);
  const { entries } = JSON.parse(await readFile(manifestFile, 'utf8'));
  assert(Array.isArray(entries) && entries.length, 'Local package entries required');
  const channels = new Map([
    ['H5', 'taptap-h5'],
    ['WeChat', 'wechat-minigame'],
    ['TapTap-native', 'taptap-minigame'],
  ]);
  const seen = new Set();
  const targets = new Map();
  const copies = [];
  const archived = [];
  const from = (name) => path.join(source, relativeFile(name));
  for (const {
    game,
    channel,
    archive,
    project,
    sha256,
    network,
    version,
    api,
    play,
    remoteDirectory,
  } of entries) {
    const key = channels.get(channel);
    assert(key && supportedGames.includes(game), 'Unknown local game or channel');
    assert(!seen.has(key + '/' + game), 'Duplicate local game and channel');
    seen.add(key + '/' + game);
    const [platform, type] = key.split('-');
    if (!targets.has(key)) targets.set(key, { platform, type, directory: key, variants: [] });
    const bytes = await readFile(await localPath(from(archive), 'file'));
    assert.equal(digest(bytes), sha256, `Local ZIP mismatch: ${game} ${channel}`);
    const h5 = type === 'h5';
    const files = zipInventory(bytes, h5 ? { maxBytes: h5ExpandedBudgetBytes } : {});
    const variant = {
      game,
      platform,
      type,
      localCollection: true,
      buildType: 'test',
      network,
      ...(version && { version }),
      ...(api && { apiUrl: api }),
      ...(play && { play }),
      sha256,
      bytes: bytes.length,
    };
    const add = (name, target, expected) =>
      copies.push({ name, target: path.join(key, target), expected });
    if (h5) {
      assert(
        files.every((f) => f.path.startsWith('dist/')) &&
          files.some((f) => f.path === 'dist/index.html'),
        'Invalid local H5 layout',
      );
      variant.zip = game + '.zip';
      variant.entry = 'dist/index.html';
    } else {
      assert(
        ['game.js', 'game.json', 'project.config.json'].every((name) =>
          files.some((f) => f.path === name),
        ),
        'Invalid local project layout',
      );
      assert(
        !files.some((f) => path.basename(f.path).toLowerCase() === privateConfig),
        'Private project settings in package',
      );
      assert.deepEqual(await inventory(from(project)), files, `Local project mismatch: ${game}`);
      variant.directory = game + '/game';
      variant.archive = game + '/game.zip';
      variant.backend = Boolean(api);
      add(from(project), variant.directory, files);
      if (key === 'wechat-minigame' && game === 'night-overwatch') {
        const manifest = JSON.parse(
          await readFile(path.join(from(project), 'wechat-manifest.json'), 'utf8'),
        );
        assert.match(version, /^\d+\.\d+\.\d+$/);
        assert.equal(version, manifest.version.version);
        const remote = from(
          remoteDirectory ?? path.posix.join(path.posix.dirname(project), version),
        );
        const resources = manifest.resources.toSorted((a, b) => a.path.localeCompare(b.path));
        assert.deepEqual(await inventory(remote), resources, 'Local WeChat resources mismatch');
        variant.remoteDirectory = game + '/game-remote';
        add(remote, variant.remoteDirectory, resources);
      }
    }
    add(from(archive), variant.zip ?? variant.archive, sha256);
    const relative = (name) => name && path.posix.join(key, name);
    archived.push({
      game,
      channel,
      network,
      version,
      api,
      play,
      sha256,
      archive: relative(variant.zip ?? variant.archive),
      project: relative(variant.directory),
      remoteDirectory: relative(variant.remoteDirectory),
    });
    targets.get(key).variants.push(variant);
  }
  return { copies, targets: [...targets.values()], archived };
}

async function writeLocalPackages({ copies, archived }, output) {
  for (const { name, target, expected } of copies) {
    const file = path.join(output, target);
    await mkdir(path.dirname(file), { recursive: true });
    await copyPackage(name, file);
    const actual = Array.isArray(expected) ? await inventory(file) : digest(await readFile(file));
    assert.deepEqual(actual, expected, 'Local package changed during build: ' + target);
  }
  await writeFile(
    path.join(output, 'manifest.json'),
    JSON.stringify({ entries: archived }, null, 2) + '\n',
    { flag: 'wx' },
  );
}

async function buildWechatJobs(jobs, output, { workspace, env, buildNative = buildWechat }) {
  const variants = [];
  for (const job of jobs) {
    if (
      job.game === 'travel-bund' ||
      job.game === 'cage-rescue' ||
      job.game === 'letters-words2' ||
      job.game === 'tetracube' ||
      sortieGames.includes(job.game) ||
      job.game === 'tower-brake' ||
      job.game === 'carrom-club' ||
      wechatCreatorGames.includes(job.game)
    ) {
      const options = {
        production: job.release,
        buildType: job.buildType,
        endlessRules: job.endlessRules,
        env: {
          ...compilerEnvironment(env),
          WECHAT_APP_ID: job.appId,
          CARROM_WECHAT_AD_UNIT_ID: job.adUnitId,
          WECHAT_AD_UNIT_ID: job.adUnitId,
          COMPETITION_SERVICE_ENABLED: job.backend ? '1' : '0',
          COMPETITION_PUBLIC_API_URL: job.apiUrl,
        },
      };
      const result = sortieGames.includes(job.game)
        ? await buildSortieWechat(job)
        : job.game === 'travel-bund'
          ? await (
              await import('../games/local/travel-bund/native/wechat-build.mjs')
            ).buildBund(job)
          : job.game === 'letters-words2'
            ? await (
                await import('../games/local/letters-words2/native/build.mjs')
              ).buildCiyu(job, env)
            : job.game === 'cage-rescue'
              ? await (await import('../games/local/cage-rescue/native/build.mjs')).buildRescue(job)
              : job.game === 'tetracube'
                ? await (
                    await import('../games/local/tetracube/scripts/build.mjs')
                  ).buildTetracube('wechatgame', options)
                : job.game === 'tower-brake'
                  ? await (
                      await import('../games/local/tower-brake/scripts/build.mjs')
                    ).buildTower('wechatgame', options)
                  : wechatCreatorGames.includes(job.game)
                    ? await buildClub(job.game, 'wechatgame', {
                        ...options,
                        buildType: job.buildType || (job.release ? 'production' : 'test'),
                      })
                    : await buildCarrom('wechatgame', options);
      const directory =
        job.game + (job.ads ? '-ads' : '-no-ads') + (job.backend ? '-online' : '-offline');
      await cp(result.directory, path.join(output, directory), {
        recursive: true,
        force: false,
        errorOnExist: true,
      });
      variants.push({ ...job, directory, version: result.version });
      continue;
    }
    const gameRoot = path.join(workspace, 'games/local', job.game);
    const version = await reserveNightVersion(gameRoot);
    const resourceUrl = job.resourceUrl
      .replaceAll('{version}', version.version)
      .replace(/\/*$/, '/');
    const directory = `${job.game}-${job.ads ? 'ads' : 'no-ads'}-${job.backend ? 'online' : 'offline'}`;
    const mode = job.release ? 'release' : 'preview';
    const result = await buildNative(job.platform, {
      mode,
      inheritEnv: false,
      env: {
        ...compilerEnvironment(env),
        ...(env.NIGHT_NATIVE_STAGE_DIR
          ? { NIGHT_NATIVE_STAGE_DIR: env.NIGHT_NATIVE_STAGE_DIR }
          : {}),
        WECHAT_APP_ID: job.appId,
        NIGHT_WECHAT_API_URL: job.apiUrl,
        NIGHT_WECHAT_AD_UNIT_ID: job.adUnitId,
        NIGHT_WECHAT_RESOURCE_URL: resourceUrl,
        NIGHT_BUILD_VERSION: version.version,
        NIGHT_BACKEND_VERSION: version.backendVersion,
      },
    });
    assert(
      result.directory && result.remoteDirectory,
      'WeChat build must return main and remote directories',
    );
    await cp(result.directory, path.join(output, directory), {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
    const remoteDirectory = directory + '-remote';
    await cp(result.remoteDirectory, path.join(output, remoteDirectory), {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
    variants.push({ ...job, ...version, mode, resourceUrl, directory, remoteDirectory });
  }
  return variants;
}

export async function main(
  args = process.argv.slice(2),
  {
    workspace = root,
    build = buildH5Packages,
    buildNative,
    read = readFile,
    env = process.env,
  } = {},
) {
  const { values } = parseArgs({
    args,
    options: {
      config: { type: 'string' },
      'package-local': { type: 'string' },
      target: { type: 'string' },
      'build-type': { type: 'string' },
      help: { type: 'boolean' },
      'dry-run': { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log(
      'pnpm build:games --package-local <manifest.json> [--dry-run]  校验并归档本地测试合集，同时更新各游戏固定目录。',
    );
    console.log(
      'pnpm build:games [--config path.mjs] [--target <平台-类型>] [--build-type development|test|production] [--dry-run]\n按 game-build.local.mjs 选择游戏平台包；单游戏 buildType 优先于命令行，命令行优先于目标与全局默认。\n兼容 --config path.js / path.json；默认 mjs 不存在时才读取旧 game-build.local.json。\n--dry-run 仅校验并列出构建计划。构建串行执行，不自动上传、提审或部署。\n说明：docs/operations/game-builds.md；模板：infra/builds/games.example.mjs。',
    );
    return;
  }
  let raw, source;
  let configFile = path.resolve(workspace, values.config ?? localConfig);
  try {
    try {
      source = await read(configFile, 'utf8');
    } catch (error) {
      if (values.config || error.code !== 'ENOENT') throw error;
      configFile = path.resolve(workspace, 'game-build.local.json');
      source = await read(configFile, 'utf8');
    }
  } catch (error) {
    if (error.code === 'ENOENT') throw Error('BUILD_CONFIG_MISSING');
    throw Error('BUILD_CONFIG_INVALID');
  }
  try {
    const extension = path.extname(configFile);
    assert(['.mjs', '.js', '.json'].includes(extension));
    raw =
      extension === '.json'
        ? JSON.parse(source)
        : (await import(pathToFileURL(configFile).href)).default;
  } catch {
    throw Error('BUILD_CONFIG_INVALID');
  }
  const config = parseGameBuildConfig(
    values['build-type'] === undefined ? raw : { ...raw, buildType: values['build-type'] },
  );
  if (values.target !== undefined) {
    config.targets = config.targets.filter((target) => targetKey(target) === values.target);
    assert(config.targets.length, 'BUILD_TARGET_NOT_CONFIGURED');
  }
  let local;
  if (values['package-local'] !== undefined) {
    assert(
      config.version === 2 && !values.target && !values['build-type'],
      'Local collections require v2 and select their own test targets',
    );
    local = await localPackages(path.resolve(workspace, values['package-local']));
  }
  const jobs = local
    ? local.targets.flatMap((t) => t.variants)
    : gameBuildPlan(config, values['build-type']);
  const configuredOutput = config.outputRoot && path.resolve(workspace, config.outputRoot);
  if (values['dry-run']) {
    const plan = {
      ...(configuredOutput ? { outputRoot: configuredOutput } : {}),
      jobs,
    };
    console.log(JSON.stringify(plan, null, 2));
    return plan;
  }
  const batch = `${new Date().toISOString().replace(/[-:.]/g, '')}-${randomBytes(3).toString('hex')}`;
  if (config.version === 2) {
    workspace = await realpath(workspace);
    let outputRoot = path.join(workspace, 'outputs');
    if (configuredOutput) {
      await mkdir(configuredOutput, { recursive: true });
      outputRoot = await realpath(configuredOutput);
    }
    const output = path.join(outputRoot, 'game-builds', batch);
    await ordinaryDirectory(configuredOutput ? outputRoot : workspace, path.dirname(output));
    await mkdir(output);
    const targets = local?.targets ?? [];
    if (local) await writeLocalPackages(local, output);
    const configuredTargets = local ? [] : config.targets;
    for (const target of configuredTargets) {
      const key = targetKey(target);
      const targetOutput = path.join(output, key);
      const selected = jobs.filter((job) => targetKey(job) === key);
      console.log(
        `GAME_BUILD_SCOPE ${target.games.join(',')} target=${key} packages=${selected.length} quality_checks=not-run deployment=none`,
      );
      let variants;
      const nativeBuilder = supportedTargets.get(key).build;
      if (target.type === 'minigame') {
        await mkdir(targetOutput);
        const other = selected.filter((job) => job.game !== skybound);
        variants = other.length
          ? await nativeBuilder(other, targetOutput, { workspace, env, buildNative, target })
          : [];
        for (const job of selected.filter((job) => job.game === skybound)) {
          const sky = await import('../games/local/skybound-odyssey/native/build.mjs');
          variants.push(await sky.buildNative(job, targetOutput));
        }
      } else {
        const buildEnv = {
          ...compilerEnvironment(env, target.games),
          COMPETITION_PUBLIC_API_URL: config.apiUrl ?? '',
        };
        for (const game of h5PackageGames) {
          buildEnv[`TAPTAP_${game.toUpperCase().replaceAll('-', '_')}_AD_UNIT_ID`] =
            target.adUnits[game] ?? '';
          // The unified entry point follows explicit target configuration only.
          // The optional second slot remains a direct H5 CLI setting.
          buildEnv[`TAPTAP_${game.toUpperCase().replaceAll('-', '_')}_INTERSTITIAL_AD_UNIT_ID`] =
            '';
        }
        for (const game of h5AdGames)
          buildEnv[tapServicesVariable(game)] = JSON.stringify(
            target.tapServices?.[game] || { enabled: false },
          );
        const result = await build(
          {
            games: target.games,
            modes: target.modes,
            ...(target.ads === 'configured'
              ? {
                  adsByGame: Object.fromEntries(
                    target.games.map((game) => [game, Boolean(target.adUnits[game])]),
                  ),
                }
              : {}),
            local: Boolean(config.localBackend),
            output: configuredOutput ? targetOutput : path.relative(workspace, targetOutput),
            batch,
            tapIdentityAppIds: target.tapIdentityAppIds,
            ...(config.buildType || target.buildType
              ? {
                  gameSettings: Object.fromEntries(
                    target.games.map((game) => [
                      game,
                      gameBuildSettings(config, game, target, values['build-type']),
                    ]),
                  ),
                }
              : {}),
          },
          {
            workspace,
            env: buildEnv,
            allowDirty: true,
            perGame: !configuredOutput,
            buildOnly: true,
            ...(configuredOutput ? { outputRoot } : {}),
          },
        );
        variants = result.variants;
      }
      targets.push({
        platform: target.platform,
        type: target.type,
        directory: key,
        variants,
      });
    }
    const summary = {
      version: 2,
      ...(local ? { localCollection: true } : {}),
      latest: targets.flatMap(({ directory, variants }) =>
        [...new Set(variants.map((v) => v.game))].map((game) => fixedDirectory(game, directory)),
      ),
      buildOnly: true,
      qualityChecks: 'not-run',
      platformAcceptance: 'not-run',
      targets,
    };
    await writeFile(path.join(output, 'builds.json'), JSON.stringify(summary, null, 2) + '\n', {
      flag: 'wx',
    });
    console.log(`GAME_BUILD_OUTPUT ${output}`);
    const failures = [];
    for (const { directory, variants } of targets)
      failures.push(
        ...(await syncGamePackages(
          workspace,
          path.join(output, directory),
          directory,
          variants,
          batch,
        )),
      );
    assert(!failures.length, failures.join('\n'));
    for (const target of configuredTargets) {
      const key = targetKey(target);
      for (const [game, directory] of Object.entries(target.latestDirs ?? {})) {
        const latest = targets
          .find(({ directory }) => directory === key)
          .variants.findLast((variant) => variant.game === game);
        const destination = path.resolve(workspace, directory);
        await syncWechatMain(path.join(output, key, latest.directory), destination);
        console.log(`GAME_BUILD_WECHAT_LATEST ${latest.version} ${destination}`);
      }
    }
    return { output, ...summary };
  }
  const buildEnv = {
    ...compilerEnvironment(env, config.games),
    COMPETITION_PUBLIC_API_URL: config.backend.includes(true) ? (config.apiUrl ?? '') : '',
  };
  for (const [game, id] of Object.entries(config.adUnits))
    buildEnv[`TAPTAP_${game.toUpperCase().replaceAll('-', '_')}_AD_UNIT_ID`] = id;
  for (const game of h5PackageGames)
    buildEnv[`TAPTAP_${game.toUpperCase().replaceAll('-', '_')}_INTERSTITIAL_AD_UNIT_ID`] = '';
  console.log(
    `GAME_BUILD_SCOPE ${config.games.join(',')} platform=taptap-h5 variants=${config.modes.length} quality_checks=not-run deployment=none`,
  );
  const result = await build(
    {
      games: config.games,
      modes: config.modes,
      local: Boolean(config.localBackend),
      output: `outputs/game-builds/${batch}`,
    },
    { workspace, env: buildEnv, allowDirty: true, perGame: true, buildOnly: true },
  );
  const failures = await syncGamePackages(
    await realpath(workspace),
    result.output,
    'taptap-h5',
    result.variants,
    batch,
  );
  assert(!failures.length, failures.join('\n'));
  return result;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  main().catch((error) => {
    console.error(
      `GAME_BUILD_STOPPED ${error.code === 'ERR_ASSERTION' ? error.message : ['BUILD_CONFIG_MISSING', 'BUILD_CONFIG_INVALID'].includes(error.message) ? error.message : 'COMPILATION_OR_PACKAGE_FAILED'}`,
    );
    process.exitCode = 1;
  });
