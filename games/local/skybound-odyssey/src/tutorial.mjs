import { HEROES, GOODS, xpFor } from './progression.mjs';

export function lesson(run, input, seen, tilt) {
  if (run.practice) return null;
  if (!(seen & 16) && !run.clearedGaps) {
    // Ignore early and rejected taps. Move on to steering during a well-timed jump.
    const gap = run.items.find((o) => o.type === 'gap' && !o.passed);
    if (!(run.air > 0 && gap?.chimed)) {
      const text = run.energy < run.stats.jumpCost ? '松开加速，回能再跳' : '等双铃或「现在起跳」再跳';
      return [16, text, false];
    }
  }
  if (!(seen & 1) && run.d < 165)
    return [1, tilt ? '左右倾斜避晶' : '左右拖动避晶', Math.abs(input.steer) > 0.15];
  if (!(seen & 32) && run.d > 150 && run.d < 225) return [32, '点小圆印施技能', !!input.skill];
  if (!(seen & 8) && run.route.difficulty && run.d > 225 && run.d < 275)
    return [8, '下滑减速穿金门', run.braking];
  if (!(seen & 2) && run.d > 280) return [2, '上滑加速，松手回能', Math.abs(input.throttle) > 0.18];
  if (!(seen & 4) && run.d > 330) return [4, '连收六星，借风提速', run.streak >= 6];
  return null;
}
export const TUNING = [
  { id: 'durable', label: '生命 350' },
  { id: 'recharge', label: '回能 60' },
  { id: 'quick', label: '冷却 1 秒' },
];
export function laboratory(prefs) {
  // Used only in the separate development archive. Never changes formal gear.
  const w = prefs.wallet;
  w.xp = xpFor(40);
  w.balance = 9999;
  w.owned = GOODS.filter((g) => g.slot !== '碎片').map((g) => g.id);
  for (const item of GOODS) {
    if (item.days) w.expires[item.id] = Date.now() + item.days * 86400000;
    if (item.slot === '碎片') for (let i = 0; i < 5; i++) w.fragments[item.id + '-' + i] = 9;
  }
  prefs.completed = ['snowline', 'cloudpass', 'wavecrest', 'dream'];
}
export function testStats(stats, tuning) {
  if (!tuning) return stats;
  const h = HEROES.find((h) => h.id === stats.hero);
  return {
    ...stats,
    health: tuning.durable ? 350 : stats.health,
    recharge: tuning.recharge ? 60 : stats.recharge,
    cooldown: tuning.quick ? Math.min(0.86, 1 - 1 / h.cd) : stats.cooldown,
  };
}

// The compact in-race menu must never pause a shared clock.
export const raceOptions = [
  ['music', '音乐'],
  ['sound', '音效'],
  ['motion', '触感'],
  ['reduced', '减弱动态'],
  ['leftHand', '左手操作'],
  ['tilt', '体感'],
  ['sensitivity', '转向'],
  ['tint', '色调'],
];
const settingsValues = { sensitivity: [0.75, 1, 1.3], tint: ['gold', 'sea', 'rose'] };
const descriptions = { sensitivity: ['柔和', '标准', '灵敏'], tint: ['鎏金', '海蓝', '樱粉'] };
export function optionTitle(prefs, key) {
  const list = settingsValues[key],
    value = prefs[key];
  const name = raceOptions.find((o) => o[0] === key)[1];
  return name + ' · ' + (list ? descriptions[key][list.indexOf(value)] : value ? '开' : '关');
}
export function toggleOption(prefs, key) {
  const list = settingsValues[key];
  prefs[key] = list ? list[(list.indexOf(prefs[key]) + 1) % list.length] : !prefs[key];
}
