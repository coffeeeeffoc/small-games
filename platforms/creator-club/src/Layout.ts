import type { Club } from './Club';
import { host } from './Host';
import { Paint, clamp, cut } from './Paint';
import type { Action, Box } from './Paint';
export type { Action, Box } from './Paint';
export function area(x: number, y: number, w: number, h: number): Box {
  return { x, y, w, h, cx: x + w / 2, bottom: y + h };
}
export function row(v: Paint, b: Box, y: number, items: Action[], h = 48, gap = 8, size = 16) {
  const w = (b.w - (items.length - 1) * gap) / items.length;
  items.forEach(([label, fn, kind = 'light', icon = -1, id], i) =>
    v.button(id || label, label, b.x + (w + gap) * i, y, w, h, fn, kind, icon, size),
  );
}
export function screen(c: Club, home = false) {
  const v = c.v,
    { w, h, mid } = v;
  const theme = c.equip['主题'];
  const tint = theme === 'dusk' ? '#8DA9E8' : theme === 'dawn' ? '#FFDBA1' : '#FFFFFF';
  const scene = v.scene(theme),
    art = v.frames[scene];
  const ratio = art ? art.rect.width / art.rect.height : 1;
  const sw = Math.max(v.screenW, v.screenH * ratio);
  v.image(scene, v.screenW / 2 - v.left, v.screenH / 2 - v.top, sw, sw / ratio);
  if (home) {
    if (v.wide === v.street) v.poster('hero', tint);
    else if (v.street) {
      const size = Math.min(w, h * 0.51);
      if (size >= w * 0.82) v.image('alternate', mid, 59 + size / 2, size, size, tint);
      else v.image('hero', mid, 62 + w * 0.25, w, w * 0.5, tint);
    } else v.poster('alternate', tint);
  } else v.box(-v.left, -v.top, v.screenW, v.screenH, v.street ? v.t.dim : '#00182D39');
  if (theme) {
    for (let i = 0; i < 19; i++) {
      const x = ((i * 237 + 7) % (w - 14)) + 7,
        y = (i * 129 + 13) % h;
      if (theme === 'dusk') {
        v.dot(x, y, i % 2 ? 2 : 1.4, '#FFF4AC');
        v.line(x - 4, y, x + 4, y, '#FFFCE0', 0.8);
        v.line(x, y - 5, x, y + 5, '#FFFCE0', 0.8);
      } else if (theme === 'snow') v.dot(x, y, 2.3, '#FFFFFFD9');
      else
        v.path(
          [x - 6, y + 5, x - 3, y - 3, x + 8, y - 6, x + 5, y + 2],
          theme === 'peach' ? '#FFABB7DC' : theme === 'willow' ? '#AECC4ACC' : '#FFAD3CBB',
        );
    }
  }
}
export function badge(
  v: Paint,
  x: number,
  y: number,
  size: number,
  icon: number,
  selected = false,
) {
  v.dot(x, y, size * 0.49, selected ? v.t.hot : v.t.card, v.t.edge, 2);
  v.image(icon, x, y, size * 0.97);
}
export function avatar(c: Club, x: number, y: number, size: number) {
  const v = c.v;
  if (v.style === 'yard') {
    v.dot(x, y, size * 0.49, v.t.hot, v.t.edge, 2);
    const face = c.equip['头像'];
    v.image(
      face?.startsWith('face-')
        ? 'mates' + face.slice(5)
        : face === 'portrait'
          ? 'friends10'
          : 'friends11',
      x,
      y,
      size,
    );
  } else badge(v, x, y, size, c.equip['头像'] === 'portrait' ? 1 : 0, true);
  if (c.equip['装饰'] === 'laurel')
    v.image(15, x + 0.22 * size, y - size * 0.39, size * 0.54, size * 0.54, '#FFFFFF', -11);
}
// Use the full portrait print for short lists. Denser text pages fade the
// landscape behind captions. The landscape runner stays outside the hit area.
function printedPanel(c: Club, pad: number, y: number, bottom: number, dx: number) {
  const v = c.v,
    { t } = v;
  const width = v.w - 2 * pad,
    height = bottom - y;
  const paper = v.frames.paper && !c.data.highContrast && v.street === v.wide;
  const theme = c.equip['主题'];
  const x = pad + dx;
  let rail = 0;
  if (paper && v.street && width >= 654 && width > height * 1.7) {
    const crop = Math.min(width - 6, height * 2.25);
    rail = Math.min(width - 2 * dx - 464, crop * 0.253);
    v.panel(pad, y, width, height, '#021932');
    v.image('paper', pad + 3 + crop / 2, y + height / 2, crop, height - 6);
    if (theme) v.box(x + rail - 6, y + 4, width - dx - rail, height - 8, t.panel + 'F1', 5);
    v.line(pad + 16, y, pad + width * 0.37, y, t.accent, 2);
    v.line(pad + width * 0.44, y, pad + width - 18, y, t.line, 1.4);
    for (let i = 0; i < 3; i++)
      v.line(
        v.w - pad - 26 - i * 7,
        bottom - 3,
        v.w - pad - 19 - i * 7,
        bottom - 10,
        t.accent,
        2.4,
      );
  } else if (paper && !v.street) {
    const sparse = [
      'friends',
      'mail',
      'letter',
      'member',
      'chat',
      'rooms',
      'help',
      'shop',
      'bag',
      'rank',
      'tasks',
    ].includes(c.page);
    const tint = theme === 'dusk' ? '#385594' : theme === 'dawn' ? '#FFDEA5' : '#FFFFFF';
    v.panel(pad, y, width, height, t.panel);
    const inset = v.ink ? 6 : 4;
    v.image('paper', v.mid, y + height / 2, width - inset * 2, height - inset * 2, tint);
    if (!sparse || theme)
      v.box(
        pad + inset,
        y + inset,
        width - inset * 2,
        height - 2 * inset,
        t.panel + (theme ? 'B3' : '96'),
      );
    if (v.ink) v.box(pad + 5, y + 5, width - 10, height - 10, '', 2, '#BE9959', 1.1);
    else v.box(pad + 3, y + 3, width - 6, height - 6, '', 14, '#FFFCEA', 4);
  } else v.panel(pad, y, width, height, t.panel + (v.street ? 'EF' : 'FA'));
  return area(x + rail, y + 12, width - 2 * dx - rail, height - 24);
}
export function header(c: Club, title: string, icon = 4, right?: Action): Box {
  if (c.v.controls) return c.v.controls.header(title, icon, right);
  const v = c.v,
    { w, h, t } = v;
  const pad = v.wide ? Math.max(16, (w - 780) / 2) : 12;
  const dev = c.dev && host.SmallGamesDev ? Math.max(0, 65 - pad - v.left) : 0;
  const row = v.fitHeader(pad, v.wide ? 5 : 12, w - 2 * pad - dev, 49, 198);
  const top = row.y,
    safe = w - 2 * pad - row.width;
  const slot = area(pad, top, w - 2 * pad - safe, 49);
  v.button('返回', '返回', pad, top, 70, 48, () => c.back(), 'light', -1, 16);
  const rightW = Math.min(97, slot.w * 0.26);
  if (right)
    v.button(
      right[4] || right[0],
      right[0],
      w - pad - rightW - safe,
      top,
      rightW,
      48,
      right[1],
      right[2] || 'accent',
      right[3] ?? -1,
      15,
    );
  else
    v.button(
      '金币',
      c.net.balance,
      w - pad - rightW - safe,
      top,
      rightW,
      48,
      () => c.open('tasks'),
      'light',
      8,
      15,
    );
  const room = slot.w - 70 - rightW - 14;
  const titleW = Math.min(room, Math.max(151, title.length * 24 + 72), 281);
  const iw = titleW > title.length * 17 + 42 ? 32 : 0;
  const center = slot.cx + (70 - rightW) / 2;
  const start = center - titleW / 2;
  if (v.street) {
    v.path(
      [
        start + 10,
        top + 1,
        start + titleW,
        top + 1,
        start + titleW - 10,
        top + 46,
        start,
        top + 46,
      ],
      '#031B31F5',
      t.accent,
      1.3,
    );
    v.line(start + 9, top + 46, start + titleW * 0.42, top + 46, t.accent, 3.5);
  } else if (v.ink) {
    const l = start,
      r = start + titleW;
    v.path(
      [
        l,
        top + 23,
        l + 11,
        top + 2,
        r - 11,
        top + 2,
        r,
        top + 23,
        r - 11,
        top + 44,
        l + 11,
        top + 44,
      ],
      '#FFF2D7',
      '#725433',
      1.6,
    );
    v.line(l + 13, top + 6, r - 13, top + 6, '#BD944D', 1);
    v.line(l + 13, top + 40, r - 13, top + 40, '#BD944D', 1);
  } else v.panel(start, top + 1, titleW, 43, '#FFF9E9', 20);
  if (iw) v.image(icon, start + 26, top + 22, iw);
  v.text(
    title,
    center + iw * 0.46,
    top + 23,
    22,
    v.street ? '#FFF7E4' : v.ink ? '#193B32' : '#133963',
    titleW - iw - 21,
    true,
  );
  const y = top + 54,
    bottom = h - (v.wide ? 10 : 17);
  const dx = clamp(slot.w * 0.038, 12, 21);
  return printedPanel(c, pad, y, bottom, dx);
}
export function caption(v: Paint, b: Box, y: number, text: string, size = 15) {
  const width = Math.min(b.w, Math.max(112, Array.from(text).length * size + 30));
  v.box(b.cx - width * 0.5, y - 16, width, 33, v.t.card + 'FA', v.radius, v.t.line, 1);
  v.text(text, b.cx, y, size, v.t.ink, width - 13, true);
}
export function cards(
  v: Paint,
  b: Box,
  count: number,
  cols: number,
  fn: (box: Box, i: number) => void,
  gap = 10,
) {
  const rows = Math.ceil(count / cols);
  const w = (b.w - (cols - 1) * gap) / cols,
    h = (b.h - (rows - 1) * gap) / rows;
  for (let i = 0; i < count; i++)
    fn(area(b.x + (w + gap) * (i % cols), b.y + (h + gap) * Math.floor(i / cols), w, h), i);
}
export function pager(c: Club, b: Box, n: number, size: number, onTurn?: () => void) {
  const count = Math.max(1, Math.ceil(n / size));
  c.index = clamp(c.index, 0, count - 1);
  if (count <= 1) return;
  const go = (dir: number) => () => {
    c.index = clamp(c.index + dir, 0, count - 1);
    onTurn?.();
    c.refresh();
  };
  const y = b.bottom - 47,
    w = Math.min(109, b.w * 0.32);
  c.v.button('上一页', '上一页', b.x, y, w, 47, c.index ? go(-1) : null, 'quiet');
  const sizeW = Math.min(105, b.w - 2 * w - 10);
  c.v.box(b.cx - sizeW * 0.5, y + 3, sizeW, 38, c.v.t.panel + 'ED', c.v.radius);
  c.v.text(c.index + 1 + ' / ' + count, b.cx, y + 21, 16, c.v.t.ink, sizeW - 3, true);
  c.v.button(
    '下一页',
    '下一页',
    b.x + b.w - w,
    y,
    w,
    47,
    c.index < count - 1 ? go(1) : null,
    'quiet',
  );
}
export function list(
  c: Club,
  b: Box,
  data: any[],
  empty: string,
  draw: (item: any, box: Box, i: number) => void,
  min = 65,
  plain = false,
) {
  const v = c.v;
  const more = data.length * min > b.h + 1;
  const size = Math.max(1, Math.floor((b.h - (more ? 52 : 0)) / min));
  const step = Math.min(min + 13, (b.h - (more ? 52 : 0)) / size);
  pager(c, b, data.length, size);
  if (!data.length) {
    const iw = Math.min(v.style === 'yard' ? 137 : 110, b.h * 0.41);
    const emptyIcon =
      v.style === 'yard'
        ? ((
            { friends: 5, rooms: 'rivals', chat: 'plane', rank: 'medal', mail: 9 } as Record<
              string,
              string | number
            >
          )[c.page] ?? 9)
        : (
            { friends: 20, rooms: 26, shop: 13, chat: 27, rank: 28, mail: 27 } as Record<
              string,
              number
            >
          )[c.page] || 9;
    const y = b.y + b.h * 0.38;
    if (b.h > 88) v.image(emptyIcon, b.cx, y, iw);
    caption(v, b, b.h > 88 ? y + iw * 0.57 + 21 : b.y + b.h * 0.5, empty);
  }
  data.slice(c.index * size, (c.index + 1) * size).forEach((item, i) => {
    const r = area(b.x, b.y + step * i, b.w, step - 6);
    if (!plain) v.box(r.x, r.y, r.w, r.h, v.t.card, v.radius - 1, v.t.line, 1.3);
    draw(item, r, i + c.index * size);
  });
}
export function drawer(c: Club, title: string, width: number, height: number) {
  const v = c.v,
    w = Math.min(width, v.w - 30),
    h = Math.min(height, v.h - 24);
  const x = (v.w - w) / 2,
    y = (v.h - h) / 2;
  v.hits = [];
  v.box(-v.left, -v.top, v.screenW, v.screenH, '#00152299');
  if (v.controls) v.controls.drawer(title, area(x, y, w, h));
  else {
    v.panel(x, y, w, h);
    v.text(title, v.mid, y + 32, 22, v.t.ink, w - 32, true);
  }
  return area(x + 16, y + 56, w - 32, h - 72);
}
export function overlays(c: Club) {
  const v = c.v,
    { w, h, t } = v;
  const q = c.pendingEntry;
  if (q) {
    const b = drawer(c, q.title, 395, q.input ? 196 : 222);
    if (q.input) {
      v.box(b.x, b.y + 3, b.w, 49, '#FFFDF2', 8, t.accent, 2);
      q.input.place(b.cx, b.y + 27, b.w - 12);
      v.hit('输入', b.x, b.y, b.w, 55, () => q.input?.focus());
    } else if (v.controls) v.controls.prompt(q.body, b);
    else v.paragraph(q.body, b.cx, b.y + 12, b.w - 8, 16, 3, t.sub, true);
    row(v, b, b.bottom - 48, [
      ['取消', () => c.hidePrompt()],
      [q.yes, () => c.acceptPrompt(), 'hot', -1, '确认'],
    ]);
  }
  if (c.rewarding || c.wheel || c.net.joining || c.tap.busy) v.hits = [];
  if (c.rewarding) {
    v.box(-v.left, -v.top, v.screenW, v.screenH, '#02183096');
    v.text('等待激励视频…', v.mid, h / 2, 18, '#FFFFFF', w - 26, true);
  }
  const note =
    c.toastText ||
    (c.net.working || c.tap.busy
      ? '正在连接…'
      : c.online && !c.net.available && !(c.g.multiplayerVersion && c.page === 'play')
        ? '连接中断 · 正在恢复'
        : c.net.emoteText);
  if (note) {
    const y = q ? h * 0.5 - 134 : c.page === 'play' ? h * 0.185 : h * 0.71;
    const icon = note === c.net.emoteText ? c.net.emoteIcon : 0;
    if (v.controls) v.controls.notice(note, y, icon);
    else {
      const bw = Math.min(w - 28, Math.max(138, note.length * 16 + (icon ? 73 : 36)));
      v.box(v.mid - bw * 0.5, y - 20, bw, 40, '#071E36F3', 19, '#FDE8AA', 1.3);
      if (icon) v.image(icon, v.mid - bw * 0.5 + 23, y - 3, 46);
      v.text(note, v.mid + (icon ? 20 : 0), y, 15, '#FFF4D2', bw - (icon ? 59 : 18), true);
    }
  }
  v.controls?.finish();
  if (c.trial && !q) {
    v.box(v.mid - 46, h - 19, 92, 19, '#752647', 6);
    v.text('开发试用', v.mid, h - 10, 13, '#FFE7BF', 85, true);
  }
}
