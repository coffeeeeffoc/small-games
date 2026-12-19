import { blankClimate, validClimate, timeOfDay, hour, relocate } from './Climate';
import { rewards, validRewards, monday } from './Rewards';
import { blankCollection, validCollection } from './Collection';
import {
  Plot,
  advanceTree,
  available,
  columns,
  full,
  initialRows,
  maxRows,
  mature,
  origin,
  phase,
  seedling,
  seedPrices,
  plantPrice,
  fruitValues,
  seedRoom,
  total,
  plantCount,
  species,
  uint,
  validTree,
} from './Crops';

export const breeds = [
  '橘猫',
  '暹罗猫',
  '英国短毛猫',
  '孟加拉猫',
  '柯基',
  '金毛寻回犬',
  '边境牧羊犬',
  '哈士奇',
];
export const petNames = ['橘子', '摩卡', '团子', '豆沙', '布丁', '麦穗', '小满', '北风'];
export const models = [
  'orange-tabby',
  'siamese',
  'british-shorthair',
  'bengal',
  'corgi',
  'golden-retriever',
  'border-collie',
  'siberian-husky',
];
export const outfits = ['小园丁', '草莓兔', '橘猫帽', '星夜魔法师'];
export const fertilizers = ['有机肥', '花果肥'];
export const names = [...species, ...breeds, ...outfits, ...fertilizers];
export const prices = [
  ...seedPrices,
  95,
  125,
  150,
  175,
  115,
  155,
  175,
  200,
  0,
  60,
  100,
  160,
  12,
  32,
];
export const values = fruitValues;
export const tabs = ['果树', '加速', '小猫', '小狗', '装扮'];
export const catalog = [
  [0, 1, 2, 3, 4, 5, 6, 7],
  [20, 21],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  [16, 17, 18, 19],
];
export const icon = (i: number) =>
  i < 8
    ? 'art' + i
    : i < 16
      ? 'breed' + (i - 8)
      : i < 20
        ? 'artfarmer' + (i - 16)
        : 'feed' + (i - 20);
