import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtemp,
  mkdir,
  writeFile,
  readFile,
  readdir,
  rm,
  symlink,
  unlink,
  rename,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { main, parseGameBuildConfig, gameBuildPlan, replaceLatest } from './build-games.mjs';
import {
  buildH5Packages,
  compilerEnvironment,
  writeH5Zip,
  recoverRetainedPackages,
} from './h5-taptap-build.mjs';
import { inventory, zipInventory, digest } from '../apps/shell-minigame/scripts/taptap-package.mjs';

const configuration = {
  version: 1,
  games: ['cops-robbers'],
  ads: [false, true],
  backend: [false, true],
  apiUrl: 'https://api.nenggongzhiren.cn/small-games/v1',
};
const h5Configuration = {
  version: 2,
  games: ['cops-robbers', 'cops-robbers-realtime'],
  ads: [false],
  backend: [false],
  targets: [{ platform: 'taptap', type: 'h5' }],
};

test('Night WeChat selects matching API and resource environments before reserving a version', () => {
  const game = 'night-overwatch';
  const pair = {
    test: 'https://test.nyat.app:29549/night/{version}/',
    production: 'https://cdn.example.com/night/{version}/',
  };
  const plan = (urls, type, options = {}) =>
    gameBuildPlan(
      parseGameBuildConfig({
        version: 2,
        games: [game],
        buildType: 'production',
        ads: [false],
        backend: [true],
        apiUrls: {
          test: 'https://test.nyat.app:29549/api',
          production: 'https://api.example.com/v1',
        },
        targets: [
          {
            platform: 'wechat',
            type: 'minigame',
            buildType: 'test',
            appIds: { [game]: 'wx0123456789abcdef' },
            resourceUrls: { [game]: urls },
            ...options,
          },
        ],
      }),
      type,
    )[0];
  for (const type of [undefined, 'development', 'test', 'production']) {
    const job = plan(pair, type);
    const production = type === 'production';
    assert.equal(job.release, production);
    assert.equal(job.resourceUrl, production ? pair.production : pair.test);
    assert.equal(
      job.apiUrl,
      production ? 'https://api.example.com/v1' : 'https://test.nyat.app:29549/api',
    );
  }
  assert.equal(plan(pair.production, 'production').resourceUrl, pair.production);
  for (const invalid of [
    { test: pair.test },
    { ...pair, production: pair.test },
    { ...pair, dev: 'x' },
  ])
    assert.throws(() => plan(invalid, 'production'), /BUILD_RESOURCE_URLS/);
  assert.throws(() => plan(pair, 'production', { release: false }), /BUILD_RELEASE/);
  assert.throws(() => plan(pair.test, 'production'), /test tunnel/);
});

test('Orchard defaults to H5 and WeChat releases, with native TapTap opt-in', () => {
  const config = (env = {}) => {
    const setup = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import config from './game-build.local.mjs'; console.log(JSON.stringify(config))",
      ],
      {
        cwd: fileURLToPath(new URL('../', import.meta.url)),
        env: {
          SMALL_GAMES_BUILD_PROFILE: 'my-orchard',
          MY_ORCHARD_WECHAT_APP_ID: 'wx0123456789abcdef',
          ...env,
        },
        windowsHide: true,
        encoding: 'utf8',
      },
    );
    assert.equal(setup.status, 0, setup.stderr);
    return parseGameBuildConfig(JSON.parse(setup.stdout));
  };
  const releases = gameBuildPlan(config(), 'production');
  assert.deepEqual(
    releases.map((job) => [job.platform, job.type]),
    [
      ['taptap', 'h5'],
      ['wechat', 'minigame'],
    ],
  );
  assert(releases.every((job) => job.backend && !job.devMode && !job.effectiveAdsEnabled));
  const native = config({ MY_ORCHARD_TAPTAP_NATIVE: '1' });
  assert(gameBuildPlan(native).some((job) => job.platform === 'taptap' && job.type === 'minigame'));
  assert.throws(() => gameBuildPlan(native, 'production'), /BUILD_APP_IDS.*MiniApp ID/);
});

test('Skybound bundles four channels and gates ads, tools, services and release identities per build', () => {
  // Load the env-based profile in isolation: no real IDs, credentials or developer presets.
  const config = (env = {}) => {
    const setup = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import config from './game-build.local.mjs'; console.log(JSON.stringify(config))",
      ],
      {
        cwd: fileURLToPath(new URL('../', import.meta.url)),
        env: {
          SMALL_GAMES_BUILD_PROFILE: 'skybound-odyssey',
          SKYBOUND_ODYSSEY_API_URL: 'https://test.example/v1',
          ...env,
        },
        windowsHide: true,
        encoding: 'utf8',
      },
    );
    assert.equal(setup.status, 0, setup.stderr);
    return parseGameBuildConfig(JSON.parse(setup.stdout));
  };
  const preview = gameBuildPlan(config());
  assert.deepEqual(
    preview.map((j) => [j.platform, j.type]),
    [
      ['wechat', 'minigame'],
      ['taptap', 'minigame'],
      ['bilibili', 'minigame'],
      ['taptap', 'h5'],
    ],
  );
  assert(
    preview.every(
      (j) =>
        j.buildType === 'test' &&
        !j.devMode &&
        !j.effectiveAdsEnabled &&
        j.backend &&
        j.apiUrl === 'https://test.example/v1',
    ),
  );
  const offline = gameBuildPlan(config({ SKYBOUND_ODYSSEY_OFFLINE: '1' }), 'development');
  assert(offline.every((j) => j.devMode && !j.backend && !j.apiUrl));
  assert.throws(() => gameBuildPlan(config(), 'production'), /BUILD_API_URL_REQUIRED/);
  const ids = {
    SKYBOUND_ODYSSEY_PRODUCTION_API_URL: 'https://example.test/live/v1',
    SKYBOUND_ODYSSEY_WECHAT_APP_ID: 'wx0123456789abcdef',
    SKYBOUND_ODYSSEY_TAPTAP_APP_ID: 'taptest123',
    SKYBOUND_ODYSSEY_BILIBILI_APP_ID: 'biligameABC123',
  };
  for (const id of Object.keys(ids).filter((k) => k.endsWith('_APP_ID'))) {
    assert.throws(
      () => gameBuildPlan(config({ ...ids, [id]: '' }), 'production'),
      /WeChat release requires|BUILD_APP_IDS/,
    );
  }
  const releases = gameBuildPlan(
    config({
      ...ids,
      SKYBOUND_ODYSSEY_WECHAT_AD_UNIT_ID: 'adunit-123abc',
      SKYBOUND_ODYSSEY_TAPTAP_H5_AD_UNIT_ID: 'test-tap-h5',
    }),
    'production',
  );
  assert(
    releases.every(
      (j) =>
        j.buildType === 'production' &&
        !j.devMode &&
        j.apiUrl === ids.SKYBOUND_ODYSSEY_PRODUCTION_API_URL,
    ),
  );
  assert(releases.filter((j) => j.type === 'minigame').every((j) => j.release));
  assert.deepEqual(
    releases.map((j) => j.effectiveAdsEnabled),
    [true, false, false, true],
  );
  assert.deepEqual(
    gameBuildPlan(
      config({
        ...ids,
        SKYBOUND_ODYSSEY_TAPTAP_AD_UNIT_ID: 'tap-test',
        SKYBOUND_ODYSSEY_BILIBILI_AD_UNIT_ID: 'bili-test',
      }),
    ).map((j) => j.effectiveAdsEnabled),
    [false, true, true, false],
  );
});

