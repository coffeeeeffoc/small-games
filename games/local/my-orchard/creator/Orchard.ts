// Each bit is a real fruit position. -1 denotes a seed that has not been planted.
export const spots = [
  [0.34, 0.16],
  [0.54, 0.12],
  [0.71, 0.2],
  [0.2, 0.29],
  [0.44, 0.31],
  [0.62, 0.35],
  [0.82, 0.36],
  [0.12, 0.48],
  [0.31, 0.47],
  [0.52, 0.5],
  [0.74, 0.53],
  [0.23, 0.62],
];
export const full = (1 << spots.length) - 1;
export const species = ['红苹果', '蜜桃', '甜橙', '青梨', '樱桃', '紫李', '月光晶果', '星蜜果'];
export const names = [...species, '橘子', '布丁', '小园丁', '草莓兔', '橘猫帽', '星夜魔法师'];
export const prices = [0, 60, 90, 125, 180, 240, 0, 0, 55, 75, 0, 40, 70, 120];
export const values = [10, 12, 14, 16, 18, 20, 25, 30];
export const icon = (n: number) =>
  n < 8 ? 'art' + n : n < 10 ? 'artpet' + (n - 8) : 'artfarmer' + (n - 10);
export function dayOf(d = new Date()) {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
export function fresh(day = dayOf()) {
  return {
    version: 1,
    day,
    fruit: species.map((_, i) => (i === 0 ? full : -1)),
    basket: species.map(() => 0),
    tree: 0,
    coins: 0,
    pets: 0,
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
    buzz: false,
    guided: false,
  };
}
export type Save = ReturnType<typeof fresh>;
export function valid(s: Save) {
  const uint = (n: number, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max;
  const list = (a: number[], test: (n: number) => boolean) =>
    Array.isArray(a) && a.length === species.length && a.every(test);
  return (
    !!s &&
    s.version === 1 &&
    uint(s.day) &&
    s.day >= 20000101 &&
    list(s.fruit, (n) => n === -1 || uint(n, full)) &&
    s.fruit[0] >= 0 &&
    uint(s.tree, 7) &&
    s.fruit[s.tree] >= 0 &&
    list(s.basket, (n) => uint(n)) &&
    uint(s.pets, 3) &&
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
export function renew(s: Save, day = dayOf()) {
  if (day <= s.day) return false;
  s.day = day;
  s.today = s.sales = 0;
  s.claimed &= 8;
  s.fruit = s.fruit.map((n) => (n < 0 ? -1 : full));
  return true;
}
export const owned = (s: Save, n: number) =>
  n < 8 ? s.fruit[n] >= 0 : n < 10 ? !!(s.pets & (1 << (n - 8))) : !!(s.clothes & (1 << (n - 10)));
export const total = (a: number[]) => a.reduce((sum, n) => sum + n, 0);
export const count = (bits: number) => spots.filter((_, i) => bits & (1 << i)).length;
export const amount = (s: Save) => total(s.basket.map((n, i) => n * values[i]));
export function pick(s: Save, i: number, random = Math.random) {
  if (!Number.isInteger(i) || !spots[i] || !(s.fruit[s.tree] & (1 << i))) return false;
  s.fruit[s.tree] &= ~(1 << i);
  s.basket[s.tree]++;
  s.today++;
  s.picked++;
  // A guaranteed discovery, with a chance to find the crystal seed early.
  if (!owned(s, 6) && (s.picked >= 36 || random() < 0.012)) s.fruit[6] = full;
  if (!owned(s, 7) && s.picked >= 72) s.fruit[7] = full;
  return true;
}
export function sell(s: Save) {
  const earned = amount(s);
  if (earned) {
    s.basket.fill(0);
    s.coins += earned;
    s.sales++;
  }
  return earned;
}
export function purchase(s: Save, n: number) {
  if (!Number.isInteger(n) || !prices[n] || owned(s, n) || s.coins < prices[n]) return false;
  s.coins -= prices[n];
  if (n < 8) {
    s.fruit[n] = full;
    s.tree = n;
  } else if (n < 10) s.pets |= 1 << (n - 8);
  else s.clothes |= 1 << (n - 10);
  return true;
}
export function tasks(s: Save) {
  return [
    { name: '今日来园', now: 1, goal: 1, reward: 20 },
    { name: '摘下果子', now: s.today, goal: 6, reward: 25 },
    { name: '卖出一篮', now: s.sales, goal: 1, reward: 30 },
    { name: '种下三棵树', now: s.fruit.filter((n) => n >= 0).length, goal: 3, reward: 60 },
  ];
}
export function claim(s: Save, i: number) {
  const t = tasks(s)[i];
  if (!t || t.now < t.goal || s.claimed & (1 << i)) return false;
  s.claimed |= 1 << i;
  s.coins += t.reward;
  return true;
}
export function night(s: Save, hour = new Date().getHours()) {
  return s.light === 2 || (!s.light && (hour < 6 || hour >= 18));
}
// No player identifiers, balance or inventory. Only an ephemeral copy can be visited.
export function postcard(s: Save) {
  return (
    'v1' +
    s.tree +
    s.outfit +
    s.pets +
    Number(night(s)) +
    s.fruit.map((n) => (n + 1).toString(36).padStart(3, '0')).join('')
  );
}
export function readCard(code: unknown) {
  if (typeof code !== 'string' || !/^v1[0-7][0-3][0-3][01][a-z0-9]{24}$/.test(code)) return null;
  const visitor = fresh();
  visitor.tree = +code[2];
  visitor.outfit = +code[3];
  visitor.clothes |= 1 << visitor.outfit;
  visitor.pets = +code[4];
  visitor.light = 1 + Number(code[5]);
  visitor.fruit = visitor.fruit.map((_, i) => parseInt(code.slice(6 + i * 3, 9 + i * 3), 36) - 1);
  return valid(visitor) ? visitor : null;
}
