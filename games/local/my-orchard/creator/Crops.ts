// Wall-clock time is in ms. Geometry is in metres. Stable plot numbers are row-major.
export const columns = 12;
export const initialRows = 10;
export const maxRows = 14;
export const origin = columns * 4 + 5;
export const spacing = 4.8;
export const full = (1 << 12) - 1;
export const phases = ['等浇水', '萌芽', '幼树', '花苞', '开花', '青果', '成熟', '采完'];
export const species = ['红苹果', '蜜桃', '甜橙', '青梨', '樱桃', '紫李', '月光晶果', '星蜜果'];
// First growth, repeat period, natural rest before next crop, wave interval.
// Mature trees bear on their own. Watering after harvest starts another short cycle.
export const varieties = [
  [65, 24, 50, 4],
  [80, 17, 65, 5],
  [100, 23, 70, 5],
  [115, 22, 80, 6],
  [90, 14, 45, 3],
  [125, 19, 55, 7],
  [150, 16, 35, 6],
  [165, 12, 30, 7],
].map(([seconds, hours, minutes, wave]) => ({
  grow: seconds * 1000,
  period: hours * 3600000,
  rest: minutes * 60000,
  wave: wave * 1000,
}));
export type Tree = {
  kind: number;
  seed: number;
  plantedAt: number;
  wateredAt: number;
  fedAt: number;
  feed: number;
  cycle: number;
  start: number;
  ripeAt: number;
  picked: number;
};
export type Plot = Tree | null;
export const seedPrices = [22, 40, 58, 75, 88, 110, 140, 180];
export const total = (a: number[]) => a.reduce((sum, n) => sum + n, 0);
export const plantCount = (s: { plots: Plot[] }) => s.plots.reduce((n, p) => n + Number(!!p), 0);
// Each unused bag reserves a plot. A batch must fit in land the player
// already owns. This also covers surprise seeds and pre-upgrade inventory.
export const seedRoom = (s: { plots: Plot[]; seeds: number[] }) =>
  Math.max(0, s.plots.length - plantCount(s) - total(s.seeds));
export function rowName(i: number) {
  return String.fromCharCode(65 + Math.floor(i / columns)) + (1 + (i % columns));
}
export function position(i: number) {
  return {
    x: ((i % columns) - (origin % columns)) * spacing,
    z: (Math.floor(i / columns) - Math.floor(origin / columns)) * spacing,
  };
}
export function seedling(kind: number, now: number, plot: number): Tree {
  return {
    kind,
    seed: (Math.imul(plot + 13, 7919) + kind * 37) >>> 0,
    plantedAt: now,
    wateredAt: 0,
    fedAt: 0,
    feed: -1,
    cycle: 0,
    start: 0,
    ripeAt: 0,
    picked: 0,
  };
}
export function mature(kind: number, now: number, plot: number, remaining = full): Tree {
  const start = now - 60000 - varieties[kind].grow;
  return {
    ...seedling(kind, start, plot),
    wateredAt: start,
    start,
    ripeAt: now - 60000,
    picked: full ^ remaining,
  };
}
export function count(mask: number) {
  let n = 0;
  for (let bits = mask & full; bits; bits &= bits - 1) n++;
  return n;
}
export function progress(t: Tree, now: number) {
  if (!t.ripeAt) return 0;
  return Math.min(1, Math.max(0, (now - t.start) / (t.ripeAt - t.start)));
}
export function ripeMask(t: Tree, now: number) {
  if (!t.ripeAt || now < t.ripeAt) return 0;
  const elapsed = now - t.ripeAt,
    wave = varieties[t.kind].wave;
  // Three staggered waves on different branches, 4 fruit at a time.
  return elapsed >= 2 * wave ? full : elapsed >= wave ? 0x6db : 0x249;
}
export const available = (t: Tree, now: number) => ripeMask(t, now) & ~t.picked;
export function phase(t: Tree, now: number) {
  if (!t.ripeAt) return 0;
  if (t.picked === full) return 7;
  const p = progress(t, now);
  if (!t.cycle && p < 0.36) return p < 0.13 ? 1 : 2;
  return p < 0.51 ? 3 : p < 0.73 ? 4 : p < 1 ? 5 : 6;
}
export function nextRipe(t: Tree, now: number) {
  const { period, wave } = varieties[t.kind];
  if (!t.ripeAt || t.ripeAt > now) return t.ripeAt;
  if (now < t.ripeAt + 2 * wave) return t.ripeAt + (now < t.ripeAt + wave ? wave : 2 * wave);
  return t.ripeAt + period;
}
export function duration(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s >= 3600) return Math.floor(s / 3600) + '时' + (Math.floor(s / 60) % 60) + '分';
  return s >= 60 ? Math.floor(s / 60) + '分' + (s % 60) + '秒' : s + '秒';
}
// Advance directly to the present cycle. Never simulate missed frames or give
// offline pick rewards. An unwatered seed never starts the calendar.
export function advanceTree(t: Tree, now: number) {
  if (!t.ripeAt) return false;
  const { period, rest } = varieties[t.kind];
  const first = t.ripeAt + period - rest;
  if (now < first) return false;
  const skipped = Math.floor((now - first) / period);
  t.cycle += skipped + 1;
  t.start = first + skipped * period;
  t.ripeAt = t.start + rest;
  t.picked = t.fedAt = 0;
  t.feed = -1;
  return true;
}
export function water(t: Tree, now: number) {
  if (t.ripeAt && t.picked !== full) return false;
  if (t.ripeAt) t.cycle++;
  t.picked = t.fedAt = 0;
  t.feed = -1;
  t.wateredAt = t.start = now;
  t.ripeAt = now + varieties[t.kind].grow / (t.cycle ? 2 : 1);
  return true;
}
export const canFeed = (t: Tree, now: number) => t.ripeAt > now && t.feed < 0;
export function fertilize(t: Tree, now: number, inventory: number[], index: number) {
  if ((index !== 0 && index !== 1) || !inventory[index] || !canFeed(t, now)) return false;
  inventory[index]--;
  // Compress time remaining without making a flowering tree regress to a bud.
  const scale = index === 0 ? 0.5 : 0.2;
  t.start = now - Math.floor((now - t.start) * scale);
  t.ripeAt = now + Math.ceil((t.ripeAt - now) * scale);
  t.fedAt = now;
  t.feed = index;
  return true;
}
export const uint = (n: number, max = 1e9) => Number.isSafeInteger(n) && n >= 0 && n <= max;
export function validTree(t: Tree, now: number) {
  return (
    !!t &&
    uint(t.kind, 7) &&
    uint(t.seed, 0xffffffff) &&
    uint(t.cycle) &&
    uint(t.plantedAt, now) &&
    uint(t.wateredAt, now) &&
    uint(t.start, now) &&
    uint(t.fedAt, now) &&
    [-1, 0, 1].includes(t.feed) &&
    (t.feed === -1) === (t.fedAt === 0) &&
    uint(t.ripeAt, now + varieties[t.kind].period) &&
    uint(t.picked, full) &&
    (t.ripeAt === 0
      ? !(t.start || t.cycle || t.picked || t.fedAt || t.wateredAt)
      : t.ripeAt > t.start &&
        t.start >= t.wateredAt &&
        t.wateredAt >= t.plantedAt &&
        (!t.fedAt || (t.fedAt >= t.start && t.fedAt < t.ripeAt)) &&
        (t.picked & ~ripeMask(t, now)) === 0)
  );
}
