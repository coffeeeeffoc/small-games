// Single source of truth for the local journal and the club wallet transaction.
// Only the host can credit a settled run. No prices, stats or prizes come from a client.
export const HEROES = [
  {
    id: 'fox',
    name: '赤狐',
    role: '云途邮使',
    skill: '逐日',
    cost: 24,
    cd: 7,
    detail: '御风冲刺 1.4 秒，越过断崖并穿透赤晶。',
    bonus: {},
    price: 0,
    level: 1,
    icon: 0,
  },
  {
    id: 'hare',
    name: '雪兔',
    role: '霜月舞者',
    skill: '踏月',
    cost: 15,
    cd: 5,
    detail: '借月光再次跃起，空中也能用。跳跃消耗更低。',
    bonus: { jumpCost: -5, airTime: 0.12 },
    price: 160,
    level: 4,
    icon: 15,
  },
  {
    id: 'deer',
    name: '灵鹿',
    role: '森之守望',
    skill: '回春',
    cost: 22,
    cd: 10,
    detail: '恢复 32 点生命，接下来 3 秒抵御碰撞。仍须跳过断崖。',
    bonus: { health: 20, regen: 0.75 },
    price: 320,
    level: 8,
    icon: 3,
  },
  {
    id: 'cat',
    name: '夜猫',
    role: '星河旅人',
    skill: '星隐',
    cost: 30,
    cd: 9,
    detail: '化作星影 2.2 秒，无视断崖和碰撞，吸引远处星光。',
    bonus: { energy: 15, magnet: 0.25 },
    price: 500,
    level: 12,
    icon: 14,
  },
];
export const GEAR = [
  {
    id: 'bracer',
    slot: '护臂',
    name: '翡翠护臂',
    icon: 7,
    price: 60,
    detail: '常驻减伤 10%，撞上赤晶时再减 8%。',
  },
  {
    id: 'helmet',
    slot: '头盔',
    name: '飞羽头盔',
    icon: 6,
    price: 100,
    detail: '常驻减伤 12%，撞门或落石再减 10%。',
  },
  {
    id: 'angel',
    slot: '守护',
    name: '守护天使',
    icon: 8,
    price: 260,
    detail: '每局可从坠落或致命伤中复活一次，恢复一半生命。',
  },
];
export const RUNES = [
  { id: 'heart', name: '红莲', stat: 'health', gain: 6, icon: 9 },
  { id: 'spring', name: '青泉', stat: 'regen', gain: 0.4, icon: 3 },
  { id: 'ocean', name: '沧海', stat: 'energy', gain: 7, icon: 10 },
  { id: 'wind', name: '流风', stat: 'recharge', gain: 1.5, icon: 15 },
  { id: 'moon', name: '弦月', stat: 'cooldown', gain: 0.04, icon: 14 },
  { id: 'sun', name: '朝阳', stat: 'armor', gain: 0.025, icon: 13 },
];
export const GRADES = ['微光', '流萤', '星辉', '月华', '日冕'];
export const TREES = [
  {
    name: '乘风',
    color: '#ff9362',
    nodes: [
      ['轻身', 'jumpCost', -2, 15],
      ['扶摇', 'airTime', 0.06, 6],
      ['破晓', 'sprint', 2, 0],
      ['逐光', 'cooldown', 0.06, 13],
    ],
  },
  {
    name: '长生',
    color: '#83f2c1',
    nodes: [
      ['生机', 'health', 8, 9],
      ['新芽', 'regen', 0.5, 3],
      ['叶甲', 'armor', 0.03, 7],
      ['灵泉', 'healOnRing', 5, 10],
    ],
  },
  {
    name: '星澜',
    color: '#96cdff',
    nodes: [
      ['潮汐', 'energy', 10, 10],
      ['回响', 'recharge', 2, 2],
      ['引星', 'magnet', 0.12, 13],
      ['夜航', 'starEnergy', 0.5, 14],
    ],
  },
];
export const NODES = TREES.flatMap((branch, tree) =>
  branch.nodes.map(([name, stat, gain, icon], tier) => ({
    id: 't' + tree + tier,
    name,
    tree,
    tier,
    stat,
    gain,
    icon,
    max: 3,
  })),
);
export const STATS = {
  health: '生命上限',
  energy: '能量上限',
  regen: '每秒回血',
  recharge: '每秒回能',
  armor: '基础减伤',
  jumpCost: '起跳消耗',
  airTime: '滞空时间',
  cooldown: '技能冷却缩减',
  sprint: '冲刺速度',
  magnet: '吸星范围',
  healOnRing: '穿环回血',
  starEnergy: '拾星回能',
};
export function statLabel(stat, value, plus = false) {
  const pct = ['armor', 'cooldown'].includes(stat);
  return (
    STATS[stat] +
    ' ' +
    (plus && value > 0 ? '+' : '') +
    Number((value * (pct ? 100 : 1)).toFixed(2)) +
    (pct
      ? '%'
      : stat === 'airTime'
        ? ' 秒'
        : stat === 'sprint'
          ? ' m/s'
          : stat === 'magnet'
            ? ' m'
            : '')
  );
}
const appearance = [
  ['moonboard', '皮肤', '月白流金', 70, 14, '滑板覆上月白釉，衣摆变成银蓝色。'],
  ['portrait', '头像', '绯狐面具', 30, 0, '将个人名片头像换成绯狐面具。'],
  ['laurel', '装饰', '月桂冠', 45, 3, '头像外装饰金色星桂。'],
  ['tea-stickers', '表情', '风铃寄语', 20, 12, '七天内可在大厅和私信发送三种云端表情。', 7],
  ['chime', '音效', '玉铃清音', 45, 10, '拾星时响起更高的清亮铃音。'],
  ['ice-spark', '特效', '晴雪流萤', 50, 2, '滑行时拖出冰蓝闪光。'],
  ['night', '主题', '星海夜航', 90, 14, '夜空笼罩驿站与首页，控件点亮月紫色。'],
  ['jade', '主题', '青岚仙境', 90, 3, '驿站和首页换上叠瀑与松石青。'],
  ['slide', '转场', '风卷入画', 35, 15, '翻页时从右侧滑入。'],
  ['dissolve', '转场', '云雾渐显', 25, 8, '翻页时让新场景渐渐显现。'],
].map(([id, slot, name, price, icon, detail, days]) => ({
  id,
  slot,
  name,
  price,
  icon,
  detail,
  days,
}));
export const GOODS = [
  ...GEAR,
  ...HEROES.slice(1).map((h) => ({ ...h, slot: '英雄' })),
  ...RUNES.map((r) => ({
    ...r,
    slot: '碎片',
    price: 20,
    name: r.name + '碎片',
    detail: '获得 2 枚微光碎片。' + statLabel(r.stat, r.gain, true),
  })),
  ...appearance,
];
export const itemById = (id) => GOODS.find((item) => item.id === id);
const dayMs = 86400000;
export function dayKey(at) {
  return new Date(at + 8 * 3600000).toISOString().slice(0, 10);
}
export function weekKey(at) {
  return dayKey(at - ((new Date(at + 8 * 3600000).getUTCDay() + 6) % 7) * dayMs);
}
export const xpFor = (level) => (level - 1) * (60 + level * 10);
export function levelOf(w) {
  let level = 1;
  while (level < 40 && w.xp >= xpFor(level + 1)) level++;
  return level;
}
export const availablePoints = (w) =>
  Math.min(24, levelOf(w) + 1) - NODES.reduce((n, t) => n + (w.talents[t.id] || 0), 0);
