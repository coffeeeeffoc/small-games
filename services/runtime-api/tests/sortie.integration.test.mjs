import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import Fastify from 'fastify';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { it, expect } from 'vitest';
import { registerCompetition } from '../src/competition/routes.js';
import { createCompetitionStore } from '../src/competition/store.js';
import { createRankedStore } from '../src/competition/ranked-store.js';
import ground from '../rules/ashfall.mjs';
import air from '../rules/nullrange.mjs';
import { frontRanked, rangeRanked } from '../rules/sortie.mjs';
import { frontBattle } from '../../../games/local/ashfall-front/src/duel.mjs';
import { LEVELS, chooseUpgrade, stepRun } from '../../../games/local/ashfall-front/src/core.mjs';
import { naturalInput } from '../../../games/local/ashfall-front/tests/pilot.mjs';
import { dogfight } from '../../../games/local/vibeJam-myself-nullrange/assets/scripts/core/duel.ts';
import {
  sightSolution,
  step,
} from '../../../games/local/vibeJam-myself-nullrange/assets/scripts/core/rules.ts';
import { approachGate, pilot } from '../../../games/local/vibeJam-myself-nullrange/tests/pilot.mjs';
import {
  Log,
  neutralOrders,
  groundCommands,
  frontOrders,
  flightCommands,
  airOrders,
} from '../../../platforms/competition/sortie/arena.ts';

