import { randomUUID } from 'node:crypto';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createCompetitionStore } from '../src/competition/store.js';
import { createRankedStore } from '../src/competition/ranked-store.js';
import type { Rule } from '../src/competition/types.js';
import type { CompetitionControl } from '../src/competition/control.js';
import { createThreeChooseTwoStore } from '../src/three-choose-two/store.js';
import type { Engine } from '../src/three-choose-two/types.js';
import { rule } from './ranked-fixture.js';

const url = process.env.COMPETITION_TEST_DATABASE_URL;
describe.skipIf(!url)('inactivity on existing PostgreSQL checkpoints', () => {
  let database: ReturnType<typeof openDatabase>;
  let time = Date.now();
  const now = () => time;
  beforeAll(() => {
    if (!url || new URL(url).pathname !== '/competition_test')
      throw Error('Use isolated competition_test');
    database = openDatabase(url, 'runtime');
  });
  afterAll(async () => {
    await database?.close();
  });

  it('checks a legacy action under the run lock across restarts and concurrent sweeps', async () => {
    const game = 'tower-brake';
    const lobby = createCompetitionStore(database.db, new Map(), now);
    const { playerId: owner } = await lobby.guestSession({ game });
    const rules = new Map([[game, { ...rule, id: game }]]);
    let state = 'enabled';
    const control = {
      lock: async () => ({ gameId: game, state, killEpoch: 0 }),
    } as unknown as CompetitionControl;
    const connect = () =>
      createRankedStore(database.db, rules, async () => ({ authenticated: false }), now, control);
    const store = connect();
    const open = () => store.create(owner, game, 'endless', undefined, 'v1');
    const [old, fresh, mismatched] = await Promise.all([open(), open(), open()]);
    const key = 'ranked-run:' + fresh.id;
    const input = { seq: 1, frames: [{ ticks: 1, input: {} }] };
    await store.actions(owner, game, mismatched.id, input);
    await database.db
      .execute(sql`update runtime.competition_matches set board='inconsistent-test-board'
    where id=${'ranked-action:' + mismatched.id + ':1'}`);
    time += 299_999;
    await store.actions(owner, game, fresh.id, input);
    await database.db.execute(
      sql`update runtime.competition_matches set data=data-'lastActionAt' where id=${key}`,
    );
    time++;
    const restart = connect();
    const stored = async (id: string) => {
      const [row] = await database.db.execute(
        sql`select data from runtime.competition_matches where id=${'ranked-run:' + id}`,
      );
      return row?.data;
    };
    await expect(restart.actions(owner, game, old.id, input)).rejects.toMatchObject({
      code: 'RUN_EXPIRED',
    });
    expect(await restart.get(owner, game, fresh.id)).toMatchObject({
      status: 'active',
      expiresAt: time + 299_999,
    });
    await database.db.transaction(async (tx) => {
      await tx.execute(
        sql`select id from runtime.competition_matches where id=${'ranked-run:' + old.id} for update`,
      );
      await restart.sweepIdleRuns();
      expect(await stored(old.id)).toMatchObject({ status: 'active' });
    });
    state = 'disabled';
    await restart.sweepIdleRuns();
    expect(await stored(old.id)).toMatchObject({ status: 'active' });
    state = 'enabled';
    await Promise.all([restart.sweepIdleRuns(), restart.sweepIdleRuns()]);
    expect(await stored(old.id)).toMatchObject({ status: 'finished', expiresAt: time });
    expect(await stored(mismatched.id)).toMatchObject({ status: 'active' });
    expect(await stored(fresh.id)).toMatchObject({ status: 'active' });
    time += 299_999;
    await expect(restart.finish(owner, game, fresh.id, 1)).rejects.toMatchObject({
      code: 'RUN_EXPIRED',
    });
    await restart.sweepIdleRuns();
    expect(await stored(fresh.id)).toMatchObject({ status: 'finished', expiresAt: time, seq: 1 });
    expect(await stored(fresh.id)).not.toHaveProperty('settlement');
    await store.cancel(owner, game, mismatched.id);
  });

  it('trims legacy waiting deadlines without renewing an invitation via the list', async () => {
    const game = 'flick-arena';
    const rule = (await import(new URL('../rules/flick.mjs', import.meta.url).href))
      .default as Rule;
    const store = createCompetitionStore(database.db, new Map([[game, rule]]), now);
    const { playerId: a } = await store.guestSession({ game }),
      { playerId: b } = await store.guestSession({ game });
    const old = await store.create(a, game, { mode: 'duel', visibility: 'public' });
    const live = await store.create(b, game, { mode: 'duel', visibility: 'public' });
    await database.db.execute(sql`update runtime.competition_rooms set expires_at=expires_at+600000,
     data=jsonb_set(data-'lastActivityAt','{deadline}',to_jsonb(expires_at+600000)) where code=${old.code}`);
    time += 299_999;
    expect(await store.roomAction(b, live.code, 'get')).toMatchObject({ status: 'waiting' });
    time++;
    await expect(store.roomAction(b, old.code, 'join')).rejects.toMatchObject({
      code: 'INVITATION_NOT_FOUND',
    });
    expect((await store.listRooms(b, game)).rooms.map((r) => r.code)).not.toContain(old.code);
    await Promise.all([store.sweepRooms(), store.sweepRooms()]);
    const [row] = await database.db.execute(
      sql`select data from runtime.competition_rooms where code=${old.code}`,
    );
    expect(row?.data).toMatchObject({ status: 'expired', deadline: time });
    expect(await store.roomAction(b, live.code, 'get')).toMatchObject({ status: 'waiting' });
    await store.roomAction(b, live.code, 'leave');
  });

  it('settles a previous 24-hour placement session at five minutes with no client poll', async () => {
    const moduleName = '@coffeeeeffoc/place-and-clear/engine';
    const engine = (await import(moduleName)) as Engine;
    const store = createThreeChooseTwoStore(database.db, engine, now);
    const lobby = createCompetitionStore(database.db, new Map(), now);
    const { playerId } = await lobby.session(
      'wechat',
      'test-' + randomUUID(),
      randomUUID(),
      'three-choose-two',
    );
    const first = await store.create(playerId);
    await database.db.execute(sql`update runtime.three_choose_two_sessions
     set expires_at=created_at+86400000,data=jsonb_set(data,'{expiresAt}',to_jsonb(created_at+86400000)) where id=${first.id}`);
    time += 300_000;
    await store.expireDue();
    const [row] = await database.db.execute(
      sql`select status, expires_at,data from runtime.three_choose_two_sessions where id=${first.id}`,
    );
    expect(row?.status).toBe('finished');
    expect(Number(row?.expires_at)).toBe(time);
    expect(row?.data).toMatchObject({ expiresAt: time, settlement: { reason: 'SESSION_EXPIRED' } });
    expect((await store.create(playerId)).id).not.toBe(first.id);
  });
});
