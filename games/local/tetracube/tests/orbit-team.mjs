import assert from 'node:assert/strict';
import { arenaStart, solution } from '../assets/scripts/core/arena.js';
import { snap, phase, wait, delay, press, capture } from './orbit-browser-kit.mjs';

export const room = async (p) => (await snap(p)).room;
export function plan(r) {
  const state = arenaStart(r.seed, r.mode);
  state.lanes[r.team].stars = r.stars[r.team];
  state.lanes[r.team].active = null;
  return solution(state, r.team);
}
export async function action(p, a, waitAck = false) {
  const s = await snap(p);
  if (a.action === 'move' && s.drawer !== 'nudge') await press(p, 'nudge-open');
  const id =
    a.action === 'move'
      ? 'nudge-' + a.axis + (a.direction > 0 ? '-p' : '-m')
      : a.action === 'rotate'
        ? 'rotate-' + a.plane + '-plus'
        : a.action;
  await press(p, id);
  if (waitAck)
    await wait(p, (q) => globalThis.__tetracube.snapshot().room.seq > q, s.room.seq, 6500);
}
export const stars = (p, t, k) =>
  wait(p, ([team, n]) => globalThis.__tetracube.snapshot().room?.stars?.[team] === n, [t, k], 6500);
export async function solve(p, k) {
  const r = await room(p);
  assert.equal(r.stars[r.team], k);
  const commands = plan(r);
  for (const cmd of commands) await action(p, cmd);
}

// One real DevTools client occupies seat 1. Every action in the plan goes
// through the same visible controls as a human player would use.
export async function crossPlatformTeams(open, wx) {
  const records = [];
  for (const mode of ['pair', 'relay']) {
    const captain = await open();
    await wait(captain, () => globalThis.__tetracube.snapshot().online);
    for (const key of ['battle', 'create-room', 'mode:' + mode, 'create'])
      await press(captain, key);
    await phase(captain, 'room');
    await press(captain, 'share-room');
    await wait(captain, () => !!globalThis.__qaInvite?.url);
    const url = await captain.evaluate(() => globalThis.__qaInvite.url);
    const code = (await room(captain)).code;
    assert.equal(new URL(url).searchParams.get('room'), code);
    const partner = await wx({ kind: 'join', code });
    assert.equal(partner.seat, 1);
    const web = [captain];
    if (mode === 'relay') {
      for (let seat = 2; seat < 4; seat++) {
        const p = await open(640, 360, { url });
        await phase(p, 'join');
        await press(p, 'join');
        await phase(p, 'room');
        assert.equal((await room(p)).seat, seat);
        web.push(p);
      }
    }
    const all = async (fn) => Promise.all(web.map(fn));
    await all((p) => press(p, 'ready'));
    await all((p) => phase(p, 'playing'));
    const first = await wx({
      kind: 'live',
      stars: 0,
      screen: mode === 'pair' ? 'pairrotate' : 'relaywait',
    });
    assert.equal(first.seed, (await room(captain)).seed);
    assert.equal(first.role, mode === 'pair' ? 'rotate' : 'wait');
    if (mode === 'relay') {
      const [rejoined] = await Promise.all([
        wx({ kind: 'disconnect' }),
        (async () => {
          await solve(web[1], 0);
          await all((p) => stars(p, 1, 1));
          await delay(captain, 560);
          await solve(web[2], 1);
          await all((p) => stars(p, 1, 2));
        })(),
      ]);
      assert.equal(rejoined.seat, 1);
      assert.equal(rejoined.seed, first.seed);
      assert.ok(rejoined.ms > first.ms + 2100);
      console.log('WeChat guest froze, regained the original relay seat and caught up');
    }
    for (let n = 0; n < 5; n++) {
      const s = await room(captain);
      assert.equal(s.stars[0], n);
      const other = await wx({
        kind: 'live',
        stars: n,
        screen: n === 1 ? (mode === 'pair' ? 'pairmove' : 'relaypilot') : '',
      });
      if (mode === 'pair') {
        assert.equal(s.role, n % 2 ? 'rotate' : 'move');
        assert.equal(other.role, n % 2 ? 'move' : 'rotate');
        for (const input of plan(s).slice(0, -1)) {
          if (input.action === s.role) await action(captain, input, true);
          else {
            const result = await wx({
              kind: 'input',
              input,
              cells: (await snap(captain)).game.active.cells,
            });
            if (input.action === 'rotate')
              await wait(
                captain,
                (v) => JSON.stringify(globalThis.__tetracube.snapshot().game.active.cells) === v,
                JSON.stringify(result.cells),
                3400,
              );
          }
        }
        await wait(captain, () => globalThis.__tetracube.snapshot().onTarget);
        await wx({ kind: 'aligned', screen: n === 2 ? 'bothready' : '' });
        await Promise.all([wx({ kind: 'drop' }), press(captain, 'drop')]);
      } else {
        assert.equal(other.role, n % 2 ? 'pilot' : 'wait');
        assert.equal(s.role, n % 2 ? 'wait' : 'pilot');
        if (n % 2) {
          for (const input of plan(s))
            await wx(input.action === 'drop' ? { kind: 'drop' } : { kind: 'input', input });
        } else await solve(captain, n);
      }
      await all((p) => stars(p, 0, n + 1));
      console.log('Cross-platform', mode, n + 1, 'stars, harmony', (await room(captain)).harmony);
      if (n < 4) await delay(captain, 590);
    }
    await all((p) => phase(p, 'result'));
    const result = await wx({ kind: 'end', screen: mode + 'win' });
    for (const p of web) {
      const r = await room(p);
      assert.equal(r.winner, 0);
      assert.equal(result.winner, r.winner);
      assert.deepEqual(result.stars, r.stars);
      assert.equal(r.harmony, result.harmony);
    }
    if (mode === 'pair') assert.ok(result.harmony >= 3);
    else assert.deepEqual(result.stars, [5, 2]);
    records.push({
      mode,
      stars: result.stars,
      winner: result.winner,
      harmony: result.harmony,
      elapsedMs: result.ms - 2700,
    });
    await wx({ kind: 'leave' });
    await all((p) => p.context().close());
  }
  return records;
}