export const runeKey = (r, rank) => r.id + '-' + rank;
export const heroFor = (w) => HEROES.find((h) => h.id === w.equipped.英雄) ?? HEROES[0];
export function owns(w, id, now) {
  if (id === 'fox') return true;
  const item = itemById(id);
  return (
    !!item &&
    (w.owned.includes(id) || (item.level && levelOf(w) >= item.level)) &&
    (!item.days || w.expires[id] > now)
  );
}
export function wearing(w, now) {
  return Object.fromEntries(
    Object.entries(w.equipped).filter(
      ([slot, id]) => itemById(id)?.slot === slot && owns(w, id, now),
    ),
  );
}
function emptyLog() {
  return { plays: 0, clears: 0, stars: 0, jumps: 0, metres: 0, skills: 0, claims: [] };
}
export function freshWallet() {
  return {
    version: 1,
    balance: 60,
    games: 0,
    xp: 0,
    owned: [],
    equipped: {},
    expires: {},
    receipts: [],
    lastSign: '',
    lastDraw: '',
    paidSpins: 0,
    recentDraws: [],
    fragments: { 'heart-0': 3, 'wind-0': 1 },
    sockets: [],
    talents: {},
    daily: emptyLog(),
    weekly: emptyLog(),
    career: emptyLog(),
    clears: [],
    best: {},
    lastDay: '',
    week: '',
    bonusDay: '',
    bonusCount: 0,
  };
}
const validCount = (n) => Number.isSafeInteger(n) && n >= 0;
export function restoreWallet(source) {
  if (!source || source.version !== 1) return freshWallet();
  const w = freshWallet();
  for (const key of ['balance', 'games', 'xp', 'paidSpins', 'bonusCount'])
    if (validCount(source[key])) w[key] = source[key];
  for (const key of ['lastDay', 'lastSign', 'lastDraw', 'week', 'bonusDay'])
    if (typeof source[key] === 'string') w[key] = source[key];
  for (const key of ['owned', 'receipts', 'clears'])
    if (Array.isArray(source[key]))
      w[key] = [...new Set(source[key].filter((i) => typeof i === 'string'))];
  for (const [id, n] of Object.entries(source.best ?? {}))
    if (validCount(n) && /^[a-z]+$/.test(id)) w.best[id] = n;
  if (Array.isArray(source.recentDraws))
    w.recentDraws = source.recentDraws
      .filter((p) => p && validCount(p.index) && p.index < 8)
      .slice(0, 12);
  for (const item of GOODS) {
    if (item.days && validCount(source.expires?.[item.id]))
      w.expires[item.id] = source.expires[item.id];
    if (item.slot !== '碎片' && source.equipped?.[item.slot] === item.id && owns(w, item.id, 0))
      w.equipped[item.slot] = item.id;
  }
  w.fragments = {};
  for (const r of RUNES)
    for (let i = 0; i < GRADES.length; i++) {
      const k = runeKey(r, i),
        n = source.fragments?.[k];
      if (validCount(n) && n) w.fragments[k] = n;
      if (
        n &&
        w.fragments[k] &&
        source.sockets?.includes?.(k) &&
        w.sockets.length < 3 &&
        !w.sockets.some((s) => s.startsWith(r.id + '-'))
      )
        w.sockets.push(k);
    }
  for (const node of NODES) {
    const n = source.talents?.[node.id];
    if (validCount(n) && n && n <= node.max && n <= availablePoints(w) && unlockedNode(w, node))
      w.talents[node.id] = n;
  }
  for (const k of ['daily', 'weekly', 'career']) {
    for (const stat of Object.keys(w[k]))
      if (validCount(source[k]?.[stat]) && stat !== 'claims') w[k][stat] = source[k][stat];
    if (Array.isArray(source[k]?.claims))
      w[k].claims = source[k].claims.filter((id) => TASKS.some((t) => t.id === id));
  }
  return w;
}
export function attributes(w = freshWallet()) {
  const hero = heroFor(w),
    level = levelOf(w);
  const a = {
    hero: hero.id,
    health: 100 + 2 * (level - 1),
    energy: 100 + Math.floor(level / 2),
    regen: 1.5,
    recharge: 16,
    armor: 0,
    jumpCost: 18,
    airTime: 1.02,
    cooldown: 0,
    sprint: 13,
    magnet: 0,
    healOnRing: 0,
    starEnergy: 0,
    bracer: !!w.equipped.护臂,
    helmet: !!w.equipped.头盔,
    angel: !!w.equipped.守护,
  };
  if (a.helmet) a.armor += 0.12;
  if (a.bracer) a.armor += 0.1;
  for (const [stat, n] of Object.entries(hero.bonus)) a[stat] += n;
  for (const node of NODES) a[node.stat] += (w.talents[node.id] || 0) * node.gain;
  for (const key of w.sockets) {
    const [id, rank] = key.split('-'),
      r = RUNES.find((item) => item.id === id);
    a[r.stat] += (1 + Number(rank)) * r.gain;
  }
  return a;
}
export function unlockedNode(w, node) {
  return !node.tier || (w.talents['t' + node.tree + (node.tier - 1)] || 0) > 0;
}
export const TASKS = [
  ['daily', '初次启程', 'plays', 1, 15, 'heart-0'],
  ['daily', '踏过云隙', 'jumps', 4, 25, 'wind-0'],
  ['daily', '星光满袋', 'stars', 30, 35, 'moon-0'],
  ['weekly', '风的足迹', 'metres', 3500, 80, 'ocean-1'],
  ['weekly', '星辉织梦', 'skills', 15, 80, 'sun-1'],
  ['weekly', '穿越群山', 'clears', 5, 120, 'spring-2'],
  ['career', '小小邮使', 'stars', 10, 30, 'ocean-0'],
  ['career', '乘风者', 'jumps', 50, 100, 'moon-1'],
  ['career', '十境过客', 'metres', 10000, 180, 'wind-2'],
  ['career', '梦境引路人', 'clears', 30, 350, 'heart-3'],
].map(([period, name, stat, target, coins, fragment]) => ({
  id: period + '-' + stat,
  period,
  name,
  stat,
  target,
  coins,
  fragment,
}));
export const PRIZES = [
  ['15 金币', 11, 21, 15],
  ['红莲 · 微光', 9, 16, 'heart-0'],
  ['35 金币', 11, 14, 35],
  ['流风 · 流萤', 15, 9, 'wind-1'],
  ['20 金币', 11, 20, 20],
  ['弦月 · 流萤', 14, 8, 'moon-1'],
  ['100 金币', 11, 5, 100],
  ['沧海 · 星辉', 10, 7, 'ocean-2'],
].map(([name, icon, percent, reward]) => ({ name, icon, percent, reward }));
export const SPIN_COST = 30,
  MAX_PAID_SPINS = 3;
