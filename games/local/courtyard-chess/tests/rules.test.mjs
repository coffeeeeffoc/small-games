import test from 'node:test';
import assert from 'node:assert/strict';
import { families, variants, variant, drawMode } from '../rules/catalog.mjs';
import { boardFor } from '../rules/boards.mjs';
import { create, legal, command, play, TAKE, STOP, SOW, copyPosition } from '../rules/game.mjs';
import { submitHand } from '../rules/special.mjs';
import { choose } from '../rules/strategy.mjs';
import { puzzles, challenge, challengeMove, solution } from '../rules/problems.mjs';

function generator(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function fixture(id, a, b, turn = 0) {
  const s = create(id);
  s.cells.fill(0);
  s.reserve = [0, 0];
  s.turn = turn;
  a.forEach((i) => (s.cells[i] = 1));
  b.forEach((i) => (s.cells[i] = 2));
  return s;
}
const move = (s, from, to) => play(s, { from, to });
test('matchmaking picks a family before a rule and can reach every variant', () => {
  assert.equal(families.length, 14);
  assert.equal(variants.length, 31);
  const results = new Set();
  families.forEach((f, i) =>
    f.variants.forEach((r, j) => {
      const steps = [
        [14, i],
        [f.variants.length, j],
      ];
      const id = drawMode((n) => {
        const [bound, k] = steps.shift();
        assert.equal(n, bound);
        return k;
      });
      assert.equal(id, r.id);
      assert.equal(variant(id), r);
      results.add(id);
      assert.ok(r.example && r.how && r.aim && r.seconds >= 18);
    }),
  );
  assert.equal(results.size, variants.length);
  assert.throws(() => create('unknown'));
});

for (const rule of variants)
  test(rule.title + ' · ' + rule.label + ' — reachable, finite and playable', () => {
    const rng = generator(55073),
      b = boardFor(rule.id);
    assert.equal(new Set(b.setup.flat()).size, b.setup.flat().length);
    assert.ok(b.points.flat().every((n) => Number.isFinite(n) && n >= 0 && n <= 1));
    for (const [i, j] of b.edges) {
      assert.ok(b.rays[i].some((line) => line[0] === j));
      assert.ok(b.rays[j].some((line) => line[0] === i));
    }
    for (let difficulty = 0; difficulty < 3; difficulty++) {
      const s = create(rule.id);
      for (let n = 0; n < 2050 && s.winner === -1; n++) {
        const before = s.ply;
        if (s.family === 'hill') {
          for (const seat of [0, 1, 2]) submitHand(s, seat, 1 + Math.floor(rng() * 3));
        } else {
          const options = legal(s);
          assert.ok(options.length);
          assert.equal(
            new Set(options.map((m) => m.from + '/' + m.to)).size,
            options.length,
            rule.id + ' ambiguous command',
          );
          const old = structuredClone(s);
          const action =
            n < 4
              ? choose(s, difficulty, rng)
              : command(options[Math.floor(rng() * options.length)]);
          assert.deepEqual(s, old);
          assert.throws(() => play(s, { ...action, score: 99 }));
          assert.throws(() => play(s, { ...action, to: 999 }));
          assert.deepEqual(s, old);
          play(s, action, (bound) => Math.floor(rng() * bound));
        }
        assert.equal(s.ply, before + 1);
        if (s.family === 'kiln') {
          assert.equal(
            [...s.cells, ...s.bank].reduce((a, b) => a + b),
            50,
          );
          assert.ok(s.closed.every((p) => s.cells[p] === 0));
        } else assert.ok(s.cells.every((p) => [0, 1, 2].includes(p)));
        assert.equal(s.cells.length, b.points.length);
      }
      assert.ok([0, 1, 2, 3].includes(s.winner));
      assert.ok(s.reason);
      assert.deepEqual(legal(s), []);
    }
  });

test('wolf chains are compulsory while ant relays can stop and skip the forbidden centre', () => {
  const s = fixture('wolf-chain', [0, 20, 24], [1, 3, 10, 13, 14]);
  move(s, 0, 2);
  assert.equal(s.serial, 0);
  assert.deepEqual(legal(s).map(command), [{ from: 2, to: 4 }]);
  move(s, 2, 4);
  assert.equal(s.serial, 1);
  assert.equal(s.cells[3], 0);
  const ant = fixture('ant-relay', [0, 1, 3, 20], [21, 23, 24, 15]);
  assert.ok(boardFor(ant.mode).tracks.every((path) => !path.includes(12)));
  move(ant, 0, 2);
  assert.deepEqual(
    legal(ant).map((m) => m.to),
    [4, 2],
  );
  move(ant, STOP, 2);
  assert.equal(ant.turn, 1);
});
test('both chants reach a real corner trap from the starting rectangles', () => {
  for (const [mode, opening] of [
    [
      'cat-short',
      [
        [0, 1],
        [1, 2],
        [2, 5],
        [5, 4],
      ],
    ],
    [
      'cat-chant',
      [
        [0, 1],
        [1, 2],
        [2, 9],
        [3, 2],
        [2, 5],
        [5, 4],
        [9, 2],
        [2, 3],
      ],
    ],
  ]) {
    const s = create(mode);
    for (const [a, b] of opening) move(s, a, b);
    assert.equal(s.turn, 1);
    assert.equal(s.verse, 0);
    for (let i = 0; i < 4 && s.winner === -1; i++)
      play(
        s,
        choose(s, 1, () => 0.5),
      );
    assert.equal(s.winner, 1);
    assert.equal(s.reason, '双子被围');
  }
  const finale = create('cat-chant');
  finale.serial = 23;
  for (let i = 0; i < 8; i++) play(finale, command(legal(finale)[0]));
  assert.equal(finale.winner, 3);
  assert.match(finale.reason, /十二轮/);
});
test('both dragon openings require a contest away from the home row', () => {
  for (const mode of ['dragon-grid', 'dragon-cross']) {
    const start = create(mode);
    for (const seat of [0, 1]) {
      start.turn = seat;
      for (const a of legal(start)) {
        const s = copyPosition(start);
        play(s, command(a));
        assert.equal(s.winner, -1);
        // Even if the opponent did not interfere, two moves cannot win.
        s.turn = seat;
        for (const b of legal(s)) {
          const t = copyPosition(s);
          play(t, command(b));
          assert.equal(t.winner, -1);
        }
      }
    }
  }
});
test('one screen or one empty point are distinct cannon rules', () => {
  const s = fixture('guns-screen', [0, 1], [4, 7, 8, 9]);
  move(s, 0, 4);
  assert.equal(s.cells[4], 1);
  const air = fixture('guns-air', [0, 1], [4, 7, 8, 9]);
  assert.throws(() => move(air, 0, 4));
  move(air, 1, 6);
  move(air, 8, 3);
  move(air, 0, 1);
  move(air, 9, 14);
  move(air, 1, 3);
  assert.equal(air.cells[3], 1);
});
test('three-in-a-row protects pieces, flying is restricted to three', () => {
  const s = fixture('mill-hot', [0, 1, 2, 8], [4, 5, 6, 10]);
  s.take = 1;
  assert.deepEqual(legal(s).map(command), [{ from: TAKE, to: 10 }]);
  const fly = fixture('mill-fly', [0, 1, 3], [4, 5, 6, 10]);
  move(fly, 3, 20);
  const hot = fixture('mill-hot', [0, 1, 3], [4, 5, 6, 10]);
  assert.throws(() => move(hot, 3, 20));
});
test('hot mills continue with one mobile piece and end on capture or blockade', () => {
  const hot = fixture('mill-hot', [0, 1, 2, 8], [4, 6, 20]);
  hot.take = 1;
  move(hot, TAKE, 20);
  assert.equal(hot.winner, -1);
  move(hot, 4, 3);
  hot.take = 1;
  move(hot, TAKE, 6);
  assert.equal(hot.winner, -1);
  move(hot, 3, 4);
  hot.take = 1;
  move(hot, TAKE, 4);
  assert.equal(hot.winner, 0);
  assert.equal(hot.reason, '棋子已被吃光');
  const block = challenge(14);
  move(block, 9, 1);
  assert.equal(block.take, 1);
  move(block, TAKE, 20);
  assert.equal(block.winner, 0);
  assert.equal(block.reason, '无路可走');
  const fly = fixture('mill-fly', [0, 1, 2, 8], [4, 6, 20]);
  fly.take = 1;
  move(fly, TAKE, 20);
  assert.equal(fly.winner, 0);
  assert.equal(fly.reason, '对方的棋不到三颗');
});
test('scatter rotates through active pits only, and hands are simultaneous', () => {
  const s = create('kiln-single');
  assert.throws(() => move(s, SOW, 8));
  move(s, SOW, 0);
  assert.deepEqual(s.last.path.slice(0, 5), [1, 2, 3, 4, 5]);
  const h = create('hill-peak');
  for (let i = 0; i < 5; i++) {
    submitHand(h, 0, 2);
    assert.throws(() => submitHand(h, 0, 1));
    submitHand(h, 1, 2);
    assert.equal(h.serial, i);
    submitHand(h, 2, 3);
    assert.equal(h.race[0], i + 1);
    assert.deepEqual(h.last.reveal, [2, 2, 3]);
  }
  assert.equal(h.winner, 0);
});
test('all puzzles have a legal winning turn and cannot be solved by forged removals', () => {
  assert.equal(puzzles.length, 16);
  assert.throws(() => challenge(0));
  for (let n = 1; n <= puzzles.length; n++) {
    const s = challenge(n),
      side = s.turn;
    while (s.winner === -1) {
      const answer = solution(s);
      assert.ok(answer, puzzles[n - 1][0]);
      assert.throws(() => challengeMove(copyPosition(s), { ...answer, remove: 0 }));
      challengeMove(s, answer);
    }
    assert.equal(s.winner, side);
    assert.throws(() => challengeMove(s, { from: 0, to: 1 }));
  }
});

import { example } from '../rules/examples.mjs';
test('each help card demonstrates real legal moves', () => {
  for (const r of variants) {
    const frames = example(r.id);
    assert.ok(frames.length > 1, r.id);
    assert.equal(frames[0].mode, r.id);
    for (let i = 1; i < frames.length; i++) assert.equal(frames[i].ply, i, r.id);
  }
});

test('葫芦口能走单边，不能折线吃子', () => {
  for (const mode of ['gourd-air', 'gourd-hop']) {
    const s = create(mode);
    s.cells.fill(0);
    s.cells[14] = 1;
    s.cells[mode === 'gourd-air' ? 26 : 25] = 2;
    const options = legal(s).filter((m) => m.from === 14 && m.to === 26);
    assert.deepEqual(options, mode === 'gourd-hop' ? [{ from: 14, to: 26, remove: -1 }] : []);
    s.cells[13] = 1;
    s.cells[14] = mode === 'gourd-hop' ? 2 : 0;
    assert.ok(legal(s).some((m) => m.from === 13 && m.to === 26 && m.remove >= 0));
  }
});
