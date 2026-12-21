import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { expect, it } from 'vitest';
import { registerCompetition } from '../src/competition/routes.js';
import { createCompetitionStore } from '../src/competition/store.js';
import { createRankedStore } from '../src/competition/ranked-store.js';
import duel, { chaseRanked as solo } from '../rules/chase.mjs';
import {
  pilot,
  appendFrame,
  replay,
} from '../../../games/local/chase-thief/assets/scripts/core/race.ts';

const game = duel.id,
  version = duel.version;
function framesFor(run, count, automatic = true) {
  const frames = [];
  for (let i = 0; i < count && run.phase === 'running'; i++) {
    const keys = automatic ? pilot(run) : run.ticks === 0 ? ['jump'] : [];
    replay(run, [{ ticks: 2, input: { actions: keys } }]);
    appendFrame(frames, keys, 1);
  }
  return frames;
}
it('chase rejects future scores, mixed controls, early steps, idle or assisted awards', () => {
  const state = duel.initial(2109);
  const frames = [{ ticks: 30, input: { actions: ['jump'] } }];
  for (const invalid of [
    { start: 0, frames, score: 999 },
    { start: 1, frames },
    { start: 0, frames: [{ ticks: 12, input: { actions: ['jump'], life: 100 } }] },
    { start: 0, frames: [{ ticks: 1, input: { actions: [] } }] },
  ])
    expect(() => duel.action(state, invalid, 3400, 0)).toThrow();
  expect(() => duel.action(state, { start: 0, frames }, 2900, 0)).toThrow();
  expect(() => duel.action(state, { start: 0, frames }, 3020, 0)).toThrow();
  duel.action(state, { start: 0, frames }, 3250, 0);
  expect(() => duel.action(state, { start: 0, frames }, 3250, 0)).toThrow();
  duel.advance(state, 85000);
  expect(duel.result(state, 0)).toMatchObject({ finished: true, eligible: false });
  for (const protection of ['practice', 'rewardProtectionUsed']) {
    const pursuit = solo.create('campaign', 42, 'port-1');
    pursuit.run[protection] = true;
    framesFor(pursuit.run, 900);
    expect(solo.result(pursuit)).toMatchObject({ complete: true, cleared: true, eligible: false });
  }
});

