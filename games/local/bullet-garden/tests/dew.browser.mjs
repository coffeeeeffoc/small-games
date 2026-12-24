import assert from 'node:assert/strict';
import path from 'node:path';
import { writeFile } from 'node:fs/promises';
import { harness, snapshot, tap, output } from './cocos-harness.mjs';
import { createProfile } from '../src/progression.mjs';
import { LEVEL_ORDER } from '../src/config.mjs';

const h = await harness(),
  report = { screens: [], errors: h.errors };
const sizes = process.env.QA_SINGLE
  ? [[390, 844]]
  : [
      [390, 844],
      [320, 480],
      [640, 360],
      [430, 932],
      [844, 390],
      [320, 568],
      [330, 717],
    ];
try {
  for (const [width, height] of sizes) {
    const session = await h.open({
      width,
      height,
      profile: createProfile({
        xp: 450,
        coins: 500,
        completed: LEVEL_ORDER.slice(0, 3),
        selectedLevelId: 'meadow',
      }),
    });
    const p = session.page;
    let last;
    async function shot(name) {
      const a = (last = await snapshot(p));
      const tag = name + '-' + width + 'x' + height;
      console.log(tag, a.screen, a.page);
      await p.screenshot({ path: path.join(output, tag + '.png') });
      const buttons = a.buttons;
      for (const [i, b] of buttons.entries()) {
        const c = b.clientRect;
        assert(c.w >= 43.99 && c.h >= 43.99, tag + ' ' + b.id + ' too small');
        assert(
          c.x >= -1 && c.y >= -1 && c.x + c.w <= width + 1 && c.y + c.h <= height + 1,
          tag + ' ' + b.id + ' out of bounds ' + JSON.stringify(c),
        );
        for (const d of buttons.slice(i + 1)) {
          assert.notEqual(b.id, d.id);
          const e = d.clientRect;
          const dx = Math.min(c.x + c.w, e.x + e.w) - Math.max(c.x, e.x),
            dy = Math.min(c.y + c.h, e.y + e.h) - Math.max(c.y, e.y);
          assert(dx <= 1 || dy <= 1, tag + ' ' + b.id + ' overlaps ' + d.id + ' ' + dx + 'x' + dy);
        }
      }
      report.screens.push(tag);
    }
    async function go(...ids) {
      for (const id of ids) await tap(p, id);
    }
    await shot('home');
    for (const id of [
      'levels',
      'camp',
      'help',
      'settings',
      'quests',
      'wheel',
      'profile',
      'shop',
      'bag',
      'contest',
    ]) {
      await go(id);
      await shot(id);
      if (id === 'levels') {
        await go('more');
        await shot('levels2');
        await go('more');
        await shot('levels3');
      } else if (id === 'camp') {
        await go('buy:attack');
        await shot('growth');
        await go('grow');
        assert.equal((await snapshot(p)).profile.coins, 465);
        for (const sub of ['plants', 'weapons', 'foes']) {
          await go(sub);
          await shot(sub);
          await go('back');
        }
      } else if (id === 'settings') {
        await go('setting:sound');
        assert(!(await snapshot(p)).settings.sound);
        await go('setting:sound');
      } else if (id === 'quests') {
        await go('claim:sign');
        assert.equal((await snapshot(p)).profile.coins, 495);
        await go('task:week');
        await shot('weekly');
        await go('task:all');
        await shot('achievements');
      } else if (id === 'wheel') {
        await go('spin');
        await p.waitForFunction(() =>
          window.__bulletGarden.snapshot().buttons.some((b) => b.id === 'spin' && !b.disabled),
        );
        await shot('won-prize');
        await go('spin');
        await shot('paid');
        await go('dismiss');
        await go('history');
        await shot('history');
        await go('back');
      } else if (id === 'profile') {
        await go('rename', 'name:0:1');
        await shot('rename');
        await go('save-name', 'records');
        await shot('records');
        await go('back');
      } else if (id === 'shop') {
        await go('item:moon');
        await shot('preview');
        const money = (await snapshot(p)).profile.coins;
        await go('purchase');
        await shot('checkout');
        await go('dismiss');
        assert.equal((await snapshot(p)).screen, 'preview');
        assert.equal((await snapshot(p)).profile.coins, money);
        await go(
          'purchase',
          'confirm-purchase',
          'group:trail',
          'item:ocean',
          'purchase',
          'confirm-purchase',
          'group:portrait',
          'item:bud',
          'purchase',
          'confirm-purchase',
        );
        assert.equal((await snapshot(p)).profile.coins, money - 120 - 60 - 40);
        assert.deepEqual((await snapshot(p)).profile.journal.equipped, {
          scene: 'moon',
          trail: 'ocean',
          portrait: 'bud',
        });
      } else if (id === 'contest') {
        for (const mode of ['ai', 'pass', 'daily', 'letter']) {
          await go('mode:' + mode);
          await shot(mode);
          if (mode === 'letter') {
            await go(
              'receive',
              'number:1',
              'number:2',
              'number:3',
              'number:4',
              'number:5',
              'number:6',
              'number:7',
              'number:8',
            );
            await shot('ticket');
            assert(last.buttons.find((b) => b.id === 'accept').disabled);
            await go('erase', 'back');
          }
          await go('back');
        }
      }
      await go('back');
      assert.equal((await snapshot(p)).screen, 'home');
    }
    const profile = last.profile;
    await p.reload();
    await p.waitForFunction(() => window.__bulletGarden?.snapshot().art.ready);
    assert.deepEqual((await snapshot(p)).profile, profile);
    await go('start');
    await p.waitForTimeout(1200);
    await shot('playing');
    await go('pause');
    await shot('paused');
    await go('settings', 'help', 'back', 'back', 'resume', 'pause', 'abandon');
    await go('contest', 'mode:ai', 'course:1', 'tier:2', 'launch');
    await p.waitForTimeout(1000);
    await shot('duel');
    await go('pause', 'abandon');
    assert.equal((await snapshot(p)).screen, 'home');
    await session.close();
  }
  assert.deepEqual(h.errors, []);
  report.passed = true;
} finally {
  await writeFile(path.join(output, 'dew-check.json'), JSON.stringify(report, null, 2));
  await h.close();
}
