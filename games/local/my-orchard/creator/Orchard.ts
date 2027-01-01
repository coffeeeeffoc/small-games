import { newStock, validStock } from './Husbandry';
import { copyLot, newLot } from './Joinery';
import { blankBook, copyBook, validBook } from './Blueprint';
import { validLot, visiting } from './Construction';
import {
  blankClimate,
  validClimate,
  timeOfDay,
  hour,
  relocate,
  fictionalPolicy,
  gardenPolicy,
} from './Climate';
import { rewards, validRewards, monday } from './Rewards';
import { blankCollection, validCollection } from './Collection';
import { validBulletinLedger } from './BulletinReceipt';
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
  occupiedPlots,
  phase,
  seedling,
  seedPrices,
  plantPrice,
  fruitValues,
  fruitArt,
  seedRoom,
  total,
  plantCount,
  species,
  uint,
  validTree,
} from './Crops';

export const breeds = [
  '橘猫',
  '重点色猫',
  '蓝灰短毛猫',
  '豹纹短毛猫',
  '柯基',
  '金毛寻回犬',
  '边境牧羊犬',
  '哈士奇',
  '田园花猫',
  '三花猫',
  '田园犬',
];
export const petNames = [
  '橘子',
  '摩卡',
  '团子',
  '豆沙',
  '布丁',
  '麦穗',
  '小满',
  '北风',
  '阿狸',
  '花卷',
  '大黄',
];
export const catIds = [0, 1, 2, 3, 8, 9],
  dogIds = [4, 5, 6, 7, 10];
export const petItem = (id: number) => (id < 8 ? id + 8 : id + 14);
export const petId = (n: number) => (n >= 22 ? n - 14 : n - 8);
export const companionItem = (n: number) => (n >= 8 && n < 16) || (n >= 22 && n < 25);
export const models = [
  'orange-tabby',
  'colorpoint',
  'blue-gray-shorthair',
  'spotted-shorthair',
  'corgi',
  'golden-retriever',
  'border-collie',
  'husky',
];
export const outfits = ['小园丁', '草莓兔', '橘猫帽', '星夜魔法师'];
export const fertilizers = ['有机肥', '花果肥'];
// Shop IDs 8..24 are already used for pets, clothes and fertilizer.
export const treeItem = (kind: number) => (kind < 8 ? kind : kind + 17);
export const treeKind = (item: number) => (item < 8 ? item : item >= 25 ? item - 17 : -1);
export const names = [
  ...species.slice(0, 8),
  ...breeds.slice(0, 8),
  ...outfits,
  ...fertilizers,
  ...breeds.slice(8),
  ...species.slice(8),
];
export const prices = [
  ...seedPrices.slice(0, 8),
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
  90,
  120,
  135,
  ...seedPrices.slice(8),
];
export const values = fruitValues;
export const tabs = ['果树', '加速', '小猫', '小狗', '装扮'];
export const catalog = [
  species.map((_, kind) => treeItem(kind)),
  [20, 21],
  [8, 9, 10, 11, 22, 23],
  [12, 13, 14, 15, 24],
  [16, 17, 18, 19],
];
export const icon = (i: number) =>
  treeKind(i) >= 0
    ? fruitArt(treeKind(i))
    : companionItem(i)
      ? 'breed' + petId(i)
      : i < 20
        ? 'artfarmer' + (i - 16)
        : 'feed' + (i - 20);
