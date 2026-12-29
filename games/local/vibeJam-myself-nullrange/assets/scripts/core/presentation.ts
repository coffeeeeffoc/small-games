import type { State } from './rules.ts';
import { rating } from './progress.ts';
import { totalEnemies, RADAR_RANGE, PULSE_RANGE, MISSILE_RANGE } from './content.ts';

export type Insets = { left: number; top: number; right: number; bottom: number };
export const ZERO_INSETS: Insets = { left: 0, top: 0, right: 0, bottom: 0 };
export function logicalInsets(physical: Insets, rotated: boolean, scale: number): Insets {
  const px = (n: number) => (Number.isFinite(n) ? Math.max(0, n) / scale : 0);
  return rotated
    ? {
        left: px(physical.top),
        top: px(physical.right),
        right: px(physical.bottom),
        bottom: px(physical.left),
      }
    : {
        left: px(physical.left),
        top: px(physical.top),
        right: px(physical.right),
        bottom: px(physical.bottom),
      };
}
export function safeBounds(width: number, height: number, web: Insets, native: Insets) {
  const edge = (a: number, b: number, limit: number) => Math.min(limit * 0.25, Math.max(0, a, b));
  const left = edge(web.left, native.left, width) + 18;
  const top = edge(web.top, native.top, height);
  const right = width - edge(web.right, native.right, width) - 18;
  const bottom = height - edge(web.bottom, native.bottom, height) - 8;
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}
// Keep the name and its touch target in the left segment. The action strip can
// use the right segment when all three controls fit beyond a floating menu.
export function splitHeader(leftEnd: number, right: number, menuEnd: number, touch: number) {
  return leftEnd < right && right - menuEnd >= 3 * touch
    ? { leftEnd, rightStart: menuEnd }
    : undefined;
}

export function homeRail(
  left: number,
  right: number,
  touch: number,
  split?: ReturnType<typeof splitHeader>,
) {
  const bar = right - 3 * touch;
  const coinsOnLeft = split && bar - split.rightStart < 79;
  const extra = Math.min(
    44,
    Math.max(
      0,
      coinsOnLeft ? bar - split.rightStart : bar - (split?.rightStart ?? left + 195) - 114,
    ),
  );
  const coinEnd = coinsOnLeft ? split.leftEnd : bar - extra - 6;
  const account = Math.min(195, split && !coinsOnLeft ? split.leftEnd - left : coinEnd - left - 81);
  const coins = Math.max(
    73,
    Math.min(108, coinEnd - (split && !coinsOnLeft ? split.rightStart : left + account)),
  );
  return { account, coinEnd, coins, presence: touch + extra };
}
// Heading-up radar: screen-up is the aircraft's actual forward vector, not world north.
export function radarContacts(s: State, range = RADAR_RANGE) {
  const c = Math.cos(s.player.yaw),
    sn = Math.sin(s.player.yaw);
  return s.enemies
    .filter((e) => e.hp > 0)
    .map((e) => {
      const dx = e.x - s.player.x,
        dz = e.z - s.player.z;
      const right = dx * c + dz * sn,
        forward = dx * sn - dz * c;
      const length = Math.hypot(right, forward);
      const factor = 1 / Math.max(range, length);
      return {
        id: e.id,
        x: right * factor,
        y: -forward * factor,
        distance: length,
        outside: length > range,
      };
    });
}
export function salvageContacts(s: State) {
  const { x, z, yaw } = s.player,
    c = Math.cos(yaw),
    sn = Math.sin(yaw);
  return s.pickups.flatMap((item) => {
    const dx = item.x - x,
      dz = item.z - z;
    if (Math.hypot(dx, dz) > RADAR_RANGE) return [];
    return [
      {
        x: (dx * c + dz * sn) / RADAR_RANGE,
        y: (dz * c - dx * sn) / RADAR_RANGE,
        near: Math.hypot(dx, dz, item.y - s.player.y) < 900,
      },
    ];
  });
}
// Use the wallet receipt as the stop. Never pick a second prize for presentation.
export const SPIN_MS = 2650;
export const PREVIEW_MS = 1100;
// A tap coasts through one complete turn and returns to the same slot.
export function previewAngle(remaining: number, reduced: boolean) {
  const t = 1 - Math.max(0, Math.min(1, remaining / PREVIEW_MS));
  if (reduced) return 0.12 * Math.sin(Math.PI * t);
  return 2 * Math.PI * (1 - (1 - t) ** 2.5);
}
export function wheelAngle(start: number, stop: number, elapsed: number, count = 8) {
  const turn = 2 * Math.PI;
  const delta = ((((-stop * turn) / count - start) % turn) + turn) % turn;
  const t = Math.max(0, Math.min(1, elapsed / SPIN_MS));
  // Integrate a short acceleration and a long coast down to the receipt.
  const ramp = 0.14;
  const travel = t < ramp ? (t * t) / ramp : 1 - (1 - t) ** 2 / (1 - ramp);
  return start + (turn * 4 + delta) * travel;
}
export const missionRating = rating;
export function objectiveText(s: State) {
  const o = s.mission.objective;
  if (o.kind === 'recover')
    return `回收 ${s.recovered}/${o.count} · 波次 ${s.wave + 1}/${s.mission.waves.length}`;
  if (o.kind === 'escort' && s.transport)
    return `护航 ${Math.round((s.transport.travel / s.transport.total) * 100)}% · 运输机 ${Math.ceil((s.transport.hull / o.hull) * 100)}%`;
  if (o.kind === 'elite') {
    const e = s.enemies.find((e) => e.kind === 'elite');
    return `精英 ${s.eliteStage}/3 · ${e ? Math.ceil((e.hp / e.maxHp) * 100) : 0}% ${s.enemies.length > 1 ? '护盾链接' : ''}`;
  }
  if (o.kind === 'intercept') {
    const e = s.enemies.find((e) => e.priority);
    return e
      ? `信标 ${s.wave}/${s.mission.waves.length} · 逃逸 ${Math.round((e.travel / o.escapeDistance) * 100)}%`
      : `信标 ${s.wave + 1}/${s.mission.waves.length} · 剩余护航 ${s.enemies.length}`;
  }
  return `击落 ${s.kills}/${totalEnemies(s.mission)} · 波次 ${s.wave + 1}/${s.mission.waves.length}`;
}
// Replace only the opening wave titles, never a warning or a combat event.
export function campaignNotice(s: State) {
  const wave = s.mission.waves[s.wave];
  if (s.mission.id !== 'dawn-patrol' || !wave) return s.notice;
  const count = `${s.wave + 1}/${s.mission.waves.length}`;
  if (s.notice !== `${count} · ${wave.label}`) return s.notice;
  const tip = ['拖摇杆对准敌机，按住开火', '短点射，松开开火让机炮散热', '瞄准重机，锁定后发射导弹'][s.wave];
  return tip ? `${count} · ${tip}` : s.notice;
}

