import { area, row, Action } from '../../../../platforms/creator-club/src/Layout';
import { clamp, Paint, Point } from '../../../../platforms/creator-club/src/Paint';
import { campaignPar } from '../src/progress.js';
import type { Game } from './Game';

export function jump(time: number, period: number, count: number) {
  if (time <= 0 || time >= period * count) return 0;
  const t = Math.min(1, (time % period) / (period * 0.82));
  return 4 * t * (1 - t);
}

function arrow(v: Paint, a: Point, b: Point, phase: number) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  if (length < 34) return;
  const dx = (b.x - a.x) / length,
    dy = (b.y - a.y) / length;
  const size = Math.min(11, length * 0.127);
  const d = length * (0.52 + 0.15 * phase);
  const x = a.x + dx * d,
    y = a.y + dy * d;
  const p = (along: number, across: number) => [
    x + (dx * along - dy * across) * size,
    y + (dy * along + dx * across) * size,
  ];
  const shape = [
    ...p(1, 0),
    ...p(-0.3, 1),
    ...p(-0.3, 0.46),
    ...p(-1.1, 0.46),
    ...p(-1.1, -0.46),
    ...p(-0.3, -0.46),
    ...p(-0.3, -1),
  ];
  v.path(shape, '#147F91', '#FFFBE0', 4);
  v.path(shape, '#14B4B1', '#0B3E68', 1.8);
}

function controls(g: Game, size: number, min: number) {
  const { c, points, units, selected, board } = g,
    v = c.v;
  const targets = g.targets(selected);
  const tap = (i: number) => {
    if (g.board !== board || !g.playable) return;
    const actor = units.indexOf(i);
    if (actor >= 0) return g.select(actor);
    if (targets.includes(i)) return g.play(selected, i);
    // A single reachable neighbour is unambiguous even without pre-selecting it.
    const options = units.flatMap((n, k) => (n >= 0 && g.targets(k).includes(i) ? [k] : []));
    if (options.length === 1) g.play(options[0], i);
    else c.toast(options.length ? '先点一名队员，或直接拖过去' : '只能沿道路走到相邻亮圈');
  };
  const drag = (actor: number, p: Point, end: boolean, grab: Point) => {
    if (g.board !== board || !g.playable) return;
    const from = units[actor],
      legal = g.targets(actor);
    if (legal.length < 2) {
      if (end) c.toast(actor === g.relayLast ? '接力要换一位队员' : '这名队员暂时只能留守');
      return;
    }
    const origin = points[from];
    // Keep the finger on the same part of the piece, then attract it to a valid junction.
    const offset = clamp(1 - Math.hypot(p.x - grab.x, p.y - grab.y) / 72, 0, 1);
    const x = p.x + (origin.x - grab.x) * offset;
    const y = p.y + (origin.y - grab.y) * offset;
    let target = -1,
      nearest = clamp(min * 0.55, 28, 47);
    points.forEach((point, i) => {
      const d = Math.hypot(point.x - x, point.y - y);
      if (d >= nearest) return;
      nearest = d;
      target = i !== from && legal.includes(i) ? i : -1;
    });
    if (end) {
      const drop = g.drag;
      g.drag = null;
      if (target >= 0) g.play(actor, target, false, drop && { ...drop, target });
      else if (drop) g.returnPiece(drop);
      return;
    }
    g.selected = actor;
    g.hint = -1;
    const snap = points[target];
    g.drag = snap
      ? { actor, target, x: x + (snap.x - x) * 0.55, y: y + (snap.y - y) * 0.55 }
      : { actor, target, x, y };
  };
  const r = Math.max(22, Math.min(size * 0.55, min * 0.49));
  // Reach the hat and number badge too. Give actual junctions priority over overlapping hats.
  units.forEach((place, actor) => {
    if (place < 0) return;
    const { x, y } = points[place];
    v.hit(
      '队员-' + actor,
      x - r,
      y - size * 0.95,
      r * 2,
      size,
      () => tap(place),
      (p, end, grab) => drag(actor, p, end, grab),
    );
  });
  points.forEach(({ x, y }, i) => {
    const actor = units.indexOf(i);
    v.hit(
      '地图-' + i,
      x - r,
      y - r,
      r * 2,
      r * 2,
      () => tap(i),
      actor < 0 ? undefined : (p, end, grab) => drag(actor, p, end, grab),
    );
  });
}

