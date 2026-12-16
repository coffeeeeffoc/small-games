import { advanceTicks, newRun, pilot, score } from './flight.mjs';
import { clamp, routeById } from './content.mjs';

export const COURSES = ['snowline', 'cloudpass', 'wavecrest'];
export const RIVALS = ['松风', '踏雪', '追星'];
export function standing(r) {
  return {
    d: Math.floor(r.d),
    score: score(r),
    tick: r.tick,
    status: r.status,
    reason: r.reason,
    withdrawn: !!r.withdrawn,
  };
}
// 1 means the first rider won. Finishing always outranks a partial run.
export function compare(a, b) {
  const finished = a.status === 'complete',
    other = b.status === 'complete';
  return Math.sign(
    Number(!!b.withdrawn) - Number(!!a.withdrawn) ||
      Number(finished) - Number(other) ||
      (finished ? b.tick - a.tick : a.d - b.d) ||
      a.score - b.score,
  );
}
export function localRace(route, seed, mode = 'bot', level = 0, first = null) {
  if (!COURSES.includes(route) || !RIVALS[level]) throw Error('请选择竞逐航线');
  const run = newRun(route, seed, { practice: true });
  run.race = { mode, level, first };
  if (mode === 'bot') {
    run.rival = newRun(route, seed, { practice: true });
    run.rival.name = RIVALS[level];
  }
  return run;
}
export function guideRival(r, level, stop) {
  while (r.status === 'playing' && r.tick < stop) {
    if (r.tick % 6 === 0) {
      const cmd = pilot(r);
      const gate = cmd.throttle === -1;
      const phase = (r.seed % 231) * 0.17 + r.d * 0.031;
      cmd.steer = clamp(cmd.steer + Math.cos(phase) * [0.34, 0.19, 0.05][level], -1, 1);
      if (!gate) cmd.throttle = [-0.32, 0.01, 0.4][level] + Math.sin(phase) * 0.14;
      r.command = cmd;
    }
    advanceTicks(r, r.command, Math.min(stop - r.tick, 6 - (r.tick % 6)));
    r.command.jump = false;
    r.events.length = 0;
  }
}
export function updateRace(r) {
  if (r.race?.mode !== 'bot') return;
  guideRival(r.rival, r.race.level, r.tick);
  if (r.status !== 'playing') {
    // Resolve the simulated rival on the same course even when we finish first.
    guideRival(r.rival, r.race.level, 24000);
  }
}
export function raceReport(r) {
  const { first, mode } = r.race;
  const mine = standing(r);
  if (r.race.cancelled)
    return {
      title: '竞逐中止',
      reason: r.race.reason || '房间已关闭，本局不计排名',
      detail: '已滑行 ' + mine.d + ' m',
    };
  if (mode === 'relay' && !first)
    return {
      expression: 0,
      title: '交给下一位旅人',
      reason: '一号旅人 · ' + mine.d + ' m　得分 ' + mine.score,
      pass: true,
    };
  const a = first ?? mine,
    b = first ? mine : standing(r.rival);
  const verdict = compare(a, b);
  const name = r.rival?.name || '旅伴';
  const short = Array.from(name).length > 7 ? Array.from(name).slice(0, 6).join('') + '…' : name;
  const names = first ? ['一号旅人', '二号旅人'] : ['你', short];
  const label = (n) =>
    n.withdrawn
      ? '中途退出'
      : n.status === 'complete'
        ? (n.tick / 120).toFixed(2) + ' 秒'
        : n.d + ' m';
  return {
    expression: verdict === 0 ? 0 : verdict > 0 ? 1 : 2,
    title: verdict === 0 ? '并肩而行' : names[verdict > 0 ? 0 : 1] + '胜出',
    reason: names[0] + ' ' + label(a) + '　·　' + names[1] + ' ' + label(b),
    detail:
      mode === 'online'
        ? r.race.rating?.rated
          ? '积分 +' + r.race.rating.result.score + '　金币 +10'
          : r.race.rating?.reason || '本局未计分'
        : '得分 ' + a.score + ' / ' + b.score + '　' + routeById(r.route.id).name,
  };
}
