import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createProfile } from '../src/progression.mjs';
import { harness, swipePoint, output, point, tap, snapshot } from './cocos-harness.mjs';

const h = await harness();
const report = { checks: [], errors: h.errors };
try {
  for (const left of [false, true]) {
    const f = await h.open({
      width: 360,
      height: 640,
      scale: 2,
      sdk: () => {
        window.pressLog = [];
        for (const type of ['pointerdown', 'pointerup', 'pointercancel'])
          window.addEventListener(
            type,
            (e) =>
              window.pressLog.push([
                type,
                e.pointerId,
                Math.round(e.clientX),
                Math.round(e.clientY),
              ]),
            true,
          );
      },
    });
    const { page: p, touch } = f;
    if (left) for (const id of ['settings', 'setting:leftHanded', 'back']) await tap(p, id);
    for (const id of ['contest', 'mode:ai', 'launch']) await tap(p, id);
    const j = swipePoint(await snapshot(p)),
      d = await point(p, 'dash');
    const first = await snapshot(p);
    assert.equal(first.controls.swipeHint, '滑动屏幕移动，松手停下');
    assert.equal(d.x < 180, left, 'only the actions switch sides');
    await touch('touchStart', 1, j);
    await touch('touchMove', 1, { x: j.x + 28, y: j.y });
    await touch('touchStart', 2, { x: 274, y: 207 });
    await touch('touchMove', 2, { x: 204, y: 133 });
    await touch('touchEnd', 2);
    assert((await snapshot(p)).controls.move.x > 0.95, 'second free finger cannot steal movement');
    await touch('touchStart', 2, d);
    await touch('touchEnd', 2);
    const afterDash = await snapshot(p);
    console.log(
      'Primary after dash',
      afterDash.controls.swipeActive,
      await p.evaluate(() => window.pressLog.slice(-3)),
    );
    assert(afterDash.state.player.dashCooldown > 0);
    assert(afterDash.controls.swipeActive, 'After the dash ends, movement continues');
    for (const k of [0, 1]) {
      const skill = await point(p, 'skill:' + k);
      await touch('touchStart', 2, skill);
      await touch('touchMove', 2, { x: 177, y: 230 });
      const aimed = await snapshot(p);
      assert(aimed.controls.skillAiming && aimed.controls.swipeActive);
      await touch('touchEnd', 2);
      await p.waitForTimeout(360);
      const cast = await snapshot(p);
      assert.equal(cast.state.stats.skillCasts, k + 1);
      assert(!cast.controls.skillAiming && cast.controls.swipeActive);
    }
    await touch('touchEnd', 1);
    assert(!(await snapshot(p)).controls.swipeActive);
    await touch('touchStart', 1, { x: 52, y: 185 });
    await touch('touchMove', 1, { x: 87, y: 210 });
    await touch('touchStart', 2, await point(p, 'pause'));
    await touch('touchEnd', 2);
    await p.waitForFunction(() => window.__bulletGarden.snapshot().screen === 'paused');
    const paused = await snapshot(p);
    assert.deepEqual(paused.controls.move, { x: 0, y: 0 });
    assert(!paused.controls.swipeActive);
    await touch('touchEnd', 1);
    await tap(p, 'resume');
    assert.equal((await snapshot(p)).controls.swipeHint, '', 'resume is not a new round');
    report.checks.push({ left, events: await p.evaluate(() => window.pressLog.slice(-8)) });
    await f.close();
  }
  // Start an adventure with both skills uncharged. A challenge can start with
  // several casts in reserve, so spending one there does not prove this case.
  const small = await h.open({ width: 320, height: 480, profile: createProfile({ xp: 450 }) });
  const { page: phone, touch } = small;
  await tap(phone, 'settings');
  for (const id of ['setting:leftHanded', 'setting:hints']) {
    for (
      let step = 0;
      step < 4 && !(await snapshot(phone)).buttons.some((b) => b.id === id);
      step++
    ) {
      await tap(phone, 'more');
    }
    await tap(phone, id);
  }
  await tap(phone, 'back');
  await tap(phone, 'start');
  const frame = await snapshot(phone);
  assert.equal(frame.controls.swipeHint, '', 'the hints setting suppresses the opening reminder');
  assert((await point(phone, 'dash')).x < 160, 'left-handed actions fit a narrow display');
  const skills = frame.buttons.filter((b) => b.id.startsWith('skill:'));
  assert.equal(skills.length, 2);
  for (const button of skills) {
    assert(button.disabled, 'adventure skill is charging');
    const r = button.clientRect;
    await phone.touchscreen.tap(r.x + r.w / 2, r.y + r.h / 2);
    await phone.waitForFunction(
      (name) => window.__bulletGarden.snapshot().controls.skillHint.startsWith(name + '充能中'),
      button.label,
    );
    assert.equal((await snapshot(phone)).state.stats.skillCasts, 0);
    await touch('touchStart', 3, { x: r.x + r.w / 2, y: r.y + r.h / 2 });
    await touch('touchMove', 3, { x: 169, y: 239 });
    const held = await snapshot(phone);
    assert(
      !held.controls.swipeActive && !held.controls.skillAiming,
      'charging skill does not start a walk or aim',
    );
    await touch('touchEnd', 3);
    assert.equal((await snapshot(phone)).controls.skillHint, '', 'dragging is not a tap');
  }
  await touch('touchStart', 4, { x: 296, y: 447 });
  await touch('touchMove', 4, { x: 259, y: 447 });
  assert(
    (await snapshot(phone)).controls.move.x < -0.95,
    'drag from the free side of the mirrored toolbar',
  );
  await touch('touchEnd', 4);
  report.checks.push({
    width: 320,
    height: 480,
    disabled: skills.map((b) => b.id),
    hints: false,
    left: true,
  });
  await small.close();
  assert.deepEqual(h.errors, []);
  report.passed = true;
} finally {
  await h.close();
  await writeFile(path.join(output, 'gesture-check.json'), JSON.stringify(report, null, 2));
}
