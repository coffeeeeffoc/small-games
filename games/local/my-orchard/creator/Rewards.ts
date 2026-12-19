import type { Save } from './Orchard';
import { styles } from './Collection';
import { seedPrices, seedRoom, uint } from './Crops';

export function monday(time: number) {
  const date = new Date(time);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}
export const rewards = (now: number) => ({
  week: monday(now),
  picked: 0,
  sold: 0,
  watered: 0,
  claimed: 0,
  drawn: false,
  history: [] as number[],
});
export function validRewards(r: ReturnType<typeof rewards>, now: number) {
  return (
    !!r &&
    uint(r.week, now) &&
    [r.picked, r.sold, r.watered].every((n) => uint(n)) &&
    uint(r.claimed, 7) &&
    typeof r.drawn === 'boolean' &&
    Array.isArray(r.history) &&
    r.history.length <= 5 &&
    r.history.every((n) => uint(n, receipts.length - 1))
  );
}
export function weekly(s: Save) {
  const r = s.rewards;
  return [
    { name: '采摘达人', now: r.picked, goal: 36, reward: 80 },
    { name: '卖出果篮', now: r.sold, goal: 5, reward: 65 },
    { name: '浇水果树', now: r.watered, goal: 6, reward: 75 },
  ];
}
export function claimWeek(s: Save, i: number) {
  const task = weekly(s)[i];
  if (!task || task.now < task.goal || s.rewards.claimed & (1 << i)) return false;
  s.rewards.claimed |= 1 << i;
  s.coins += task.reward;
  return true;
}
export const spinCost = 65;
const peachRefund = 2 * seedPrices[1],
  cherryRefund = seedPrices[4];
const fullSetBonus = 60;
// Keep the first four indices stable for existing saves and their last five draws.
export const prizes = [
  { label: '15 金币', icon: 'art9', amount: '15', odds: 18, detail: '直接存入余额，可在商店使用' },
  { label: '35 金币', icon: 'art9', amount: '35', odds: 14, detail: '直接存入余额，可在商店使用' },
  {
    label: '有机肥 × 3',
    icon: 'feed0',
    amount: '×3',
    odds: 13,
    detail: '等待缩短 15%，最多省 6 小时',
  },
  {
    label: '100 金币',
    icon: 'art9',
    amount: '100',
    odds: 10,
    detail: '直接存入余额，可在商店使用',
  },
  {
    label: '花果肥 × 2',
    icon: 'feed1',
    amount: '×2',
    odds: 12,
    detail: '等待缩短 30%，最多省 24 小时',
  },
  {
    label: '通用种子 × 2',
    icon: 'spade',
    amount: '×2',
    odds: 11,
    detail: '自选品种，空地不足改发 ' + peachRefund + ' 金币',
  },
  {
    label: '通用种子 × 1',
    icon: 'spade',
    amount: '×1',
    odds: 11,
    detail: '自选品种，空地不足改发 ' + cherryRefund + ' 金币',
  },
  {
    label: '花卉礼盒 × 1',
    icon: 'art11',
    amount: '×1',
    odds: 11,
    detail: '等概率解锁未购花卉，集齐发 ' + fullSetBonus + ' 金币',
  },
];
const flowers = styles.filter((item) => item.group === 0);
const conversions = [
  { sector: 5, coins: peachRefund },
  { sector: 6, coins: cherryRefund },
  { sector: 7, coins: fullSetBonus },
];
// Persist the actual outcome, including the specific flower or coin substitution.
export const receipts = [
  ...prizes.map(({ label, amount, icon }, sector) => ({ label, amount, icon, sector })),
  ...conversions.map(({ sector, coins }) => ({
    label: coins + ' 金币（折算）',
    amount: String(coins),
    icon: 'art9',
    sector,
  })),
  ...flowers.map((f) => ({ label: f.name + '（永久）', amount: '×1', icon: 'art11', sector: 7 })),
];
function grant(s: Save, i: number, rng: () => number) {
  if (i === 0 || i === 1 || i === 3) s.coins += Number(prizes[i].amount);
  else if (i === 2) s.feed[0] += 3;
  else if (i === 4) s.feed[1] += 2;
  else {
    if (i === 7) {
      const left = flowers.filter((f) => !s.collection.owned.includes(f.id));
      if (left.length) {
        const flower = left[Math.floor(rng() * left.length)];
        s.collection.owned.push(flower.id);
        return prizes.length + conversions.length + flowers.indexOf(flower);
      }
    } else {
      const count = i === 5 ? 2 : 1;
      if (seedRoom(s) >= count) {
        s.wildSeeds += count;
        return i;
      }
    }
    const replacement = conversions.findIndex((c) => c.sector === i);
    s.coins += conversions[replacement].coins;
    return prizes.length + replacement;
  }
  return i;
}
export function drawPrize(s: Save, rng = Math.random, extra: boolean | 'coins' = false) {
  const r = s.rewards;
  if (extra ? !r.drawn || (extra === 'coins' ? s.coins < spinCost : !!(s.claimed & 16)) : r.drawn)
    return false;
  let roll = rng() * 100;
  const i = prizes.findIndex((p) => (roll -= p.odds) < 0);
  if (i < 0) return false;
  r.drawn = true;
  if (extra === 'coins') s.coins -= spinCost;
  else if (extra) s.claimed |= 16;
  const outcome = grant(s, i, rng);
  r.history = [outcome, ...r.history.slice(0, 4)];
  return true;
}
