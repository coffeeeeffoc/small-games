import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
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
    assert.equal(first.controls.swipeHint,'滑动屏幕移动，松手停下');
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
    const spent = (await snapshot(p)).buttons.find(b=>b.id === 'skill:1');
    if(spent.disabled){
      const r=spent.clientRect;
      await touch('touchStart', 3, {x:r.x+r.w/2,y:r.y+r.h/2});
      await touch('touchMove', 3, {x:169,y:239});
      assert(!(await snapshot(p)).controls.swipeActive,'inactive skills never fall through to movement');
      await touch('touchEnd', 3);
    }
    await touch('touchStart',1,{x:52,y:185});
    await touch('touchMove',1,{x:87,y:210});
    await touch('touchStart',2,await point(p,'pause'));
    await touch('touchEnd',2);
    await p.waitForFunction(()=>window.__bulletGarden.snapshot().screen==='paused');
    const paused=await snapshot(p);
    assert.deepEqual(paused.controls.move,{x:0,y:0});
    assert(!paused.controls.swipeActive);
    await touch('touchEnd',1);
    await tap(p,'resume');
    assert.equal((await snapshot(p)).controls.swipeHint,'','resume is not a new round');
    report.checks.push({ left, events: await p.evaluate(() => window.pressLog.slice(-8)) });
    await f.close();
  }
  assert.deepEqual(h.errors, []);
  report.passed = true;
} finally {
  await h.close();
  await writeFile(path.join(output, 'gesture-check.json'), JSON.stringify(report, null, 2));
}
