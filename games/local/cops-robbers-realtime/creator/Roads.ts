import { area, row, Action } from '../../../../platforms/creator-club/src/Layout';
import { clamp, Point } from '../../../../platforms/creator-club/src/Paint';
import { isExitBlocked } from '../src/engine.js';
import type { Game } from './Game';

// The simulation always stays in the original 1000 × 600 coordinate space.
// Both transforms include the portrait rotation, so an order has identical
// semantics on touch screens, in the simulator and in the server replay.
export function draw(g: Game) {
  const c = g.c,
    v = c.v,
    { t, w, h, wide } = v,
    s = g.state,
    map = g.live ? s.map : s.level;
  const margin = wide ? clamp((w - h * 1.57) * 0.5, 110, 171) : 0;
  const bw = wide ? w - 2 * margin : w - 12,
    bh = wide ? h - 10 : h - 193;
  const scale = Math.min(bw / (wide ? 1000 : 600), bh / (wide ? 600 : 1000));
  const cx = w / 2,
    cy = wide ? h / 2 : h / 2 - 24;
  const width = (wide ? 1000 : 600) * scale,
    height = (wide ? 600 : 1000) * scale;
  const toScreen = ({ x, y }: Point) => ({
    x: cx + (wide ? x - 500 : 300 - y) * scale,
    y: cy + (wide ? y - 300 : x - 500) * scale,
  });
  const toMap = (p: Point) => ({
    x: 500 + (wide ? p.x - cx : p.y - cy) / scale,
    y: 300 + (wide ? p.y - cy : cx - p.x) / scale,
  });
  g.project = toScreen;
  const points = (g.points = map.nodes.map(toScreen));
  v.box(cx - width / 2, cy - height / 2, width, height, '#041F3CA0', 12, '#43E7D8', 1.7);
  for (const [k, px] of [
    ['#071528', 44],
    ['#43CFB7', 36],
    ['#304B68', 30],
  ] as const) {
    for (const [from, to] of map.edges) {
      const a = points[from],
        b = points[to];
      v.line(a.x, a.y, b.x, b.y, k, scale * px);
    }
    for (const a of points) v.dot(a.x, a.y, scale * px * 0.5, k);
  }
  for (const [from, to] of map.edges) {
    const a = points[from],
      b = points[to];
    const count = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 13);
    for (let i = 1; i < count - 1; i++) {
      const f = i / count,
        p = (i + 0.55) / count;
      v.line(
        a.x + f * (b.x - a.x),
        a.y + f * (b.y - a.y),
        a.x + p * (b.x - a.x),
        a.y + p * (b.y - a.y),
        '#9FB9BA',
        1.2,
      );
    }
  }
  for (const { x, y } of points) v.dot(x, y, 4, '#7CC9CA', '#082937', 1.2);
  for (let i = 0; i < s.exits.length; i++) {
    const e = s.exits[i],
      p = toScreen(e),
      blocked = g.live ? e.blocked : isExitBlocked(s, e);
    const fill = blocked ? '#BC3E2D' : '#027965';
    v.dot(p.x, p.y, 16, fill, '#FCFFCD', 2);
    v.text(blocked ? '封' : '出', p.x, p.y, 15, '#FFFFFF', 30, true);
  }
  const route = (list: Point[], color: string) => {
    for (let k = 1; k < list.length; k++) {
      const a = toScreen(list[k - 1]),
        b = toScreen(list[k]);
      v.line(a.x, a.y, b.x, b.y, color, 3.1);
      v.dot(b.x, b.y, k === list.length - 1 ? 6 : 2.5, color, '#0B293B', 1.2);
    }
  };
  for (const actor of g.actors)
    if (actor.routePoints?.length)
      route([actor, ...actor.routePoints], g.control === 'cop' ? '#FFEA74' : '#FF8548');
  if (g.preview.length) route(g.preview, '#FFFACA');
  const active = g.ready && !g.ended;
  if (active)
    v.hit(
      '地图-道路',
      cx - width * 0.5,
      cy - height * 0.5,
      width,
      height,
      (p) => g.order(toMap(p), p),
      (p, end) => {
        if (end) {
          g.cancel();
          g.order(toMap(p), p);
        } else g.aim(toMap(p));
      },
    );
  const costume = c.equip['皮肤'] === 'costume';
  const size = clamp(81 * scale, 31, 53);
  for (const side of ['robber', 'cop']) {
    const cop = side === 'cop',
      key = cop ? 'cops' : 'robbers';
    s[key].forEach((actor, index) => {
      if (actor.caught || actor.escaped) return;
      const prev = g.previous?.[key][index],
        point =
          prev && g.blend < 1 && c.motion
            ? { x: prev.x + g.blend * (actor.x - prev.x), y: prev.y + g.blend * (actor.y - prev.y) }
            : actor;
      const { x, y } = toScreen(point),
        mine = side === g.control,
        selected = mine && g.selected === index;
      const stroke = selected ? '#FFDE52' : cop ? '#5DDFFF' : '#FF8062';
      const r = size * (selected ? 0.51 : 0.43);
      v.dot(x, y + 2, r, '#061A38E6', stroke, selected ? 3.6 : 2);
      if (selected) {
        v.path([x - 7, y - r - 15, x + 7, y - r - 15, x, y - r - 6], '#FFDD41', '#4C3311', 1);
        v.dot(x, y, r + 3, '', '#FFF9CD', 1.2);
      }
      v.image((cop ? 0 : 1) + (costume ? 2 : 0), x, y - 3, size * (selected ? 1.14 : 1));
      const progress = actor.capture || actor.escapeProgress;
      if (progress) {
        const line = y + r + 4;
        v.box(x - 23, line, 46, 7, '#062037', 3, '#FFFFFF', 1);
        v.box(x - 22, line + 1, 44 * progress, 5, actor.capture ? '#FFAF50' : '#57EEB5', 2);
      }
      if (cop || s.robbers.length > 1) {
        v.dot(x + r * 0.72, y + r * 0.66, 8.3, cop ? '#145996' : '#BF411D', '#FFFFFF', 1.3);
        v.text(index + 1, x + r * 0.72, y + r * 0.66, 11, '#FFFFFF', 14, true);
      }
      if (active && (mine || g.local)) {
        const area = Math.max(22, r + 1);
        v.hit(
          '队员-' + side + '-' + index,
          x - area,
          y - area - 4,
          area * 2,
          area * 2 + 6,
          () => g.choose(index, side),
          (pos, end) => {
            g.choose(index, side);
            if (end) {
              g.cancel();
              g.order(toMap(pos), pos);
            } else g.aim(toMap(pos));
          },
        );
      }
    });
  }
  const time = g.limit ? Math.max(0, g.limit - g.seconds) : g.seconds;
  const clock = Math.floor(time / 60) + ':' + String(Math.floor(time) % 60).padStart(2, '0');
  const total = s.robbers.length,
    score = s.robbers.filter((a) => a.caught).length + ' / ' + total;
  const title = map.name || s.name;
  const role = g.control === 'cop' ? '追方' : '逃方';
  const head = g.number ? String(g.number).padStart(2, '0') + '  ' + title : title;
  const wait = g.live
    ? s.openingRemainingMs > 0 && s.role !== s.firstRole
    : s.firstRole && s.time < s.openingSeconds && s.firstRole !== g.control;
  if (wide) {
    v.panel(8, 10, margin - 14, Math.min(151, h * 0.43), t.panel + 'F4');
    v.text(head, margin / 2, 33, 17, t.ink, margin - 25, true);
    v.text(clock, margin / 2, 65, 28, t.hot, margin - 29, true);
    v.text('合围 ' + score, margin / 2, 96, 15, t.ink, margin - 27, true);
    if (h > 310)
      v.text(
        role +
          '  ·  ' +
          (g.local ? '同屏' : g.live ? '联机' : s.orderRule === 'relay' ? '接力' : '标准'),
        margin * 0.5,
        126,
        14,
        t.sub,
        margin - 26,
      );
    v.pause(w - margin * 0.5, 36, 48, () => c.pause());
  } else {
    const width = v.headerEnd(w - 10, 15, 48) + 10;
    v.panel(10, 10, width - 78, 59);
    v.text(head, 26, 27, 18, t.ink, width - 126, true, 'left');
    v.text(
      clock + '   ·   ' + role + '   ·   合围 ' + score,
      26,
      51,
      15,
      t.sub,
      width - 129,
      true,
      'left',
    );
    v.pause(w - 34, 39, 48, () => c.pause());
  }
  const num = g.actors.length;
  const totalH = Math.min(wide ? h * 0.53 : 51, num * 54);
  for (let i = 0; i < num; i++) {
    const bx = wide ? margin * 0.5 : v.mid + (i - (num - 1) / 2) * Math.min(70, (w - 30) / num);
    const by = wide ? h - 10 - totalH + (i + 0.5) * (totalH / num) : h - 101;
    const r = wide ? Math.min(22, (totalH / num) * 0.42) : 22;
    const chosen = g.selected === i,
      available = !g.actors[i].caught;
    v.dot(bx, by, r, chosen ? '#F58037' : '#0B2847', chosen ? '#FFF1AC' : '#42C9DD', 2);
    v.image(
      (g.control === 'cop' ? 0 : 1) + (costume ? 2 : 0),
      bx,
      by,
      2 * r,
      2 * r,
      available ? '#FFFFFF' : '#888888',
    );
    v.dot(bx + r * 0.78, by + r * 0.6, 8.8, '#143752', '#FFFFFF', 1.2);
    v.text(i + 1, bx + r * 0.78, by + r * 0.6, 12, '#FFFFFF', 16, true);
    if (available) v.hit('选人-' + i, bx - 24, by - 23, 48, 46, () => g.choose(i));
  }
  if (!g.ready) {
    const bx = wide ? w - margin + 3 : 20,
      y = wide ? h - 80 : h - 66;
    const label = g.number === 0 ? '开始练习' : '出发';
    v.button('出发', label, bx, y, wide ? margin - 9 : w - 40, 55, () => g.launch(), 'hot', -1, 20);
    const tip = g.local
      ? '点「' + label + '」，双方拖动队员'
      : g.control === 'robber'
        ? '点「' + label + '」，逃到绿色出口'
        : '点「' + label + '」，选人点路夹击';
    const top = wide ? cy - height / 2 + 16 : cy + height * 0.5 - 14;
    v.box(cx - 114, top - 13, 228, 28, '#0D253AED', 14);
    v.text(tip, cx, top, 14, '#FFEDCE', 217, true);
  } else {
    const boost =
      g.sprint > 0
        ? '冲刺 ' + g.sprint.toFixed(1)
        : s.support?.sprint
          ? '冲刺 ×1'
          : !s.support?.refilled?.sprint
            ? c.ads
              ? '视频冲刺'
              : '补充冲刺'
            : '已用完';
    const actions: Action[] = [['原地守候', () => g.order(), 'quiet']];
    if (g.live) actions.push(['表情', () => c.go('emotes'), 'accent', 5]);
    else if (!g.local && s.support)
      actions.push([
        boost,
        g.sprint || boost === '已用完' ? null : () => g.support('sprint'),
        'hot',
        -1,
        '冲刺',
      ]);
    if (wide)
      actions.forEach((a, i) =>
        row(
          v,
          area(w - margin + 4, 0, margin - 10, h),
          h - 11 - (actions.length - i) * 56,
          [a],
          51,
          6,
          15,
        ),
      );
    else row(v, area(16, 0, w - 32, 54), h - 64, actions, 52);
    if (wait)
      v.text(
        '等待先手阶段结束',
        cx,
        cy - height / 2 + 16,
        15,
        '#FFFEDA',
        222,
        true,
        'center',
        '#142232',
      );
  }
}