const url = process.env.COMPETITION_TEST_DATABASE_URL;
it.skipIf(!url)(
  'chase shared HTTP identity, verified clears, wallet, player invites, rematches and quick recovery',
  async () => {
    if (new URL(url).pathname !== '/competition_test')
      throw Error('Isolated test database required');
    const db = openDatabase(url, 'runtime');
    const app = Fastify();
    let at = Math.floor(Date.now() / 86400000) * 86400000 + 4 * 3600000;
    const now = () => at;
    const store = createCompetitionStore(db.db, new Map([[game, duel]]), now);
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
        headers: player ? { authorization: 'Bearer ' + player.token } : {},
        ...(body ? { payload: body } : {}),
      });
      expect(response.statusCode, path + ' ' + response.body.slice(0, 240)).toBe(status);
      return response.json();
    }
    const guest = () => call('/sessions/guest', null, { game });
    try {
      const a = await guest(),
        b = await guest(),
        c = await guest();
      const tx = (action, id = '', requestId = randomUUID(), status = 200) =>
        call('/club/wallet', a, { action, id, requestId }, status);
      const wallet = async () => (await call('/club/wallet', a)).wallet;
      expect((await call('/club', a)).me.id).toBe(a.playerId);
      expect((await wallet()).balance).toBe(0);
      const receipt = randomUUID();
      await tx('sign', '', receipt);
      expect((await tx('sign', '', receipt)).wallet.balance).toBe(30);
      await tx('draw', '', receipt, 409);
      await tx('purchase', 'lagoon');
      expect((await tx('equip', 'lagoon')).wallet.equipped['主题']).toBe('lagoon');
      expect((await tx('task', 'day')).wallet.balance).toBe(0);
      const launch = (id, status) =>
        call('/runs', a, { board: 'campaign', levelId: 'port-' + id, version }, status);
      await launch(19, 422);
      expect((await launch(2, 422)).error).toBe('LEVEL_LOCKED');
      const incomplete = await launch(1);
      const url = '/runs/' + incomplete.id;
      await call(url + '/finish', b, { seq: 0 }, 403);
      expect((await call(url + '/finish', a, { seq: 0 })).accepted).toBe(false);
      expect((await wallet()).games).toBe(0);
      for (const level of [1, 1, 2, 3, 4]) {
        const start = await launch(level);
        const path = '/runs/' + start.id;
        await call(
          path + '/actions',
          a,
          { seq: 1, frames: [{ ticks: 4, input: { actions: [], score: 200 } }] },
          422,
        );
        const run = solo.create('campaign', start.seed, start.levelId).run;
        const frames = framesFor(run, 1199);
        expect(run.phase).toBe('won');
        expect((await call(path + '/actions', a, { seq: 1, frames }, 422)).error).toBe(
          'RUN_AHEAD_OF_TIME',
        );
        at += Math.ceil(run.elapsed * 1000);
        await call(path + '/actions', a, { seq: 1, frames });
        expect((await call(path + '/actions', a, { seq: 1, frames })).seq).toBe(1);
        const finish = await call(path + '/finish', a, { seq: 1 });
        expect(finish).toMatchObject({
          accepted: true,
          score: level,
          secondary: Math.round(run.elapsed * 1000),
        });
        expect(await call(path + '/finish', a, { seq: 1 })).toEqual(finish);
        expect((await call(path, a)).settlement).toEqual(finish);
        expect((await wallet()).balance).toBe(10 * level);
        const board = await call(
          '/club/rankings?board=level-score&mode=campaign&level=' + level,
          a,
        );
        expect(board.me.value).toBe(run.score);
        const speed = await call('/club/rankings?board=level-time&mode=campaign&level=' + level, a);
        expect(speed.me.value).toBe(finish.secondary);
      }
      expect((await wallet()).games).toBe(5);
      expect((await tx('task', 'day')).wallet.balance).toBe(55);
      expect((await tx('task', 'day')).wallet.balance).toBe(55);
      expect((await tx('task', 'week')).wallet.balance).toBe(115);
      const draw = await tx('draw');
      expect(draw.wallet.recentDraws[0]).toMatchObject({
        id: draw.prize.id,
        coins: draw.prize.coins,
        paid: false,
      });
      expect(draw.wallet.lastPrize.index).toBe(draw.prize.index);
      for (let i = 1; i <= 3; i++) expect((await tx('drawPaid')).wallet.paidSpins).toBe(i);
      const balance = (await wallet()).balance;
      expect((await tx('drawPaid')).wallet.balance).toBe(balance);
      await call('/club', b);
      await call('/club/friends', a, { action: 'request', playerId: b.playerId });
      expect((await call('/club', b)).incoming.some((p) => p.id === a.playerId)).toBe(true);
      await call('/club/friends', b, { action: 'accept', playerId: a.playerId });
      expect((await call('/club', a)).friends.some((p) => p.id === b.playerId)).toBe(true);
      const { code } = await call('/rooms', a, {
        mode: 'sprint',
        visibility: 'private',
        password: '1892',
      });
      await call('/rooms/join', b, { code, password: '1289' }, 403);
      await call('/club/messages', a, {
        requestId: randomUUID(),
        text: '来晴港跑一场',
        recipientId: b.playerId,
        roomCode: code,
      });
      expect((await call('/club', b)).inbox[0].roomCode).toBe(code);
      expect((await call('/club', c)).inbox).toHaveLength(0);
      await call('/rooms/join', b, { code, password: '1892' });
      const room = '/rooms/' + code;
      await call(room + '/ready', a, { ready: true });
      const go = await call(room + '/ready', b, { ready: true });
      expect(go.status).toBe('playing');
      at = go.startedAt + 3000;
      const pair = duel.initial(go.state.seed);
      const runners = [a, b];
      for (let i = 0; i < 100 && pair.lanes.some((r) => r.phase === 'running'); i++) {
        at += 500;
        for (const [seat, r] of pair.lanes.entries()) {
          if (r.phase !== 'running') continue;
          const start = r.ticks;
          const frames = framesFor(r, 30, seat === 0);
          const cmd = { seq: i + 1, action: { start, frames } };
          const view = await call(room + '/actions', runners[seat], cmd);
          expect(view.state.lanes[seat].s).toBeCloseTo(r.s, 5);
          if (i === 0) expect((await call(room + '/actions', runners[seat], cmd)).seq).toBe(1);
        }
      }
      const finish = await call(room, a);
      expect(finish.status).toBe('finished');
      expect(finish.results.map((p) => p.rated)).toEqual([true, true]);
      expect(finish.results.map((p) => p.result.score)).toEqual([3, 0]);
      expect((await call(room, b)).state).toEqual(finish.state);
      expect((await call('/club/rankings?board=points', a)).me.value).toBe(3);
      expect((await wallet()).games).toBe(6);
      const next = (await call(room + '/rematch', a, {})).rematch;
      expect((await call('/rooms/join', a, { code: next })).status).toBe('waiting');
      expect((await call(room + '/rematch', b, {})).rematch).toBe(next);
      await call('/rooms/join', b, { code: next, password: '1892' });
      await call('/rooms/' + next + '/leave', b, {});
      const quick = { mode: 'sprint', version };
      const q = await call('/match', a, quick);
      expect((await call('/match', a, { ...quick, recover: true })).code).toBe(q.code);
      const game2 = await call('/match', c, quick);
      expect(game2.code).toBe(q.code);
      expect(game2.status).toBe('playing');
      await call('/rooms/' + q.code + '/leave', c, {});
      await call('/match', c, { ...quick, recover: true }, 404);
    } finally {
      await app.close();
      await db.close();
    }
  },
  135000,
);
