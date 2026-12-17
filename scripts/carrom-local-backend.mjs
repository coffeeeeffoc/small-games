import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { access, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { carromLocalApi } from '../games/local/carrom-club/network-config.mjs';

import {
  attachPreviews,
  clubAdmin,
  migrateClubAdmin,
  previewGames,
  testApiRoutes,
} from './club-preview.mjs';

const admin = process.argv.includes('--admin');
const root = fileURLToPath(new URL('../', import.meta.url));
const work = path.join(root, '.scratch/carrom-selftest');
const project = 'carrom-local-test';
const edge = 'night-overwatch-taptap-test-gateway-1';
const edgeNetwork = 'night-overwatch-taptap-test_default';
const game = path.join(root, 'games/local/carrom-club');
const docker = (...args) =>
  execFileSync('docker', args, { cwd: root, encoding: 'utf8', windowsHide: true }).trim();
const endpoint =
  process.env.DOCKER_HOST || docker('context', 'inspect', '--format', '{{.Endpoints.docker.Host}}');
assert(
  [
    'npipe:////./pipe/dockerDesktopLinuxEngine',
    'npipe:////./pipe/docker_engine',
    'unix:///var/run/docker.sock',
  ].includes(endpoint),
  '请选择本机 Docker Engine',
);
if (process.platform === 'win32') {
  // Docker Desktop starts the engine asynchronously on Windows.
  const executable = execFileSync('where.exe', ['docker.exe'], { encoding: 'utf8' }).split(
    /\r?\n/,
  )[0];
  const desktop = path.resolve(path.dirname(executable), '../../Docker Desktop.exe');
  await access(desktop);
  if (
    spawnSync('docker', ['info', '--format', '{{.OSType}}'], { timeout: 3000, windowsHide: true })
      .status !== 0
  ) {
    spawn(desktop, [], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  }
}
const deadline = Date.now() + 360000;
while (
  spawnSync('docker', ['info', '--format', '{{.OSType}}'], { timeout: 10000, windowsHide: true })
    .stdout?.toString()
    .trim() !== 'linux'
) {
  if (Date.now() > deadline) throw Error('本地 Docker Linux Engine 尚未就绪');
  await delay(2500);
}
await mkdir(work, { recursive: true });
const envFile = path.join(work, 'database.env');
try {
  await writeFile(
    envFile,
    [
      'POSTGRES_PASSWORD',
      'RUNTIME_DB_PASSWORD',
      'MANAGEMENT_DB_PASSWORD',
      'COMPETITION_INTERNAL_KEY',
    ]
      .map((key) => key + '=' + randomBytes(32).toString('hex'))
      .join('\n') + '\n',
    { flag: 'wx', mode: 0o600 },
  );
} catch (e) {
  if (e.code !== 'EEXIST') throw e;
}
const pointer = path.join(work, 'bundle.txt');
let bundle;
try {
  bundle = (await readFile(pointer, 'utf8')).trim();
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
}
if (!bundle || process.argv.includes('--rebuild')) {
  const release = 'carrom-local-' + Date.now();
  bundle = path.join(work, release);
  execFileSync(process.execPath, ['scripts/deployment-bundle.mjs'], {
    cwd: root,
    stdio: 'inherit',
    env: {
      ...process.env,
      DEPLOY_SERVICES: admin ? 'runtime,management,kart' : 'runtime,kart',
      DEPLOY_FRONTEND: '0',
      DEPLOY_RELEASE: release,
      DEPLOY_OUTPUT_DIR: bundle,
    },
  });
}
assert(path.dirname(bundle) === work && path.basename(bundle).startsWith('carrom-local-'));
const cfg = JSON.parse(await readFile(path.join(bundle, 'compose.yaml'), 'utf8'));
const privateEnv = admin ? await clubAdmin(root, cfg) : {};
if (!admin) delete cfg.services.management;
// The other network has its own 'runtime' DNS record.
cfg.services.runtime.networks = { default: { aliases: ['club-api'] } };
const preview = cfg.services.gateway;
delete cfg.services.gateway;
delete preview.ports;
cfg.services['carrom-preview'] = preview;
const sharedEdge = docker('ps', '-a', '--format', '{{.Names}}').split(/\r?\n/).includes(edge);
if (sharedEdge) {
  cfg.networks = { default: {}, edge: { external: true, name: edgeNetwork } };
  preview.networks = ['default', 'edge'];
} else {
  preview.ports = ['127.0.0.1:43003:80'];
}
await mkdir(path.join(game, 'dist'), { recursive: true });
preview.volumes = [
  path.join(root, 'infra/docker/carrom-preview.conf') + ':/etc/nginx/conf.d/default.conf:ro',
  path.join(game, 'dist') + ':/srv/carrom:ro',
];
for (const id of previewGames) {
  const folder = path.join(work, 'play', id);
  await mkdir(folder, { recursive: true });
  preview.volumes.push(folder + ':/srv/clubs/' + id + ':ro');
}
const origins = [new URL(carromLocalApi).origin, 'https://ma-h5-al.tapimg.com'];
const localPorts = new Set([
  4428,
  5173,
  4173,
  4178,
  4189,
  43003,
  49373,
  process.env.COMPETITION_GATEWAY_PORT || 43010,
]);
if (process.env.PORT) localPorts.add(process.env.PORT);
for (const port of localPorts)
  for (const hostname of ['localhost', '127.0.0.1'])
    origins.push('http://' + hostname + ':' + port);
cfg.services.runtime.environment.COMPETITION_ORIGINS = origins.join(',');
const kart = cfg.services.kart;
if (kart) kart.environment.KART_ALLOWED_ORIGINS = origins.join(',');
const composeFile = path.join(bundle, 'carrom.compose.json');
await writeFile(composeFile, JSON.stringify(cfg, null, 2));
const compose = (args, input) =>
  execFileSync(
    'docker',
    ['compose', '-p', project, '--env-file', envFile, '-f', composeFile, ...args],
    {
      cwd: root,
      env: { ...process.env, ...privateEnv },
      stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit'],
      input,
      windowsHide: true,
    },
  );
const imageExists =
  spawnSync('docker', ['image', 'inspect', cfg.services.runtime.image], { windowsHide: true })
    .status === 0;
if (!imageExists) {
  // The bundled BuildKit frontend supports this Dockerfile, including cache mounts.
  const dockerfile = (await readFile(path.join(bundle, 'Dockerfile'), 'utf8')).replace(
    /^# syntax=.*\n/,
    '',
  );
  await writeFile(path.join(bundle, 'Dockerfile.local'), dockerfile);
  execFileSync(
    'docker',
    [
      'build',
      '--pull=false',
      '-f',
      path.join(bundle, 'Dockerfile.local'),
      '-t',
      cfg.services.runtime.image,
      bundle,
    ],
    { stdio: 'inherit', windowsHide: true },
  );
}
compose(['up', '-d', '--wait', 'postgres']);
const psql = [
  'exec',
  '-T',
  'postgres',
  'psql',
  '-qX',
  '-U',
  'platform_owner',
  '-d',
  'small_games',
  '-v',
  'ON_ERROR_STOP=1',
];
// Keep the migration history with this isolated database across rebuilds.
const migrationTable = 'public.carrom_local_migrations';
compose(
  psql,
  Buffer.from('CREATE TABLE IF NOT EXISTS ' + migrationTable + ' (file text PRIMARY KEY);'),
);
const postgres = project + '-postgres-1';
const query = (statement) =>
  docker(
    'exec',
    postgres,
    'psql',
    '-qAtX',
    '-U',
    'platform_owner',
    '-d',
    'small_games',
    '-c',
    statement,
  );
const applied = new Set(query('SELECT file FROM ' + migrationTable).split(/\r?\n/));
const migrations = [
  'bootstrap.sql',
  ...(await readdir(path.join(bundle, 'migrations')))
    .filter((file) => /^\d{3}-[a-z0-9-]+\.sql$/.test(file))
    .sort()
    .map((file) => 'migrations/' + file),
];
for (const file of migrations) {
  if (applied.has(file)) continue;
  // 023 replaces the old unscoped wallet and presence keys. A pre-023
  // Runtime may not write into this database after that change.
  if (file === 'migrations/023-game-clubs.sql' && applied.has('migrations/022-carrom-wallet.sql')) {
    compose(['stop', 'runtime']);
  }
  const sql = await readFile(path.join(bundle, file), 'utf8');
  compose(
    psql,
    Buffer.from(
      sql +
        '\nINSERT INTO ' +
        migrationTable +
        " (file) VALUES ('" +
        file +
        "') ON CONFLICT DO NOTHING;\n",
    ),
  );
}
if (admin) await migrateClubAdmin(root, query, (sql) => compose(psql, sql));
// Preserve policy enforcement across subsequent runs, including runs that only
// start Runtime. Before the first publication the existing test service stays open.
if (
  query("SELECT to_regclass('game_control.published_config') IS NOT NULL") === 't' &&
  query('SELECT EXISTS (SELECT 1 FROM game_control.published_config)') === 't'
) {
  cfg.services.runtime.environment.COMPETITION_CONTROL_ENABLED = 'true';
  if (kart) kart.environment.COMPETITION_CONTROL_ENABLED = 'true';
  await writeFile(composeFile, JSON.stringify(cfg, null, 2));
} else if (admin) {
  console.log('本地后管尚无已发布策略。首次发布配置后运行此命令以启用 Runtime 控制。');
}
compose([
  'up',
  '-d',
  '--no-build',
  '--wait',
  '--wait-timeout',
  '180',
  'runtime',
  ...(admin ? ['management'] : []),
  ...(kart ? ['kart'] : []),
  'carrom-preview',
]);
compose(['exec', '-T', 'carrom-preview', 'nginx', '-t']);
compose(['exec', '-T', 'carrom-preview', 'nginx', '-s', 'reload']);
await writeFile(pointer, bundle);
if (sharedEdge) {
  if (docker('inspect', '--format', '{{.State.Running}}', edge) !== 'true') docker('start', edge);
  const mounts = JSON.parse(docker('inspect', '--format', '{{json .Mounts}}', edge));
  const config = mounts.find(
    (m) => m.Type === 'bind' && m.Destination === '/etc/nginx/conf.d/default.conf',
  )?.Source;
  assert(
    config &&
      path
        .resolve(config)
        .startsWith(path.join(root, '.scratch/night-overwatch-selftest') + path.sep),
    '未找到本地 SakuraFrp 网关配置',
  );
  const before = await readFile(config, 'utf8');
  const after = attachPreviews(before, !!kart);
  if (before !== after) {
    await writeFile(config, after);
    try {
      docker('exec', edge, 'nginx', '-t');
      docker('exec', edge, 'nginx', '-s', 'reload');
    } catch (e) {
      await writeFile(config, before);
      throw e;
    }
  }
}
if (process.platform === 'win32') {
  const service = spawnSync('sc.exe', ['query', 'SakuraFrpService'], {
    encoding: 'utf8',
    windowsHide: true,
  });
  if (service.status === 0 && service.stdout.includes('STOPPED'))
    execFileSync('sc.exe', ['start', 'SakuraFrpService'], { stdio: 'inherit', windowsHide: true });
}
for (let attempt = 1; ; attempt++) {
  const response = await fetch(carromLocalApi + '/carrom/club', {
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (response?.status === 401) {
    const base = carromLocalApi.replace('/carrom-test/', '/games-test/');
    const checks = await Promise.all(
      testApiRoutes.map((endpoint) =>
        fetch(base + endpoint, { signal: AbortSignal.timeout(8000) }).catch(() => null),
      ),
    );
    if (checks.every((result) => result?.status === 401)) break;
  }
  if (attempt === 6)
    throw Error(
      '本地 Docker 已启动，请检查 SakuraFrp 隧道是否转发到 127.0.0.1:43003。HTTP ' +
        (response?.status ?? '无响应'),
    );
  await delay(2000);
}
console.log(
  '克朗棋 Docker 与 SakuraFrp 已就绪：' + new URL('/carrom-test/play/', carromLocalApi).href,
);
