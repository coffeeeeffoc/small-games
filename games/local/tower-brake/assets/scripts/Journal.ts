import { FRIENDS, companion } from './Companions.ts';

// Local keepsakes use a separate, versioned store. Never submit them as a service balance.
export const JOURNAL_KEY = 'tower-dream-v1';
export const ITEMS = [
  {
    id: 'shield',
    name: '泡泡护盾',
    price: 130,
    icon: 'shield',
    description: '挡住一次红刺，弹回空中',
  },
  {
    id: 'feather',
    name: '轻盈羽毛',
    price: 80,
    icon: 'feather',
    description: '开场缓降，留时间找缺口',
  },
  { id: 'time', name: '时光沙漏', price: 110, icon: 'time', description: '本局每次刹车多停一会儿' },
  {
    id: 'magnet',
    name: '星星磁铁',
    price: 95,
    icon: 'magnet',
    description: '每穿一层多收一份金币',
  },
  {
    id: 'spring',
    name: '弹跳星星',
    price: 65,
    icon: 'star',
    description: '首次云跃后再送一次云跃',
  },
  { id: 'chime', name: '备用风铃', price: 75, icon: 'bell', description: '首次刹车结束后立即补满' },
] as const;
export type Item = (typeof ITEMS)[number]['id'];
export const item = (id: string) => ITEMS.find((it) => it.id === id);
export type Prize = { coins?: number; item?: Item; count?: number };
export const PRIZES: Prize[] = [
  { coins: 120 },
  { item: 'feather', count: 2 },
  { item: 'shield' },
  { coins: 300 },
  { item: 'magnet' },
  { item: 'time' },
];
export const SPIN_COST = 120;
export const VIDEO_COINS = 160;
export const MAIL = [
  {
    id: 'arrival',
    title: '寄给新朋友的信',
    text: '风铃响了！这片云以后留给你。',
    prize: { coins: 360, item: 'feather', count: 2 },
  },
  {
    id: 'cloud-v4',
    title: '云塔焕新 · 更新补偿',
    text: '谢谢你等我们缝好新云朵。',
    prize: { coins: 500, item: 'shield' },
  },
] as const;
export const prizeName = (p: Prize) =>
  [p.coins ? p.coins + ' 金币' : '', p.item ? item(p.item)!.name + ' ×' + (p.count || 1) : '']
    .filter(Boolean)
    .join(' · ');
export const metrics = () => ({ floors: 0, bells: 0, rounds: 0, wins: 0, seconds: 0 });
type Metric = keyof ReturnType<typeof metrics>;
export type Task = { id: string; name: string; stat: Metric; target: number; prize: Prize };
export const TASKS: Record<string, Task[]> = {
  day: [
    { id: 'day1', name: '穿过 15 层', stat: 'floors', target: 15, prize: { coins: 110 } },
    { id: 'day2', name: '收集 5 枚金铃', stat: 'bells', target: 5, prize: { coins: 130 } },
    {
      id: 'day3',
      name: '完成 1 关',
      stat: 'wins',
      target: 1,
      prize: { coins: 180, item: 'spring' },
    },
  ],
  week: [
    { id: 'week1', name: '穿过 160 层', stat: 'floors', target: 160, prize: { coins: 450 } },
    {
      id: 'week2',
      name: '收集 50 枚金铃',
      stat: 'bells',
      target: 50,
      prize: { coins: 520, item: 'time' },
    },
    {
      id: 'week3',
      name: '完成 6 关',
      stat: 'wins',
      target: 6,
      prize: { coins: 650, item: 'magnet' },
    },
  ],
  all: [
    {
      id: 'mile1',
      name: '第一次穿过终点',
      stat: 'wins',
      target: 1,
      prize: { coins: 380, item: 'chime' },
    },
    {
      id: 'mile2',
      name: '陪我飞满 5 分钟',
      stat: 'seconds',
      target: 300,
      prize: { coins: 580, item: 'shield' },
    },
    {
      id: 'mile3',
      name: '一起穿过 1000 层',
      stat: 'floors',
      target: 1000,
      prize: { coins: 1280, item: 'magnet' },
    },
  ],
};
type Stats = ReturnType<typeof metrics>;
type Bucket = { stats: Stats; claimed: string[] };
const bucket = (): Bucket => ({ stats: metrics(), claimed: [] });
type Entry = { day: number; label: string; delta: number; detail: string };
export type Journal = {
  version: 1;
  revision: number;
  coins: number;
  xp: number;
  actor: string;
  friends: string[];
  items: Record<string, number>;
  bond: Record<string, number>;
  mail: string[];
  day: number;
  week: number;
  signed: number;
  streak: number;
  spins: number;
  video: boolean;
  dayStats: Bucket;
  weekStats: Bucket;
  allStats: Bucket;
  draws: Entry[];
  ledger: Entry[];
  settled: string[];
  guides: string[];
  dye: string;
  music: boolean;
  vibrate: boolean;
  reverse: boolean;
  theme: string;
  transition: boolean;
};
const integer = (v: unknown, max = 99999999) =>
  typeof v === 'number' && Number.isSafeInteger(v) && v > 0 ? Math.min(max, v) : 0;