export const distanceText = (metres: number) =>
  metres >= 1000 ? `${(metres / 1000).toFixed(1)}km` : `${Math.round(metres)}m`;
export function engagementHint(s: State, point: { x: number; y: number; z: number }) {
  if (s.noticeTime > 0) return s.notice;
  const dx = point.x - s.player.x,
    dz = point.z - s.player.z;
  const heading = Math.atan2(dx, -dz) - s.player.yaw;
  if (Math.cos(heading) < 0) return '目标在后方 · 转向追击';
  const range = Math.hypot(dx, point.y - s.player.y, dz);
  return range > MISSILE_RANGE
    ? '超出射程 · 长按加速接近'
    : range > PULSE_RANGE
      ? s.missiles > 0
        ? s.missileCooldown > 0
          ? '导弹冷却 · 保持目标在前方'
          : '导弹射程内 · 对准目标发射'
        : '导弹耗尽 · 接近至1.8km使用机炮'
      : '机炮射程内 · 对准目标开火';
}
export function navigationTarget(s: State) {
  const nearest = (a: { x: number; y: number; z: number }[]) =>
    a.reduce(
      (best, e) =>
        !best ||
        Math.hypot(e.x - s.player.x, e.z - s.player.z) <
          Math.hypot(best.x - s.player.x, best.z - s.player.z)
          ? e
          : best,
      null as { x: number; y: number; z: number } | null,
    );
  if (s.mission.objective.kind === 'recover' && s.pickups.length)
    return { point: nearest(s.pickups)!, label: '回收残骸' };
  const priority = s.enemies.find((e) => e.priority);
  if (priority) {
    const label = s.mission.objective.kind === 'intercept' ? '主目标·信标机' : '对手';
    return { point: priority, label };
  }
  if (s.transport) return { point: s.transport, label: '友方运输机' };
  const e = nearest(s.enemies);
  return e ? { point: e, label: '敌方目标' } : null;
}
