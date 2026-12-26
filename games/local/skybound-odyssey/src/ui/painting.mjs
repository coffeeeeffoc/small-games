// The journal is drawn in the same 844 × 396 coordinate space on the web and
// on native mini-game canvases. Only the input & accessibility bridges differ.
export const PAINTINGS = {
  poses: 'poses',
  skyport: 'skyport',
  couriers: 'couriers',
  relics: 'relics',
  cover: 'cover',
  night: 'vistas/orbit',
  jade: 'vistas/falls',
  dusk: 'vistas/rail',
};
export async function loadPaintings(image, keys = PAINTINGS) {
  const art = {};
  await Promise.all(
    Object.entries(keys).map(async ([key, file]) => {
      art[key] = await image('./art/' + file + '.webp');
    }),
  );
  return art;
}
export const ink = '#fff5de',
  gold = '#ffdb89',
  light = '#8ff6ff',
  shadow = '#322032';
export const TAU = Math.PI * 2;
const headingFont = 'KaiTi,STKaiti,"Kaiti SC","Songti SC","Noto Serif CJK SC",SimSun,serif';
export const bodyFont = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
// The hand-painted atlas has variable gutters, especially around the wing tips.
const rows = [0, 308, 605, 893, 1246];
const columns = [
  [0, 323, 630, 941, 1263],
  [0, 310, 636, 955, 1263],
  [0, 316, 641, 928, 1263],
  [0, 325, 615, 948, 1263],
];
const fills = {
  gold: ['#283e68', '#0b1938', '#ffdb91', '#c59053'],
  sea: ['#146375', '#063145', '#91f3f6', '#51bfce'],
  rose: ['#763f62', '#371c43', '#ffd0ba', '#f69098'],
  night: ['#443074', '#140f33', '#ffdead', '#bea0ff'],
  jade: ['#1a6764', '#062f40', '#fff1a5', '#74dabe'],
};
export function painting(
  context,
  art,
  { width, height, scale = 1, safe = {}, tint = 'gold', pressed = '', time = 0, reduced = false },
) {
  const c = context,
    hot = [];
  const { top = 0, bottom = 0, left = 0, right = 0 } = safe;
  const unit = Math.min((width - left - right) / 844, (height - top - bottom) / 396);
  const ox = left + (width - left - right - 844 * unit) / 2,
    oy = top + (height - top - bottom - 396 * unit) / 2;
  const xmin = -ox / unit,
    ymin = -oy / unit,
    W = width / unit,
    H = height / unit;
  const edge = safe.tap?.project(844, 396, unit, ox, oy).rightAt(824, 2, 62) ?? 824;
  const fit = (edge - 255) / (824 - 255);
  const headerX = (x) => 255 + (x - 255) * fit;
  const palette = fills[tint] || fills.gold;
  const t = reduced ? 0 : time / 1000;
  c.setTransform(scale * unit, 0, 0, scale * unit, scale * ox, scale * oy);
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineCap = 'round';
  function rect(x, y, w, h, r = 0) {
    c.beginPath();
    if (!r) {
      c.rect(x, y, w, h);
      return;
    }
    r = Math.min(w / 2, h / 2, r);
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }
  function paint(fill, stroke, weight = 1) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = weight;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function shade(color, blur = 6) {
    c.shadowColor = color;
    c.shadowBlur = blur * scale * unit;
  }
  function grad(x, y, x1, y1, ...colors) {
    const g = c.createLinearGradient(x, y, x1, y1);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function line(x, y, x2, y2, color = '#ffeac785', width = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    paint(null, color, width);
  }
  function circle(x, y, r, fill, stroke, weight = 1) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    paint(fill, stroke, weight);
  }
  function star(x, y, r, color = gold, glow = true) {
    c.save();
    if (glow) shade('#ffb748', r * 1.5);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const d = i % 2 ? r * 0.23 : r,
        a = (i * TAU) / 8;
      if (i) c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 1.23);
      else c.moveTo(x + d, y);
    }
    c.closePath();
    paint(color);
    c.restore();
  }
  function rule(x, y, w, color = gold) {
    line(
      x - w / 2,
      y,
      x + w / 2,
      y,
      grad(x - w / 2, y, x + w / 2, y, '#fff4c300', color, '#fff4c300'),
      1.35,
    );
    star(x, y, 4.5, color);
  }
  function label(
    value,
    x,
    y,
    size = 20,
    color = ink,
    max = 800,
    align = 'center',
    weight = 'bold',
  ) {
    c.save();
    c.textAlign = align;
    c.font = weight + ' ' + size + 'px ' + (size >= 26 ? headingFont : bodyFont);
    c.fillStyle = color;
    if (color !== shadow) {
      shade('#07142d', 4);
      c.shadowOffsetY = 1.4 * unit * scale;
    }
    c.fillText(String(value), x, y, max);
    c.restore();
  }
  function wrap(value, x, y, size, w, lines = 2, color = ink, align = 'left') {
    const parts = [];
    let row = '';
    c.save();
    c.font = 'bold ' + size + 'px ' + (size >= 26 ? headingFont : bodyFont);
    for (const ch of Array.from(String(value))) {
      if (ch === '\n' || (row && c.measureText(row + ch).width > w)) {
        parts.push(row);
        row = '';
      }
      if (ch !== '\n') row += ch;
    }
    if (row) parts.push(row);
    c.restore();
    for (let i = 0; i < Math.min(lines, parts.length); i++) {
      label(
        parts.length > lines && i === lines - 1 ? parts[i].slice(0, -1) + '…' : parts[i],
        x,
        y + i * size * 1.32,
        size,
        color,
        w,
        align,
      );
    }
    return parts.length;
  }
  function picture(key, x, y, w, h, col = 0, row = 0, grid = 1, crop = 'cover', margin = 0) {
    const img = art[key];
    if (!img?.width || !img.height) return;
    const sw = img.width / grid,
      sh = img.height / grid;
    const k = (crop === 'cover' ? Math.max : Math.min)(w / sw, h / sh) / (1 - margin * 2);
    const dw = Math.min(w, sw * k),
      dh = Math.min(h, sh * k);
    c.drawImage(
      img,
      col * sw + (sw - dw / k) / 2,
      row * sh + (sh - dh / k) / 2,
      dw / k,
      dh / k,
      x + (w - dw) / 2,
      y + (h - dh) / 2,
      dw,
      dh,
    );
  }
  function icon(index, x, y, d, glow = false) {
    c.save();
    if (glow) shade('#ffc259', 10);
    const i = index % 4,
      k = Math.floor(index / 4),
      q = columns[k],
      w = q[i + 1] - q[i],
      h = rows[k + 1] - rows[k];
    const u = d / Math.max(w, h);
    c.drawImage(art.relics, q[i], rows[k], w, h, x - (w * u) / 2, y - (h * u) / 2, w * u, h * u);
    c.restore();
  }
  function hero(index, x, y, size, r = 18, border = gold) {
    c.save();
    rect(x - size / 2, y - size / 2, size, size, r);
    c.clip();
    picture(
      'couriers',
      x - size / 2,
      y - size / 2,
      size,
      size,
      index % 2,
      Math.floor(index / 2),
      2,
      'cover',
      0.013,
    );
    c.restore();
    rect(x - size / 2, y - size / 2, size, size, r);
    paint(null, border, 2);
  }
  function pose(index, x, y, w, row) {
    const image = art.poses;
    if (!image) return;
    const width = image.width / 4,
      height = image.height / 3,
      h = (w * height) / width;
    c.drawImage(image, index * width, row * height, width, height, x - w / 2, y - h / 2, w, h);
  }
  function glint(control) {
    const x = (control.x - ox) / unit + 9,
      y = (control.y - oy) / unit + 7;
    const q = Math.sin(t * 3.7);
    star(x + q * 2, y, 9 + q * 2, '#fff7af');
    star(x + 11, y + 5, 3.7 - q, '#fffdf0');
  }
  function backdrop(key = 'skyport', opacity = 0.12) {
    c.fillStyle = '#091733';
    c.fillRect(xmin, ymin, W, H);
    picture(key, xmin, ymin, W, H);
    c.fillStyle = 'rgba(7,16,49,' + opacity + ')';
    c.fillRect(xmin, ymin, W, H);
    c.fillStyle = grad(
      0,
      ymin,
      0,
      ymin + H,
      '#081535cf',
      '#10224c00',
      '#06103900',
      '#0a183b21',
      '#041431c7',
    );
    c.fillRect(xmin, ymin, W, H);
    for (let i = 0; i < 45; i++) {
      const x = xmin + ((((i * 971.5 + 3 * Math.sin(t + i)) % W) + W) % W);
      const y = ymin + H - ((i * 72.3 + t * (3 + (i % 11))) % H);
      c.save();
      c.globalAlpha = 0.53 + 0.35 * Math.sin(i + t * 1.31);
      if (i % 4) circle(x, y, 1.4, '#ffdc91');
      else star(x, y, 2.4 + (i % 4), '#fff1b4');
      c.restore();
    }
  }
  function panel(x, y, w, h, opacity = 0.85, r = 18) {
    c.save();
    c.globalAlpha *= opacity;
    rect(x, y, w, h, r);
    paint(grad(x, y, x + w * 0.6, y + h, palette[0], palette[1], '#091634'), palette[2], 1.3);
    c.restore();
  }
  function hit(id, title, x, y, w, h, act, disabled = false) {
    if (disabled) return;
    const sw = Math.max(44, w * unit),
      sh = Math.max(44, h * unit);
    hot.push({
      id,
      title,
      act,
      x: unit * x + ox - sw / 2,
      y: unit * y + oy - sh / 2,
      w: sw,
      h: sh,
    });
  }
  function button(id, title, x, y, w, act, opts = {}) {
    if (y === 33 && x > 255 && fit < 1) {
      x = headerX(x);
      w *= fit;
    }
    const {
      height: h = 50,
      primary = false,
      selected = false,
      disabled = false,
      icon: mark,
      small = false,
      detail = '',
      size = small ? 18 : 23,
      aria = title,
    } = opts;
    const down = id === pressed;
    hit(id, aria, x, y, w, Math.max(h, 57), act, disabled);
    c.save();
    c.translate(x, y);
    if (down) c.scale(0.95, 0.95);
    if (disabled) c.globalAlpha *= 0.75;
    const l = -w / 2,
      top = -h / 2;
    const goldFill = primary || selected;
    const path = (inset) => {
      if (!primary) {
        rect(l + inset, top + inset, w - 2 * inset, h - 2 * inset, h * 0.5);
        return;
      }
      const edge = w / 2 - inset,
        side = edge - Math.min(18, w * 0.15),
        a = h / 2 - inset;
      c.beginPath();
      c.moveTo(-edge, 0);
      c.lineTo(-side, -a);
      c.lineTo(side, -a);
      c.lineTo(edge, 0);
      c.lineTo(side, a);
      c.lineTo(-side, a);
      c.closePath();
    };
    path(0);
    shade(selected ? '#ffb74a' : '#081125', 7);
    paint(
      goldFill
        ? grad(0, top, 0, -top, '#ffce82', '#fffbea', '#fff6e3', '#eeb46e')
        : grad(0, top, 0, -top, palette[0] + 'ee', palette[1] + 'f5', '#14274ae8'),
      '#532e13',
      3.7,
    );
    c.shadowBlur = 0;
    path(0);
    paint(null, disabled ? '#b1b2b8' : palette[2], 1.55);
    if (goldFill) {
      path(3.2);
      paint(null, '#ae622e', 0.95);
    }
    const hasMark = mark !== undefined;
    const ico = hasMark ? Math.min(58, h * 0.98, w * 0.28) : 0;
    const offset = hasMark ? (ico + 8) / 2 : 0;
    const textWidth = w - (primary ? 38 : 26) - (hasMark ? ico + 8 : 0);
    if (hasMark) icon(mark, l + ico / 2 + 12, 0, ico, selected);
    label(
      title,
      offset,
      detail ? -9 : 0,
      size,
      goldFill ? shadow : disabled ? '#c3cad9' : ink,
      textWidth,
    );
    if (detail) label(detail, offset, 12, 15, goldFill ? shadow : gold, textWidth);
    c.restore();
    if (opts.dot) circle(x + w / 2 - 7, y - h / 2 + 6, 6.5, '#ff483b', '#ffe397', 1.4);
  }
  function back(act, title = '返回') {
    hit('back', title, 44, 33, 66, 60, act);
    circle(44, 33, pressed === 'back' ? 18 : 21, '#091937ca', gold, 1.6);
    line(33, 33, 55, 33, ink, 2.2);
    line(33, 33, 41, 25, ink, 2.2);
    line(33, 33, 41, 41, ink, 2.2);
  }
  function gauge(x, y, w, h, value, from, to) {
    rect(x, y, w, h, h / 2);
    paint('#030e22b8', gold, 1.2);
    if (value > 0) {
      rect(x + 2, y + 2, Math.max(1, (w - 4) * Math.min(1, value)), h - 4, h / 2 - 2);
      paint(grad(x, y, x + w, y, from, to));
      star(x + 2 + (w - 4) * Math.min(1, value), y + h / 2, h * 0.53, '#fff9c2');
    }
  }
  return {
    c,
    art,
    hot,
    pressed,
    t,
    unit,
    headerX,
    fit,
    xmin,
    ymin,
    W,
    H,
    paint,
    shade,
    rect,
    grad,
    line,
    circle,
    star,
    rule,
    label,
    wrap,
    picture,
    icon,
    hero,
    pose,
    glint,
    backdrop,
    panel,
    hit,
    button,
    back,
    gauge,
  };
}
export function pick(hot, x, y) {
  return hot.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
}