const known = (arr: unknown, ids: string[]) =>
  ids.filter((id) => Array.isArray(arr) && arr.includes(id));
const strings = (v: unknown, n: number): string[] =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.length <= 96).slice(0, n) : [];
const entries = (v: unknown, n: number): Entry[] =>
  Array.isArray(v)
    ? v
        .filter(
          (x) =>
            x &&
            Number.isInteger(x.day) &&
            Number.isInteger(x.delta) &&
            typeof x.label === 'string' &&
            typeof x.detail === 'string',
        )
        .slice(0, n)
    : [];
function restoreBucket(v: Bucket | undefined, period: string) {
  const b = bucket();
  for (const k of Object.keys(b.stats) as Metric[]) b.stats[k] = integer(v?.stats?.[k]);
  b.claimed = known(
    v?.claimed,
    TASKS[period].map((x) => x.id),
  );
  return b;
}
// CST days, with Monday as the start of a weekly task. Rolling a clock backwards cannot reopen gifts.
export const today = (ms = Date.now()) => Math.floor((ms + 28800000) / 86400000);
export const weekOf = (day: number) => Math.floor((day + 3) / 7);
export const calendar = (day: number) => new Date(day * 86400000).toISOString().slice(5, 10);
export function advance(j: Journal, day: number) {
  if (day <= j.day) return;
  j.day = day;
  j.spins = 0;
  j.video = false;
  j.dayStats = bucket();
  if (j.signed !== day - 1) j.streak = 0;
  if (weekOf(day) > j.week) {
    j.week = weekOf(day);
    j.weekStats = bucket();
  }
}
export function readJournal(raw: string | null, day = today(), legacyDye = 'mint'): Journal {
  const old: Partial<Journal> = raw ? JSON.parse(raw) : {};
  if (
    raw &&
    (!old || old.version !== 1 || !Number.isSafeInteger(old.revision) || old.revision! < 0)
  )
    throw Error('Unknown keepsake format');
  const ids = FRIENDS.map((f) => f.id),
    owned = known(old.friends, ids.slice(1)),
    saved = integer(old.day, 365000);
  const friends = [ids[0], ...owned];
  const j: Journal = {
    version: 1,
    revision: integer(old.revision, Number.MAX_SAFE_INTEGER),
    coins: integer(old.coins),
    xp: integer(old.xp),
    actor: old.actor && friends.includes(old.actor) ? old.actor : ids[0],
    friends,
    items: Object.fromEntries(ITEMS.map((it) => [it.id, integer(old.items?.[it.id], 9999)])),
    bond: Object.fromEntries(ids.map((id) => [id, integer(old.bond?.[id])])),
    day: saved,
    week: weekOf(saved),
    signed: integer(old.signed, 365000),
    streak: integer(old.streak, 99999),
    spins: integer(old.spins, 2),
    video: old.video === true,
    dayStats: restoreBucket(old.dayStats, 'day'),
    weekStats: restoreBucket(old.weekStats, 'week'),
    allStats: restoreBucket(old.allStats, 'all'),
    mail: known(
      old.mail,
      MAIL.map((m) => m.id),
    ),
    draws: entries(old.draws, 8),
    ledger: entries(old.ledger, 20),
    settled: strings(old.settled, 24),
    guides: strings(old.guides, 96),
    dye: ['mint', 'ice', 'amber', 'natural'].includes(old.dye || '')
      ? old.dye!
      : legacyDye === 'mint'
        ? 'natural'
        : legacyDye,
    music: old.music !== false,
    vibrate: old.vibrate !== false,
    reverse: old.reverse === true,
    theme: old.theme === 'peach' ? 'peach' : 'lilac',
    transition: old.transition !== false,
  };
  advance(j, day);
  return j;
}

