import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { Board } from '../creator/Board.ts';
import { pictures } from '../creator/Game.ts';
import {
  supplies,
  symbols,
  frames,
  buttonArt,
  petCommandIcon,
  sign,
  weatherIcon,
} from '../creator/Signs.ts';
import { designs, productBase, sets } from '../creator/Joinery.ts';

test('the native and web painters share one complete atlas and every material, kit and weather symbol', () => {
  const root = new URL('../creator/', import.meta.url);
  const png = readFileSync(new URL('art/signs.png', root));
  const cols = png.readUInt32BE(16),
    rows = png.readUInt32BE(20);
  const squares = new Set();
  assert(pictures.includes('signs'));
  assert.equal(new Set(symbols).size, symbols.length);
  frames((name, x, y, size) => {
    assert(x >= 0 && y >= 0 && x + size <= cols && y + size <= rows, name);
    assert.equal((x % size) + (y % size), 0);
    squares.add(x + ':' + y);
  });
  assert.equal(squares.size, symbols.length);
  assert.equal(supplies.length, productBase);
  for (const id of supplies) assert(symbols.includes(sign(id)));
  for (let i = 0; i < designs.length + sets.length; i++) assert(symbols.includes('kit' + i));
  for (let i = 0; i < 15; i++) assert(symbols.includes(weatherIcon(i)));
  for (const file of readdirSync(root).filter((s) => s.endsWith('.ts'))) {
    const code = readFileSync(new URL(file, root), 'utf8');
    for (const [, name] of code.matchAll(/['"](@[a-z]+|kit\d+)['"]/g))
      assert(symbols.includes(name), file + ' ' + name);
  }
});

test('sit follows the species in view and both pets use the same bright trail for follow', () => {
  assert.equal(petCommandIcon('sit', true), '@catsit');
  assert.equal(petCommandIcon('sit', false), 'cmdsit');
  for (const cat of [true, false]) {
    assert.equal(petCommandIcon('follow', cat), '@trail');
    for (const action of [
      'sit',
      'follow',
      'fetch',
      'receive',
      'greet',
      'circle',
      'thirsty',
      'sleep',
    ])
      assert([...symbols, ...pictures].includes(petCommandIcon(action, cat)));
  }
});

test('icons keep their spoken label, only the visible area responds, hold to read and slide away to cancel', () => {
  const b = new Board(),
    labels = [],
    images = [];
  b.layout(
    { text: (s, x, y) => labels.push([s, x, y]), box() {}, image: (key) => images.push(key) },
    844,
    390,
  );
  let taps = 0;
  const run = () => taps++;
  b.button('orientation', '旋转', 195, 390, 187, run);
  assert(images.includes('@rotate'));
  assert.deepEqual(buttonArt('work-step', '自动完成 · 锯木下料'), ['@skip', '自动完成']);
  assert.deepEqual(buttonArt('work-step', '整层 · 铺平地面'), ['@work', '整层 · 铺平地面']);
  assert.equal(b.controls.at(109, 390), undefined);
  assert.equal(b.controls.at(195, 390).label, '旋转');
  b.controls.down(undefined, 5, 195, 390);
  b.hint(337);
  const tip = labels.at(-1);
  assert.equal(tip[0], '旋转');
  assert(Math.abs(tip[2] - 337) >= 36);
  b.controls.move(5, 109, 390);
  assert.equal(b.controls.up(5, 195, 390), undefined);
  assert.equal(taps, 0);
  b.controls.down(undefined, 5, 195, 390);
  b.controls.up(5, 195, 390).run();
  assert.equal(taps, 1);
  b.button('orientation', '旋转', 195, 510, 187, run, 'off');
  assert.equal(b.controls.at(195, 510), undefined);
  for (const [id, caption] of [
    ['open-coins', '1200 金币开园'],
    ['erase', '删除图纸'],
    ['confirm-build', '备料开工 −40'],
  ]) {
    const [key, label] = buttonArt(id, caption);
    assert([...symbols, ...pictures].includes(key));
    assert.equal(label, caption);
  }
});
