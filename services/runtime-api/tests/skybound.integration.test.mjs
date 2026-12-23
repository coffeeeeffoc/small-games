import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { sql } from 'drizzle-orm';
import { expect, it } from 'vitest';
import { registerCompetition } from '../src/competition/routes.js';
import { createCompetitionStore } from '../src/competition/store.js';
import { createRankedStore } from '../src/competition/ranked-store.js';
import duel from '../rules/skybound.mjs';
import solo from '../rules/skybound-ranked.mjs';
import {
  newRun,
  advanceTicks,
  pilot,
  score,
} from '../../../games/local/skybound-odyssey/src/flight.mjs';
import { checkpoint, recover } from '../../../games/local/skybound-odyssey/src/protocol.mjs';

const game = duel.id,
  version = duel.version;
it('withdrawing mid-run cannot win by distance and a finished rider keeps the original time', () => {
  const state = duel.initial(8, 'snowline');
  const [a, b] = state.lanes;
  state.played = [true, true];
  a.d = 250;
  a.clearedGaps = 1;
  expect(duel.withdraw(state, 3200, 0)).toBe(true);
  expect(a.withdrawn).toBe(true);
  b.status = 'failed';
  expect(duel.result(state, 0)).toMatchObject({ score: 0, eligible: true });
  expect(duel.result(state, 1)).toMatchObject({ score: 3, eligible: true });
  b.status = 'complete';
  duel.withdraw(state, 6000, 1);
  expect(b.status).toBe('complete');
});
it('skybound verifies input shape, clocks, both participants and frame-consistent reconnects', () => {
  const state = duel.initial(81, 'snowline');
  const cmd = { start: 0, frames: [{ ticks: 30, input: { steer: 0.5 } }] };
  for (const bad of [
    { ...cmd, start: 42 },
    { ...cmd, score: 1 },
    ...[{ jump: 1 }, { steer: 2 }, { throttle: '1' }, { skill: 3 }, { x: 0 }, { score: 1000 }].map(
      (input) => ({ start: 0, frames: [{ ticks: 2, input }] }),
    ),
  ]) {
    expect(() => duel.action(state, bad, 3400, 0)).toThrow();
  }
  expect(() => duel.action(state, cmd, 3020, 0)).toThrow();
  duel.action(state, cmd, 3250, 0);
  expect(() => duel.action(state, cmd, 3250, 0)).toThrow();
  duel.advance(state, 3400);
  const original = state.lanes[0];
  const r = recover('snowline', 81, JSON.parse(JSON.stringify(duel.view(state))).lanes[0]);
  for (let i = 0; i < 1500 && r.status === 'playing'; i++) {
    const input = pilot(original);
    advanceTicks(original, input, 5);
    advanceTicks(r, input, 5);
  }
  expect(checkpoint(r)).toEqual(checkpoint(original));
  expect(r.status).toBe('complete');
  duel.advance(state, 90000);
  expect(duel.result(state, 0)).toMatchObject({ finished: true, eligible: false });
  const wind = duel.initial(5, 'cloudpass');
  duel.action(wind, { start: 0, frames: [{ ticks: 135, input: {} }] }, 4150, 0);
  expect(Math.abs(wind.lanes[0].x)).toBeGreaterThan(0.1);
  expect(wind.played[0]).toBe(false);
  duel.action(
    wind,
    {
      start: 130,
      frames: [
        { ticks: 5, input: { steer: 1 } },
        { ticks: 6, input: {} },
      ],
    },
    4200,
    0,
  );
  expect(wind.played[0]).toBe(false);
  duel.action(wind, { start: 141, frames: [{ ticks: 6, input: { steer: 0.7 } }] }, 4300, 0);
  expect(wind.played[0]).toBe(true);
  const endless = solo.create('endless', 1);
  const back = solo.apply(JSON.parse(JSON.stringify(endless)), [{ ticks: 12, input: {} }]);
  expect(back.run.d).toBeGreaterThan(0);
  expect(back.run.length).toBe(Infinity);
});
const url = process.env.COMPETITION_TEST_DATABASE_URL;
it.skipIf(!url)(
  'skybound HTTP club, verified progression, duel, ranking and reward receipts',
  async () => {
    if (new URL(url).pathname !== '/competition_test')
      throw Error('Isolated test database required');
    const db = openDatabase(url, 'runtime');
    const app = Fastify();
    let at = Date.now();
    const store = createCompetitionStore(db.db, new Map([[game, duel]]), () => at);
    const ranked = createRankedStore(
      db.db,
      new Map([[game, solo]]),
      async () => ({ authenticated: true }),
      () => at,
    );
    await registerCompetition(app, store, {}, undefined, undefined, ranked);
    async function fetch(path, token, body, status = 200) {
      const r = await app.inject({
        method: body ? 'POST' : 'GET',
        url: '/api/competition/v1' + (token ? '/games/' + game : '') + path,
        headers: token ? { authorization: 'Bearer ' + token } : {},
        ...(body ? { payload: body } : {}),
      });
      expect(r.statusCode, path + ' ' + r.body.slice(0, 250)).toBe(status);
      return r.json();
    }
    try {
      const guest = () => fetch('/sessions/guest', undefined, { game });
      const a = await guest(),
        b = await guest(),
        c = await guest();
      const call = (p, d, s) => fetch(p, a.token, d, s);
      const compact = (id) =>
        db.db.execute(sql`update runtime.competition_matches
          set data=data || jsonb_build_object('state', null, 'retainedAt', ${at}::bigint)
          where id=${'ranked-run:' + id} and data->>'status'='finished'`);
      const tx = (action, id = '', requestId = randomUUID(), s = 200) =>
        call('/club/wallet', { action, id, requestId }, s);
      expect((await call('/club')).me.id).toBe(a.playerId);
      expect((await call('/club/wallet')).wallet.balance).toBe(60);
      const requestId = randomUUID();
      await tx('sign', '', requestId);
      expect((await tx('sign', '', requestId)).wallet.balance).toBe(90);
      await tx('draw', '', requestId, 409);
      await tx('purchase', 'bracer');
      await tx('equip', 'bracer');
      await tx('socket', 'heart-0');
      await tx('forge', 'heart-0');
      await tx('learn', 't00');
      await tx('learn', 't88', randomUUID(), 422);
      await call('/runs', { board: 'campaign', levelId: 'cloudpass', version }, 422);
      const aborted = await call('/runs', {
        board: 'campaign',
        levelId: 'journey-snowline',
        version,
      });
      const stop = '/runs/' + aborted.id;
      await fetch(stop + '/cancel', b.token, {}, 403);
      await call(stop + '/cancel', {});
      expect(await call(stop)).toMatchObject({ status: 'finished', settlement: null });
      await compact(aborted.id);
      expect(await call(stop + '/cancel', {})).toMatchObject({ status: 'finished' });
      expect(await call(stop)).not.toHaveProperty('stats');
      await fetch(stop, b.token, undefined, 403);
      expect((await call('/club/wallet')).wallet.games).toBe(0);
      for (const assisted of [true, false]) {
        const start = await call('/runs', {
          board: 'campaign',
          levelId: assisted ? 'journey-snowline' : 'snowline',
          version,
        });
        expect(start.stats.health).toBe(assisted ? 112 : 100);
        expect(start.stats.bracer).toBe(assisted);
        const r = newRun('snowline', start.seed, { stats: start.stats });
        const base = '/runs/' + start.id;
        await call(
          base + '/actions',
          { seq: 1, frames: [{ ticks: 1, input: { score: 10000 } }] },
          422,
        );
        let seq = 0;
        while (r.status === 'playing') {
          const frames = [];
          while (frames.length < 140 && r.status === 'playing') {
            const input = pilot(r);
            advanceTicks(r, input, 6);
            frames.push({ ticks: 6, input });
          }
          at += frames.length * 50;
          await call(base + '/actions', { seq: ++seq, frames });
        }
        expect(r.status).toBe('complete');
        const end = await call(base + '/finish', { seq });
        expect(end.assisted).toBe(assisted);
        expect(end.accepted).toBe(!assisted);
        expect(end.gain.first).toBe(assisted);
        expect(await call(base + '/finish', { seq })).toEqual(end);
        await compact(start.id);
        const past = await call(base);
        expect(past).toMatchObject({ status: 'finished', settlement: end });
        expect(past).not.toHaveProperty('stats');
        expect(await call(base + '/finish', { seq })).toEqual(end);
        const board = await call('/club/rankings?board=level-score&mode=campaign&level=1');
        if (assisted) expect(board.me).toBeFalsy();
        else expect(board.me.value).toBe(score(r));
        const wallet = (await call('/club/wallet')).wallet;
        expect(wallet.games).toBe(assisted ? 1 : 2);
        await tx('bonus', start.id);
        expect((await tx('bonus', start.id)).wallet.balance).toBe(wallet.balance + 20);
        await fetch(
          '/club/wallet',
          b.token,
          { action: 'bonus', requestId: randomUUID(), id: start.id },
          422,
        );
      }
      await tx('task', 'daily-plays');
      expect((await tx('task', 'daily-plays')).message).toMatch(/已领取/);
      const spin = await tx('draw');
      expect(spin.prize.index).toBe(spin.wallet.recentDraws[0].index);
      const { code } = await call('/rooms', {
        mode: 'snowline',
        visibility: 'private',
        password: '2222',
      });
      const room = '/rooms/' + code;
      await fetch('/rooms/join', b.token, { code, password: '7777' }, 403);
      await fetch('/club', b.token);
      await call('/club/messages', {
        requestId: randomUUID(),
        text: '一起滑行',
        roomCode: code,
        recipientId: b.playerId,
      });
      expect((await fetch('/club', b.token)).inbox[0].roomCode).toBe(code);
      expect((await fetch('/club', c.token)).inbox).toHaveLength(0);
      await fetch('/rooms/join', b.token, { code, password: '2222' });
      await call(room + '/ready', { ready: true });
      const go = await fetch(room + '/ready', b.token, { ready: true });
      expect(go.status).toBe('playing');
      expect(go.state.seed).toBeTypeOf('number');
      at = go.startedAt + 3000;
      for (let k = 0; k < 9; k++) {
        at += 500;
        const input = k === 5 ? { jump: true } : {};
        const command = { seq: k + 1, action: { start: k * 60, frames: [{ ticks: 60, input }] } };
        await call(room + '/actions', command);
        if (k === 0)
          await fetch(room + '/actions', b.token, {
            seq: 1,
            action: { start: 0, frames: [{ ticks: 60, input: { steer: 0.15 } }] },
          });
      }
      at += 6000;
      const end = await call(room);
      expect(end.status).toBe('finished');
      expect(end.results.every((r) => r.rated)).toBe(true);
      expect((await fetch(room, b.token)).state).toEqual(end.state);
      expect((await call('/club/rankings?board=points')).me.value).toBe(3);
      expect((await call('/club/rankings?board=win-rate')).me.id).toBe(a.playerId);
      const replay = await call(room + '/rematch', {});
      expect(replay.rematch).toBeTruthy();
      const quick = { mode: 'wavecrest', version };
      await call('/match', { ...quick, mode: 'test' }, 422);
      await call('/match', { ...quick, recover: true }, 404);
      const queue = await call('/match', quick);
      expect((await call('/match', { ...quick, recover: true })).code).toBe(queue.code);
      await fetch('/match', c.token, { ...quick, recover: true }, 404);
      expect(queue.mode).toBe('wavecrest');
      await call('/rooms/' + queue.code + '/leave', {});
      const ticket = await fetch('/match', c.token, quick);
      await fetch('/match', b.token, { ...quick, version: 'expired' }, 409);
      const waiting = await call('/match', { ...quick, mode: 'cloudpass' });
      expect(waiting.code).not.toBe(ticket.code);
      expect(waiting.mode).toBe('cloudpass');
      const match = await fetch('/match', b.token, quick);
      await call('/rooms/' + waiting.code + '/leave', {});
      expect(match.code).toBe(ticket.code);
      expect(match.status).toBe('playing');
      const quit = '/rooms/' + match.code;
      expect((await fetch(quit + '/leave', c.token, {})).status).toBe('abandoned');
      const losing = await fetch('/match', c.token, { mode: 'snowline', version });
      const race = await fetch('/match', b.token, { mode: 'snowline', version });
      expect(race.code).toBe(losing.code);
      const runPath = '/rooms/' + race.code;
      at = race.startedAt + 3000;
      for (let k = 0; k < 10; k++) {
        at += 500;
        const action = {
          start: k * 60,
          frames: [{ ticks: 60, input: k === 5 ? { jump: true } : {} }],
        };
        await fetch(runPath + '/actions', b.token, { seq: k + 1, action });
        if (k === 0)
          await fetch(runPath + '/actions', c.token, {
            seq: 1,
            action: { start: 0, frames: [{ ticks: 60, input: { steer: 0.12 } }] },
          });
      }
      const left = await fetch(runPath + '/leave', c.token, {});
      expect(left.status).toBe('playing');
      expect(left.state.lanes[0].status).toBe('failed');
      expect(left.state.lanes[1].status).toBe('playing');
      await fetch('/match', c.token, { mode: 'snowline', version, recover: true }, 404);
      expect(
        (await fetch('/match', b.token, { mode: 'snowline', version, recover: true })).code,
      ).toBe(race.code);
      at += 6000;
      const final = await fetch(runPath, b.token);
      expect(final.status).toBe('finished');
      expect(final.results.map((r) => r.rated)).toEqual([true, true]);
      expect(final.results.map((r) => r.result.score)).toEqual([0, 3]);
      expect((await fetch(runPath + '/leave', c.token, {})).results).toEqual(final.results);
    } finally {
      await app.close();
      await db.close();
    }
  },
  60000,
);