function pieces(g: Game, size: number, radius: number) {
  const { c, board: b, points, animation: a } = g,
    v = c.v;
  const ending = c.page === 'celebrate' || c.page === 'result';
  const reacting = ending && !a;
  const drag = g.drag || g.waitingDrop;
  const costume = c.equip['皮肤'] === 'costume';
  const drawUnit = (key: 'cops' | 'robbers', i: number, places: number[]) => {
    const cop = key === 'cops',
      place = places[i];
    if (place < 0) return;
    const stacked = !a;
    if (stacked && places.indexOf(place) !== i) return;
    const selected = g.playable && g.units === b[key] && g.selected === i;
    let { x, y } = points[place],
      lift = 0,
      angle = 0;
    const from = a?.before[key][i];
    const released =
      a?.released?.actor === i && a.released.target === place && (cop ? a.copsTime : a.robbersTime)
        ? a.released
        : null;
    if (a && (from !== place || released) && points[from]) {
      const duration = cop ? a.copsTime : a.robbersTime;
      const t = duration ? clamp((a.time - (cop ? 0 : a.copsTime)) / duration, 0, 1) : 1;
      const start = released || points[from];
      const progress = t * t * (3 - 2 * t);
      x = start.x + (x - start.x) * progress;
      y = start.y + (y - start.y) * progress;
      lift = Math.abs(Math.sin(t * Math.PI * 2)) * size * (released ? 0.045 : 0.11);
      angle = Math.sin(t * Math.PI * 2) * 7;
    }
    const held = drag && drag.actor === i && g.units === b[key];
    if (held) {
      x = drag.x;
      y = drag.y;
    }
    const won = cop === (g.winner === 'pursuer');
    if (reacting) {
      const age = g.reactionTime - Math.min(i, 3) * 0.055;
      if (won) {
        lift = jump(age, 0.395, 2) * size * 0.34;
        angle = (lift / size) * 22;
      } else {
        const slump = clamp(age / 0.36, 0, 1);
        lift = size * (0.12 * Math.sin(slump * Math.PI) - 0.1 * slump);
        angle = -9 * slump;
      }
    }
    // A contact capture in a duel puts both characters on the same junction.
    const contact =
      g.duel && (a || ending) && (cop ? g.lastRobbers.includes(place) : b.cops.includes(place));
    if (contact) {
      const split = a?.copsTime ? clamp((a.time / a.copsTime - 0.55) / 0.45, 0, 1) : 1;
      const junction = points[place].x;
      const center = clamp(junction, size * 0.95, v.w - size * 0.95);
      x += (center - junction + (cop ? -1 : 1) * size * 0.43) * split;
    }
    v.dot(
      x,
      y,
      radius + 3,
      selected ? '#F7BD1E' : '#16405489',
      selected ? '#FFFAE0' : '#163854',
      selected ? 3.6 : 1.5,
    );
    if (selected) v.dot(x, y, radius + 7, '', '#FFCD22', 3);
    const unit = (cop ? 0 : 1) + (costume ? 2 : 0);
    const art = reacting ? 'reaction' + (unit + (won ? 0 : 4)) : unit;
    const width = size * (held ? 1.17 : selected ? 1.13 : contact ? 0.87 : 1);
    v.image(art, x, y - size * 0.31 - lift, width, width, '#FFFFFF', angle);
    const count = stacked ? places.filter((n) => n === place).length : 1;
    if (cop || count > 1) {
      const ux = x + size * (contact ? -0.26 : 0.31),
        uy = y + size * 0.04 - lift;
      v.dot(ux, uy, 9.6, i === g.relayLast && cop ? '#AF4A26' : '#0F3D78', '#FFFFFF', 1.4);
      v.text(cop ? i + 1 : '×' + count, ux, uy, 12, '#FFFFFF', 17, true);
    }
  };
  const robbers = (a || ending) && g.lastRobbers.length ? g.lastRobbers : b.robbers;
  for (const key of ['robbers', 'cops'] as const) {
    const places = key === 'robbers' ? robbers : b.cops;
    places.forEach((_, i) => {
      if (drag?.actor !== i || g.units !== b[key]) drawUnit(key, i, places);
    });
  }
  if (drag) drawUnit(g.side === 'runner' ? 'robbers' : 'cops', drag.actor, g.units);
}

