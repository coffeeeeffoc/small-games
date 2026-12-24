import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { harness, output, point, tap, snapshot } from './cocos-harness.mjs';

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
    const j = await point(p, 'move'),
      d = await point(p, 'dash');
    await touch('touchStart', 1, j);
    await touch('touchMove', 1, { x: j.x + 28, y: j.y });
    await touch('touchStart', 2, d);
    await touch('touchEnd', 2);
    const afterDash = await snapshot(p);
    console.log(
      'Primary after dash',
      afterDash.controls.joystickActive,
      await p.evaluate(() => window.pressLog.slice(-3)),
    );
    assert(afterDash.state.player.dashCooldown > 0);
    assert(afterDash.controls.joystickActive, 'After the dash ends, movement continues');
    for (const k of [0, 1]) {
      const skill = await point(p, 'skill:' + k);
      await touch('touchStart', 2, skill);
      await touch('touchMove', 2, { x: 177, y: 230 });
      const aimed = await snapshot(p);
      assert(aimed.controls.skillAiming && aimed.controls.joystickActive);
      await touch('touchEnd', 2);
      await p.waitForTimeout(360);
      const cast = await snapshot(p);
      assert.equal(cast.state.stats.skillCasts, k + 1);
      assert(!cast.controls.skillAiming && cast.controls.joystickActive);
    }
    await touch('touchEnd', 1);
    assert(!(await snapshot(p)).controls.joystickActive);
    report.checks.push({ left, events: await p.evaluate(() => window.pressLog.slice(-8)) });
    await f.close();
  }
  assert.deepEqual(h.errors, []);
  report.passed = true;
} finally {
  await h.close();
  await writeFile(path.join(output, 'gesture-check.json'), JSON.stringify(report, null, 2));
}
