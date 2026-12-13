import Fastify from 'fastify';
import { registerCarromRoutes } from '../src/carrom/routes.js';
import { CompetitionError } from '../src/competition/types.js';
import { expect, it } from 'vitest';
import { setup } from './carrom-friends.fixture.js';

it('checks the requesting build on recovery, commands, finished reads and idempotent retries', async () => {
  const { store, rooms } = setup();
  await expect(store.create('a', { mode: 'count' })).rejects.toMatchObject({
    code: 'RULE_VERSION_CHANGED',
  });
  let room = await store.create('a', { mode: 'count' }, 2);
  room = (await store.action('b', room.code, 'join', { rulesRevision: 2 })) as typeof room;
  for (const operation of ['get', 'start', 'ready', 'settings', 'shoot', 'rematch', 'join']) {
    await expect(store.action('a', room.code, operation)).rejects.toMatchObject({
      code: 'RULE_VERSION_CHANGED',
    });
  }
  for (const id of ['a', 'b']) {
    room = (await store.action(id, room.code, 'ready', {
      rulesRevision: 2,
      revision: room.revision,
      ready: true,
    })) as typeof room;
  }
  room = (await store.action('a', room.code, 'start', {
    rulesRevision: 2,
    revision: room.revision,
  })) as typeof room;
  const stroke = {
    round: room.round,
    seq: 1,
    expectedTurnNumber: room.state!.turnNumber,
    shot: { position: 500, dx: 0, dy: -1, power: 0.5 },
  };
  room = (await store.action('a', room.code, 'shoot', {
    ...stroke,
    rulesRevision: 2,
  })) as typeof room;
  await expect(store.action('a', room.code, 'shoot', stroke)).rejects.toMatchObject({
    code: 'RULE_VERSION_CHANGED',
  });
  expect(
    await store.action('a', room.code, 'shoot', { ...stroke, rulesRevision: 2 }),
  ).toMatchObject({ seq: 1 });
  const saved = rooms.get(room.code)!;
  saved.status = 'finished';
  await expect(store.action('a', room.code, 'get')).rejects.toMatchObject({
    code: 'RULE_VERSION_CHANGED',
  });
  expect(await store.action('a', room.code, 'get', { rulesRevision: 2 })).toMatchObject({
    status: 'finished',
  });
  rooms.get(room.code)!.version = 42;
  expect(await store.action('a', room.code, 'leave')).toEqual({ left: true });
});
it('keeps old geometry for a legacy seat, and rejects stale builds from a current-geometry board', async () => {
  const { store } = setup();
  const createBoard = async (downgrade: boolean) => {
    let r = await store.create('a', { mode: 'singles' }, 2);
    r = (await store.action('b', r.code, 'join', { rulesRevision: 2 })) as typeof r;
    if (downgrade) await store.action('b', r.code, 'get');
    for (const id of ['b', 'a']) {
      r = (await store.action(id, r.code, 'ready', {
        rulesRevision: id === 'b' && downgrade ? 1 : 2,
        revision: r.revision,
        ready: true,
      })) as typeof r;
    }
    return (await store.action('a', r.code, 'start', {
      rulesRevision: 2,
      revision: r.revision,
    })) as typeof r;
  };
  const old = await createBoard(true),
    modern = await createBoard(false);
  expect(old.state!.pocketRadius).toBe(32);
  expect(modern.state!.pocketRadius).toBe(26);
  expect(await store.action('b', old.code, 'get')).toMatchObject({ code: old.code });
  await expect(store.action('b', modern.code, 'get')).rejects.toMatchObject({
    code: 'RULE_VERSION_CHANGED',
  });
  expect(await store.action('b', modern.code, 'leave')).toEqual({ left: true });
});

it('carries the capability from the query to both HTTP snapshots and moves', async () => {
  const app = Fastify(),
    { store } = setup();
  app.setErrorHandler((error, _req, reply) => {
    if (error instanceof CompetitionError)
      return reply.status(error.status).send({ error: error.code });
    return reply.status(500).send({ error: 'unexpected' });
  });
  registerCarromRoutes(app, store, async (authorization) => authorization ?? 'a');
  try {
    const created = await app.inject({
      method: 'POST',
      url: '/carrom/rooms?rules=2',
      payload: { mode: 'count' },
    });
    expect(created.statusCode).toBe(200);
    const room = created.json(),
      path = '/carrom/rooms/' + room.code;
    expect((await app.inject(path)).json().error).toBe('RULE_VERSION_CHANGED');
    expect((await app.inject(path + '?rules=2')).statusCode).toBe(200);
    const oldReady = await app.inject({
      method: 'POST',
      url: path + '/ready',
      payload: { ready: true, revision: room.revision },
    });
    expect(oldReady.json().error).toBe('RULE_VERSION_CHANGED');
    const ready = await app.inject({
      method: 'POST',
      url: path + '/ready?rules=2',
      payload: { ready: true, revision: room.revision },
    });
    expect(ready.statusCode).toBe(200);
    expect(ready.json().players[0].ready).toBe(true);
    expect(
      (await app.inject({ method: 'POST', url: path + '/leave', payload: {} })).json(),
    ).toEqual({ left: true });
  } finally {
    await app.close();
  }
});