export { total, plantCount, seedRoom };
export const canExpand = (s: Save) => s.plots.length < columns * maxRows;
export function returnSeed(s: Save, kind: number) {
  if (!uint(kind, 7) || !s.seeds[kind] || !unlocked(s, kind)) return false;
  s.seeds[kind]--;
  s.coins += prices[kind];
  return true;
}
export const expansionPrice = 180;
export function dayOf(d = new Date()) {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
export function fresh(now = Date.now()) {
  const plots: Plot[] = Array(columns * initialRows).fill(null);
  plots[origin] = mature(0, now, origin);
  return {
    version: 2,
    welcome: false,
    climate: blankClimate(),
    saplings: species.map(() => 0),
    adults: species.map(() => 0),
    collection: blankCollection(),
    rewards: rewards(now),
    day: dayOf(new Date(now)),
    now,
    plots,
    tree: origin,
    seeds: species.map(() => 0),
    discovered: 0,
    feed: [0, 0],
    basket: species.map(() => 0),
    coins: 0,
    pets: 0,
    cat: -1,
    dog: -1,
    clothes: 1,
    outfit: 0,
    picked: 0,
    today: 0,
    sales: 0,
    claimed: 0,
    light: 0,
    sound: true,
    music: true,
    reduced: false,
    sensitivity: 3,
    buzz: false,
    guided: false,
  };
}
export type Save = ReturnType<typeof fresh>;
export const currentTree = (s: Save) => s.plots[s.tree]!;
export const copySave = (s: Save): Save => ({
  ...s,
  plots: s.plots.map((t) => t && { ...t }),
  collection: { owned: [...s.collection.owned], layout: [...s.collection.layout] },
  rewards: { ...s.rewards, history: [...s.rewards.history] },
  seeds: [...s.seeds],
  saplings: [...s.saplings],
  adults: [...s.adults],
  climate: { ...s.climate, tickets: [...s.climate.tickets] },
  feed: [...s.feed],
  basket: [...s.basket],
});
const counts = (list: number[], length = 8) =>
  Array.isArray(list) && list.length === length && list.every((n) => uint(n));
function common(s: Save) {
  return (
    !!s &&
    uint(s.day, 99991231) &&
    s.day >= 20000101 &&
    counts(s.basket) &&
    uint(s.clothes, 15) &&
    !!(s.clothes & 1) &&
    uint(s.outfit, 3) &&
    !!(s.clothes & (1 << s.outfit)) &&
    uint(s.light, 2) &&
    uint(s.claimed, 31) &&
    [s.coins, s.picked, s.today, s.sales].every((n) => uint(n)) &&
    [s.sound, s.music, s.reduced, s.buzz, s.guided].every((b) => typeof b === 'boolean')
  );
}
export function valid(s: Save) {
  const active = (i: number, offset: number) =>
    i === -1 || (uint(i - offset, 3) && !!(s.pets & (1 << i)));
  return (
    common(s) &&
    s.version === 2 &&
    validCollection(s.collection) &&
    validRewards(s.rewards, s.now) &&
    uint(s.now, 253402300799999) &&
    s.now >= 946684800000 &&
    Array.isArray(s.plots) &&
    s.plots.length >= columns * initialRows &&
    s.plots.length <= columns * maxRows &&
    s.plots.length % columns === 0 &&
    s.plots.every((t) => t === null || validTree(t, s.now)) &&
    uint(s.tree, s.plots.length - 1) &&
    !!s.plots[s.tree] &&
    counts(s.seeds) &&
    counts(s.saplings) &&
    counts(s.adults) &&
    typeof s.welcome === 'boolean' &&
    validClimate(s.climate) &&
    counts(s.feed, 2) &&
    uint(s.discovered, 3) &&
    uint(s.sensitivity, 5) &&
    s.sensitivity >= 1 &&
    uint(s.pets, 255) &&
    active(s.cat, 0) &&
    active(s.dog, 4)
  );
}
export const legacyPlots = [
  origin,
  origin - 1,
  origin + 1,
  origin - columns,
  origin + columns,
  origin - columns + 1,
  origin - columns - 1,
  origin + columns - 1,
];
// Preserve the old 12 fruit locations as bit identities. Old saves crossed
// midnight under the old rule before the orchard acquired a local timeline.
export function restore(raw: unknown, now = Date.now()): Save {
  const s = raw as Save & { fruit: number[] };
  if (s?.version === 2) {
    const upgraded = {
      sensitivity: 3,
      welcome: false,
      climate: blankClimate(),
      saplings: species.map(() => 0),
      adults: species.map(() => 0),
      collection: blankCollection(),
      rewards: rewards(s.now),
      ...(raw as object),
    } as Save;
    if (!s.climate && valid(upgraded)) {
      // A former weather purchase becomes one ticket. An active preset
      // keeps its first 24 hours from migration, not from the last play.
      const c = upgraded.collection;
      upgraded.collection = {
        layout: [...c.layout],
        owned: c.owned.filter((id) => id < 125 || id > 138 || id === c.layout[18]),
      };
      for (const id of c.owned)
        if (id >= 125 && id <= 138 && id !== c.layout[18]) upgraded.climate.tickets[id - 125] = 1;
      if (c.layout[18]) upgraded.climate.until = now + 24 * hour;
    }
    if (valid(upgraded)) return upgraded;
    throw Error('Unrecognized orchard');
  }
  if (
    !common(s) ||
    s.version !== 1 ||
    !uint(s.tree, 7) ||
    !uint(s.pets, 3) ||
    !Array.isArray(s.fruit) ||
    s.fruit.length !== 8 ||
    s.fruit[0] < 0 ||
    s.fruit[s.tree] < 0 ||
    !s.fruit.every((n) => n === -1 || uint(n, full))
  )
    throw Error('Unrecognized orchard');
  const next = fresh(now);
  for (const key of [
    'day',
    'basket',
    'clothes',
    'outfit',
    'coins',
    'picked',
    'today',
    'sales',
    'claimed',
    'light',
    'sound',
    'music',
    'reduced',
    'buzz',
    'guided',
  ] as const)
    Object.assign(next, { [key]: s[key] });
  next.tree = legacyPlots[s.tree];
  next.cat = s.pets & 1 ? 0 : -1;
  next.dog = s.pets & 2 ? 4 : -1;
  next.pets = (s.pets & 1) | ((s.pets & 2) << 3);
  s.fruit.forEach((mask, i) => {
    if (mask < 0) return;
    const plot = legacyPlots[i];
    next.plots[plot] = mature(i, now, plot, s.day < dayOf(new Date(now)) ? full : mask);
    if (i >= 6) next.discovered |= 1 << (i - 6);
  });
  renew(next, now);
  return next;
}
export function renew(s: Save, now = Date.now()) {
  if (now < s.now) return false;
  const day = dayOf(new Date(now));
  let changed = false;
  if (monday(now) > s.rewards.week) {
    s.rewards = { ...rewards(now), history: s.rewards.history, drawn: s.rewards.drawn };
    changed = true;
  }
  if (day > s.day) {
    s.climate.spent = 0;
    s.rewards.drawn = false;
    s.day = day;
    s.today = s.sales = 0;
    s.claimed &= 8;
    changed = true;
  }
  if (s.climate.until && now >= s.climate.until) {
    const current = s.collection.layout[18];
    s.collection.owned = s.collection.owned.filter((id) => id !== current);
    s.collection.layout[18] = 0;
    s.climate.until = 0;
    changed = true;
  }
  for (const t of s.plots) {
    if (!t) continue;
    if (
      advanceTree(t, now) ||
      phase(t, now) !== phase(t, s.now) ||
      available(t, now) !== available(t, s.now)
    )
      changed = true;
  }
  s.now = now;
  return changed;
}
export const unlocked = (s: Save, n: number) => n < 6 || !!(s.discovered & (1 << (n - 6)));
export const owned = (s: Save, n: number) =>
  n >= 8 && n < 16
    ? !!(s.pets & (1 << (n - 8)))
    : n >= 16 && n < 20 && !!(s.clothes & (1 << (n - 16)));
export const amount = (s: Save) => total(s.basket.map((n, i) => n * values[i]));
const snapshots = new WeakSet<Save>();
export function asVisitor(s: Save) {
  snapshots.add(s);
  return s;
}
export function pick(s: Save, i: number, random = Math.random) {
  if (snapshots.has(s)) return false;
  const t = currentTree(s);
  if (!uint(i, 11) || !(available(t, s.now) & (1 << i))) return false;
  t.picked |= 1 << i;
  s.basket[t.kind]++;
  s.today++;
  s.picked++;
  s.rewards.picked++;
  for (const k of [6, 7])
    if (!unlocked(s, k) && (s.picked >= (k === 6 ? 36 : 72) || (k === 6 && random() < 0.012))) {
      s.discovered |= 1 << (k - 6);
      s.seeds[k]++;
    }
  return true;
}
export function sell(s: Save) {
  const earned = amount(s);
  if (earned) {
    s.basket.fill(0);
    s.coins += earned;
    s.sales++;
    s.rewards.sold++;
  }
  return earned;
}
export function equip(s: Save, n: number) {
  if (!owned(s, n)) return false;
  if (n < 12) s.cat = n - 8;
  else if (n < 16) s.dog = n - 8;
  else s.outfit = n - 16;
  return true;
}
export function stock(s: Save, grade: number) {
  return grade === 1 ? s.saplings : grade === 2 ? s.adults : s.seeds;
}
export function openOrchard(s: Save, region: number, selection: number[]) {
  if (
    !s.welcome ||
    selection.length !== 4 ||
    !selection.every((n) => uint(n, 5)) ||
    !relocate(s, region)
  )
    return false;
  s.plots[origin] = mature(selection[0], s.now, origin);
  s.saplings[selection[1]]++;
  s.seeds[selection[2]]++;
  s.seeds[selection[3]]++;
  s.welcome = false;
  return true;
}
export function purchase(s: Save, n: number, grade = 0) {
  if (n < 8 && grade !== 0) {
    if (
      !uint(grade, 2) ||
      !uint(n, 7) ||
      !unlocked(s, n) ||
      !seedRoom(s) ||
      s.coins < plantPrice(n, grade)
    )
      return false;
    stock(s, grade)[n]++;
    s.coins -= plantPrice(n, grade);
    return true;
  }
  if (!uint(n, names.length - 1) || owned(s, n) || s.coins < prices[n]) return false;
  if (n < 8) {
    if (!unlocked(s, n) || !seedRoom(s)) return false;
    s.seeds[n]++;
  } else if (n >= 20) s.feed[n - 20]++;
  else if (n < 16) {
    s.pets |= 1 << (n - 8);
    equip(s, n);
  } else s.clothes |= 1 << (n - 16);
  s.coins -= prices[n];
  return true;
}
export function plant(s: Save, kind: number, plot: number, grade = 0) {
  if (
    !uint(grade, 2) ||
    !uint(kind, 7) ||
    !stock(s, grade)[kind] ||
    !uint(plot, s.plots.length - 1) ||
    s.plots[plot]
  )
    return false;
  stock(s, grade)[kind]--;
  s.plots[plot] =
    grade === 2 ? mature(kind, s.now, plot) : seedling(kind, s.now, plot, grade === 1);
  s.tree = plot;
  return true;
}
// The preview and the receipt use the same array of plot indices. Crossing
// an aisle or starting the next row always needs another player choice.
export function sowingRow(s: Save, kind: number, start: number, grade = 0) {
  const plots: number[] = [];
  if (!uint(start, s.plots.length - 1) || s.plots[start] || !uint(kind, 7)) return plots;
  const end = start + columns - (start % columns);
  for (let i = start; i < end && plots.length < stock(s, grade)[kind]; i++)
    if (!s.plots[i]) plots.push(i);
  return plots;
}
export function dryRow(s: Save, plot: number) {
  const plots: number[] = [];
  if (!uint(plot, s.plots.length - 1) || s.plots[plot]?.wateredAt !== 0) return plots;
  const start = plot - (plot % columns);
  for (let i = start; i < start + columns; i++) if (s.plots[i]?.wateredAt === 0) plots.push(i);
  return plots;
}
export function expand(s: Save) {
  if (s.coins < expansionPrice || !canExpand(s)) return false;
  s.coins -= expansionPrice;
  s.plots.push(...Array(columns).fill(null));
  return true;
}
export function tasks(s: Save) {
  return [
    { name: '今日来园', now: 1, goal: 1, reward: 20 },
    { name: '摘下果子', now: s.today, goal: 6, reward: 25 },
    { name: '卖出一篮', now: s.sales, goal: 1, reward: 30 },
    { name: '种下三棵树', now: plantCount(s), goal: 3, reward: 60 },
  ];
}
export function claim(s: Save, i: number) {
  const t = tasks(s)[i];
  if (!uint(i, 3) || !t || t.now < t.goal || s.claimed & (1 << i)) return false;
  s.claimed |= 1 << i;
  s.coins += t.reward;
  return true;
}
export function boostCost(s: Save, steps: number) {
  return steps * (35 + 4 * plantCount(s));
}
export function boost(s: Save, steps: number) {
  const fee = boostCost(s, steps);
  if (
    !uint(steps, 2) ||
    !steps ||
    s.climate.spent + steps > 2 ||
    s.coins < fee ||
    s.climate.shift + steps > 65535
  )
    return false;
  s.coins -= fee;
  s.climate.spent += steps;
  s.climate.shift += steps;
  s.light = 0;
  s.collection.layout[19] = 0;
  // Shift only living plants. Login, reward and weather-ticket time remain real.
  for (const t of s.plots)
    if (t?.start) {
      for (const key of ['start', 'ripeAt', 'plantedAt', 'wateredAt', 'fedAt'] as const)
        if (t[key]) t[key] -= steps * 12 * hour;
      advanceTree(t, s.now);
    }
  return true;
}
export function night(s: Save, hour?: number) {
  const preset = s.collection.layout[19];
  if (preset) return preset === 142;
  return (
    s.light === 2 ||
    (!s.light && (hour === undefined ? timeOfDay(s) === 4 : hour < 6 || hour >= 18))
  );
}
export function trialGarden(now = Date.now()) {
  const s = {
    ...fresh(now),
    coins: 16000,
    clothes: 15,
    cat: 1,
    dog: 5,
    pets: 255,
    discovered: 3,
    seeds: species.map(() => 1),
    feed: [80, 80],
  };
  s.plots = s.plots.map((_, i) => {
    const kind = i === origin ? 4 : (i + Math.floor(i / columns) * 3) % 8;
    const t = mature(kind, now, i);
    if (i !== origin && i % 5 === 0) {
      t.start = t.wateredAt = t.plantedAt = now - ((i % 3) + 2) * 120000;
      t.ripeAt = t.start + 600000;
    }
    return t;
  });
  return s;
}
