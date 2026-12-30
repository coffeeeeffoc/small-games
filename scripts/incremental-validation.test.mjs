import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { reviewedDeveloperModeScript } from './incremental-validation.fixture.mjs';
import {
  incrementalPlan,
  cacheToolPaths,
  developerModeFileScopes,
  nativeWorkspaceFileScopes,
  nativeToolConsumers,
  h5AdapterFileScopes,
} from './incremental-validation.mjs';
import { shellContractTargets } from './validation-plan.mjs';
import {
  publishingConsumers,
  publishingScopePaths,
  publishingHostConsumers,
  publishingHostScopePaths,
  reviewedSharedFileScopes,
} from './publication-scopes.mjs';
const packages = [
  { name: 'shared', dir: 'packages/ui' },
  { name: 'a', dir: 'games/local/a', dependencies: { shared: 'workspace:*' } },
  { name: 'b', dir: 'games/local/b' },
  { name: 'c', dir: 'games/local/c', dependencies: { shared: 'workspace:*' } },
  {
    name: 'shell',
    dir: 'apps/shell-web',
    coffeeeeffoc: { role: 'shell' },
    dependencies: { a: 'workspace:*', b: 'workspace:*', c: 'workspace:*' },
  },
];
const games = ['a', 'b', 'c'].map((id) => ({ id, source: `games/local/${id}` }));
const plan = (changedPaths, extra = {}) =>
  incrementalPlan({
    packages,
    games,
    changedPaths,
    readSource: () => 'export const rules = 1;',
    ...extra,
  });

test('cache maintenance paths run tooling checks without game consumers; siblings fail closed', () => {
  for (const file of cacheToolPaths) {
    const selected = plan([file]);
    assert.equal(selected.validation_tools, true);
    assert.equal(selected.browser, false);
    assert.deepEqual(selected.consumer_sources, []);
  }
  assert.throws(() => plan(['scripts/prune-unknown-cache.mjs']), /Incremental scope undefined/);
});

test('Bilibili packaging selects both native owners and checks the batch without launching an IDE', async () => {
  const { readFileSync } = await import('node:fs');
  const { runIncrementalToolChecks } = await import('./validate-tree.mjs');
  const owners = ['apps/shell-minigame', 'platforms/bilibili'];
  const native = owners.map((dir) => ({ dir, name: dir.split('/')[1] }));
  const readHead = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const changedPaths = ['scripts/build-bilibili.mjs', 'scripts/build-bilibili.test.mjs'];
  const input = { changedPaths, readHead, packages: native, games: [] };
  const fileScopes = reviewedSharedFileScopes(input);
  for (const file of changedPaths) {
    const result = plan([file], {
      packages: native,
      fileScopes: new Map([[file, fileScopes.get(file)]]),
    });
    assert.deepEqual(result.consumer_sources.toSorted(), owners);
    assert.equal(result.browser, false);
    const calls = [];
    runIncrementalToolChecks({
      plan: result,
      packages: native,
      root: '/snapshot',
      env: {},
      execute: (_, args) => calls.push(args),
    });
    assert.deepEqual(calls, [['--test', 'scripts/build-bilibili.test.mjs']]);
  }
  assert.equal(reviewedSharedFileScopes({ ...input, packages: native.slice(1) }).size, 0);
  assert.equal(
    reviewedSharedFileScopes({
      ...input,
      readHead: (file) => readHead(file).replace('bilibili/catalog.mjs', 'other/catalog.mjs'),
    }).size,
    0,
  );
  assert.throws(() => plan(['scripts/build-bilibili-extra.mjs']), /Incremental scope undefined/);
});

test('Tianxia engine changes retain the actual service dependency and complete rule suite', () => {
  const source = 'games/local/tianxia-chalu';
  const consumer = {
    name: 'tianxia-server',
    dir: 'services/tianxia-server',
    dependencies: { tianxia: 'workspace:*' },
  };
  const context = {
    packages: [
      { name: 'tianxia', dir: source },
      consumer,
      { name: 'unrelated-server', dir: 'services/other' },
    ],
    games: [{ id: 'tianxia-chalu', source }],
    readSource: () => 'export const rules = 1;',
  };
  for (const file of [source + '/src/core/index.mjs', 'services/tianxia-server/src/matches.mjs']) {
    const selected = incrementalPlan({ ...context, changedPaths: [file] });
    assert.deepEqual(selected.service_rule_sources, ['services/tianxia-server']);
  }
  assert.deepEqual(
    incrementalPlan({
      ...context,
      packages: [context.packages[0]],
      changedPaths: [source + '/src/core/index.mjs'],
    }).service_rule_sources,
    [],
  );
});

test('reuse artifact tests are in the validation execution path and keep navigation samples', () => {
  const games = ['letters-words2', 'xiangqi-five', 'wulong-city'].map((id) => ({
    id,
    source: `games/local/${id}`,
  }));
  const selected = plan(['scripts/reuse-cocos-artifacts.test.mjs'], { games });
  assert(selected.validation_tools);
  assert.deepEqual(selected.browser_ids, ['letters-words2', 'xiangqi-five']);
  assert.throws(
    () => plan(['scripts/reuse-cocos-artifacts-extra.mjs']),
    /Incremental scope undefined/,
  );
});

for (const file of ['scripts/browser-preparation.mjs', 'scripts/hook-diagnostics.mjs'])
  test(`${file} is validation tooling with only the existing navigation samples`, () => {
    const selected = incrementalPlan({
      packages,
      games: [
        ...games,
        { id: 'letters-words2', source: 'games/local/letters-words2' },
        { id: 'xiangqi-five', source: 'games/submodules/xiangqi-five' },
      ],
      changedPaths: [file],
      readSource: () => '',
    });
    assert.equal(selected.validation_tools, true);
    assert.deepEqual(selected.browser_ids, ['letters-words2', 'xiangqi-five']);
  });

test('publishing UI regressions select only reviewed consumer browsers; shared publishing selects every registered consumer', () => {
  const consumerGames = Object.entries(publishingConsumers).map(([id, source]) => ({ id, source }));
  const consumerPackages = consumerGames.map((game) => ({ name: game.id, dir: game.source }));
  const select = (changedPaths, extra = {}) => {
    const context = {
      packages: [...consumerPackages, ...packages],
      games: [...consumerGames, ...games],
      changedPaths,
      readSource: () => 'export const rules = 1;',
      ...extra,
    };
    return incrementalPlan({ ...context, fileScopes: reviewedSharedFileScopes(context) });
  };
  for (const file of publishingScopePaths) {
    const selected = select([file]);
    assert.deepEqual(selected.publishing_browser_ids, Object.keys(publishingConsumers).sort());
    assert.deepEqual(selected.browser_ids, selected.publishing_browser_ids);
    assert.deepEqual(selected.nine_native_targets, []);
  }
  for (const { id, source } of consumerGames) {
    for (const file of ['main.mjs', 'src/web.ts', 'style.css', 'tests/browser.mjs']) {
      const selected = select([`${source}/${file}`]);
      assert.deepEqual(selected.publishing_browser_ids, [id]);
      assert.deepEqual(selected.browser_ids, [id]);
      assert.deepEqual(selected.nine_native_targets, []);
    }
    for (const file of ['rules.mjs', 'game.meta.json', 'docs/validation.md'])
      assert.deepEqual(select([`${source}/${file}`]).publishing_browser_ids, []);
  }
  assert.deepEqual(select(['games/local/a/main.mjs']).publishing_browser_ids, []);
  assert.throws(
    () => select(['games/local/tower-brake/main.mjs'], { packages }),
    /scope undefined/,
  );
  assert.throws(
    () =>
      select(['games/local/a/main.mjs'], {
        games: [{ id: 'tower-brake', source: 'games/local/a' }],
      }),
    /Unreviewed publishing browser consumer/,
  );
});

