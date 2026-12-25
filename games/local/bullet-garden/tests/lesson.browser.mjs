import assert from 'node:assert/strict';
import path from 'node:path';
import { writeFile } from 'node:fs/promises';
import { harness, swipePoint, output, snapshot, point, tap } from './cocos-harness.mjs';

const h = await harness(),
  report = { checks: [], errors: h.errors };
const shot = (p, name, width, height) =>
  p.screenshot({ path: path.join(output, name + '-' + width + 'x' + height + '.png') });
const go = async (p, ...keys) => {
  for (const key of keys) await tap(p, key);
};
const wait = async (p, mode) =>
  p.waitForFunction((mode) => window.__bulletGarden.snapshot().lesson?.mode === mode, mode, {
    timeout: 12000,
  });
try {
  for (const [width, height] of [
    [390, 844],
    [320, 480],
    [640, 360],
    [844, 390],
  ]) {
    const f = await h.open({ width, height });
    const { page: p, touch } = f;
    await go(p, 'start', 'pause');
    const original = await snapshot(p);
    await go(p, 'lesson:walk');
    assert.equal((await snapshot(p)).lesson.kind, 'walk');
    await shot(p, 'lesson-demo', width, height);
    if (width === 390) await wait(p, 'ready');
    else await tap(p, 'try');
    const a = await snapshot(p);
    for (const [i, b] of a.buttons.entries()) {
      const r = b.clientRect;
      assert(
        r.x >= -1 && r.y >= -1 && r.x + r.w <= width + 1 && r.y + r.h <= height + 1,
        b.id + ' exceeds display',
      );
      assert(r.w >= 43.99 && r.h >= 43.99);
      for (const c of a.buttons.slice(i + 1)) {
        const q = c.clientRect;
        assert(
          r.x + r.w <= q.x + 1 ||
            q.x + q.w <= r.x + 1 ||
            r.y + r.h <= q.y + 1 ||
            q.y + q.h <= r.y + 1,
          b.id + ' overlaps ' + c.id,
        );
      }
    }
    const j = swipePoint(await snapshot(p));
    await touch('touchStart', 1, j);
    await touch('touchMove', 1, { x: j.x + 32, y: j.y - 5 });
    await p.waitForTimeout(410);
    assert((await snapshot(p)).controls.swipeOrigin);
    await touch('touchEnd', 1);
    assert.equal((await snapshot(p)).lesson.mode, 'trying');
    await go(p, 'next-lesson', 'try', 'dash');
    assert((await snapshot(p)).lesson.acted);
    await go(p, 'next-lesson', 'try');
    const icon = await point(p, 'skill:0');
    await tap(p, 'skill:0');
    assert.match((await snapshot(p)).controls.skillHint, /按住花火爆破，拖到目标处松手/);
    assert.equal((await snapshot(p)).lesson.casts, 0);
    await touch('touchStart', 1, icon);
    await touch('touchMove', 1, { x: width / 2, y: height * 0.35 });
    await touch('touchCancel', 1);
    assert.equal((await snapshot(p)).controls.skillHint, '');
    assert(!(await snapshot(p)).lesson.acted);
    await touch('touchStart', 1, icon);
    await touch('touchMove', 1, { x: width / 2, y: height * 0.35 });
    await p.waitForTimeout(90);
    await shot(p, 'lesson', width, height);
    await touch('touchEnd', 1);
    assert.equal((await snapshot(p)).lesson.casts, 1);
    await go(p, 'previous-lesson', 'replay', 'back');
    const after = await snapshot(p);
    assert.equal(after.lesson, null);
    assert.equal(after.screen, 'paused');
    assert.deepEqual(after.state, original.state);
    assert.deepEqual(after.profile, original.profile);
    await tap(p, 'settings');
    for (
      let i = 0;
      i < 5 && !(await snapshot(p)).buttons.some((b) => b.id === 'setting:reduced');
      i++
    )
      await tap(p, 'more');
    await go(p, 'setting:reduced', 'help', 'lesson:walk');
    assert.equal((await snapshot(p)).lesson.mode, 'ready');
    await go(p, 'back', 'back', 'back', 'resume');
    assert((await snapshot(p)).state.time > original.state.time);
    await go(p, 'pause', 'abandon', 'camp', 'weapons', 'lesson:blast');
    assert.equal((await snapshot(p)).lesson.kind, 'blast');
    if (width === 390) {
      // With demonstrations off, switching lessons must clear the previous tap's hint.
      for (const [kind, name, action] of [
        ['blast', '花火爆破', '拖到目标处松手'],
        ['gale', '回旋大风', '拖到目标处松手'],
        ['cart', '冲锋花车', '朝敌人拖动后松手'],
        ['horse', '踏风战马', '朝敌人拖动后松手'],
        ['laser', '日光射线', '朝敌人拖动后松手'],
      ]) {
        if (kind !== 'blast') await tap(p, 'next-lesson');
        const before = await snapshot(p);
        assert.equal(before.lesson.kind, kind);
        assert.equal(before.controls.skillHint, '');
        await tap(p, 'skill:0');
        const tip = await snapshot(p);
        assert.equal(tip.controls.skillHint, `按住${name}，${action}`);
        assert.equal(tip.lesson.casts, 0);
      }
    }
    await go(p, 'back');
    assert.equal((await snapshot(p)).screen, 'catalog');
    await f.close();
    report.checks.push([width, height]);
  }
  assert.deepEqual(h.errors, []);
  report.passed = true;
} finally {
  await h.close();
  await writeFile(path.join(output, 'lesson-check.json'), JSON.stringify(report, null, 2));
}
