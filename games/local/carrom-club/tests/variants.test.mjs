import assert from 'node:assert/strict';
import test from 'node:test';
import { validMatch } from '../src/storage.mjs';
import {
  createGame,
  starsFor,
  advancePhysics,
  placeStriker,
  shoot,
  step,
  resolveShot,
  chooseShot,
  POCKET_RADIUS,
  pocketsFor,
  useLegacyGeometry,
} from '../src/core.mjs';
import { LAB_MODES, endlessRules, pointsPerCoin } from '../src/content.mjs';
import {
  createMultiplayerMatch,
  chooseFriendsShot,
  friendsScore,
  resolveFriendsShot,
  skipMultiplayerTurn,
  applyMultiplayerShot,
} from '../src/friends-core.mjs';

function match(mode, count) {
  return createMultiplayerMatch({
    mode,
    players: Array.from({ length: count }, (_, i) => ({ id: `player-${i}` })),
  });
}
function pot(game, kinds, foul = false) {
  game.shotFoul = foul;
  game.shotPots = kinds.map((kind) => {
    const coin = game.coins.find((c) => c.kind === kind && !c.pocketed);
    assert(coin);
    coin.pocketed = true;
    return coin.id;
  });
  resolveFriendsShot(game);
}
test('measured pocket diameter uses the active surface; the long table scales both coin and pocket', () => {
  assert(Math.abs((2 * POCKET_RADIUS) / 860 - 4.45 / 73.75) < 0.001);
  const long = createGame(null, 'longboard');
  assert(long.striker.r < createGame().striker.r);
  assert(long.pocketRadius < POCKET_RADIUS);
});
test('single-board classic recognizes premature queen, opposing partners, and queen-before-finish', () => {
  const g = match('classic-doubles', 4);
  assert.equal(g.players[0].team, g.players[2].team);
  pot(g, ['queen']);
  assert.equal(g.queen, 'board');
  assert.equal(g.turn, 1);
  pot(g, ['black']);
  pot(g, ['queen']);
  assert.equal(g.queen, 'pending-1');
  pot(g, ['black']);
  assert.equal(g.queenOwner, 1);
  pot(g, Array(7).fill('black'));
  assert.equal(g.winnerTeam, 1);
  assert.equal(friendsScore(g, 1), 12);
  assert.equal(friendsScore(g, 3), 12);
  assert.equal(friendsScore(g, 0), 0);
  const premature = match('classic', 2);
  pot(premature, Array(9).fill('white'));
  assert.equal(premature.winner, 1);
  assert.equal(friendsScore(premature, 1), 3);
});
test('family count credits the shooter regardless of disk color and preserves shared first place', () => {
  const g = match('count', 3);
  for (let i = 0; i < 3; i++) {
    pot(g, [...Array(3).fill('white'), ...Array(3).fill('black')]);
    if (i < 2) pot(g, []);
  }
  assert.equal(g.phase, 'over');
  assert.equal(g.winner, null);
  assert.deepEqual(
    g.ranking.map((s) => [s.score, s.rank]),
    [
      [6, 1],
      [6, 1],
      [6, 1],
    ],
  );
});
test('family points settle queen only with cover and debit fouls; Mixer returns the highest ring', () => {
  const g = match('points', 3);
  pot(g, ['queen']);
  pot(g, []);
  assert.equal(g.queen, 'board');
  pot(g, ['white', 'queen']);
  assert.equal(friendsScore(g, 1), 7);
  pot(g, ['black'], true);
  assert.equal(friendsScore(g, 1), 5);
  const rings = match('mixer', 4);
  pot(rings, ['white', 'black', 'bonus']);
  assert.equal(friendsScore(rings, 0), 28);
  pot(rings, [], true);
  assert.equal(friendsScore(rings, 0), 26);
});
test('Hikone returns an early jack with five due and requires a separate final shot', () => {
  const g = match('hikone', 2);
  pot(g, ['queen']);
  assert.equal(g.debt[0], 5);
  pot(g, Array(12).fill('black'));
  assert.equal(g.phase, 'ready');
  pot(g, ['queen']);
  assert.equal(g.phase, 'over');
  assert.equal(g.winner, 1);
});
test('every new room ruleset accepts a real seat-relative AI stroke and deterministic server replay', () => {
  for (const [mode, count] of [
    ['classic', 2],
    ['classic-doubles', 4],
    ['count', 3],
    ['points', 4],
    ['hikone', 2],
    ['mixer', 3],
    ['polarity', 4],
  ]) {
    const g = match(mode, count);
    g.turn = count - 1;
    const s = chooseFriendsShot(g);
    const input = {
      playerId: g.players[g.turn].id,
      position: s.x,
      dx: s.dx,
      dy: s.dy,
      power: s.power,
    };
    const result = applyMultiplayerShot(g, input);
    assert.deepEqual(result.state, applyMultiplayerShot(g, input).state);
    assert.equal(result.state.phase, 'ready');
  }
});
test('all limited-stroke lab layouts can be completed using real collisions', () => {
  for (const id of Object.keys(LAB_MODES).filter((v) => LAB_MODES[v].shots != null)) {
    const g = createGame(null, id);
    while (g.phase !== 'over') {
      const s = chooseShot(g);
      assert(placeStriker(g, s.x));
      assert(shoot(g, s.dx, s.dy, s.power));
      for (let i = 0; i < 4800 && g.phase === 'moving'; i++) step(g);
      assert.notEqual(g.phase, 'moving');
    }
    assert.equal(g.winner, 0, id);
  }
});
test('endless scores each disk at the scoring stroke tier, restores its streak and refills every disk', () => {
  const rules = endlessRules();
  assert.deepEqual(
    [1, 2, 3, 5, 6, 10, 11, 15, 16, 100].map((k) => pointsPerCoin(rules, k)),
    [1, 1, 2, 2, 3, 3, 4, 4, 5, 21],
  );
  let g = createGame(null, 'endless');
  function stroke(n, foul = false) {
    g.shots++;
    g.playerShots++;
    g.shotFoul = foul;
    g.shotPots = g.coins.slice(0, n).map((c) => {
      c.pocketed = true;
      return c.id;
    });
    resolveShot(g);
    assert(
      g.coins.every(
        (c, i) =>
          !c.pocketed && g.coins.slice(0, i).every((o) => Math.hypot(o.x - c.x, o.y - c.y) >= 36),
      ),
    );
  }
  stroke(2);
  stroke(1);
  stroke(4, true);
  assert.equal(g.combo, 3);
  assert.equal(g.endlessScore, 11);
  g = validMatch(g);
  assert.equal(g.combo, 3);
  assert.equal(g.endlessScore, 11);
  stroke(0);
  assert.equal(g.combo, 0);
  stroke(2);
  assert.equal(g.endlessScore, 13);
  assert.equal(g.misses, 0);
  stroke(0);
  assert.equal(g.phase, 'ready');
  stroke(0);
  assert.equal(g.phase, 'over');
});
test('endless respects custom thresholds, rejects malformed rules and migrates an expanded old table', () => {
  const custom = {
    ...endlessRules(),
    missLimit: 4,
    tiers: [{ through: 1, points: 4 }],
    extraEvery: 2,
    extraPoints: 3,
  };
  const g = createGame(null, 'endless', custom);
  assert.deepEqual(validMatch(g).endlessRules, custom);
  assert.equal(pointsPerCoin(custom, 4), 10);
  assert.throws(() => createGame(null, 'endless', { ...custom, extraEvery: 0 }));
  for (let i = 0; i < 3; i++) resolveShot(g);
  assert.equal(g.phase, 'ready');
  resolveShot(g);
  assert.equal(g.phase, 'over');
  const old = createGame(null, 'endless');
  delete old.endlessRules;
  Object.assign(old, { shots: 5, playerShots: 5, endlessScore: 5, lives: 1 });
  old.coins.push({ ...old.coins[0], id: 'lab-4', x: 500 });
  const restored = validMatch(old);
  assert.equal(restored.coins.length, 5);
  assert.equal(restored.endlessScore, 5);
  assert.equal(restored.combo, 0);
  assert(validMatch(restored));
});

