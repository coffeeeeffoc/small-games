// Wall-clock time is in ms. Geometry is in metres. Stable plot numbers are row-major.
import { designs, dirs, type Lot } from './Joinery';
export const columns = 12;
export const initialRows = 10;
export const maxRows = 14;
export const origin = columns * 4 + 5;
export const spacing = 4.8;
export const full = (1 << 12) - 1;
export const phases = ['等浇水', '萌芽', '幼树', '花苞', '开花', '青果', '成熟', '采完'];
// Stable save IDs. The first eight entries and their prices predate the expanded nursery.
// Name, seed cost, single fruit, sapling/first crop/mature days, repeat hours, rest minutes, wave seconds.
const cultivars: [string, number, number, number, number, number, number, number, number][] = [
  ['红苹果', 18, 6, 1, 2, 3, 24, 50, 4],
  ['蜜桃', 24, 7, 1, 2.5, 4, 24, 55, 5],
  ['甜橙', 32, 8, 1.5, 3, 5, 26, 70, 5],
  ['青梨', 40, 9, 2, 4, 7, 28, 80, 6],
  ['樱桃', 48, 10, 1.5, 3, 6, 26, 60, 3],
  ['紫李', 60, 11, 2, 3.5, 6, 26, 65, 7],
  ['月光晶果', 80, 13, 2.5, 4, 8, 30, 90, 6],
  ['星蜜果', 100, 15, 3, 5, 10, 32, 95, 7],
  ['柠檬', 30, 8, 1.5, 3, 4.5, 25, 50, 4],
  ['金桔', 21, 6, 1, 2, 3.5, 20, 40, 3],
  ['蜜柚', 62, 12, 2.5, 5, 8, 31, 80, 6],
  ['青柠', 29, 7, 1, 2.5, 4, 22, 45, 4],
  ['金杏', 38, 9, 1.5, 3, 5, 25, 48, 4],
  ['黄桃', 42, 9, 1.5, 3.5, 5.5, 26, 60, 4],
  ['甜柿', 56, 11, 2, 4, 7, 28, 66, 6],
  ['石榴', 58, 11, 2, 4.5, 7, 27, 68, 6],
  ['荔枝', 68, 12, 2, 4, 7.5, 30, 80, 4],
  ['龙眼', 53, 10, 2, 3.5, 6.5, 26, 56, 5],
  ['杨梅', 46, 10, 1.5, 3.5, 6, 25, 55, 3],
  ['枇杷', 39, 9, 1.5, 3, 5.5, 24, 60, 5],
  ['芒果', 66, 12, 2.5, 4.5, 7, 30, 70, 6],
  ['番石榴', 37, 8, 1, 2.5, 4.5, 23, 46, 4],
  ['杨桃', 47, 10, 1.5, 3, 6, 27, 60, 5],
  ['莲雾', 44, 9, 1.5, 3.5, 5, 25, 52, 4],
  ['牛油果', 74, 13, 2.5, 5, 8, 32, 92, 7],
  ['无花果', 51, 10, 2, 3.5, 6, 25, 58, 5],
  ['桑葚', 25, 7, 1, 2, 3, 21, 38, 3],
  ['红枣', 34, 8, 1, 2.5, 4, 24, 48, 4],
  ['红毛丹', 72, 13, 2.5, 4.5, 8, 33, 86, 6],
  ['山竹', 88, 14, 3, 5.5, 9, 35, 94, 7],
];
export const species = cultivars.map(([name]) => name);
export const seedPrices = cultivars.map(([, price]) => price);
export const fruitValues = cultivars.map(([, , value]) => value);
export const fruitArt = (kind: number) => (kind < 8 ? 'art' : 'fruit') + kind;
export const dayMs = 86400000;
export const grades = ['种子', '树苗', '成树'];
export const varieties = cultivars.map(([, , , sapling, bearing, days, hours, minutes, wave]) => ({
  sapling,
  bearing,
  days,
  grow: days * dayMs,
  period: hours * 3600000,
  rest: minutes * 60000,
  wave: wave * 1000,
}));
export const smallCrop = 0x49;
export type Tree = {
  kind: number;
  nursery?: 1 | 2;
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
export function plantPrice(n: number, grade: number) {
  return grade === 0
    ? seedPrices[n]
    : grade === 1
      ? seedPrices[n] * 3
      : fruitValues[n] * 12 * (4 + Math.floor((n < 8 ? n : fruitValues[n] - 5) / 3));
}
export const total = (a: number[]) => a.reduce((sum, n) => sum + n, 0);
export const plantCount = (s: { plots: Plot[] }) => s.plots.reduce((n, p) => n + Number(!!p), 0);
// Each unused bag reserves a plot. A batch must fit in land the player
// already owns. This also covers surprise seeds and pre-upgrade inventory.
type BuiltLand = { lot?: Lot };
export function occupiedPlots(s: BuiltLand & { plots: Plot[] }) {
  const blocked = new Set<number>();
  if (!s.lot) return blocked;
  const cover = (x: number, z: number) => {
    if (x % 4 || z % 4) return;
    const index = origin + x / 4 + (z / 4) * columns;
    if (index >= 0 && index < s.plots.length) blocked.add(index);
  };
  const mark = ({ x, z, k, r }: Lot['pieces'][number]) => {
    cover(x, z);
    if (designs[k].layer === 'edge') cover(x + dirs[r][0], z + dirs[r][1]);
  };
  s.lot.pieces.forEach(mark);
  s.lot.job?.pieces.forEach(mark);
  return blocked;
}
export const seedRoom = (
  s: BuiltLand & {
    plots: Plot[];
    seeds: number[];
    saplings?: number[];
    adults?: number[];
    wildSeeds?: number;
  },
) =>
  Math.max(
    0,
    s.plots.length -
      plantCount(s) -
      occupiedPlots(s).size -
      total(s.seeds) -
      total(s.saplings ?? []) -
      total(s.adults ?? []) -
      (s.wildSeeds ?? 0),
  );
export function rowName(i: number) {
  return String.fromCharCode(65 + Math.floor(i / columns)) + (1 + (i % columns));
}
export function position(i: number) {
  return {
    x: ((i % columns) - (origin % columns)) * spacing,
    z: (Math.floor(i / columns) - Math.floor(origin / columns)) * spacing,
  };
}
export function seedling(kind: number, now: number, plot: number, sapling = false): Tree {
  return {
    kind,
    nursery: sapling ? 2 : 1,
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
  const matureTree = seedling(kind, start, plot);
  delete matureTree.nursery;
  return {
    ...matureTree,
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
export function bearingAt(t: Tree) {
  if (!t.nursery || !t.start || t.cycle) return t.ripeAt;
  const v = varieties[t.kind],
    from = t.nursery === 2 ? v.sapling : 0;
  return t.start + Math.round(((t.ripeAt - t.start) * (v.bearing - from)) / (v.days - from));
}
export const earlyFruit = (t: Tree, now: number) =>
  !!t.nursery && !!t.ripeAt && now < t.ripeAt && now >= bearingAt(t);
export function progress(t: Tree, now: number) {
  if (t.nursery && !t.cycle) {
    const v = varieties[t.kind],
      from = t.nursery === 2 ? v.sapling : 0;
    if (!t.start) return from / v.days;
    return Math.min(
      1,
      (from + ((v.days - from) * (now - t.start)) / (t.ripeAt - t.start)) / v.days,
    );
  }
  if (!t.ripeAt) return 0;
  return Math.min(1, Math.max(0, (now - t.start) / (t.ripeAt - t.start)));
}
export function ripeMask(t: Tree, now: number) {
  if (earlyFruit(t, now)) return smallCrop;
  if (!t.ripeAt || now < t.ripeAt) return 0;
  const elapsed = now - t.ripeAt,
    wave = varieties[t.kind].wave;
  // Three staggered waves on different branches, 4 fruit at a time.
  return elapsed >= 2 * wave ? full : elapsed >= wave ? 0x6db : 0x249;
}
export const available = (t: Tree, now: number) => ripeMask(t, now) & ~t.picked;
export function phase(t: Tree, now: number) {
  if (!t.ripeAt) return t.nursery === 2 ? 2 : 0;
  if (t.picked === full) return 7;
  const p = progress(t, now);
  if (t.nursery && !t.cycle && p < 1) {
    const v = varieties[t.kind];
    if (earlyFruit(t, now)) return 6;
    const stage = (p * v.days - v.sapling) / (v.bearing - v.sapling);
    return stage < 0 ? 1 : stage < 0.42 ? 2 : stage < 0.59 ? 3 : stage < 0.8 ? 4 : 5;
  }
  if (!t.cycle && p < 0.36) return p < 0.13 ? 1 : 2;
  return p < 0.51 ? 3 : p < 0.73 ? 4 : p < 1 ? 5 : 6;
}
export function nextRipe(t: Tree, now: number) {
  const { period, wave } = varieties[t.kind];
  if (t.ripeAt > now && now < bearingAt(t)) return bearingAt(t);
  if (!t.ripeAt || t.ripeAt > now) return t.ripeAt;
  if (now < t.ripeAt + 2 * wave) return t.ripeAt + (now < t.ripeAt + wave ? wave : 2 * wave);
  return t.ripeAt + period;
}
export function duration(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s >= 86400) return Math.floor(s / 86400) + '天' + (Math.floor(s / 3600) % 24) + '时';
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
  delete t.nursery;
  t.cycle += skipped + 1;
  t.start = first + skipped * period;
  t.ripeAt = t.start + rest;
  t.picked = t.fedAt = 0;
  t.feed = -1;
  return true;
}
export function water(t: Tree, now: number) {
  if (t.ripeAt && t.picked !== full) return false;
  if (t.ripeAt) {
    t.cycle++;
    delete t.nursery;
  } else t.nursery ??= 1;
  t.picked = t.fedAt = 0;
  t.feed = -1;
  t.wateredAt = t.start = now;
  const v = varieties[t.kind];
  t.ripeAt =
    now +
    (t.cycle
      ? Math.max(1, Math.ceil((t.ripeAt + v.period - now) * 0.75))
      : v.grow - (t.nursery === 2 ? v.sapling * dayMs : 0));
  return true;
}
export const canFeed = (t: Tree, now: number) => !!t.ripeAt && t.ripeAt > now && t.feed < 0;
export function fertilize(t: Tree, now: number, inventory: number[], index: number) {
  if ((index !== 0 && index !== 1) || !inventory[index] || !canFeed(t, now)) return false;
  inventory[index]--;
  // Compress time remaining without making a flowering tree regress to a bud.
  const remaining = t.ripeAt - now;
  const saved = Math.min(
    Math.floor((remaining * (index === 0 ? 15 : 30)) / 100),
    (index === 0 ? 6 : 24) * 3600000,
  );
  if (!saved) {
    inventory[index]++;
    return false;
  }
  t.start = now - Math.ceil(((now - t.start) * (remaining - saved)) / remaining);
  t.ripeAt -= saved;
  t.fedAt = now;
  t.feed = index;
  return true;
}
export const uint = (n: number, max = 1e9) => Number.isSafeInteger(n) && n >= 0 && n <= max;
export function validTree(t: Tree, now: number) {
  return (
    !!t &&
    uint(t.kind, species.length - 1) &&
    (t.nursery === undefined || t.nursery === 1 || t.nursery === 2) &&
    uint(t.seed, 0xffffffff) &&
    uint(t.cycle) &&
    uint(t.plantedAt, now) &&
    uint(t.wateredAt, now) &&
    uint(t.start, now) &&
    uint(t.fedAt, now) &&
    [-1, 0, 1].includes(t.feed) &&
    (t.feed === -1) === (t.fedAt === 0) &&
    uint(t.ripeAt, now + varieties[t.kind].grow) &&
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
