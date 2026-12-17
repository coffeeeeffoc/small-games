import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import nodeTest from 'node:test';
import {
  isReviewedNightRetirement,
  nightRetirementHeadQueryPaths,
} from './night-retirement-scope.mjs';
import { incrementalPlan } from './incremental-validation.mjs';
import { loadGameCatalog, main } from './pages-test-scope.mjs';
import { reviewedSharedFileScopes } from './publication-scopes.mjs';
import { workspacePackages } from './validation-plan.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = 'baaae8d717559610df529aff43a0cb2a31961393';
const source = 'games/local/night-overwatch';
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' });
const tree = (ref) =>
  new Map(
    git('ls-tree', '-r', '-t', ref, '--', source)
      .trimEnd()
      .split('\n')
      .map((entry) => [entry.split('\t')[1], entry + '\n']),
  );
const before = tree(base);
const published = '0f95d5ab192213c146600b8af77e3ea5d2a1db7a';
const beforeMigration = [
  '312e39a39b9871cfa4ec0723c258ca13612c20f0',
  '9e5413fb176668ddd25268cfbd38b35fa924f09f',
  'dcc5d0ed24e1c2558e584d92f82ae8812e6afd85',
];
const candidate = git('rev-parse', 'HEAD').trim();
for (const head of new Set([
  published,
  ...beforeMigration,
  candidate,
  process.env.NIGHT_RETIREMENT_HEAD || candidate,
])) {
  const test = (name, fn) => nodeTest(head.slice(0, 8) + ': ' + name, fn);
  const after = tree(head);
  const queries = new Set(nightRetirementHeadQueryPaths());
  const changes = git(
    'diff',
    '--no-ext-diff',
    '--name-status',
    '--find-renames',
    '--diff-filter=DR',
    base,
    head,
    '--',
    source,
  )
    .trimEnd()
    .split('\n')
    .map((line) => {
      const [status, ...paths] = line.split('\t');
      return { status, paths };
    })
    .filter((change) => queries.has(change.paths[0]));
  const context = {
    baseCommit: base,
    standaloneGames: [{ id: 'night-overwatch', source }],
    gameSources: [source],
    readBaseEntry: (file) => before.get(file) ?? '',
    readHeadEntry: (file) => after.get(file) ?? '',
    headHasPath: (file) => after.has(file),
  };
  const accepts = (change, overrides = {}) =>
    isReviewedNightRetirement({ ...context, change, ...overrides });

  test('exact published baseline proves 19 Night deletions and 7 Git-inferred renames', () => {
    assert.equal(changes.length, 26);
    assert.equal(changes.filter((change) => change.status === 'D').length, 19);
    assert.equal(changes.filter((change) => change.status.startsWith('R')).length, 7);
    assert.equal(queries.size, 37);
    for (const change of changes) {
      assert(accepts(change), change.paths[0]);
      for (const file of change.paths) assert(queries.has(file), file);
    }
  });

  test('old bytes, mode, path and baseline must match; copied scope arrays confer no proof', () => {
    for (const change of changes) {
      const from = change.paths[0];
      for (const alter of [
        (entry) => entry.replace(/blob [a-f\d]{40}/, 'blob ' + '0'.repeat(40)),
        (entry) => entry.replace('100644', '100755'),
        (entry) => entry.replace(from, from + '.other'),
        () => '',
      ]) {
        assert.equal(
          accepts(change, {
            readBaseEntry: (file) =>
              file === from ? alter(context.readBaseEntry(file)) : context.readBaseEntry(file),
            fileScopes: new Map([[from, [source]]]),
            reviews: { [from]: { status: change.status, before: context.readBaseEntry(from) } },
          }),
          false,
          from,
        );
      }
      assert.equal(accepts(change, { baseCommit: head }), false, from);
    }
  });

  test('source resurrection, uncertain presence and any tree-read failure fail closed', () => {
    for (const change of changes) {
      const from = change.paths[0];
      for (const overrides of [
        { headHasPath: (file) => file === from || context.headHasPath(file) },
        { headHasPath: () => undefined },
        {
          readHeadEntry: (file) =>
            file === from ? context.readBaseEntry(file) : context.readHeadEntry(file),
        },
        ...['readBaseEntry', 'readHeadEntry', 'headHasPath'].map((key) => ({
          [key]: () => {
            throw new Error('tree unavailable');
          },
        })),
      ])
        assert.equal(accepts(change, overrides), false, from);
    }
  });

  test('rename status and destination cannot drift, disappear or pre-exist in the base', () => {
    for (const change of changes.filter((entry) => entry.status.startsWith('R'))) {
      const [from, to] = change.paths;
      for (const overrides of [
        { change: { ...change, status: 'R099' } },
        { change: { ...change, status: 'D', paths: [from] } },
        { change: { ...change, paths: [from, to + '.other'] } },
        {
          readBaseEntry: (file) =>
            file === to ? context.readHeadEntry(file) : context.readBaseEntry(file),
        },
        { headHasPath: (file) => file !== to && context.headHasPath(file) },
        { readHeadEntry: (file) => (file === to ? '' : context.readHeadEntry(file)) },
        { readHeadEntry: (file) => context.readHeadEntry(file).replace('100644', '100755') },
        {
          readHeadEntry: (file) =>
            context.readHeadEntry(file).replace(/blob [a-f\d]{40}/, 'blob ' + '0'.repeat(40)),
        },
        { readHeadEntry: (file) => context.readHeadEntry(file).replace(to, to + '.other') },
      ])
        assert.equal(accepts(change, overrides), false, from);
    }
  });

  test('unknown paths, extra paths, other statuses and missing or ambiguous identities are rejected', () => {
    for (const change of [
      undefined,
      { status: 'D', paths: [source + '/assets/scripts/Unknown.ts'] },
      { status: 'D', paths: ['toString'] },
      ...changes.flatMap((entry) => [
        { ...entry, status: 'M' },
        { ...entry, paths: [...entry.paths, source + '/extra'] },
      ]),
    ])
      assert.equal(accepts(change), false);
    for (const change of changes) {
      for (const overrides of [
        { standaloneGames: [] },
        { standaloneGames: [...context.standaloneGames, ...context.standaloneGames] },
        { standaloneGames: [{ id: 'different-game', source }] },
        { standaloneGames: [{ id: 'night-overwatch', source: 'games/local/other' }] },
        { gameSources: [] },
        { gameSources: [source, source] },
      ])
        assert.equal(accepts(change, overrides), false, change.paths[0]);
    }
  });

  test('only the exact helper and test paths schedule validation-tool checks', () => {
    const plan = (changedPaths) =>
      incrementalPlan({
        changedPaths,
        packages: [],
        games: [],
        readSource: () => '',
      });
    for (const file of [
      'scripts/night-retirement-scope.mjs',
      'scripts/night-retirement-scope.test.mjs',
    ])
      assert.equal(plan([file]).validation_tools, true);
    for (const file of [
      'scripts/night-retirement-scope-extra.mjs',
      'scripts/night-retirement-scope.extra.mjs',
      'scripts/night-retirement-scope.test.extra.mjs',
    ])
      assert.throws(() => plan([file]), /scope undefined/);
  });
}

