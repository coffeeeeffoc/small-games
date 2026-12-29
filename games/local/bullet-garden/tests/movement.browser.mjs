import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { harness, snapshot, point, tap, output } from './cocos-harness.mjs';

const h = await harness();
const observations = [];
try {
  for (const [width, height] of [
    [330, 717],
    [320, 568],
    [844, 390],
  ]) {
    const s = await h.open({ width, height }),
      p = s.page;
    // Busy hosts may render fewer than 350 ms of gameplay during a wall-clock sleep.
    const advance = async (seconds = 0.35) => {
      const t = (await snapshot(p)).state.time;
      await p.waitForFunction(
        ({ t, seconds }) => window.__bulletGarden.snapshot().state.time >= t + seconds,
        { t, seconds },
        { timeout: 10000 },
      );
    };
    await tap(p, 'start');
    const initial = await snapshot(p);
    assert(!initial.buttons.some((b) => b.id === 'move'), 'the fixed stick has no touch target');
    assert.equal(initial.controls.swipeOrigin, null);
    assert.equal(initial.controls.swipeHint, '滑动屏幕移动，松手停下');
    // A player who reads the first reminder still gets time to read the next one.
    if (width === 320) await advance(3);
    const area = initial.viewport.battle;
    const j = { x: width * 0.5, y: area.y + area.h - 31 };
    let before = initial.state.player;
    await s.touch('touchStart', 1, j);
    assert.deepEqual((await snapshot(p)).controls.swipeOrigin, j);
    await s.touch('touchMove', 1, { x: j.x + 2, y: j.y + 1 });
    await advance(0.1);
    assert.deepEqual(
      (await snapshot(p)).controls.move,
      { x: 0, y: 0 },
      'finger tremor cannot start a walk',
    );
    assert.equal((await snapshot(p)).state.player.x, before.x);
    await s.touch('touchMove', 1, { x: width - 12, y: j.y });
    await advance();
    let a = await snapshot(p);
    observations.push({ width, kind: 'drag-through-opening-tip', dx: a.state.player.x - before.x });
    assert(a.state.player.x > before.x + 15, 'drag over opening text moves the character');
    assert.equal(a.controls.swipeOrigin.x, width - 12 - 18, 'the dial follows a long swipe');
    assert.equal(a.controls.swipeHint, '');
    assert.match(a.controls.actionHint, /自动开火/);
    assert((await p.locator('[role=status]').allTextContents()).includes(a.controls.actionHint));
    before = a.state.player;
    await s.touch('touchMove', 1, { x: width - 52, y: j.y });
    await advance();
    a = await snapshot(p);
    assert(a.state.player.x < before.x - 15, 'reverses without returning across the initial point');
    await s.touch('touchEnd', 1);
    assert.equal((await snapshot(p)).controls.swipeOrigin, null);
    assert.deepEqual((await snapshot(p)).controls.move, { x: 0, y: 0 });
    for (const [x, y, dx, dy] of [
      [20, 22, 0, 28],
      [width - 18, area.y + 28, -30, 0],
      [28, height - 26, 21, -21],
      [width * 0.73, area.y + area.h * 0.62, 0, -30],
    ]) {
      await s.touch('touchStart', 1, { x, y });
      await s.touch('touchMove', 1, { x: x + dx, y: y + dy });
      await advance(0.06);
      const drag = await snapshot(p);
      const { move } = drag.controls;
      assert(
        drag.controls.swipeActive && (move.x * dx + move.y * dy) / Math.hypot(dx, dy) > 0.97,
        'wrong direction at ' + JSON.stringify({ width, x, y, move }),
      );
      await s.touch('touchCancel', 1);
      assert.equal((await snapshot(p)).controls.swipeOrigin, null);
      assert.deepEqual((await snapshot(p)).controls.move, { x: 0, y: 0 });
      observations.push({ width, x, y, move });
    }
    const pause = await point(p, 'pause');
    await s.touch('touchStart', 1, j);
    await s.touch('touchMove', 1, pause);
    await s.touch('touchEnd', 1);
    assert.equal((await snapshot(p)).screen, 'playing', 'swiping onto a button does not press it');
    before = (await snapshot(p)).state.player;
    await p.keyboard.down('KeyD');
    await advance();
    a = await snapshot(p);
    assert(a.state.player.x > before.x + 20, 'D moves without touching or dashing');
    await p.keyboard.up('KeyD');
    await p.keyboard.down('ArrowUp');
    await advance(0.15);
    await p.evaluate(() => window.dispatchEvent(new Event('blur')));
    a = await snapshot(p);
    assert.equal(a.screen, 'paused');
    assert.equal(a.controls.swipeOrigin, null);
    assert.deepEqual(a.controls.move, { x: 0, y: 0 });
    await p.keyboard.up('ArrowUp');
    await p.evaluate(() => window.dispatchEvent(new Event('focus')));
    await tap(p, 'resume');
    before = (await snapshot(p)).state.player;
    await advance(0.2);
    a = await snapshot(p);
    assert.equal(a.state.player.x, before.x);
    assert.equal(a.state.player.y, before.y);
    await tap(p, 'pause');
    a = await snapshot(p);
    observations.push({ width, kind: 'pause-before-exit', screen: a.screen, controls: a.controls });
    assert.equal(a.screen, 'paused', 'pause responds before leaving the run');
    await tap(p, 'abandon');
    await tap(p, 'start');
    assert.equal(
      (await snapshot(p)).controls.swipeHint,
      '滑动屏幕移动，松手停下',
      'a new run reminds returning players',
    );
    if (width === 330) {
      await advance(5.1);
      assert.equal((await snapshot(p)).controls.swipeHint, '', 'the reminder is temporary');
    }
    await s.close();
  }
  assert.deepEqual(h.errors, []);
  console.log('Free swipe, reversal, onboarding, keyboard and blur movement checks passed.');
} finally {
  await writeFile(
    path.join(output, 'movement-report.json'),
    JSON.stringify({ observations, errors: h.errors }, null, 2),
  );
  await h.close();
}
