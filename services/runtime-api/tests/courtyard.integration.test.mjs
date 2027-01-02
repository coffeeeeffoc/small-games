import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { expect, it } from 'vitest';
import { registerCompetition } from '../src/competition/routes.js';
import { createCompetitionStore } from '../src/competition/store.js';
import { createRankedStore } from '../src/competition/ranked-store.js';
import { syncTurnClock } from '../src/competition/turn-clock.js';
import duel from '../rules/courtyard.mjs';
import { courtyardChallenges as solo } from '../rules/club-challenges.mjs';
import { solution } from '../../../games/local/courtyard-chess/rules/problems.mjs';

const game = duel.id;
it('keeps turn authority, hidden hands and an absolute deadline through retries and multi-actions', () => {
  const start = duel.initial(0, 'hill-peak');
  const input = Object.freeze({ ply: 0, hand: 2 });
  const one = duel.action(start, input, 2000, 0);
  expect(duel.view(one, 1)).not.toHaveProperty('positions');
  expect(one.positions).toEqual([]);
  expect(one.until).toBe(start.until);
  expect(duel.view(one, 1).hands).toEqual([-1, 0, 0]);
  expect(duel.view(one, 0).hands).toEqual([2, 0, 0]);
  expect(() => duel.action(one, { ply: 0, hand: 1 }, 3200, 0)).toThrow();
  expect(() => duel.action(one, { ply: 0, hand: 1 }, one.until, 1)).toThrow();
  const two = duel.action(one, { ply: 0, hand: 1 }, one.until - 1, 1);
  expect(two.serial).toBe(1);
  expect(two.last.reveal.slice(0, 2)).toEqual([2, 1]);
  expect(two.until).toBeGreaterThan(one.until);
  const board = duel.initial(0, 'cat-short');
  expect(() => duel.action(board, { ply: 0, from: 0, to: 1 }, -1, 0)).toThrow();
  expect(() => duel.action(board, { ply: 0, from: 0, to: 1 }, 0, 1)).toThrow();
  const cat = duel.action(board, { ply: 0, from: 0, to: 1 }, 1, 0);
  expect(cat.until).toBe(board.until);
  expect(() => duel.action(cat, { ply: 0, from: 1, to: 2 }, 2, 0)).toThrow();
  expect(() => duel.action(cat, { ply: 1, from: 1, to: 2, score: 9 }, 2, 0)).toThrow();
});
it('bounds reconnection by the earlier of the move deadline and offline grace', () => {
  const testRoom = (mode) => ({
    status: 'playing',
    startedAt: 5000,
    players: [{ id: 'a', state: duel.initial(0, mode) }, { id: 'b' }],
  });
  const r = testRoom('kiln-single');
  const advance = (room, time, id) => syncTurnClock(room, duel.turnClock, time + 5000, id);
  expect(advance(r, 5001, 'b')).toBe(false);
  expect(r.players[0]).toMatchObject({ disconnected: true, reconnectUntil: 37000 });
  expect(advance(r, 31999, 'a')).toBe(false);
  expect(r.players[0].disconnected).toBe(false);
  expect(advance(r, 37001, 'b')).toBe(true);
  expect(r.players[0].state).toMatchObject({ winner: 0, reason: '掉线超时' });
  const q = testRoom('well-rows');
  advance(q, 7000, 'b');
  expect(q.players[0].reconnectUntil).toBe(25000);
  expect(advance(q, 20000, 'a')).toBe(true);
  expect(q.players[0].state).toMatchObject({ winner: 1, reason: '思考超时' });
  const both = testRoom('hill-peak');
  expect(advance(both, 18000)).toBe(true);
  expect(both.players[0].state.winner).toBe(3);
});

