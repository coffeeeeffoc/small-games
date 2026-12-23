import { LEVELS, type Level } from './content.ts';
import type { Completion } from './progress.ts';
import { safeCount } from './rules.ts';
// @ts-expect-error The shared, DOM-free wallet is a JavaScript rules module.
import * as club from '../../carrom-club/src/club-wallet.mjs';

export const GOODS = [
  { id: 'tea', slot: '兔子', name: '奶茶垂耳', price: 60, art: 1 },
  { id: 'panda', slot: '兔子', name: '黑糖团子', price: 90, art: 2 },
  { id: 'peach', slot: '兔子', name: '桃花雪', price: 120, art: 3 },
  { id: 'crown', slot: '兔子', name: '星星王子', price: 180, art: 4 },
  { id: 'cap', slot: '兔子', name: '蘑菇伞', price: 150, art: 5 },
  { id: 'sorbet', slot: '草场', name: '果味冰沙', price: 75, art: 1 },
  { id: 'ink', slot: '草场', name: '海盐夜光', price: 100, art: 2 },
  { id: 'violet', slot: '夜色', name: '丁香晚霞', price: 100, art: 1 },
  { id: 'dawn', slot: '夜色', name: '松林晨雾', price: 100, art: 2 },
] as const;
export type Good = (typeof GOODS)[number];
export const slots = ['兔子', '草场', '夜色'] as const;
export function good(id: unknown) {
  return GOODS.find((item) => item.id === id);
}
export type Draw = { day: string; paid: boolean; coins: number; id: string };
export type Wallet = {
  balance: number;
  games: number;
  lastSign: string;
  lastDraw: string;
  paidSpins: number;
  recentDraws: Draw[];
  owned: string[];
  equipped: Record<string, string>;
  receipts: string[];
  lastPlayed: string;
  lastWeek: string;
  dayClaim: string;
  weekClaim: string;
  dailyCount: number;
  weeklyCount: number;
  lastPrize?: { index: number; coins: number; id: string };
};
export type Meadow = {
  wallet: Wallet;
  best: Record<string, Completion>;
  dailyDate: string;
  dailyTime: number;
  dailyCount: number;
  races: number;
  wins: number;
  music: boolean;
  motion: boolean;
  symbols: boolean;
  assist: boolean;
  accent: number;
  transition: number;
  guides: string[];
  nickname: string;
};
const names = [
  '星星牧人',
  '月下旅客',
  '追风耳朵',
  '松林来客',
  '奶茶队长',
  '萝卜侦探',
  '不睡的云',
  '夜班邮差',
];
export const aliases = names;
export function newMeadow(): Meadow {
  return {
    wallet: {
      ...club.newWallet(),
      lastWeek: '',
      lastPlayed: '',
      dayClaim: '',
      weekClaim: '',
      dailyCount: 0,
      weeklyCount: 0,
    },
    best: {},
    dailyDate: '',
    dailyTime: 0,
    dailyCount: 0,
    races: 0,
    wins: 0,
    music: true,
    motion: true,
    accent: 0,
    transition: 0,
    symbols: false,
    assist: false,
    guides: [],
    nickname: names[0],
  };
}
const object = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const day = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
export function readMeadow(value: unknown, completed: Record<string, Completion>): Meadow {
  const raw = object(value),
    out = newMeadow(),
    w = out.wallet,
    old = object(raw.wallet);
  if (Number.isInteger(raw.accent) && Number(raw.accent) >= 0 && Number(raw.accent) <= 3)
    out.accent = Number(raw.accent);
  if (
    Number.isInteger(raw.transition) &&
    Number(raw.transition) >= 0 &&
    Number(raw.transition) <= 2
  )
    out.transition = Number(raw.transition);
  if (typeof raw.nickname === 'string' && names.includes(raw.nickname)) out.nickname = raw.nickname;
  if (Array.isArray(raw.guides))
    out.guides = [
      ...new Set(raw.guides.filter((s): s is string => typeof s === 'string' && s.length <= 40)),
    ].slice(0, 80);
  for (const k of ['music', 'motion', 'symbols', 'assist'] as const)
    if (typeof raw[k] === 'boolean') out[k] = raw[k];
  for (const k of ['dailyCount', 'wins', 'races'] as const) out[k] = safeCount(raw[k]);
  out.wins = Math.min(out.races, out.wins);
  out.dailyDate = day(raw.dailyDate);
  out.dailyTime = safeDuration(raw.dailyTime);
  for (const k of ['balance', 'games', 'paidSpins', 'dailyCount', 'weeklyCount'] as const)
    w[k] = safeCount(old[k]);
  for (const k of [
    'lastSign',
    'lastDraw',
    'lastWeek',
    'lastPlayed',
    'dayClaim',
    'weekClaim',
  ] as const)
    w[k] = day(old[k]);
  if (Array.isArray(old.receipts))
    w.receipts = old.receipts
      .filter((s): s is string => typeof s === 'string' && /^task:(first|three|ten)$/.test(s))
      .slice(0, 3);
  if (Array.isArray(old.owned))
    w.owned = GOODS.filter((g) => (old.owned as unknown[]).includes(g.id)).map((g) => g.id);
  for (const slot of slots) {
    const g = good(object(old.equipped)[slot]);
    if (g?.slot === slot && w.owned.includes(g.id)) w.equipped[slot] = g.id;
  }
  if (Array.isArray(old.recentDraws))
    for (const item of old.recentDraws.slice(0, 8)) {
      const d = object(item);
      if (day(d.day))
        w.recentDraws.push({
          day: day(d.day),
          paid: d.paid === true,
          coins: safeCount(d.coins),
          id: good(d.id)?.id ?? '',
        });
    }
  const last = object(old.lastPrize);
  if (Number.isInteger(last.index) && Number(last.index) >= 0 && Number(last.index) < 8)
    w.lastPrize = {
      index: Number(last.index),
      id: good(last.id)?.id ?? '',
      coins: safeCount(last.coins),
    };
  const best = object(raw.best);
  for (const id of Object.keys(completed)) {
    const result = object(best[id]);
    if (
      [result.hints, result.mistakes, result.timeMs].every(
        (n) => Number.isSafeInteger(n) && Number(n) >= 0,
      )
    )
      out.best[id] = {
        hints: safeCount(result.hints),
        mistakes: safeCount(result.mistakes),
        timeMs: safeDuration(result.timeMs),
      };
  }
  return out;
}
export function safeDuration(t: unknown) {
  return typeof t === 'number' && Number.isFinite(t)
    ? Math.min(31_536_000_000, Math.max(0, Math.floor(t)))
    : 0;
}
export function periods(now: number): { day: string; week: string } {
  return club.clubPeriods(now);
}
export function goodsArt(wallet: Wallet, slot: Good['slot']) {
  return good(wallet.equipped[slot])?.art ?? 0;
}
export type Task = {
  id: string;
  label: string;
  coins: number;
  target: number;
  progress: number;
  claimed: boolean;
};
export const tasks = (wallet: Wallet, now: number): Task[] =>
  club.clubTasks(wallet, now, '每周解谜');
