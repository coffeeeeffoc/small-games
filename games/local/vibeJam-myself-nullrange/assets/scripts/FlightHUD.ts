import type { UI } from './UI';
import { DIVE_DROP, DT, distance, lineClear, sightSolution, terrainAlert } from './core/rules';
import type { State } from './core/rules';
import { FLIGHT_CEILING, LEVEL_OFF_HEIGHT, WATER_LEVEL, terrainHeight } from './core/terrain';
import { GATE_RADIUS, gateDistance } from './core/flight-geometry';
import { leadArrow } from './core/presentation';

const ice = '#7beaff',
  white = '#f6fdff',
  amber = '#ffbd57',
  red = '#ff8157',
  ink = '#04202c';
export type Gunsight = { x: number; y: number; visible: boolean; tracked: number; tick: number };
export function projectedAim(u: UI, s: State): Gunsight | null {
  const aim = sightSolution(s),
    point = u.project?.(aim.point);
  if (!point || !Number.isFinite(point.x + point.y)) return null;
  return {
    x: point.x * u.width,
    y: point.y * u.height,
    visible: point.visible,
    tracked: aim.tracked,
    tick: s.tick,
  };
}

export function drawSight(u: UI, s: State, reduced: boolean) {
  const aim = u.gunsight;
  if (!aim || s.status !== 'running') return;
  const { x, y } = aim;
  const color = s.overheated ? red : aim.tracked ? ice : white;
  if (aim.tracked) {
    const cue = leadArrow(
      x,
      y,
      u.width,
      u.height,
      u.safe,
      s.enemies.some((e) => e.telegraph > 0),
    );
    if (cue) {
      u.circle(cue.x, cue.y, 11, '#041a2ee0', ink);
      for (const side of [-1, 1]) {
        u.line(
          cue.x + cue.dx * 6,
          cue.y + cue.dy * 6,
          cue.x - cue.dx * 4 + side * cue.dy * 6,
          cue.y - cue.dy * 4 - side * cue.dx * 6,
          color,
          2.3,
        );
      }
      return;
    }
  }
  if (!aim.visible) return;
  const tracked = s.enemies.find((e) => e.id === aim.tracked);
  const marker = tracked && u.project?.(tracked);
  if (marker?.visible) {
    const dx = marker.x * u.width - x,
      dy = marker.y * u.height - y,
      n = Math.hypot(dx, dy);
    // A short series of dots points back to the tracked aircraft. The
    // missile lock box can be on a different target at the edge of its cone.
    for (let d = 19; d < n - 18; d += 7)
      u.circle(x + (dx * d) / n, y + (dy * d) / n, 1.15, ice, ink, 0.6);
  }
  for (const sign of [-1, 1]) {
    for (const [stroke, w] of [
      [ink, 3.3],
      [color, 1.6],
    ] as const) {
      u.line(x + sign * 5.5, y, x + sign * 12, y, stroke, w);
      u.line(x, y + sign * 5.5, x, y + sign * 12, stroke, w);
    }
  }
  u.circle(x, y, 1.7, color, ink, 1);
  if (!reduced && s.impacts.some((e) => e.kind === 'hit' && s.tick - e.tick < 10))
    for (const a of [-1, 1])
      for (const b of [-1, 1]) u.line(x + a * 5, y + b * 5, x + a * 9, y + b * 9, amber, 2);
}

export function flightData(s: State) {
  const p = s.player;
  const clearance = Math.max(0, p.y - Math.max(WATER_LEVEL, terrainHeight(p.x, p.z)));
  const rate = Math.round(Math.sin(p.pitch) * p.speed);
  const danger = terrainAlert(p);
  const limit = FLIGHT_CEILING - p.y;
  const band = danger
    ? '拉升'
    : limit < 1
      ? '升限'
      : limit < LEVEL_OFF_HEIGHT && rate > 0
        ? '渐平'
        : p.y >= 3400
          ? '高空'
          : p.y >= 2050
            ? '云层'
            : clearance < 380
              ? '低空'
              : p.y < 1050
                ? '山谷'
                : '山脊';
  return { clearance, rate, danger, band, limit };
}

