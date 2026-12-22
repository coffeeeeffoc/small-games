import assert from 'node:assert/strict';
import { bearing, focus, HZ, rolls, wrap } from '../src/night/trail.mjs';

// Read the public HUD snapshot only. Movement, look, focus, shutter and
// navigation use real mouse / key input, including the travel between stations.
export function photographer(page) {
  const state = () => page.evaluate(() => window.__bund.snapshot());
  const button = (id) => page.locator('#' + id).click();
  const waitScreen = (screen) =>
    page.waitForFunction((s) => window.__bund.snapshot().screen === s, screen);
  const size = page.viewportSize();
  const gain = 0.0048 / Math.min(size.width / 760, size.height / 388);
  async function aim(yaw, pitch, steps = 3) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const { cam } = await state();
      const dx = (wrap(yaw - cam.yaw) * cam.zoom) / gain;
      const dy = ((cam.pitch - pitch) * cam.zoom) / gain;
      if (Math.abs(dx) < 1.15 && Math.abs(dy) < 1.15) return;
      const x = size.width * 0.52,
        y = size.height * 0.51;
      const range = Math.max(
        1,
        Math.abs(dx) / (0.36 * size.width),
        Math.abs(dy) / (0.37 * size.height),
      );
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx / range, y + dy / range, { steps });
      await page.mouse.up();
      if (range === 1) return;
    }
    throw Error('Unable to look towards ' + yaw);
  }
  async function walk(z) {
    const dir = Math.sign(z - (await state()).cam.z);
    if (!dir) return;
    await aim((dir * Math.PI) / 2, 0.068);
    await page.keyboard.down('w');
    try {
      await page.waitForFunction(
        ([dir, z]) => dir * (window.__bund.snapshot().cam.z - z) >= 0,
        [dir, z],
        { timeout: 35000 },
      );
    } finally {
      await page.keyboard.up('w');
    }
  }
  async function frame(steps = 3) {
    for (let i = 0; i < 9; i++) {
      const s = await state(),
        id = s.goal;
      assert.equal(s.screen, 'play');
      assert(id);
      const b = focus(s.cam, id, s.tick / HZ);
      if (b.far) {
        const z = {
          red: -10,
          sax: 22,
          mail: -110,
          umbrella: -147,
          bridge: -195,
          hotel: -202,
          peace: -110,
          bird: -7,
        }[id];
        assert.notEqual(z, undefined);
        await walk(z);
        continue;
      }
      if (b.blocked && !s.duel) {
        await walk(s.cam.z < -201 ? s.cam.z + 1.1 : s.cam.z - 1.1);
        continue;
      }
      const dest = bearing(s.cam, id, s.tick / HZ + (id === 'bird' ? 0.082 : 0.054));
      await aim(dest.yaw, dest.pitch, steps);
      await page.waitForTimeout(34);
      const after = await state();
      if (after.focus && after.goal === id) return after;
    }
    throw Error('Cannot frame ' + JSON.stringify(await state()));
  }
  async function take(steps = 3) {
    const before = await frame(steps);
    await page.keyboard.press('Space');
    await page.waitForFunction(
      (n) => {
        const s = window.__bund.snapshot();
        return s.count > n || s.screen !== 'play' || s.misses > 0;
      },
      before.count,
      { timeout: 5500 },
    );
    const after = await state();
    assert.equal(after.misses, 0, 'missed ' + before.goal);
    assert.equal(after.count, before.count + 1);
    return after;
  }
  async function story({ online = false, onShot = () => {}, steps = 3 } = {}) {
    if (online) await page.waitForFunction(() => window.__bund.snapshot().online);
    await button('start');
    await button('roll-1');
    for (const def of rolls) {
      await waitScreen('brief');
      await button('begin');
      await waitScreen('play');
      if (online)
        await page.waitForFunction(() => window.__bund.snapshot().rank === 'recording', null, {
          timeout: 7000,
        });
      for (const goal of def.goals) {
        assert.equal((await state()).goal, goal);
        await page.waitForTimeout(510);
        const s = await take(steps);
        await onShot(def, goal, s);
      }
      await waitScreen('result');
      if (online)
        await page.waitForFunction(() => window.__bund.snapshot().rank === 'finished', null, {
          timeout: 9000,
        });
      const s = await state();
      assert.equal(s.unlocked, Math.min(12, Number(def.id) + 1));
      console.log('BUND_ROLL', def.id, s.score, s.tick, s.rank, s.balance);
      if (def.id !== '12') await button('continue');
    }
    assert.equal((await state()).shots, 12);
  }
  return { state, button, waitScreen, aim, walk, frame, take, story };
}