export function level(xp: number) {
  // The first level takes a good short run. Later levels require several trips.
  const n = Math.min(49, Math.floor(Math.sqrt(64 + xp / 9) - 8));
  const start = 9 * n * (n + 16),
    next = 9 * (n + 1) * (n + 17);
  return {
    value: 1 + n,
    earned: xp - start,
    need: next - start,
    fraction: n === 49 ? 1 : (xp - start) / (next - start),
  };
}
export function benefits(j: Journal, id = j.actor) {
  return boosts(level(j.xp).value, level(j.bond[id] || 0).value, j.allStats.stats.seconds);
}
function boosts(lv: number, bond: number, seconds: number) {
  return {
    lv,
    bond,
    bonus: Math.min(30, lv - 1 + Math.floor(seconds / 600)),
    feather: 5 + Math.min(5, Math.floor((bond - 1) / 2)),
    time: Math.min(0.8, 0.35 + Math.floor((bond - 1) / 3) * 0.05),
    magnet: 4 + Math.min(3, Math.floor((bond - 1) / 4)),
  };
}
// Derive the next milestone from the very same rules used in flight, including the caps.
export function milestones(j: Journal) {
  const { lv, bond } = benefits(j);
  const seconds = j.allStats.stats.seconds;
  return (['feather', 'time', 'magnet'] as const).map((key) => {
    const fmt = (value: number) =>
      key === 'feather'
        ? value + ' 秒'
        : key === 'time'
          ? '+' + value.toFixed(2) + ' 秒'
          : '每层 +' + value;
    const value = boosts(lv, bond, seconds)[key];
    let next = '已到上限';
    for (let n = bond + 1; n <= 50; n++) {
      const upgraded = boosts(lv, n, seconds)[key];
      if (upgraded > value) {
        next = 'Lv.' + n + '  ' + fmt(upgraded);
        break;
      }
    }
    return { item: item(key)!, current: fmt(value), next };
  });
}
export function itemEffect(j: Journal, id: string) {
  const b = benefits(j);
  if (id === 'feather') return '开场缓降 ' + b.feather + ' 秒';
  if (id === 'time') return '每次刹车延长 ' + b.time.toFixed(2) + ' 秒';
  if (id === 'magnet') return '每穿一层额外 +' + b.magnet + ' 金币';
  return item(id)?.description || '';
}
export const checkInAmount = (j: Journal) => 160 + Math.min(6, j.streak) * 30;
export const taskBook = (j: Journal, period: string) =>
  period === 'day' ? j.dayStats : period === 'week' ? j.weekStats : j.allStats;
export function claimable(j: Journal) {
  return (
    j.signed < j.day ||
    Object.keys(TASKS).some((k) =>
      TASKS[k].some((t) => {
        const b = taskBook(j, k);
        return !b.claimed.includes(t.id) && b.stats[t.stat] >= t.target;
      }),
    )
  );
}
function credit(j: Journal, label: string, prize: Prize, cost = 0) {
  if (j.coins < cost) throw Error('金币不够，先去完成心愿吧');
  const delta = (prize.coins || 0) - cost;
  j.coins += delta;
  if (prize.item) j.items[prize.item] = Math.min(9999, j.items[prize.item] + (prize.count || 1));
  const entry = { day: j.day, label, delta, detail: prizeName(prize) };
  j.ledger = [entry, ...j.ledger.slice(0, 19)];
  return entry;
}
export type Intent =
  | { type: 'buy' | 'wear' | 'mail' | 'use' | 'task' | 'guide' | 'dye'; id: string }
  | { type: 'checkin' | 'resetGuides' }
  | { type: 'spin'; paid: boolean; day: number }
  | { type: 'video'; day: number }
  | { type: 'toggle'; field: 'reverse' | 'vibrate' | 'music' | 'theme' | 'transition' };
