export type Control = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  disabled?: boolean;
};
export const ink = '#11305d',
  light = '#fffdf4',
  muted = '#48658a';
const tau = Math.PI * 2;
const palette = {
  blue: ['#79dcff', '#318aff', '#1754c5', '#0d3087', '#062668'],
  navy: ['#559ce5', '#215aab', '#163e89', '#102e68', '#082451'],
  teal: ['#61f4df', '#21cdbc', '#058f98', '#006576', '#093f5c'],
  red: ['#ffa19b', '#ff654f', '#ea4142', '#ac2441', '#881835'],
  gold: ['#fff784', '#ffd128', '#ff9413', '#ef5b0c', '#983501'],
  mint: ['#dafa78', '#9bdf36', '#4fb730', '#317e37', '#235537'],
  off: ['#d3e2ed', '#9eb6ce', '#7793ad', '#58728f', '#3b5275'],
  lilac: ['#dcc2ff', '#ae89fb', '#8561db', '#54399d', '#402b82'],
};
export class Paint {
  c: any;
  images: any;
  controls: Control[] = [];
  h = 844;
  t = 0;
  motion = true;
  pressed = '';
  primary = 'blue';
  constructor(c: any, images: any) {
    this.c = c;
    this.images = images;
  }
  hit(id: string, label: string, x: number, y: number, w: number, h: number, disabled = false) {
    if (id) this.controls.push({ id, label, x, y, w, h, disabled });
  }
  round(x: number, y: number, w: number, h: number, r: number) {
    const c = this.c;
    r = Math.max(0, Math.min(w / 2, h / 2, r));
    c.beginPath();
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
  grad(y: number, h: number, colors: string[]) {
    const gr = this.c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((s, i) => gr.addColorStop(i / (colors.length - 1), s));
    return gr;
  }
  box(x: number, y: number, w: number, h: number, r: number, color: any, line = '', size = 1) {
    const c = this.c;
    this.round(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
    if (line) {
      c.lineWidth = size;
      c.strokeStyle = line;
      c.stroke();
    }
  }
  circle(x: number, y: number, r: number, color: any, line = '', size = 1) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = size;
      c.stroke();
    }
  }
  path(coords: number[], color: string, size = 2, fill = false) {
    const c = this.c;
    c.beginPath();
    c.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
    if (fill) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    } else {
      c.lineWidth = size;
      c.strokeStyle = color;
      c.stroke();
    }
  }
  text(
    value: any,
    x: number,
    y: number,
    size = 16,
    color: any = ink,
    width = 340,
    align = 'center',
    edge = '',
    stroke = 3,
    bold = true,
  ) {
    const c = this.c;
    const s = String(value ?? '');
    c.font =
      (bold ? 'bold ' : '') +
      size +
      'px "Trebuchet MS", "PingFang SC", "Microsoft YaHei", sans-serif';
    c.textBaseline = 'middle';
    c.textAlign = align;
    let w = c.measureText(s).width;
    c.save();
    c.translate(x, y + 0.9);
    if (w > width && w > 0) c.scale(width / w, 1);
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = stroke;
      c.strokeText(s, 0, 0);
    }
    c.fillStyle = color;
    c.fillText(s, 0, 0);
    c.restore();
  }
  outlined(
    value: any,
    x: number,
    y: number,
    size = 18,
    width = 320,
    color = light,
    edge = '#082c69',
  ) {
    this.text(value, x, y + 1.4, size, edge, width, 'center', edge, size * 0.2);
    this.text(value, x, y, size, color, width, 'center', edge, size * 0.16);
  }
  paragraph(
    s: string,
    x: number,
    y: number,
    width: number,
    size = 15,
    line = 23,
    lines = 5,
    color = muted,
    center = true,
    start = 0,
  ) {
    const segments: string[] = [];
    let row = '',
      n = 0;
    for (const char of Array.from(s || '')) {
      const dw = char.charCodeAt(0) > 255 ? size : size * 0.58;
      if (char === '\n' || n + dw > width) {
        segments.push(row);
        row = '';
        n = 0;
        if (char === '\n') continue;
      }
      row += char;
      n += dw;
    }
    if (row) segments.push(row);
    segments
      .slice(start, start + lines)
      .forEach((str, i) =>
        this.text(
          str,
          x,
          y + i * line,
          size,
          color,
          width,
          center ? 'center' : 'left',
          '',
          0,
          false,
        ),
      );
    return segments.length;
  }
  // All rectangular sprites are packed with constant cell sizes. Cover crops
  // within the cell, so no bleed from neighbouring scenes on narrow devices.
  image(
    name: string,
    index: number,
    x: number,
    y: number,
    w: number,
    h: number,
    r = 0,
    cover = true,
    ax = 0.5,
    ay = 0.5,
  ) {
    const im = this.images[name];
    if (!im) return;
    const cols =
      name === 'icons' || name === 'outfits' ? 4 : name === 'streets' || name === 'panels' ? 2 : 1;
    const rows = name === 'icons' ? 4 : name === 'outfits' ? 2 : cols === 2 ? 3 : 1;
    const sw = im.width / cols,
      sh = im.height / rows;
    const gutter = cols === 2 ? 3 : name === 'outfits' ? 2 : 0;
    const scale = (cover ? Math.max : Math.min)(w / (sw - 2 * gutter), h / (sh - 2 * gutter));
    const rw = Math.min(w / scale, sw - 2 * gutter),
      rh = Math.min(h / scale, sh - 2 * gutter);
    const c = this.c;
    if (r) {
      c.save();
      this.round(x, y, w, h, r);
      c.clip();
    }
    c.drawImage(
      im,
      (index % cols) * sw + gutter + (sw - rw - gutter * 2) * ax,
      Math.floor(index / cols) * sh + gutter + (sh - rh - gutter * 2) * ay,
      rw,
      rh,
      x + (w - rw * scale) * ax,
      y + (h - rh * scale) * ay,
      rw * scale,
      rh * scale,
    );
    if (r) c.restore();
  }
  icon(i: number, x: number, y: number, size = 42) {
    this.image('icons', i, x - size / 2, y - size / 2, size, size);
  }
  avatar(x: number, y: number, d: number, f = 4, badge = false, online = false) {
    this.circle(x, y + 2, d / 2 + 2, '#123564');
    this.circle(x, y, d / 2 + 1.5, '#fffef1');
    this.image('panels', f, x - d / 2, y - d / 2, d, d, d / 2, true, f === 4 ? 0.58 : 0.54, 0.32);
    if (badge) this.icon(11, x + d * 0.36, y + d * 0.3, d * 0.56);
    if (online) this.circle(x - d * 0.38, y + d * 0.34, 5, '#81ef4e', light, 2);
  }
  panel(x: number, y: number, w: number, h: number, r = 25) {
    this.box(x - 1, y + 5, w + 2, h + 4, r, 'rgba(70,41,42,.31)');
    this.box(x, y + 4, w, h, r, '#d9a977', '#994e3444', 1.8);
    this.box(x, y, w, h, r, this.grad(y, h, ['#fffef5', '#fff4dd', '#ffe9c2']), '#ffffff', 3);
    this.box(
      x + 4,
      y + 4,
      w - 8,
      h - 8,
      Math.max(0, r - 4),
      'rgba(255,255,255,.04)',
      '#e9b878',
      1.4,
    );
  }
  row(x: number, y: number, w: number, h: number, selected = false, r = 15) {
    this.box(x, y + 2, w, h, r, selected ? '#dd8e27' : '#e7c5a2');
    this.box(
      x,
      y,
      w,
      h,
      r,
      this.grad(y, h, selected ? ['#fff690', '#ffe2a4'] : ['#fffef3', '#fff4e5']),
      selected ? '#f69d20' : '#fffcf3',
      2.5,
    );
  }
  bevel(x: number, y: number, w: number, h: number, style = 'blue', r = 19, down = false) {
    const colors = palette[style === 'blue' ? this.primary : style] || palette.blue;
    const depth = down ? 1 : Math.max(2, Math.min(5, h * 0.072));
    const c = this.c;
    this.box(x - 0.4, y + depth + 2, w + 0.8, h, r, 'rgba(26,44,87,.28)');
    this.box(x, y + depth, w, h, r, colors[3], colors[4], 1.8);
    this.box(
      x,
      y,
      w,
      h,
      r,
      this.grad(y, h, colors.slice(0, 4)),
      style === 'gold' ? '#fffadd' : '#edfaff',
      2.4,
    );
    this.box(
      x + 2.5,
      y + 2.5,
      w - 5,
      h - 5,
      Math.max(0, r - 2),
      'rgba(255,255,255,.02)',
      colors[0],
      1.3,
    );
    c.save();
    this.round(x + 3, y + 3, w - 6, h - 6, r - 2);
    c.clip();
    this.box(
      x + 4,
      y + 2,
      w - 8,
      h * 0.34,
      r * 0.74,
      this.grad(y, h * 0.37, ['rgba(255,255,255,.5)', 'rgba(255,255,255,0)']),
    );
    c.restore();
  }
  glyph(name: string, x: number, y: number, size: number, color = light) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.scale(size / 28, size / 28);
    const line = (a: number[], s = 3.8) => this.path(a, color, s);
    if (name === 'back') {
      line([-2, -8, -11, 0, -2, 8]);
      line([-9, 0, 5, 0, 9, 2, 10, 7]);
    }
    if (['left', 'right', 'jump', 'slide'].includes(name)) {
      c.rotate({ right: 0, left: Math.PI, jump: -Math.PI / 2, slide: Math.PI / 2 }[name]);
      line([-4, -10, 6, 0, -4, 10], 5.5);
    }
    if (name === 'pause') {
      line([-5, -8, -5, 8], 5.2);
      line([5, -8, 5, 8], 5.2);
    }
    if (name === 'home') {
      line([-12, 0, 0, -11, 12, 0]);
      line([-8, -2, -8, 10, -2, 10, -2, 3, 2, 3, 2, 10, 8, 10, 8, -2], 3.1);
    }
    if (name === 'cross') {
      line([-8, -8, 8, 8]);
      line([8, -8, -8, 8]);
    }
    if (name === 'plus') {
      line([-8, 0, 8, 0]);
      line([0, -8, 0, 8]);
    }
    if (name === 'check') line([-10, 0, -3, 7, 10, -8], 4.5);
    if (name === 'play') this.path([-6, -11, 11, 0, -6, 11], color, 1, true);
    if (name === 'fast') {
      line([-11, -8, -4, 0, -11, 8], 4.6);
      line([0, -8, 7, 0, 0, 8], 4.6);
    }
    if (name === 'lock') {
      this.box(-10, -2, 20, 14, 3, color);
      line([-6, -2, -6, -8, -3, -11, 3, -11, 6, -8, 6, -2]);
      this.circle(0, 4, 2.5, '#7b4a37');
    }
    if (name === 'refresh') {
      c.beginPath();
      c.arc(0, 0, 9, 0.43, tau - 0.9);
      c.lineWidth = 3.8;
      c.strokeStyle = color;
      c.stroke();
      line([6, -12, 7, -5, 0, -5], 3.4);
    }
    if (name === 'infinite') {
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(14, -23, 20, 21, 0, 0);
      c.bezierCurveTo(-14, -23, -20, 21, 0, 0);
      c.lineWidth = 3.7;
      c.strokeStyle = color;
      c.stroke();
    }
    if (name === 'music') {
      line([-5, 7, -5, -7, 9, -10, 9, 4], 2.9);
      line([-5, -4, 9, -7], 2);
      this.circle(-8, 7, 4.4, color);
      this.circle(6, 4, 4.4, color);
    }
    if (name === 'sound') {
      this.path([-12, -4, -7, -4, 0, -10, 0, 10, -7, 4, -12, 4], color, 1, true);
      for (const r of [6, 11]) {
        c.beginPath();
        c.arc(0, 0, r, -0.77, 0.77);
        c.lineWidth = 2.7;
        c.strokeStyle = color;
        c.stroke();
      }
    }
    if (name === 'haptics') {
      this.box(-5.5, -10, 11, 20, 2.8, 'transparent', color, 2.3);
      line([-1, 6.4, 1, 6.4], 1.9);
      for (const k of [-1, 1]) line([k * 10, -6, k * 12, -3, k * 10, 0, k * 12, 3, k * 10, 6], 2.1);
    }
    if (name === 'touchButtons') {
      this.path(
        [-12, 6, -10, -4, -7, -8, 7, -8, 10, -4, 12, 6, 11, 9, 8, 9, 4, 4, -4, 4, -8, 9, -11, 9],
        color,
        1,
        true,
      );
      this.path([-8, -2, -3, -2], '#19599a', 2);
      this.path([-5.5, -4.5, -5.5, 0.5], '#19599a', 2);
      this.circle(4, 0, 1.6, '#19599a');
      this.circle(7, -3, 1.6, '#19599a');
    }
    if (name === 'reducedMotion') {
      line([-12, -5, -7, -5], 2.6);
      line([-11, 1, -8, 1], 2.5);
      this.circle(3, 0, 9, 'transparent', color, 2.6);
      line([3, -5, 3, 0, 7, 2], 2.5);
    }
    if (name === 'help') this.text('?', 0, 0, 27, color);
    if (name === 'bars') {
      for (let i = 0; i < 3; i++) line([-8 + i * 8, 8, -8 + i * 8, 3 - i * 6], 4);
    }
    c.restore();
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h = 46,
    style = 'blue',
    icon: any = null,
    size = 18,
    disabled = false,
  ) {
    const down = !!id && this.pressed === id;
    this.hit(id, label, x, y, w, h, disabled);
    y += down ? 3 : 0;
    this.bevel(x, y, w, h, disabled ? 'off' : style, Math.min(h * 0.42, 23), down);
    const d = icon === null ? 0 : Math.min(w * 0.34, h * 0.86);
    if (d) {
      if (typeof icon === 'number') this.icon(icon, x + 8 + d / 2, y + h / 2, d);
      else this.glyph(icon, x + 9 + d / 2, y + h / 2, d * 0.78);
    }
    this.outlined(
      label,
      x + w / 2 + d * 0.48,
      y + h / 2,
      size,
      w - 15 - d,
      light,
      style === 'gold' && !disabled ? '#a53a06' : style === 'mint' ? '#1a6829' : '#15346c',
    );
  }
  roundButton(
    id: string,
    label: string,
    icon: any,
    x: number,
    y: number,
    d = 46,
    style = 'blue',
    dot = false,
  ) {
    this.hit(id, label, x - d / 2, y - d / 2, d, d);
    const down = id === this.pressed;
    y += down ? 3 : 0;
    this.bevel(x - d / 2, y - d / 2, d, d, style, d / 2, down);
    if (typeof icon === 'number') this.icon(icon, x, y, d * 0.85);
    else this.glyph(icon, x, y, d * 0.65);
    if (dot) this.dot(x + d * 0.36, y - d * 0.34);
  }
  dot(x: number, y: number) {
    this.circle(x, y, 7.5, '#f6323d', '#fff5e7', 2);
    this.circle(x - 2, y - 2, 2, '#ffa3a9');
  }
  meter(
    x: number,
    y: number,
    w: number,
    h: number,
    value: number,
    colors = ['#fff376', '#ffab19'],
  ) {
    this.box(x, y, w, h, h / 2, '#0e3571', '#ffffff99', 1.2);
    const size = Math.max(0, Math.min(1, value)) * (w - 4);
    if (size > 0) this.box(x + 2, y + 1.8, size, h - 3.6, h / 2, this.grad(y, h, colors));
  }
  // The shop reuses the same transform on its postcard, in local coordinates.
  entrance(kind: string, direction: number, q: number, width: number, height: number) {
    const c = this.c;
    if (kind === 'slide') c.translate(direction * q * q * width * (92 / 390), 0);
    else if (kind === 'zoom') {
      const s = 1 - 0.14 * q * q + 0.034 * Math.sin(q * Math.PI);
      c.translate(width / 2, height / 2);
      c.scale(s, s);
      c.translate(-width / 2, -height / 2);
    } else if (kind === 'dissolve') c.globalAlpha *= 1 - Math.min(0.91, q);
    else c.translate(0, direction * 13 * q * q);
  }
  sparkle(x: number, y: number, r: number, tint = '#fffbd0') {
    this.path(
      [
        x,
        y - r * 1.42,
        x + r * 0.24,
        y - r * 0.25,
        x + r,
        y,
        x + r * 0.22,
        y + r * 0.17,
        x,
        y + r * 1.42,
        x - r * 0.23,
        y + r * 0.25,
        x - r,
        y,
        x - r * 0.23,
        y - r * 0.2,
      ],
      tint,
      1,
      true,
    );
  }
}
