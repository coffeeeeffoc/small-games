// Optional real-time integration run. Uses an isolated local database and
// the same HTTP endpoints as the game. No public server or test clock.
import { fixture, companion } from '../../../../platforms/creator-club/tests/fixture.mjs';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { variants } from '../rules/catalog.mjs';
import { legal } from '../rules/game.mjs';
import { choose } from '../rules/strategy.mjs';
const game = 'courtyard-chess',
  fx = await fixture();
let n = 0,
  actions = 0,
  seed = 4531;
const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
try {
  const api = await fx.backend('http://127.0.0.1');
  // Reuse both visitors across all rooms. A previous result must not block a new invitation.
  const peers = [await companion(api, game, '松果'), await companion(api, game, '桂花')];
  for (const { id: mode, seconds } of variants) {
    const { code } = await peers[0].call('/rooms', { mode });
    const path = '/rooms/' + code;
    await peers[1].call('/rooms/join', { code });
    await peers[0].call(path + '/ready', { ready: true });
    let snap = await peers[1].call(path + '/ready', { ready: true });
    assert.equal(snap.mode, mode);
    assert.equal(snap.state.until, seconds * 1000);
    assert.equal(snap.status, 'playing');
    await wait(Math.max(0, snap.startedAt - snap.serverNow) + 30);
    const seq = [0, 0];
    let last = 0;
    while (snap.status === 'playing') {
      const s = snap.state,
        hill = s.family === 'hill';
      assert(!Object.hasOwn(s, 'positions'));
      assert(s.ply < 2050);
      assert.equal(s.winner, -1);
      if (hill) {
        const value = 1 + Math.floor(rng() * 3);
        const mine = await peers[0].call(path + '/actions', {
          seq: ++seq[0],
          action: { hand: value, ply: s.ply },
        });
        const theirs = await peers[1].call(path);
        assert.equal(mine.state.hands[0], value);
        assert.equal(theirs.state.hands[0], -1);
        assert.equal(theirs.state.until, s.until);
        snap = await peers[1].call(path + '/actions', {
          seq: ++seq[1],
          action: { hand: 1 + Math.floor(rng() * 3), ply: s.ply },
        });
        actions += 2;
      } else {
        const all = legal(s);
        assert(all.length, mode + ' no legal move at ' + s.ply);
        // Only the server has the position history used to resolve draws.
        const move = choose({ ...s, positions: [] }, 0, rng);
        const req = { seq: ++seq[s.turn], action: { ...move, ply: s.ply } };
        snap = await peers[s.turn].call(path + '/actions', req);
        if (s.ply === 0 && snap.status === 'playing') {
          const again = await peers[s.turn].call(path + '/actions', req);
          assert.equal(again.state.ply, snap.state.ply);
          assert.equal(again.state.until, snap.state.until);
        }
        actions++;
      }
      assert.equal(snap.state.ply, s.ply + 1, mode);
      if (snap.state.serial === s.serial && snap.status === 'playing')
        assert.equal(snap.state.until, s.until);
      if (Date.now() - last > 1300) {
        last = Date.now();
        await Promise.all(peers.map((peer) => peer.call(path)));
      }
    }
    const [one, two] = await Promise.all(peers.map((peer) => peer.call(path)));
    assert.equal(one.status, 'finished');
    assert.equal(two.status, 'finished');
    assert.equal(one.state.winner, two.state.winner);
    assert.deepEqual(one.state.cells, two.state.cells);
    assert.deepEqual(one.state.bank, two.state.bank);
    assert.deepEqual(one.state.race, two.state.race);
    assert.equal(one.state.reason, two.state.reason);
    assert(one.state.winner >= 0);
    assert(!one.state.forfeit, 'unexpected timeout');
    console.log('OK', ++n, mode, one.state.ply, one.state.winner, one.state.reason);
  }
  assert.equal(n, 31);
  console.log('HTTP_DUELS_OK', n, actions);
} finally {
  await fx.close();
}
