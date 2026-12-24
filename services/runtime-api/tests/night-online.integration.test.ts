/* eslint-disable max-lines -- One isolated HTTP/PG lifecycle fixture covers room races, recovery and atomic ledger settlement. */
import Fastify from 'fastify';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { beforeAll, afterAll, describe, it, expect, vi } from 'vitest';
import { sql } from 'drizzle-orm';
const roomCodes = vi.hoisted(() => [] as number[]);
vi.mock('node:crypto', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:crypto')>();
  return {
    ...actual,
    randomInt: (min: number, max?: number) =>
      min === 100000 && roomCodes.length
        ? roomCodes.shift()!
        : max === undefined
          ? actual.randomInt(min)
          : actual.randomInt(min, max),
  };
});
import { createCompetitionStore } from '../src/competition/store.js';
import { createRankedStore } from '../src/competition/ranked-store.js';
import { registerCompetition } from '../src/competition/routes.js';
import {
  backfillNightClears,
  nightBoard,
  nightLedgerLock,
  refreshNightClears,
  settleNightRoom,
} from '../src/competition/night-ledger.js';
import { randomUUID } from 'node:crypto';
import type { Room, Rule } from '../src/competition/types.js';
import type { RankedRule } from '../src/competition/ranked-types.js';

const databaseUrl = process.env.COMPETITION_TEST_DATABASE_URL;
const integration = databaseUrl ? describe : describe.skip;
type Player = { playerId: string; token: string };
integration('Night real HTTP and PostgreSQL', () => {
  let database: ReturnType<typeof openDatabase>,
    app: ReturnType<typeof Fastify>,
    base: string,
    store: ReturnType<typeof createCompetitionStore>,
    ranked: ReturnType<typeof createRankedStore>;
  let guests = 0;
  let time = Date.now();
  const leases = new Map<string, string>();
  async function request(
    path: string,
    player?: Player,
    body?: unknown,
    status: number | number[] = 200,
  ) {
    const code = path.match(/rooms\/([A-F0-9]{6,12})/)?.[1];
    const key = `${player?.playerId}:${code}`,
      leaseId = leases.get(key);
    if (leaseId && code && !path.endsWith('/connect') && !path.endsWith('/spectate')) {
      if (body === undefined) path += '?leaseId=' + leaseId;
      else body = { leaseId, ...(body as object) };
    }
    const response = await fetch(base + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'content-type': 'application/json',
        ...(player ? { authorization: `Bearer ${player.token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const value = JSON.parse(await response.text());
    expect(
      Array.isArray(status) ? status : [status],
      `${path}: ${value.error || 'unexpected status'}`,
    ).toContain(response.status);
    if (value.leaseId) leases.set(`${player?.playerId}:${value.code}`, value.leaseId);
    return value;
  }
  // Additional fixture identities use the same store without exhausting the public signup quota.
  const player = (game = 'night-overwatch'): Promise<Player> =>
    ++guests <= 12 ? request('/sessions/guest', undefined, { game }) : store.guestSession({ game });
  const path = '/games/night-overwatch';
  const roomPath = (code: string) => `${path}/rooms/${code}`;
  it('switches waiting rooms only after validating the invitation and the original lease', async () => {
    const [host, guest, other] = await Promise.all([player(), player(), player()]);
    const source = await request(`${path}/rooms`, guest, { mode: 'friend', visibility: 'public' });
    const target = await request(`${path}/rooms`, host, { mode: 'friend', visibility: 'public' });
    const createdAt = Number(
      (
        await database.db.execute(
          sql`select data->>'createdAt' as at from runtime.competition_rooms where code=${target.code}`,
        )
      )[0].at,
    );
    const body = {
      code: target.code,
      createdAt,
      switchFrom: { code: source.code, leaseId: source.leaseId },
    };
    await request(`${path}/rooms/join`, guest, { ...body, createdAt: createdAt + 1 }, 404);
    await request(
      `${path}/rooms/join`,
      guest,
      { ...body, switchFrom: { ...body.switchFrom, leaseId: randomUUID() } },
      409,
    );
    await request(`${path}/rooms/join`, other, { code: target.code });
    await request(`${path}/rooms/join`, guest, body, 409);
    expect((await request(roomPath(source.code), guest)).players).toHaveLength(1);
    await request(`${roomPath(target.code)}/leave`, other, {});
    const joined = await request(`${path}/rooms/join`, guest, body);
    expect(joined).toMatchObject({
      code: target.code,
      status: 'waiting',
      players: expect.arrayContaining([expect.objectContaining({ id: guest.playerId })]),
    });
    expect(joined.leaseId).toBeTruthy();
    await request(roomPath(source.code), guest, undefined, 404);
    const recovered = await request(`${path}/rooms/join`, guest, body);
    expect(recovered.leaseId).toBeTruthy();
    const otherRoom = await request(`${path}/rooms`, other, {
      mode: 'friend',
      visibility: 'public',
    });
    const otherCreatedAt = Number(
      (
        await database.db.execute(
          sql`select data->>'createdAt' as at from runtime.competition_rooms where code=${otherRoom.code}`,
        )
      )[0].at,
    );
    await request(`${roomPath(target.code)}/ready`, host, { ready: true });
    await request(`${roomPath(target.code)}/ready`, guest, { ready: true });
    expect(
      (
        await request(
          `${path}/rooms/join`,
          guest,
          {
            code: otherRoom.code,
            createdAt: otherCreatedAt,
            switchFrom: { code: target.code, leaseId: recovered.leaseId },
          },
          409,
        )
      ).error,
    ).toBe('ACTIVE_ROOM');
    expect((await request(roomPath(target.code), guest)).status).toBe('playing');
    await request(`${roomPath(target.code)}/leave`, guest, {});
    await request(`${roomPath(target.code)}/leave`, host, {});
    await request(`${roomPath(otherRoom.code)}/leave`, other, {});
  });
  beforeAll(async () => {
    if (!databaseUrl || new URL(databaseUrl).pathname !== '/competition_test')
      throw Error('Use isolated competition_test');
    database = openDatabase(databaseUrl, 'runtime');
    await database.db.execute(
      sql`delete from runtime.competition_actions where room_code in (select code from runtime.competition_rooms where data->>'game'='night-overwatch')`,
    );
    await database.db.execute(
      sql`delete from runtime.competition_rooms where data->>'game'='night-overwatch'`,
    );
    app = Fastify();
    const duel = (await import(new URL('../rules/night.mjs', import.meta.url).href))
      .default as Rule;
    const solo = (await import(new URL('../rules/night-ranked.mjs', import.meta.url).href))
      .default as RankedRule;
    store = createCompetitionStore(database.db, new Map([[duel.id, duel]]), () => time);
    ranked = createRankedStore(
      database.db,
      new Map([[solo.id, solo]]),
      store.identityDetails,
      () => time,
    );
    await registerCompetition(app, store, {}, undefined, undefined, ranked);
    await app.listen({ host: '127.0.0.1', port: 0 });
    const address = app.server.address();
    if (!address || typeof address === 'string') throw Error('Missing HTTP address');
    base = `http://127.0.0.1:${address.port}/api/competition/v1`;
  });
  afterAll(async () => {
    await app?.close();
    await database?.close();
  });

  it('assigns distinct identities, requires both ready, isolates outsiders, and retries actions once', async () => {
    const [a, b, outsider, wrongGame] = await Promise.all([
      player(),
      player(),
      player(),
      player('cops-robbers'),
    ]);
    expect(a.playerId).not.toBe(b.playerId);
    const metadata = await request(path, a);
    expect(metadata.identity.playerId).toBe(a.playerId);
    expect(metadata.boards).toHaveLength(123);
    expect(metadata.capabilities.multiplayer).toBe(true);
    expect(metadata.identity.nickname || metadata.identity.name).toBeTruthy();
    const room = await request(path + '/rooms', a, { mode: 'friend' });
    await request(path + '/rooms/join', b, { code: room.code });
    expect((await request(roomPath(room.code) + '/ready', a, {})).status).toBe('waiting');
    const started = await request(roomPath(room.code) + '/ready', b, {});
    expect(started.status).toBe('playing');
    expect(started.state.you).toBe(1);
    expect(
      started.state.simulation.units.filter((u: { friendly: boolean }) => u.friendly),
    ).toHaveLength(started.state.simulation.units.length / 2);
    for (const friendly of [false, true])
      expect([32, 40, 48, 56]).toContain(
        started.state.simulation.units.filter(
          (unit: { friendly: boolean; kind: string }) =>
            unit.friendly === friendly && unit.kind === 'infantry',
        ).length,
      );
    await request(roomPath(room.code), outsider, undefined, 403);
    await request(roomPath(room.code), wrongGame, undefined, 403);
    expect(started.startsAt).toBe(time + 1200);
    expect(started.serverNow).toBe(time);
    time += 1500;
    const body = {
      seq: 1,
      action: {
        commands: [
          { command: 'choose', args: [3] },
          { command: 'setAim', args: [{ x: 800, z: 800 }] },
        ],
        keepAlive: true,
      },
    };
    const first = await request(roomPath(room.code) + '/actions', a, body);
    const repeated = await request(roomPath(room.code) + '/actions', a, body);
    expect(repeated).toEqual(first);
    expect(first.seq).toBe(1);
    await request(roomPath(room.code) + '/actions', a, { seq: 1, action: { commands: [] } }, 409);
    const before = await request(roomPath(room.code), a);
    await request(
      roomPath(room.code) + '/actions',
      a,
      { seq: 2, action: { commands: [{ command: 'grantAmmoSupply', args: [] }] } },
      422,
    );
    expect((await request(roomPath(room.code), a)).state.simulation.guns).toEqual(
      before.state.simulation.guns,
    );
    await request(roomPath(room.code) + '/leave', a, {});
    expect((await request(roomPath(room.code), b)).players[0].disconnected).toBe(true);
  });

  it('matches only humans, keeps public waiting rooms, and supports explicit bot rooms', async () => {
    const [a, b, c] = await Promise.all(Array.from({ length: 3 }, () => player()));
    const duplicates = await Promise.all([
      request(path + '/match', a, {}),
      request(path + '/match', a, {}),
    ]);
    expect(duplicates[0].code).toBe(duplicates[1].code);
    time += 8001;
    const waiting = await request(path + '/match', a, {});
    expect(waiting.mode).toBe('match');
    expect(waiting.status).toBe('waiting');
    expect((await request(path + '/rooms', a, {})).code).toBe(waiting.code);
    const paired = await request(path + '/match', b, {});
    expect(paired.code).toBe(waiting.code);
    expect(paired.players).toHaveLength(2);
    expect(paired.status).toBe('waiting');
    await request(roomPath(waiting.code) + '/leave', a, {});
    const remaining = await request(roomPath(waiting.code), b);
    expect(remaining).toMatchObject({ code: waiting.code, status: 'waiting', you: 0 });
    expect(remaining.players.map((p: { id: string }) => p.id)).toEqual([b.playerId]);
    await request(roomPath(waiting.code) + '/leave', b, {});
    await request(roomPath(waiting.code), b, undefined, 404);
    const bot = await request(path + '/rooms', c, { mode: 'bot' });
    const started = await request(roomPath(bot.code) + '/ready', c, {});
    expect(started.state.bot).toBe(true);
    expect(started.players).toHaveLength(1);
    time += 1300;
    let end = started;
    for (let n = 0; n < 65 && end.status === 'playing'; n++) {
      time += 9000;
      end = await request(roomPath(bot.code), c);
    }
    expect(end.status).toBe('finished');
    expect(end.settlement.points).toBe(10);
    expect((await request(path + '/history', c)).summary.games).toBe(0);
    expect((await request(path + '/leaderboards/points', c)).me.score).toBe(10);
    // Up to 35,100 simulated frames plus 65 HTTP/DB round trips on Windows.
  }, 90000);

  it('cancels readiness, preserves the remaining room member and never resumes a departed bot in matchmaking', async () => {
    const [a, b, c] = await Promise.all([player(), player(), player()]);
    const room = await request(path + '/rooms', a, {});
    await request(path + '/rooms/join', b, { code: room.code });
    for (const ready of [true, true, false, false]) {
      const current = await request(roomPath(room.code) + '/ready', a, { ready });
      expect(current).toMatchObject({ code: room.code, status: 'waiting' });
      expect(current.players[0].ready).toBe(ready);
    }
    expect((await request(roomPath(room.code) + '/ready', b, { ready: true })).status).toBe(
      'waiting',
    );
    await request('/me', a, { nickname: '改名后仍是我' });
    expect((await request(roomPath(room.code), b)).players[0]).toMatchObject({
      id: a.playerId,
      nickname: '改名后仍是我',
    });
    await request(roomPath(room.code) + '/leave', a, {});
    const remaining = await request(roomPath(room.code), b);
    expect(remaining.players).toHaveLength(1);
    expect(remaining.players[0]).toMatchObject({ id: b.playerId, ready: false });
    const joined = await request(path + '/rooms/join', c, { code: room.code });
    expect(joined.you).toBe(1);
    await request(roomPath(room.code) + '/leave', c, {});
    expect((await request(roomPath(room.code), b)).players).toHaveLength(1);
    await request(roomPath(room.code) + '/leave', b, {});
    const bot = await request(path + '/rooms', a, { mode: 'bot' });
    await request(roomPath(bot.code) + '/ready', a, {});
    time += 1300;
    await request(roomPath(bot.code) + '/leave', a, {});
    const matched = await request(path + '/match', a, {});
    expect(matched.code).not.toBe(bot.code);
    expect(matched.mode).not.toBe('bot');
    expect(matched.state).toBeNull();
    await request(roomPath(matched.code) + '/leave', a, {});
  });

  it('isolates private rooms, atomically claims the last seat, and gives spectators no control', async () => {
    const [a, b, c, watch, wrongGame] = await Promise.all([
      player(),
      player(),
      player(),
      player(),
      player('cops-robbers'),
    ]);
    const profile = await request('/me', a, { nickname: '夜航甲号' });
    expect(profile.nickname).toBe('夜航甲号');
    const room = await request(path + '/rooms', a, {
      visibility: 'private',
      password: 'secret-pass',
    });
    expect(room.code).toMatch(/^[0-9]{6}$/);
    expect(JSON.stringify(room)).not.toMatch(/secret-pass|passwordHash|passwordSalt/);
    expect(
      (await request(path + '/rooms', c)).rooms.some((r: { code: string }) => r.code === room.code),
    ).toBe(false);
    await request(path + '/rooms/join', b, { code: room.code, password: 'wrong' }, 403);
    await request(roomPath(room.code) + '/spectate', watch, { password: 'wrong' }, 403);
    await request(roomPath(room.code) + '/spectate', wrongGame, { password: 'secret-pass' }, 403);
    const watched = await request(roomPath(room.code) + '/spectate', watch, {
      password: 'secret-pass',
    });
    expect(watched.you).toBe(-1);
    expect(watched.spectator).toBe(true);
    expect(watched.leaseId).toBeUndefined();
    const race = await Promise.all(
      [b, c].map((p) =>
        request(path + '/rooms/join', p, { code: room.code, password: 'secret-pass' }, [200, 409]),
      ),
    );
    expect(race.filter((r) => !r.error)).toHaveLength(1);
    const joined = race[0].error ? c : b;
    expect((await request(roomPath(room.code), watch)).players).toHaveLength(2);
    for (const op of ['ready', 'connect', 'rematch'])
      await request(roomPath(room.code) + '/' + op, watch, {}, 403);
    await request(
      roomPath(room.code) + '/actions',
      watch,
      { seq: 1, action: { commands: [] } },
      403,
    );
    expect((await request(roomPath(room.code), joined)).players[0].nickname).toBe('夜航甲号');
    const stored = await database.db.execute(
      sql`select data from runtime.competition_rooms where code=${room.code}`,
    );
    const data = stored[0]!.data as { passwordSalt: string; passwordHash: string };
    expect(data.passwordSalt).toHaveLength(32);
    expect(data.passwordHash).toHaveLength(64);
    expect(JSON.stringify(data)).not.toContain('secret-pass');
    await request(roomPath(room.code) + '/leave', a, {});
    const publicRoom = await request(path + '/rooms', a, {});
    expect(
      (await request(path + '/rooms', watch)).rooms.find(
        (r: { code: string }) => r.code === publicRoom.code,
      ),
    ).toMatchObject({ playerCount: 1, canJoin: true, canSpectate: true });
    await request(roomPath(publicRoom.code) + '/spectate', watch, {});
    await request(roomPath(publicRoom.code) + '/leave', a, {});
  });

  async function pair(a: Player, b: Player) {
    const room = await request(path + '/rooms', a, {});
    await request(path + '/rooms/join', b, { code: room.code });
    await request(roomPath(room.code) + '/ready', a, {});
    const started = await request(roomPath(room.code) + '/ready', b, {});
    time += 1201;
    return started;
  }
  async function eliminate(code: string, side: number | null) {
    const rows = await database.db.execute(
      sql`select data from runtime.competition_rooms where code=${code}`,
    );
    const room = rows[0]!.data as {
      players: { state: { simulation: { units: { group: number; hp: number }[] } } }[];
    };
    for (const unit of room.players[0]!.state.simulation.units)
      if (side === null || unit.group === side) unit.hp = 0;
    await database.db.execute(
      sql`update runtime.competition_rooms set data=${JSON.stringify(room)}::jsonb where code=${code}`,
    );
    time += 100;
  }
  async function storedRoom(code: string) {
    const rows = await database.db.execute(
      sql`select data from runtime.competition_rooms where code=${code}`,
    );
    return rows[0]!.data as Room;
  }
  it('releases spectators on leave and expires inactive viewers while GET renews active viewers', async () => {
    const [owner, watcher, newcomer, partner] = await Promise.all(
      Array.from({ length: 4 }, () => player()),
    );
    const room = await request(path + '/rooms', owner, {
      visibility: 'private',
      password: 'secret-pass',
    });
    expect(JSON.stringify(room)).not.toMatch(/secret-pass|passwordHash|passwordSalt/);
    await request(path + '/rooms/join', partner, { code: room.code, password: 'wrong' }, 403);
    await request(path + '/rooms/join', partner, { code: room.code, password: 'secret-pass' });
    await request(roomPath(room.code) + '/spectate', watcher, { password: 'wrong' }, 403);
    await request(roomPath(room.code) + '/spectate', watcher, { password: 'secret-pass' });
    expect(await request(roomPath(room.code) + '/leave', watcher, {})).toEqual({
      code: room.code,
      spectator: true,
      left: true,
    });
    await request(roomPath(room.code), watcher, undefined, 403);
    expect((await storedRoom(room.code)).players.map((p) => p.id)).toEqual([
      owner.playerId,
      partner.playerId,
    ]);
    await request(roomPath(room.code) + '/spectate', watcher, { password: 'secret-pass' });
    time += 20000;
    await request(roomPath(room.code), watcher);
    time += 20000;
    await request(roomPath(room.code), watcher);
    const saved = await storedRoom(room.code);
    const inactive = Array.from({ length: 255 }, () => randomUUID());
    saved.spectators!.push(...inactive);
    for (const id of inactive) saved.spectatorSeenAt![id] = time - 30001;
    await database.db.execute(
      sql`update runtime.competition_rooms set data=${JSON.stringify(saved)}::jsonb where code=${room.code}`,
    );
    await request(roomPath(room.code) + '/spectate', newcomer, { password: 'secret-pass' });
    expect((await storedRoom(room.code)).spectators).toEqual([watcher.playerId, newcomer.playerId]);
    time += 20000;
    await request(roomPath(room.code), watcher);
    time += 10001;
    await Promise.all([store.sweepRooms(), store.sweepRooms()]);
    expect((await storedRoom(room.code)).spectators).toEqual([watcher.playerId]);
    time += 30001;
    await store.sweepRooms();
    const expired = await storedRoom(room.code);
    expect(expired.spectators).toEqual([]);
    expect(expired.spectatorSeenAt).toEqual({});
    expect(expired.status).toBe('waiting');
    await request(roomPath(room.code), watcher, undefined, 403);
    await request(roomPath(room.code) + '/spectate', watcher, { password: 'secret-pass' });
    await request(roomPath(room.code) + '/leave', watcher, {});
    await request(roomPath(room.code) + '/leave', owner, {});
  });
  it('keeps old invitations joinable when a finished room has a remaining occupant', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const room = await request(path + '/rooms', a, {}),
      chat = path + '/chat';
    const sent = (
      await request(chat, a, { requestId: randomUUID(), text: '原房间邀请', roomCode: room.code })
    ).messages.at(-1);
    // Terminal fixture exercises invitation metadata without replaying a full battle.
    await database.db.execute(
      sql`update runtime.competition_rooms set data=jsonb_set(data,'{status}','"finished"'::jsonb) where code=${room.code}`,
    );
    expect(
      (await request(chat, b)).messages.find((m: { id: string }) => m.id === sent.id).room,
    ).toEqual(sent.room);
    time += 4000;
    await request(chat, a, { requestId: randomUUID(), text: '还在原房间', roomCode: room.code });
    const joined = await request(path + '/rooms/join', b, {
      code: sent.room.code,
      createdAt: sent.room.createdAt,
    });
    expect(joined).toMatchObject({ code: room.code, status: 'waiting' });
    expect(joined.id).not.toBe(room.id);
    expect(
      (await request(chat, b)).messages.find((m: { id: string }) => m.id === sent.id).room.canJoin,
    ).toBe(false);
  });
  it('keeps the same room and invitation across rounds, rotates leases and releases vacant seats', async () => {
    const [a, b, c] = await Promise.all([player(), player(), player()]);
    const old = await pair(a, b),
      original = await storedRoom(old.code);
    const oldLease = leases.get(`${a.playerId}:${old.code}`);
    await eliminate(old.code, 1);
    const again = await request(roomPath(old.code) + '/rematch', a, {});
    expect(again).toMatchObject({
      code: old.code,
      status: 'waiting',
      rematch: old.code,
      state: null,
    });
    expect(again.id).not.toBe(old.id);
    // The server committed the rematch but its response was lost; the old lease retries the same claim.
    const retried = await request(roomPath(old.code) + '/rematch', a, { leaseId: oldLease });
    expect(retried.id).toBe(again.id);
    expect(retried.leaseId).toBe(again.leaseId);
    await request(roomPath(old.code), a);
    expect(
      (await request(roomPath(old.code) + '/rematch', a, { leaseId: oldLease }, 409)).error,
    ).toBe('STALE_LEASE');
    expect((await storedRoom(old.code)).createdAt).toBe(original.createdAt);
    // An old result page can discover the new round without stealing another tab's control lease.
    const discovered = await request(roomPath(old.code), b);
    expect(discovered.id).toBe(again.id);
    expect(discovered.status).toBe('waiting');
    await request(
      roomPath(old.code) + '/actions',
      a,
      { leaseId: oldLease, seq: 1, action: { commands: [] } },
      409,
    );
    await request(roomPath(old.code) + '/leave', a, { leaseId: oldLease }, 409);
    expect((await request(roomPath(old.code) + '/rematch', b, {})).id).toBe(again.id);
    const claimedLease = leases.get(`${b.playerId}:${old.code}`);
    await request(roomPath(old.code) + '/connect', b, {});
    expect(
      (await request(roomPath(old.code) + '/rematch', b, { leaseId: claimedLease }, 409)).error,
    ).toBe('STALE_LEASE');
    await request(path + '/rooms/join', c, { code: old.code, createdAt: original.createdAt }, 409);
    await request(roomPath(old.code) + '/leave', a, {});
    const joined = await request(path + '/rooms/join', c, {
      code: old.code,
      createdAt: original.createdAt,
    });
    expect(joined.code).toBe(old.code);
    expect(joined.players.map((p: { id: string }) => p.id)).toEqual([b.playerId, c.playerId]);
    expect((await storedRoom(old.code)).deadline).toBe(time + 300_000);
    time += 1000;
    expect((await request(roomPath(old.code), b)).status).toBe('waiting');
    await request(roomPath(old.code) + '/ready', b, {});
    expect((await request(roomPath(old.code) + '/ready', c, {})).status).toBe('playing');
    // Leaving during countdown restores the same room and releases unconsumed loadouts.
    await request(roomPath(old.code) + '/leave', c, {});
    expect(await request(roomPath(old.code), b)).toMatchObject({ status: 'waiting', state: null });
    await request(path + '/rooms/join', a, { code: old.code, createdAt: original.createdAt });
    await request(roomPath(old.code) + '/leave', a, {});
    await request(roomPath(old.code) + '/leave', b, {});
    await request(roomPath(old.code), b, undefined, 404);
  }, 15000);
  it('gives each same-room round an independent settlement and never replays old actions', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const first = await pair(a, b);
    await request(roomPath(first.code) + '/actions', a, { seq: 1, action: { commands: [] } });
    await eliminate(first.code, 1);
    const waiting = await request(roomPath(first.code) + '/rematch', a, {});
    await request(roomPath(first.code) + '/connect', b, {});
    await request(roomPath(first.code) + '/ready', a, {});
    const second = await request(roomPath(first.code) + '/ready', b, {});
    expect(second.id).toBe(waiting.id);
    time += 1201;
    const action = await request(roomPath(first.code) + '/actions', a, {
      seq: 1,
      action: { commands: [{ command: 'choose', args: [2] }] },
    });
    expect(action.seq).toBe(1);
    await eliminate(first.code, 0);
    await request(roomPath(first.code), b);
    const history = await request(path + '/history', a);
    expect(history.matches).toHaveLength(2);
    expect(new Set(history.matches.map((m: { id: string }) => m.id)).size).toBe(2);
    expect(history.matches.every((m: { code: string }) => m.code === first.code)).toBe(true);
    expect(history.summary).toMatchObject({ wins: 1, losses: 1 });
  });
  it('rematches after finishing and preserves the occupancy of unknown old-version active rooms', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const first = await pair(a, b);
    await eliminate(first.code, 1);
    const rematched = await request(roomPath(first.code) + '/rematch', a, {});
    expect(rematched.status).toBe('waiting');
    expect(rematched.rematch).toBe(first.code);
    expect((await request(roomPath(first.code) + '/rematch', b, {})).rematch).toBe(
      rematched.rematch,
    );
    expect((await storedRoom(rematched.rematch)).status).toBe('waiting');
    await request(roomPath(rematched.rematch) + '/connect', a, {});
    await request(roomPath(rematched.rematch) + '/leave', a, {});
    await request(roomPath(rematched.rematch) + '/connect', b, {});
    await request(roomPath(rematched.rematch) + '/leave', b, {});
    const second = await pair(a, b);
    await eliminate(second.code, 1);
    const matched = await request(path + '/match', a, {});
    expect(matched.code).not.toBe(second.code);
    expect(matched.status).toBe('waiting');
    expect((await storedRoom(second.code)).status).toBe('finished');
    expect((await request(path + '/history', a)).summary.games).toBe(2);
    await request(roomPath(matched.code) + '/leave', a, {});
    const legacy = await pair(a, b);
    const old = await storedRoom(legacy.code);
    old.version = 'night-duel-v1';
    await database.db.execute(
      sql`update runtime.competition_rooms set data=${JSON.stringify(old)}::jsonb where code=${legacy.code}`,
    );
    await request(path + '/rooms', a, {}, 409);
    await request(path + '/match', a, {}, 409);
    expect(await storedRoom(legacy.code)).toEqual(old);
    expect((await request(path + '/history', a)).summary.games).toBe(2);
  });
  it('recovers within 30 seconds, rejects stale leases, and settles timeout only once', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const room = await pair(a, b);
    const old = leases.get(`${a.playerId}:${room.code}`);
    time += 6000;
    const offline = await request(roomPath(room.code), b);
    expect(offline.players[0].disconnected).toBe(true);
    expect(offline.players[0].takenOver).toBe(false);
    const resumed = await request(roomPath(room.code) + '/connect', a, {});
    expect(resumed.leaseId).not.toBe(old);
    expect(resumed.players[0].disconnected).toBe(false);
    for (const op of ['leave', 'actions'])
      await request(
        roomPath(room.code) + '/' + op,
        a,
        { leaseId: old, ...(op === 'actions' ? { seq: 1, action: { commands: [] } } : {}) },
        409,
      );
    // Both network loss and voluntary leave allow the full reconnection window.
    time += 15000;
    await request(roomPath(room.code), b);
    time += 14000;
    await request(roomPath(room.code), b);
    expect((await request(roomPath(room.code) + '/connect', a, {})).players[0].takenOver).toBe(
      false,
    );
    expect((await request(path + '/history', a)).summary.games).toBe(0);
    time += 15000;
    await request(roomPath(room.code), b);
    time += 20001;
    const taken = await request(roomPath(room.code), b);
    expect(taken.status).toBe('playing');
    expect(taken.state.finished).toBe(false);
    expect(taken.state.bots[0]).toBe(true);
    expect(taken.players[0]).toMatchObject({ disconnected: true, takenOver: true });
    expect(taken.settlement).toBeNull();
    expect((await request(path + '/history', b)).summary.games).toBe(0);
    await eliminate(room.code, 0);
    const wonAfterBot = await request(roomPath(room.code), b);
    expect(wonAfterBot.status).toBe('finished');
    expect(wonAfterBot.settlement).toMatchObject({
      points: 120,
      outcome: 'win',
      reason: 'elimination',
    });
    await request(roomPath(room.code) + '/connect', a, {}, 409);
    const lost = await request(path + '/history', a),
      won = await request(path + '/history', b);
    expect(lost.summary).toMatchObject({ losses: 1, games: 1, wins: 0 });
    expect(lost.matches[0].points).toBe(0);
    expect(won.summary).toMatchObject({ wins: 1, games: 1, winRate: 1 });
    await eliminate(room.code, 1);
    const ended = await request(roomPath(room.code), b);
    expect(ended.status).toBe('finished');
    expect(ended.settlement.points).toBe(120);
    expect((await request(path + '/history', b)).summary.games).toBe(1);
    expect((await request(path + '/leaderboards/points', b)).me.score).toBe(120);
    const second = await pair(a, b);
    await eliminate(second.code, 1);
    await request(roomPath(second.code), a);
    const rate = (await request(path + '/leaderboards/win-rate', b)).me;
    expect(rate).toMatchObject({ score: 0.5, wins: 1, games: 2 });
    expect((await request(path + '/history', b)).summary).toMatchObject({
      wins: 1,
      losses: 1,
      games: 2,
      winRate: 0.5,
    });
    const draw = await pair(a, b);
    await eliminate(draw.code, null);
    await request(roomPath(draw.code), a);
    expect((await request(path + '/history', a)).summary).toMatchObject({
      wins: 1,
      losses: 1,
      draws: 1,
      games: 3,
    });
  }, 30000);
  it('keeps voluntary exits reconnectable for 30 seconds without settling the other player', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const room = await pair(a, b);
    time += 12000;
    await request(roomPath(room.code), a);
    await request(roomPath(room.code), b);
    const left = await request(roomPath(room.code) + '/leave', a, {});
    expect(left.status).toBe('playing');
    expect(left.settlement).toBeNull();
    expect(left.players[0]).toMatchObject({
      disconnected: true,
      reconnectUntil: time + 30000,
      takenOver: false,
    });
    expect((await request(roomPath(room.code), b)).status).toBe('playing');
  });
  it('resumes voluntary departures before the deadline and otherwise keeps playing the bot with fair rewards', async () => {
    for (const quitterSeat of [0, 1]) {
      const players = await Promise.all([player(), player()]),
        room = await pair(players[0], players[1]);
      time += 12000;
      for (const p of players) await request(roomPath(room.code), p);
      const quitter = players[quitterSeat],
        stayer = players[1 - quitterSeat];
      const left = await request(roomPath(room.code) + '/leave', quitter, {});
      time += 15000;
      await request(roomPath(room.code), stayer);
      time += 14999;
      const returned = await request(roomPath(room.code) + '/connect', quitter, {});
      expect(returned.players[quitterSeat]).toMatchObject({
        left: false,
        disconnected: false,
        takenOver: false,
      });
      expect(returned.status).toBe('playing');
      expect(returned.settlement).toBeNull();
      const again = await request(roomPath(room.code) + '/leave', quitter, {});
      expect(again.players[quitterSeat].reconnectUntil).toBeGreaterThan(
        left.players[quitterSeat].reconnectUntil,
      );
      time += 15000;
      await request(roomPath(room.code), stayer);
      time += 14999;
      const waiting = await request(roomPath(room.code), stayer);
      expect(waiting.players[quitterSeat].takenOver).toBe(false);
      // Retrying leave must not extend the already agreed deadline.
      const retried = await request(roomPath(room.code) + '/leave', quitter, {});
      expect(retried.players[quitterSeat].reconnectUntil).toBe(
        again.players[quitterSeat].reconnectUntil,
      );
      time += 1;
      const taken = await request(roomPath(room.code), stayer);
      expect(taken.status).toBe('playing');
      expect(taken.state.bots[quitterSeat]).toBe(true);
      expect(taken.settlement).toBeNull();
      await request(roomPath(room.code) + '/connect', quitter, {}, 409);
      const stored = await storedRoom(room.code);
      const state = stored.players[0]!.state as {
        simulation: {
          pilotSide: number;
          ammoSpent: number;
          hitShots: number;
          duelStats: { ammoSpent: number; hitShots: number }[];
        };
      };
      Object.assign(state.simulation.duelStats[1 - quitterSeat]!, { ammoSpent: 3, hitShots: 1 });
      if (state.simulation.pilotSide === 1 - quitterSeat)
        Object.assign(state.simulation, { ammoSpent: 3, hitShots: 1 });
      await database.db.execute(
        sql`update runtime.competition_rooms set data=${JSON.stringify(stored)}::jsonb where code=${room.code}`,
      );
      await eliminate(room.code, quitterSeat);
      const won = await request(roomPath(room.code), stayer),
        lost = await request(roomPath(room.code), quitter);
      expect(won.settlement).toMatchObject({ outcome: 'win', points: 120, coins: 200, xp: 140 });
      expect(lost.settlement).toMatchObject({ outcome: 'loss', points: 0, coins: 0, xp: 0 });
      expect((await request(roomPath(room.code), stayer)).settlement).toEqual(won.settlement);
      expect((await request(path + '/history', stayer)).summary).toMatchObject({
        games: 1,
        wins: 1,
      });
      const retained = await request(roomPath(room.code) + '/rematch', stayer, {});
      expect(retained).toMatchObject({ code: room.code, status: 'waiting' });
      expect(retained.players).toHaveLength(1);
    }
  }, 30000);
  it('does not let an old result tab reclaim a round already claimed through create or match', async () => {
    for (const operation of ['rooms', 'match']) {
      const [a, b] = await Promise.all([player(), player()]);
      const room = await pair(a, b),
        oldLease = leases.get(`${b.playerId}:${room.code}`);
      await eliminate(room.code, 1);
      await request(roomPath(room.code) + '/rematch', a, {});
      const claimed = await request(path + '/' + operation, b, {});
      expect(claimed.code).toBe(room.code);
      expect(
        (await request(roomPath(room.code) + '/rematch', b, { leaseId: oldLease }, 409)).error,
      ).toBe('STALE_LEASE');
      expect((await request(roomPath(room.code) + '/ready', b, {})).players[1].ready).toBe(true);
    }
  });
  it('preserves a takeover bot victory and active spectator identity across rounds', async () => {
    const [a, b, watcher] = await Promise.all([player(), player(), player()]);
    const room = await pair(a, b);
    await request(roomPath(room.code) + '/spectate', watcher, {});
    await request(roomPath(room.code) + '/leave', a, {});
    time += 15000;
    await request(roomPath(room.code), b);
    await request(roomPath(room.code), watcher);
    time += 15000;
    await request(roomPath(room.code), b);
    await eliminate(room.code, 1);
    const lost = await request(roomPath(room.code), b);
    expect(lost).toMatchObject({
      settlement: { outcome: 'loss' },
      state: { winner: 0, simulation: { phase: 'failure' } },
    });
    expect((await request(roomPath(room.code), a)).settlement).toMatchObject({
      outcome: 'loss',
      coins: 0,
      xp: 0,
      points: 0,
    });
    for (let i = 0; i < 3; i++) {
      const watched = await request(roomPath(room.code), watcher);
      expect(watched).toMatchObject({
        you: -1,
        spectator: true,
        settlement: null,
        state: { winner: 0, simulation: { phase: 'success' } },
      });
      expect(watched.leaseId).toBeUndefined();
      time += 15000;
    }
    await request(roomPath(room.code) + '/rematch', b, {});
    const waiting = await request(roomPath(room.code), watcher);
    expect(waiting).toMatchObject({
      code: room.code,
      status: 'waiting',
      you: -1,
      spectator: true,
      state: null,
      settlement: null,
    });
    expect(waiting.leaseId).toBeUndefined();
  });
  it('keeps the bot as winner when its only human player loses', async () => {
    const a = await player(),
      room = await request(path + '/rooms', a, { mode: 'bot' });
    await request(roomPath(room.code) + '/ready', a, {});
    time += 1201;
    await eliminate(room.code, 0);
    const ended = await request(roomPath(room.code), a);
    expect(ended).toMatchObject({
      status: 'finished',
      settlement: { outcome: 'loss', reason: 'elimination' },
      state: { finished: true, winner: 1, simulation: { phase: 'failure' } },
    });
  });
  it('gives no pre-start result and records two abandoned losses without points', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const room = await pair(a, b);
    time -= 1201;
    await request(roomPath(room.code) + '/leave', a, {});
    expect((await request(path + '/history', a)).summary.games).toBe(0);
    const waiting = await request(roomPath(room.code), b);
    expect(waiting).toMatchObject({ status: 'waiting', you: 0, state: null });
    expect(waiting.players).toHaveLength(1);
    await request(roomPath(room.code) + '/leave', b, {});
    await pair(a, b);
    time += 35001;
    const record = await request(path + '/history', a);
    expect(record.summary).toMatchObject({ losses: 1, games: 1 });
    expect(record.matches[0]).toMatchObject({ reason: 'abandoned', points: 0 });
    expect((await request(path + '/history', b)).summary).toMatchObject({ losses: 1, games: 1 });
  });
  it('retries room code collisions and accepts old 12-hex invitations', async () => {
    const [a, b, c] = await Promise.all([player(), player(), player()]);
    const first = await request(path + '/rooms', a, {});
    roomCodes.push(Number(first.code));
    const second = await request(path + '/rooms', b, {});
    expect(second.code).not.toBe(first.code);
    const legacy = 'ABCDEF' + second.code;
    const rows = await database.db.execute(
      sql`select data from runtime.competition_rooms where code=${second.code}`,
    );
    const data = { ...(rows[0]!.data as object), code: legacy };
    await database.db.execute(
      sql`update runtime.competition_rooms set code=${legacy},data=${JSON.stringify(data)}::jsonb where code=${second.code}`,
    );
    expect((await request(path + '/rooms/join', c, { code: legacy })).code).toBe(legacy);
    await request(roomPath(first.code) + '/leave', a, {});
  });

  it('sweeps abandoned rooms without reads and pages history by immutable match identity', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const live = await pair(a, b);
    time += 30001;
    await Promise.all([store.sweepRooms(), store.sweepRooms()]);
    const saved = await database.db.execute(
      sql`select data from runtime.competition_rooms where code=${live.code}`,
    );
    expect((saved[0]!.data as { status: string }).status).toBe('abandoned');
    for (let i = 0; i < 22; i++) {
      const id = randomUUID();
      const room = {
        id,
        code: '777777',
        game: 'night-overwatch',
        version: 'night-duel-v2',
        status: 'finished' as const,
        seed: 1,
        createdAt: time - 5000,
        startedAt: time - 4000,
        deadline: time,
        mode: 'friend',
        players: [
          {
            id: a.playerId,
            ready: true,
            seq: 0,
            state: null,
            result: {
              finished: true,
              eligible: true,
              score: 1,
              secondary: 1,
              outcome: 'win' as const,
            },
          },
          {
            id: b.playerId,
            ready: true,
            seq: 0,
            state: null,
            result: {
              finished: true,
              eligible: true,
              score: 0,
              secondary: 1,
              outcome: 'loss' as const,
            },
          },
        ],
      };
      await database.db.transaction(async (tx) => {
        await settleNightRoom(tx, room, time, 'elimination');
        await settleNightRoom(tx, { ...room, settledAt: undefined }, time, 'elimination');
      });
    }
    const first = await request(path + '/history', a);
    expect(first.summary).toMatchObject({ wins: 22, losses: 1, games: 23 });
    expect(first.matches).toHaveLength(20);
    const next = await request(path + '/history?cursor=' + first.nextCursor, a);
    expect(next.matches).toHaveLength(3);
    expect(next.nextCursor).toBeUndefined();
    expect(new Set([...first.matches, ...next.matches].map((m) => m.id)).size).toBe(23);
    expect((await request(path + '/leaderboards/points', a)).me.score).toBe(22 * 120);
    await request(path + '/history?cursor=bad', a, undefined, 422);
    expect((await request(path + '/history', b)).summary).toMatchObject({
      wins: 0,
      losses: 23,
      games: 23,
    });
  });
  it('migrates legacy clears once atomically and refreshes only the new clear owner', async () => {
    // The fixture injects pre-migration history after other tests have read boards.
    await database.db.execute(
      sql`update runtime.competition_matches set data='{}'::jsonb where id='night-migration:highest-clear-v2'`,
    );
    const [a, b] = await Promise.all([player(), player()]);
    for (const [level, version, ms] of [
      ['corridor-01', 'v6', 5000],
      ['corridor-01', 'v7', 4000],
      ['operation-006', 'v7', 7000],
    ] as const) {
      await database.db.execute(
        sql`insert into runtime.competition_results values(${randomUUID()},${`night-overwatch:level-${level}:night-input-replay-${version}`},${a.playerId},1,${ms},${time})`,
      );
    }
    await database.db.execute(
      sql`insert into runtime.competition_results values(${randomUUID()},'night-overwatch:level-corridor-01:night-input-replay-v7',${b.playerId},1,6000,${time})`,
    );
    await expect(
      database.db.transaction(async (tx) => {
        await backfillNightClears(tx, time);
        throw Error('rollback migration');
      }),
    ).rejects.toThrow('rollback migration');
    expect(
      await database.db.execute(
        sql`select id from runtime.competition_matches where id='night-migration:highest-clear-v2' and data->>'status'='complete'`,
      ),
    ).toHaveLength(0);
    await Promise.all([a, b].map((p) => store.prepareNightBoards(p.playerId)));
    const marker = await database.db.execute(
      sql`select data,created_at from runtime.competition_matches where id='night-migration:highest-clear-v2'`,
    );
    expect(marker).toHaveLength(1);
    expect(marker[0]!.data).toEqual({ status: 'complete' });
    expect((await request(path + '/leaderboards/clears', a)).me.score).toBe(6);
    expect((await request(path + '/leaderboards/level-corridor-01', a)).me).toBeNull();
    expect(
      (await request(path + '/leaderboards/level-corridor-01?ruleVersion=night-records-v1', a)).me
        .secondary,
    ).toBe(4000);
    expect((await request(path + '/leaderboards/points', a)).me).toBeNull();
    expect((await request(path + '/history', a)).summary.games).toBe(0);
    const before = await database.db.execute(
      sql`select * from runtime.competition_best where board=${nightBoard('clears')} and player_id=${b.playerId}`,
    );
    time += 1000;
    // Later reads must not scan old history again or rewrite another player's aggregate.
    await database.db.execute(
      sql`insert into runtime.competition_results values(${randomUUID()},'night-overwatch:level-patrol-03:night-input-replay-v7',${b.playerId},1,6000,${time})`,
    );
    await store.prepareNightBoards(b.playerId);
    expect(
      await database.db.execute(
        sql`select data,created_at from runtime.competition_matches where id='night-migration:highest-clear-v2'`,
      ),
    ).toEqual(marker);
    await database.db.transaction(async (tx) => {
      await nightLedgerLock(tx);
      await tx.execute(
        sql`insert into runtime.competition_results values(${randomUUID()},${nightBoard('clear-patrol-03')},${a.playerId},1,8000,${time})`,
      );
      await refreshNightClears(tx, time, a.playerId);
    });
    expect((await request(path + '/leaderboards/clears', a)).me.score).toBe(6);
    const achieved = await database.db.execute(
      sql`select updated_at from runtime.competition_best where board=${nightBoard('clears')} and player_id=${a.playerId}`,
    );
    await database.db.transaction(async (tx) => {
      await nightLedgerLock(tx);
      await refreshNightClears(tx, time + 1000, a.playerId);
    });
    expect(
      await database.db.execute(
        sql`select updated_at from runtime.competition_best where board=${nightBoard('clears')} and player_id=${a.playerId}`,
      ),
    ).toEqual(achieved);
    expect(
      await database.db.execute(
        sql`select * from runtime.competition_best where board=${nightBoard('clears')} and player_id=${b.playerId}`,
      ),
    ).toEqual(before);
    expect((await request(path + '/leaderboards/level-patrol-03', a)).me).toBeNull();
  });

  it('orders night boards by performance, points, recorded time and UUID with unique ranks beyond the top 100', async () => {
    const pilots = await Promise.all(Array.from({ length: 105 }, () => player()));
    const entries = pilots.map((pilot, i) => ({
      ...pilot,
      score: i === 0 ? 120 : i < 5 ? 119 : 118,
      points: i === 1 ? 500 : i < 5 && i > 1 ? 400 : 0,
      at: i === 4 ? time + 30 : time + 10,
    }));
    try {
      for (const entry of entries) {
        await database.db.execute(sql`insert into runtime.competition_best values
        (${nightBoard('clears')},${entry.playerId},${entry.score},0,${randomUUID()},${entry.at}),
        (${nightBoard('points')},${entry.playerId},${entry.points},0,${randomUUID()},${entry.at})`);
      }
      const expected = [...entries].sort(
        (a, b) =>
          b.score - a.score ||
          b.points - a.points ||
          a.at - b.at ||
          a.playerId.localeCompare(b.playerId),
      );
      const last = expected.at(-1)!;
      const board = await request(path + '/leaderboards/clears', last);
      expect(board.top.map((row: { playerId: string }) => row.playerId)).toEqual(
        expected.slice(0, 100).map((p) => p.playerId),
      );
      expect(board.top.map((row: { rank: number }) => row.rank)).toEqual(
        Array.from({ length: 100 }, (_, i) => i + 1),
      );
      expect(board.me).toMatchObject({ playerId: last.playerId, rank: 105, position: 105 });
      expect(board.previous).toMatchObject({ playerId: expected[103]!.playerId, rank: 104 });
      expect((await request(path + '/leaderboards/clears', last)).top).toEqual(board.top);
      await database.db.execute(
        sql`update runtime.competition_best set score=600 where board=${nightBoard('points')} and player_id=${entries[4]!.playerId}`,
      );
      expect((await request(path + '/leaderboards/clears', entries[4])).me.rank).toBe(2);
      for (const name of ['points', 'win-rate', 'level-corridor-01']) {
        const ranking = await request(path + '/leaderboards/' + name, last);
        expect(ranking.top.map((row: { rank: number }) => row.rank)).toEqual(
          ranking.top.map((_: unknown, i: number) => i + 1),
        );
      }
    } finally {
      await database.db.execute(sql`delete from runtime.competition_best where player_id in
        (${sql.join(
          pilots.map((p) => sql`${p.playerId}::uuid`),
          sql`,`,
        )})`);
    }
  }, 30000);

  it('breaks win-rate ties by human matches played, including legacy results', async () => {
    const [newcomer, veteran, higherRate] = await Promise.all([player(), player(), player()]);
    const fixtures = [
      { pilot: newcomer, score: 0.5, outcomes: ['win', 'loss'] },
      { pilot: veteran, score: 0.5, outcomes: ['win', 'win', 'loss', 'draw'] },
      { pilot: higherRate, score: 1, outcomes: ['win'] },
    ];
    try {
      for (const [i, { pilot, score, outcomes }] of fixtures.entries()) {
        await database.db.execute(sql`insert into runtime.competition_matches values
          ${sql.join(
            outcomes.map(
              (outcome) =>
                sql`(${randomUUID()},${nightBoard('history')},${JSON.stringify({ playerId: pilot.playerId, outcome })}::jsonb,${time})`,
            ),
            sql`,`,
          )}`);
        await database.db.execute(sql`insert into runtime.competition_best values
          (${nightBoard('win-rate')},${pilot.playerId},${score},0,${randomUUID()},${time + i})`);
      }
      const board = path + '/leaderboards/win-rate';
      const [newRank, veteranRank, higherRank] = await Promise.all(
        fixtures.map(({ pilot }) => request(board, pilot).then((ranking) => ranking.me)),
      );
      expect(veteranRank).toMatchObject({ score: 0.5, wins: 2, games: 4, losses: 1, draws: 1 });
      expect(newRank).toMatchObject({ score: 0.5, wins: 1, games: 2 });
      expect(higherRank.rank).toBeLessThan(veteranRank.rank);
      expect(veteranRank.rank).toBeLessThan(newRank.rank);
    } finally {
      await database.db
        .execute(sql`delete from runtime.competition_best where board=${nightBoard('win-rate')}
        and player_id in (${sql.join(
          fixtures.map(({ pilot }) => sql`${pilot.playerId}::uuid`),
          sql`,`,
        )})`);
    }
  });

  it('keeps full economy receipts private from opponents and spectators', async () => {
    const [a, b, watcher] = await Promise.all([player(), player(), player()]);
    const room = await pair(a, b);
    await request(roomPath(room.code) + '/spectate', watcher, {});
    await eliminate(room.code, 1);
    const own = await request(roomPath(room.code), a),
      other = await request(roomPath(room.code), b),
      spectator = await request(roomPath(room.code), watcher);
    expect(own.settlement).toHaveProperty('totalCoins');
    expect(other.settlement).toHaveProperty('totalXp');
    expect(spectator.settlement).toBeNull();
    for (const response of [own, other, spectator])
      for (const member of response.players) {
        expect(member.settlement).not.toHaveProperty('totalCoins');
        expect(member.settlement).not.toHaveProperty('totalXp');
        expect(member.settlement).not.toHaveProperty('inventory');
      }
  });

  it('renaming a user updates existing rankings, history and rooms without a second identity', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const room = await pair(a, b);
    await eliminate(room.code, 0);
    await request(roomPath(room.code), a);
    const prior = await request(path + '/leaderboards/points', a);
    expect((await request(path + '/history', b)).matches[0].opponent.id).toBe(a.playerId);
    const waiting = await request(path + '/rooms', a, {});
    const renamed = await request('/me', a, { nickname: '  新的夜航员  ' });
    expect(renamed).toMatchObject({ userId: a.playerId, nickname: '新的夜航员' });
    const current = await request(path + '/leaderboards/points', a);
    expect(current.me).toMatchObject({
      userId: a.playerId,
      nickname: '新的夜航员',
      score: prior.me.score,
      rank: prior.me.rank,
    });
    expect((await request(path + '/history', b)).matches[0].opponent).toMatchObject({
      id: a.playerId,
      name: '新的夜航员',
    });
    const rooms = (await request(path + '/rooms', b)).rooms;
    expect(rooms.find((r: { code: string }) => r.code === waiting.code).players[0]).toMatchObject({
      userId: a.playerId,
      nickname: '新的夜航员',
    });
    expect(
      await database.db.execute(
        sql`select id from runtime.competition_players where id=${a.playerId}`,
      ),
    ).toHaveLength(1);
  });

  it('expires idle waiting seats and legacy invitations without expiring a leased seat', async () => {
    const [a, b, c, d] = await Promise.all([player(), player(), player(), player()]);
    const legacy = await request(path + '/rooms', a, {});
    const live = await request(path + '/rooms', b, {});
    const idle = await request(path + '/rooms', c, {});
    const due = time + 300_000;
    await database.db.execute(sql`update runtime.competition_rooms
      set expires_at=9007199254740991,data=jsonb_set(data,'{deadline}','9007199254740991'::jsonb)
      where code=${legacy.code}`);
    time = due - 1000;
    await request(roomPath(live.code), b);
    leases.set(`${c.playerId}:${idle.code}`, randomUUID());
    await request(roomPath(idle.code), c);
    time = due;
    await request(roomPath(legacy.code) + '/connect', a, {}, 404);
    await request(path + '/rooms/join', d, { code: idle.code }, 404);
    await Promise.all([store.sweepRooms(), store.sweepRooms()]);
    for (const { code } of [idle, legacy])
      expect(await storedRoom(code)).toMatchObject({ status: 'expired', deadline: due });
    await request(roomPath(legacy.code) + '/rematch', a, {}, 404);
    expect((await request(roomPath(live.code), b)).status).toBe('waiting');
    expect((await request(path + '/rooms', a, {})).code).not.toBe(legacy.code);
    const listed = (await request(path + '/rooms', d)).rooms.map((r: Room) => r.code);
    expect(listed).toContain(live.code);
    expect(listed).not.toContain(idle.code);
    expect(listed).not.toContain(legacy.code);
  });

  it('sweeps concurrent disconnects even if the saved simulation is ahead of the cutoff', async () => {
    const [a, b] = await Promise.all([player(), player()]);
    const live = await pair(a, b);
    time += 1200;
    await request(roomPath(live.code), a);
    const room = await storedRoom(live.code);
    const ticks = (room.players[0]!.state as { ticks: number }).ticks;
    expect(ticks).toBeGreaterThan(3);
    for (const member of room.players)
      member.reconnectUntil = room.startedAt! + Math.ceil(((ticks - 3) * 1000) / 60);
    await database.db.execute(sql`update runtime.competition_rooms
      set data=${JSON.stringify(room)}::jsonb where code=${room.code}`);
    time += 30_001;
    await Promise.all([store.sweepRooms(), store.sweepRooms()]);
    const after = await storedRoom(room.code);
    expect(after.status).toBe('abandoned');
    expect((after.players[0]!.state as { ticks: number }).ticks).toBeGreaterThanOrEqual(ticks);
    expect(after.players.every((p) => p.settlement?.points === 0)).toBe(true);
  });

  it('retires only idle solo runs and rechecks online and last action times under lock', async () => {
    const [idle, live, active] = await Promise.all([player(), player(), player()]);
    const version = (await request(path, idle)).version;
    const create = (p: Player) =>
      request(path + '/runs', p, {
        board: 'level-corridor-01',
        levelId: 'corridor-01',
        version,
        requestId: randomUUID(),
      });
    const [a, b, c] = await Promise.all([create(idle), create(live), create(active)]);
    time += 299_999;
    await request(path + '/presence', live, { activity: 'playing' });
    await request(path + '/runs/' + c.id + '/actions', active, {
      seq: 1,
      frames: [{ ticks: 120, input: {} }],
    });
    await ranked.sweepNightRuns();
    expect((await request(path + '/runs/' + a.id, idle)).status).toBe('active');
    time++;
    await Promise.all([ranked.sweepNightRuns(), ranked.sweepNightRuns()]);
    expect(await request(path + '/runs/' + a.id, idle)).toMatchObject({
      status: 'finished',
      expiresAt: time,
      settlement: null,
    });
    await request(path + '/runs/' + a.id + '/finish', idle, { seq: 0 }, 409);
    for (const [player, run] of [
      [live, b],
      [active, c],
    ] as const)
      expect(
        (await ranked.retireExpired(player.playerId, 'night-overwatch', run.id, true)).status,
      ).toBe('active');
    time += 299_999;
    await ranked.sweepNightRuns();
    expect((await request(path + '/runs/' + b.id, live)).status).toBe('finished');
    expect((await request(path + '/runs/' + c.id, active)).status).toBe('finished');
  });

  it('preserves PostgreSQL start retries but never revives expired input', async () => {
    const a = await player(),
      b = await player(),
      wrongGame = await player('cops-robbers');
    const version = (await request(path, a)).version;
    const input = {
      board: 'level-corridor-01',
      levelId: 'corridor-01',
      version,
      requestId: randomUUID(),
    };
    const [run, concurrent] = await Promise.all([
      request(path + '/runs', a, input),
      request(path + '/runs', a, input),
    ]);
    expect(concurrent).toEqual(run);
    const actions = { seq: 1, frames: [{ ticks: 120, input: {} }] };
    await request(`${path}/runs/${run.id}/actions`, a, actions);
    const read = async (id = run.id) =>
      (
        await database.db.execute(
          sql`select data from runtime.competition_matches where id=${`ranked-run:${id}`}`,
        )
      )[0]!.data;
    const original = await read();
    expect(await request(path + '/runs', a, input)).toMatchObject({
      id: run.id,
      seq: 1,
      seed: run.seed,
    });
    expect(await read()).toEqual(original);
    expect(
      await request(
        path + '/runs',
        a,
        { ...input, board: 'level-ambush-02', levelId: 'ambush-02' },
        409,
      ),
    ).toEqual({ error: 'REQUEST_ID_CONFLICT' });
    const independent = await request(path + '/runs', b, input);
    expect(independent.id).not.toBe(run.id);
    await request(`${path}/runs/${run.id}/resume`, b, {}, 403);
    await request(`${path}/runs/${run.id}/resume`, wrongGame, {}, 403);
    await database.db.execute(
      sql`update runtime.competition_matches set data=jsonb_set(data,'{expiresAt}','0'::jsonb) where id=${`ranked-run:${run.id}`}`,
    );
    const expired = await read();
    const next = {
      seq: 2,
      frames: [{ ticks: 0, input: { command: 'setAim', args: [{ x: 0, z: 0 }] } }],
    };
    expect(await request(`${path}/runs/${run.id}/actions`, a, next, 409)).toEqual({
      error: 'RUN_EXPIRED',
    });
    expect((await request(`${path}/runs/${run.id}`, a)).expiresAt).toBe(0);
    expect(await read()).toEqual(expired);
    expect(await request(`${path}/runs/${run.id}/resume`, a, {}, 409)).toEqual({
      error: 'RUN_EXPIRED',
    });
    expect(await read()).toEqual(expired);
    // A separate valid attempt can still settle and replay its result.
    await request(`${path}/runs/${independent.id}/actions`, b, actions);
    const result = await request(`${path}/runs/${independent.id}/finish`, b, { seq: 1 });
    const finished = await read(independent.id);
    expect((await request(`${path}/runs/${independent.id}/resume`, b, {})).settlement).toEqual(
      result,
    );
    expect((await request(`${path}/runs/${independent.id}/resume`, b, {})).settlement).toEqual(
      result,
    );
    expect(await read(independent.id)).toEqual(finished);
    expect(await read()).toEqual(expired);
  });

  it('replays actual controls, ranks per level, retains faster times and rejects another player', async () => {
    const core = new URL(
      '../../../games/local/night-overwatch/assets/scripts/core/',
      import.meta.url,
    );
    const { Simulation } = await import(new URL('Simulation.ts', core).href);
    const { observeNightInputs, RANKED_RULE_VERSION } = await import(
      new URL('Replay.ts', core).href
    );
    const a = await player(),
      b = await player();
    const runOnce = async (delay: number, assisted = false) => {
      const run = await request(path + '/runs', a, {
        board: 'level-corridor-01',
        levelId: 'corridor-01',
        version: RANKED_RULE_VERSION,
      });
      await request(`${path}/runs/${run.id}`, b, undefined, 403);
      const sim = new Simulation();
      sim.start();
      const frames: { input: Record<string, unknown>; ticks: number }[] = [];
      observeNightInputs(sim, (input: Record<string, unknown>, ticks: number) => {
        const previous = frames.at(-1);
        if (ticks && previous && !Object.keys(previous.input).length && previous.ticks < 600)
          previous.ticks += ticks;
        else frames.push({ input, ticks });
      });
      if (assisted) sim.grantHomingAmmo(2);
      sim.choose(2);
      for (let i = 0; i < 6000 && sim.phase === 'playing'; i++) {
        const target = sim.units.find(
          (u: { friendly: boolean; hp: number }) => !u.friendly && u.hp > 0,
        );
        if (target && sim.time >= delay && !sim.shots.length && !sim.guns[2].cooldown) {
          sim.setAim({ x: target.x, z: target.z });
          sim.fire();
        }
        sim.step(1 / 60);
      }
      expect(sim.phase).toBe('success');
      let seq = 0;
      while (frames.length) {
        const batch: typeof frames = [];
        let ticks = 0;
        while (frames.length && batch.length < 500 && ticks + frames[0]!.ticks <= 2400) {
          const frame = frames.shift()!;
          batch.push(frame);
          ticks += frame.ticks;
        }
        time += Math.ceil((ticks * 1000) / 120);
        await request(`${path}/runs/${run.id}/actions`, a, { seq: ++seq, frames: batch });
      }
      const result = await request(`${path}/runs/${run.id}/finish`, a, { seq });
      expect(result.accepted).toBe(true);
      expect(result.points).toBe(100);
      expect(result.clears).toBe(1);
      expect(result.assisted).toBe(assisted);
      expect(result.fastestEligible).toBe(!assisted);
      expect(result.secondary).toBe(Math.round(sim.completionTime * 1000));
      expect(await request(`${path}/runs/${run.id}/finish`, a, { seq })).toEqual(result);
      return result.secondary;
    };
    await runOnce(0, true);
    expect((await request(path + '/leaderboards/level-corridor-01', a)).me).toBeNull();
    expect((await request(path + '/leaderboards/clears', a)).me.score).toBe(1);
    const first = await runOnce(2),
      slower = await runOnce(5);
    expect(slower).toBeGreaterThan(first);
    expect((await request(path + '/leaderboards/level-corridor-01', a)).me.secondary).toBe(first);
    const best = await runOnce(0);
    expect(best).toBeLessThan(first);
    const board = await request(path + '/leaderboards/level-corridor-01', a);
    expect(board.me.playerId).toBe(a.playerId);
    expect(board.me.secondary).toBe(best);
    expect(
      board.top.filter((row: { playerId: string }) => row.playerId === a.playerId),
    ).toHaveLength(1);
    expect((await request(path + '/leaderboards/level-ambush-02', a)).me).toBe(null);
    expect((await request(path + '/leaderboards/clears', a)).me.score).toBe(1);
    expect((await request(path + '/leaderboards/points', a)).me.score).toBe(400);
    expect((await request(path + '/history', a)).summary.games).toBe(0);
  }, 30000);
});
