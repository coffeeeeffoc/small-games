import { area, row, Action } from '../../../../platforms/creator-club/src/Layout';
import { clamp, Point } from '../../../../platforms/creator-club/src/Paint';
import { campaignPar } from '../src/progress.js';
import type { Game } from './Game';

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
  const headW = wide ? margin - 23 : w - 93;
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
  const y0 = wide ? 51 : Math.max(h * 0.272, 133),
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
    targets = g.turn ? g.targets(g.selected) : [];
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
  const costume = c.equip['皮肤'] === 'costume';
  const size = clamp(min * 0.79, 27, 65),
    r = Math.max(20, Math.min(size * 0.51, min * 0.49));
  const nearest = (p: Point) => {
    const q = points
      .map(({ x, y }, i) => ({ i, d: Math.hypot(x - p.x, y - p.y) }))
      .sort((a, b) => a.d - b.d)[0];
    return q.d < Math.max(27, r + 3) ? q.i : -1;
  };
  const move = (i: number) => {
    const actor = g.units.indexOf(i);
    if (actor >= 0) {
      g.select(actor);
      return;
    }
    if (!g.turn) {
      c.toast('请等待对方行动');
      return;
    }
    if (!targets.includes(i)) {
      c.toast('选择高亮的相邻路口');
      return;
    }
    g.play(g.selected, i);
  };
  points.forEach(({ x, y }, i) => {
    const actor = g.units.indexOf(i);
    v.hit(
      '地图-' + i,
      x - r,
      y - r - (actor >= 0 ? 7 : 0),
      r * 2,
      r * 2 + (actor >= 0 ? 7 : 0),
      () => move(i),
      actor < 0 || !g.turn
        ? undefined
        : (p, end) => {
            if (!end) {
              g.selected = actor;
              g.drag = { actor, ...p };
              g.hint = -1;
              return;
            }
            g.drag = null;
            const j = nearest(p);
            if (j >= 0 && j !== i && g.targets(actor).includes(j)) g.play(actor, j);
            c.refresh();
          },
    );
  });
  for (const key of ['robbers', 'cops']) {
    b[key].forEach((place, i) => {
      if (place < 0 || b[key].indexOf(place) !== i) return;
      const active = g.units === b[key] && g.turn;
      const selected = active && g.selected === i;
      let { x, y } = points[place];
      if (g.animation) {
        const from = points[g.animation.before[key][i]];
        const age = clamp(
          (g.animation.time - (key === 'robbers' && !g.duel ? 0.1 : 0)) / 0.18,
          0,
          1,
        );
        if (from) {
          x = from.x + (x - from.x) * age;
          y = from.y + (y - from.y) * age - Math.sin(age * Math.PI) * 11;
        }
      }
      if (active && g.drag?.actor === i) {
        x = g.drag.x;
        y = g.drag.y;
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
      const unit = (key === 'cops' ? 0 : 1) + (costume ? 2 : 0);
      v.image(unit, x, y - size * 0.31, size * (selected ? 1.13 : 1));
      const count = b[key].filter((n) => n === place).length;
      if (key === 'cops' || count > 1) {
        const ux = x + size * 0.31,
          uy = y + size * 0.04;
        v.dot(
          ux,
          uy,
          9.6,
          i === g.relayLast && key === 'cops' ? '#AF4A26' : '#0F3D78',
          '#FFFFFF',
          1.4,
        );
        v.text(key === 'cops' ? i + 1 : '×' + count, ux, uy, 12, '#FFFFFF', 17, true);
      }
    });
  }
  const tip = g.duel
    ? g.turn
      ? g.label + '行动 · 选择相邻路口'
      : g.live
        ? '等待对方行动'
        : '电脑正在思考'
    : g.mode === 'relay' && g.relayLast >= 0
      ? '接力换人 · ' + (g.relayLast + 1) + ' 号暂时留守'
      : b.turn === 0
        ? '点选蓝队员，再点金色路口'
        : '围住橘帽小偷，别让他到达出口';
  if (wide) {
    v.panel(12, 104, headW, Math.min(124, h - 123));
    v.image(g.turn && g.side === 'runner' ? 1 : 0, dx, 135, 51);
    v.paragraph(tip, dx, 171, headW - 17, 14, 2, t.ink, true);
  } else {
    const y = h - 133;
    v.box(28, y - 19, w - 56, 38, '#0D3858E8', 19, '#FDF2D1', 1.6);
    v.text(tip, v.mid, y, 16, '#FFFBDB', w - 65, true);
  }
  const buttons: Action[] = g.live
    ? [
        ['表情', () => c.go('emotes'), 'light', 5],
        ['留守', g.turn ? () => g.play(g.selected, g.units[g.selected]) : null, 'hot'],
      ]
    : [
        ['撤销', g.canUndo() ? () => g.undo() : null, 'light'],
        [g.hintNeedsAd ? '视频提示' : '提示', g.turn ? () => g.guide() : null, 'quiet', 12, '提示'],
        ['留守', g.turn ? () => g.play(g.selected, g.units[g.selected]) : null, 'hot'],
      ];
  if (wide) {
    const a = area(w - margin + 11, 0, margin - 22, 48);
    buttons.forEach((button, i) => row(v, a, h - 18 - (buttons.length - i) * 56, [button], 49));
  } else row(v, area(18, 0, w - 36, 57), h - 86, buttons, 57, 8, 17);
}