const url = process.env.COMPETITION_TEST_DATABASE_URL;
it.skipIf(!url)(
  'honours random tickets, scoped invites, clocks, verified puzzles and payments in the shared database',
  async () => {
    if (new URL(url).pathname !== '/competition_test')
      throw Error('Isolated test database required');
    const db = openDatabase(url, 'runtime');
    const app = Fastify();
    let at = Date.now();
    const now = () => at;
    let killEpoch = 0;
    const control = {
      lock: async () => ({ gameId: game, state: 'enabled', killEpoch, revision: killEpoch + 1 }),
    };
    const store = createCompetitionStore(db.db, new Map([[game, duel]]), now, control);
    const ranked = createRankedStore(
      db.db,
      new Map([[game, solo]]),
      async () => ({ authenticated: true }),
      now,
    );
    await registerCompetition(app, store, {}, undefined, undefined, ranked);
    async function call(path, player, body, status = 200) {
      const response = await app.inject({
        method: body ? 'POST' : 'GET',
        url: '/api/competition/v1' + (player ? '/games/' + game : '') + path,
        headers: player
          ? { authorization: 'Bearer ' + player.token, 'x-game-build': duel.version }
          : {},
        ...(body ? { payload: body } : {}),
      });
      expect(response.statusCode, path + ' ' + response.body.slice(0, 280)).toBe(status);
      return response.json();
    }
    const guest = () => call('/sessions/guest', null, { game });
    try {
      const a = await guest(),
        b = await guest(),
        c = await guest();
      expect((await call('', a)).game).toBe(game);
      await call('/match', a, { mode: 'wolf-plain' }, 422);
      const ticket = await call('/match', a, {});
      expect(ticket.status).toBe('waiting');
      expect(ticket.mode).toBeUndefined();
      expect((await call('/match', a, {})).code).toBe(ticket.code);
      const match = await call('/match', b, {});
      const path = '/rooms/' + ticket.code;
      expect(match.code).toBe(ticket.code);
      expect(match.status).toBe('playing');
      expect(match.tutorialAt - now()).toBe(duel.turnClock.revealMs);
      expect(match.startedAt - match.tutorialAt).toBe(duel.turnClock.tutorialMs);
      expect(match.mode).toBe(match.state.mode);
      expect((await call(path, a)).mode).toBe(match.mode);
      await call(path, c, null, 403);
      await call('/rooms', a, { mode: 'cat-short' }, 409);
      await call(path + '/leave', a, {});
      expect((await call(path, b)).status).toBe('finished');
      const { code } = await call('/rooms', a, {
        mode: 'well-rows',
        visibility: 'private',
        password: '8201',
      });
      const room = '/rooms/' + code;
      await call('/rooms/join', b, { code, password: '0000' }, 403);
      await call('/rooms/join', b, { code, password: '8201' });
      await call(room + '/ready', a, { ready: true });
      const go = await call(room + '/ready', b, { ready: true });
      const move = { seq: 1, action: { ply: 0, from: 3, to: 2 } };
      await call(room + '/actions', a, move, 422);
      at = go.startedAt + 1;
      await call(room + '/actions', b, move, 422);
      const after = await call(room + '/actions', a, move);
      expect(after.state.ply).toBe(1);
      expect((await call(room + '/actions', a, move)).state.ply).toBe(1);
      at += 6000;
      const retry = await call(room + '/actions', a, move);
      expect(retry.players[1].disconnected).toBe(true);
      expect(retry.state.ply).toBe(1);
      expect((await call(room, b)).players.map((p) => p.disconnected)).toEqual([false, false]);
      at = go.startedAt + after.state.until;
      const closed = await call(room + '/actions', b, {
        seq: 1,
        action: { ply: 1, from: 0, to: 3 },
      });
      expect(closed.status).toBe('finished');
      expect(closed.state).toMatchObject({ winner: 0, ply: 1, reason: '思考超时' });
      await call(room + '/actions', b, { seq: 1, action: { ply: 1, from: 0, to: 3 } }, 409);
      const kiln = (await call('/rooms', a, { mode: 'kiln-series' })).code;
      const timed = '/rooms/' + kiln;
      await call('/rooms/join', b, { code: kiln });
      await call(timed + '/ready', a, { ready: true });
      const live = await call(timed + '/ready', b, { ready: true });
      at = live.startedAt + 6000;
      await call(timed, b);
      at = live.startedAt + 32001;
      await store.sweepRooms();
      expect((await call(timed, a)).state).toMatchObject({ winner: 1, reason: '掉线超时' });
      const tx = (action, id = '', requestId = randomUUID()) =>
        call('/club/wallet', a, { action, id, requestId });
      const receipt = randomUUID();
      expect((await tx('sign', '', receipt)).wallet.balance).toBe(30);
      expect((await tx('sign', '', receipt)).wallet.balance).toBe(30);
      await tx('purchase', 'piece-1');
      await tx('purchase', 'board-0');
      await tx('equip', 'piece-1');
      expect((await tx('equip', 'board-0')).wallet.equipped).toMatchObject({
        皮肤: 'piece-1',
        棋盘: 'board-0',
      });
      const launch = (n, status) =>
        call('/runs', a, { board: 'tactics', levelId: String(n), version: solo.version }, status);
      expect((await launch(2, 422)).error).toBe('LEVEL_LOCKED');
      for (let i = 1; i <= 16; i++) {
        const start = await launch(i),
          run = '/runs/' + start.id;
        const s = solo.create('tactics', 0, String(i)),
          frames = [];
        while (!s.done) {
          const f = { ticks: 0, input: solution(s.position) };
          frames.push(f);
          solo.apply(s, [f]);
        }
        await call(run + '/actions', a, { seq: 1, frames });
        expect((await call(run + '/finish', a, { seq: 1 })).accepted).toBe(true);
      }
      const daily = await tx('task', 'day');
      expect(daily.wallet.balance).toBe(180);
      expect((await tx('task', 'day')).wallet.balance).toBe(180);
      expect((await tx('task', 'week')).wallet.balance).toBe(240);
      const spin = await tx('draw');
      expect(spin.prize).toBeTruthy();
      expect((await tx('draw')).prize).toBeUndefined();
      // A kill/re-enable leaves historic rooms readable by the audit log only.
      const stale = await call('/rooms', a, { mode: 'hill-peak' });
      await call('/rooms/join', b, { code: stale.code });
      await call('/rooms/' + stale.code + '/ready', a, { ready: true });
      await call('/rooms/' + stale.code + '/ready', b, { ready: true });
      killEpoch++;
      const fresh = await call('/rooms', a, { mode: 'wolf-plain' });
      expect(fresh.code).not.toBe(stale.code);
      await call('/rooms/join', b, { code: fresh.code });
      await call('/rooms/' + fresh.code + '/leave', a, {});
      expect((await call('/match', b, {})).status).toBe('waiting');
      const reopened = await call('/match', a, {});
      expect(reopened.status).toBe('playing');
      await call('/rooms/' + reopened.code + '/leave', a, {});
    } finally {
      await app.close();
      await db.close();
    }
  },
  135000,
);
