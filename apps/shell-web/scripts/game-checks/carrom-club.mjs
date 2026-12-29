import { expect } from '@playwright/test';

export function carromInput(frame, mobile = false) {
  const canvas = frame.locator('#GameCanvas'),
    page = canvas.page();
  const state = () => canvas.evaluate((el) => el.ownerDocument.defaultView.__carromView?.());
  async function point(x, y) {
    const s = await state(),
      box = await canvas.boundingBox();
    return {
      x: (((s.width - (s.layoutWidth || 390) * s.scale) / 2 + x * s.scale) / s.width) * box.width,
      y: (((s.height - s.h * s.scale) / 2 + y * s.scale) / s.height) * box.height,
    };
  }
  async function tap(name) {
    await expect.poll(async () => (await state())?.targets.some((t) => t.name === name)).toBe(true);
    const t = (await state()).targets.find((t) => t.name === name),
      position = await point(t.x + t.w / 2, t.y + t.h / 2);
    if (mobile) await canvas.tap({ position });
    else await canvas.click({ position });
    // A page crossfade temporarily removes its input targets.
    await expect.poll(async () => (await state())?.targets.length).toBeGreaterThan(0);
  }
  async function stroke(from, to, cancel = false) {
    const rect = await canvas.boundingBox();
    const at = async (p) => {
      const xy = await point(p.x, p.y);
      return { x: rect.x + xy.x, y: rect.y + xy.y };
    };
    const a = await at(from),
      b = await at(to);
    if (mobile) {
      const touch = await page.context().newCDPSession(page);
      try {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [b] });
        await touch.send('Input.dispatchTouchEvent', {
          type: cancel ? 'touchCancel' : 'touchEnd',
          touchPoints: [],
        });
      } finally {
        await touch.detach();
      }
    } else {
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(b.x, b.y);
      if (cancel) await page.mouse.move(a.x, a.y);
      await page.mouse.up();
    }
  }
  return { state, point, tap, stroke };
}
export async function assertCarromGameplay(frame, mobile) {
  const ui = carromInput(frame, mobile);
  await expect.poll(async () => (await ui.state())?.screen, { timeout: 90000 }).toBe('home');
  if ((await ui.state()).targets.some((t) => t.name === '继续棋局')) {
    await ui.tap('继续棋局');
  } else {
    const first = (await ui.state()).targets.some((t) => t.name === '试打首杆');
    await ui.tap(first ? '自选玩法' : '开始对局');
    await ui.tap('经典对战');
  }
  await ui.tap('设置与规则');
  await ui.tap('‹');
  const b = (await ui.state()).board,
    from = { x: b.x + b.size * 0.5, y: b.y + b.size * 0.79 },
    to = { x: from.x, y: from.y + b.size * 0.16 };
  const z = (await ui.state()).cancelZone;
  await ui.stroke(from, { x: z.x + z.w / 2, y: z.y + z.h / 2 });
  await expect.poll(async () => (await ui.state()).shots).toBe(0);
  await ui.stroke(from, to);
  await expect.poll(async () => (await ui.state()).shots).toBe(1);
}