test('earlier in-progress lessons keep their former stroke budget on resume', () => {
  const old = createGame('practice-120');
  delete old.variant;
  delete old.shotLimit;
  old.shots = old.playerShots = 17;
  const migrated = validMatch(old);
  assert.equal(migrated.shotLimit, 28);
  assert.equal(validMatch(migrated).shotLimit, 28);
  assert.equal(createGame(old.levelId).shotLimit, 9);
  const previous = {
    ...old,
    variant: 'practice',
    lessonEdition: 2,
    shotLimit: 10,
    shots: 9,
    playerShots: 9,
  };
  assert.equal(validMatch(previous).shotLimit, 10);
});
test('both legacy and current saves restore solo variants and remaining ice', () => {
  for (const variant of ['classic', 'legacy', ...Object.keys(LAB_MODES)]) {
    const game = createGame(null, variant);
    if (variant === 'glacier') game.coins[0].ice--;
    const restored = validMatch(game);
    assert.equal(restored.variant, variant);
    assert.equal(restored.coins[0].ice, game.coins[0].ice);
  }
});

test('new geometry and saved online v1 geometry resolve grazing shots differently', () => {
  const modern = createGame('first-touch'),
    old = useLegacyGeometry(createGame('first-touch'));
  for (const g of [modern, old]) {
    const c = g.coins[0];
    Object.assign(c, { x: 126, y: 104, vx: 0, vy: 0 });
    g.phase = 'moving';
    step(g);
  }
  assert(!modern.coins[0].pocketed);
  assert(old.coins[0].pocketed);
  assert.deepEqual(pocketsFor({}), pocketsFor(old));
});

