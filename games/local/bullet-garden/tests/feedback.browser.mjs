import assert from 'node:assert/strict';
import path from 'node:path';
import { writeFile } from 'node:fs/promises';
import { harness, snapshot, tap, point, output } from './cocos-harness.mjs';
import { createProfile } from '../src/progression.mjs';
import { refresh } from '../src/journal.mjs';
import { ticketFor } from '../src/contest.mjs';

const h = await harness();
const checked = [];
const go = async (page, ...ids) => {
  for (const id of ids) await tap(page, id);
};

try {
  for (const [width, height] of [
    [390, 844],
    [320, 480],
    [640, 360],
  ]) {
    const profile = createProfile({ completed: ['ruins'] });
    refresh(profile.journal);
    profile.journal.day.kills = 6;
    profile.journal.week.plants = 8;
    const f = await h.open({ width, height, profile });
    const { page: p, touch } = f;
    const shot = (name) => p.screenshot({ path: path.join(output, name + '-' + width + '.png') });
    const button = async (id) => (await snapshot(p)).buttons.find((b) => b.id === id);
    assert.equal((await button('quests')).label, '任务');
    await go(p, 'quests');
    const sign = await button('claim:sign');
    assert(!sign.disabled && sign.label.endsWith('领取'));
    const kills = await button('claim:kills');
    assert(kills.disabled && kills.label.includes('未达成 6 / 10'));
    await shot('tasks');
    if (width === 640) {
      await p.setViewportSize({ width: 480, height: 320 });
      await p.waitForFunction(() => window.__bulletGarden.snapshot().viewport.width === 480);
      await shot('compact-tasks');
      const compact = await snapshot(p);
      for (const c of compact.buttons) assert(c.clientRect.h >= 44, c.id + ' too short');
      await go(p, 'wheel', 'back');
      await p.setViewportSize({ width, height });
      await p.waitForFunction(() => window.__bulletGarden.snapshot().viewport.width === 640);
    }
    const { x, y, w, h: heightOfCard } = kills.clientRect;
    await p.touchscreen.tap(x + w - 56, y + heightOfCard / 2);
    assert.equal((await snapshot(p)).profile.coins, 0);
    await tap(p, 'claim:sign');
    const done = await button('claim:sign');
    assert(done.disabled && done.label.includes('已领取'));
    assert(
      (await p.locator('[role=status]').allTextContents()).some((t) =>
        t.includes('签到成功，获得 30 金币'),
      ),
    );
    await shot('claimed');
    await p.touchscreen.tap(sign.clientRect.x + 32, sign.clientRect.y + 24);
    assert.equal((await snapshot(p)).profile.coins, 30);
    await go(p, 'back', 'quests');
    assert(!(await button('claim:garden')).disabled, 'open the next group with a reward');
    await go(p, 'claim:garden', 'task:all', 'claim:first');
    assert.equal((await snapshot(p)).profile.coins, 130);
    await p.reload();
    await p.waitForFunction(() => window.__bulletGarden?.snapshot().art.ready);
    await go(p, 'quests');
    assert((await button('claim:sign')).disabled);
    assert.equal((await snapshot(p)).profile.coins, 130);
    await go(p, 'back');
    if (width === 320) {
      await go(p, 'settings');
      for (const option of ['leftHanded', 'hints']) {
        for (let i = 0; i < 4 && !(await button('setting:' + option)); i++) await tap(p, 'more');
        await tap(p, 'setting:' + option);
      }
      await tap(p, 'back');
    }
    // A real letter challenge fixes the first two skills without mutating the running game.
    const ticket = ticketFor('meadow', 36, 1);
    await go(
      p,
      'contest',
      'mode:letter',
      'receive',
      ...[...ticket].map((n) => 'number:' + n),
      'accept',
    );
    const gale = await point(p, 'skill:0');
    const cart = await point(p, 'skill:1');
    const before = await snapshot(p);
    assert.deepEqual(
      before.state.skills.map((s) => s.kind),
      ['gale', 'cart'],
    );
    await tap(p, 'skill:0');
    const tip = await snapshot(p);
    assert.match(tip.controls.skillHint, /按住回旋大风.*拖.*松手/);
    assert.equal(tip.controls.swipeHint, '');
    assert.equal(tip.controls.swipeOrigin, null);
    assert.equal(tip.state.stats.skillCasts, 0);
    assert(tip.state.skills[0].energy >= before.state.skills[0].energy);
    assert(!tip.guide.includes('cast'));
    assert((await p.locator('[role=status]').allTextContents()).includes(tip.controls.skillHint));
    await shot('gale');
    await p.mouse.click(cart.x, cart.y);
    assert.match((await snapshot(p)).controls.skillHint, /按住冲锋花车.*拖动.*松手/);
    const field = tip.viewport.battle;
    const from = { x: width / 2, y: field.y + field.h - 31 };
    await touch('touchStart', 1, from);
    await touch('touchMove', 1, { x: width * 0.25, y: field.y + field.h * 0.66 });
    const moved = await snapshot(p);
    assert(moved.controls.move.x < 0 && moved.controls.move.y < 0);
    await shot('dial');
    await touch('touchStart', 2, gale);
    await touch('touchEnd', 2);
    assert.equal((await snapshot(p)).controls.skillHint, tip.controls.skillHint);
    await p.waitForFunction(
      (hint) =>
        document.querySelector('#bullet-garden-accessibility [role=status]')?.textContent === hint,
      tip.controls.skillHint,
    );
    await shot('move-gale');
    await touch('touchStart', 2, gale);
    await touch('touchMove', 2, { x: width * 0.55, y: field.y + field.h * 0.38 });
    const aiming = await snapshot(p);
    assert(aiming.controls.skillAiming);
    assert.deepEqual(aiming.controls.swipeOrigin, moved.controls.swipeOrigin);
    assert.equal(aiming.controls.skillHint, '');
    await shot('aim');
    await touch('touchEnd', 2);
    await touch('touchEnd', 1);
    const cast = await snapshot(p);
    assert.equal(cast.state.stats.skillCasts, 1);
    assert.equal(cast.controls.swipeOrigin, null);
    assert.equal(cast.controls.skillHint, '');
    await tap(p, 'skill:1');
    assert((await snapshot(p)).controls.skillHint);
    if (width === 390) {
      await p.waitForFunction(() => !window.__bulletGarden.snapshot().controls.skillHint, null, {
        timeout: 10000,
      });
      await tap(p, 'skill:1');
    }
    await go(p, 'pause', 'resume');
    assert.equal((await snapshot(p)).controls.skillHint, '');
    await f.close();
    checked.push([width, height]);
    console.log('Tasks, tap to explain, swipe and drag to cast passed', width, height);
  }
  assert.deepEqual(h.errors, []);
} finally {
  await h.close();
  await writeFile(
    path.join(output, 'feedback-check.json'),
    JSON.stringify({ checked, errors: h.errors }, null, 2),
  );
}