export function refreshPeriods(w, at) {
  const day = dayKey(at),
    week = weekKey(at);
  if (w.lastDay > day) return false;
  if (w.lastDay !== day) {
    w.daily = emptyLog();
    w.lastDay = day;
  }
  if (w.week !== week) {
    w.weekly = emptyLog();
    w.week = week;
  }
  return true;
}
function grant(w, reward, n = 1) {
  if (typeof reward === 'number') w.balance += reward;
  else w.fragments[reward] = (w.fragments[reward] || 0) + n;
}
export function shardName(key) {
  const [id, rank] = key.split('-');
  return RUNES.find((r) => r.id === id)?.name + ' · ' + GRADES[rank];
}
export function rewardRun(w, run, at) {
  // Valid play requires a real obstacle or a collection milestone beyond the idle line.
  if (run.practice || run.status === 'playing' || !run.clearedGaps || !refreshPeriods(w, at))
    return null;
  const win = run.status === 'complete',
    id = run.route.id;
  const first = win && !w.clears.includes(id);
  if (first) w.clears.push(id);
  w.best[id] = Math.max(w.best[id] || 0, Math.floor(run.d) + run.points);
  const coins =
    Math.min(95, 4 + Math.floor(run.stars / 5) + Math.floor(run.d / 140)) +
    (first ? 60 : win ? 12 : 0);
  const xp =
    Math.min(380, 10 + Math.floor(run.stars / 2) + Math.floor(run.d / 22)) + (win ? 65 : 0);
  const before = levelOf(w);
  w.xp += xp;
  w.balance += coins;
  w.games++;
  const level = levelOf(w);
  for (let i = before + 1; i <= level; i++) {
    w.balance += 30;
    grant(w, runeKey(RUNES[(i - 2) % RUNES.length], Math.min(3, Math.floor(i / 6))));
  }
  const fragment = runeKey(RUNES[run.seed % RUNES.length], Math.min(2, Math.floor(run.d / 1500)));
  if (run.stars >= 8 || win) grant(w, fragment);
  for (const period of ['daily', 'weekly', 'career']) {
    const log = w[period];
    log.plays++;
    log.clears += Number(win);
    log.stars += run.stars;
    log.metres += Math.floor(run.d);
    log.jumps += run.jumps;
    log.skills += run.skills;
  }
  return {
    coins: coins + (level - before) * 30,
    xp,
    level,
    levelUp: level > before,
    first,
    bonusUntil: at + 900000,
    fragment: run.stars >= 8 || win ? fragment : null,
  };
}
export function grantBonus(w, at) {
  if (!refreshPeriods(w, at)) return '请检查日期';
  if (w.bonusDay !== w.lastDay) {
    w.bonusCount = 0;
    w.bonusDay = w.lastDay;
  }
  if (w.bonusCount >= 3) return '今日补给已领完';
  w.bonusCount++;
  w.balance += 20;
  grant(w, 'spring-0');
  return '补给到账 · 20 金币和青泉碎片';
}
export const TRANSACTIONS = [
  'purchase',
  'equip',
  'unequip',
  'sign',
  'draw',
  'drawPaid',
  'task',
  'socket',
  'forge',
  'learn',
  'reset',
];
export function transact(w, action, id, at, random = Math.random) {
  if (!refreshPeriods(w, at)) return '请检查日期';
  const day = w.lastDay;
  if (action === 'sign') {
    if (w.lastSign === day) return '今天已经签过到了';
    w.lastSign = day;
    w.balance += 30;
    grant(w, 'spring-0');
    return '签到成功 · 30 金币和青泉碎片';
  }
  if (action === 'task') {
    const task = TASKS.find((t) => t.id === id);
    if (!task) return '没有这项委托';
    const log = w[task.period];
    if (log.claims.includes(id)) return '奖励已领取';
    if (log[task.stat] < task.target) return '还未达成';
    log.claims.push(id);
    w.balance += task.coins;
    grant(w, task.fragment);
    return '获得 ' + task.coins + ' 金币和' + shardName(task.fragment);
  }
  if (action === 'draw' || action === 'drawPaid') {
    const paid = action === 'drawPaid';
    if (paid !== (w.lastDraw === day)) return paid ? '先用免费次数' : '今天已经转过了';
    if (paid && w.paidSpins >= MAX_PAID_SPINS) return '今日次数已用完';
    if (paid && w.balance < SPIN_COST) return '金币不足';
    let ticket = random() * 100;
    const index = PRIZES.findIndex((p) => (ticket -= p.percent) < 0);
    if (index < 0) return '请重试';
    const prize = PRIZES[index];
    if (paid) w.balance -= SPIN_COST;
    w.lastDraw = day;
    w.paidSpins = paid ? w.paidSpins + 1 : 0;
    w.lastPrize = {
      index,
      day,
      paid,
      coins: typeof prize.reward === 'number' ? prize.reward : 0,
      id: typeof prize.reward === 'string' ? prize.reward : '',
    };
    w.recentDraws = [w.lastPrize, ...w.recentDraws].slice(0, 12);
    grant(w, prize.reward);
    return '获得 ' + prize.name;
  }
  if (action === 'learn') {
    const node = NODES.find((n) => n.id === id);
    if (!node || !unlockedNode(w, node)) return '先点亮相邻的前置星点';
    if (w.talents[id] >= node.max) return '已升满';
    if (!availablePoints(w)) return '升级后获得天赋点，或免费重置';
    w.talents[id] = (w.talents[id] || 0) + 1;
    return node.name + ' · ' + w.talents[id] + ' 级';
  }
  if (action === 'reset') {
    w.talents = {};
    return '天赋点已全部返还';
  }
  if (action === 'socket' || action === 'forge') {
    const rune = RUNES.find((r) => GRADES.some((_, i) => runeKey(r, i) === id));
    if (!rune || !w.fragments[id]) return '还没有这枚碎片';
    const worn = w.sockets.includes(id);
    if (action === 'forge') {
      const rank = Number(id.split('-')[1]);
      if (rank >= GRADES.length - 1) return '已经是最高阶';
      if (w.fragments[id] < 3) return '需要 3 枚同名同阶碎片';
      w.fragments[id] -= 3;
      const next = runeKey(rune, rank + 1);
      grant(w, next);
      if (worn) w.sockets[w.sockets.indexOf(id)] = next;
      return '合成 ' + shardName(next) + (worn ? ' · 已换装' : '');
    }
    if (worn) {
      w.sockets = w.sockets.filter((k) => k !== id);
      return '已卸下 ' + shardName(id);
    }
    const rest = w.sockets.filter((k) => !k.startsWith(rune.id + '-'));
    if (rest.length >= 3) return '已镶满三种符文，请先卸下一枚';
    w.sockets = [...rest, id];
    return '已镶嵌 ' + shardName(id);
  }
  const item = itemById(id);
  if (!item) return '未找到物品';
  if (action === 'purchase') {
    if (owns(w, id, at)) return '已经拥有';
    if (w.balance < item.price) return '金币不足';
    w.balance -= item.price;
    if (item.slot === '碎片') grant(w, runeKey(item, 0), 2);
    else {
      if (!w.owned.includes(id)) w.owned.push(id);
      if (item.days) w.expires[id] = at + item.days * dayMs;
    }
    return '已购入 ' + item.name;
  }
  if (item.slot === '碎片' || !owns(w, id, at)) return '请先获取该物品';
  if (action === 'equip') {
    w.equipped[item.slot] = id;
    return '已装备 ' + item.name;
  }
  if (action === 'unequip' && w.equipped[item.slot] === id) {
    delete w.equipped[item.slot];
    return '已卸下 ' + item.name;
  }
  return '当前无法使用';
}

// The API accepts identifiers, never client-authored effects, quantities or prices.
export function validOrder(action, id) {
  switch (action) {
    case 'sign':
    case 'draw':
    case 'drawPaid':
    case 'reset':
      return id === '';
    case 'learn':
      return NODES.some((n) => n.id === id);
    case 'task':
      return TASKS.some((t) => t.id === id);
    case 'socket':
    case 'forge':
      return RUNES.some((r) => GRADES.some((_, i) => runeKey(r, i) === id));
    case 'purchase':
      return !!itemById(id);
    case 'equip':
    case 'unequip':
      return !!itemById(id) && itemById(id).slot !== '碎片';
    default:
      return false;
  }
}