test('publishing host dispatch runs its contract and only the five reviewed browser entries', async () => {
  const { runIncrementalToolChecks } = await import('./validate-tree.mjs');
  const consumerGames = Object.entries(publishingConsumers).map(([id, source]) => ({ id, source }));
  const consumerPackages = consumerGames.map((game) => ({ name: game.id, dir: game.source }));
  const select = (changedPaths) => {
    const context = {
      changedPaths,
      games: consumerGames,
      packages: consumerPackages,
      readHead: () =>
        `export const publishingInterstitialGames = ${JSON.stringify(Object.keys(publishingHostConsumers))};`,
      readSource: () => 'export const rules = 1;',
    };
    return incrementalPlan({ ...context, fileScopes: reviewedSharedFileScopes(context) });
  };
  const [runtime, ...units] = publishingHostScopePaths;
  assert.deepEqual(units, [
    'platforms/h5/tests/publishing-host.test.mjs',
    'platforms/h5/tests/two-sided-box-rewards.test.mjs',
  ]);
  for (const file of publishingHostScopePaths) {
    const selected = select([file]);
    const ids = file === runtime ? Object.keys(publishingHostConsumers).sort() : [];
    assert.equal(selected.full, false);
    assert.equal(selected.publishing_host_checks, true);
    assert.equal(selected.publishing_checks, false);
    assert.deepEqual(selected.publishing_browser_ids, ids);
    assert.deepEqual(selected.browser_ids, ids);
    const calls = [];
    runIncrementalToolChecks({
      plan: selected,
      packages: consumerPackages,
      root: '.',
      env: {},
      execute: (_command, args) => calls.push(args),
    });
    assert.deepEqual(calls[0], ['--test', ...units]);
    assert.deepEqual(
      calls.slice(1),
      ids.map((id) => [
        `${publishingHostConsumers[id]}/tests/${id === 'ember-bounce' ? 'browser.mjs' : 'publishing.browser.mjs'}`,
      ]),
    );
  }
  const combined = select([runtime, 'platforms/h5/publishing.js']);
  assert.equal(combined.publishing_host_checks, true);
  assert.equal(combined.publishing_checks, true);
  assert.deepEqual(combined.publishing_browser_ids, Object.keys(publishingConsumers).sort());
  for (const file of [
    'platforms/h5/publishing.js',
    'platforms/h5/interstitial.js',
    'platforms/h5/game-rewards.js',
    'platforms/h5/platform-ads.js',
  ]) {
    const selected = incrementalPlan({
      changedPaths: [file],
      games: consumerGames,
      packages: consumerPackages,
      fileScopes: new Map([[file, Object.values(publishingHostConsumers)]]),
      readSource: () => '',
    });
    assert.equal(selected.publishing_host_checks, true);
  }
  for (const file of [
    'games/local/two-sided-box/rewards.mjs',
    'games/local/two-sided-box/game.mjs',
    'games/local/two-sided-box/faces.mjs',
  ]) {
    const selected = select([file]);
    assert.equal(selected.publishing_host_checks, true);
    assert(selected.browser_ids.every((id) => id === 'two-sided-box'));
    const calls = [];
    runIncrementalToolChecks({
      plan: selected,
      packages: consumerPackages,
      root: '.',
      env: {},
      execute: (_command, args) => calls.push(args),
    });
    assert(calls.some((args) => JSON.stringify(args) === JSON.stringify(['--test', ...units])));
  }
});

