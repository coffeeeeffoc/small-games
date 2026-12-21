import { test } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { games, byId, admission, validInvite } from './catalog.mjs';
import { createMaintenance } from './server.mjs';
import { gateway } from './gateway.mjs';
import { previewGames } from '../../../scripts/club-preview.mjs';
import { readFile } from 'node:fs/promises';

test('preview titles agree with the corresponding game packages', async () => {
  for (const { id, title } of games) {
    const folder = id === 'xiangqi-five' ? 'submodules' : 'local';
    const file = new URL('../../../games/' + folder + '/' + id + '/README.md', import.meta.url);
    const heading = (await readFile(file, 'utf8')).split('\n')[0];
    assert.ok(heading.startsWith('# ' + title), id + ' title: ' + heading);
  }
});

test('every local build has an independent entry and admissions preserve in-flight traffic', () => {
  assert.equal(byId.size, games.length);
  assert.deepEqual(
    games
      .filter((g) => ['runtime', 'night', 'kart'].includes(g.service))
      .map((g) => g.id)
      .sort(),
    [...previewGames].sort(),
  );
  for (const { path, id } of games) {
    assert.equal(admission(path, 'GET'), id);
    assert.equal(admission(path + 'index.html', 'HEAD'), id);
    assert.equal(admission(path + 'game.js', 'GET'), undefined);
  }
  const prefix = '/games-test/api/competition/v1/';
  const base = prefix + 'games/skybound-odyssey/';
  for (const name of ['match', 'rooms', 'rooms/join', 'runs'])
    assert.equal(admission(base + name, 'POST'), 'skybound-odyssey');
  for (const name of [
    'runs/1/finish',
    'runs/1/resume',
    'rooms/1/leave',
    'rooms/1/actions',
    'rooms/1/ready',
  ])
    assert.equal(admission(base + name, 'POST'), undefined);
  assert.equal(
    admission('/api/competition/v1/games/night-overwatch/rooms', 'POST'),
    'night-overwatch',
  );
  assert.equal(
    admission('/carrom-test/api/competition/v1/carrom/rooms/join', 'POST'),
    'carrom-club',
  );
  assert.equal(admission('/kart', 'GET'), 'carding-car');
  assert.equal(admission(prefix + 'games/chase-thief/match', 'POST'), 'chase-thief');
  assert.equal(
    admission(prefix + 'games/chase-thief/rooms/AABBCCDDEEFF/actions', 'POST'),
    undefined,
  );
  assert.equal(
    admission(prefix + 'runs/cops-robbers-realtime/start', 'POST'),
    'cops-robbers-realtime',
  );
  assert.equal(admission(prefix + 'runs/cops-robbers-realtime', 'POST'), undefined);
});