const url = process.env.COMPETITION_TEST_DATABASE_URL;
const json = (x) => JSON.parse(JSON.stringify(x));
const controls = { ...neutralOrders(), x: 1, fire: true };
it('keeps the shipped v1 flight engine intact and separate from the new air routes', () => {
  const dir = new URL('../rules/frozen/nullrange-v1/', import.meta.url);
  const manifest = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8'));
  expect(air.previous.version).toBe(manifest.multiplayer);
  expect(rangeRanked.previous.version).toBe(manifest.ranked);
  for (const { file, sha256 } of manifest.files)
    expect(
      createHash('sha256')
        .update(readFileSync(new URL(file, dir)))
        .digest('hex'),
    ).toBe(sha256);
  const initial = (rule) => rule.create('campaign', 1, 'dawn-patrol-falcon');
  const old = initial(rangeRanked.previous);
  expect(old.run.game.gates).toBeUndefined();
  // Gates only appear on supply waves. A new run starts before the first one.
  expect(initial(rangeRanked).run.game.gates).toEqual([]);
  const advanced = rangeRanked.previous.apply(json(old), [{ ticks: 60, input: controls }]);
  expect(advanced.run.steps).toBe(30);
  expect(advanced.run.game.tactics).toBeUndefined();
});
function campaign(solo, id, seed, flightPilot = pilot) {
  const state = solo.create('campaign', seed, id).run.game;
  const log = new Log('fixture', 1, seed);
  let frame = 0;
  while (frame < 54000) {
    if (solo === frontRanked) {
      if (state.phase === 'upgrade') {
        const upgrade =
          state.choices.includes('medical') && state.player.hp < state.player.maxHp - 15
            ? 'medical'
            : state.choices.includes('mobility') && state.player.hp < 60
              ? 'mobility'
              : state.choices[0];
        log.input({ upgrade });
        if (!chooseUpgrade(state, upgrade)) throw Error('not offered');
        continue;
      }
      if (state.phase !== 'playing') break;
      const o = frontOrders(naturalInput(state, frame), state.player);
      log.input(o);
      stepRun(state, groundCommands(o));
    } else {
      if (state.status !== 'running') break;
      const o = airOrders(flightPilot(state));
      log.input(o);
      step(state, flightCommands(o));
    }
    frame++;
  }
  expect(state.status ?? state.phase).toBe('won');
  return { batches: json(log.batches), score: state.score, time: Math.round((frame * 1000) / 60) };
}
it.each(['arm', 'repair'])(
  'replays the %s route, dive and interruption from controls alone',
  (kind) => {
    const stage = 'dawn-patrol-falcon',
      seed = 1;
    const played = campaign(rangeRanked, stage, seed, (s) => {
      const gate = s.gates.find((g) => g.kind === kind);
      return gate
        ? { ...approachGate(s.player, gate), fire: !!sightSolution(s).tracked }
        : pilot(s);
    });
    let verified = rangeRanked.create('campaign', seed, stage);
    for (const frames of played.batches) verified = rangeRanked.apply(json(verified), frames);
    expect(verified.run.game.tactics).toEqual({
      passes: 1,
      dives: kind === 'repair' ? 1 : 0,
      breaks: 1,
    });
    expect(verified.run.score).toBe(played.score);
    expect(rangeRanked.result(verified)).toMatchObject({
      cleared: true,
      eligible: true,
      secondary: played.time,
    });
  },
);
it.each([
  ['frost', 1],
  ['swift', 3],
  ['orca', 5],
])('replays ranked %s with its own airframe and unlock gate', (craft, required) => {
  const seed = 0x41a5f00d,
    stage = 'dawn-patrol-' + craft;
  const played = campaign(rangeRanked, stage, seed);
  let verified = rangeRanked.create('campaign', seed, stage);
  expect(verified.run.required).toBe(required);
  expect(verified.run.game.craft.id).toBe(craft);
  for (const frames of played.batches) verified = rangeRanked.apply(json(verified), frames);
  expect(rangeRanked.result(verified)).toMatchObject({
    complete: true,
    eligible: true,
    score: 1,
    secondary: played.time,
  });
  expect(verified.run.score).toBe(played.score);
});
for (const [engine, duel, solo, stage, locked] of [
  [frontBattle, ground, frontRanked, LEVELS[0].id, LEVELS[1].id],
  [dogfight, air, rangeRanked, 'dawn-patrol-falcon', 'dawn-patrol-kestrel'],
]) {
  const game = duel.id,
    version = duel.version,
    mode = engine.mode;
  it(
    game + ' verifies a complete playthrough across JSON batches and rejects fabricated progress',
    () => {
      const seed = 0x41a5f00d;
      const played = campaign(solo, stage, seed);
      let verified = solo.create('campaign', seed, stage);
      const before = json(verified);
      expect(() => solo.create('campaign', seed, stage + '-invalid')).toThrow();
      for (const bad of [
        { input: { ...controls, score: 999999 }, ticks: 2 },
        { input: { ...controls, x: 1.01 }, ticks: 2 },
        { input: controls, ticks: 1 },
        { input: { upgrade: 'overdrive' }, ticks: 0 },
        { input: controls, ticks: 2402 },
      ])
        expect(() => solo.apply(verified, [{ input: controls, ticks: 2 }, bad])).toThrow();
      expect(json(verified)).toEqual(before);
      for (const frames of played.batches) verified = solo.apply(json(verified), frames);
      expect(solo.result(verified)).toMatchObject({
        complete: true,
        eligible: true,
        score: 1,
        secondary: played.time,
      });
      expect(verified.run.score).toBe(played.score);
      expect(() => solo.apply(verified, [{ input: controls, ticks: 2 }])).toThrow();
    },
    40000,
  );

  it(
    game +
      ' advances both seats on a single clock, restores a wire snapshot, expires stale movement and limits withdrawal',
    () => {
      const s = duel.initial(91, mode);
      expect(() => duel.initial(91, 'forged')).toThrow();
      expect(duel.withdraw(s, 0, 1)).toBe(false);
      expect(() => duel.action(s, { ...controls, hp: 999 }, 700, 1)).toThrow();
      duel.action(s, controls, 2499, 1);
      expect(s.tick).toBe(0);
      duel.advance(s, 3100);
      expect(s.held[1]).toEqual(neutralOrders());
      const snapshot = json(duel.view(s));
      snapshot.game = engine.unpack(snapshot.game);
      for (const state of [snapshot, s]) {
        duel.action(state, controls, 3200, 0);
        duel.advance(state, 3700);
      }
      expect(json(duel.view(snapshot))).toEqual(json(duel.view(s)));
      expect(duel.withdraw(s, 3800, 1)).toBe(true);
      expect(duel.result(s, 0)).toMatchObject({ finished: true, score: 3 });
      expect(duel.result(s, 1).score).toBe(0);
      const idle = duel.initial(100);
      duel.advance(idle, 999999);
      expect(duel.result(idle)).toMatchObject({ finished: true, eligible: false });
    },
  );

  it.skipIf(!url)(
    game +
      ' verifies receipts, locked progression, scoreboard, friends, networking, late control, rematch and queue recovery',
    async () => {
      if (new URL(url).pathname !== '/competition_test') throw Error('isolated database required');
      const db = openDatabase(url, 'runtime'),
        app = Fastify();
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
      async function call(path, who, body, status = 200, client = version) {
        const response = await app.inject({
          method: body ? 'POST' : 'GET',
          url: '/api/competition/v1' + (who ? '/games/' + game : '') + path,
          headers: {
            ...(who ? { authorization: 'Bearer ' + who.token } : {}),
            ...(engine === dogfight && client ? { 'x-game-build': client } : {}),
          },
          ...(body ? { payload: body } : {}),
        });
        expect(
          response.statusCode,
          path + ' ' + (response.statusCode !== status ? response.json()?.error : ''),
        ).toBe(status);
        return response.json();
      }
      try {
        const guest = () => call('/sessions/guest', null, { game });
        const a = await guest(),
          b = await guest(),
          c = await guest();
        const tx = (action, id = '', requestId = randomUUID(), status) =>
          call('/club/wallet', a, { action, id, requestId }, status);
        const wallet = async () => (await call('/club/wallet', a)).wallet;
        const day = new Date(at + 8 * 3600000).toISOString().slice(0, 10);
        const video = { action: 'drawVideo', id: day, requestId: randomUUID() };
        if (engine === dogfight) {
          expect((await wallet()).lastVideoDraw).toBe('');
          await tx('drawVideo', 'bad', randomUUID(), 422);
          const award = await call('/club/wallet', b, video);
          expect(award.wallet.lastVideoDraw).toBe(day);
          expect(award.wallet.lastDraw).toBe('');
          expect(award.wallet.recentDraws[0]).toMatchObject({ video: true, paid: false });
          const free = await call('/club/wallet', b, { action: 'draw', requestId: randomUUID() });
          expect(free.prize).toBeDefined();
          const repeat = await call('/club/wallet', b, video);
          expect(repeat.prize).toEqual(award.prize);
          const duplicate = await call('/club/wallet', b, { ...video, requestId: randomUUID() });
          expect(duplicate.prize).toBeUndefined();
          expect(duplicate.wallet).toEqual(free.wallet);
        } else await call('/club/wallet', b, video, 422);
        const id = randomUUID();
        for (let i = 0; i < 2; i++) expect((await tx('sign', '', id)).wallet.balance).toBe(30);
        await tx('draw', '', id, 409);
        await tx('purchase', 'aurora');
        expect((await tx('equip', 'aurora')).wallet.equipped['皮肤']).toBe('aurora');
        expect((await wallet()).balance).toBe(5);
        const startRun = (levelId, status) =>
          call('/runs', a, { board: 'campaign', levelId, version }, status);
        expect((await startRun(locked, 422)).error).toBe('LEVEL_LOCKED');
        if (engine === dogfight)
          expect((await startRun('ridge-intercept-falcon', 422)).error).toBe('LEVEL_LOCKED');
        if (engine === dogfight)
          for (const craft of ['frost', 'swift', 'orca'])
            expect((await startRun('dawn-patrol-' + craft, 422)).error).toBe('LEVEL_LOCKED');
        const start = await startRun(stage);
        const run = '/runs/' + start.id;
        await call(run + '/finish', b, { seq: 0 }, 403);
        const play = campaign(solo, stage, start.seed);
        const frames = play.batches[0];
        await call(
          run + '/actions',
          a,
          { seq: 1, frames: [{ input: { ...controls, score: 999 }, ticks: 2 }] },
          422,
        );
        expect((await call(run + '/actions', a, { seq: 1, frames }, 422)).error).toBe(
          'RUN_AHEAD_OF_TIME',
        );
        const started = at;
        let ticks = 0;
        let seq = 0;
        for (const batch of play.batches) {
          ticks += batch.reduce((sum, frame) => sum + frame.ticks, 0);
          at = started + Math.round((ticks * 1000) / 120);
          const body = { seq: ++seq, frames: batch };
          await call(run + '/actions', a, body);
          if (seq === 1) expect((await call(run + '/actions', a, body)).seq).toBe(1);
        }
        expect(at - started).toBe(play.time);
        const finish = await call(run + '/finish', a, { seq });
        expect(finish).toMatchObject({ accepted: true, score: 1, secondary: play.time });
        expect(await call(run + '/finish', a, { seq })).toEqual(finish);
        expect((await wallet()).balance).toBe(15);
        expect((await call('/club/rankings?board=progress&mode=campaign', a)).me.value).toBe(1);
        for (const [name, n] of [
          ['level-time', play.time],
          ['level-score', play.score],
        ]) {
          expect(
            (await call('/club/rankings?board=' + name + '&mode=campaign&level=1', a)).me.value,
          ).toBe(n);
        }
        if (engine === dogfight) {
          const unlocked = await startRun('dawn-patrol-frost');
          await call('/runs/' + unlocked.id + '/cancel', a, {});
          expect((await startRun('dawn-patrol-swift', 422)).error).toBe('LEVEL_LOCKED');
        }
        await call('/club', a);
        await call('/club', b);
        await call('/club/friends', a, { action: 'request', playerId: b.playerId });
        await call('/club/friends', b, { action: 'accept', playerId: a.playerId });
        expect((await call('/club', a)).friends.some((p) => p.id === b.playerId)).toBe(true);
        const { code } = await call('/rooms', a, { mode, visibility: 'private', password: '1892' });
        await call('/rooms/join', b, { code, password: '2222' }, 403);
        await call('/club/messages', a, {
          requestId: randomUUID(),
          text: '邀请你参加对战',
          recipientId: b.playerId,
          roomCode: code,
        });
        expect((await call('/club', b)).inbox[0].roomCode).toBe(code);
        expect((await call('/club', c)).inbox).toHaveLength(0);
        await call('/rooms/join', b, { code, password: '1892' });
        const path = '/rooms/' + code;
        await call(path + '/ready', a, { ready: true });
        const go = await call(path + '/ready', b, { ready: true });
        expect(go.status).toBe('playing');
        const peers = [a, b];
        at = go.startedAt + 2500;
        let state = go.state,
          d = 0;
        while (d < 120 && !duel.result({ ...state, game: engine.unpack(state.game) }).finished) {
          const world = engine.unpack(state.game);
          for (const [seat, user] of peers.entries()) {
            const action = engine.bot(world, seat, seat === 0 ? 2 : 0, state.tick + 1);
            const cmd = { seq: d + 1, action };
            const response = await call(path + '/actions', user, cmd);
            state = response.state;
            if (!d) expect((await call(path + '/actions', user, cmd)).seq).toBe(1);
          }
          d++;
          at += 180;
          if (engine.effort(engine.unpack(state.game)) && d > 18) break;
        }
        const receipt = await call(path + '/leave', b, {});
        expect(receipt.status).toBe('finished');
        const late = await call(path + '/actions', a, { seq: d + 1, action: controls });
        expect(late.seq).toBe(d);
        expect(late.results).toEqual(receipt.results);
        expect(late.results.map((p) => p.rated)).toEqual([true, true]);
        expect(late.results.map((p) => p.result.score)).toEqual([3, 0]);
        expect((await call('/club/rankings?board=points', a)).me.value).toBe(3);
        expect((await call('/club/rankings?board=win-rate', a)).me.value).toBeGreaterThan(0);
        expect((await call('/history', a)).entries).toHaveLength(1);
        expect((await call('/history', c)).entries).toHaveLength(0);
        const next = (await call(path + '/rematch', a, {})).rematch;
        await call('/rooms/join', a, { code: next });
        await call('/rooms/join', b, { code: next, password: '1892' });
        await call('/rooms/' + next + '/leave', b, {});
        const quick = { mode, version };
        const q = await call('/match', a, quick);
        expect((await call('/match', a, { ...quick, recover: true })).code).toBe(q.code);
        expect((await call('/match', c, quick)).status).toBe('playing');
        await call('/rooms/' + q.code + '/leave', c, {});
        await call('/match', c, { ...quick, recover: true }, 404);
        if (engine === dogfight) {
          const old = (path, who, body, status) => call(path, who, body, status, null);
          const v1 = 'nullrange-dogfight-v1',
            v2 = 'nullrange-dogfight-v2';
          expect((await old('', c)).versions).toEqual({ ranked: v1, multiplayer: v1 });
          expect((await call('', c)).versions).toEqual({ ranked: v2, multiplayer: v2 });
          await call('', c, undefined, 422, 'unknown-build');
          for (const board of ['campaign', 'versus']) {
            expect((await old('/leaderboards/' + board, c)).version).toBe(v1);
            expect((await call('/leaderboards/' + board, c)).version).toBe(v2);
          }
          expect((await old('/club/rankings?board=points', a)).me?.value ?? 0).toBe(0);
          const input = { board: 'campaign', levelId: stage, version: v1 };
          expect((await call('/runs', c, input, 409)).error).toBe('RULE_VERSION_CHANGED');
          const run = await old('/runs', c, input);
          expect(run.version).toBe(v1);
          at += 1000;
          expect(
            (
              await old('/runs/' + run.id + '/actions', c, {
                seq: 1,
                frames: [{ ticks: 60, input: controls }],
              })
            ).seq,
          ).toBe(1);
          await old('/runs/' + run.id + '/cancel', c, {});
          const room = await old('/rooms', a, { mode, visibility: 'public' });
          expect(room.version).toBe(v1);
          const join = { code: room.code };
          expect((await call('/rooms/join', b, join, 409)).error).toBe('RULE_VERSION_CHANGED');
          await old('/rooms/join', b, join);
          const p = '/rooms/' + room.code;
          await old(p + '/ready', a, { ready: true });
          const started = await old(p + '/ready', b, { ready: true });
          expect(started.status).toBe('playing');
          at += 3100;
          const play = { seq: 1, action: controls };
          await call(p + '/actions', a, play, 409);
          expect((await old(p + '/actions', a, play)).seq).toBe(1);
          await old(p + '/leave', b, {});
          const again = (await old(p + '/rematch', a, {})).rematch;
          expect((await old('/rooms/' + again, a)).version).toBe(v1);
          await old('/rooms/' + again + '/leave', a, {});
          const legacyQueue = { mode, version: v1 };
          const ticket = await old('/match', a, legacyQueue);
          expect(ticket.version).toBe(v1);
          const modern = await call('/match', b, quick);
          expect(modern.code).not.toBe(ticket.code);
          expect((await old('/match', c, legacyQueue)).code).toBe(ticket.code);
          await old('/rooms/' + ticket.code + '/leave', c, {});
          await call('/rooms/' + modern.code + '/leave', b, {});
          const idle = await old('/rooms', a, { mode, visibility: 'public' });
          at += 6 * 60_000;
          await store.sweepRooms();
          expect((await old('/rooms/' + idle.code, a)).status).toBe('expired');
        }
      } finally {
        await app.close();
        await db.close();
      }
    },
    135000,
  );
}
