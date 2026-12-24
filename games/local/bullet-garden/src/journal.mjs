import { LEVEL_ORDER } from './config.mjs';

export const GOODS = [
  { id: 'ground', group: 'scene', name: '晨露温室', price: 0, color: '#098987', ink: '#064858' },
  { id: 'moon', group: 'scene', name: '月下绣球', price: 120, color: '#686ac0', ink: '#293265' },
  { id: 'rose', group: 'scene', name: '落日蔷薇', price: 120, color: '#c85c71', ink: '#702d45' },
  { id: 'honey', group: 'trail', name: '阳光种子', price: 0, color: '#ffbc23', spark: '#ffffb9' },
  { id: 'ocean', group: 'trail', name: '碧海流星', price: 60, color: '#048edf', spark: '#adfff8' },
  { id: 'orchid', group: 'trail', name: '紫藤花火', price: 60, color: '#973cee', spark: '#ffe5ff' },
  { id: 'daisy', group: 'portrait', name: '白雏菊', price: 0, sprite: 'icon' },
  { id: 'bud', group: 'portrait', name: '捣蛋芽', price: 40, sprite: 'sprout' },
  { id: 'spirit', group: 'portrait', name: '萤火芽灵', price: 80, sprite: 'pet' },
];
export const GOOD = Object.fromEntries(GOODS.map((g) => [g.id, g]));
export const DEFAULTS = { scene: 'ground', trail: 'honey', portrait: 'daisy' };
export const GROUPS = { scene: '战场', trail: '弹道', portrait: '头像' };
export const NAMES = [
  ['晨露', '晴空', '花间', '逐风', '软糖', '晚霞', '星光', '青苔'],
  ['园丁', '旅人', '小鹿', '小队长', '向日葵', '小满', '芽芽', '射手'],
];
export const PRIZES = [10, 20, 10, 40, 10, 20, 10, 80];
export const SPIN_PRICE = 25;
export const TASKS = [
  { id: 'sign', name: '今日签到', scope: 'day', goal: 1, prize: 30, icon: 'coin' },
  { id: 'kills', name: '击退 10 只怪物', scope: 'day', goal: 10, prize: 20, icon: 'contest' },
  { id: 'wins', name: '守护成功 1 次', scope: 'day', goal: 1, prize: 25, icon: 'camp' },
  { id: 'weekly', name: '守护成功 5 次', scope: 'week', goal: 5, prize: 90, icon: 'prize' },
  { id: 'garden', name: '栽种 8 株植物', scope: 'week', goal: 8, prize: 60, icon: 'sunflower' },
  { id: 'first', name: '通过第一关', scope: 'all', goal: 1, prize: 40, icon: 'map' },
  { id: 'route', name: '通过 7 关', scope: 'all', goal: 7, prize: 160, icon: 'map' },
  { id: 'master', name: '全境守护', scope: 'all', goal: 14, prize: 320, icon: 'prize' },
];
const int = (x, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(x) && x > 0 ? Math.min(x, max) : 0;
const list = (x) => (Array.isArray(x) ? x : []);
const score = (x) => ({ kills: int(x?.kills), time: int(x?.time), hp: int(x?.hp, 100) });
const stats = (x) => ({
  wins: int(x?.wins),
  kills: int(x?.kills),
  plants: int(x?.plants),
  games: int(x?.games),
});
const period = (x) => ({
  ...stats(x),
  index: int(x?.index, 1e6),
  claimed: Array.from(new Set(list(x?.claimed).filter((id) => TASKS.some((t) => t.id === id)))),
});
export function createJournal(raw = {}) {
  const data = raw ?? {};
  const owned = GOODS.filter((g) => !g.price || list(data.owned).includes(g.id)).map((g) => g.id);
  const equipped = { ...DEFAULTS };
  for (const group of Object.keys(DEFAULTS)) {
    const id = data.equipped?.[group];
    if (owned.includes(id) && GOOD[id].group === group) equipped[group] = id;
  }
  return {
    number: int(data.number, 99999999),
    name: NAMES.map((words, i) => int(data.name?.[i], words.length - 1)),
    day: period(data.day),
    week: period(data.week),
    all: period(data.all),
    best: Object.fromEntries(
      LEVEL_ORDER.filter((id) => data.best?.[id]).map((id) => [
        id,
        { ...score(data.best[id]), stars: int(data.best[id].stars, 3) },
      ]),
    ),
    spins: int(data.spins, 3),
    history: list(data.history)
      .filter((x) => PRIZES.includes(x?.prize))
      .slice(0, 12)
      .map((x) => ({ prize: x.prize, day: int(x.day, 1e6), paid: x.paid === true })),
    owned,
    equipped,
    daily: data.daily ? score(data.daily) : null,
    duels: int(data.duels),
    wins: int(data.wins),
  };
}
export function nickname(journal) {
  return NAMES.map((words, i) => words[journal.name[i]]).join('');
}
export function dayIndex(now = Date.now()) {
  return Math.floor((now + 8 * 3600000) / 86400000);
}
export function dayLabel(index) {
  return new Date(index * 86400000).toISOString().slice(5, 10);
}
// The campaign is a local save. A clock rollback never reopens yesterday's claims.
export function refresh(j, now = Date.now()) {
  const day = dayIndex(now),
    week = Math.floor((day + 3) / 7);
  if (day > j.day.index) {
    j.day = period({ index: day });
    j.spins = 0;
    j.daily = null;
  }
  if (week > j.week.index) j.week = period({ index: week });
}
export function tasks(p, now = Date.now()) {
  const j = p.journal;
  refresh(j, now);
  return TASKS.map((t) => {
    const value =
      { sign: 1, kills: j.day.kills, wins: j.day.wins, weekly: j.week.wins, garden: j.week.plants }[
        t.id
      ] ?? p.completed.length;
    const claimed = j[t.scope].claimed.includes(t.id);
    return {
      ...t,
      value: Math.min(t.goal, value),
      claimed,
      available: !claimed && value >= t.goal,
    };
  });
}
export function claim(p, id, now = Date.now()) {
  const t = tasks(p, now).find((t) => t.id === id);
  if (!t?.available) return false;
  p.journal[t.scope].claimed.push(id);
  p.coins = Math.min(Number.MAX_SAFE_INTEGER, p.coins + t.prize);
  return t.prize;
}
export function spin(p, request, now = Date.now(), random = Math.random) {
  const j = p.journal;
  refresh(j, now);
  const price = j.spins ? SPIN_PRICE : 0;
  if (
    j.spins >= 3 ||
    request?.index !== j.spins ||
    request?.day !== j.day.index ||
    request.price !== price ||
    p.coins < price
  )
    return false;
  const slot = Math.floor(random() * PRIZES.length),
    prize = PRIZES[slot];
  if (!prize) return false;
  p.coins = Math.min(Number.MAX_SAFE_INTEGER, p.coins - price + prize);
  j.history.unshift({ day: j.day.index, prize, paid: price > 0 });
  j.history.length = Math.min(12, j.history.length);
  j.spins++;
  return { slot, prize, price };
}
export function purchaseGood(p, id) {
  const g = GOODS.find((x) => x.id === id);
  if (!g || p.journal.owned.includes(id) || p.coins < g.price) return false;
  p.coins -= g.price;
  p.journal.owned.push(id);
  p.journal.owned = GOODS.filter((g) => p.journal.owned.includes(g.id)).map((g) => g.id);
  return true;
}
export function equip(p, id) {
  if (!p.journal.owned.includes(id) || !Object.hasOwn(GOOD, id)) return false;
  p.journal.equipped[GOOD[id].group] = id;
  return true;
}
// Called only after the campaign settlement transaction accepts a new run.
export function record(p, s, assisted, now = Date.now()) {
  const j = p.journal;
  refresh(j, now);
  const won = s.phase === 'won';
  for (const group of [j.day, j.week, j.all]) {
    group.games++;
    group.kills += s.kills;
    group.plants += s.stats.plantsGrown;
    if (won) group.wins++;
  }
  const hp = Math.ceil((100 * s.player.hp) / s.player.maxHp);
  const stars = won
    ? 1 + Number(!assisted && hp >= 60) + Number(!assisted && hp >= 60 && !s.stats.damageTaken)
    : 0;
  const run = { kills: s.kills, time: Math.round(1000 * s.time), hp, stars };
  if (won && !assisted) {
    const old = j.best[s.levelId];
    j.best[s.levelId] = old
      ? {
          kills: Math.max(old.kills, s.kills),
          time: Math.min(old.time, run.time),
          hp: Math.max(old.hp, hp),
          stars: Math.max(old.stars, stars),
        }
      : run;
  }
  return run;
}
