import test from 'node:test';
import assert from 'node:assert/strict';
import {
  create,
  command,
  legal,
  play,
  copyPosition,
  chant,
  fishExits,
  instruction,
  TAKE,
  PLACE,
  SOW,
} from '../rules/game.mjs';
import { variants } from '../rules/catalog.mjs';
import { choose } from '../rules/strategy.mjs';
import { example } from '../rules/examples.mjs';

const move = (s, from, to) => play(s, { from, to });
function setup(mode, a, b) {
  const s = create(mode);
  s.cells.fill(0);
  s.reserve = [0, 0];
  for (const i of a) s.cells[i] = 1;
  for (const i of b) s.cells[i] = 2;
  return s;
}

test('所有兵炮开局均可行动，小炮不能吃掉相邻大炮，封住最后的出口才获胜', () => {
  for (const { id } of variants.filter((r) => ['guns', 'siege'].includes(r.family))) {
    const s = create(id);
    assert(legal(s).length);
    for (const m of legal(s)) {
      const t = copyPosition(s);
      play(t, command(m));
      assert.equal(t.winner, -1);
      assert(legal(t).every((a) => a.remove < 0 && !t.cells[a.to]));
    }
  }
  for (const mode of ['guns-cross', 'guns-close'])
    assert(legal(create(mode)).every((m) => m.remove === -1));
  const s = setup('guns-cross', [20, 23], [12, 8, 4, 10]);
  move(s, 20, 12);
  assert.throws(() => move(s, 8, 12), /Illegal/);
  assert.equal(s.cells[12], 1);
  assert.equal(example('guns-close').at(-1).winner, 1);
  assert.equal(create('guns-screen').cells.length, 36);
});
test('小猫口诀、换手和实际封口一致', () => {
  for (const id of ['cat-chant', 'cat-short']) {
    const s = create(id);
    const n = id === 'cat-chant' ? 8 : 4;
    assert.equal(chant(s).length, n);
    for (let i = 0; i < n; i++) {
      assert.equal(s.turn, 0);
      assert.equal(s.verse, i);
      assert(instruction(s).includes(i + 1 + '/' + n));
      play(s, command(legal(s)[0]));
    }
    assert.equal(s.turn, 1);
    assert.equal(s.verse, 0);
    const frames = example(id);
    assert.deepEqual(fishExits(frames[0], 1), [1, 6]);
    assert.equal(frames.at(-1).winner, 0);
    assert.equal(frames.at(-1).reason, '双子被围');
  }
});
test('仨子最后一放成三须先取子，之后拆三再合可再次取子', () => {
  for (const id of ['mill-hot', 'mill-fly']) {
    const s = setup(id, [0, 2, 8], [4, 6, 13, 21, 17]);
    s.reserve = [1, 0];
    move(s, PLACE, 1);
    assert.equal(s.take, 1);
    assert(legal(s).every((m) => m.from === TAKE));
    move(s, TAKE, 17);
    assert.equal(s.take, 0);
    assert(legal(s).every((m) => m.from >= 0));
    const t = setup(id, [0, 1, 2, 8], [4, 6, 13, 21]);
    move(t, 1, 9);
    move(t, 4, 3);
    move(t, 9, 1);
    assert.equal(t.take, 1);
  }
});
test('钻牛角尖重复时先预警再重摆，保留封尖次数，不中途判和', () => {
  const s = create('horn-three');
  s.roundWins = 1;
  s.round = 2;
  for (let n = 0; n < 2; n++) {
    move(s, 9, 7);
    move(s, 0, 1);
    move(s, 7, 9);
    move(s, 1, 0);
  }
  assert.match(s.last.warning, /本轮重摆/);
  move(s, 9, 7);
  assert(s.last.repeated);
  assert.equal(s.roundWins, 1);
  assert.equal(s.round, 2);
  assert.equal(s.winner, -1);
  assert.deepEqual(s.positions, []);
});
test('牛角高手走完单轮及三次封尖，分轮重置，末轮仅结算一次', () => {
  for (const id of ['horn-one', 'horn-three']) {
    const s = create(id);
    let resets = 0;
    while (s.winner === -1) {
      play(s, choose(s, 2));
      if (s.last.reset) {
        assert(!s.last.repeated);
        resets++;
        assert.equal(s.roundWins, resets);
        assert.equal(s.round, resets + 1);
        assert.equal(s.turn, 0);
      }
    }
    assert.equal(s.winner, 0);
    assert.equal(resets, id === 'horn-three' ? 2 : 0);
    assert.equal(s.roundWins, resets + 1);
    assert.deepEqual(legal(s), []);
  }
});
test('四步钉满线不吃，旁边留空才吃', () => {
  for (const full of [true, false]) {
    const s = setup('nail-pair', [0, 5, 11], full ? [2, 3, 15] : [2, 15]);
    move(s, 5, 1);
    assert.equal(s.cells[2], full ? 2 : 0);
  }
});
test('散窑第二盘上排先手，对称走法累计平局，每轮五十籽守恒', () => {
  const s = create('kiln-single');
  let first = [];
  while (s.round === 1 && s.winner === -1) {
    const i = legal(s)[0].to;
    first.push(i);
    move(s, SOW, i);
  }
  assert.equal(s.turn, 1);
  assert.equal(s.firstBank[0] + s.firstBank[1], 50);
  assert.equal(s.winner, -1);
  for (const i of first) move(s, SOW, (i + 5) % 10);
  assert.equal(s.winner, 3);
  assert.match(s.reason, /50 比 50/);
});