test('gateway is reversible and does not route to the maintenance writer', () => {
  const original =
    'server {\n    location ^~ /games-test/ {}\n    location ^~ /carrom-test/ {}\n    location = /kart {}\n    location /games/night-overwatch {}\n}\n';
  const active = gateway(original);
  assert.equal(gateway(active), active);
  assert.equal(gateway(active, false), original);
  assert.throws(() => gateway(original.replace('/kart', '/other')));
  assert.doesNotMatch(active, /43005|api\/local-games|Cookie/i);
  assert.match(active, /location = \/_sg_admit \{\s+internal;/);
  assert.match(active, /proxy_pass_request_headers off/);
});

const host = '127.0.0.1:5182',
  origin = 'https://play.example.test';
async function fixture(t) {
  const db = new DatabaseSync(':memory:');
  const { preview, management } = createMaintenance(origin, db, async (cookie) => ({
    user: { login: 'tester' },
    csrfToken: 'fixture',
    permissions:
      cookie === 'sg_admin_session=writer' ? ['control.read', 'control.publish'] : ['control.read'],
  }));
  for (const srv of [preview, management])
    await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  t.after(async () => {
    for (const srv of [preview, management]) await new Promise((ok) => srv.close(ok));
    db.close();
  });
  const call = (srv, path, headers = {}, data) =>
    new Promise((ok, fail) => {
      const req = request(
        {
          host: '127.0.0.1',
          port: srv.address().port,
          path,
          method: data ? 'POST' : 'GET',
          headers: { 'content-type': 'application/json', ...headers },
        },
        (res) => {
          let raw = '';
          res
            .setEncoding('utf8')
            .on('data', (chunk) => (raw += chunk))
            .on('end', () =>
              ok({
                status: res.statusCode,
                data:
                  raw && res.headers['content-type']?.startsWith('application/json')
                    ? JSON.parse(raw)
                    : raw,
              }),
            );
        },
      );
      req.on('error', fail).end(data ? JSON.stringify(data) : undefined);
    });
  const write = (data, headers) =>
    call(
      management,
      '/api/local-games',
      {
        host,
        origin: 'http://' + host,
        cookie: 'sg_admin_session=writer',
        'x-csrf-token': 'fixture',
        ...headers,
      },
      data,
    );
  return { db, write, read: (...args) => call(preview, ...args) };
}

test('session, publish permission, CSRF, concurrent updates, audit and per-game enforcement', async (t) => {
  const { db, write, read } = await fixture(t);
  const draft = { id: 'skybound-odyssey', open: false, notice: '复检', revision: 0 };
  assert.equal((await read('/api/local-games')).status, 404);
  for (const [invalid, status] of [
    [{ cookie: '' }, 401],
    [{ cookie: 'sg_admin_session=reader' }, 403],
    [{ origin }, 403],
    [{ host: 'localhost' }, 403],
    [{ 'x-csrf-token': 'bad' }, 403],
  ]) {
    assert.equal((await write(draft, invalid)).status, status);
  }
  assert.equal((await write({ ...draft, id: 'unknown' })).status, 400);
  assert.equal((await write({ ...draft, notice: 'x'.repeat(121) })).status, 400);
  assert.deepEqual(
    (await Promise.all([write(draft), write(draft)])).map((r) => r.status).sort(),
    [200, 409],
  );
  assert.equal(db.prepare('SELECT actor FROM events').get().actor, 'tester');
  const rows = (await read('/games-test/local/catalog')).data;
  assert.deepEqual(
    rows.filter((row) => row.service === 'invite').map((row) => row.id),
    ['my-orchard'],
  );
  assert.deepEqual(
    rows.filter((row) => !row.open).map((row) => row.id),
    [draft.id],
  );
  assert.equal(
    rows.some((row) => 'actor' in row),
    false,
  );
  const check = (path, method = 'GET') =>
    read('/check', { 'x-game-path': path, 'x-game-method': method });
  const path = byId.get(draft.id).path;
  assert.equal((await check(path + '?invite=test')).status, 403);
  assert.equal((await check(path + 'index.html')).status, 403);
  assert.equal(
    (await check('/games-test/api/competition/v1/games/skybound-odyssey/rooms', 'POST')).status,
    403,
  );
  assert.equal((await check(byId.get('cage-rescue').path)).status, 204);
  assert.equal((await write({ ...draft, open: true, revision: 1, notice: '' })).status, 200);
  assert.equal((await check(path)).status, 204);
  assert.equal(db.prepare('SELECT count FROM visits WHERE game=?').get(draft.id).count, 1);
});

test('opt-in challenge links are scoped to the game, expire and respect maintenance', async (t) => {
  const { db, read, write } = await fixture(t);
  const endpoint = '/games-test/local/invite';
  const id = 'chase-thief',
    value = 'old-town:300';
  assert(validInvite('my-orchard', 'v10000' + '001'.repeat(8)));
  assert(!validInvite('my-orchard', 'v10000' + 'zzz'.repeat(8)));
  assert.equal((await read(endpoint, { origin: 'https://other.test' }, { id, value })).status, 403);
  assert.equal((await read(endpoint, { origin }, { id, value: 'old-town:0' })).status, 400);
  const response = await read(endpoint, { origin }, { id, value });
  assert.equal(response.status, 201);
  const link = endpoint + '/' + response.data.code;
  assert.deepEqual((await read(link)).data, { game: id, value });
  assert.equal((await write({ id, open: false, revision: 0, notice: '' })).status, 200);
  assert.equal((await read(link)).status, 503);
  // The Runtime serves this game through nginx. Area maintenance now
  // applies at the entry and match subrequest, not the invitation file server.
  for (const [path, method] of [
    [byId.get(id).path, 'GET'],
    ['/games-test/api/competition/v1/games/chase-thief/match', 'POST'],
  ]) {
    assert.equal(
      (await read('/check', { 'x-game-path': path, 'x-game-method': method })).status,
      403,
    );
  }
  assert.equal((await read(endpoint, { origin }, { id, value })).status, 503);
  db.exec('UPDATE invites SET expires=0');
  assert.equal((await read(link)).status, 404);
});
