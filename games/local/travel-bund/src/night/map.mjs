import { paper, quiet, mint, ink } from './paint.mjs';
import {
  paths,
  southQuay,
  bank,
  northQuay,
  streets,
  zhongshan,
  viewpoints,
  places,
  nodes,
  area,
  route,
  pathLength,
  distance,
  clamp,
} from './trail.mjs';
import { walkingRoute } from './wayfinding.mjs';
import { eastBank } from './quays.ts';
import { blocks } from './facades.ts';

function trace(u, points, transform, color, width = 1, fill = false) {
  if (points.length < 2) return;
  u.line(
    points.flatMap((p) => transform(p)),
    color,
    width,
    fill,
  );
}
export function mapPage(a, u, v) {
  const s = a.session,
    free = !s || s.mode === 'free',
    p = a.camera;
  const goal = free
    ? null
    : s.layer.focus || s.layer.people?.[0] || s.run.items?.find((q) => !q.found);
  if (!v.selected) {
    v.selected = s?.target || a.nearest();
    v.page = Math.floor(viewpoints.indexOf(v.selected) / 4);
  }
  const id = v.selected,
    pt = free ? nodes[id] : goal;
  const line = pt ? (free ? walkingRoute : route)(p, pt) : null;
  const desc = free ? places[id][0] : s.run.def.zone;
  u.header('外滩街区图', () => a.back(), area(p));
  const ox = 31,
    oy = 76,
    width = u.w * 0.552,
    h = u.h - 122,
    cx = ox + width / 2,
    cy = oy + h / 2;
  const zoom = v.zoom || 0,
    scale = h / (zoom ? (zoom === 1 ? 394 : 170) : 1432);
  const center = v.center || (zoom ? pt || p : { x: -360, z: -107 });
  v.transform = { x: ox, y: oy, w: width, h, k: scale, center };
  const t = ({ x, z }) => [cx + (x - center.x) * scale, cy + (z - center.z) * scale];
  u.panel(ox - 2, oy - 2, width + 4, h + 4, '#112e38', u.gold);
  u.c.save();
  u.c.beginPath();
  u.c.rect(ox, oy, width, h);
  u.c.clip();
  for (let y = oy + 4; y < oy + h; y += 9) u.line([ox, y, ox + width, y], 'rgba(149,197,197,.052)');
  const land = '#344748',
    edge = '#b8aa81';
  const western = [...southQuay, ...bank.slice(1), { x: -1800, z: 1100 }, { x: -1788, z: -470 }];
  const north = [...northQuay, { x: -1660, z: -2052 }];
  const east = [...eastBank, { x: 2603, z: -1410 }];
  for (const poly of [western, north, east]) {
    trace(u, poly, t, land, 1, true);
    trace(u, poly, t, edge, 1.4);
  }
  for (const [x, z, bx, bz, d] of blocks)
    trace(
      u,
      [
        { x, z },
        { x: bx, z: bz },
        { x: bx - d, z: bz },
        { x: x - d, z },
      ],
      t,
      '#666052',
      1,
      true,
    );
  for (const [, x, z, bx, bz] of streets)
    trace(
      u,
      [
        { x, z },
        { x: bx, z: bz },
      ],
      t,
      '#192e33',
      zoom ? 4 : 2.3,
    );
  trace(u, zhongshan, t, '#15252b', Math.max(5, scale * 21));
  trace(u, zhongshan, t, '#c3ad7d', 0.8);
  for (const e of paths)
    trace(
      u,
      [e.a, e.b],
      t,
      e.type === 'crossing' ? mint : '#e4d6ae',
      clamp(e.radius * scale * 0.93, 0.84, 6),
    );
  if (line) trace(u, line, t, '#f7bc55', 3.5);
  const points = zoom
    ? [...viewpoints]
    : [
        'bridgeS',
        'gateNorth',
        'parkLook',
        'view',
        'nanjing',
        'clock',
        'bullView',
        'mast',
        'ferryGate',
      ];
  if (free && !points.includes(id)) points.push(id);
  const pins = [],
    labels = [],
    margin = 6;
  const reserve = (x, y, w, h) => labels.push({ x, y, w, h });
  reserve(ox, oy, 45, 58);
  reserve(ox + width - 51, oy, 51, 103);
  const [px, py] = t(p);
  reserve(px - 13, py - 13, 26, 26);
  const fits = (x, y, w, boxHeight) =>
    x > ox + margin &&
    x + w < ox + width - margin &&
    y > oy &&
    y + boxHeight < oy + h &&
    !labels.some(
      (b) => x < b.x + b.w + 3 && x + w + 3 > b.x && y < b.y + b.h + 1 && y + boxHeight + 1 > b.y,
    );
  for (const k of points.sort((a, b) => Number(b === id) - Number(a === id))) {
    const [x, y] = t(nodes[k]);
    if (x < ox || x > ox + width || y < oy || y > oy + h) continue;
    const right = ['gateNorth', 'view', 'inn', 'dome', 'parkLook', 'mast', 'ferryGate'].includes(k),
      label = places[k][0];
    const size = label.length * 13 + 8,
      selected = free && k === id;
    u.diamond(x, y, selected ? 5 : 3.25, selected ? u.gold : paper);
    pins.push({ x: x - 8, y: y - 8, w: 16, h: 16, id: k });
    outer: for (const offset of [0, -18, 18, -36, 36, -54, 54]) {
      for (const sign of right ? [1, -1] : [-1, 1]) {
        const xx = x + sign * 24,
          yy = y + offset,
          left = sign > 0 ? xx : xx - size;
        if (!fits(left, yy - 8, size, 16)) continue;
        u.line([x, y, xx, yy], edge, 0.85);
        u.fill(selected ? '#463b28' : 'rgba(13,32,37,.71)', left, yy - 8, size, 16);
        u.text(
          label,
          left + size * 0.5,
          yy,
          12.5,
          selected ? u.gold : paper,
          'center',
          size - 4,
          'b',
        );
        reserve(left, yy - 8, size, 16);
        pins.push({ x: left, y: yy - 9, w: size, h: 18, id: k });
        break outer;
      }
    }
  }
  if (free)
    v.transform.select = (x, y) => {
      const pin = pins.find((b) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h);
      if (pin) {
        v.selected = pin.id;
        v.page = Math.floor(viewpoints.indexOf(pin.id) / 4);
        a.dirty();
      }
    };
  const labelled = new Set();
  if (zoom)
    for (const [name, x, z] of streets) {
      if (labelled.has(name)) continue;
      const [sx, sy] = t({ x, z }),
        w = name.length * 12.5 + 7;
      if (points.some((k) => places[k][0] === name)) continue;
      for (const offset of [56, 112, 164, 208]) {
        const xx = name === '黄浦路' ? sx + offset : sx - offset - w;
        if (!fits(xx, sy - 8, w, 16)) continue;
        u.fill('rgba(17,34,41,.8)', xx, sy - 8, w, 16);
        u.text(name, xx + w * 0.5, sy, 12, quiet, 'center', w);
        reserve(xx, sy - 8, w, 16);
        labelled.add(name);
        break;
      }
    }
  if (!zoom) {
    const [x, y] = t({ x: -57, z: 96 });
    for (const [i, ch] of Array.from('黄浦江').entries())
      u.text(ch, x, y + i * 17, 13, '#83a8ab', 'center', 24, 's');
  }
  if (pt) {
    const [x, y] = t(pt);
    u.circle(x, y, 6, '#fcc878', 2);
  }
  const [x, y] = t(p),
    d = p.yaw;
  u.circle(x, y, 9, '#092c35');
  u.circle(x, y, 8, '#9dfde1', 1.2);
  const pos = (a, r) => [x + Math.cos(d + a) * r, y + Math.sin(d + a) * r];
  u.line([...pos(0, 13), ...pos(2.46, 7), x, y, ...pos(-2.46, 7)], '#95ffdc', 1, true);
  u.c.restore();
  u.text('北', ox + 23, oy + 15, 13, paper);
  u.line([ox + 23, oy + 26, ox + 16, oy + 48, ox + 23, oy + 43, ox + 30, oy + 48], u.gold, 1, true);
  u.tool('map-zoom', '切换缩放', 'target', ox + width - 25, oy + 25, () => {
    v.zoom = (zoom + 1) % 3;
    v.center = null;
    a.dirty();
  });
  u.tool('locate', '我的位置', 'flag', ox + width - 25, oy + 74, () => {
    v.zoom = 2;
    v.center = { x: p.x, z: p.z };
    a.dirty();
  });
  u.text(
    '© OpenStreetMap contributors · ODbL   |   街区示意',
    ox,
    oy + h + 15,
    11.5,
    quiet,
    'left',
    width,
  );
  const left = ox + width + 20,
    w = u.w - left - 32;
  const mid = left + w / 2;
  if (free) {
    for (const [i, k] of viewpoints.slice(v.page * 4, v.page * 4 + 4).entries()) {
      const py = oy + 4 + i * 41;
      if (v.selected === k) u.panel(left, py, w, 38, '#254343', u.gold);
      u.text(places[k][0], left + 12, py + 18, 16, k === id ? u.gold : paper, 'left', w - 87);
      u.text(
        Math.round(pathLength(k === id ? line : walkingRoute(p, k))) + ' m',
        left + w - 9,
        py + 18,
        14,
        quiet,
        'right',
      );
      u.hot('place-' + k, places[k][0], left, py, w, 40, () => {
        v.selected = k;
        v.center = null;
        a.dirty();
      });
    }
    u.pager(
      Math.ceil(viewpoints.length / 4),
      v.page,
      (i) => {
        a.tabPage(i);
        v.selected = viewpoints[i * 4];
        v.center = null;
        v.zoom = 0;
      },
      oy + 191,
      mid,
    );

    u.button('teleport', '直达', left, u.h - 85, w * 0.39, 45, () => a.teleport(id));
    u.button(
      'navigate',
      '步行导航',
      left + w * 0.41,
      u.h - 85,
      w * 0.59,
      45,
      () => a.navigate(id),
      'gold',
    );
  } else {
    u.spaced(desc, mid, oy + 53, 22, 2, u.gold, 'bs');
    u.wrap(
      s.run.def.mode === 'detect' && s.run.phase === 2 ? s.run.def.direction : s.run.def.lead,
      mid,
      oy + 103,
      w - 23,
      15,
      paper,
      'center',
      4,
    );
    if (pt) u.text('路线距离约 ' + Math.round(pathLength(line)) + ' 米', mid, oy + 192, 16, mint);
    u.button('map-return', '回到现场', mid - 87, u.h - 87, 174, 48, () => a.back(), 'gold');
  }
}