test('twelve reward games package isolated ads-on/off H5 variants; castle stays excluded', async () => {
  const games = [
    'homebound-station',
    'bullet-garden',
    'merge-front',
    'tower-brake',
    'tetracube',
    'place-and-clear',
    'tianxia-chalu',
    'ball-roguelite',
    'flick-arena',
    'chase-thief',
    'moss-garden',
    'cage-rescue',
  ];
  const folder = await mkdtemp(path.join(tmpdir(), 'twelve-h5-'));
  try {
    const adUnits = Object.fromEntries(games.map((game) => [game, `fixture-${game}`]));
    const config = parseGameBuildConfig({
      ...h5Configuration,
      games,
      targets: [{ platform: 'taptap', type: 'h5', ads: [false, true], adUnits }],
    });
    assert.equal(gameBuildPlan(config).length, 24);
    assert.throws(
      () => parseGameBuildConfig({ ...h5Configuration, games: ['castle-cannon'] }),
      /BUILD_GAMES/,
    );
    for (const game of games)
      await mkdir(
        path.join(folder, 'games/local', game === 'moss-garden' ? 'game-moss-garden' : game),
        { recursive: true },
      );
    const env = Object.fromEntries(
      games.map((game) => [
        `TAPTAP_${game.toUpperCase().replaceAll('-', '_')}_AD_UNIT_ID`,
        adUnits[game],
      ]),
    );
    const result = await buildH5Packages(
      {
        games,
        modes: [
          [false, false],
          [true, false],
        ],
        output: 'outputs/twelve',
        batch: 'twelve',
      },
      {
        workspace: folder,
        env,
        allowDirty: true,
        perGame: true,
        buildOnly: true,
        compile: async ({ game, buildOutput, env }) => {
          assert.equal(
            env[`TAPTAP_${game.toUpperCase().replaceAll('-', '_')}_AD_UNIT_ID`],
            adUnits[game],
          );
          assert.equal(env.BULLET_GARDEN_PLATFORM_CONFIG, undefined);
          await writeFile(
            path.join(buildOutput, 'index.html'),
            '<html><head><script type="module" src="./entry.js"></script></head><body></body></html>',
          );
          await writeFile(path.join(buildOutput, 'entry.js'), '// fixture compiler output\n');
        },
      },
    );
    assert.equal(result.variants.length, 24);
    for (const variant of result.variants) {
      const dist = path.join(result.output, variant.name, 'dist');
      const configText = await readFile(path.join(dist, 'platform-config.js'), 'utf8');
      if (['tower-brake', 'cage-rescue', 'flick-arena'].includes(variant.game)) {
        assert.match(
          await readFile(path.join(dist, 'offline-config.js'), 'utf8'),
          /enabled: false/,
        );
        assert.match(await readFile(path.join(dist, 'index.html'), 'utf8'), /offline-config\.js/);
      }
      const enabled = variant.name.includes('-ads-on-');
      assert.match(configText, new RegExp(`"adsEnabled":${enabled}`));
      if (enabled) assert(configText.includes(`"adUnitId":"${adUnits[variant.game]}"`));
      const html = await readFile(path.join(dist, 'index.html'), 'utf8');
      assert(html.indexOf('game-rewards.js') < html.indexOf('entry.js'));
      assert.equal((html.match(/src="\.\/game-rewards\.js"/g) || []).length, 1);
      assert(variant.files.some((file) => file.path === 'platform-ads.js'));
      assert(variant.files.some((file) => file.path === 'game-rewards.js'));
      assert.equal(variant.serviceEnabled, false);
      assert(
        zipInventory(await readFile(path.join(result.output, variant.zip)), {
          maxBytes: 256 * 1024 * 1024,
        }).some((file) => file.path === 'dist/index.html'),
      );
    }
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('commented JavaScript config takes precedence, supports explicit .js, and falls back only when absent', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'game-config-'));
  const module = path.join(folder, 'game-build.local.mjs');
  const source = '// 每款游戏独立选择\nexport default ' + JSON.stringify(h5Configuration) + ';\n';
  try {
    await writeFile(module, source);
    await writeFile(
      path.join(folder, 'game-build.local.json'),
      JSON.stringify({ ...configuration, games: ['xiangqi-five'] }),
    );
    const result = await main(['--dry-run'], { workspace: folder });
    assert.deepEqual(
      result.jobs.map((job) => job.game),
      h5Configuration.games,
    );
    await writeFile(path.join(folder, 'custom.js'), source);
    assert.equal(
      (await main(['--config', 'custom.js', '--dry-run'], { workspace: folder })).jobs.length,
      2,
    );
    await writeFile(path.join(folder, 'broken.mjs'), "import './absent.mjs'; export default {};\n");
    await assert.rejects(
      main(['--config', 'broken.mjs', '--dry-run'], { workspace: folder }),
      /BUILD_CONFIG_INVALID/,
    );
    await unlink(module);
    const legacy = await main(['--dry-run'], { workspace: folder });
    assert(legacy.jobs.every((job) => job.game === 'xiangqi-five'));
    await assert.rejects(
      main(['--config', 'missing.mjs', '--dry-run'], { workspace: folder }),
      /BUILD_CONFIG_MISSING/,
    );
    assert(!(await readdir(folder)).includes('outputs'));
    await writeFile(module, 'export default { syntax error };');
    const child = spawnSync(
      process.execPath,
      [
        fileURLToPath(new URL('./build-games.mjs', import.meta.url)),
        '--config',
        module,
        '--dry-run',
      ],
      { encoding: 'utf8' },
    );
    assert.equal(child.status, 1);
    assert.match(child.stderr, /BUILD_CONFIG_INVALID/);
    assert(!child.stderr.includes('syntax error'));
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('target backend overrides and legacy nullable adUnits preserve the requested effective jobs', () => {
  const config = parseGameBuildConfig({
    ...h5Configuration,
    backend: [true],
    targets: h5Configuration.targets.map((target) => ({ ...target, backend: [false] })),
  });
  assert(gameBuildPlan(config).every((job) => !job.backend));
  assert.deepEqual(parseGameBuildConfig({ ...configuration, adUnits: null }).adUnits, {});
  assert.throws(
    () => gameBuildPlan(parseGameBuildConfig({ ...h5Configuration, backend: [true] })),
    /BUILD_API_URL_REQUIRED/,
  );
  assert.throws(
    () =>
      gameBuildPlan(
        parseGameBuildConfig({
          ...h5Configuration,
          backend: [true],
          apiUrl: 'https://user:CANARY@example.test',
        }),
      ),
    /BUILD_API_URL_INVALID/,
  );
});

test('the complete batch rejects missing release IDs and unsupported or ambiguous targets', async () => {
  for (const target of [
    { platform: 'taptap', type: 'minigame' },
    { platform: 'wechat', type: 'minigame', appIds: { 'cops-robbers': 'not-wechat' } },
    { platform: 'baidu', type: 'minigame', release: false },
    { platform: 'wechat', type: 'h5' },
    { platform: 'taptap', type: 'h5', appIds: { 'cops-robbers': 'unused' } },
    { platform: 'taptap', type: 'minigame', release: false, appSecret: 'CANARY' },
    { platform: 'taptap', type: 'minigame', release: false, appIds: { unknown: 'id' } },
    { platform: 'taptap', type: 'minigame', release: false, ads: [true] },
    { platform: 'alipay', type: 'minigame', release: false, backend: [true] },
  ]) {
    let compiled = false;
    await assert.rejects(
      main(['--config', 'test.json'], {
        read: async () =>
          JSON.stringify({
            ...h5Configuration,
            targets: [{ platform: 'taptap', type: 'h5' }, target],
          }),
        build: async () => {
          compiled = true;
        },
      }),
    );
    assert.equal(compiled, false);
  }
  assert.throws(() =>
    parseGameBuildConfig({
      ...h5Configuration,
      targets: [...h5Configuration.targets, ...h5Configuration.targets],
    }),
  );
});

test('dry-run validates without building or creating output, with no inherited IDs or credentials', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'game-plan-'));
  try {
    const env = {};
    Object.defineProperty(env, 'TAPTAP_APP_ID', {
      enumerable: true,
      get() {
        throw Error('ENV_ID_READ');
      },
    });
    Object.defineProperty(env, 'ADMIN_GITHUB_CLIENT_SECRET', {
      enumerable: true,
      get() {
        throw Error('SECRET_READ');
      },
    });
    const result = await main(['--config', 'test.json', '--dry-run'], {
      workspace: folder,
      env,
      read: async () => JSON.stringify(h5Configuration),
      build: async () => {
        throw Error('MUST_NOT_BUILD');
      },
    });
    assert.equal(result.jobs.length, 2);
    assert.deepEqual(await readdir(folder), []);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('H5 targets isolate public IDs and retain the batch index', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'h5-dispatch-'));
  try {
    let calls = 0;
    const result = await main(['--config', 'test.json'], {
      workspace: folder,
      read: async () =>
        JSON.stringify({
          ...h5Configuration,
          targets: [{ platform: 'taptap', type: 'h5', adUnits: { 'cops-robbers': 'h5-ad' } }],
        }),
      env: {
        TAPTAP_COPS_ROBBERS_AD_UNIT_ID: 'old-ad',
        TAPTAP_TWO_SIDED_BOX_INTERSTITIAL_AD_UNIT_ID: 'ambient-second-slot',
      },
      build: async (values, options) => {
        calls++;
        assert.equal(options.env.TAPTAP_COPS_ROBBERS_AD_UNIT_ID, 'h5-ad');
        assert.equal(options.env.TAPTAP_COPS_ROBBERS_REALTIME_AD_UNIT_ID, '');
        assert.equal(options.env.TAPTAP_TWO_SIDED_BOX_INTERSTITIAL_AD_UNIT_ID, '');
        assert(values.batch);
        return { variants: [] };
      },
    });
    assert.equal(calls, 1);
    const summary = JSON.parse(await readFile(path.join(result.output, 'builds.json'), 'utf8'));
    assert.deepEqual(
      summary.targets.map(({ platform, type }) => [platform, type]),
      [['taptap', 'h5']],
    );
    assert.equal(summary.platformAcceptance, 'not-run');
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('Night login is an explicit public H5 target option, isolated from other games and ambient IDs', async () => {
  const tapIdentityAppIds = { 'night-overwatch': 'tapmcjgwi2thafs87k' };
  const raw = {
    ...h5Configuration,
    games: ['night-overwatch', 'carding-car'],
    apiUrl: 'https://api.example.test/v1',
    backend: [false, true],
    targets: [{ platform: 'taptap', type: 'h5', tapIdentityAppIds }],
  };
  const jobs = gameBuildPlan(parseGameBuildConfig(raw));
  assert.deepEqual(
    jobs
      .filter((job) => job.identityProvider)
      .map((job) => [job.game, job.backend, job.identityAppId]),
    [['night-overwatch', true, tapIdentityAppIds['night-overwatch']]],
  );
  for (const value of [
    null,
    [],
    { 'carding-car': 'tap-other' },
    { 'night-overwatch': '' },
    { 'night-overwatch': '987511' },
    { 'night-overwatch': { secret: 'must-not-accept' } },
  ])
    assert.throws(() =>
      parseGameBuildConfig({ ...raw, targets: [{ ...raw.targets[0], tapIdentityAppIds: value }] }),
    );
  const folder = await mkdtemp(path.join(tmpdir(), 'night-login-dispatch-'));
  try {
    for (const enabled of [true, false])
      await main(['--config', 'test.json'], {
        workspace: folder,
        read: async () =>
          JSON.stringify({
            ...raw,
            targets: [{ ...raw.targets[0], ...(enabled ? {} : { tapIdentityAppIds: undefined }) }],
          }),
        env: { TAPTAP_NIGHT_OVERWATCH_APP_ID: 'ambient-app', TAPTAP_APP_ID: 'ambient-app' },
        build: async (values, options) => {
          assert.deepEqual(values.tapIdentityAppIds, enabled ? tapIdentityAppIds : {});
          assert.equal(options.env.TAPTAP_NIGHT_OVERWATCH_APP_ID, undefined);
          assert.equal(options.env.TAPTAP_APP_ID, undefined);
          return { variants: [] };
        },
      });
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
test('configuration requires explicit targets and variants, without accepting credential-bearing URLs', () => {
  assert.deepEqual(parseGameBuildConfig(configuration).modes, [
    [false, false],
    [true, false],
    [false, true],
    [true, true],
  ]);
  for (const change of [
    { games: [] },
    { games: ['all'] },
    { games: ['cops-robbers', 'cops-robbers'] },
    { games: Array(1) },
    { ads: [] },
    { ads: Array(1) },
    { backend: ['false'] },
    { secret: 'CANARY' },
    { apiUrl: 'https://user:CANARY@example.invalid' },
    { backend: [false], apiUrl: 'https://user:CANARY@example.invalid' },
  ])
    assert.throws(() => parseGameBuildConfig({ ...configuration, ...change }));
  assert(
    parseGameBuildConfig({
      ...configuration,
      localBackend: true,
      apiUrl: 'http://127.0.0.1:43802/api/competition/v1',
    }),
  );
});
test('missing local config never builds all; build-only entry passes only its declared public scope', async () => {
  let calls = 0;
  await assert.rejects(
    main(['--config', 'test.json'], {
      read: async () => {
        throw Object.assign(Error(), { code: 'ENOENT' });
      },
      build: async () => calls++,
    }),
    /BUILD_CONFIG_MISSING/,
  );
  assert.equal(calls, 0);
  const env = {
    PATH: process.env.PATH,
    TAPTAP_TWO_SIDED_BOX_INTERSTITIAL_AD_UNIT_ID: 'ambient-second-slot',
  };
  Object.defineProperty(env, 'ADMIN_GITHUB_CLIENT_SECRET', {
    enumerable: true,
    get() {
      throw Error('SECRET_READ');
    },
  });
  await main(['--config', 'test.json'], {
    read: async () => JSON.stringify(configuration),
    env,
    build: async (values, options) => {
      calls++;
      assert.deepEqual(values.games, configuration.games);
      assert.equal(values.modes.length, 4);
      assert.equal(options.allowDirty, true);
      assert.equal(options.buildOnly, true);
      assert.equal(options.perGame, true);
      assert.equal(options.env.TAPTAP_TWO_SIDED_BOX_INTERSTITIAL_AD_UNIT_ID, '');
      assert(!Object.hasOwn(options.env, 'ADMIN_GITHUB_CLIENT_SECRET'));
      assert(values.output.startsWith('outputs/game-builds/'));
      return { variants: [] };
    },
  });
  assert.equal(calls, 1);
  assert(
    !Object.hasOwn(
      compilerEnvironment({ PATH: 'public', RUNTIME_DATABASE_URL: 'CANARY' }),
      'RUNTIME_DATABASE_URL',
    ),
  );
});
test('portable ZIP preserves exact binary inventory and refuses overwrite', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'h5-zip-'));
  try {
    const source = path.join(folder, 'source');
    await mkdir(source);
    await writeFile(path.join(source, 'index.html'), '<head></head>');
    await writeFile(path.join(source, 'binary.dat'), Buffer.from([0, 255, 12, 128]));
    const files = await inventory(source),
      zip = path.join(folder, 'game.zip');
    await writeH5Zip(source, files, zip);
    assert.deepEqual(
      zipInventory(await readFile(zip)),
      files
        .map((file) => ({ ...file, path: 'dist/' + file.path }))
        .sort((a, b) => a.path.localeCompare(b.path)),
    );
    await assert.rejects(writeH5Zip(source, files, zip), { code: 'EEXIST' });
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
async function workspaceFixture() {
  const folder = await mkdtemp(path.join(tmpdir(), 'game-local-build-')),
    game = path.join(folder, 'games/local/cops-robbers');
  await mkdir(path.join(game, 'dist/h5-packages/old-batch'), { recursive: true });
  await writeFile(path.join(game, 'dist/h5-packages/old-batch/keep.txt'), 'OLD_BATCH');
  return { folder, game };
}

test('local collections preflight all ZIPs, retain distinct batches and refresh fixed game and submodule paths', async () => {
  const { folder, game } = await workspaceFixture();
  const external = await mkdtemp(path.join(tmpdir(), 'local-collection-'));
  try {
    const build = (...args) =>
      main(['--config', 'config.json', '--package-local', 'manifest.json', ...args], {
        workspace: folder,
        read: async () => JSON.stringify({ ...h5Configuration, outputRoot: external }),
      });
    const zip = path.join(folder, 'test.zip');
    const source = path.join(folder, 'input');
    await mkdir(source);
    const manifest = path.join(folder, 'manifest.json');
    const prepare = async (content) => {
      await writeFile(path.join(source, 'index.html'), content);
      await writeH5Zip(source, await inventory(source), zip);
      const bytes = await readFile(zip);
      const entries = ['cops-robbers', 'xiangqi-five'].map((game) => ({
        game,
        channel: 'H5',
        archive: 'test.zip',
        sha256: digest(bytes),
      }));
      await writeFile(manifest, JSON.stringify({ entries }));
      return { entries, bytes };
    };
    const first = await prepare('original');
    const fixed = path.join(game, 'outputs/platform-packages/taptap-h5');
    assert.equal((await build('--dry-run')).jobs.length, 2);
    assert.deepEqual(await readdir(external), []);
    await assert.rejects(readdir(fixed), { code: 'ENOENT' });
    const original = await build();
    const archived = JSON.parse(await readFile(path.join(original.output, 'manifest.json')));
    assert.equal(archived.entries[1].archive, 'taptap-h5/xiangqi-five.zip');
    assert.deepEqual(original.latest, [
      'games/local/cops-robbers/outputs/platform-packages/taptap-h5',
      'games/submodules/xiangqi-five/outputs/platform-packages/taptap-h5',
    ]);
    await unlink(zip);
    const { entries, bytes } = await prepare('new');
    await writeFile(
      manifest,
      JSON.stringify({ entries: [entries[0], { ...entries[1], sha256: first.entries[1].sha256 }] }),
    );
    await assert.rejects(build(), /Local ZIP mismatch/);
    assert.deepEqual(await readFile(path.join(fixed, 'game.zip')), first.bytes);
    assert.equal((await readdir(path.join(external, 'game-builds'))).length, 1);
    await writeFile(manifest, JSON.stringify({ entries }));
    const current = await build();
    assert.notEqual(current.output, original.output);
    for (const [i, entry] of entries.entries()) {
      const file = path.join('taptap-h5', entry.game + '.zip');
      assert.deepEqual(await readFile(path.join(original.output, file)), first.bytes);
      assert.deepEqual(await readFile(path.join(current.output, file)), bytes);
      const dir = path.join(folder, current.latest[i]);
      assert.deepEqual(await readFile(path.join(dir, 'game.zip')), bytes);
      assert.equal(
        JSON.parse(await readFile(path.join(dir, 'build.json'))).batch,
        path.basename(current.output),
      );
    }
    await writeFile(path.join(fixed, 'build.json'), '{}');
    await assert.rejects(build(), /identity mismatch/);
    const second = path.join(folder, current.latest[1], 'build.json');
    assert.notEqual(JSON.parse(await readFile(second)).batch, path.basename(current.output));
  } finally {
    await rm(folder, { recursive: true, force: true });
    await rm(external, { recursive: true, force: true });
  }
});

test('a locked project directory supports file updates and rolls back a blocked file', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'locked-project-'));
  const destination = path.join(root, 'latest');
  try {
    const prepare = async (dir, version) => {
      await mkdir(path.join(dir, 'game'), { recursive: true });
      await writeFile(path.join(dir, 'game', 'game.js'), version);
      await writeFile(path.join(dir, 'game', 'unchanged'), 'same');
      await writeFile(path.join(dir, 'build.json'), version);
    };
    await prepare(destination, 'old');
    await writeFile(path.join(destination, 'old.js'), 'old');
    const original = await inventory(destination);
    let block = true;
    const move = async (from, to) => {
      assert.notEqual(path.basename(from), 'unchanged');
      if (from === destination || (block && from.endsWith(path.join('next', 'build.json'))))
        throw Object.assign(new Error('locked'), { code: 'EPERM' });
      await rename(from, to);
    };
    const run = () => replaceLatest(destination, (dir) => prepare(dir, 'new'), move);
    await assert.rejects(run(), /locked/);
    assert.deepEqual(await inventory(destination), original);
    block = false;
    await run();
    assert.equal(await readFile(path.join(destination, 'game/game.js'), 'utf8'), 'new');
    assert.equal(await readFile(path.join(destination, 'build.json'), 'utf8'), 'new');
    await assert.rejects(readFile(path.join(destination, 'old.js')), { code: 'ENOENT' });
    assert.deepEqual(await readdir(root), ['latest']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('a mixed batch uses per-target games and writes H5 and WeChat packages outside the worktree', async () => {
  const { folder, game } = await workspaceFixture();
  const external = await mkdtemp(path.join(tmpdir(), 'game-delivery-'));
  const wechatLatest = path.join(external, 'wechat-mini-game');
  try {
    const versions = path.join(folder, 'games/local/night-overwatch/publishing/versions.json');
    await mkdir(path.dirname(versions), { recursive: true });
    await writeFile(versions, JSON.stringify({ nextVersion: '1.2.3', backendVersion: '1.0.0' }));
    const raw = {
      ...h5Configuration,
      outputRoot: path.relative(folder, external),
      games: ['cops-robbers', 'night-overwatch'],
      buildType: 'production',
      apiUrls: { production: 'https://production.example/v1' },
      gameOverrides: { 'night-overwatch': { apiUrls: { test: 'https://test.example/v1' } } },
      targets: [
        { platform: 'taptap', type: 'h5', games: ['cops-robbers'] },
        {
          platform: 'wechat',
          type: 'minigame',
          games: ['night-overwatch'],
          buildType: 'test',
          backend: [false, true],
          appIds: { 'night-overwatch': 'wx0123456789abcdef' },
          resourceUrls: { 'night-overwatch': 'https://cdn.example.test/night/{version}/' },
          latestDirs: { 'night-overwatch': path.relative(folder, wechatLatest) },
        },
      ],
    };
    const args = ['--config', 'config.json'];
    const read = async () => JSON.stringify(raw);
    const plan = await main([...args, '--target', 'wechat-minigame', '--dry-run'], {
      workspace: folder,
      read,
    });
    assert.equal(plan.outputRoot, external);
    assert.deepEqual(
      plan.jobs.map(({ game, apiUrl, release }) => [game, apiUrl, release]),
      [
        ['night-overwatch', '', false],
        ['night-overwatch', 'https://test.example/v1', false],
      ],
    );
    assert.deepEqual(await readdir(external), []);
    assert.equal(JSON.parse(await readFile(versions)).nextVersion, '1.2.3');
    await mkdir(wechatLatest);
    await writeFile(path.join(wechatLatest, 'wechat-manifest.json'), '{}');
    await writeFile(path.join(wechatLatest, 'old-file.js'), 'old package');
    await writeFile(path.join(wechatLatest, 'project.private.config.json'), '{"setting":{}}');

    const options = {
      workspace: folder,
      read,
      env: {
        NIGHT_WECHAT_API_URL: 'ignored',
        NIGHT_WECHAT_AD_UNIT_ID: 'ignored',
        SERVER_SECRET: 'ignored',
      },
      build: (values, options) =>
        buildH5Packages(values, {
          ...options,
          compile: async ({ buildOutput }) => {
            await rm(buildOutput, { recursive: true, force: true });
            await mkdir(buildOutput);
            await writeFile(
              path.join(buildOutput, 'index.html'),
              '<html><head></head><body>fixture</body></html>',
            );
          },
        }),
      buildNative: async (platform, { mode, env, inheritEnv }) => {
        assert.equal(platform, 'wechat');
        assert.equal(mode, 'preview');
        assert.equal(inheritEnv, false);
        assert(!Object.hasOwn(env, 'SERVER_SECRET'));
        assert.equal(env.NIGHT_WECHAT_AD_UNIT_ID, '');
        assert.equal(
          env.NIGHT_WECHAT_RESOURCE_URL,
          `https://cdn.example.test/night/${env.NIGHT_BUILD_VERSION}/`,
        );
        assert.equal(
          env.NIGHT_WECHAT_API_URL,
          ['1.2.3', '1.2.5'].includes(env.NIGHT_BUILD_VERSION) ? '' : 'https://test.example/v1',
        );
        const directory = await mkdtemp(path.join(folder, 'wechat-fixture-'));
        const remoteDirectory = directory + '-remote';
        await mkdir(path.join(remoteDirectory, 'remote/resources'), { recursive: true });
        await writeFile(path.join(directory, 'game.js'), env.NIGHT_BUILD_VERSION);
        await writeFile(path.join(directory, 'wechat-manifest.json'), env.NIGHT_BUILD_VERSION);
        await writeFile(
          path.join(remoteDirectory, 'remote/resources/test'),
          env.NIGHT_BUILD_VERSION,
        );
        return { directory, remoteDirectory };
      },
    };
    const result = await main(args, options);
    const [h5, wechat] = result.targets;
    assert.equal(h5.variants[0].game, 'cops-robbers');
    assert((await readFile(path.join(result.output, h5.directory, h5.variants[0].zip))).length > 0);
    assert.deepEqual(await readdir(path.join(game, 'dist/h5-packages')), ['old-batch']);
    assert.equal(
      await readFile(path.join(game, 'dist/h5-packages/old-batch/keep.txt'), 'utf8'),
      'OLD_BATCH',
    );
    assert.deepEqual(
      wechat.variants.map(({ version }) => version),
      ['1.2.3', '1.2.4'],
    );
    for (const variant of wechat.variants) {
      const delivery = path.join(result.output, wechat.directory);
      assert.equal(
        await readFile(path.join(delivery, variant.directory, 'game.js'), 'utf8'),
        variant.version,
      );
      assert.equal(
        await readFile(
          path.join(delivery, variant.remoteDirectory, 'remote/resources/test'),
          'utf8',
        ),
        variant.version,
      );
    }
    assert.equal(JSON.parse(await readFile(versions)).nextVersion, '1.2.5');
    assert.equal(await readFile(path.join(wechatLatest, 'game.js'), 'utf8'), '1.2.4');
    assert.equal(await readFile(path.join(wechatLatest, 'wechat-manifest.json'), 'utf8'), '1.2.4');
    assert.equal(
      await readFile(path.join(wechatLatest, 'project.private.config.json'), 'utf8'),
      '{"setting":{}}',
    );
    await assert.rejects(readFile(path.join(wechatLatest, 'old-file.js')), { code: 'ENOENT' });
    assert.deepEqual(
      JSON.parse(await readFile(path.join(result.output, 'builds.json'))).targets,
      result.targets,
    );
    const fixedH5 = path.join(game, 'outputs/platform-packages/taptap-h5');
    assert.deepEqual(
      await readFile(path.join(fixedH5, 'game.zip')),
      await readFile(path.join(result.output, h5.directory, h5.variants[0].zip)),
    );
    assert.equal(JSON.parse(await readFile(path.join(fixedH5, 'build.json'))).zip, 'game.zip');

    const fixed = path.join(
      folder,
      'games/local/night-overwatch/outputs/platform-packages/wechat-minigame',
    );
    const project = path.join(fixed, 'game');
    assert.equal(await readFile(path.join(project, 'game.js'), 'utf8'), '1.2.4');
    assert.equal(
      await readFile(path.join(fixed, 'game-remote/remote/resources/test'), 'utf8'),
      '1.2.4',
    );
    const privateFile = path.join(project, 'project.private.config.json');
    await writeFile(privateFile, '{"setting":{"urlCheck":true}}');
    const old = path.join(project, 'stale.js');
    await writeFile(old, 'old package');
    await main([...args, '--target', 'wechat-minigame'], options);
    assert.equal(await readFile(path.join(project, 'game.js'), 'utf8'), '1.2.6');
    assert.equal(
      await readFile(path.join(fixed, 'game-remote/remote/resources/test'), 'utf8'),
      '1.2.6',
    );
    assert.equal(await readFile(privateFile, 'utf8'), '{"setting":{"urlCheck":true}}');
    await assert.rejects(readFile(old), { code: 'ENOENT' });
    assert.equal(
      await readFile(
        path.join(result.output, wechat.directory, wechat.variants[1].directory, 'game.js'),
        'utf8',
      ),
      '1.2.4',
    );
  } finally {
    await rm(folder, { recursive: true, force: true });
    await rm(external, { recursive: true, force: true });
  }
});

test('dirty/ungitted source builds selected variants, survives a compiler clearing dist and retains both locations', async () => {
  const { folder, game } = await workspaceFixture();
  try {
    let builds = 0;
    const compile = async ({ buildOutput, env }) => {
      builds++;
      assert.equal(env.COMPETITION_SERVICE_ENABLED, '0');
      await rm(buildOutput, { recursive: true, force: true });
      await mkdir(buildOutput);
      await writeFile(
        path.join(buildOutput, 'index.html'),
        '<html><head></head><body>fixture</body></html>',
      );
    };
    const result = await buildH5Packages(
      {
        games: ['cops-robbers'],
        modes: [
          [false, false],
          [true, false],
        ],
        output: 'outputs/game-builds/batch-one/taptap-h5',
        batch: 'batch-one',
      },
      { workspace: folder, allowDirty: true, perGame: true, buildOnly: true, compile },
    );
    assert.equal(builds, 2);
    assert.equal(result.variants.length, 2);
    assert.equal(result.sourceDirty, 'unknown');
    assert.equal(result.qualityChecks, 'not-run');
    for (const variant of result.variants) {
      const rootZip = await readFile(path.join(result.output, variant.zip)),
        gameZip = await readFile(path.join(folder, variant.gameOutput, variant.zip));
      assert.equal(digest(rootZip), digest(gameZip));
      assert.equal(variant.orientation, 'portrait');
      assert.equal(variant.orientationVerified, false);
      const rootManifest = JSON.parse(
        await readFile(path.join(result.output, variant.name + '.json')),
      );
      const gameManifest = JSON.parse(
        await readFile(path.join(folder, variant.gameOutput, variant.name + '.json')),
      );
      assert.deepEqual(rootManifest, gameManifest);
      assert.equal(rootManifest.orientation, 'portrait');
      assert.equal(variant.serviceEnabled, false);
      assert.equal(variant.apiUrl, '');
      assert(variant.files.every((file) => !file.path.startsWith('h5-packages/')));
    }
    await buildH5Packages(
      {
        games: ['cops-robbers'],
        modes: [[false, false]],
        output: 'outputs/game-builds/batch-two/taptap-h5',
        batch: 'batch-two',
      },
      { workspace: folder, allowDirty: true, perGame: true, buildOnly: true, compile },
    );
    assert.equal(
      await readFile(path.join(game, 'dist/h5-packages/old-batch/keep.txt'), 'utf8'),
      'OLD_BATCH',
    );
    assert((await readdir(path.join(game, 'dist/h5-packages'))).includes('batch-one'));
    assert((await readdir(path.join(game, 'dist/h5-packages'))).includes('batch-two'));
    await assert.rejects(
      buildH5Packages(
        {
          games: ['cops-robbers'],
          modes: [[false, false]],
          output: 'outputs/game-builds/batch-one/taptap-h5',
        },
        { workspace: folder, allowDirty: true, compile },
      ),
      { code: 'EEXIST' },
    );
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
test('compiler failure restores old batches and output links cannot redirect writes', async () => {
  const { folder, game } = await workspaceFixture(),
    outside = await mkdtemp(path.join(tmpdir(), 'game-outside-'));
  try {
    await assert.rejects(
      buildH5Packages(
        { games: ['cops-robbers'], modes: [[false, false]], output: 'outputs/game-builds/failed' },
        {
          workspace: folder,
          allowDirty: true,
          compile: async ({ buildOutput }) => {
            await rm(buildOutput, { recursive: true, force: true });
            throw Error('COMPILER_FAILED');
          },
        },
      ),
      /COMPILER_FAILED/,
    );
    assert.equal(
      await readFile(path.join(game, 'dist/h5-packages/old-batch/keep.txt'), 'utf8'),
      'OLD_BATCH',
    );
    await rm(path.join(folder, 'outputs'), { recursive: true, force: true });
    await symlink(outside, path.join(folder, 'outputs'), 'junction');
    await assert.rejects(
      buildH5Packages(
        { games: ['cops-robbers'], modes: [[false, false]], output: 'outputs/game-builds/escape' },
        {
          workspace: folder,
          allowDirty: true,
          compile: async () => {
            throw Error('MUST_NOT_BUILD');
          },
        },
      ),
      /cannot be a link/,
    );
    assert.deepEqual(await readdir(outside), []);
    await unlink(path.join(folder, 'outputs'));
  } finally {
    await rm(folder, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test('a terminated build recovers retained batches, while live or ambiguous ownership refuses writes', async () => {
  const { folder, game } = await workspaceFixture(),
    name = 'cops-robbers';
  try {
    const parent = path.join(folder, 'outputs', 'aborted'),
      holding = path.join(parent, '.retained-' + name),
      recovery = path.join(folder, 'outputs', '.h5-package-recovery'),
      record = path.join(recovery, name + '.json');
    await mkdir(parent, { recursive: true });
    await mkdir(recovery);
    const child = spawnSync(process.execPath, ['-e', 'process.exit(0)'], { stdio: 'ignore' });
    assert.equal(child.status, 0);
    const value = {
      version: 1,
      game: name,
      pid: child.pid,
      holding: path.relative(folder, holding),
    };
    await rename(path.join(game, 'dist/h5-packages'), holding);
    await writeFile(record, JSON.stringify(value));
    await recoverRetainedPackages(folder, game, name);
    assert.equal(
      await readFile(path.join(game, 'dist/h5-packages/old-batch/keep.txt'), 'utf8'),
      'OLD_BATCH',
    );
    await assert.rejects(readFile(record), { code: 'ENOENT' });
    await writeFile(record, JSON.stringify({ ...value, pid: process.pid }));
    await assert.rejects(recoverRetainedPackages(folder, game, name), /Another build/);
    await writeFile(record, JSON.stringify(value));
    await mkdir(holding);
    await assert.rejects(recoverRetainedPackages(folder, game, name), /ambiguous/);
    assert.equal(
      await readFile(path.join(game, 'dist/h5-packages/old-batch/keep.txt'), 'utf8'),
      'OLD_BATCH',
    );
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('Ashfall and Null Range isolate optional ads and can target the shared server', () => {
  const config = {
    version: 2,
    games: ['ashfall-front'],
    ads: [false, true],
    backend: [false],
    targets: [{ platform: 'taptap', type: 'h5', adUnits: { 'ashfall-front': '' } }],
  };
  const parsed = parseGameBuildConfig(config);
  assert.deepEqual(parsed.games, ['ashfall-front']);
  assert.deepEqual(
    gameBuildPlan(parsed).map((job) => job.effectiveAdsEnabled),
    [false, false],
  );
  for (const game of ['ashfall-front', 'vibeJam-myself-nullrange']) {
    const plan = gameBuildPlan(
      parseGameBuildConfig({
        ...config,
        games: [game],
        backend: [true],
        buildType: 'production',
        apiUrls: { production: 'https://api.example.com/v1', test: 'https://qa.example.com/v1' },
        targets: [{ platform: 'taptap', type: 'h5', adUnits: { [game]: '' } }],
      }),
    );
    assert.equal(plan.length, 2);
    assert(
      plan.every(
        (job) =>
          job.backend && job.apiUrl === 'https://api.example.com/v1' && !job.effectiveAdsEnabled,
      ),
    );
  }
});

test('Tower Brake packages a portrait guest project and requires a dedicated release AppID', () => {
  const plan = (release) =>
    gameBuildPlan(
      parseGameBuildConfig({
        version: 2,
        games: ['tower-brake'],
        ads: [false],
        backend: [false],
        targets: [{ platform: 'wechat', type: 'minigame', release, appIds: {} }],
      }),
    );
  assert.equal(plan(false)[0].delivery, 'minigame-directory');
  assert.equal(plan(false)[0].effectiveAdsEnabled, false);
  assert.throws(() => plan(true), /WeChat release requires/);
});

test('Carrom native resources stay in the project; explicit release requires a WeChat identity', () => {
  const plan = (release, appIds, adUnits = {}, ads = [false]) =>
    gameBuildPlan(
      parseGameBuildConfig({
        version: 2,
        games: ['carrom-club'],
        targets: [{ platform: 'wechat', type: 'minigame', release, appIds, adUnits }],
        ads,
        backend: [false],
      }),
    );
  const [preview] = plan(false, {});
  assert.equal(preview.delivery, 'minigame-directory');
  const gameGuestAppId = 'wx6ac3f5090a6b99c5';
  assert.equal(preview.appId, gameGuestAppId);
  assert.equal(preview.effectiveAdsEnabled, false);
  assert.ok(!('resourceUrl' in preview));
  assert.throws(() => plan(true, {}), /WeChat release requires/);
  for (const appId of ['touristappid', gameGuestAppId]) {
    assert.equal(plan(false, { 'carrom-club': appId })[0].appId, gameGuestAppId);
    assert.throws(() => plan(true, { 'carrom-club': appId }), /WeChat release requires/);
  }
  const appIds = { 'carrom-club': 'wx0123456789abcdef' };
  assert.equal(plan(false, appIds)[0].appId, appIds['carrom-club']);
  assert.throws(() => plan(true, appIds, { 'carrom-club': '12345' }, [true]), /adunit/);
  const [release] = plan(true, appIds, { 'carrom-club': 'adunit-123abc' }, [true]);
  assert.equal(release.effectiveAdsEnabled, true);
});

test('Carrom targets share configured endless scoring and development controls', () => {
  const rules = { missLimit: 4, tiers: [{ through: 3, points: 2 }], extraEvery: 4, extraPoints: 2 };
  const config = {
    version: 2,
    games: ['carrom-club'],
    backend: [false],
    ads: [false],
    buildType: 'development',
    gameOverrides: { 'carrom-club': { endlessRules: rules } },
    targets: [
      { platform: 'taptap', type: 'h5' },
      { platform: 'wechat', type: 'minigame', release: false },
    ],
  };
  for (const buildType of ['development', 'test', 'production']) {
    const jobs = gameBuildPlan(parseGameBuildConfig({ ...config, buildType }));
    assert.equal(jobs.length, 2);
    for (const job of jobs) {
      assert.deepEqual(job.endlessRules, rules);
      assert.equal(job.devMode, buildType === 'development');
    }
  }
  assert.throws(
    () =>
      parseGameBuildConfig({
        ...config,
        gameOverrides: {
          'carrom-club': {
            endlessRules: {
              ...rules,
              tiers: [
                { through: 3, points: 1 },
                { through: 3, points: 2 },
              ],
            },
          },
        },
      }),
    /无尽规则/,
  );
});

test('cage rescue separates each ad slot, guest package, development and release settings', () => {
  const profile = (env = {}) => {
    const setup = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import selected from './game-build.local.mjs'; console.log(JSON.stringify(selected))",
      ],
      {
        cwd: fileURLToPath(new URL('../', import.meta.url)),
        encoding: 'utf8',
        windowsHide: true,
        env: {
          SMALL_GAMES_BUILD_PROFILE: 'cage-rescue',
          CAGE_RESCUE_API_URL: 'https://preview.example/v1',
          ...env,
        },
      },
    );
    assert.equal(setup.status, 0, setup.stderr);
    return parseGameBuildConfig(JSON.parse(setup.stdout));
  };
  const clean = profile();
  const jobs = gameBuildPlan(clean);
  assert.deepEqual(
    jobs.map((j) => [j.game, j.platform, j.type, j.buildType, j.effectiveAdsEnabled, j.backend]),
    [
      ['cage-rescue', 'wechat', 'minigame', 'test', false, true],
      ['cage-rescue', 'taptap', 'h5', 'test', false, true],
    ],
  );
  assert.equal(jobs[0].configured, false);
  const wx = {
    CAGE_RESCUE_WECHAT_APP_ID: 'wx0123456789abcdef',
    CAGE_RESCUE_WECHAT_AD_UNIT_ID: 'adunit-abcdef1234',
  };
  const tap = { CAGE_RESCUE_TAPTAP_H5_AD_UNIT_ID: 'tap-rescue-fixture' };
  const enabled = (config, type) => gameBuildPlan(config, type).map((j) => j.effectiveAdsEnabled);
  assert.deepEqual(enabled(profile(wx)), [true, false]);
  assert.deepEqual(enabled(profile(tap)), [false, true]);
  assert.deepEqual(enabled(profile({ ...wx, ...tap }), 'development'), [false, false]);
  assert(
    gameBuildPlan(profile({ CAGE_RESCUE_OFFLINE: '1' })).every((j) => !j.backend && !j.apiUrl),
  );
  assert.throws(() => gameBuildPlan(clean, 'production'), /BUILD_API_URL_REQUIRED/);
  const live = { CAGE_RESCUE_PRODUCTION_API_URL: 'https://prod.example/v1' };
  assert.throws(() => gameBuildPlan(profile(live), 'production'), /WeChat release requires/);
  const release = gameBuildPlan(profile({ ...wx, ...tap, ...live }), 'production');
  assert(release[0].configured && release[0].release);
  assert(
    release.every(
      (j) =>
        j.buildType === 'production' &&
        j.effectiveAdsEnabled &&
        j.apiUrl === live.CAGE_RESCUE_PRODUCTION_API_URL,
    ),
  );
});

test('bund photo hunt separates each ad slot, guest package, development and release settings', () => {
  const profile = (env = {}) => {
    const setup = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import selected from './game-build.local.mjs'; console.log(JSON.stringify(selected))",
      ],
      {
        cwd: fileURLToPath(new URL('../', import.meta.url)),
        encoding: 'utf8',
        windowsHide: true,
        env: {
          SMALL_GAMES_BUILD_PROFILE: 'travel-bund',
          TRAVEL_BUND_API_URL: 'https://preview.example/v1',
          ...env,
        },
      },
    );
    assert.equal(setup.status, 0, setup.stderr);
    return parseGameBuildConfig(JSON.parse(setup.stdout));
  };
  const clean = profile();
  const jobs = gameBuildPlan(clean);
  assert.deepEqual(
    jobs.map((j) => [j.game, j.platform, j.type, j.buildType, j.effectiveAdsEnabled, j.backend]),
    [
      ['travel-bund', 'wechat', 'minigame', 'test', false, true],
      ['travel-bund', 'taptap', 'h5', 'test', false, true],
    ],
  );
  assert.equal(jobs[0].configured, false);
  const wx = {
    TRAVEL_BUND_WECHAT_APP_ID: 'wx0123456789abcdef',
    TRAVEL_BUND_WECHAT_AD_UNIT_ID: 'adunit-abcdef1234',
  };
  const tap = { TRAVEL_BUND_TAPTAP_H5_AD_UNIT_ID: 'tap-bund-fixture' };
  const enabled = (config, type) => gameBuildPlan(config, type).map((j) => j.effectiveAdsEnabled);
  assert.deepEqual(enabled(profile(wx)), [true, false]);
  assert.deepEqual(enabled(profile(tap)), [false, true]);
  assert.deepEqual(enabled(profile({ ...wx, ...tap }), 'development'), [false, false]);
  assert(
    gameBuildPlan(profile({ TRAVEL_BUND_OFFLINE: '1' })).every((j) => !j.backend && !j.apiUrl),
  );
  assert.throws(() => gameBuildPlan(clean, 'production'), /BUILD_API_URL_REQUIRED/);
  const live = { TRAVEL_BUND_PRODUCTION_API_URL: 'https://prod.example/v1' };
  assert.throws(() => gameBuildPlan(profile(live), 'production'), /WeChat release requires/);
  const release = gameBuildPlan(profile({ ...wx, ...tap, ...live }), 'production');
  assert(release[0].configured && release[0].release);
  assert(
    release.every(
      (j) =>
        j.buildType === 'production' &&
        j.effectiveAdsEnabled &&
        j.apiUrl === live.TRAVEL_BUND_PRODUCTION_API_URL,
    ),
  );
});
