import type { Save } from './Orchard';
import { uint } from './Crops';
import { hour } from './Climate';
// Each entry is one resident group. Feeding starts a real-time production
// cycle. Animals remain in their enclosure after the produce is sold.
const water = [
  ['红白锦鲤', 0xfffaf0, 0xeb4723],
  ['黄金锦鲤', 0xe9ae2d, 0xffdc68],
  ['三色锦鲤', 0xfff3da, 0xd84c1c],
  ['墨龙睛', 0x302d35, 0x615658],
  ['红帽金鱼', 0xe1e2d7, 0xf04323],
  ['草鱼', 0x657650, 0x9ea673],
  ['青鱼', 0x364a54, 0x667d85],
  ['鲫鱼', 0x999984, 0xd1c6b0],
  ['花鲢', 0x75766a, 0xb9b9ae],
  ['鳜鱼', 0xcab476, 0x595536],
  ['锦鲫', 0xe65625, 0xffad34],
  ['长尾金鱼', 0xf29d24, 0xffd9a0],
  ['青虾', 0x59837f, 0xc1c99c],
  ['罗氏沼虾', 0x87b9c2, 0x41668e],
  ['樱花虾', 0xc43a28, 0xf3835e],
  ['水晶虾', 0xfff1da, 0xbb240f],
] as const;
export const pondCount = water.length;
const stock = [
  ['土鸡', '鸡蛋', 68],
  ['白鸭', '鸭蛋', 86],
  ['绵羊', '羊毛', 180],
  ['奶牛', '牛奶', 280],
  ['骏马', '骑游', 360],
] as const;
export const residents = [
  ...water.map(([name, color, marks], i) => ({
    name,
    color,
    marks,
    price: 40 + i * 6,
    yieldName: i >= 12 ? '虾苗' : '鱼苗',
    hours: 6 + 2 * (i % 4),
    feed: 3,
    revenue: 11 + i,
  })),
  ...stock.map(([name, yieldName, price], i) => ({
    name,
    color: 0,
    marks: 0,
    price,
    yieldName,
    hours: 6 + i * 3,
    feed: i + 4,
    revenue: 17 + 9 * i,
  })),
];
export const newStock = (): number[] =>
  residents.map((_, i) => (i === 0 || i === pondCount ? 0 : -1));
export const validStock = (a: number[], now: number) =>
  Array.isArray(a) && a.length === residents.length && a.every((n) => n === -1 || uint(n, now));
export function careStatus(s: Save, i: number) {
  const spec = residents[i],
    since = s.livestock[i];
  const remaining = since > 0 ? Math.max(0, since + spec.hours * hour - s.now) : 0;
  const action = since < 0 ? 'buy' : !since ? 'feed' : remaining ? 'wait' : 'collect';
  return {
    action,
    remaining,
    cost: action === 'buy' ? spec.price : action === 'feed' ? spec.feed : 0,
  };
}
export function care(s: Save, i: number, expected: string) {
  if (!uint(i, residents.length - 1)) return false;
  const { action, cost } = careStatus(s, i);
  if (expected !== action || action === 'wait' || s.coins < cost) return false;
  s.coins -= cost;
  s.livestock[i] = action === 'feed' ? s.now : 0;
  if (action === 'collect') s.coins += residents[i].revenue;
  return true;
}
