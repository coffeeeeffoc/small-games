import assert from 'node:assert/strict';
import {
  HZ,
  start,
  route,
  distance,
  nodes,
  heading,
  wrap,
  missions,
  itinerary,
  chaseInfo,
  run,
} from '../src/night/trail.mjs';
import { still } from './city-player.mjs';

// Offline only. Control the interval between browser frames; all inputs go
// through the same surface and controller as a person using the app.
export function fixedClock(seed) {
  Math.random = () => seed / 4294967296;
  let ticket = 1,
    time,
    frames = new Map();
  window.requestAnimationFrame = (fn) => {
    frames.set(ticket, fn);
    return ticket++;
  };
  window.cancelAnimationFrame = (id) => frames.delete(id);
  window.walkStep = (ms) => {
    const queue = frames;
    frames = new Map();
    time = (time ?? performance.now()) + ms;
    for (const fn of queue.values()) fn(time);
  };
}
export function walker(page, { manual = false, touch = false, shot = async () => {} } = {}) {
  const state = () => page.evaluate(() => window.__bund.snapshot());
  const waitScreen = async (screen) => {
    if (manual) assert.equal((await state()).screen, screen);
    else await page.waitForFunction((s) => window.__bund?.snapshot().screen === s, screen);
  };
  const wait = async (ms) => {
    if (!manual) return page.waitForTimeout(ms);
    await page.evaluate((n) => {
      while (n > 1000) {
        window.walkStep(1000);
        n -= 1000;
      }
      window.walkStep(n);
    }, ms);
  };
  const button = async (id, delay = manual ? 32 : 62) => {
    if (manual) {
      const r = await page.evaluate((id) => {
        const b = document.getElementById(id);
        if (!b || b.disabled) return null;
        const { x, y, width, height } = b.getBoundingClientRect();
        return [x + width / 2, y + height / 2];
      }, id);
      assert(r, 'Not actionable: ' + id + ' on ' + (await state()).screen);
      if (touch) await page.touchscreen.tap(...r);
      else await page.mouse.click(...r);
    } else if (touch) await page.locator('#' + id).tap();
    else await page.locator('#' + id).click();
    await wait(delay);
  };
  async function aim(yaw, pitch = -0.08) {
    const size = page.viewportSize();
    const scale = Math.min(size.width / 760, size.height / 388);
    for (let n = 0; n < 12; n++) {
      const { cam } = await state();
      const gain = 0.0048 / scale / cam.zoom;
      const dx = wrap(yaw - cam.yaw) / gain,
        dy = (cam.pitch - pitch) / gain;
      if (Math.abs(dx) < 1.1 && Math.abs(dy) < 1.1) return;
      const mag = Math.max(
        1,
        Math.abs(dx) / (0.33 * size.width),
        Math.abs(dy) / (0.29 * size.height),
      );
      const x = size.width * 0.51,
        y = size.height * 0.455;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx / mag, y + dy / mag, { steps: manual ? 1 : 3 });
      await page.mouse.up();
      await wait(manual ? 10 : 22);
      if (mag <= 1) return;
    }
    throw Error('Unable to aim at ' + yaw);
  }
  async function move(p, tolerance = 0.55) {
    for (let n = 0; n < 40; n++) {
      const st = await state();
      if (!manual && st.screen === 'pause') {
        await button('resume');
        assert.equal((await state()).screen, 'play');
        console.log('BUND_WALK resumed at', st.location);
        continue;
      }
      assert.equal(st.screen, 'play', 'walking to ' + p.id);
      const d = distance(st.cam, p);
      if (d < tolerance) return;
      await aim(heading(st.cam, p));
      await page.keyboard.down('Shift');
      await page.keyboard.down('w');
      try {
        await wait(Math.min(4030, Math.max(10, ((d - (manual ? 0 : 0.22)) * 1000) / 6.2)));
      } finally {
        await page.keyboard.up('w');
        await page.keyboard.up('Shift');
      }
      await wait(manual ? 17 : 26);
    }
    throw Error('Path blocked ' + JSON.stringify(p) + ' at ' + JSON.stringify((await state()).cam));
  }
  async function walkTo(destination, onArrival = async () => {}) {
    const stairs = route((await state()).cam, destination);
    for (const p of stairs.slice(1)) {
      await move(p, manual ? 0.56 : 1.18);
      await onArrival(p);
    }
  }
  async function select(def) {
    const s = await state();
    if (s.screen === 'home') await button('start');
    else if (s.screen === 'result') await button('choose');
    await button('mode-' + def.mode);
    await button('mission-' + def.id);
    if (def.id === '1') await shot('brief');
    await button('begin');
    await waitScreen('play');
  }
  async function detective(def, seed) {
    const prediction = start(def, seed),
      line = itinerary(def.start, def.end);
    await move(line.point(2.65), 1);
    await button('action');
    await wait(340);
    await shot('object-' + def.id);
    await button('turn-token');
    await wait(346);
    await button('replay');
    await wait(2420);
    await shot('replay-' + def.id);
    const track = await page.locator('#timeline').boundingBox();
    await page.mouse.move(track.x + track.width * 0.46, track.y + 20);
    await page.mouse.down();
    await page.mouse.move(track.x + track.width * 0.84, track.y + 20, { steps: 4 });
    await page.mouse.up();
    await wait(130);
    await button(prediction.answer ? 'right-shadow' : 'left-shadow');
    assert.equal((await state()).stage, 2);
    await walkTo(def.end);
    await button('action');
    assert((await state()).paper);
    for (const [i, ch] of [...prediction.def.code].entries()) {
      const digit = Number(ch);
      for (let n = 0; n < Math.min(digit, 10 - digit); n++)
        await button('wheel-' + (i + (digit > 5 ? 3 : 0)));
    }
    await shot('lock-' + def.id);
    await button('unlock');
  }
  async function odd(def, seed) {
    const preview = start(def, seed),
      line = itinerary(def.start, def.end);
    for (const [i, p] of preview.items.entries()) {
      if (!p.turned) continue;
      await move(line.point(1.35 + i * 6.55), 1.21);
      await aim(heading((await state()).cam, p), -0.095);
      await wait(133);
      await shot('odd-' + def.id + '-' + i);
      await page.keyboard.press('Space');
      await wait(70);
      assert.equal((await state()).misses, 0, 'marked ' + p.kind + ' ' + i);
    }
  }
  async function tail(def, seed) {
    const tracking = start(def, seed),
      line = itinerary(def.start, def.end);
    await wait(630);
    await shot('lineup-' + def.id);
    const before = await state();
    while (tracking.tick < before.tick)
      run(tracking, still, Math.min(600, before.tick - tracking.tick));
    run(tracking, { op: 'pick', value: tracking.answer }, 0);
    await button('pick-' + tracking.answer);
    if (manual && Number(def.id) === 5) {
      const old = await state();
      await page.keyboard.down('w');
      await page.evaluate(() => window.walkStep(4200));
      const paused = await state();
      assert.equal(paused.screen, 'pause');
      assert.equal(paused.tick, old.tick);
      await page.keyboard.up('w');
      await button('resume');
      assert.deepEqual((await state()).cam, old.cam);
    }
    const step = async () => {
      const s = await state();
      assert.equal(s.state, 'playing', 'pursuit ' + def.id + ' at ' + s.tick);
      if (s.tick > tracking.tick) {
        // Track only the moving subject on an independent copy, using the
        // observed camera, time and warning lights. No game state writes.
        tracking.cam = { ...s.cam };
        tracking.lost = tracking.exposure = 0;
        run(tracking, { ...still, hide: s.hidden }, s.tick - tracking.tick);
      }
      return s;
    };
    let hid = false,
      running = false,
      shotHide = false,
      shotChase = false;
    try {
      for (let i = 0; i < 800; i++) {
        const st = await step();
        if (st.screen === 'pause' && !manual) {
          await page.keyboard.up('w');
          await page.keyboard.up('Shift');
          await page.keyboard.up('q');
          hid = running = false;
          await button('resume');
          continue;
        }
        const { p, range } = chaseInfo(tracking);
        if (st.stage === 2 && range < 2.55) {
          await button('action');
          return;
        }
        if (st.glance || st.warning) {
          if (running) {
            await page.keyboard.up('w');
            running = false;
          }
          if (!hid) {
            await page.keyboard.down('q');
            hid = true;
          }
          await wait(270);
          if (!shotHide && st.glance) {
            await shot('hide-' + def.id);
            shotHide = true;
          }
          continue;
        }
        if (hid) {
          await page.keyboard.up('q');
          hid = false;
        }
        const final = st.stage === 2;
        if (final) {
          await page.keyboard.down('Shift');
          if (!shotChase) {
            await shot('chase-' + def.id);
            shotChase = true;
          }
        }
        const goal = final ? p : line.point(Math.max(0, tracking.travel - 5.1));
        const active = final || range > (running ? 8.15 : 9.8);
        if (active && Math.abs(wrap(heading(st.cam, goal) - st.cam.yaw)) > 0.064)
          await aim(heading(st.cam, goal));
        if (running !== active) {
          if (active) await page.keyboard.down('w');
          else await page.keyboard.up('w');
          running = active;
        }
        await wait(final ? 136 : 313);
      }
      throw Error('Pursuit did not finish');
    } finally {
      await page.keyboard.up('Shift');
      await page.keyboard.up('w');
      await page.keyboard.up('q');
    }
  }
  async function solve(def, seed) {
    await { detect: detective, tail, odd }[def.mode](def, seed);
    await waitScreen('result');
    const after = await state();
    assert.equal(after.state, 'won');
    assert.equal(after.misses, 0);
    await wait(455);
    await shot('result-' + def.id);
  }
  async function memory(initial) {
    const previous = initial || (await state()).objects;
    if (manual) await wait(3100);
    else await page.waitForFunction(() => window.__bund.snapshot().buttons.includes('memory-0'));
    const st = await state(),
      changed = st.objects.flatMap((value, i) => (value !== previous[i] ? [i] : []));
    assert.equal(changed.length, 1, 'one item changes per round');
    await button('pick-' + changed[0]);
    if (!manual) await page.waitForFunction((i) => window.__bund.snapshot().round > i, st.round);
    return changed[0];
  }
  return { page, state, button, wait, waitScreen, aim, walkTo, move, select, solve, memory };
}