export function transact(j: Journal, intent: Intent, random = Math.random) {
  switch (intent.type) {
    case 'guide':
      if (!j.guides.includes(intent.id)) j.guides.push(intent.id);
      return '';
    case 'resetGuides':
      j.guides = [];
      return '重新开启提示';
    case 'toggle':
      if (intent.field === 'theme') j.theme = j.theme === 'lilac' ? 'peach' : 'lilac';
      else j[intent.field] = !j[intent.field];
      return '';
    case 'dye':
      if (!['natural', 'mint', 'amber', 'ice'].includes(intent.id)) throw Error('请选择围巾');
      j.dye = intent.id;
      return '围巾已换好';
    case 'buy': {
      const f = FRIENDS.find((a) => a.id === intent.id),
        it = item(intent.id);
      if (f && !j.friends.includes(f.id)) {
        credit(j, '伙伴 · ' + f.name, {}, f.price);
        j.friends.push(f.id);
        return f.name + ' 加入啦！点「一起出发」换上';
      }
      if (!it) throw Error('这位伙伴已经在家啦');
      if (j.items[it.id] >= 9999) throw Error('行囊满啦');
      credit(j, '商店', { item: it.id }, it.price);
      return it.name + ' 已放入行囊';
    }
    case 'wear': {
      if (!j.friends.includes(intent.id)) throw Error('请先解锁伙伴');
      j.actor = intent.id;
      return companion(j.actor).greeting;
    }
    case 'use': {
      const it = item(intent.id);
      if (!it || !j.items[it.id]) throw Error('行囊里没有这件补给');
      j.items[it.id]--;
      return it.name + ' 已启用';
    }
    case 'mail': {
      const letter = MAIL.find((m) => m.id === intent.id);
      if (!letter || j.mail.includes(intent.id)) throw Error('信里的礼物已领过');
      j.mail.push(intent.id);
      return credit(j, '云朵信箱', letter.prize).detail;
    }
    case 'task': {
      for (const k of Object.keys(TASKS)) {
        const t = TASKS[k].find((a) => a.id === intent.id);
        if (!t) continue;
        const b = taskBook(j, k);
        if (b.claimed.includes(t.id) || b.stats[t.stat] < t.target) break;
        b.claimed.push(t.id);
        return credit(j, '心愿达成', t.prize).detail;
      }
      throw Error('这个心愿暂时不能领取');
    }
    case 'checkin': {
      if (j.signed >= j.day) throw Error('今天已经签到');
      const coins = checkInAmount(j);
      j.signed = j.day;
      j.streak++;
      return credit(j, '每日签到', { coins }).detail;
    }
    case 'video': {
      if (intent.day !== j.day || j.video) throw Error('请重新查看今日补给');
      j.video = true;
      return credit(j, '云朵补给', { coins: VIDEO_COINS }).detail;
    }
    case 'spin': {
      if (intent.day !== j.day || j.spins >= 2 || intent.paid !== (j.spins === 1))
        throw Error('请重新查看抽奖次数');
      const roll = random();
      if (!(roll >= 0 && roll < 1)) throw Error('转盘暂时休息');
      const index = Math.floor(roll * PRIZES.length);
      const entry = credit(
        j,
        intent.paid ? '金币加转' : '免费转盘',
        PRIZES[index],
        intent.paid ? SPIN_COST : 0,
      );
      j.draws = [entry, ...j.draws.slice(0, 7)];
      j.spins++;
      return entry.detail;
    }
  }
}
export type Journey = {
  id: string;
  passed: number;
  bells: number;
  seconds: number;
  counted: boolean;
  aid: string;
  actor: string;
};
export function journey(id: string, aid = '', actor = ''): Journey {
  return { id, passed: 0, bells: 0, seconds: 0, counted: false, aid, actor };
}
type Result = {
  passes: number;
  bells: number;
  elapsed: number;
  continued: boolean;
  status: string;
};
export function settle(j: Journal, trip: Journey, s: Result) {
  const key = trip.id + (s.continued ? '/2' : '/1');
  if (j.settled.includes(key) || !['won', 'lost'].includes(s.status)) throw Error('这段旅程已记下');
  // Continue only pays for new floors, never re-awards the first leg or counts a second round.
  const floors = integer(s.passes - trip.passed),
    bells = integer(s.bells - trip.bells);
  const seconds = Math.min(integer(Math.floor(s.elapsed) - trip.seconds), floors * 8 + 4);
  const wins = Number(s.status === 'won'),
    rounds = Number(!trip.counted);
  const actor = trip.actor || j.actor;
  const b = benefits(j, actor);
  const raw = floors * 4 + bells * 3 + wins * 74;
  const coins =
    Math.floor(raw * (1 + b.bonus / 100)) + (trip.aid === 'magnet' ? floors * b.magnet : 0);
  const xp = floors * 4 + bells * 2 + seconds + wins * 55;
  j.settled = [key, ...j.settled.slice(0, 23)];
  for (const bucket of [j.dayStats, j.weekStats, j.allStats]) {
    const stats = bucket.stats;
    stats.floors += floors;
    stats.bells += bells;
    stats.wins += wins;
    stats.rounds += rounds;
    stats.seconds += seconds;
  }
  j.xp += xp;
  j.bond[actor] += xp;
  if (coins) credit(j, wins ? '穿云成功' : '沿途收集', { coins });
  const levels = level(j.xp).value - b.lv;
  const bonus: Prize =
    levels > 0
      ? { coins: levels * 100, item: ITEMS[(b.lv - 1) % ITEMS.length].id, count: levels }
      : {};
  if (levels > 0) credit(j, '等级礼物', bonus);
  return {
    coins,
    xp,
    bonus,
    levels,
    trip: {
      ...trip,
      passed: s.passes,
      bells: s.bells,
      seconds: Math.floor(s.elapsed),
      counted: true,
    },
  };
}
