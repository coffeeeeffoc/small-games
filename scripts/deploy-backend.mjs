import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';
import { mkdir, cp, lstat, realpath, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { root, loadConfig, fileHashes } from './company-deployment.mjs';
import { childEnvironment, sshArguments } from './deploy-admin.mjs';
import { selectedBackendBuildCommands, backendPackages } from './backend-build.mjs';
import { prepareSelectedBackend } from './deployment-bundle.mjs';
import { deploymentCommand } from './deployment-progress.mjs';
import { pnpmInvocation } from './validate-push.mjs';
import { releaseVersion } from './night-build-version.mjs';
import { backendDeploymentSchema } from '../packages/service-kit/src/backend-deployment.ts';

const allowed = ['runtime', 'kart', 'tianxia'],
  remoteRoot = '/opt/small-games/backend-updates';
export function backendRunnerInput(source, authoritySource, mode, payload) {
  assert(['--check', '--execute', '--rollback'].includes(mode), 'ARGUMENTS');
  const body = JSON.stringify(payload);
  assert(Buffer.byteLength(body) <= 8192, 'ARGUMENTS');
  const base64 = (value) => Buffer.from(value, 'utf8').toString('base64');
  return [
    'import base64,json,types',
    "helper={'__name__':'image_authority_reviewed'}",
    `exec(compile(base64.b64decode('${base64(authoritySource)}'),'image-authority-reviewed','exec'),helper)`,
    "ns={'__name__':'backend_reviewed'}",
    `exec(compile(base64.b64decode('${base64(source)}'),'backend-current-runner','exec'),ns)`,
    "ns['IMAGE_AUTHORITY']=types.SimpleNamespace(**helper)",
    `ns['entry'](${JSON.stringify([mode])},json.loads(base64.b64decode('${base64(body)}')))`,
    '',
  ].join('\n');
}
export function backendInput(args) {
  const { values } = parseArgs({
    args,
    options: {
      services: { type: 'string' },
      version: { type: 'string' },
      prepare: { type: 'boolean' },
      check: { type: 'boolean' },
      rollback: { type: 'string' },
      'platform-config-file': { type: 'string' },
      'retain-idle-night': { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) return { mode: 'help' };
  const services = (values.services ?? '').split(',');
  assert(
    services.length &&
      new Set(services).size === services.length &&
      services.every((name) => allowed.includes(name)),
    'BACKEND_SELECTION',
  );
  assert([values.prepare, values.check, values.rollback].filter(Boolean).length <= 1, 'ARGUMENTS');
  if (values.rollback) assert(/^[a-z0-9-]{1,100}$/.test(values.rollback), 'ARGUMENTS');
  if (values['retain-idle-night'])
    assert(
      values.services === 'runtime' &&
        !values.check &&
        !values.prepare &&
        values['platform-config-file'] === undefined,
      'ARGUMENTS',
    );
  if (!values.check && !values.rollback) {
    try {
      releaseVersion(values.version);
    } catch {
      throw Error('BACKEND_VERSION');
    }
  } else assert(values.version === undefined, 'ARGUMENTS');
  if (values['platform-config-file'] !== undefined)
    assert(
      values['platform-config-file'].trim() &&
        services.includes('runtime') &&
        !values.prepare &&
        !values.check &&
        !values.rollback,
      'ARGUMENTS',
    );
  return {
    mode: values.prepare
      ? 'prepare'
      : values.check
        ? 'check'
        : values.rollback
          ? 'rollback'
          : 'execute',
    services,
    ...(values['retain-idle-night'] ? { retainIdleNight: true } : {}),
    ...(!values.check && !values.rollback ? { backendVersion: values.version } : {}),
    release: values.rollback,
    ...(values['platform-config-file']
      ? { platformConfigFile: values['platform-config-file'] }
      : {}),
  };
}
export function platformConfiguration(text) {
  try {
    const value = JSON.parse(text);
    assert(value && !Array.isArray(value) && typeof value === 'object');
    assert.deepEqual(Object.keys(value).sort(), ['appId', 'games', 'platform', 'secret']);
    assert(['wechat', 'bilibili', 'douyin', 'kuaishou', 'taptap'].includes(value.platform));
    assert(typeof value.appId === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(value.appId));
    assert(typeof value.secret === 'string' && /^[\x21-\x7e]{16,512}$/.test(value.secret));
    assert(Array.isArray(value.games) && value.games.length > 0 && value.games.length <= 32);
    assert(new Set(value.games).size === value.games.length);
    assert(
      value.games.every(
        (game) => typeof game === 'string' && /^[a-zA-Z][a-zA-Z0-9-]{0,99}$/.test(game),
      ),
    );
    return value;
  } catch {
    throw Error('PLATFORM_CONFIG');
  }
}
export async function readPlatformConfiguration(file, workspace = root) {
  try {
    const info = await lstat(file);
    assert(info.isFile() && info.nlink === 1 && info.size <= 8192);
    const location = await realpath(file),
      base = await realpath(workspace);
    const relative = path.relative(base, location);
    const external =
      path.isAbsolute(relative) || relative === '..' || relative.startsWith('..' + path.sep);
    // Only root-local ignored env files are allowed inside the checkout; build trees are copied recursively.
    assert(
      external ||
        (path.dirname(location) === base && /^\.env\..+\.local$/.test(path.basename(location))),
    );
    return platformConfiguration(await readFile(file, 'utf8'));
  } catch {
    throw Error('PLATFORM_CONFIG');
  }
}
export function backendDockerfile(services, { backendVersion, head, nightRules } = {}) {
  assert(services.length && services.every((name) => allowed.includes(name)), 'BACKEND_SELECTION');
  releaseVersion(backendVersion);
  assert(/^[a-f0-9]{40}$/.test(head), 'SOURCE');
  const labels = {
    'io.small-games.backend-version': backendVersion,
    'org.opencontainers.image.revision': head,
  };
  for (const [kind, version] of Object.entries(nightRules ?? {})) {
    assert(
      ['ranked', 'multiplayer'].includes(kind) && /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(version),
      'SOURCE',
    );
    labels['io.small-games.night-' + kind] = version;
  }
  const label =
    'LABEL ' +
    Object.entries(labels)
      .map(([key, value]) => key + '=' + JSON.stringify(value))
      .join(' ') +
    '\n';
  const entry = {
    runtime: 'services/runtime-api/dist/main.js',
    kart: 'services/kart-server/src/main.ts',
    tianxia: 'services/tianxia-server/src/main.mjs',
  }[services.includes('runtime') ? 'runtime' : services[0]];
  return `FROM node:24.21.0-bookworm-slim\n${label}WORKDIR /app\nRUN npm install -g pnpm@12.6.0\nCOPY --chown=node:node backend/ ./\nRUN pnpm ${services.map((name) => '--filter ' + backendPackages[name] + '...').join(' ')} install --prod --frozen-lockfile --ignore-scripts && mkdir -p /app/outbox /app/results && chown node:node /app/outbox /app/results\nENV NODE_ENV=production\nUSER node\nCMD ["node",${JSON.stringify(entry)}]\n`;
}
export async function writeBackendBundle(
  destination,
  { head, release, services, backendVersion },
  workspace = root,
) {
  assert(/^[a-f0-9]{40}$/.test(head) && /^[a-z0-9-]{1,100}$/.test(release), 'SOURCE');
  const nightRules = services.includes('runtime') ? {} : undefined;
  for (const [kind, file, symbol] of services.includes('runtime')
    ? [
        ['ranked', 'Replay', 'RANKED_RULE_VERSION'],
        ['multiplayer', 'Duel', 'DUEL_VERSION'],
      ]
    : []) {
    const source = await readFile(
      path.join(workspace, `games/local/night-overwatch/assets/scripts/core/${file}.ts`),
      'utf8',
    );
    const version = source.match(new RegExp(`export const ${symbol} = '([A-Za-z0-9._-]+)'`))?.[1];
    assert(version, 'SOURCE');
    nightRules[kind] = version;
  }
  const dockerfile = backendDockerfile(services, { backendVersion, head, nightRules });
  await mkdir(destination);
  await prepareSelectedBackend(path.join(destination, 'backend'), services, workspace);
  await cp(
    path.join(workspace, 'infra/backend-update/deploy.py'),
    path.join(destination, 'deploy.py'),
    { force: false, errorOnExist: true },
  );
  await cp(
    path.join(workspace, 'infra/deployment/image-authority.py'),
    path.join(destination, 'image-authority.py'),
    { force: false, errorOnExist: true },
  );
  await writeFile(path.join(destination, 'Dockerfile'), dockerfile);
  const files = await fileHashes(destination);
  assert(
    !Object.keys(files).some((name) => /(?:^|\/)\.env(?:\.|$)|\.(?:pem|key|sql)$/i.test(name)),
    'BUNDLE_UNSAFE',
  );
  const manifest = {
    version: 1,
    backendVersion,
    ...(nightRules ? { nightRules } : {}),
    sourceSHA: head,
    release,
    services,
    scope: 'selected-existing-backends',
    qualityChecks: 'not-run',
    databaseMigrations: false,
    files,
  };
  await writeFile(
    path.join(destination, 'manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  );
  return manifest;
}
const git = (args) => {
  const result = spawnSync('git', ['-c', 'core.fsmonitor=false', ...args], {
    cwd: root,
    env: childEnvironment(),
    shell: false,
    encoding: 'utf8',
    stdio: 'pipe',
    timeout: 30000,
  });
  if (result.error || result.status !== 0) throw Error('GIT_FAILED');
  return result.stdout.trim();
};
function sourceGuard(head) {
  assert.equal(git(['rev-parse', 'HEAD']), head, 'HEAD_CHANGED');
  assert.equal(git(['status', '--porcelain']), '', 'DIRTY_TREE');
  assert.equal(
    git(['ls-remote', 'origin', 'refs/heads/dev']).split(/\s+/)[0],
    head,
    'REMOTE_CHANGED',
  );
}
export function backendReceipt(text, selection) {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw Error('REMOTE_RECEIPT');
  }
  assert(
    value && typeof value === 'object' && !Array.isArray(value) && value.ok === true,
    'REMOTE_RECEIPT',
  );
  const keys = [
    'ok',
    'mode',
    'sourceSHA',
    'release',
    'services',
    'recreateCompanions',
    'healthVerified',
    'databaseReplaced',
    'schemaChanged',
    'backupCreated',
    'backupSHA256',
    'isolatedRestoreVerified',
    'activeImages',
    'imageCapabilities',
    'deployment',
  ];
  assert(
    Object.keys(value).length === keys.length &&
      Object.keys(value).every((key) => keys.includes(key)),
    'REMOTE_RECEIPT',
  );
  assert(
    ['execute', 'rollback'].includes(value.mode) &&
      typeof value.sourceSHA === 'string' &&
      /^[a-f0-9]{40}$/.test(value.sourceSHA) &&
      typeof value.release === 'string' &&
      /^[a-z0-9-]{1,100}$/.test(value.release),
    'REMOTE_RECEIPT',
  );
  assert.deepEqual(value.services, selection, 'REMOTE_RECEIPT');
  assert(backendDeploymentSchema.safeParse(value.deployment).success, 'REMOTE_RECEIPT');
  assert.deepEqual(value.deployment.services, selection, 'REMOTE_RECEIPT');
  assert.equal(value.deployment.mode, value.mode, 'REMOTE_RECEIPT');
  assert.equal(value.deployment.release, value.release, 'REMOTE_RECEIPT');
  assert.deepEqual(value.deployment.activeImages, value.activeImages, 'REMOTE_RECEIPT');
  assert(
    Array.isArray(value.recreateCompanions) &&
      value.recreateCompanions.length <= 1 &&
      value.recreateCompanions.every((name) => name === 'kart') &&
      (!value.recreateCompanions.length ||
        (selection.includes('runtime') && !selection.includes('kart'))),
    'REMOTE_RECEIPT',
  );
  assert(
    value.healthVerified === true &&
      value.databaseReplaced === false &&
      value.schemaChanged === false &&
      value.isolatedRestoreVerified === false &&
      typeof value.backupCreated === 'boolean' &&
      (value.backupCreated
        ? typeof value.backupSHA256 === 'string' && /^[a-f0-9]{64}$/.test(value.backupSHA256)
        : value.backupSHA256 === null),
    'REMOTE_RECEIPT',
  );
  assert(
    value.activeImages &&
      typeof value.activeImages === 'object' &&
      !Array.isArray(value.activeImages),
    'REMOTE_RECEIPT',
  );
  assert.deepEqual(
    Object.keys(value.activeImages).sort(),
    [...selection, ...value.recreateCompanions].sort(),
    'REMOTE_RECEIPT',
  );
  assert(
    Object.values(value.activeImages).every(
      (value) => typeof value === 'string' && /^sha256:[a-f0-9]{64}$/.test(value),
    ),
    'REMOTE_RECEIPT',
  );
  const floors = {
    runtime: { control: 1, authenticatedGameScope: 1, controlCatalog: 4 },
    kart: { control: 1, identityRecheck: 1, authenticatedGameScope: 1 },
  };
  assert(
    value.imageCapabilities &&
      typeof value.imageCapabilities === 'object' &&
      !Array.isArray(value.imageCapabilities),
    'REMOTE_RECEIPT',
  );
  assert.deepEqual(
    Object.keys(value.imageCapabilities).sort(),
    Object.keys(value.activeImages)
      .filter((name) => Object.hasOwn(floors, name))
      .sort(),
    'REMOTE_RECEIPT',
  );
  for (const [name, proof] of Object.entries(value.imageCapabilities)) {
    assert(proof && typeof proof === 'object' && !Array.isArray(proof), 'REMOTE_RECEIPT');
    const operations = name === 'runtime' && Object.hasOwn(proof, 'nightOperations');
    assert.deepEqual(
      Object.keys(proof).sort(),
      ['image', ...Object.keys(floors[name]), ...(operations ? ['nightOperations'] : [])].sort(),
      'REMOTE_RECEIPT',
    );
    if (operations) assert.equal(proof.nightOperations, 1, 'REMOTE_RECEIPT');
    if (name === 'runtime' && [5, 6, 7, 8, 9, 10].includes(proof.controlCatalog))
      assert(operations, 'REMOTE_RECEIPT');
    assert.equal(proof.image, value.activeImages[name], 'REMOTE_RECEIPT');
    for (const [key, minimum] of Object.entries(floors[name]))
      assert(
        Number.isSafeInteger(proof[key]) &&
          (key === 'controlCatalog'
            ? [minimum, 5, 6, 7, 8, 9, 10].includes(proof[key])
            : proof[key] >= minimum),
        'REMOTE_RECEIPT',
      );
  }
  return value;
}
export async function main(args = process.argv.slice(2)) {
  const input = backendInput(args);
  if (input.mode === 'help') {
    console.log(
      'pnpm deploy:backend --services=runtime[,kart,tianxia] --version=1.0.0 [--prepare] [--platform-config-file=private.json]\n查询用 --check；镜像回滚用 --rollback=release（恢复旧镜像版本，不指定 --version）。只更新已存在的选定后端；平台密钥文件仅用于 Runtime 正式更新，经 SSH stdin 传入，不进入部署包。',
    );
    return;
  }
  const config = await loadConfig(),
    env = childEnvironment();
  const run = (program, args, options = {}) =>
    deploymentCommand(program, args, { cwd: root, env, prefix: 'BACKEND', ...options });
  const currentRunner = async (mode, payload) =>
    backendRunnerInput(
      await readFile(path.join(root, 'infra/backend-update/deploy.py'), 'utf8'),
      await readFile(path.join(root, 'infra/deployment/image-authority.py'), 'utf8'),
      mode,
      payload,
    );
  if (input.mode === 'check') {
    const text = await run('ssh', sshArguments(config, 'python3 -'), {
      stage: 'read_only_preflight',
      input: await currentRunner('--check', {
        services: input.services,
        caddyDirectory: config.caddyDirectory,
      }),
      timeout: 60000,
    });
    const result = JSON.parse(text);
    assert(
      result.ok === true && result.readOnly === true && result.composeContextVerified === true,
      'REMOTE_RECEIPT',
    );
    assert.deepEqual(result.services, input.services);
    console.log(JSON.stringify(result));
    return;
  }
  if (input.mode === 'rollback') {
    sourceGuard(git(['rev-parse', 'HEAD']));
    const text = await run('ssh', sshArguments(config, 'python3 -'), {
      stage: 'rollback',
      remote: true,
      timeout: 900000,
      input: await currentRunner('--rollback', {
        release: input.release,
        ...(input.retainIdleNight ? { retainIdleNight: true } : {}),
        services: input.services,
        caddyDirectory: config.caddyDirectory,
      }),
    });
    console.log(JSON.stringify(backendReceipt(text, input.services)));
    return;
  }
  const head = git(['rev-parse', 'HEAD']);
  sourceGuard(head);
  const platformConfig = input.platformConfigFile
    ? await readPlatformConfiguration(path.resolve(input.platformConfigFile))
    : undefined;
  console.log(
    `BACKEND_SCOPE ${input.services.join(',')} quality_checks=not-run database_migrations=none`,
  );
  for (const command of await selectedBackendBuildCommands(input.services, root)) {
    const p = pnpmInvocation(env);
    await run(p.command, [...p.prefix, ...command], {
      stage: 'build_' + command[1].split('/').at(-1).replaceAll('-', '_'),
      timeout: 300000,
    });
  }
  sourceGuard(head);
  const release = `${head.slice(0, 12)}-${Date.now()}-${randomBytes(3).toString('hex')}`,
    parent = path.join(root, 'outputs/backend-deploy');
  await mkdir(parent, { recursive: true });
  const directory = path.join(parent, release),
    manifest = await writeBackendBundle(directory, {
      head,
      release,
      services: input.services,
      backendVersion: input.backendVersion,
    });
  const archive = directory + '.tar.gz';
  await run('tar', ['-czf', archive, '-C', directory, '.'], { stage: 'archive' });
  const hash = createHash('sha256')
    .update(await readFile(archive))
    .digest('hex');
  await writeFile(archive + '.sha256', hash + '\n');
  if (input.mode === 'prepare') {
    console.log(`BACKEND_PREPARED ${directory}`);
    return manifest;
  }
  await run('ssh', sshArguments(config, 'bash -s'), {
    stage: 'upload_prepare',
    input: `set -eu\numask 077\nmkdir -p '${remoteRoot}/incoming' '${remoteRoot}/releases'\ntest ! -e '${remoteRoot}/releases/${release}'\n`,
  });
  await run(
    'scp',
    [
      '-o',
      'BatchMode=yes',
      '-o',
      'StrictHostKeyChecking=yes',
      '-o',
      'ConnectTimeout=15',
      ...(config.key ? ['-i', config.key] : []),
      '-P',
      config.port,
      archive,
      `${config.user}@${config.host}:${remoteRoot}/incoming/${release}.tar.gz`,
    ],
    { stage: 'upload', timeout: 300000 },
  );
  await run('ssh', sshArguments(config, 'bash -s'), {
    stage: 'archive_verify',
    input: `set -eu\numask 077\nprintf '%s  %s\\n' '${hash}' '${remoteRoot}/incoming/${release}.tar.gz' | sha256sum -c - >/dev/null\nmkdir '${remoteRoot}/releases/${release}'\ntar -xzf '${remoteRoot}/incoming/${release}.tar.gz' -C '${remoteRoot}/releases/${release}'\n`,
  });
  sourceGuard(head);
  const text = await run('ssh', sshArguments(config, 'python3 -'), {
    stage: 'remote_update',
    remote: true,
    timeout: 2700000,
    input: await currentRunner('--execute', {
      release,
      ...(input.retainIdleNight ? { retainIdleNight: true } : {}),
      sourceSHA: head,
      services: input.services,
      caddyDirectory: config.caddyDirectory,
      ...(platformConfig ? { platformConfig } : {}),
    }),
  });
  const receipt = backendReceipt(text, input.services);
  assert.equal(receipt.sourceSHA, head, 'REMOTE_RECEIPT');
  assert.equal(receipt.deployment.version, input.backendVersion, 'REMOTE_RECEIPT');
  assert.equal(receipt.deployment.sourceSHA, head, 'REMOTE_RECEIPT');
  await writeFile(path.join(directory, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify(receipt));
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  main().catch((error) => {
    const allowed = new Set([
      'BACKEND_SELECTION',
      'BACKEND_VERSION',
      'ARGUMENTS',
      'GIT_FAILED',
      'TIMEOUT',
      'SSH_FAILED',
      'REMOTE_FAILED',
      'REMOTE_RECEIPT',
    ]);
    console.error(
      `BACKEND_DEPLOY_STOPPED ${allowed.has(error.message) ? error.message : 'CONFIGURATION_OR_BUILD_FAILED'}`,
    );
    process.exitCode = 1;
  });
