import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { validateWorkspace } from './check-workspace-dependencies.mjs';

async function createWorkspace(packages) {
  const root = await mkdtemp(path.join(tmpdir(), 'small-games-boundaries-'));

  for (const workspacePackage of packages) {
    const packageRoot = path.join(root, workspacePackage.path);
    await mkdir(packageRoot, { recursive: true });
    await writeFile(
      path.join(packageRoot, 'package.json'),
      `${JSON.stringify(workspacePackage.manifest, null, 2)}\n`,
    );

    for (const [relativePath, source] of Object.entries(workspacePackage.files ?? {})) {
      const filePath = path.join(packageRoot, relativePath);
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, source);
    }
  }

  return root;
}

test('optional service configuration is restricted to the reviewed build and development tools', async (t) => {
  const root = await createWorkspace([
    ...['cops-robbers', 'cops-robbers-realtime'].map((game) => ({
      path: `games/local/${game}`,
      manifest: { name: game },
      files: {
        'scripts/build.mjs': "import '../../../../scripts/competition-h5-service.mjs';",
        'scripts/serve.mjs': "import '../../../../scripts/competition-h5-service.mjs';",
        'src/main.js': "import '../../../../scripts/competition-h5-service.mjs';",
      },
    })),
    {
      path: 'apps/shell-minigame',
      manifest: { name: '@coffeeeeffoc/shell-minigame' },
      files: {
        'scripts/nine-games-targets.mjs':
          "import '../../../scripts/competition-service-config.mjs';",
        'scripts/taptap-login.mjs': "import '../../../scripts/competition-service-config.mjs';",
        'src/main.js': "import '../../../scripts/competition-service-config.mjs';",
        'scripts/unknown.mjs': "import '../../../scripts/competition-service-config.mjs';",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 4);
  assert(
    violations.every(
      (item) =>
        item.code === 'cross-package-relative' &&
        /src\/main\.js|scripts\/unknown\.mjs/.test(item.message.replaceAll('\\', '/')),
    ),
  );
});

test('H5 advertising configuration permits only its two actual build-time callers', async (t) => {
  const root = await createWorkspace(
    ['cops-robbers', 'cops-robbers-realtime'].map((game) => ({
      path: `games/local/${game}`,
      manifest: { name: game },
      files: Object.fromEntries(
        ['scripts/ad-config.mjs', 'scripts/build.mjs', 'scripts/unknown.mjs', 'src/main.js'].map(
          (file) => [file, "import '../../../../scripts/h5-ad-config.mjs';"],
        ),
      ),
    })),
  );
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 6);
  assert(violations.every((item) => item.code === 'cross-package-relative'));
  assert.deepEqual(
    violations.map((item) => item.message.replaceAll('\\', '/').split(' imports ')[0]).sort(),
    [
      'games/local/cops-robbers/scripts/build.mjs',
      'games/local/cops-robbers/scripts/unknown.mjs',
      'games/local/cops-robbers/src/main.js',
      'games/local/cops-robbers-realtime/scripts/ad-config.mjs',
      'games/local/cops-robbers-realtime/scripts/unknown.mjs',
      'games/local/cops-robbers-realtime/src/main.js',
    ].sort(),
  );
});

test('chase acceptance helpers permit exact public tools without granting adjacent or runtime callers', async (t) => {
  const root = await createWorkspace(
    [
      ['cops-robbers', 'scripts/check-ad-core.mjs', ['platforms/h5/platform-ads.js']],
      [
        'cops-robbers-realtime',
        'tests/security-release.test.mjs',
        ['scripts/build-games.mjs', 'scripts/h5-ad-config.mjs'],
      ],
    ].map(([game, caller, imports]) => {
      const source = imports.map((target) => `import '../../../../${target}';`).join('\n');
      return {
        path: `games/local/${game}`,
        manifest: { name: game },
        files: { [caller]: source, 'tests/other.mjs': source, 'src/main.js': source },
      };
    }),
  );
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 6);
  assert(
    violations.every(
      (item) =>
        item.code === 'cross-package-relative' &&
        /(?:tests\/other\.mjs|src\/main\.js) imports /.test(item.message.replaceAll('\\', '/')),
    ),
  );
});

test('admin CSP shares only its build and browser fixture callers; adjacent and runtime imports stay forbidden', async (t) => {
  const root = await createWorkspace([
    {
      path: 'apps/admin-web',
      manifest: { name: '@coffeeeeffoc/admin-web' },
      files: {
        'vite.config.ts': "import '../../scripts/admin-csp.mjs';",
        'tests/browser.mjs': "import '../../../scripts/admin-caddy-fixture.mjs';",
        'tests/other.mjs': "import '../../../scripts/admin-caddy-fixture.mjs';",
        'src/main.ts': "import '../../../scripts/admin-csp.mjs';",
        'src/fixture.ts': "import '../../../scripts/admin-caddy-fixture.mjs';",
        'vite.other.ts': "import '../../scripts/admin-csp.mjs';",
      },
    },
    {
      path: 'services/management-api',
      manifest: { name: '@coffeeeeffoc/management-api' },
      files: {
        'src/main.ts': "import '../../runtime-api/dist/competition/control.js';",
        'tests/control-runtime-postgres.mjs':
          "import '../../runtime-api/dist/competition/auth.js';",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 6);
  assert(violations.every((item) => item.code === 'cross-package-relative'));
  assert.deepEqual(
    violations.map((item) => item.message.replaceAll('\\', '/').split(' imports ')[0]).sort(),
    [
      'apps/admin-web/tests/other.mjs',
      'apps/admin-web/src/main.ts',
      'apps/admin-web/src/fixture.ts',
      'apps/admin-web/vite.other.ts',
      'services/management-api/src/main.ts',
      'services/management-api/tests/control-runtime-postgres.mjs',
    ].sort(),
  );
});

test('allows workspace dependencies through declared public exports', async (t) => {
  const root = await createWorkspace([
    {
      path: 'packages/contract',
      manifest: {
        name: '@coffeeeeffoc/game-contract',
        exports: { '.': './src/index.ts', './testing': './src/testing.ts' },
      },
      files: { 'src/index.ts': 'export const version = 1;\n' },
    },
    {
      path: 'games/local/game-demo',
      manifest: {
        name: '@coffeeeeffoc/game-demo',
        coffeeeeffoc: { role: 'game' },
        dependencies: { '@coffeeeeffoc/game-contract': 'workspace:*' },
      },
      files: {
        'src/index.ts': "import { version } from '@coffeeeeffoc/game-contract';\nvoid version;\n",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));

  assert.deepEqual(await validateWorkspace(root), []);
});

test('rejects private subpath and cross-package relative imports', async (t) => {
  const root = await createWorkspace([
    {
      path: 'packages/contract',
      manifest: {
        name: '@coffeeeeffoc/game-contract',
        exports: {
          '.': './src/index.ts',
          './src/internal/secret': './src/internal/secret.ts',
        },
      },
      files: { 'src/internal/secret.ts': 'export const secret = true;\n' },
    },
    {
      path: 'games/local/game-demo',
      manifest: {
        name: '@coffeeeeffoc/game-demo',
        coffeeeeffoc: { role: 'game' },
        dependencies: { '@coffeeeeffoc/game-contract': 'workspace:*' },
      },
      files: {
        'src/private.ts': "import '@coffeeeeffoc/game-contract/src/internal/secret';\n",
        'src/relative.ts': "import '../../../packages/contract/src/internal/secret';\n",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));

  const violations = await validateWorkspace(root);
  assert.equal(violations.filter((violation) => violation.code === 'internal-import').length, 1);
  assert.equal(
    violations.filter((violation) => violation.code === 'cross-package-relative').length,
    1,
  );
});

test('carrom authority reuses only its pure core; adjacent and reverse imports remain forbidden', async (t) => {
  const root = await createWorkspace([
    {
      path: 'services/runtime-api',
      manifest: { name: '@coffeeeeffoc/runtime-api' },
      files: {
        'rules/carrom.mjs': "import '../../../games/local/carrom-club/src/core.mjs';\n",
        'rules/unreviewed.mjs': "import '../../../games/local/carrom-club/src/core.mjs';\n",
        'src/app.ts': "import '../../../games/local/carrom-club/src/main.mjs';\n",
      },
    },
    {
      path: 'games/local/carrom-club',
      manifest: { name: '@coffeeeeffoc/carrom-club' },
      files: {
        'src/core.mjs': 'export const physics = true;\n',
        'src/main.mjs': "import '../../../../services/runtime-api/rules/carrom.mjs';\n",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 3);
  assert.ok(violations.every((entry) => entry.code === 'cross-package-relative'));
  assert.ok(violations.some((entry) => entry.message.includes('unreviewed.mjs')));
  assert.ok(violations.some((entry) => entry.message.includes('app.ts')));
  assert.ok(violations.some((entry) => entry.message.includes('main.mjs')));
});

test('only reviewed H5 entries and the share-handler contract can import the public publishing adapter', async (t) => {
  const entries = [
    ['game-moss-garden', 'src/web.ts'],
    ['fold-the-world', 'src/main.ts'],
    ['homebound-station', 'src/main.ts'],
    ['wulong-city', 'tests/game.test.mjs'],
  ];
  const root = await createWorkspace(
    entries.map(([game, entry]) => ({
      path: `games/local/${game}`,
      manifest: { name: `@coffeeeeffoc/${game}` },
      files: {
        [entry]: "import '../../../../platforms/h5/publishing.js';\n",
        'src/core.ts': "import '../../../../platforms/h5/publishing.js';\n",
        'src/native.ts': "import '../../../../platforms/h5/publishing.js';\n",
        'src/extra.ts': "import '../../../../platforms/h5/private.js';\n",
        'tests/other.test.mjs': "import '../../../../platforms/h5/publishing.js';\n",
      },
    })),
  );
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, entries.length * 4);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
  for (const [game, entry] of entries)
    assert(!violations.some((violation) => violation.message.includes(`${game}/${entry}`)));
});

test('allows only exact shared competition rule edges, never game runtime service imports', async (t) => {
  const root = await createWorkspace([
    {
      path: 'services/runtime-api',
      manifest: { name: '@coffeeeeffoc/runtime-api' },
      files: {
        'rules/cops.mjs': "import '../../../games/local/cops-robbers/src/duel.js';\n",
        'rules/other.mjs': "import '../../../games/local/cops-robbers/src/duel.js';\n",
      },
    },
    {
      path: 'games/local/cops-robbers',
      manifest: { name: 'cops-robbers' },
      files: {
        'src/duel.js': 'export const duel = true;\n',
        'scripts/check-ranking.mjs': "import '../../../../services/runtime-api/rules/cops.mjs';\n",
        'scripts/check-viewport-layout.mjs':
          "import '../../../../services/runtime-api/rules/cops.mjs';\n",
        'scripts/check-viewport-layout-extra.mjs':
          "import '../../../../services/runtime-api/rules/cops.mjs';\n",
        'src/main.js': "import '../../../../services/runtime-api/rules/cops.mjs';\n",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 3);
  assert.ok(violations.every((entry) => entry.code === 'cross-package-relative'));
  assert.ok(violations.some((entry) => entry.message.includes('other.mjs')));
  assert.ok(violations.some((entry) => entry.message.includes('check-viewport-layout-extra.mjs')));
  assert.ok(violations.some((entry) => entry.message.includes('main.js')));
});

test('Night storage manifest is restricted to four artifact and staging callers', async (t) => {
  const manifest = 'platforms/competition/night-storage/manifest.mjs';
  const root = await createWorkspace([
    {
      path: 'games/local/night-overwatch',
      manifest: { name: '@coffeeeeffoc/night-overwatch' },
      files: Object.fromEntries(
        ['scripts/artifact.mjs', 'tests/artifact.test.ts'].map((file) => [
          file,
          `import '../../../../${manifest}';`,
        ]),
      ),
    },
    {
      path: 'apps/shell-minigame',
      manifest: { name: '@coffeeeeffoc/shell-minigame' },
      files: Object.fromEntries(
        ['scripts/night-native-project.mjs', 'scripts/night-native-project.test.mjs'].map(
          (file) => [file, `import '../../../${manifest}';`],
        ),
      ),
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  assert.deepEqual(await validateWorkspace(root), []);
  const rejected = {
    'games/local/night-overwatch/scripts/other.mjs': `import '../../../../${manifest}';`,
    'games/local/night-overwatch/assets/scripts/main.ts': `import '../../../../../${manifest}';`,
    'apps/shell-minigame/scripts/other.mjs': `import '../../../${manifest}';`,
    'games/local/night-overwatch/scripts/artifact.mjs':
      "import '../../../../platforms/competition/night-storage/runtime.mjs';",
    'apps/shell-minigame/scripts/night-native-project.mjs':
      "import '../../../platforms/competition/night-storage/runtime.mjs';",
  };
  for (const [relative, source] of Object.entries(rejected)) {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, source);
  }
  const violations = await validateWorkspace(root);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
  assert.deepEqual(
    violations.map((entry) => entry.message.replaceAll('\\', '/').split(' imports ')[0]).sort(),
    Object.keys(rejected).sort(),
  );
});

test('Night browser acceptance imports only its exact Runtime fixture tool', async (t) => {
  const fixtureImport = "import '../../../../scripts/h5-taptap-runtime.mjs';\n";
  const root = await createWorkspace([
    {
      path: 'games/local/night-overwatch',
      manifest: { name: '@coffeeeeffoc/night-overwatch' },
      files: Object.fromEntries(
        [
          'chat-live-browser',
          'indexeddb-browser',
          'settlement-live-browser',
          'presence-browser',
        ].map((name) => [`tests/${name}.mjs`, fixtureImport]),
      ),
    },
    {
      path: 'games/local/other-game',
      manifest: { name: '@coffeeeeffoc/other-game' },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  assert.deepEqual(await validateWorkspace(root), []);
  const rejected = {
    'games/local/night-overwatch/tests/chat-live-browser.mjs':
      fixtureImport + "import '../../../../scripts/h5-taptap-build.mjs';\n",
    'games/local/night-overwatch/tests/chat-other-browser.mjs': fixtureImport,
    'games/local/night-overwatch/assets/scripts/main.ts':
      "import '../../../../../scripts/h5-taptap-runtime.mjs';\n",
    'games/local/other-game/tests/chat-live-browser.mjs': fixtureImport,
  };
  for (const [relative, source] of Object.entries(rejected)) {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, source);
  }
  const violations = await validateWorkspace(root);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
  assert.deepEqual(
    violations.map((entry) => entry.message.replaceAll('\\', '/').split(' imports ')[0]).sort(),
    Object.keys(rejected).sort(),
  );
});

test('Bilibili shares manifest and Creator tools only between the exact build scripts', async (t) => {
  const manifest = "import '../../../../platforms/bilibili/build.mjs';";
  const tools = [
    '../creator-club/build.mjs',
    '../creator-club/stage.mjs',
    '../../games/local/bullet-garden/scripts/prepare.mjs',
    '../../games/local/carding-car/scripts/cocos-branding.mjs',
    '../../games/local/carding-car/scripts/prepare-art.mjs',
    '../../games/local/carding-car/scripts/toolchain.mjs',
    '../../games/local/carrom-club/scripts/creator-project.mjs',
  ];
  const imports = tools.map((file) => `import '${file}';`).join('\n');
  const root = await createWorkspace([
    ...['cage-rescue', 'carrom-club', 'letters-words2'].map((game) => ({
      path: 'games/local/' + game,
      manifest: { name: game },
      files: {
        [game === 'carrom-club' ? 'scripts/build-platform.mjs' : 'native/build.mjs']: manifest,
        'src/main.js': manifest,
        'scripts/other.mjs': manifest,
      },
    })),
    {
      path: 'platforms/bilibili',
      manifest: { name: '@coffeeeeffoc/platform-bilibili' },
      files: {
        'creator.mjs': imports + "\nimport '../creator-club/other.mjs';",
        'other.mjs': imports,
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const issues = await validateWorkspace(root);
  assert(issues.every((item) => item.code === 'cross-package-relative'));
  assert.equal(issues.length, 6 + tools.length + 1);
  for (const { message } of issues)
    assert.match(
      message.replaceAll('\\', '/'),
      /(?:src\/main\.js|scripts\/other\.mjs|bilibili\/other\.mjs) imports |creator\.mjs imports .*creator-club\/other\.mjs$/,
    );
});

test('allows shared Creator tooling only in declared build scripts', async (t) => {
  const root = await createWorkspace([
    {
      path: 'games/local/night-overwatch',
      manifest: { name: '@coffeeeeffoc/night-overwatch' },
      files: {
        'scripts/build.mjs': "import '../../carding-car/scripts/toolchain.mjs';\n",
        'scripts/typecheck.mjs': "import '../../carding-car/scripts/toolchain.mjs';\n",
        'scripts/build-native.mjs':
          "import '../../carding-car/scripts/toolchain.mjs';\nimport '../../carding-car/scripts/native-targets.mjs';\nimport '../../carding-car/scripts/clear-output.mjs';\n",
        'assets/scripts/native.ts': "import '../../../carding-car/scripts/native-targets.mjs';\n",
        'scripts/other.mjs': "import '../../carding-car/scripts/toolchain.mjs';\n",
        'assets/scripts/main.ts': "import '../../../carding-car/scripts/toolchain.mjs';\n",
        'test-results/capture.mjs': "import '../../../apps/shell-web/internal.js';\n",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 3);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
  assert(violations.some((entry) => entry.message.includes('other.mjs')));
  assert(violations.some((entry) => entry.message.includes('main.ts')));
  assert(violations.some((entry) => entry.message.includes('native.ts')));
});

test('Tianxia admits exact Creator imports and finite hash URLs, rejecting adjacent runtime and resources', async (t) => {
  const root = await createWorkspace([
    {
      path: 'games/local/tianxia-chalu',
      manifest: { name: '@coffeeeeffoc/tianxia-chalu' },
      files: {
        'scripts/build.mjs':
          "import '../../carding-car/scripts/toolchain.mjs';\nimport '../../carding-car/scripts/cocos-branding.mjs';",
        'scripts/typecheck.mjs':
          "import '../../carding-car/scripts/toolchain.mjs';\nconst pkg = new URL('../../carding-car/package.json', import.meta.url);",
        'scripts/artifact.mjs':
          "for (const file of ['toolchain.mjs', 'native-targets.mjs', 'clear-output.mjs', 'cocos-branding.mjs']) readFile(new URL('../../carding-car/scripts/' + file, import.meta.url));",
        'scripts/other.mjs': "import '../../carding-car/scripts/toolchain.mjs';",
        'scripts/other-url.mjs':
          "readFile(new URL('../../carding-car/scripts/toolchain.mjs', import.meta.url));",
        'assets/scripts/main.ts': "import '../../../carding-car/scripts/cocos-branding.mjs';",
        'assets/scripts/url.ts':
          "readFile(new URL('../../../carding-car/package.json', import.meta.url));",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const result = await validateWorkspace(root);
  assert.equal(result.length, 4);
  assert(result.every((entry) => entry.code === 'cross-package-relative'));
  for (const bad of [
    "for (const file of ['toolchain.mjs', 'runtime.mjs']) readFile(new URL('../../carding-car/scripts/' + file, import.meta.url));",
    "readFile(new URL('../../carding-car/scripts/' + unknown, import.meta.url));",
    "readFile(new URL('../../carding-car/private.mjs', import.meta.url));",
  ]) {
    await writeFile(path.join(root, 'games/local/tianxia-chalu/scripts/artifact.mjs'), bad);
    assert.equal((await validateWorkspace(root)).length, 5);
  }
});

test('current Tianxia Creator build, typecheck and source hash scripts use only the reviewed edges', async (t) => {
  const files = {};
  for (const name of ['build', 'typecheck', 'artifact']) {
    const entry = `scripts/${name}.mjs`;
    files[entry] = await readFile(
      new URL(`../games/local/tianxia-chalu/${entry}`, import.meta.url),
      'utf8',
    );
  }
  const root = await createWorkspace([
    { path: 'games/local/tianxia-chalu', manifest: { name: '@coffeeeeffoc/tianxia-chalu' }, files },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  assert.deepEqual(await validateWorkspace(root), []);
});

test('only the Tianxia service browser test can verify the game source hash', async (t) => {
  const dependency =
    "import { sourceHash } from '../../../games/local/tianxia-chalu/scripts/artifact.mjs';";
  const root = await createWorkspace([
    {
      path: 'services/tianxia-server',
      manifest: { name: '@coffeeeeffoc/tianxia-server' },
      files: {
        'tests/browser.mjs': dependency,
        'tests/browser-extra.mjs': dependency,
        'src/main.mjs': dependency,
        'tests/other.mjs': dependency.replace('artifact.mjs', 'build.mjs'),
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const failures = await validateWorkspace(root);
  assert.equal(failures.length, 3);
  assert(failures.every((entry) => entry.code === 'cross-package-relative'));
  assert(!failures.some((entry) => /tests[/\\]browser\.mjs/.test(entry.message)));
  await writeFile(
    path.join(root, 'services/tianxia-server/tests/browser.mjs'),
    dependency.replace('artifact.mjs', 'build.mjs'),
  );
  assert.equal((await validateWorkspace(root)).length, 4);
});

test('TapTap acceptance reuses only three exact fixture edges, never runtime or adjacent scripts', async (t) => {
  const imports = ['tests/native-sdk-fixture.mjs', 'tests/native-test-actions.mjs', 'library.js']
    .map((file) => `import '../../../games/local/letters-words2/${file}';\n`)
    .join('');
  const root = await createWorkspace([
    {
      path: 'apps/shell-minigame',
      manifest: { name: '@coffeeeeffoc/shell-minigame' },
      files: {
        'scripts/taptap-smoke.mjs':
          imports +
          "import '../../../games/local/letters-words2/tests/other-fixture.mjs';\n" +
          "import '../../../games/local/merge-front/library.js';\n",
        'scripts/taptap-smoke-extra.mjs': imports,
        'src/runtime.mjs': imports,
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 8);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
  const smoke = violations.filter((entry) =>
    entry.message.replaceAll('\\', '/').startsWith('apps/shell-minigame/scripts/taptap-smoke.mjs '),
  );
  assert.equal(smoke.length, 2);
  assert(smoke.some((entry) => entry.message.includes('other-fixture.mjs')));
  assert(smoke.some((entry) => entry.message.includes('merge-front/library.js')));
  for (const file of ['scripts/taptap-smoke-extra.mjs', 'src/runtime.mjs'])
    assert.equal(
      violations.filter((entry) => entry.message.replaceAll('\\', '/').includes(file)).length,
      3,
    );
});

test('requires an explicit root export', async (t) => {
  const root = await createWorkspace([
    {
      path: 'packages/hidden',
      manifest: { name: '@coffeeeeffoc/hidden' },
      files: { 'src/index.ts': 'export const hidden = true;\n' },
    },
    {
      path: 'apps/web-shell',
      manifest: {
        name: '@coffeeeeffoc/web-shell',
        coffeeeeffoc: { role: 'shell' },
        dependencies: { '@coffeeeeffoc/hidden': 'workspace:*' },
      },
      files: { 'src/index.ts': "import '@coffeeeeffoc/hidden';\n" },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));

  const violations = await validateWorkspace(root);
  assert.equal(violations.filter((violation) => violation.code === 'private-export').length, 1);
});

test('discovers platform packages and keeps games independent of platform adapters', async (t) => {
  const root = await createWorkspace([
    {
      path: 'platforms/wechat',
      manifest: {
        name: '@coffeeeeffoc/platform-wechat',
        exports: { '.': './src/index.ts', './build': './build.mjs' },
      },
      files: { 'src/index.ts': "import '../../../packages/private/src/index.ts';\n" },
    },
    {
      path: 'games/local/game-demo',
      manifest: {
        name: '@coffeeeeffoc/game-demo',
        dependencies: { '@coffeeeeffoc/platform-wechat': 'workspace:*' },
      },
      files: { 'src/index.ts': "import '@coffeeeeffoc/platform-wechat';\n" },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.ok(violations.some((violation) => violation.code === 'game-layer'));
  assert.ok(
    violations.some(
      (violation) =>
        violation.code === 'cross-package-relative' && violation.message.includes('platforms'),
    ),
  );
});

test('rejects game dependencies on shells and services', async (t) => {
  const root = await createWorkspace([
    {
      path: 'apps/web-shell',
      manifest: {
        name: '@coffeeeeffoc/web-shell',
        coffeeeeffoc: { role: 'shell' },
      },
    },
    {
      path: 'services/runtime',
      manifest: {
        name: '@coffeeeeffoc/runtime-service',
        coffeeeeffoc: { role: 'service' },
      },
    },
    {
      path: 'games/submodules/independent-game',
      manifest: {
        name: '@coffeeeeffoc/independent-game',
        dependencies: {
          '@coffeeeeffoc/runtime-service': 'workspace:*',
          '@coffeeeeffoc/web-shell': 'workspace:*',
        },
      },
      files: { 'src/index.ts': "import '@coffeeeeffoc/web-shell';\n" },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));

  const violations = await validateWorkspace(root);
  assert.equal(violations.filter((violation) => violation.code === 'game-layer').length, 3);
});

test('reports the complete workspace dependency cycle', async (t) => {
  const root = await createWorkspace([
    {
      path: 'packages/a',
      manifest: {
        name: '@coffeeeeffoc/a',
        dependencies: { '@coffeeeeffoc/b': 'workspace:*' },
      },
    },
    {
      path: 'packages/b',
      manifest: {
        name: '@coffeeeeffoc/b',
        dependencies: { '@coffeeeeffoc/c': 'workspace:*' },
      },
    },
    {
      path: 'packages/c',
      manifest: {
        name: '@coffeeeeffoc/c',
        dependencies: { '@coffeeeeffoc/a': 'workspace:*' },
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));

  const violations = await validateWorkspace(root);
  assert.deepEqual(
    violations.filter((violation) => violation.code === 'dependency-cycle'),
    [
      {
        code: 'dependency-cycle',
        message:
          'Workspace dependency cycle: @coffeeeeffoc/a -> @coffeeeeffoc/b -> @coffeeeeffoc/c -> @coffeeeeffoc/a',
      },
    ],
  );
});

test('ranked authority may import only the reviewed pure rescue and tower inputs', async (t) => {
  const root = await createWorkspace([
    {
      path: 'services/runtime-api',
      manifest: { name: '@coffeeeeffoc/runtime-api' },
      files: {
        'rules/ranked-games.mjs':
          "import '../../../games/local/cage-rescue/src/core.mjs';\nimport '../../../games/local/tower-brake/engine.mjs';\nimport '../../../games/local/tower-brake/levels.mjs';\n",
        'rules/unreviewed.mjs': "import '../../../games/local/tower-brake/engine.mjs';\n",
        'src/app.ts': "import '../../../games/local/cage-rescue/src/main.mjs';\n",
      },
    },
    {
      path: 'games/local/cage-rescue',
      manifest: { name: '@coffeeeeffoc/cage-rescue' },
      files: {
        'src/core.mjs': 'export const core = true;',
        'src/main.mjs': "import '../../../../services/runtime-api/rules/ranked-games.mjs';",
      },
    },
    {
      path: 'games/local/tower-brake',
      manifest: { name: '@coffeeeeffoc/tower-brake' },
      files: {
        'engine.mjs': 'export const engine = true;',
        'levels.mjs': 'export const levels = [];',
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 3);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
});

test('identity fixtures reuse exact implementations without opening runtime or adjacent imports', async (t) => {
  const root = await createWorkspace([
    {
      path: 'apps/shell-minigame',
      manifest: { name: '@coffeeeeffoc/shell-minigame' },
      files: Object.fromEntries(
        ['scripts/taptap-login.test.mjs', 'scripts/unknown.test.mjs', 'src/main.js'].map((file) => [
          file,
          "import '../../../platforms/competition/client.js';",
        ]),
      ),
    },
    {
      path: 'games/local/place-and-clear',
      manifest: { name: '@coffeeeeffoc/place-and-clear' },
      files: Object.fromEntries(
        ['tests/online.browser.mjs', 'tests/unknown.browser.mjs', 'src/main.js'].map((file) => [
          file,
          "import '../../../../services/runtime-api/dist/competition/identity-store.js';",
        ]),
      ),
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 4);
  assert(
    violations.every(
      (item) => item.code === 'cross-package-relative' && /unknown|src.main/.test(item.message),
    ),
  );
});

test('Nullrange flight deck may reuse only the shared sortie browser fixture', async (t) => {
  const root = await createWorkspace([
    {
      path: 'games/local/vibeJam-myself-nullrange',
      manifest: { name: 'null-range-mobile-cn' },
      files: {
        'tests/flight-deck.browser.mjs':
          "import '../../../../scripts/sortie-browser.mjs';\nimport '../../../../scripts/sortie-integration.mjs';",
        'tests/other.mjs': "import '../../../../scripts/sortie-browser.mjs';",
        'assets/scripts/main.ts': "import '../../../../../scripts/sortie-browser.mjs';",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 3);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
  assert(violations.every((entry) => /integration|other|main/.test(entry.message)));
});

test('Nullrange Creator reuse allows build tools but rejects test, adjacent and runtime imports', async (t) => {
  const root = await createWorkspace([
    {
      path: 'games/local/vibeJam-myself-nullrange',
      manifest: { name: 'null-range-mobile-cn' },
      files: {
        'scripts/build.mjs':
          "import '../../carding-car/scripts/toolchain.mjs';\nimport '../../carding-car/scripts/cocos-branding.mjs';",
        'scripts/typecheck.mjs': "import '../../carding-car/scripts/toolchain.mjs';",
        'tests/artifact.test.mjs': "import '../../carding-car/scripts/toolchain.mjs';",
        'scripts/other.mjs': "import '../../carding-car/scripts/toolchain.mjs';",
        'assets/scripts/main.ts': "import '../../../carding-car/scripts/toolchain.mjs';",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 3);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
  assert(violations.every((entry) => /artifact|other|main/.test(entry.message)));
});

test('homebound Creator reuse is limited to the declared build and typecheck tools', async (t) => {
  const root = await createWorkspace([
    {
      path: 'games/local/homebound-station',
      manifest: { name: '@coffeeeeffoc/homebound-station' },
      files: {
        'scripts/build.mjs':
          "import '../../carding-car/scripts/toolchain.mjs';\nimport '../../carding-car/scripts/cocos-branding.mjs';\nimport '../../../../scripts/h5-ad-config.mjs';\n",
        'scripts/typecheck.mjs': "import '../../carding-car/scripts/toolchain.mjs';\n",
        'scripts/other.mjs': "import '../../carding-car/scripts/toolchain.mjs';\n",
        'assets/scripts/main.ts': "import '../../../carding-car/scripts/toolchain.mjs';\n",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 2);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
});

test('Tap target configuration permits the public build configuration without opening runtime or adjacent imports', async (t) => {
  const root = await createWorkspace([
    {
      path: 'apps/shell-minigame',
      manifest: { name: '@coffeeeeffoc/shell-minigame' },
      files: {
        'scripts/taptap-targets.mjs':
          "import '../../../platforms/publication-config.mjs';\nimport '../../../platforms/unknown.mjs';",
        'scripts/unknown.mjs': "import '../../../platforms/publication-config.mjs';",
        'src/main.js': "import '../../../platforms/publication-config.mjs';",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 3);
  assert(violations.every((entry) => entry.code === 'cross-package-relative'));
  assert(
    violations.some((entry) =>
      /taptap-targets.*platforms\/unknown/.test(entry.message.replaceAll('\\', '/')),
    ),
  );
});

test('Creator game adapters consume only their explicit presentation ports', async (t) => {
  const root = await createWorkspace([
    {
      path: 'games/local/cops-robbers',
      manifest: { name: 'cops-robbers' },
      files: {
        'creator/Game.ts': "import type {Club} from '../../../../platforms/creator-club/src/Club';",
        'creator/Board.ts': "import {area} from '../../../../platforms/creator-club/src/Layout';",
        'creator/unreviewed.ts': "import '../../../../platforms/creator-club/src/Layout';",
        'src/outputs/cheat.ts':
          "import '../../../../../services/runtime-api/src/competition/store';",
        'outputs/run.mjs': "import '../../../../scripts/fixture.mjs';",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 2);
  assert(violations.some((v) => v.message.includes('unreviewed.ts')));
  assert(violations.some((v) => v.message.includes('cheat.ts')));
});

test('courtyard presentation only imports its three reviewed Creator modules', async (t) => {
  const root = await createWorkspace([
    {
      path: 'games/local/courtyard-chess',
      manifest: { name: '@coffeeeeffoc/courtyard-chess' },
      files: {
        'creator/Summer.ts': ['Host', 'Layout', 'Paint', 'Club']
          .map((name) => `import '../../../../platforms/creator-club/src/${name}';`)
          .join('\n'),
        'creator/Other.ts': "import '../../../../platforms/creator-club/src/Host';",
      },
    },
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));
  const violations = await validateWorkspace(root);
  assert.equal(violations.length, 2);
  assert(violations.every((v) => v.code === 'cross-package-relative'));
  assert(violations.some((v) => /Summer\.ts.*Club/.test(v.message)));
  assert(violations.some((v) => /Other\.ts.*Host/.test(v.message)));
});