export function altitudeTape(u: UI, s: State, data: ReturnType<typeof flightData>, duel: boolean) {
  const a = u.safe,
    bottom = a.bottom - 123,
    top = a.top + 82;
  const x = a.left,
    hw = Math.min(47, (bottom - top - 32) * 0.5);
  const { rate, danger, limit, band } = data,
    alt = s.player.y;
  const shade = danger ? red : rate < -5 ? amber : ice;
  // Keep the dive counter in the same column as the tape. The center of
  // the view is reserved for projected labels as gates grow on approach.
  const y = Math.min((bottom + top) * 0.5, bottom - hw - 32);
  u.plate(x, y - hw, 85, hw * 2, '#041a2ea8', '#8dddf752', 4);
  // Absolute altitude alongside the rolling 50 m ticks. The upper line is
  // the flight ceiling, so a steady nose angle still shows remaining climb.
  const floor = y + hw - 3,
    cap = y - hw + 3;
  const level = floor - ((floor - cap) * alt) / FLIGHT_CEILING;
  u.rect(x + 87, cap, 5, floor - cap, '#071723c9');
  u.rect(x + 88, level, 3, floor - level, shade);
  u.line(x + 86, cap, x + 93, cap, amber, 1.5);
  u.line(x + 85, level, x + 94, level, white, 2.5);
  u.text('band', band, x + 3, y - hw * 0.61, 12, shade, 58, 1, true);
  u.line(x + 67, y - hw + 5, x + 67, y + hw - 5, '#d0eaff70', 1);
  for (let i = -5; i <= 5; i++) {
    const mark = (Math.floor(alt / 50) + i) * 50;
    const cy = y + (alt - mark) * 0.18;
    if (mark < 0 || mark > FLIGHT_CEILING || Math.abs(cy - y) > hw - 5) continue;
    u.line(
      x + 68,
      cy,
      x + (mark % 100 === 0 ? 81 : 74),
      cy,
      mark === FLIGHT_CEILING ? amber : '#d2f2ffff',
      1.3,
    );
  }
  u.polygon(
    [
      [x, y - 11],
      [x + 58, y - 11],
      [x + 66, y],
      [x + 58, y + 11],
      [x, y + 11],
    ],
    '#041828f5',
    shade,
    1.2,
  );
  u.text('height', Math.round(alt) + 'm', x + 1, y, 14, white, 58, 1, true);
  u.text(
    'v-speed',
    (rate > 0 ? '+' : '') + rate + ' m/s',
    x + 2,
    y + hw * 0.63,
    11,
    shade,
    61,
    1,
    true,
  );
  const d = s.dive;
  if (!duel && (d.rounds || d.drop > 0)) {
    const value = d.rounds ? ((d.until - s.tick) * DT) / 6 : d.drop / DIVE_DROP;
    const detail = d.rounds
      ? '突袭  ×' + d.rounds + '  ' + Math.ceil((d.until - s.tick) * DT) + 's'
      : '俯冲 ' + Math.floor(d.drop) + '/' + DIVE_DROP + 'm';
    const below = y + hw + 5;
    u.plate(x, below, 94, 27, '#06192cdc', '#80dffa6b', 3);
    u.text('dive', detail, x + 2, below + 11, 11, d.rounds ? ice : white, 90, 1, true);
    u.rect(x + 4, below + 21, 86 * value, 2, d.rounds ? ice : amber);
  }
  if (danger)
    for (const sign of [-1, 1]) {
      const center = u.width / 2 + sign * 99;
      for (const dy of [0, 7]) {
        const yy = u.height * 0.45 + dy;
        u.line(center - 7, yy + 5, center, yy, red, 2.8);
        u.line(center + 7, yy + 5, center, yy, red, 2.8);
      }
    }
  return danger
    ? '地形迫近 · 立即拉升'
    : limit < 1
      ? '已达升限 · 压低机头下降'
      : limit < LEVEL_OFF_HEIGHT && rate > 0
        ? '接近升限 · 爬升率下降'
        : '';
}

export function gateLabels(u: UI, s: State) {
  for (const g of s.gates) {
    const marker = u.project?.(g);
    if (!marker?.visible || gateDistance(g, s.player) < 180 || !lineClear(s.player, g)) continue;
    const x = marker.x * u.width,
      y = marker.y * u.height;
    const arm = g.kind === 'arm',
      color = arm ? amber : '#74ffeb';
    const side = x > u.width * 0.5 ? 1 : -1;
    const radius = (GATE_RADIUS * u.height) / (distance(s.player, g) + 50);
    const left = x + side * (radius + 6) - (side === 1 ? 0 : 74);
    const a = u.safe;
    if (left < a.left + 97 || left + 74 > a.right - 146 || y < a.top + 83 || y > a.bottom - 90)
      continue;
    const sight = u.gunsight,
      lock = u.targetMarker,
      nav = u.navigationBox;
    if (sight?.visible && Math.abs(sight.x - left - 37) < 54 && Math.abs(sight.y - y) < 28)
      continue;
    if (
      lock &&
      ((Math.abs(lock.labelX + 70 - left - 37) < 110 && Math.abs(lock.labelY - y) < 22) ||
        (Math.abs(lock.x - left - 37) < 55 && Math.abs(lock.y - y) < 30))
    )
      continue;
    if (nav && Math.abs(nav.x + nav.w / 2 - left - 37) < 113 && Math.abs(nav.y + 10 - y) < 22)
      continue;
    u.plate(left, y - 10, 74, 20, '#051e30d9', color + '95', 3);
    u.icon(arm ? 'missile' : 'shield', left + 11, y, 12, color);
    u.text('gate-' + g.kind, arm ? '导弹 +2' : '回盾清热', left + 19, y, 11.5, color, 52, 1, true);
  }
}