test('large documentation changes check every file within Windows command limits and still reject formatting errors', async (t) => {
  const { mkdtemp, mkdir, writeFile, rm, symlink } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { validateTree } = await import('./validate-tree.mjs');
  const { run } = await import('./validate-push.mjs');
  const root = await mkdtemp(path.join(tmpdir(), 'incremental-format-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await symlink(
    fileURLToPath(new URL('../node_modules', import.meta.url)),
    path.join(root, 'node_modules'),
    'junction',
  );
  await writeFile(
    path.join(root, 'package.json'),
    JSON.stringify({ volta: { node: process.versions.node }, packageManager: 'pnpm@12.6.0' }),
  );
  const directory = 'docs/' + 'art-and-mobile-validation-'.repeat(4);
  await mkdir(path.join(root, directory), { recursive: true });
  const paths = Array.from({ length: 131 }, (_, i) => directory + '/' + i + '.md');
  for (const file of paths) await writeFile(path.join(root, file), '# Verified\n');
  let checked = [];
  const execute = (command, args, cwd, env) => {
    if (command === 'git') return paths.join('\0');
    if (args[0] === '--version') return '12.6.0';
    if (args[0] === 'exec') {
      assert(args.join(' ').length < 7500, 'Windows command line overflow');
      checked.push(...args.slice(4));
      return run(command, args, cwd, { ...env, PNPM_CONFIG_PM_ON_FAIL: 'ignore' }, true);
    }
  };
  await validateTree({ root, incremental: true, execute });
  assert.deepEqual(checked, paths);
  await writeFile(path.join(root, paths.at(-1)), '# Broken    \n\n\n');
  checked = [];
  await assert.rejects(validateTree({ root, incremental: true, execute }), /failed/);
  assert(checked.includes(paths.at(-1)), 'The final batch must also be checked');
});
test('Shell-only, game and transitive shared consumer changes select fast Shell contracts; docs do not', () => {
  for (const paths of [
    ['apps/shell-web/src/styles.css'],
    ['games/local/a/rules.mjs'],
    ['packages/ui/index.ts'],
  ])
    assert.deepEqual(
      shellContractTargets(packages, paths).map((pkg) => pkg.name),
      ['shell'],
    );
  assert.deepEqual(shellContractTargets(packages, ['docs/guide.md']), []);
});
test('pure rules retain related static consumers without launching any browser; own unknown code checks only its game', () => {
  assert.deepEqual(plan(['games/local/a/rules.mjs']).browser_ids, []);
  assert.deepEqual(plan(['games/local/a/app.js']).browser_ids, ['a']);
  assert.deepEqual(plan(['games/local/b/styles.css']).browser_ids, ['b']);
});
test('shared UI follows actual dependency closure, excluding unrelated games', () => {
  assert.deepEqual(plan(['packages/ui/index.ts']).browser_ids, ['a', 'c']);
});
test('structured single/multiple registrations check only registered games, including wiring outside Shell', () => {
  for (const ids of [['b'], ['a', 'c']]) {
    const fileScopes = new Map([
      ['apps/shell-web/src/standalone-games.json', ids.map((id) => `games/local/${id}`)],
      ['pnpm-lock.yaml', []],
    ]);
    assert.deepEqual(plan([...fileScopes.keys()], { fileScopes }).browser_ids, ids);
    assert.equal(plan([...fileScopes.keys()], { fileScopes }).full, false);
  }
});
test('generic logic in the same Shell directory still exercises reviewed navigation families', () => {
  const withSamples = [
    ...games,
    { id: 'letters-words2', source: 'games/local/letters-words2' },
    { id: 'xiangqi-five', source: 'games/submodules/xiangqi-five' },
  ];
  assert.deepEqual(
    plan(['apps/shell-web/src/StandaloneGame.tsx'], { games: withSamples }).browser_ids,
    ['letters-words2', 'xiangqi-five'],
  );
});
test('unknown shared paths block with a classification gap, never silently expand to all games', () => {
  assert.throws(() => plan(['platforms/new-shared.js']), /scope undefined.*no automatic full/);
});

test('Pages assembly changes run isolation, native archive and size checks without changing game scope', () => {
  for (const file of ['scripts/prepare-pages-deploy.py', 'scripts/test-pages-deploy.py']) {
    const selected = plan([file]);
    assert.equal(selected.pages_deploy, true);
    assert.equal(selected.full, false);
    assert.equal(selected.browser, false);
    assert.deepEqual(selected.consumer_sources, []);
  }
  assert.equal(plan(['games/local/a/rules.mjs']).pages_deploy, false);
  assert.throws(() => plan(['scripts/prepare-pages-other.py']), /scope undefined/);
});
test('only the exact workspace boundary checker and tests select static tooling without game consumers', () => {
  const sampleGames = [
    ...games,
    { id: 'letters-words2', source: 'games/local/letters-words2' },
    { id: 'xiangqi-five', source: 'games/submodules/xiangqi-five' },
  ];
  for (const file of [
    'scripts/check-workspace-dependencies.mjs',
    'scripts/check-workspace-dependencies.test.mjs',
  ]) {
    const selected = plan([file], { games: sampleGames });
    assert.equal(selected.validation_tools, true);
    assert.equal(selected.full, false);
    assert.equal(selected.browser, false);
    assert.deepEqual(selected.browser_ids, []);
    assert.deepEqual(selected.game_sources, []);
    assert.deepEqual(selected.consumer_sources, []);
    assert.deepEqual(selected.nine_native_targets, []);
  }
  for (const file of [
    'scripts/check-workspace-dependencies-extra.mjs',
    'scripts/check-workspace-dependencies.fixture.mjs',
    'scripts/check-workspace-dependencies.test-extra.mjs',
  ])
    assert.throws(() => plan([file]), /scope undefined/);
});
test('shard planning and measured timing changes select tool checks without any game browser', () => {
  const sampleGames = [
    ...games,
    { id: 'letters-words2', source: 'games/local/letters-words2' },
    { id: 'xiangqi-five', source: 'games/submodules/xiangqi-five' },
  ];
  for (const file of [
    'scripts/pages-regression-shards.mjs',
    'scripts/pages-regression-shards.test.mjs',
    'scripts/pages-regression-timings.json',
  ]) {
    const selected = plan([file], { games: sampleGames });
    assert.equal(selected.validation_tools, true);
    assert.equal(selected.full, false);
    assert.deepEqual(selected.browser_ids, []);
    assert.deepEqual(selected.game_sources, []);
  }
});

test('registration classifier changes validate tooling and reviewed navigation, unknown tools block', () => {
  const sampleGames = [
    ...games,
    { id: 'letters-words2', source: 'games/local/letters-words2' },
    { id: 'xiangqi-five', source: 'games/submodules/xiangqi-five' },
  ];
  const selected = plan(['scripts/pages-registration-scope.mjs'], { games: sampleGames });
  assert.equal(selected.validation_tools, true);
  assert.deepEqual(selected.browser_ids, ['letters-words2', 'xiangqi-five']);
  assert.deepEqual(selected.game_sources, []);
  assert.throws(() => plan(['scripts/unreviewed-classifier.mjs']), /scope undefined/);
});

test('real registration parser feeds narrow single/multiple-game browser selection', async () => {
  const { registrationFileScopes } = await import('./pages-registration-scope.mjs');
  const registry = 'apps/shell-web/src/standalone-games.json';
  const entries = games.map((game) => ({
    ...game,
    title: game.id,
    description: '',
    output: 'dist',
  }));
  for (const ids of [['b'], ['a', 'c']]) {
    const readBase = () => JSON.stringify(entries.filter((game) => !ids.includes(game.id)));
    const readHead = () => JSON.stringify(entries);
    const fileScopes = registrationFileScopes({
      changedPaths: [registry],
      readBase,
      readHead,
      gameSources: games.map((game) => game.source),
    });
    assert.deepEqual(plan([registry], { fileScopes }).browser_ids, ids);
  }
});

test('per-game literal adapters are narrow, executable changes in the same file remain shared', async () => {
  const { entryAdapterFileScopes } = await import('./incremental-validation.mjs');
  const file = 'apps/shell-web/scripts/standalone-game-entry.mjs';
  const source = (marker, body = 'return id;') =>
    `export const markers = { a: '${marker}', b: '#home' };\nexport const homeControls = { a: '#start' };\nexport const legacyEntryIds = ['b'];\nexport function entry(id) { ${body} }`;
  const context = { games, changedPaths: [file], readBase: () => source('#board') };
  const narrowed = entryAdapterFileScopes({ ...context, readHead: () => source('#home') });
  assert.deepEqual(plan([file], { fileScopes: narrowed }).browser_ids, ['a']);
  const shared = entryAdapterFileScopes({
    ...context,
    readHead: () => source('#home', 'return id + 1;'),
  });
  assert.equal(shared.has(file), false);
});

test('unrecognized Shell registry or task graph edits cannot silently become generic navigation samples', () => {
  for (const file of [
    'apps/shell-web/src/standalone-games.json',
    'apps/shell-web/src/game-meta.json',
    'apps/shell-web/package.json',
  ])
    assert.throws(() => plan([file]), /registration scope undefined/);
});

test('native smoke selects the current native host without retired game evidence', async () => {
  const nativePackages = nativeToolConsumers.map(({ dir, smoke }) => ({
    name: dir.split('/').at(-1),
    dir,
    scripts: { build: 'build', typecheck: 'types', lint: 'lint', test: 'vitest run', smoke },
  }));
  const result = plan(['scripts/native-game-smoke.mjs'], {
    packages: [...packages, ...nativePackages],
  });
  assert.deepEqual(result.consumer_sources, ['apps/shell-minigame']);
  assert.deepEqual(result.browser_ids, []);
  const { runIncrementalToolChecks } = await import('./validate-tree.mjs');
  const calls = [];
  runIncrementalToolChecks({
    plan: result,
    packages: nativePackages,
    root: '/snapshot',
    env: { MINIGAME_RELEASE_GATES: '1' },
    execute: (...args) => calls.push(args),
  });
  assert.deepEqual(
    calls.map((call) => call[1]),
    [
      ['--filter', 'shell-minigame', 'test'],
      ['--filter', 'shell-minigame', 'smoke'],
    ],
  );
  assert.throws(() => plan(['scripts/native-game-smoke.mjs']), /Unreviewed native tool consumer/);
  assert.throws(
    () =>
      plan(['scripts/native-game-smoke.mjs'], {
        packages: [
          ...packages,
          ...nativePackages.map((pkg) => ({
            ...pkg,
            scripts: { ...pkg.scripts, test: 'vitest run && node unreviewed.mjs' },
          })),
        ],
      }),
    /Unreviewed native tool consumer/,
  );
  assert.throws(() => plan(['scripts/new-game-smoke.mjs']), /scope undefined/);
  const failedCalls = [];
  assert.throws(
    () =>
      runIncrementalToolChecks({
        plan: result,
        packages: nativePackages,
        root: '/snapshot',
        env: { MINIGAME_RELEASE_GATES: '1' },
        execute: (...args) => {
          failedCalls.push(args);
          throw new Error('Native host test failed');
        },
      }),
    /Native host test failed/,
  );
  assert.deepEqual(
    failedCalls.map((call) => call[1]),
    [['--filter', 'shell-minigame', 'test']],
  );
});

const devModeFile = 'scripts/test-game-dev-mode.mjs';
const devGames = [
  'ink-is-everything',
  'ball-roguelite',
  'xiangqi-five',
  'letters-words2',
  'wulong-city',
  'tiny-signals',
].map((id) => ({ id, source: `games/local/${id}` }));
const devSource = (ids, updated = false) => `const shared = 1;
        if (
${ids.map((id) => `          game.id === '${id}'`).join(' ||\n')}
        ) {
          await expect(page.locator('.standalone-page')).toHaveAttribute('data-immersive', 'true');
          await expect(page.getByRole('button', { name: '返回目录', exact: true })).${updated ? 'toHaveCount(1)' : 'toBeVisible()'};
          await expect(page.getByRole('link', { name: '独立打开' })).toHaveCount(0);
        } else {
          sharedCheck();
        }
  await page.goto(\`\${origin}/independent/wulong-city/?dev\`);
${updated ? "  await page.locator('#start-game').tap();\n" : ''}  await sharedMobileChecks();
`;
test('additive developer guards retain only new games, the mobile fixture and navigation samples', () => {
  const context = {
    changedPaths: [devModeFile],
    games: devGames,
    readBase: () => devSource(devGames.slice(0, 2).map((game) => game.id)),
    readHead: () => devSource([...devGames.slice(0, 2).map((game) => game.id), 'tiny-signals']),
  };
  const fileScopes = new Map([
    ...h5AdapterFileScopes(context),
    ...developerModeFileScopes(context),
  ]);
  assert.deepEqual(fileScopes.get(devModeFile), [
    'games/local/tiny-signals',
    'games/local/wulong-city',
  ]);
  const result = plan([devModeFile], { games: devGames, fileScopes });
  assert.deepEqual(result.browser_ids, [
    'letters-words2',
    'tiny-signals',
    'wulong-city',
    'xiangqi-five',
  ]);
  assert.deepEqual(result.developer_mode_ids, ['tiny-signals', 'wulong-city']);
});

test('developer-mode game guards select every old/new assertion consumer and retain navigation samples', async () => {
  const context = {
    changedPaths: [devModeFile],
    games: devGames,
    readBase: () => devSource(devGames.slice(0, 3).map((game) => game.id)),
    readHead: () =>
      devSource(
        devGames.map((game) => game.id),
        true,
      ),
  };
  const fileScopes = developerModeFileScopes(context);
  assert.deepEqual(
    fileScopes.get(devModeFile),
    devGames.map((game) => game.source),
  );
  const result = plan([devModeFile], { games: devGames, fileScopes });
  assert.deepEqual(result.browser_ids, devGames.map((game) => game.id).sort());
  assert.deepEqual(result.developer_mode_ids, result.browser_ids);
  assert.deepEqual(result.consumer_sources, ['apps/shell-web']);
  const calls = [];
  const { runIncrementalToolChecks } = await import('./validate-tree.mjs');
  runIncrementalToolChecks({
    plan: result,
    packages: [
      ...packages,
      {
        dir: 'games/local/wulong-city',
        name: '@coffeeeeffoc/wulong-city',
        scripts: { build: 'node build.mjs' },
      },
    ],
    root: '/snapshot',
    env: { KEEP: 'yes' },
    execute: (...args) => calls.push(args),
  });
  assert.deepEqual(calls[0][1], ['--filter', '@coffeeeeffoc/wulong-city', 'build']);
  assert.deepEqual(calls[1][1], [devModeFile]);
  assert.equal(calls[1][3].DEV_MODE_GAME_IDS, result.developer_mode_ids.join(','));
  assert.equal(calls[1][3].KEEP, 'yes');
  for (const readHead of [
    () =>
      devSource(
        devGames.map((game) => game.id),
        true,
      ).replace('const shared = 1;', 'const shared = 2;'),
    () =>
      devSource(
        devGames.map((game) => game.id),
        true,
      ).replace('toHaveCount(1)', 'toHaveCount(0)'),
    () => devSource(['unknown-game'], true),
    () =>
      devSource(
        devGames.slice(1).map((game) => game.id),
        true,
      ),
    () =>
      devSource(
        devGames.toReversed().map((game) => game.id),
        true,
      ),
    () => devSource([...devGames.map((game) => game.id), devGames[0].id], true),
    () =>
      devSource(
        devGames.map((game) => game.id),
        true,
      ).replaceAll('\n', '\r\n'),
    () =>
      devSource(
        devGames.map((game) => game.id),
        true,
      ).replace("game.id === 'wulong-city'", 'globalEnabled()'),
  ]) {
    const rejected = developerModeFileScopes({ ...context, readHead });
    assert.equal(rejected.has(devModeFile), false);
    assert.throws(
      () => plan([devModeFile], { games: devGames, fileScopes: rejected }),
      /scope undefined/,
    );
  }
});

test('cumulative rename and Waterline developer guard use only their exact reviewed bytes', () => {
  const file = 'scripts/test-game-dev-mode.mjs';
  // The reviewed bytes predate later registrations, including Skybound Odyssey.
  // An inert fixture also works in tooling CI's shallow Windows/Linux checkouts.
  const after = reviewedDeveloperModeScript;
  const before = after
    .replace(
      "          game.id === 'waterline-station' ||\n          game.id === 'bullet-garden' ||",
      "          game.id === 'bullet-garden' ||",
    )
    .replace("game.id === 'place-and-clear'", "game.id === 'three-choose-two'");
  const hash = (text) => createHash('sha256').update(text).digest('hex');
  assert.equal(hash(after), '78dfd0740cfe543a05dbae3e3e24a5df1748305bb86238f6e8091be206191d3a');
  assert.equal(hash(before), 'd13197ae582a50792dd82a7aaa796e55d7913f1144a1b977d98ef9f0317e20e0');
  assert.equal(
    after,
    before
      .replace(
        "          game.id === 'bullet-garden' ||",
        "          game.id === 'waterline-station' ||\n          game.id === 'bullet-garden' ||",
      )
      .replace("game.id === 'three-choose-two'", "game.id === 'place-and-clear'"),
  );
  const games = ['waterline-station', 'place-and-clear', 'wulong-city'].map((id) => ({
    id,
    source: 'games/local/' + id,
  }));
  const options = { changedPaths: [file], games, readBase: () => before, readHead: () => after };
  assert.deepEqual(
    developerModeFileScopes(options).get(file),
    games.map((g) => g.source),
  );
  for (const extra of [
    { readBase: () => before + '\n' },
    { readHead: () => after + '\n' },
    { readHead: () => after.replace('toHaveCount(1)', 'toHaveCount(0)') },
    {
      readHead: () => {
        throw Error('missing script');
      },
    },
    { games: games.slice(1) },
    { games: [...games, games[0]] },
    { games: [...games, { id: 'waterline-station', source: 'games/local/other' }] },
    { games: games.map((g) => ({ ...g, source: g.source + '-wrong' })) },
    { changedPaths: [file + '.unknown'] },
  ])
    assert.equal(developerModeFileScopes({ ...options, ...extra }).has(file), false);
});

function nativeWiringFixture() {
  const shell = 'apps/shell-minigame/package.json';
  const game = 'games/local/a/package.json';
  const lock = 'pnpm-lock.yaml';
  const manifest = {
    name: 'native-shell',
    scripts: { build: 'build' },
    dependencies: { engine: 'workspace:*' },
  };
  const gameManifest = {
    name: 'a',
    coffeeeeffoc: { role: 'game' },
    devDependencies: { test: '1' },
  };
  const before = {
    [shell]: JSON.stringify(manifest),
    [game]: JSON.stringify(gameManifest),
    [lock]:
      "---\nlockfileVersion: '9.0'\nimporters:\n  .: {}\n---\nlockfileVersion: '9.0'\n\nimporters:\n\n  apps/shell-minigame:\n    dependencies:\n      engine:\n        specifier: workspace:*\n        version: link:../../packages/engine\n\n  games/local/a:\n    devDependencies:\n      test:\n        specifier: 1\n        version: 1\n\npackages:\n  test@1: {integrity: ORIGINAL}\n\nsnapshots:\n  test@1: {}\n",
  };
  const after = {
    [shell]: JSON.stringify({
      ...manifest,
      dependencies: { ...manifest.dependencies, a: 'workspace:*' },
    }),
    [game]: JSON.stringify({
      ...gameManifest,
      exports: { './canvas': './native/canvas.js' },
      dependencies: { '@coffeeeeffoc/game-contract': 'workspace:*' },
    }),
    [lock]: before[lock]
      .replace(
        '      engine:',
        '      a:\n        specifier: workspace:*\n        version: link:../../games/local/a\n      engine:',
      )
      .replace(
        '  games/local/a:\n',
        "  games/local/a:\n    dependencies:\n      '@coffeeeeffoc/game-contract':\n        specifier: workspace:*\n        version: link:../../../packages/game-contract\n",
      ),
  };
  const read = (files) => (file) => {
    assert(Object.hasOwn(files, file));
    return files[file];
  };
  return {
    before,
    after,
    shell,
    game,
    lock,
    read,
    context: {
      changedPaths: Object.keys(after),
      games,
      packages: [
        ...packages,
        { name: '@coffeeeeffoc/game-contract', dir: 'packages/game-contract' },
      ],
      readBase: read(before),
      readHead: read(after),
    },
  };
}
test('existing-game native wiring proves both new workspace links and all remaining lock bytes', () => {
  const fixture = nativeWiringFixture();
  const fileScopes = nativeWorkspaceFileScopes(fixture.context);
  assert.deepEqual(fileScopes.get(fixture.lock), ['games/local/a']);
  assert.deepEqual(plan([fixture.lock], { fileScopes }).browser_ids, ['a']);
  const crlf = nativeWorkspaceFileScopes({
    ...fixture.context,
    readHead: (file) => fixture.after[file].replaceAll('\n', '\r\n'),
  });
  assert.deepEqual(crlf.get(fixture.lock), ['games/local/a']);
});
test('unproven lock/manifests fail closed: no external updates, extra resolutions, mismatched links or missing baseline', () => {
  const fixture = nativeWiringFixture();
  const mutateJson = (file, mutate) => ({
    ...fixture.after,
    [file]: JSON.stringify(mutate(JSON.parse(fixture.after[file]))),
  });
  const candidates = [
    {
      ...fixture.after,
      [fixture.lock]: fixture.after[fixture.lock].replace('ORIGINAL', 'UPDATED'),
    },
    {
      ...fixture.after,
      [fixture.lock]: fixture.after[fixture.lock].replace(
        'link:../../games/local/a',
        'link:../../games/local/b',
      ),
    },
    { ...fixture.after, [fixture.lock]: fixture.after[fixture.lock] + '\nunknown: true\n' },
    {
      ...fixture.after,
      [fixture.lock]: fixture.after[fixture.lock].replace(
        '  apps/shell-minigame:',
        '  apps/shell-minigame: {}\n\n  apps/shell-minigame:',
      ),
    },
    mutateJson(fixture.shell, (value) => ({ ...value, version: 'changed' })),
    mutateJson(fixture.shell, (value) => ({
      ...value,
      dependencies: { ...value.dependencies, a: '^1.0.0' },
    })),
    mutateJson(fixture.game, (value) => ({ ...value, exports: { './canvas': './other.js' } })),
    mutateJson(fixture.game, (value) => ({
      ...value,
      dependencies: { ...value.dependencies, unproven: 'workspace:*' },
    })),
    mutateJson(fixture.game, (value) => ({ ...value, devDependencies: { test: '2' } })),
  ];
  for (const candidate of candidates) {
    const fileScopes = nativeWorkspaceFileScopes({
      ...fixture.context,
      readHead: fixture.read(candidate),
    });
    assert.equal(fileScopes.has(fixture.lock), false);
    assert.throws(() => plan([fixture.lock], { fileScopes }), /scope undefined/);
  }
  assert.equal(
    nativeWorkspaceFileScopes({
      ...fixture.context,
      readBase: (file) => {
        assert(file !== fixture.game);
        return fixture.before[file];
      },
    }).has(fixture.lock),
    false,
  );
  assert.equal(
    nativeWorkspaceFileScopes({ ...fixture.context, changedPaths: [fixture.lock] }).has(
      fixture.lock,
    ),
    false,
  );
});

const fullscreenFile = 'scripts/sync-h5-fullscreen.mjs';
const developerFile = 'scripts/test-game-dev-mode.mjs';
const h5Games = [...games, { id: 'tiny-signals', source: 'games/local/tiny-signals' }];
const copiesSource = (copies, tail = 'verify(copies);\n') =>
  `const copies = [\n${copies.map((copy) => `  '${copy}',`).join('\n')}\n];\n${tail}`;
const developerSource = (ids, tail = 'render(game);') =>
  `function check(game) {\n  if (\n${ids.map((id) => `    game.id === '${id}'`).join(' ||\n')}\n  ) {\n    ${tail}\n  }\n}\n`;
const copiesBefore = ['games/local/a/fullscreen.js', 'apps/shell-web/public/fullscreen.js'];
const signalCopy = 'games/local/tiny-signals/src/fullscreen.js';
const h5Scopes = (file, before, after, catalog = h5Games) =>
  h5AdapterFileScopes({
    changedPaths: [file],
    games: catalog,
    readBase: () => before,
    readHead: () => after,
  });

test('additive H5 fullscreen and developer adapters select only their registered game', () => {
  const base = new Map([
    [fullscreenFile, copiesSource(copiesBefore)],
    [developerFile, developerSource(['a', 'b'])],
  ]);
  const head = new Map([
    [fullscreenFile, copiesSource([signalCopy, ...copiesBefore])],
    [developerFile, developerSource(['tiny-signals', 'a', 'b'])],
  ]);
  const fileScopes = h5AdapterFileScopes({
    changedPaths: [...base.keys()],
    games: h5Games,
    readBase: (file) => base.get(file),
    readHead: (file) => head.get(file),
  });
  assert.deepEqual(
    [...fileScopes.values()],
    [['games/local/tiny-signals'], ['games/local/tiny-signals']],
  );
  assert.deepEqual(plan([...base.keys()], { games: h5Games, fileScopes }).browser_ids, [
    'tiny-signals',
  ]);
  const multiple = h5Scopes(
    fullscreenFile,
    copiesSource(copiesBefore),
    copiesSource([
      copiesBefore[0],
      'games/local/c/public/fullscreen.js',
      copiesBefore[1],
      signalCopy,
    ]),
  );
  assert.deepEqual(multiple.get(fullscreenFile), ['games/local/c', 'games/local/tiny-signals']);
});

test('H5 adapters reject deletion, renaming, reordering, duplicates and unknown registration', () => {
  const invalidCopies = [
    [signalCopy, copiesBefore[0]],
    [signalCopy, ...copiesBefore.toReversed()],
    [signalCopy, ...copiesBefore, signalCopy],
    ['games/local/a/src/fullscreen.js', copiesBefore[1], signalCopy],
    [...copiesBefore, 'games/local/missing/fullscreen.js'],
    [...copiesBefore, 'apps/shell-web/src/fullscreen.js'],
    [...copiesBefore, '/games/local/tiny-signals/fullscreen.js'],
    [...copiesBefore, 'games/local/tiny-signals/../a/fullscreen.js'],
    [...copiesBefore, 'games/local/tiny-signals/./fullscreen.js'],
    [...copiesBefore, 'games/local/tiny-signals//fullscreen.js'],
    [...copiesBefore, 'games/local/tiny-signals/src/other.js'],
  ];
  for (const copies of invalidCopies)
    assert.equal(
      h5Scopes(fullscreenFile, copiesSource(copiesBefore), copiesSource(copies)).has(
        fullscreenFile,
      ),
      false,
      JSON.stringify(copies),
    );
  for (const ids of [
    ['tiny-signals', 'a'],
    ['tiny-signals', 'b', 'a'],
    ['tiny-signals', 'a', 'b', 'tiny-signals'],
    ['tiny-signals', 'a', 'missing'],
  ])
    assert.equal(
      h5Scopes(developerFile, developerSource(['a', 'b']), developerSource(ids)).has(developerFile),
      false,
      JSON.stringify(ids),
    );
  for (const catalog of [
    [...h5Games, h5Games[0]],
    [...h5Games, { id: 'other', source: h5Games[0].source }],
    h5Games.map((game) =>
      game.id === 'tiny-signals' ? { ...game, source: 'games/local/../outside' } : game,
    ),
  ])
    assert.equal(
      h5Scopes(
        fullscreenFile,
        copiesSource(copiesBefore),
        copiesSource([signalCopy, ...copiesBefore]),
        catalog,
      ).has(fullscreenFile),
      false,
    );
});

test('H5 literal parsing rejects executable, ambiguous and disguised data without evaluating it', () => {
  const validCopies = copiesSource([signalCopy, ...copiesBefore]);
  const invalidCopies = [
    validCopies.replace(`'${signalCopy}'`, '`' + signalCopy + '`'),
    validCopies.replace(`'${signalCopy}'`, `'games/local/\\x74iny-signals/src/fullscreen.js'`),
    validCopies.replace(`'${signalCopy}',`, `/* new game */ '${signalCopy}',`),
    validCopies.replace(`'${signalCopy}'`, `...['${signalCopy}']`),
    validCopies.replace(`'${signalCopy}'`, `(globalThis.__h5ScopeEvaluated = true)`),
    validCopies.replace(`'${signalCopy}',`, `'${signalCopy}',,`),
    validCopies + 'function duplicate() { const copies = []; }\n',
    `/* ${validCopies} */\n`,
    `const fixture = ${JSON.stringify(validCopies)};\n`,
  ];
  for (const after of invalidCopies)
    assert.equal(
      h5Scopes(fullscreenFile, copiesSource(copiesBefore), after).has(fullscreenFile),
      false,
    );
  const validDeveloper = developerSource(['tiny-signals', 'a', 'b']);
  for (const after of [
    validDeveloper.replace(' ||', ' &&'),
    validDeveloper.replace("game.id === 'tiny-signals'", "game.id === 'tiny-signals' || enabled()"),
    validDeveloper.replace("game.id === 'tiny-signals'", 'game.id === getId()'),
    validDeveloper.replace("game.id === 'tiny-signals'", "other.id === 'tiny-signals'"),
    validDeveloper.replace("game.id === 'tiny-signals'", "(game.id === 'tiny-signals')"),
    validDeveloper.replace("'tiny-signals'", "'\\x74iny-signals'"),
    validDeveloper.replace("'tiny-signals'", '`tiny-signals`'),
    validDeveloper.replace("'tiny-signals'", "/* new game */ 'tiny-signals'"),
    validDeveloper + developerSource(['a', 'b']).replace('check', 'other'),
    `/* ${validDeveloper} */\n`,
    `const fixture = ${JSON.stringify(validDeveloper)};\n`,
  ])
    assert.equal(
      h5Scopes(developerFile, developerSource(['a', 'b']), after).has(developerFile),
      false,
    );
  assert.equal(globalThis.__h5ScopeEvaluated, undefined);
});

test('H5 changes outside literal ranges remain unknown and block incremental publication', () => {
  for (const [file, before, after] of [
    [
      fullscreenFile,
      copiesSource(copiesBefore),
      copiesSource([signalCopy, ...copiesBefore], 'verify(copies, true);\n'),
    ],
    [
      fullscreenFile,
      copiesSource(copiesBefore),
      copiesSource([signalCopy, ...copiesBefore]) + '// changed outside literal\n',
    ],
    [
      fullscreenFile,
      copiesSource(copiesBefore),
      copiesSource([signalCopy, ...copiesBefore]).replaceAll('\n', '\r\n'),
    ],
    [
      developerFile,
      developerSource(['a', 'b']),
      developerSource(['tiny-signals', 'a', 'b'], 'other(game);'),
    ],
    [
      developerFile,
      developerSource(['a', 'b']),
      developerSource(['tiny-signals', 'a', 'b']) + '\n',
    ],
  ]) {
    const fileScopes = h5Scopes(file, before, after);
    assert.equal(fileScopes.has(file), false);
    assert.throws(() => plan([file], { games: h5Games, fileScopes }), /scope undefined/);
  }
});

test('scoped platform consumers traverse actual intermediate package dependencies and exclude unrelated games', async () => {
  const { affectedPackages } = await import('./validation-plan.mjs');
  const graph = [
    { name: 'platform', dir: 'platforms/alipay' },
    { name: 'middle', dir: 'packages/middle', dependencies: { platform: 'workspace:*' } },
    { name: 'host', dir: 'apps/shell-minigame', dependencies: { middle: 'workspace:*' } },
    { name: 'unrelated', dir: 'games/local/unrelated' },
  ];
  const selected = plan(['pnpm-lock.yaml'], {
    packages: graph,
    games: [],
    fileScopes: new Map([['pnpm-lock.yaml', ['platforms/alipay']]]),
  });
  assert.deepEqual(selected.consumer_sources, ['platforms/alipay']);
  assert.deepEqual(
    affectedPackages(
      graph,
      selected.consumer_sources.map((dir) => dir + '/package.json'),
    ).map((pkg) => pkg.name),
    ['platform', 'middle', 'host'],
  );
  assert.deepEqual(selected.game_sources, []);
  assert.throws(
    () =>
      plan(['pnpm-lock.yaml', 'platforms/competition/unknown.js'], {
        packages: graph,
        games: [],
        fileScopes: new Map([['pnpm-lock.yaml', ['platforms/alipay']]]),
      }),
    /scope undefined.*unknown/,
  );
});

test('first-nine classifier tooling recognizes only exact source/test files; adjacent names remain unknown', () => {
  for (const file of [
    'scripts/nine-native-scope.mjs',
    'scripts/nine-native-scope.test.mjs',
    'scripts/nine-lock-scope.mjs',
    'scripts/nine-lock-scope.test.mjs',
  ]) {
    assert.equal(plan([file]).validation_tools, true);
  }
  for (const file of [
    'scripts/nine-native-scope.extra.mjs',
    'scripts/nine-lock-scope-new.mjs',
    'scripts/nine-native-scope.test.other.mjs',
  ]) {
    assert.throws(() => plan(['scripts/nine-native-scope.mjs', file]), /scope undefined/);
  }
});

test('actual native changes select channel builds without unrelated H5; H5-only does not select native', async () => {
  const { readFileSync } = await import('node:fs');
  const actual = JSON.parse(
    readFileSync(new URL('../apps/shell-web/src/standalone-games.json', import.meta.url)),
  );
  const pkgs = actual.map((game) => ({ dir: game.source }));
  pkgs.push(...['apps/shell-minigame', 'platforms/alipay'].map((dir) => ({ dir })));
  const run = (changedPaths) => incrementalPlan({ games: actual, packages: pkgs, changedPaths });
  const native = run(['games/local/travel-bund/native/input.ts']);
  assert.deepEqual(native.browser_ids, []);
  assert.equal(native.nine_native_targets.length, 5);
  assert(native.nine_native_travel_contract);
  const shared = run(['games/local/travel-bund/src/physics.ts']);
  assert.deepEqual(shared.browser_ids, ['travel-bund']);
  assert.equal(shared.nine_native_targets.length, 5);
  for (const file of ['src/main.tsx', 'src/styles.css', 'index.html']) {
    const h5 = run(['games/local/travel-bund/' + file]);
    assert.deepEqual(h5.nine_native_targets, []);
    assert.deepEqual(h5.browser_ids, ['travel-bund']);
  }
  const platform = run(['platforms/alipay/native-resources.mjs']);
  assert.deepEqual(platform.browser_ids, []);
  assert.equal(platform.nine_native_targets.length, 2);
  assert(platform.nine_native_targets.every((target) => target.platform === 'alipay'));
});

test('Word native bundle contract and native entry select native without H5', async () => {
  const { readFileSync } = await import('node:fs');
  const actual = JSON.parse(
    readFileSync(new URL('../apps/shell-web/src/standalone-games.json', import.meta.url)),
  );
  const pkgs = actual.map((game) => ({ dir: game.source }));
  for (const file of [
    'games/local/letters-words2/tests/native-bundle.test.mjs',
    'games/local/letters-words2/native.js',
  ]) {
    const result = incrementalPlan({ games: actual, packages: pkgs, changedPaths: [file] });
    assert.deepEqual(result.browser_ids, []);
    assert.equal(result.nine_native_targets.length, 5);
    assert(result.nine_native_targets.every((target) => target.game === 'letters-words2'));
  }
});

test('five competition renderers retain H5 consumers and only active games select native channels', async () => {
  const { readFileSync } = await import('node:fs');
  const actual = JSON.parse(
    readFileSync(new URL('../apps/shell-web/src/standalone-games.json', import.meta.url)),
  );
  const pkgs = actual.map((game) => ({ dir: game.source }));
  const entries = [
    ['cops-robbers', 'src/competition-renderer.js'],
    ['cops-robbers-realtime', 'src/competition-renderer.js'],
    ['letters-words2', 'competition-renderer.js'],
    ['vibeJam-myself-history-guess', 'competition-renderer.js'],
    ['xiangqi-five', 'competition-renderer.js'],
  ];
  for (const [id, relative] of entries) {
    const game = actual.find((game) => game.id === id);
    const result = incrementalPlan({
      games: actual,
      packages: pkgs,
      changedPaths: [game.source + '/' + relative],
    });
    assert.deepEqual(result.browser_ids, [id]);
    const nativePlatforms = ['letters-words2', 'vibeJam-myself-history-guess'].includes(id)
      ? ['alipay', 'bilibili', 'douyin', 'kuaishou', 'wechat']
      : [];
    assert.deepEqual(
      result.nine_native_targets.map((target) => target.platform).sort(),
      nativePlatforms,
      id,
    );
    assert(result.nine_native_targets.every((target) => target.game === id));
  }
});

test('shared competition protocol modules select all actual H5 consumers and native dependencies', async () => {
  const { readFileSync } = await import('node:fs');
  const { nineNativeFileScopes } = await import('./nine-native-scope.mjs');
  const { workspacePackages } = await import('./validation-plan.mjs');
  const actual = JSON.parse(
    readFileSync(new URL('../apps/shell-web/src/standalone-games.json', import.meta.url)),
  );
  const pkgs = await workspacePackages(fileURLToPath(new URL('../', import.meta.url)));
  const readSource = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  for (const file of ['platforms/competition/client.js', 'platforms/competition/format.js']) {
    const context = {
      games: actual,
      packages: pkgs,
      changedPaths: [file],
      readBase: readSource,
      readHead: readSource,
    };
    const fileScopes = nineNativeFileScopes(context);
    const result = incrementalPlan({ ...context, fileScopes, readSource });
    assert.deepEqual(result.browser_ids, [
      ...(file.endsWith('client.js')
        ? ['cage-rescue', 'carding-car', 'carrom-club', 'chase-thief']
        : []),
      'cops-robbers',
      'cops-robbers-realtime',
      ...(file.endsWith('client.js') ? ['courtyard-chess', 'flick-arena'] : []),
      'letters-words2',
      ...(file.endsWith('client.js') ? ['my-orchard', 'night-overwatch'] : []),
      ...(file.endsWith('client.js')
        ? ['place-and-clear', 'skybound-odyssey', 'tetracube', 'tower-brake', 'travel-bund']
        : []),
      'vibeJam-myself-history-guess',
      ...(file.endsWith('client.js') ? ['wulong-city'] : []),
      'xiangqi-five',
    ]);
    const nativeGames = [
      ...(file.endsWith('client.js') ? ['carding-car'] : []),
      'letters-words2',
      'vibeJam-myself-history-guess',
    ];
    assert.deepEqual(
      result.nine_native_targets.map(({ game, platform }) => `${game}:${platform}`).sort(),
      nativeGames
        .flatMap((game) =>
          ['alipay', 'bilibili', 'douyin', 'kuaishou', 'taptap', 'wechat'].map(
            (platform) => `${game}:${platform}`,
          ),
        )
        .sort(),
      file,
    );
    assert.equal(result.nine_native_blocked.length, file.endsWith('client.js') ? 1 : 0);
    for (const variant of [
      {
        readBase: () => {
          throw Error('missing');
        },
      },
      { readHead: () => readSource(file) + "\nimport './unknown-shared.js';" },
      { readHead: () => readSource(file) + '\nrequire(dynamicPath);' },
      { readHead: () => readSource(file) + "\nimport unknown from './unknown-shared.js';" },
    ])
      assert.equal(nineNativeFileScopes({ ...context, ...variant }).size, 0);
  }
});

test('developer helper proves actual Git producer bytes and rejects CRLF producer fixtures', async () => {
  const { readFileSync } = await import('node:fs');
  const { nineNativeFileScopes } = await import('./nine-native-scope.mjs');
  const { workspacePackages } = await import('./validation-plan.mjs');
  const { devModeTargets } = await import('./sync-game-dev-mode.mjs');
  const root = fileURLToPath(new URL('../', import.meta.url));
  const actual = JSON.parse(
    readFileSync(new URL('../apps/shell-web/src/standalone-games.json', import.meta.url)),
  );
  const pkgs = await workspacePackages(root);
  const producer = 'scripts/sync-game-dev-mode.mjs';
  const producerBlob = execFileSync('git', ['show', `HEAD:${producer}`], {
    cwd: root,
    encoding: 'utf8',
  });
  const readSource = (file) =>
    file === producer ? producerBlob : readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const file = 'platforms/h5/dev-mode.js';
  const context = {
    games: actual,
    packages: pkgs,
    changedPaths: [file],
    readBase: readSource,
    readHead: (file) => {
      if (file.startsWith('games/submodules/'))
        throw Error('Parent Git cannot read a gitlink child');
      return readSource(file);
    },
    readHeadEntry: (file) =>
      execFileSync('git', ['--literal-pathspecs', 'ls-tree', 'HEAD', '--', file], {
        cwd: root,
        encoding: 'utf8',
      }),
  };
  const fileScopes = nineNativeFileScopes(context);
  const expected = (await devModeTargets(root)).map((target) => target.source);
  assert.deepEqual(fileScopes.get(file)?.sort(), expected.sort());
  const result = incrementalPlan({ ...context, fileScopes, readSource });
  assert.deepEqual(result.browser_ids, actual.map((game) => game.id).sort());
  assert.equal(result.nine_native_targets.length, 12);
  assert.equal(result.nine_native_blocked.length, 2);
  const xiangqi = 'games/submodules/xiangqi-five';
  for (const readHeadEntry of [
    undefined,
    () => '',
    () => '160000 commit ' + '1'.repeat(40) + '\t' + xiangqi + '\n',
    () => {
      throw Error('unreadable tree');
    },
  ])
    assert.equal(nineNativeFileScopes({ ...context, readHeadEntry }).size, 0);
  for (const variant of [
    { games: actual.filter((game) => game.id !== 'xiangqi-five') },
    { games: [...actual, { id: 'xiangqi-five', source: 'games/submodules/imposter' }] },
    { packages: pkgs.map((pkg) => (pkg.dir === xiangqi ? { ...pkg, name: 'wrong' } : pkg)) },
    {
      packages: pkgs.map((pkg) =>
        pkg.dir === xiangqi ? { ...pkg, scripts: { build: 'node other.js' } } : pkg,
      ),
    },
    { packages: [...pkgs, { dir: 'games/submodules/unknown', name: 'unknown' }] },
    {
      readHead: (file) => {
        if (file.endsWith('/scripts/dev-mode.js')) throw Error('missing mirror');
        return context.readHead(file);
      },
    },
  ])
    assert.equal(nineNativeFileScopes({ ...context, ...variant }).size, 0);
  assert(
    nineNativeFileScopes({ ...context, changedPaths: ['platforms/h5/dev-mode.d.ts'] }).has(
      'platforms/h5/dev-mode.d.ts',
    ),
  );
  assert.equal(result.h5_build_type_checks, true);
  for (const [file, from, to] of [
    ['package.json', '"runtime": "dev-mode.js"', '"runtime": "unreviewed/dev-mode.js"'],
    ['scripts/build.mjs', '../build.mjs', '../other.mjs'],
    [
      'scripts/build-platform.mjs',
      "path.join(root, 'dev-mode.js')",
      "path.join(root, 'different.js')",
    ],
    ['scripts/build-platform.mjs', '<script src="./dev-mode.js"></script>', ''],
  ]) {
    const target = 'games/local/carrom-club/' + file;
    const source = readSource(target);
    assert(source.includes(from));
    const broken = nineNativeFileScopes({
      ...context,
      readHead: (path) => (path === target ? source.replace(from, to) : context.readHead(path)),
    });
    assert.equal(broken.size, 0, file);
  }
  const crlfProducer = producerBlob.replace(/\r?\n/g, '\r\n');
  assert(crlfProducer.includes('\r\n'));
  assert.notEqual(crlfProducer, producerBlob);
  for (const reader of ['readBase', 'readHead']) {
    const crlfScopes = nineNativeFileScopes({
      ...context,
      [reader]: (file) => (file === producer ? crlfProducer : readSource(file)),
    });
    assert.equal(crlfScopes.size, 0);
    assert.throws(() => incrementalPlan({ ...context, fileScopes: crlfScopes }), /scope undefined/);
  }
  const missing = nineNativeFileScopes({
    ...context,
    readHead: (path) => {
      if (path.endsWith('/index.html')) throw Error('missing references');
      return readSource(path);
    },
  });
  assert.equal(missing.size, 0);
  assert.throws(() => incrementalPlan({ ...context, fileScopes: missing }), /scope undefined/);
});

test('file URL workspace roots retain Windows drive identity and decode path segments', () => {
  const moduleURL = new URL(
    'file:///D:/a/small-games/clone%20with%20spaces/%E5%B7%A5%E4%BD%9C/scripts/incremental-validation.test.mjs',
  );
  const rootURL = new URL('../', moduleURL);
  const windowsRoot = fileURLToPath(rootURL, { windows: true });
  assert.equal(windowsRoot, 'D:\\a\\small-games\\clone with spaces\\工作\\');
  assert.equal(
    path.win32.resolve(windowsRoot, 'games', 'local'),
    'D:\\a\\small-games\\clone with spaces\\工作\\games\\local',
  );
  assert.notEqual(
    path.win32.resolve(rootURL.pathname, 'games', 'local'),
    path.win32.resolve(windowsRoot, 'games', 'local'),
  );
  assert.equal(
    fileURLToPath(rootURL, { windows: false }),
    '/D:/a/small-games/clone with spaces/工作/',
  );
});

test('native smoke accepts the current platform test aggregate and rejects incomplete commands', async () => {
  const { readFile } = await import('node:fs/promises');
  const nativePackages = await Promise.all(
    nativeToolConsumers.map(async ({ dir }) => ({
      ...JSON.parse(
        await readFile(new URL('../' + dir + '/package.json', import.meta.url), 'utf8'),
      ),
      dir,
    })),
  );
  const result = plan(['scripts/native-game-smoke.mjs'], {
    packages: [...packages, ...nativePackages],
  });
  assert.deepEqual(
    result.native_consumers,
    nativeToolConsumers.map(({ dir }) => dir),
  );
  const { runIncrementalToolChecks } = await import('./validate-tree.mjs');
  const calls = [];
  runIncrementalToolChecks({
    plan: result,
    packages: nativePackages,
    root: '/snapshot',
    env: { MINIGAME_RELEASE_GATES: '1' },
    execute: (...args) => calls.push(args),
  });
  assert.deepEqual(
    calls.map((call) => call[1]),
    nativePackages.flatMap((pkg) => [
      ['--filter', pkg.name, 'test'],
      ['--filter', pkg.name, 'smoke'],
    ]),
  );
  for (const command of [
    'vitest run tests',
    'node --test scripts/*.test.mjs',
    'vitest run tests || node --test scripts/*.test.mjs',
  ]) {
    const changed = nativePackages.map((pkg) =>
      pkg.dir === 'apps/shell-minigame'
        ? { ...pkg, scripts: { ...pkg.scripts, test: command } }
        : pkg,
    );
    assert.throws(
      () =>
        plan(['scripts/native-game-smoke.mjs'], {
          packages: [...packages, ...changed],
        }),
      /Unreviewed native tool consumer/,
    );
  }
});

test('fullscreen registration planning works in a checkout without installed formatter dependencies', async () => {
  const { mkdtemp, readdir, copyFile, mkdir, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const directory = await mkdtemp(path.join(tmpdir(), 'h5-scope-no-deps-'));
  try {
    const scripts = path.join(directory, 'scripts');
    await mkdir(scripts);
    const storageManifest = 'platforms/competition/night-storage/manifest.mjs';
    await mkdir(path.dirname(path.join(directory, storageManifest)), { recursive: true });
    await copyFile(
      new URL('../' + storageManifest, import.meta.url),
      path.join(directory, storageManifest),
    );
    for (const file of await readdir(new URL('./', import.meta.url))) {
      if (file.endsWith('.mjs') && !file.endsWith('.test.mjs'))
        await copyFile(new URL(file, import.meta.url), path.join(scripts, file));
    }
    const fixture = {
      changedPaths: [fullscreenFile],
      games: h5Games,
      before: copiesSource(copiesBefore),
      after: copiesSource([signalCopy, ...copiesBefore]),
    };
    const code = `import assert from 'node:assert/strict';
      import {createRequire} from 'node:module';
      import {h5AdapterFileScopes} from './scripts/incremental-validation.mjs';
      assert.throws(()=>createRequire(import.meta.url).resolve('prettier/plugins/babel'));
      const fixture=${JSON.stringify(fixture)};
      const scopes=h5AdapterFileScopes({...fixture,readBase:()=>fixture.before,readHead:()=>fixture.after});
      assert.deepEqual(scopes.get(${JSON.stringify(fullscreenFile)}),['games/local/tiny-signals']);`;
    execFileSync(process.execPath, ['--input-type=module', '-e', code], {
      cwd: directory,
      env: { ...process.env, NODE_PATH: '' },
      stdio: 'pipe',
    });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('admin checks stay separate from game browsers and backend changes include their UI build consumer', () => {
  const graph = [
    { name: 'kit', dir: 'packages/service-kit' },
    { name: 'runtime', dir: 'services/runtime-api', dependencies: { kit: 'workspace:*' } },
    { name: 'management', dir: 'services/management-api', dependencies: { kit: 'workspace:*' } },
    { name: '@coffeeeeffoc/admin-web', dir: 'apps/admin-web' },
    { name: 'unrelated', dir: 'games/local/unrelated' },
  ];
  const select = (file) =>
    incrementalPlan({
      packages: graph,
      games: [{ id: 'unrelated', source: 'games/local/unrelated' }],
      changedPaths: [file],
      readSource: () => '',
    });
  for (const file of [
    'apps/admin-web/src/main.tsx',
    'services/management-api/src/admin/routes.ts',
    'packages/service-kit/src/cors.ts',
  ]) {
    const result = select(file);
    assert.equal(result.admin_console_checks, true);
    assert.equal(result.browser, false);
    assert.deepEqual(result.browser_ids, []);
    assert.deepEqual(result.game_sources, []);
    assert.ok(result.consumer_sources.includes('apps/admin-web'));
  }
  assert.deepEqual(select('apps/admin-web/src/main.tsx').service_rule_sources, []);
  assert.deepEqual(select('services/management-api/src/admin/routes.ts').service_rule_sources, [
    'services/management-api',
  ]);
  assert.deepEqual(select('packages/service-kit/src/cors.ts').service_rule_sources, [
    'services/runtime-api',
    'services/management-api',
    'packages/service-kit',
  ]);
  assert.equal(select('services/runtime-api/src/main.ts').admin_console_checks, false);
});

test('Tap services retain their H5 consumers including Night identity without retired native targets', async () => {
  const { readFileSync } = await import('node:fs');
  const { workspacePackages } = await import('./validation-plan.mjs');
  const { nineNativeFileScopes } = await import('./nine-native-scope.mjs');
  const { tapServiceSharedScopePaths } = await import('./publication-scopes.mjs');
  const { tapServicesChanged } = await import('./incremental-validation.mjs');
  const root = fileURLToPath(new URL('../', import.meta.url));
  const packages = await workspacePackages(root);
  const games = JSON.parse(
    readFileSync(path.join(root, 'apps/shell-web/src/standalone-games.json')),
  );
  const read = (file) => readFileSync(path.join(root, file), 'utf8');
  const expected = ['cops-robbers', 'cops-robbers-realtime', 'courtyard-chess', 'xiangqi-five'];
  for (const file of [...tapServiceSharedScopePaths, 'scripts/taptap-services-config.mjs']) {
    const context = {
      changedPaths: [file],
      games,
      packages,
      readHead: read,
      readBase: () => null,
      readSource: read,
    };
    const fileScopes = new Map([
      ...reviewedSharedFileScopes(context),
      ...nineNativeFileScopes(context),
    ]);
    const selected = incrementalPlan({ ...context, fileScopes });
    const night = [
      'platforms/taptap/competition-identity.mjs',
      'platforms/taptap/calls.mjs',
    ].includes(file);
    assert.deepEqual(
      selected.browser_ids,
      [...expected, ...(night ? ['night-overwatch'] : [])].sort(),
      file,
    );
    assert(fileScopes.get(file).includes('apps/shell-web'), file);
    assert(fileScopes.get(file).includes('platforms/taptap'), file);
    assert.equal(Object.hasOwn(selected, 'cocos_minigame_ids'), false, file);
    assert.equal(selected.tap_services_checks, true);
    assert(selected.service_rule_sources.includes('platforms/taptap'));
    assert.deepEqual(selected.nine_native_blocked, []);
    assert.deepEqual(selected.nine_native_targets, [], file);
  }
  for (const file of [
    'games/local/cops-robbers/src/duel.js',
    'games/local/cops-robbers/src/duel-levels.js',
    'games/local/cops-robbers-realtime/src/engine.js',
    'games/local/cops-robbers-realtime/src/competition-renderer.js',
    'games/submodules/xiangqi-five/game.js',
  ])
    assert(tapServicesChanged([file], read), file);
  assert.equal(
    tapServicesChanged(['games/local/cops-robbers/docs/design/evidence.md'], read),
    false,
  );
  assert.equal(tapServicesChanged(['games/local/letters-words2/game.js'], read), false);
  const sibling = 'platforms/taptap/unreviewed.mjs';
  const selected = incrementalPlan({ changedPaths: [sibling], games, packages, readSource: read });
  assert.deepEqual(
    selected.nine_native_targets.map(({ game, platform }) => `${game}:${platform}`).sort(),
    [
      'carding-car:taptap',
      'homebound-station:taptap',
      'letters-words2:taptap',
      'night-overwatch:taptap',
      'travel-bund:taptap',
      'vibeJam-myself-history-guess:taptap',
      'wulong-city:taptap',
    ],
  );
  assert.deepEqual(
    selected.nine_native_blocked.map(({ game }) => game),
    ['carding-car', 'homebound-station', 'night-overwatch'],
  );
});

test('every actual chess H5 or shared Canvas consumer retains the standalone build contract', async () => {
  const { readFileSync } = await import('node:fs');
  const { workspacePackages } = await import('./validation-plan.mjs');
  const root = fileURLToPath(new URL('../', import.meta.url)),
    packages = await workspacePackages(root);
  const games = JSON.parse(
    readFileSync(path.join(root, 'apps/shell-web/src/standalone-games.json')),
  );
  const readHead = (file) => readFileSync(path.join(root, file), 'utf8');
  const select = (file) => {
    const context = {
      changedPaths: [file],
      games,
      packages,
      readHead,
      readSource: readHead,
    };
    const fileScopes = new Map([...reviewedSharedFileScopes(context)]);
    return incrementalPlan({ ...context, fileScopes });
  };
  for (const file of [
    'games/submodules/xiangqi-five',
    'games/submodules/xiangqi-five/build.test.js',
    'games/submodules/xiangqi-five/game.js',
    'platforms/taptap/calls.mjs',
  ])
    assert.equal(select(file).xiangqi_build_checks, true, file);
  for (const file of [
    'games/local/cops-robbers/src/engine.js',
    'games/submodules/xiangqi-five/docs/evidence.md',
  ])
    assert.equal(select(file).xiangqi_build_checks, false, file);
});

test('CI phase and baseline helpers are exact validation-tool paths; unknown siblings stay blocked', () => {
  for (const file of [
    'scripts/ci-baseline.mjs',
    'scripts/ci-baseline.test.mjs',
    'scripts/ci-stages.mjs',
    'scripts/ci-stages.test.mjs',
  ]) {
    const actual = plan([file]);
    assert.equal(actual.validation_tools, true);
    assert.equal(actual.browser, false);
    assert.deepEqual(actual.browser_ids, []);
  }
  for (const file of [
    'scripts/ci-baseline-extra.mjs',
    'scripts/ci-stages-extra.mjs',
    'scripts/ci-baseline.unknown.mjs',
    'scripts/ci-stages.unknown.mjs',
  ])
    assert.throws(() => plan([file]), /Incremental scope undefined/);
});

test('Creator club scopes verify all four clients, channel tools and isolated storage', async () => {
  const { readFileSync } = await import('node:fs');
  const { workspacePackages } = await import('./validation-plan.mjs');
  const root = fileURLToPath(new URL('../', import.meta.url));
  const readHead = (file) => readFileSync(path.join(root, file), 'utf8');
  const games = JSON.parse(readHead('apps/shell-web/src/standalone-games.json'));
  const pkgs = await workspacePackages(root);
  const view = 'platforms/creator-club/src/Online.ts';
  const migration = 'infra/migrations/023-game-clubs.sql';
  const converter = 'scripts/build-tap-club.mjs';
  const changedPaths = [view, migration, converter];
  const context = {
    games,
    packages: pkgs,
    changedPaths,
    readHead,
    readBase: () => {
      throw Error('new file');
    },
    readBaseEntry: () => '',
  };
  const fileScopes = reviewedSharedFileScopes(context);
  for (const file of changedPaths)
    for (const source of [
      'games/local/cops-robbers',
      'games/local/cops-robbers-realtime',
      'games/submodules/xiangqi-five',
    ])
      assert(fileScopes.get(file)?.includes(source), file + ' -> ' + source);
  assert(fileScopes.get(view).includes('games/local/courtyard-chess'));
  const entry = 'scripts/pages-creator-club.mjs';
  const pages = { ...context, changedPaths: [entry] };
  const pageScopes = reviewedSharedFileScopes(pages);
  assert.deepEqual(pageScopes.get(entry), [
    'games/local/cops-robbers',
    'games/local/cops-robbers-realtime',
    'games/submodules/xiangqi-five',
    'apps/shell-web',
  ]);
  const pagePlan = incrementalPlan({ ...pages, readSource: readHead, fileScopes: pageScopes });
  assert(pagePlan.creator_club_checks);
  assert.deepEqual(pagePlan.browser_ids, ['cops-robbers', 'cops-robbers-realtime', 'xiangqi-five']);
  assert(
    !reviewedSharedFileScopes({
      ...pages,
      readHead: (f) =>
        f === entry
          ? readHead(f).replace('creator-club/build.mjs', 'other/build.mjs')
          : readHead(f),
    }).has(entry),
  );
  assert(fileScopes.get(converter).includes('platforms/taptap'));
  assert(fileScopes.get(migration).includes('services/management-api'));
  assert(fileScopes.get(migration).includes('services/runtime-api'));
  assert(fileScopes.get(migration).includes('games/local/carrom-club'));
  const plan = incrementalPlan({ ...context, readSource: readHead, fileScopes });
  assert(plan.creator_club_checks);
  assert(plan.admin_console_checks);
  for (const id of ['cops-robbers', 'cops-robbers-realtime', 'xiangqi-five'])
    assert(plan.browser_ids.includes(id));
  assert(!plan.browser_ids.includes('ashfall-front'));
  const noInput = reviewedSharedFileScopes({
    ...context,
    changedPaths: ['platforms/creator-club/src/unreviewed.ts'],
  });
  assert.equal(noInput.size, 0);
  assert(!reviewedSharedFileScopes({ ...context, readBaseEntry: () => 'existing' }).has(migration));
  assert(
    !reviewedSharedFileScopes({
      ...context,
      readHead: (f) => readHead(f) + (f === converter ? '\nunsupported();' : ''),
    }).has(converter),
  );
  for (const update of [
    { packages: pkgs.filter((p) => p.dir !== 'games/local/cops-robbers') },
    { games: games.filter((g) => g.id !== 'xiangqi-five') },
    {
      readHead: (f) =>
        f === 'platforms/creator-club/stage.mjs'
          ? readHead(f).replace("'xiangqi-five'", "'new-game'")
          : readHead(f),
    },
    {
      readHead: (f) =>
        f === 'scripts/build-games.mjs'
          ? readHead(f).replace('creator-club/build.mjs', 'new-game/build.mjs')
          : readHead(f),
    },
  ])
    assert.equal(reviewedSharedFileScopes({ ...context, ...update }).size, 0);
});
