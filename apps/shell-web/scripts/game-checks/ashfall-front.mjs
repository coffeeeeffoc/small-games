import { expect } from '@playwright/test';

export const snapshot = (frame) =>
  frame.locator('body').evaluate(() => globalThis.Ashfall?.snapshot());

// Standalone snapshots already account for Creator's own rotation. In an embedded
// portrait window the shell rotates the landscape iframe, including the hit boxes.
function hitBox(state, b, bounds) {
  if (bounds.width < bounds.height && state.width > state.height)
    return {
      x: bounds.x + bounds.width - b.y - b.h,
      y: bounds.y + b.x,
      w: b.h,
      h: b.w,
      rotated: true,
    };
  return { x: bounds.x + b.x, y: bounds.y + b.y, w: b.w, h: b.h, rotated: state.rotated };
}

async function checkCatalogBounds(frame, state) {
  const body = frame.locator('body');
  const exit = body.page().getByRole('button', { name: '返回目录', exact: true });
  await expect(exit).toBeVisible();
  const nav = await exit.boundingBox();
  const bounds = await body.boundingBox();
  for (const control of state.controls) {
    const { x, y, w, h } = hitBox(state, control, bounds);
    expect(
      x + w <= nav.x || x >= nav.x + nav.width || y + h <= nav.y || y >= nav.y + nav.height,
      'Shell exit covers ' + control.id,
    ).toBe(true);
  }
}

export async function ashfallInput(frame, mobile = false) {
  const page = frame.locator('canvas').page();
  const cdp = mobile ? await page.context().newCDPSession(page) : null;
  let active = false;
  async function point(id) {
    const s = await snapshot(frame),
      movement = id === 'left' || id === 'right',
      b = s.controls.find((c) => c.id === (movement ? 'move' : id) && !c.disabled);
    expect(b, `available Creator control ${id}`).toBeTruthy();
    const bounds = await frame.locator('body').boundingBox();
    const box = hitBox(s, b, bounds);
    const offset = movement ? (id === 'right' ? 1 : -1) * (box.rotated ? box.h : box.w) * 0.32 : 0;
    return {
      x: box.x + box.w / 2 + (box.rotated ? 0 : offset),
      y: box.y + box.h / 2 + (box.rotated ? offset : 0),
    };
  }
  async function press(ids) {
    active = true;
    const points = await Promise.all(ids.map(point));
    if (cdp)
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: points.map((p, i) => ({ ...p, id: i + 1 })),
      });
    else {
      await page.mouse.move(points[0].x, points[0].y);
      await page.mouse.down();
    }
  }
  async function release(cancel = false) {
    if (!active) return;
    active = false;
    if (cdp)
      await cdp.send('Input.dispatchTouchEvent', {
        type: cancel ? 'touchCancel' : 'touchEnd',
        touchPoints: [],
      });
    else await page.mouse.up();
  }
  return {
    page,
    point,
    press,
    release,
    async tap(id) {
      if (!cdp) {
        await press([id]);
        await release();
        return;
      }
      const p = await point(id);
      active = true;
      // Match Playwright's native tap: enqueue release without waiting for the
      // press acknowledgement, which can otherwise turn a tap into held fire.
      await Promise.all([
        cdp.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ ...p, id: 1 }],
        }),
        cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }),
      ]);
      active = false;
    },
    async dispose() {
      await release(true);
      await cdp?.detach();
    },
  };
}

export async function assertAshfallGameplay(frame, mobile = false) {
  await expect.poll(async () => (await snapshot(frame))?.ready, { timeout: 60000 }).toBe(true);
  expect((await snapshot(frame)).creator).toBe('3.8.8');
  await expect(frame.locator('#GameCanvas')).toBeVisible();
  const input = await ashfallInput(frame, mobile);
  try {
    if ((await snapshot(frame)).screen === 'home') {
      if (frame.owner) {
        await checkCatalogBounds(frame, await snapshot(frame));
        for (const id of ['online', 'station']) {
          await input.tap(id);
          const panel = async () => (await snapshot(frame)).operations?.page;
          await expect.poll(panel).toBe(id);
          await checkCatalogBounds(frame, await snapshot(frame));
          await input.tap('back');
          await expect.poll(panel).toBeFalsy();
        }
      }
      await input.tap('start');
    }
    await expect.poll(async () => (await snapshot(frame)).screen).toBe('playing');
    const before = (await snapshot(frame)).run.player.x;
    await input.press(['right']);
    await expect
      .poll(async () => (await snapshot(frame)).run.player.x)
      .toBeGreaterThan(before + 20);
    await input.release();
    await input.tap('pause');
    await expect.poll(async () => (await snapshot(frame)).screen).toBe('paused');
    const time = (await snapshot(frame)).run.time;
    await input.page.waitForTimeout(180);
    expect((await snapshot(frame)).run.time).toBe(time);
    await input.tap('resume');
    await expect.poll(async () => (await snapshot(frame)).screen).toBe('playing');
    await input.tap('pause');
    await input.tap('leave');
    await expect.poll(async () => (await snapshot(frame)).screen).toBe('confirm');
    await input.tap('confirm');
    await expect.poll(async () => (await snapshot(frame)).screen).toBe('home');
  } finally {
    await input.dispose();
  }
}