export function draw(g: Game) {
  const c = g.c,
    v = c.v,
    { w, h, t, wide } = v,
    b = g.board,
    map = g.map;
  const chapter = g.modes.find((m) => m.id === g.mode);
  const dark = c.equip['主题'] === 'dusk';
  if (!wide) v.image(v.scene(c.equip['主题']), v.mid, h / 2, w, h);
  const margin = wide ? Math.min(w * 0.22, 209) : 0;
  const dx = wide ? margin / 2 + 8 : v.mid;
  if (wide)
    v.box(margin, 8, w - 2 * margin, h - 16, dark ? '#134774E6' : '#A9D872D8', 28, '#FFF1C5', 2);
  const headW = wide ? margin - 23 : v.headerEnd(w - 14.5, 20.5, 51) - 78.5;
  v.panel(wide ? 12 : 15, wide ? 11 : 18, headW, wide ? 73 : 56, t.panel, 18);
  const prefix = (chapter?.name || '对局') + ' ' + String(g.number).padStart(2, '0') + '  ·  ';
  v.text(
    prefix + map.name,
    wide ? dx - 3 : headW / 2 + 15,
    wide ? 32 : 35,
    wide ? 16 : 20,
    t.ink,
    headW - 18,
    true,
  );
  const count = g.duel
    ? '第 ' + (Math.floor(b.turn / 2) + 1) + ' / ' + map.roundLimit + ' 回合'
    : g.mode === 'quick'
      ? '剩余 ' + (map.turnLimit - b.turn) + ' 步'
      : '已走 ' +
        b.turn +
        ' 步   ·   最优 ' +
        campaignPar(map, g.mode === 'relay' ? 'relay' : 'standard') +
        ' 步';
  v.text(count, wide ? dx - 3 : headW / 2 + 15, wide ? 59 : 59, 14, t.sub, headW - 12, true);
  v.pause(wide ? w - margin / 2 : w - 40, wide ? 41 : 46, 51, () => c.pause());
  const x0 = wide ? margin + 35 : 46,
    x1 = w - x0;
  const y0 = wide ? 77 : Math.max(h * 0.272, 155),
    y1 = wide ? h - 42 : Math.min(h * 0.698, h - 159);
  const xs = map.nodes.map((n) => n.x),
    ys = map.nodes.map((n) => n.y);
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys);
  const points = (g.points = map.nodes.map((n) => ({
    x: x0 + ((n.x - left) / (right - left || 1)) * (x1 - x0),
    y: y0 + ((n.y - top) / (bottom - top || 1)) * (y1 - y0),
  })));
  let min = 115;
  for (let i = 0; i < points.length; i++)
    for (let j = 0; j < i; j++)
      min = Math.min(min, Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y));
  const radius = clamp(min * 0.218, 9, 17),
    targets = g.playable ? g.targets(g.selected) : [];
  for (const [stroke, width] of [
    ['#67512796', radius * 1.13],
    ['#E9B767', radius * 0.93],
    ['#FFF1BC', radius * 0.72],
  ] as const) {
    for (const [from, to] of map.edges) {
      const a = points[from],
        b = points[to];
      v.line(a.x, a.y, b.x, b.y, stroke, width);
    }
  }
  points.forEach(({ x, y }, i) => {
    const active = targets.includes(i),
      chosen = i === g.units[g.selected],
      exit = map.exits.includes(i);
    if (active && !chosen) v.dot(x, y, radius + 6, '#FFED6099', '#FFFBB7', 2.3);
    v.dot(x, y + 3, radius + 1, '#5D5839');
    v.dot(
      x,
      y,
      radius,
      exit ? '#EE5537' : active ? '#FFDD38' : '#FFF7C7',
      exit ? '#9B3724' : '#8C6735',
      2,
    );
    if (exit) v.text('出', x, y, radius * 1.18, '#FFFFFF', radius * 1.95, true);
    else if (!chosen && active) v.dot(x, y, radius * 0.33, '#CF7014');
    else v.dot(x, y, radius * 0.27, '#D2AA65');
    if (g.hint === i) v.image(12, x, y, 38);
  });
  const size = clamp(min * 0.79, 27, 65);
  if (g.playable) {
    controls(g, size, min);
    const from = g.units[g.selected],
      start = points[from];
    if (g.drag) {
      const to = g.drag.target;
      const end = points[to] ?? g.drag;
      if (to >= 0) v.dot(end.x, end.y, radius + 11, '', '#086D61', 4);
      v.line(start.x, start.y, end.x, end.y, '#0C466A', 6);
      v.line(start.x, start.y, end.x, end.y, to < 0 ? '#FFF4C2' : '#5FF6C0', 3);
      arrow(v, start, end, 0);
    } else if (g.teaching && g.guideTime < 3.6) {
      const phase = c.motion ? (1 - Math.cos((g.guideTime * Math.PI * 2) / 1.2)) / 2 : 0;
      for (const to of targets) if (from !== to) arrow(v, start, points[to], phase);
    }
  }
  pieces(g, size, radius);
  const ending = c.page === 'celebrate' || c.page === 'result';
  const objective = g.duel
    ? g.side === 'runner'
      ? g.mode === 'escape'
        ? '抢先跑到出口'
        : '躲开追方，撑到最后'
      : '追上小偷，走到他脚下'
    : '封住小偷的所有退路';
  let tip = b.turn === 0 ? '拖动队员，或点人再点亮圈' : '围住橘帽小偷，别让他到达出口';
  if (ending) tip = g.animation ? '最后一步' : c.result.title;
  else if (g.drag) tip = g.drag.target >= 0 ? '松手走到这里' : '拖到相邻亮圈，松手移动';
  else if (g.animation && !g.live)
    tip = g.animation.time < g.animation.copsTime ? '巡逻员移动中' : '小偷移动中';
  else if (!g.turn) tip = g.live ? '等待对方行动' : '电脑正在思考';
  else if (g.teaching) tip = (g.duel ? g.label + ' · ' : '') + '拖动队员到亮圈，或点人再点路口';
  else if (g.duel) tip = g.label + '行动 · ' + objective;
  else if (g.mode === 'relay' && g.relayLast >= 0)
    tip = '接力换人 · ' + (g.relayLast + 1) + ' 号暂时留守';
  if (g.teaching && !g.drag && !wide && y0 > 175) {
    const y = (y0 - 52 + 74) / 2;
    const width = Math.min(242, w - 40);
    v.box(v.mid - width / 2, y - 20, width, 40, '#FFF8DF', 20, '#123868', 2);
    v.image(g.side === 'runner' ? 0 : 1, v.mid - width / 2 + 24, y - 2, 38);
    v.text(objective, v.mid + 15, y, 16, t.ink, width - 52, true);
  }
  if (wide) {
    v.panel(12, 104, headW, Math.min(124, h - 123));
    if (g.teaching && !g.drag) v.paragraph(objective, dx, 126, headW - 17, 14, 2, t.ink, true);
    else v.image((ending ? g.winner : g.side) === 'runner' ? 1 : 0, dx, 134, 45);
    v.paragraph(tip, dx, 170, headW - 17, 14, 3, t.ink, true);
  } else {
    const y = h - 133;
    v.box(28, y - 19, w - 56, 38, '#0D3858E8', 19, '#FDF2D1', 1.6);
    v.text(tip, v.mid, y, 16, '#FFFBDB', w - 65, true);
  }
  const buttons: Action[] = g.live
    ? [
        ['表情', () => c.go('emotes'), 'light', 5],
        ['留守', g.playable ? () => g.play(g.selected, g.units[g.selected]) : null, 'hot'],
      ]
    : [
        ['撤销', g.canUndo() ? () => g.undo() : null, 'light'],
        [
          g.hintNeedsAd ? '视频提示' : '提示',
          g.playable ? () => g.guide() : null,
          'quiet',
          12,
          '提示',
        ],
        ['留守', g.playable ? () => g.play(g.selected, g.units[g.selected]) : null, 'hot'],
      ];
  if (wide) {
    const a = area(w - margin + 11, 0, margin - 22, 48);
    buttons.forEach((button, i) => row(v, a, h - 18 - (buttons.length - i) * 56, [button], 49));
  } else row(v, area(18, 0, w - 36, 57), h - 86, buttons, 57, 8, 17);
}