// Replay historical diffs explicitly. In a dev push this saved CI baseline now
// requires the Creator migration anchor, which none of these old trees contains.
const compare = (head, env) =>
  main(
    {
      GITHUB_EVENT_NAME: 'push',
      VALIDATION_RISK_PLAN: 'true',
      PAGES_DIFF_HEAD: head,
      ...env,
    },
    root,
  );

function assertConsumers(result) {
  assert.equal(result.full, false);
  assert(result.game_sources.includes(source));
  assert(result.browser_ids.includes('night-overwatch'));
  assert(result.service_rule_sources.includes('services/runtime-api'));
  assert(result.game_services_checks);
  assert(result.identity_checks);
  assert(result.deployment_bundle_checks);
  assert(result.night_local_checks);
}

nodeTest('the published Night interval retains Runtime and all shared consumers', async () => {
  const result = await compare(published, { PAGES_DIFF_BASE: base });
  assert.equal(result.diff_base, base);
  assert.equal(result.diff_head, published);
  assert(result.game_ids.includes('night-overwatch'));
  assertConsumers(result);
});

// Check Night and the services it changed independently of the obsolete H5
// producers. Read the real diff and source bytes for each rename pairing.
for (const head of [...beforeMigration, candidate]) {
  nodeTest(head.slice(0, 8) + ': Night and service inputs retain all shared checks', async () => {
    const changedPaths = git(
      'diff',
      '--no-ext-diff',
      '--name-only',
      '-z',
      base,
      head,
      '--',
      source,
      'services/runtime-api/rules/night.mjs',
      'scripts/night-overwatch-selftest.mjs',
      'scripts/deployment-bundle.mjs',
      'platforms/competition/game-services.js',
    )
      .split('\0')
      .filter(Boolean);
    const packages = await workspacePackages(root);
    const { standaloneGames: games } = await loadGameCatalog(root);
    const readHead = (file) => git('show', head + ':' + file);
    const fileScopes = reviewedSharedFileScopes({
      changedPaths,
      packages,
      games,
      readHead,
      readBase: (file) => git('show', base + ':' + file),
    });
    assertConsumers(
      incrementalPlan({ changedPaths, packages, games, fileScopes, readSource: readHead }),
    );
  });
}

for (const head of beforeMigration) {
  nodeTest(
    head.slice(0, 8) + ': only the obsolete H5 producers block the accumulated diff',
    async () => {
      await assert.rejects(
        compare(head, { PAGES_DIFF_BASE: base }),
        /Incremental scope undefined for: platforms\/h5\/dev-mode\.d\.ts, platforms\/h5\/dev-mode\.js, scripts\/h5-build-type\.mjs\. Define affected consumers/,
      );
    },
  );
}

nodeTest('dev recovery retains both SHAs, Night and every browser consumer', async () => {
  const result = await compare(candidate, { GITHUB_REF_NAME: 'dev', PAGES_VALIDATED_BASE: base });
  assert.equal(result.diff_base, base);
  assert.equal(result.diff_head, candidate);
  assert(result.required && result.recovery && result.full && result.cocos && result.browser);
  assert(result.game_sources.includes(source));
  assert(result.game_ids.includes('night-overwatch'));
  assert.deepEqual(result.browser_ids, result.game_ids);
});