test('moving poles follow their orbits only while a stroke runs and restore the same phase', () => {
  const g = createGame(null, 'orbit');
  const [x, y] = [g.obstacles[0].x, g.obstacles[0].y];
  step(g);
  assert.equal(g.fieldTime, 0);
  assert(shoot(g, 0, -1, 0.3));
  for (let i = 0; i < 50; i++) step(g);
  assert.notEqual(g.obstacles[0].x, x);
  assert.notEqual(g.obstacles[0].y, y);
  while (g.phase === 'moving') step(g);
  assert.deepEqual(validMatch(g).obstacles, g.obstacles);
});
test('polar cushions freeze once per seat, only after a scoring bank, and timeouts thaw the target', () => {
  const g = match('polarity', 3);
  assert.deepEqual(g.freezeAvailable, [true, true, true]);
  pot(g, [g.players[0].color]);
  assert(!g.coins.some((c) => c.ice));
  g.chargedRail = true;
  pot(g, [g.players[0].color]);
  assert.equal(g.freezeAvailable[0], false);
  const frozen = g.coins.find((c) => c.ice);
  assert.equal(frozen.owner, g.players[1].team);
  pot(g, [g.players[0].color]);
  assert.equal(g.coins.filter((c) => c.ice).length, 1);
  pot(g, []);
  assert.equal(g.turn, 1);
  assert(!skipMultiplayerTurn(g).coins.some((c) => c.ice));
  pot(g, []);
  assert(!g.coins.some((c) => c.ice));
});

test('the strike that cracks a shell rebounds; the next contact moves that disk', () => {
  const g = match('polarity', 2);
  const target = g.coins[0];
  for (const c of g.coins) c.pocketed = c !== target;
  Object.assign(target, { ice: 1, x: 500, y: 500, vx: 0, vy: 0 });
  g.phase = 'moving';
  const hit = () => {
    Object.assign(g.striker, { x: 500, y: 540, vx: 0, vy: -500 });
    advancePhysics(g);
  };
  hit();
  assert.equal(target.ice, 0);
  assert.equal(target.vy, 0);
  assert(g.striker.vy > 0);
  hit();
  assert(target.vy < 0);
});

test('free practice permits repeated misses and awards no challenge stars on clearing', () => {
  const game = createGame(null, 'training');
  for (let i = 0; i < 20; i++) {
    game.playerShots = ++game.shots;
    resolveShot(game);
    assert.equal(game.phase, 'ready');
  }
  for (const c of game.coins) c.pocketed = true;
  resolveShot(game);
  assert.equal(game.phase, 'over');
  assert.equal(starsFor(game), 0);
});