export { total, plantCount, seedRoom };
export const canExpand = (s: Save) => s.plots.length < columns * maxRows;
export function returnSeed(s: Save, kind: number) {
  if (!uint(kind, species.length - 1) || !s.seeds[kind] || !unlocked(s, kind)) return false;
  s.seeds[kind]--;
  s.coins += seedPrices[kind];
  return true;
}
export const expansionPrice = 180;
export function dayOf(d = new Date()) {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function singleGarden(now: number) {
  const plots: Plot[] = Array(columns * initialRows).fill(null);
  plots[origin] = mature(0, now, origin);
  return {
    version: 2,
    welcome: false,
    lot: newLot(),
    buildGuide: false,
    livestock: newStock(),
    wildSeeds: 0,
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
// Only the active garden is mutable. Parked records never contain the wallet,
// other records, reward counters, discovery progress or user preferences.
type Base = ReturnType<typeof singleGarden>;
function plotState(s: Base) {
  const {
    lot,
    now,
    plots,
    tree,
    seeds,
    saplings,
    adults,
    wildSeeds,
    livestock,
    basket,
    feed,
    pets,
    cat,
    dog,
    collection,
    light,
    climate,
  } = s;
  return {
    lot,
    now,
    plots,
    tree,
    seeds,
    saplings,
    adults,
    wildSeeds,
    livestock,
    basket,
    feed,
    pets,
    cat,
    dog,
    collection,
    light,
    climate,
  };
}
type Estate = ReturnType<typeof plotState>;
export function fresh(now = Date.now()) {
  return {
    ...singleGarden(now),
    blueprints: blankBook(),
    estates: [] as Estate[],
    videos: Array<number>(15).fill(0),
    bulletinReceipts: [] as string[],
    bulletinPending: [] as string[],
  };
}
export type Save = ReturnType<typeof fresh>;
export const openingPrice = 1200,
  requiredVideos = 3;
export const hasGarden = (s: Save, id: number) =>
  id === s.climate.city || s.estates.some((e) => e.climate.city === id);
export function previewGarden(s: Save, id: number): Save {
  if (s.climate.city === id) return s;
  const target =
    s.estates.find((e) => e.climate.city === id) ??
    plotState(s.climate.city < 0 ? s : singleGarden(s.now));
  const next = copySave({ ...s, ...target });
  next.climate.city = id;
  next.climate.policy = s.climate.policy;
  next.climate.skew = s.climate.skew;
  if (dayOf(new Date(next.now)) !== s.day) next.climate.spent = 0;
  renew(next, s.now);
  return next;
}
// One transaction per completed video, recorded against this region only.
// The third completion and opening the new orchard are a single save.
export function enterGarden(s: Save, id: number, method: 'visit' | 'coins' | 'video') {
  if (visiting.has(s)) return false;
  const c = s.climate;
  if (s.welcome || id === c.city || !c.policy.regions.some((r) => r.id === id)) return false;
  const owned = hasGarden(s, id);
  if (owned && c.city < 0) return false;
  if (!owned && c.city < 0) {
    if (method !== 'visit') return false;
    c.city = id;
    return true;
  }
  if (owned) {
    if (method !== 'visit') return false;
  } else if (method === 'video') {
    if (++s.videos[id] < requiredVideos) return true;
  } else if (method === 'coins' && s.coins >= openingPrice) s.coins -= openingPrice;
  else return false;
  const next = previewGarden(s, id);
  const previous = plotState(s);
  s.estates = s.estates.filter((e) => e.climate.city !== id);
  if (c.city >= 0) s.estates.push(previous);
  Object.assign(s, plotState(next));
  s.videos[id] = 0;
  return true;
}
export const currentTree = (s: Save) => s.plots[s.tree]!;
export const copySave = (s: Save): Save => ({
  ...s,
  blueprints: copyBook(s.blueprints),
  lot: copyLot(s.lot),
  estates: [...s.estates],
  videos: [...s.videos],
  bulletinReceipts: [...s.bulletinReceipts],
  bulletinPending: [...s.bulletinPending],
  plots: s.plots.map((t) => t && { ...t }),
  collection: { owned: [...s.collection.owned], layout: [...s.collection.layout] },
  rewards: { ...s.rewards, history: [...s.rewards.history] },
  seeds: [...s.seeds],
  saplings: [...s.saplings],
  adults: [...s.adults],
  climate: { ...s.climate, tickets: [...s.climate.tickets] },
  livestock: [...s.livestock],
  feed: [...s.feed],
  basket: [...s.basket],
});
const counts = (list: number[], length = species.length) =>
  Array.isArray(list) && list.length === length && list.every((n) => uint(n));
// A short-lived local draft stored one tray for the entire garden. Keep
// that batch on the first real rack. All other shapes still require the
// normal strict validation, including an absolute deadline and fruit id.
function upgradeTray<T extends Estate>(record: T): T {
  if (!record?.lot) return record;
  const tray = record.lot.drying as unknown;
  if (tray === null) return { ...record, lot: { ...record.lot, drying: [] } };
  if (
    typeof tray === 'object' &&
    !Array.isArray(tray) &&
    'kind' in tray &&
    'until' in tray &&
    Object.keys(tray).length === 2 &&
    typeof tray.kind === 'number' &&
    typeof tray.until === 'number' &&
    Array.isArray(record.lot.pieces)
  ) {
    const rack = record.lot.pieces.findIndex((p) => p?.k === 24);
    return {
      ...record,
      lot: { ...record.lot, drying: [{ rack, kind: tray.kind, until: tray.until }] },
    };
  }
  return record;
}
// Upgrade only complete eight-slot inventories. Do not mask truncated saves.
function expandInventory<T extends Estate>(record: T): T {
  const expanded = { ...upgradeTray(record) };
  if (!Object.prototype.hasOwnProperty.call(expanded, 'lot')) expanded.lot = newLot();
  for (const key of ['seeds', 'saplings', 'adults', 'basket'] as const) {
    const list = record?.[key];
    if (Array.isArray(list) && list.length === 8)
      expanded[key] = [...list, ...Array(species.length - 8).fill(0)];
  }
  return expanded;
}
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
  if (
    !validActive(s) ||
    !validBook(s.blueprints) ||
    !validBulletinLedger(s.bulletinReceipts, s.bulletinPending) ||
    !counts(s.videos, 15) ||
    s.videos.some((n) => n >= requiredVideos) ||
    !Array.isArray(s.estates) ||
    s.estates.length > 14
  )
    return false;
  const ids = new Set([s.climate.city]);
  return s.estates.every((e) => {
    const id = e?.climate?.city;
    if (
      !uint(id, 14) ||
      ids.has(id) ||
      e.now > s.now ||
      !e.lot ||
      'coins' in e ||
      'blueprints' in e
    )
      return false;
    ids.add(id);
    // Explicit fields must come from this estate. A damaged secondary
    // record must never inherit a neighbour's harvest or stock.
    return validActive({ ...s, ...plotState(e as Save), rewards: rewards(e.now) });
  });
}
function validActive(s: Save) {
  const active = (i: number, offset: number) =>
    i === -1 || ((offset === 0 ? catIds : dogIds).includes(i) && !!(s.pets & (1 << i)));
  return (
    common(s) &&
    (s.version === 2 || s.version === 3) &&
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
    uint(s.wildSeeds, 168) &&
    validStock(s.livestock, s.now) &&
    counts(s.saplings) &&
    counts(s.adults) &&
    typeof s.welcome === 'boolean' &&
    typeof s.buildGuide === 'boolean' &&
    validLot(s) &&
    validClimate(s.climate) &&
    counts(s.feed, 2) &&
    uint(s.discovered, 3) &&
    uint(s.sensitivity, 5) &&
    s.sensitivity >= 1 &&
    uint(s.pets, 2047) &&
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
  // A v2 writer does not switch construction state with the trees. From
  // the first material or build transaction use v3, which old builds refuse
  // to overwrite. Legacy, untouched orchards can still be opened in v2.
  let saved = raw as Save;
  if (saved?.version === 3) {
    if (Array.isArray(saved.estates))
      saved = { ...upgradeTray(saved), estates: saved.estates.map(upgradeTray) };
    if (!valid(saved)) throw Error('Incomplete orchard');
    return {
      ...saved,
      climate: { ...saved.climate, policy: gardenPolicy(saved, saved.climate.policy) },
      estates: saved.estates.map((e) => ({
        ...e,
        climate: { ...e.climate, policy: fictionalPolicy(e.climate.policy) },
      })),
    };
  }
  const s = expandInventory(raw as Save & { fruit: number[] });
  if (s?.version === 2) {
    const upgraded = {
      blueprints: blankBook(),
      buildGuide: false,
      livestock: newStock(),
      wildSeeds: 0,
      estates: [] as Estate[],
      videos: Array<number>(15).fill(0),
      bulletinReceipts: [] as string[],
      bulletinPending: [] as string[],
      sensitivity: 3,
      welcome: false,
      climate: blankClimate(),
      saplings: species.map(() => 0),
      adults: species.map(() => 0),
      collection: blankCollection(),
      rewards: rewards(s.now),
      ...(s as object),
    } as Save;
    if (Array.isArray(upgraded.estates)) upgraded.estates = upgraded.estates.map(expandInventory);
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
    if (valid(upgraded)) {
      upgraded.climate = {
        ...upgraded.climate,
        policy: gardenPolicy(upgraded, upgraded.climate.policy),
      };
      upgraded.estates = upgraded.estates.map((estate) => ({
        ...estate,
        climate: { ...estate.climate, policy: fictionalPolicy(estate.climate.policy) },
      }));
      return upgraded;
    }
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
  if (now - s.now >= 3 * hour && (s.climate.shift || s.light)) {
    s.climate.shift = 0;
    s.light = 0;
    changed = true;
  }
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
export const unlocked = (s: Save, n: number) =>
  uint(n, species.length - 1) && (n < 6 || n >= 8 || !!(s.discovered & (1 << (n - 6))));
export const owned = (s: Save, n: number) =>
  companionItem(n)
    ? !!(s.pets & (1 << petId(n)))
    : n >= 16 && n < 20 && !!(s.clothes & (1 << (n - 16)));
export const amount = (s: Save) => total(s.basket.map((n, i) => n * values[i]));
export function asVisitor(s: Save) {
  visiting.add(s);
  return s;
}
export function pick(s: Save, i: number, random = Math.random) {
  if (visiting.has(s)) return false;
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
  if (companionItem(n)) {
    const id = petId(n);
    if (catIds.includes(id)) s.cat = id;
    else s.dog = id;
  } else s.outfit = n - 16;
  return true;
}
export function stock(s: Save, grade: number) {
  return grade === 1 ? s.saplings : grade === 2 ? s.adults : s.seeds;
}
export function openOrchard(s: Save, region: number, selection: number[]) {
  if (
    !s.welcome ||
    selection.length !== 4 ||
    !selection.every((n) => uint(n, species.length - 1) && n !== 6 && n !== 7) ||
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
  if (!uint(n, names.length - 1) || owned(s, n)) return false;
  const kind = treeKind(n);
  if (kind >= 0) {
    if (!uint(grade, 2) || !unlocked(s, kind) || !seedRoom(s)) return false;
    const price = plantPrice(kind, grade);
    if (s.coins < price) return false;
    stock(s, grade)[kind]++;
    s.coins -= price;
    return true;
  }
  if (s.coins < prices[n]) return false;
  if (n === 20 || n === 21) s.feed[n - 20]++;
  else if (companionItem(n)) {
    s.pets |= 1 << petId(n);
    equip(s, n);
  } else s.clothes |= 1 << (n - 16);
  s.coins -= prices[n];
  return true;
}
export const availableStock = (s: Save, grade: number, kind: number) =>
  stock(s, grade)[kind] + (!grade && unlocked(s, kind) ? s.wildSeeds : 0);
export function plant(s: Save, kind: number, plot: number, grade = 0) {
  if (
    !uint(grade, 2) ||
    !uint(kind, species.length - 1) ||
    !availableStock(s, grade, kind) ||
    !uint(plot, s.plots.length - 1) ||
    occupiedPlots(s).has(plot) ||
    s.plots[plot]
  )
    return false;
  if (stock(s, grade)[kind]) stock(s, grade)[kind]--;
  else s.wildSeeds--;
  s.plots[plot] =
    grade === 2 ? mature(kind, s.now, plot) : seedling(kind, s.now, plot, grade === 1);
  s.tree = plot;
  return true;
}
// The preview and the receipt use the same array of plot indices. Crossing
// an aisle or starting the next row always needs another player choice.
export function sowingRow(s: Save, kind: number, start: number, grade = 0) {
  const plots: number[] = [];
  const blocked = occupiedPlots(s);
  if (
    !uint(start, s.plots.length - 1) ||
    s.plots[start] ||
    blocked.has(start) ||
    !uint(kind, species.length - 1)
  )
    return plots;
  const end = start + columns - (start % columns);
  for (let i = start; i < end && plots.length < availableStock(s, grade, kind); i++)
    if (!s.plots[i] && !blocked.has(i)) plots.push(i);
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
    seeds: species.map((_, i) => Number(i < 8)),
    feed: [80, 80],
  };
  s.plots = s.plots.map((_, i) => {
    const kind = i === origin ? 4 : (i + Math.floor(i / columns) * 3) % species.length;
    const t = mature(kind, now, i);
    if (i !== origin && i % 5 === 0) {
      t.start = t.wateredAt = t.plantedAt = now - ((i % 3) + 2) * 120000;
      t.ripeAt = t.start + 600000;
    }
    return t;
  });
  return s;
}
