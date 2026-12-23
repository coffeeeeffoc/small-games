import { expect } from '@playwright/test';

// Observe geometry only. Both mouse and touch go through the real Creator input layer.
export function courtyardInput(frame, mobile = false) {
  const canvas = frame.locator('#GameCanvas');
  const state = () => canvas.evaluate(() => globalThis.__clubSnapshot?.());
  const check = (read) => expect.poll(async () => read(await state()), { timeout: 18000 });
  async function press({ x, y }, snapshot) {
    const bounds = await canvas.boundingBox();
    const position = {
      x: ((snapshot.left + x) * bounds.width) / snapshot.screenW,
      y: ((snapshot.top + y) * bounds.height) / snapshot.screenH,
    };
    if (mobile) await canvas.tap({ position });
    else await canvas.click({ position });
  }
  async function tap(id) {
    await check((s) => s.hits.some((h) => h.id === id)).toBe(true);
    const s = await state();
    const p = s.hits.find((h) => h.id === id);
    await press({ x: p.x + p.w * 0.5, y: p.y + p.h * 0.5 }, s);
  }
  async function point(index) {
    const s = await state();
    await press(s.game.nodes[index], s);
  }
  return { state, check, tap, point };
}

export async function assertCourtyardGameplay(frame, mobile) {
  const { state, check, tap, point } = courtyardInput(frame, mobile);
  await expect.poll(state, { timeout: 90000 }).toMatchObject({
    id: 'courtyard-chess',
    engine: 'Creator',
    ready: true,
    screen: 'home',
    saveFailed: false,
  });
  await tap('人机对战');
  await check((s) => s.screen).toBe('setup');
  await check((s) => s.hits.some((h) => ['跳过引导', 'wolf'].includes(h.id))).toBe(true);
  if ((await state()).hits.some((h) => h.id === '跳过引导')) await tap('跳过引导');
  await tap('wolf');
  await check((s) => s.screen).toBe('variant');
  await tap('玩法-wolf-chain');
  await check((s) => s.game.variant).toBe('wolf-chain');
  await tap('开始下棋');
  await check((s) => s.screen).toBe('play');
  await check((s) => s.game.input).toBe(true);
  await tap('规则示例');
  await check((s) => s.game.details).toBe(true);
  await tap('回到棋局');
  await check((s) => s.game.input).toBe(true);
  const { from, to } = (await state()).game.legal[0];
  await point(from);
  await check((s) => s.game.selected).toBe(from);
  await point(to);
  await check((s) => s.game.ply).toBeGreaterThanOrEqual(2);
  await tap('暂停');
  await check((s) => s.screen).toBe('pause');
}
