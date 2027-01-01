import type { Game } from './Game';
import { brown, leaf, mid } from './Board';
import { sizeOf } from './Blueprint';
import { clamp, project } from './Geometry';
import { designs, dirs, methods, quote, tile, type Method, type Piece } from './Joinery';

const title = (i: number) => '图纸 ' + (i + 1);
const inks = ['#ac6c3d', '#b94c35', '#388773', '#f2dfba'];
function sketch(g: Game, list: Piece[], x: number, y: number, side: number) {
  const { w, d } = sizeOf(list);
  const u = side / Math.max(w, d, 2);
  const cx = (v: number) => x + u * (v - (w - 1) / 2),
    cy = (v: number) => y + u * (v - (d - 1) / 2);
  g.rect(x, y, side + 4, side + 4, '#e6edcf', 5, '#b7be96');
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) g.rect(cx(i), cy(j), u - 0.6, u - 0.6, '#f7f7de', 0.5);
  for (const layer of ['ground', 'frame', 'roof', 'edge', 'furniture']) {
    for (const p of list) {
      if (designs[p.k].layer !== layer) continue;
      const a = cx(p.x),
        b = cy(p.z),
        tone = inks[p.c];
      if (layer === 'edge') {
        const [dx, dz] = dirs[p.r];
        g.rect(
          a + dx * u * 0.46,
          b + dz * u * 0.46,
          dx ? u * 0.16 : u,
          dz ? u * 0.16 : u,
          p.k === 10 ? '#edac32' : '#68452c',
          0.4,
        );
      } else if (layer === 'furniture') {
        g.rect(a, b, u * 0.5, u * 0.5, '#f3b742', u * 0.25, '#775c2e', 0.8);
      } else if (layer === 'roof') {
        g.rect(
          a,
          b,
          u * 0.81,
          u * 0.81,
          p.c ? tone : ['#bb8246', '#577884', '#5f8446', '#af5544'][p.k - 13],
          1,
        );
        g.rect(a, b, p.r % 2 ? u * 0.11 : u * 0.82, p.r % 2 ? u * 0.82 : u * 0.11, '#fff2c89c', 1);
      } else {
        g.rect(a, b, u * 0.93, u * 0.93, layer === 'frame' ? '#8f593e' : tone + 'ad', 1);
      }
    }
  }
}
export function library(g: Game, y: number, choosing = false) {
  const b = g.builder;
  g.save.blueprints.forEach((list, i) => {
    const x = mid + (i % 2 ? 81 : -81),
      cy = y + Math.floor(i / 2) * 99;
    const id = (choosing ? 'store-' : 'sketch-') + i;
    g.rect(x, cy + 3, 155, 90, '#bb8c50', 15);
    g.rect(x, cy, 155, 90, g.pressed === id ? '#ffdfa6' : '#fff9e9', 15, '#dcb777', 1.5);
    const status = list
      ? choosing
        ? '点此替换'
        : '自制补料 ' +
          quote(
            list.map((p) => p.k),
            g.save.lot.stock,
            0,
          ).cost +
          ' 金币'
      : choosing
        ? '存到这里'
        : '框选已建区域';
    if (list) {
      sketch(g, list, x - 44, cy - 10, 48);
      g.text(title(i), x + 27, cy - 21, 17, brown);
      const { w, d } = sizeOf(list);
      g.text(w + '×' + d + ' · ' + list.length + ' 件', x + 27, cy + 2, 13, brown, 83);
    } else {
      g.text('＋', x - 44, cy - 11, 30, leaf);
      g.text(title(i), x + 17, cy - 11, 17, brown);
    }
    g.text(status, x, cy + 27, 14, leaf, 140);
    g.hit(id, title(i) + ' ' + status, x, cy, 154, 90, () =>
      choosing ? b.saveBox(g, i) : b.openSketch(g, i),
    );
  });
}
export function sketchMenu(g: Game) {
  const b = g.builder,
    back = () => b.back(g);
  if (b.screen === 'slots') {
    const y = g.panel('存到我的图纸', 475, back);
    g.text('各园共用 · 不带走原有实物和材料', mid, y + 63, 16, leaf, 312);
    library(g, y + 139, true);
    g.button('back-box', '返回框选', mid, y + 419, 184, back, 'milk');
    return;
  }
  const list = g.save.blueprints[b.slot];
  if (!list) return;
  const { w, d } = sizeOf(list);
  if (b.screen === 'sketch') {
    const y = g.panel(title(b.slot), 538, back);
    sketch(g, list, mid, y + 148, 150);
    g.text(w + ' × ' + d + ' 格 · ' + list.length + ' 件 · 保留原配色', mid, y + 254, 17, leaf);
    g.caption('使用本园库存，试摆免费', mid, y + 287, 15, 301);
    methods.forEach((label, i) => {
      const x = mid + 103 * (i - 1);
      g.p.image(['@work', '@stack', 'kit18'][i], x - 24, y + 329, 31);
      g.caption(label, x + 17, y + 329, 14, 54);
      g.p.image('art9', x - 18, y + 359, 20);
      g.text(
        quote(
          list.map((p) => p.k),
          g.save.lot.stock,
          i as Method,
        ).cost,
        x + 14,
        y + 359,
        16,
        leaf,
        54,
      );
    });
    g.button('stamp', '到本园试摆', mid, y + 414, 190, () => b.choose(g, 0, list));
    g.button('redraw', '重新框选', 114, y + 478, 132, () => b.frame(g, b.slot), 'milk', 43, 16);
    g.button('erase', '删除图纸', 274, y + 478, 132, () => b.show(g, 'erase'), 'milk', 43, 16);
  } else {
    const erase = b.screen === 'erase';
    const y = g.panel((erase ? '删除' : '替换') + title(b.slot), 353, back);
    sketch(g, list, mid, y + 112, 105);
    g.text('原图 ' + w + ' × ' + d + ' 格 · ' + list.length + ' 件', mid, y + 192, 17);
    g.text('只改图纸，所有院子的实物都不变', mid, y + 230, 15, leaf);
    g.button('keep-sketch', '保留', 114, y + 290, 142, back);
    g.button(
      'change-sketch',
      erase ? '确认删除' : '确认替换',
      273,
      y + 290,
      142,
      () => (erase ? b.erase(g) : b.saveBox(g, b.slot)),
      'milk',
    );
  }
}
export function boxOutline(g: Game) {
  const b = g.builder,
    v = b.view,
    box = b.selection;
  if (!box) return;
  const { left, back, w, d } = box.bounds;
  const a = project(v.view, [(left - 0.5) * tile, 0, (back - 0.5) * tile]);
  const z = project(v.view, [(left + w - 0.5) * tile, 0, (back + d - 0.5) * tile]);
  const crop = (x: number) => clamp(x - g.pad, g.left - 8, g.right + 8);
  const l = crop(a.x),
    r = crop(z.x),
    t = clamp(a.y, 0, g.h),
    bottom = clamp(z.y, 0, g.h);
  if (r <= l || bottom <= t) return;
  const c = box.error ? '#ff7654' : '#ffda5e';
  g.rect((l + r) / 2, (t + bottom) / 2, r - l, bottom - t, c + '39', 3, c, 3);
  for (const x of [l, r]) for (const y of [t, bottom]) g.rect(x, y, 11, 11, c, 3, '#54311a');
}
export function boxTools(g: Game, y: number) {
  const b = g.builder,
    area = b.selection;
  const label = area
    ? area.bounds.w + ' × ' + area.bounds.d + ' 格 · ' + area.ids.length + ' 件'
    : '最多 8 × 8 格 · 64 件';
  g.tag(
    b.corner ? '点另一个角，或直接使用这一格' : '点两处对角选区 · 包含屋顶和边墙',
    mid,
    y - 114,
    301,
    14,
  );
  g.text('框选 · ' + label, mid, y - 59, 18, brown, 310);
  const valid = area && !area.error;
  g.text(
    area?.error || '保留每件的朝向和颜色',
    mid,
    y - 14,
    15,
    area?.error ? '#a53920' : leaf,
    301,
  );
  g.button(
    'reset-box',
    '重选',
    80,
    y + 46,
    81,
    () => {
      b.corner = b.selection = undefined;
    },
    'milk',
    44,
    16,
  );
  g.button(
    'move-box',
    '整体搬移',
    181,
    y + 46,
    101,
    () => b.moveBox(g),
    valid ? 'milk' : 'off',
    44,
    15,
  );
  g.button(
    'save-box',
    '存图纸' + (b.slot < 0 ? '' : ' ' + (b.slot + 1)),
    296,
    y + 46,
    111,
    () => b.saveBox(g, b.slot),
    valid ? 'green' : 'off',
    44,
    16,
  );
}
