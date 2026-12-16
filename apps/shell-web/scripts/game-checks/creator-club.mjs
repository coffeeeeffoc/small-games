import { expect } from '@playwright/test';

// Exercise the published scene, including the offline fallback used by Pages
// smoke tests. Read the drawn hit list, never invoke a game action directly.
export async function exerciseClub(frame, id, mobile) {
  const canvas = frame.locator('#GameCanvas');
  const read = () => canvas.evaluate(() => globalThis.__clubSnapshot?.());
  await expect(frame.locator('meta[name="creator-club"]')).toHaveAttribute('content', id);
  await expect.poll(read, { timeout: 90000 }).toMatchObject({
    id,
    engine: 'Creator',
    ready: true,
    screen: 'home',
    dev: false,
    ads: false,
    saveFailed: false,
  });
  const screen = (name) =>
    expect.poll(async () => (await read()).screen, { timeout: 15000 }).toBe(name);
  const tap = async (name) => {
    const find = (s) => s.hits.find((hit) => hit.id === name);
    await expect
      .poll(async () => !!find(await read()), { timeout: 15000, message: id + ' ' + name })
      .toBe(true);
    const state = await read();
    const hit = find(state);
    const bounds = await canvas.boundingBox();
    const position = {
      x: ((hit.x + hit.w / 2 + state.left) * bounds.width) / state.screenW,
      y: ((hit.y + hit.h / 2 + state.top) * bounds.height) / state.screenH,
    };
    if (mobile) await canvas.tap({ position });
    else await canvas.click({ position });
  };
  await tap('关卡挑战');
  await screen('levels');
  if (id !== 'xiangqi-five') await tap('试炼');
  await tap('关卡1');
  await screen('play');
  if (id === 'cops-robbers-realtime') await tap('出发');
  await tap('暂停');
  await screen('pause');
  await tap('返回首页');
  await screen('home');
}
