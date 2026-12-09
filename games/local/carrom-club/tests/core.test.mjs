import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createGame,
  shoot,
  step,
  placeStriker,
  remaining,
  resolveShot,
  chooseShot,
  aimPreview,
  starsFor,
  scoreBreakdown,
  scoreFor,
  scoresFor,
} from '../src/core.mjs';
import { LEVELS, CHAPTERS, CHAPTER_SIZE, validateLevels } from '../src/content.mjs';
import { freshSave, readSave, writeSave, validMatch, unlocked } from '../src/storage.mjs';

function settle(game) {
  for (let i = 0; i < 4000 && game.phase === 'moving'; i++) step(game);
  assert.notEqual(game.phase, 'moving', 'shot must settle');
  for (const c of game.coins) assert(Number.isFinite(c.x) && Number.isFinite(c.y));
}
function pocket(game, kinds, foul = false) {
  game.shotPots = [];
  for (const kind of kinds) {
    const c = game.coins.find((c) => c.kind === kind && !c.pocketed);
    assert(c);
    c.pocketed = true;
    game.shotPots.push(c.id);
  }
  game.shotFoul = foul;
  resolveShot(game);
}
test('rack, content validation and stable ids', () => {
  validateLevels();
  const game = createGame();
  assert.equal(remaining(game, 0), 9);
  assert.equal(remaining(game, 1), 9);
  assert.equal(game.coins.length, 19);
  assert.throws(() => validateLevels([LEVELS[0], LEVELS[0]]));
  assert.throws(() => validateLevels([{ ...LEVELS[0], coins: [['white', NaN, 50]] }]));
});
test('full-strength shot collides without tunnelling and ends at rest', () => {
  const game = createGame();
  assert(shoot(game, 0, -1, 1));
  settle(game);
  assert(game.coins.filter((c) => Math.hypot(c.x - 500, c.y - 500) > 100).length > 3);
  assert(game.coins.every((c) => c.pocketed || (c.vx === 0 && c.vy === 0)));
  assert(game.events.some((e) => e.type === 'collision'));
  assert(game.events.some((e) => e.type === 'wall'));
});
test('opening lesson accepts a direct shot from the starting spot with small aim errors', () => {
  for (const error of [-0.9, 0, 0.9]) {
    const game = createGame('first-touch');
    const coin = game.coins[0];
    const angle = Math.atan2(coin.y - game.striker.y, coin.x - game.striker.x) + error * Math.PI / 180;
    assert(shoot(game, Math.cos(angle), Math.sin(angle), 0.44));
    settle(game);
    assert.equal(starsFor(game), 3);
  }
});
test('resuming an older first lesson retains the original white coin position', () => {
  const game = createGame('first-touch');
  Object.assign(game.coins[0], { x: 250, y: 280 });
  const saved = validMatch(game);
  assert.equal(saved.coins[0].x, 250);
  assert.equal(saved.coins[0].y, 280);
});
test('collision preview uses the first body and striker placement avoids overlap', () => {
  const game = createGame('first-touch');
  game.coins[0].x = 500;
  game.coins[0].y = 500;
  const preview = aimPreview(game, 0, -1);
  assert.equal(preview.hit.id, game.coins[0].id);
  assert.equal(preview.y, 542);
  game.coins[0].y = 790;
  assert(placeStriker(game, 500));
  assert(Math.abs(game.striker.x - 500) >= 43);
  assert.equal(shoot(game, NaN, -1, 1), false);
  assert.equal(shoot(game, 0, 0, 0.5), false);
  assert.equal(shoot(game, 1, 1, 2), false);
});
test('own coin continues turn, miss switches turn, opponents coin does not grant a turn', () => {
  const game = createGame();
  pocket(game, ['white']);
  assert.equal(game.turn, 0);
  pocket(game, ['black']);
  assert.equal(game.turn, 1);
  pocket(game, []);
  assert.equal(game.turn, 0);
});
test('coins score for their color and queen points require a successful cover', () => {
  const game = createGame();
  assert.deepEqual(scoresFor(game), [0, 0]);
  pocket(game, ['white']);
  assert.deepEqual(scoreBreakdown(game, 0), { coins: 1, queen: 0, total: 1 });
  pocket(game, ['black']);
  assert.deepEqual(scoresFor(game), [1, 1]);
  pocket(game, ['queen']);
  assert.deepEqual(scoreBreakdown(game, 1), { coins: 1, queen: 0, total: 1 });
  pocket(game, ['black']);
  assert.deepEqual(scoreBreakdown(game, 1), { coins: 2, queen: 3, total: 5 });
  assert.deepEqual(scoresFor(game), [1, 5]);
});
test('missed queen cover and queen fouls never award queen points', () => {
  const game = createGame();
  pocket(game, ['queen']);
  pocket(game, []);
  assert.deepEqual(scoresFor(game), [0, 0]);
  assert.equal(game.queenOwner, null);
  pocket(game, ['queen', 'black'], true);
  assert.deepEqual(scoresFor(game), [0, 0]);
  assert.equal(game.queenOwner, null);
});
test('queen needs a cover and returns without overlap on a miss', () => {
  const game = createGame();
  pocket(game, ['queen']);
  assert.equal(game.queen, 'pending-0');
  assert.equal(game.turn, 0);
  pocket(game, []);
  assert.equal(game.queen, 'board');
  assert.equal(game.turn, 1);
  const queen = game.coins.find((c) => c.kind === 'queen');
  assert(!queen.pocketed);
  assert(
    !game.coins.some(
      (c) => c !== queen && !c.pocketed && Math.hypot(c.x - queen.x, c.y - queen.y) < 36,
    ),
  );
  pocket(game, ['queen', 'black']);
  assert.equal(game.queen, 'covered');
  assert.equal(game.queenOwner, 1);
});
test('striker foul returns current own pots and a prior coin; debt is paid later', () => {
  const game = createGame();
  pocket(game, ['white']);
  assert.equal(scoreFor(game, 0), 1);
  pocket(game, ['white'], true);
  assert.equal(remaining(game, 0), 9);
  assert.equal(scoreFor(game, 0), 0);
  assert.equal(game.turn, 1);
  pocket(game, [], true);
  assert.equal(game.debt[1], 1);
  assert.equal(game.turn, 0);
  pocket(game, []);
  pocket(game, ['black']);
  assert.equal(remaining(game, 1), 9);
  assert.equal(game.debt[1], 0);
  assert.deepEqual(scoresFor(game), [0, 0]);
});
test('a later foul removes returned coin points but preserves a covered queen', () => {
  const game = createGame();
  pocket(game, ['queen', 'white']);
  assert.equal(scoreFor(game, 0), 4);
  pocket(game, ['white'], true);
  assert.deepEqual(scoreBreakdown(game, 0), { coins: 0, queen: 3, total: 3 });
  assert.equal(game.queenOwner, 0);
});
test('queen and current own coins return on foul; uncovered queen prevents premature win', () => {
  const game = createGame('queen');
  pocket(game, ['queen', 'white'], true);
  assert.equal(game.queen, 'board');
  assert.equal(remaining(game, 0), 2);
  game.debt[0] = 0;
  pocket(game, ['white', 'white']);
  assert.equal(game.phase, 'ready');
  assert.equal(remaining(game, 0), 1);
  assert.equal(scoreFor(game, 0), 1);
});
function endgame({ white, black, queenOwner, turn }) {
  const game = createGame();
  for (const [kind, count] of [
    ['white', white],
    ['black', black],
    ['queen', 1],
  ])
    game.coins
      .filter((c) => c.kind === kind)
      .slice(0, count)
      .forEach((c) => (c.pocketed = true));
  game.queen = 'covered';
  game.queenOwner = queenOwner;
  game.turn = turn;
  return game;
}
test('a covered queen can win on points even when the opponent clears first', () => {
  for (const finisher of [0, 1]) {
    const game = endgame({
      white: finisher === 0 ? 8 : 7,
      black: finisher === 1 ? 8 : 7,
      queenOwner: 1 - finisher,
      turn: finisher,
    });
    pocket(game, [finisher === 0 ? 'white' : 'black']);
    assert.equal(game.phase, 'over');
    assert.equal(game.finisher, finisher);
    assert.equal(game.winner, 1 - finisher);
    assert.equal(scoreFor(game, finisher), 9);
    assert.equal(scoreFor(game, game.winner), 10);
    const result = JSON.stringify(game);
    resolveShot(game);
    assert.equal(JSON.stringify(game), result, 'finished result cannot settle twice');
  }
});
test('equal points favor the player who cleared their own color', () => {
  for (const finisher of [0, 1]) {
    const game = endgame({
      white: finisher === 0 ? 8 : 6,
      black: finisher === 1 ? 8 : 6,
      queenOwner: 1 - finisher,
      turn: finisher,
    });
    pocket(game, [finisher === 0 ? 'white' : 'black']);
    assert.deepEqual(scoresFor(game), [9, 9]);
    assert.equal(game.winner, finisher);
    assert.equal(game.finisher, finisher);
  }
});
test('potting the opponent last coin ends the game and credits its color', () => {
  const game = endgame({ white: 7, black: 8, queenOwner: 0, turn: 0 });
  pocket(game, ['black']);
  assert.equal(game.finisher, 1);
  assert.equal(game.winner, 0);
  assert.deepEqual(scoresFor(game), [10, 9]);
});
test('simultaneous clearance records the shooter and resolves points once', () => {
  const game = endgame({ white: 8, black: 8, queenOwner: 0, turn: 1 });
  pocket(game, ['white', 'black']);
  assert.equal(game.finisher, 1);
  assert.equal(game.winner, 0);
  assert.deepEqual(scoresFor(game), [12, 9]);
});
test('practice remains a completion challenge while reporting coin and queen points', () => {
  const game = createGame('queen');
  game.playerShots = 2;
  pocket(game, ['queen', 'white']);
  pocket(game, ['white']);
  assert.equal(game.finisher, 0);
  assert.equal(game.winner, 0);
  assert.equal(starsFor(game), 3);
  assert.equal(scoreFor(game, 0), 5);
});
test('120 unique lessons preserve old IDs and chapters form a complete catalog', () => {
  assert.equal(LEVELS.length, 120);
  assert.deepEqual(
    LEVELS.slice(0, 6).map((level) => level.id),
    ['first-touch', 'diagonal', 'two-wings', 'cushion', 'queen', 'finish'],
  );
  assert.equal(CHAPTERS.length, 10);
  assert.equal(new Set(LEVELS.map((level) => JSON.stringify(level.coins))).size, 120);
  CHAPTERS.forEach((chapter, index) => {
    assert.equal(chapter.start, index * CHAPTER_SIZE);
    assert.equal(chapter.end, (index + 1) * CHAPTER_SIZE);
  });
  assert.throws(() => validateLevels([{ ...LEVELS[0], coins: [null] }]));
  assert.throws(() => validateLevels([{ ...LEVELS[0], coins: [['white', 250, 250, 1]] }]));
});
test('all 120 levels win through real shot physics, save correctly and unlock one next lesson', () => {
  let save = freshSave();
  const memory = {
    value: null,
    getItem() {
      return this.value;
    },
    setItem(key, value) {
      this.value = value;
    },
  };
  for (const level of LEVELS) {
    const index = LEVELS.indexOf(level);
    assert(unlocked(save, index), `${level.id} must be reachable`);
    assert(!unlocked(save, index + 1), 'a future lesson must remain locked');
    const game = createGame(level.id);
    while (game.phase !== 'over' && game.shots < level.shots) {
      const shot = chooseShot(game);
      assert(placeStriker(game, shot.x));
      assert(shoot(game, shot.dx, shot.dy, shot.power));
      settle(game);
    }
    assert.equal(game.winner, 0, level.id);
    assert(starsFor(game) >= 1);
    save.stars[level.id] = starsFor(game);
    assert(writeSave(memory, save));
    save = readSave(memory);
    assert.equal(Object.keys(save.stars).length, index + 1);
    assert.equal(unlocked(save, index + 1), index + 1 < LEVELS.length);
  }
});
test('old progress, late-game positions and pending queen covers survive v1 reload', () => {
  const save = freshSave();
  for (const level of LEVELS.slice(0, 6)) save.stars[level.id] = 2;
  let restored = readSave({ getItem: () => JSON.stringify(save) });
  assert(unlocked(restored, 6));
  assert(!unlocked(restored, 7));
  const game = createGame(LEVELS.at(-1).id);
  placeStriker(game, 675);
  const queen = game.coins.find((coin) => coin.kind === 'queen');
  queen.pocketed = true;
  game.queen = 'pending-0';
  game.shots = game.playerShots = 1;
  save.match = game;
  restored = readSave({ getItem: () => JSON.stringify(save) });
  assert.equal(restored.match.levelId, LEVELS.at(-1).id);
  assert.equal(restored.match.striker.x, 675);
  assert.equal(restored.match.queen, 'pending-0');
  assert.equal(restored.match.striker.vx, 0);
  const missingStriker = structuredClone(game);
  delete missingStriker.striker;
  assert.equal(validMatch(missingStriker).striker.x, 500);
});
test('impossible saved turns cannot resurrect exhausted or completed lessons', () => {
  const exhausted = createGame(LEVELS.at(-1).id);
  exhausted.shots = exhausted.playerShots = LEVELS.at(-1).shots;
  assert.equal(validMatch(exhausted), null);
  const complete = createGame('first-touch');
  complete.coins[0].pocketed = true;
  assert.equal(validMatch(complete), null);
  const queen = createGame('queen');
  queen.queen = 'covered';
  queen.queenOwner = 0;
  assert.equal(validMatch(queen), null);
  queen.coins[0].pocketed = true;
  queen.queen = 'pending-1';
  queen.queenOwner = null;
  assert.equal(validMatch(queen), null);
  assert(!unlocked(freshSave(), -1));
  assert(!unlocked(freshSave(), 120));
});
test('computer makes legal physical shots and a full computer-versus-computer match terminates', () => {
  const game = createGame();
  for (let turn = 0; turn < 200 && game.phase !== 'over'; turn++) {
    const shot = chooseShot(game);
    assert(placeStriker(game, shot.x));
    assert(shoot(game, shot.dx, shot.dy, shot.power));
    settle(game);
  }
  assert.equal(game.phase, 'over');
  assert([0, 1].includes(game.winner));
});
test('save validation, no-storage fallback and sequential progression', () => {
  const save = freshSave();
  assert(unlocked(save, 0));
  assert(!unlocked(save, 1));
  save.stars[LEVELS[0].id] = 3;
  assert(unlocked(save, 1));
  assert(!unlocked(save, 2));
  save.match = createGame();
  const encoded = JSON.stringify(save);
  const memory = { getItem: () => encoded, setItem: () => {} };
  assert(readSave(memory).match);
  assert(writeSave(memory, save));
  assert(!writeSave(undefined, save));
  assert.deepEqual(readSave(undefined), freshSave());
  const bad = createGame();
  bad.coins[0].x = Infinity;
  assert.equal(validMatch(bad), null);
  const moving = createGame();
  shoot(moving, 0, -1, 1);
  assert.equal(validMatch(moving), null);
  const mass = createGame();
  mass.coins[0].mass = -100;
  assert.equal(validMatch(mass).coins[0].mass, 1);
});
test('version-one saves recover points from the board without a stored score counter', () => {
  const game = createGame();
  pocket(game, ['queen', 'white']);
  pocket(game, ['white']);
  delete game.finisher;
  game.scores = [9999, 9999];
  const save = { ...freshSave(), match: game };
  const restored = readSave({ getItem: () => JSON.stringify(save) }).match;
  assert(restored);
  assert.deepEqual(scoresFor(restored), [5, 0]);
  assert.equal(restored.finisher, null);
  assert.equal(restored.scores, undefined);
  pocket(restored, ['white'], true);
  assert.deepEqual(scoresFor(restored), [4, 0]);

  const pending = createGame();
  pocket(pending, ['queen']);
  const pendingRestored = validMatch(pending);
  assert.deepEqual(scoresFor(pendingRestored), [0, 0]);
  pocket(pendingRestored, ['white']);
  assert.deepEqual(scoresFor(pendingRestored), [4, 0]);
});