export const prizes = (
  wallet: Wallet,
  now: number,
): { coins: number; percent: number; pool?: Good[] }[] => club.wheelPrizes(wallet, now, GOODS);
export const spinCost: number = club.SPIN_COST,
  spinLimit: number = club.MAX_PAID_SPINS;
export function exchange(
  wallet: Wallet,
  action: 'sign' | 'claim' | 'draw' | 'drawPaid' | 'purchase' | 'equip' | 'unequip',
  id: string,
  now: number,
  random = Math.random,
): string {
  const message =
    action === 'claim'
      ? club.claimClubTask(wallet, id, now)
      : club.transact(wallet, action, id, periods(now).day, random, now, GOODS);
  return message.replace(/金币/g, '星光').replace('已放入背包', '已放入装扮');
}
export function compare(a: Completion, b: Completion) {
  return a.hints - b.hints || a.mistakes - b.mistakes || a.timeMs - b.timeMs;
}
export function finishLocal(
  m: Meadow,
  level: Level,
  first: Completion,
  score: Completion,
  now: number,
  fresh: boolean,
) {
  const old = m.best[level.id] ?? first;
  if (compare(score, old) < 0) m.best[level.id] = score;
  const gain = fresh ? 12 : 0;
  m.wallet.games++;
  club.countClubPlay(m.wallet, now);
  m.wallet.balance += gain;
  return gain;
}
export function finishDaily(m: Meadow, date: string, time: number, now: number) {
  if (periods(now).day !== date || date < m.dailyDate) return 0;
  if (date === m.dailyDate) {
    m.dailyTime = Math.min(m.dailyTime, safeDuration(time));
    return 0;
  }
  m.dailyDate = date;
  m.dailyTime = safeDuration(time);
  m.dailyCount++;
  m.wallet.games++;
  club.countClubPlay(m.wallet, now);
  m.wallet.balance += 25;
  return 25;
}
export function dailyLevel(date: string): Level {
  const ordinal = Math.floor(Date.parse(date + 'T00:00:00Z') / 86400000);
  const size = 5 + (ordinal % 3);
  const group = LEVELS.filter((l) => l.size === size);
  return group[Math.floor(ordinal / 3) % group.length];
}
export const PACES = [
  { name: '慢慢想', size: 4, seconds: 90 },
  { name: '快一步', size: 5, seconds: 75 },
  { name: '追月亮', size: 6, seconds: 60 },
];
export type Race = { kind: 'bot' | 'duo'; pace: number; first?: number; player: 1 | 2 };
export function raceBoard(pace: number, random = Math.random) {
  const group = LEVELS.filter((l) => l.size === PACES[pace].size);
  return group[Math.floor(random() * group.length)];
}
export function raceLimit(race: Race) {
  return (race.kind === 'duo' ? 180 : PACES[race.pace].seconds) * 1000;
}
export function raceResult(race: Race, elapsed: number) {
  const limit = raceLimit(race);
  if (race.kind === 'bot') return elapsed < limit ? '赢过陪练啦！' : '陪练先到家了';
  const a = race.first ?? limit,
    b = Math.min(elapsed, limit);
  return a === b
    ? a === limit
      ? '双方超时 · 平局'
      : '平分秋色'
    : a < b
      ? '一号玩家获胜'
      : '二号玩家获胜';
}
export function clock(ms: number, precise = false) {
  const seconds = Math.floor(ms / 1000);
  return (
    String(Math.floor(seconds / 60)).padStart(2, '0') +
    ':' +
    String(seconds % 60).padStart(2, '0') +
    (precise ? '.' + String(Math.floor(ms % 1000)).padStart(3, '0') : '')
  );
}
export function badges(m: Meadow, completed: Record<string, Completion>) {
  const count = Object.keys(completed).length,
    clean = Object.entries(completed).filter(([id, r]) => {
      const best = m.best[id] ?? r;
      return !best.hints && !best.mistakes;
    }).length;
  return [
    { name: '第一束光', detail: '通过首关', value: count, goal: 1, icon: 2 },
    { name: '独立思考', detail: '无提示无失误过关', value: clean, goal: 10, icon: 12 },
    { name: '月光旅人', detail: '完成每日一题', value: m.dailyCount, goal: 7, icon: 4 },
    { name: '追风兔', detail: '赢下陪练', value: m.wins, goal: 3, icon: 10 },
    { name: '繁星满天', detail: '通过所有关卡', value: count, goal: LEVELS.length, icon: 8 },
  ];
}
