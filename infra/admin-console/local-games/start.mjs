import { execFileSync } from 'node:child_process';
import { readFile, writeFile, realpath } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { carromLocalApi } from '../../../games/local/carrom-club/network-config.mjs';
import { games } from './catalog.mjs';
import { gateway } from './gateway.mjs';

const cwd = fileURLToPath(new URL('../../../', import.meta.url));
const edge = 'night-overwatch-taptap-test-gateway-1';
const env = {
  ...process.env,
  PUBLIC_ORIGIN: process.env.PUBLIC_ORIGIN || new URL(carromLocalApi).origin,
  ADMIN_STACK: 'carrom-local-test',
};
const run = (command, args, quiet = false) =>
  execFileSync(command, args, {
    cwd,
    env,
    windowsHide: true,
    encoding: 'utf8',
    stdio: quiet ? 'pipe' : 'inherit',
  })?.trim();
const docker = (...args) => run('docker', args, true);
const compose = (file) =>
  run('docker', [
    'compose',
    '-f',
    'infra/admin-console/' + file,
    'up',
    '-d',
    '--build',
    '--wait',
    '--wait-timeout',
    '90',
  ]);
const rollback = process.argv.includes('--rollback');
const checkOnly = process.argv.includes('--check');
const admin = 'http://127.0.0.1:5182';
async function status(url, expected, method = 'GET') {
  const response = await fetch(url, {
    method,
    signal: AbortSignal.timeout(12000),
    redirect: 'manual',
  });
  await response.body?.cancel();
  assert.equal(response.status, expected, url);
}
async function check(base) {
  const result = await fetch(base + '/games-test/local/catalog', {
    signal: AbortSignal.timeout(12000),
  });
  assert.equal(result.status, 200);
  const rows = await result.json();
  const identity = ({ id, title, path, service }) => ({ id, title, path, service });
  assert.deepEqual(rows.map(identity), games.map(identity));
  for (const row of rows) {
    await status(base + row.path, row.open ? 200 : 503, 'HEAD');
    console.log(row.id, row.open ? 'ready' : 'maintenance');
  }
  for (const uri of [
    '/api/session',
    '/api/control/catalog',
    '/api/local-games',
    '/games-test/api/local-games',
    '/_sg_admit',
  ])
    await status(base + uri, 404);
}
if (!checkOnly && !rollback) {
  run(process.execPath, ['--test', 'infra/admin-console/local-games/maintenance.test.mjs']);
  if (process.argv.includes('--all')) {
    for (const name of ['postgres', 'runtime', 'management', 'gateway']) {
      const id = 'night-overwatch-taptap-test-' + name + '-1';
      if (docker('inspect', '--format', '{{.State.Running}}', id) !== 'true') docker('start', id);
    }
    run(process.execPath, ['scripts/carrom-local-backend.mjs', '--admin']);
  }
  compose('local-games/compose.yaml');
  compose('compose.local.yaml');
}
if (!checkOnly) {
  const mounts = JSON.parse(docker('inspect', '--format', '{{json .Mounts}}', edge));
  const file = await realpath(
    mounts.find((m) => m.Type === 'bind' && m.Destination === '/etc/nginx/conf.d/default.conf')
      .Source,
  );
  assert(
    file.startsWith(
      (await realpath(path.join(cwd, '.scratch/night-overwatch-selftest'))) + path.sep,
    ),
  );
  const before = await readFile(file, 'utf8');
  const after = gateway(before, !rollback);
  const reload = async (content) => {
    await writeFile(file, content);
    docker('exec', edge, 'nginx', '-t');
    docker('exec', edge, 'nginx', '-s', 'reload');
    await wait(1300);
  };
  if (before !== after) {
    try {
      await reload(after);
      if (!rollback) await check('http://127.0.0.1:43003');
    } catch (error) {
      await reload(before);
      throw error;
    }
  }
}
if (!rollback) {
  await status(admin + '/games?local', 200);
  await status(admin + '/api/local-games', 401);
  await check(env.PUBLIC_ORIGIN);
  console.log('Game preview', env.PUBLIC_ORIGIN + '/games-test/', 'Admin', admin + '/games?local');
}
