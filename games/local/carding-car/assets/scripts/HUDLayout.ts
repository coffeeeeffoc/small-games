// Design-space rectangles, shared by drawing and touch hit testing.
export type HitRect = { x: number; y: number; width: number; height: number };
export const pauseLayout = {
  panel: { x: 0, y: 0, width: 400, height: 330 },
  resume: { x: 0, y: -12, width: 336, height: 68 },
  home: { x: -87, y: -100, width: 162, height: 64 },
  restart: { x: 87, y: -100, width: 162, height: 64 },
};
export const readyLayout = {
  x: -282,
  width: 284,
  start: { x: -282, y: -163, width: 284, height: 52 },
  home: { x: 390, y: -202, width: 120, height: 48 },
  mode: { x: -282, y: -103, width: 284, height: 44 },
};
export function menuShift() {
  const tap = (globalThis as any).SmallGamesTapViewport?.project(960, 540);
  return tap && tap.below(660, 22, 274, 48) > 22 ? tap.rightAt(934, 22, 48) - 934 : 0;
}
export const settingsLayout = {
  get open() {
    return { x: 430 + menuShift(), y: 224, width: 48, height: 48 };
  },
  pause: { x: -424, y: 144, width: 48, height: 48 },
  close: { x: 160, y: 156, width: 60, height: 60 },
  // The whole row is tappable; the smaller switch is only its visual affordance.
  sound: { x: 0, y: 86, width: 360, height: 60 },
  help: { x: 0, y: 26, width: 360, height: 60 },
};
export function contains(rect: HitRect, x: number, y: number) {
  return Math.abs(x - rect.x) <= rect.width / 2 && Math.abs(y - rect.y) <= rect.height / 2;
}
