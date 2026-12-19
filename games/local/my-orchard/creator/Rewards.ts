import type { Save } from './Orchard';
import { uint } from './Crops';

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
    r.history.every((n) => uint(n, prizes.length - 1))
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
export const prizes = [
  { label: '15 金币', odds: 45, coins: 15 },
  { label: '35 金币', odds: 30, coins: 35 },
  { label: '有机肥 × 3', odds: 15, coins: 0 },
  { label: '100 金币', odds: 10, coins: 100 },
];
export function drawPrize(s: Save, rng = Math.random, extra = false) {
  const r = s.rewards;
  if (extra ? !r.drawn || s.claimed & 16 : r.drawn) return false;
  let roll = rng() * 100;
  const i = prizes.findIndex((p) => (roll -= p.odds) < 0);
  if (i < 0) return false;
  r.drawn = true;
  if (extra) s.claimed |= 16;
  if (i === 2) s.feed[0] += 3;
  else s.coins += prizes[i].coins;
  r.history = [i, ...r.history.slice(0, 4)];
  return true;
}
