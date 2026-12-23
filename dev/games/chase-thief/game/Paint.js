                       
             
                
            
            
            
            
                     
  
export const ink = '#112f48',
  light = '#fff5d8',
  muted = '#40576b';
const tau = Math.PI * 2;
const palette = {
  blue: ['#1f6481', '#104363', '#0e3555'],
  navy: ['#173955', '#0d2946', '#0c2238'],
  teal: ['#177b78', '#12615e', '#0a434b'],
  red: ['#c75038', '#a32d27', '#79232c'],
  mint: ['#278172', '#15604c', '#0a4239'],
  lilac: ['#715889', '#534576', '#3c3263'],
  off: ['#8393a2', '#667887', '#546570'],
  gold: ['#ffdc69', '#ffc148', '#ed8a20'],
};
// Source coordinates in the 1536 x 1024 master atlas, including edge padding.
const frames = {
  ticket: [20, 84, 1038, 357],
  crest: [18, 514, 1040, 414],
  porthole: [1085, 47, 430, 430],
  buoy: [1074, 513, 450, 450],
};
export class Paint {
  c     ;
  images     ;
  controls            = [];
  h = 844;
  t = 0;
  motion = true;
  pressed = '';
  primary = 'blue';
  constructor(c     , images     ) {
    this.c = c;
    this.images = images;
  }
  hit(id        , label        , x        , y        , w        , h        , disabled = false) {
    if (id) this.controls.push({ id, label, x, y, w, h, disabled });
  }
  round(x        , y        , w        , h        , r        ) {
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
  grad(y        , h        , colors          ) {
    const gr = this.c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((s, i) => gr.addColorStop(i / (colors.length - 1), s));
    return gr;
  }
  box(x        , y        , w        , h        , r        , color     , line = '', size = 1) {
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
  circle(x        , y        , r        , color     , line = '', size = 1) {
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
  path(coords          , color        , size = 2, fill = false) {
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
    value     ,
    x        ,
    y        ,
    size = 16,
    color      = ink,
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
    value     ,
    x        ,
    y        ,
    size = 18,
    width = 320,
    color = light,
    edge = '#071c30',
  ) {
    // A single shallow cast shadow replaces the old double outline.
    this.text(value, x, y + 1.41, size, edge, width);
    this.text(value, x, y, size, color, width);
  }
  paragraph(
    s        ,
    x        ,
    y        ,
    width        ,
    size = 15,
    line = 23,
    lines = 5,
    color = muted,
    center = true,
    start = 0,
  ) {
    const segments           = [];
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
    name        ,
    index        ,
    x        ,
    y        ,
    w        ,
    h        ,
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
  icon(i        , x        , y        , size = 42) {
    this.image('icons', i, x - size / 2, y - size / 2, size, size);
  }
  avatar(x        , y        , d        , f = 4, badge = false, online = false) {
    this.circle(x, y + 1.5, d * 0.5 + 3.1, '#40251c');
    this.circle(x, y, d * 0.5 + 2.3, this.metal(y - d / 2, d), '#fff1b3', 0.8);
    this.circle(x, y, d * 0.5 + 0.66, '#3b220d');
    this.image('panels', f, x - d / 2, y - d / 2, d, d, d / 2, true, f === 4 ? 0.58 : 0.54, 0.32);
    if (badge) this.icon(11, x + d * 0.36, y + d * 0.3, d * 0.56);
    if (online) this.circle(x - d * 0.38, y + d * 0.34, 5, '#81ef4e', light, 2);
  }
  metal(y        , h        ) {
    return this.grad(y, h, ['#fff5bd', '#f6c366', '#a76020', '#ffda82', '#9b5923']);
  }
  stamp(name                     , x        , y        , w        , h        ) {
    const image = this.images.nautical;
    const [u, v, d, e] = frames[name];
    const sx = image.width / 1536,
      sy = image.height / 1024;
    this.c.drawImage(image, u * sx, v * sy, d * sx, e * sy, x, y, w, h);
  }
  pin(x        , y        , r = 3.32) {
    this.circle(x, y + 0.65, r + 0.84, '#6c3619');
    this.circle(x, y, r, this.grad(y - r, r * 2, ['#fffdc6', '#ffc85c', '#96531d']));
    this.circle(x - r * 0.29, y - r * 0.39, r * 0.297, '#fff9d7');
  }
  crest(title        , x        , y        , w        , size        ) {
    const h = w * 0.357;
    this.box(x - w * 0.444, y - h * 0.239 + 3, w * 0.888, h * 0.66, h * 0.27, 'rgba(37,23,12,.38)');
    this.stamp('crest', x - w / 2, y - h * 0.632, w, h);
    this.outlined(title, x, y + 0.75, size, w * 0.76, light);
  }
  disc(x        , y        , d        , buoy = false) {
    this.circle(x, y + d * 0.042, d * 0.494, 'rgba(31,18,14,.67)');
    this.stamp(buoy ? 'buoy' : 'porthole', x - d / 2, y - d / 2, d, d);
  }
  lifeButton(id        , label        , icon                 , x        , y        , d        ) {
    this.hit(id, label, x - d * 0.5, y - d * 0.5, d, d);
    y += this.pressed === id ? 3 : 0;
    this.disc(x, y, d, true);
    if (typeof icon === 'number') this.icon(icon, x, y - d * 0.092, d * 0.31);
    else this.glyph(icon, x, y - d * 0.092, d * 0.222, ink);
    this.text(label, x, y + d * 0.123, d * 0.148, ink, d * 0.46);
  }
  panel(x        , y        , w        , h        , r = 22) {
    const c = this.c;
    // Nautical chart stock, stitched double rule and brass corner fasteners.
    this.box(x - 1, y + 5, w + 2, h + 3, r, 'rgba(34,24,18,.33)');
    this.box(x, y + 3, w, h, r, '#945222', '#512f1b', 1.8);
    this.box(x, y, w, h, r, this.metal(y, h), '#503421', 1.1);
    this.box(x + 2.4, y + 2.4, w - 4.8, h - 4.8, r - 2, '#fff1cf', '#fff5c0', 1.1);
    c.save();
    this.round(x + 4, y + 4, w - 8, h - 8, r - 4);
    c.clip();
    c.globalAlpha *= 0.72;
    c.drawImage(this.images.chart, x + 4, y + 4, w - 8, h - 8);
    c.restore();
    this.box(x + 5.5, y + 5.5, w - 11, h - 11, r - 5, 'rgba(255,252,237,.17)', '#97591d', 0.82);
    this.box(x + 8, y + 8, w - 16, h - 16, r - 7, 'rgba(255,253,236,.04)', '#c39052', 0.55);
    if (w >= 222 && h >= 156) {
      for (const u of [x + 14, x + w - 14])
        for (const v of [y + 14, y + h - 14]) this.pin(u, v, 3.44);
    }
  }
  row(x        , y        , w        , h        , selected = false, r = 12) {
    this.box(x, y + 1.7, w, h, r, 'rgba(119,69,23,.23)');
    this.box(
      x,
      y,
      w,
      h,
      r,
      this.grad(y, h, selected ? ['#ffedb5', '#ffdc82'] : ['#fff9e8', '#ffefcf']),
      selected ? '#bd6a20' : '#cb9e6b',
      1.08,
    );
    this.box(x + 2, y + 2, w - 4, h - 4, r - 1.6, 'rgba(255,253,237,.12)', '#fff9de', 0.87);
  }
  bevel(x        , y        , w        , h        , style = 'blue', r = 19, down = false) {
    const tone = style === 'blue' ? this.primary : style;
    const colors = palette[tone] || palette.blue;
    const depth = down ? 0.5 : Math.max(1.2, Math.min(3.25, h * 0.051));
    if (style === 'gold' && w >= h * 1.9 && h >= 38) {
      this.box(x + 5, y + depth + 1, w - 10, h * 0.991, h * 0.24, 'rgba(77,37,9,.43)');
      this.stamp('ticket', x - 1.5, y - 1.5, w + 3, h + 3);
      return;
    }
    this.box(x, y + depth + 1, w, h, r, 'rgba(7,20,29,.71)', '#2c221b', 1);
    this.box(x, y, w, h, r, style === 'off' ? '#d8cdb7' : this.metal(y, h), '#603717', 1.1);
    this.box(x + 1.9, y + 1.9, w - 3.8, h - 3.8, r - 1.9, this.grad(y, h, colors), '#5c381d', 0.85);
    this.box(
      x + 3.1,
      y + 3.1,
      w - 6.2,
      h - 6.2,
      r - 3,
      'rgba(255,232,176,.01)',
      style === 'off' ? '#bfc7cb' : '#fbe6ab',
      0.72,
    );
    if (w >= 132 && h >= 44 && r < h * 0.42)
      for (const u of [x + 10, x + w - 10]) this.pin(u, y + h * 0.5, 2.37);
  }
  glyph(name        , x        , y        , size        , color = light) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.scale(size / 28, size / 28);
    const line = (a          , s = 3.8) => this.path(a, color, s);
    if (name === 'anchor') {
      this.circle(0, -9, 3.07, 'transparent', color, 2.55);
      line([0, -6, 0, 11], 3.06);
      line([-6, -3, 6, -3], 2.32);
      c.beginPath();
      c.moveTo(-10, 2);
      c.quadraticCurveTo(-9, 9, 0, 11);
      c.quadraticCurveTo(9, 9, 10, 2);
      c.lineWidth = 2.46;
      c.strokeStyle = color;
      c.stroke();
      for (const s of [-1, 1]) this.path([10 * s, 0, 6 * s, 5, 13 * s, 5], color, 1, true);
    }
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
    id        ,
    label        ,
    x        ,
    y        ,
    w        ,
    h = 46,
    style = 'blue',
    icon      = null,
    size = 18,
    disabled = false,
  ) {
    const down = !!id && this.pressed === id;
    this.hit(id, label, x, y, w, h, disabled);
    y += down ? 3 : 0;
    this.bevel(x, y, w, h, disabled ? 'off' : style, Math.min(h * 0.42, 23), down);
    const gold = style === 'gold' && !disabled;
    const shade = gold ? '#6b2a0e' : disabled ? '#f4ecda' : light;
    const inset = gold ? Math.min(19, w * 0.11) : 9;
    const d =
      icon === null ? 0 : Math.min(w * 0.286, h * (typeof icon === 'number' ? 0.77 : 0.535));
    const room = Math.max(8, w - inset * 2 - d - (d ? 5 : 0));
    const textWidth = Math.min(room, String(label).length * size);
    const cy = y + h * 0.5;
    const cx = x + w * 0.5;
    if (d) {
      const u = cx - (textWidth + 5) * 0.5;
      if (typeof icon === 'number') this.icon(icon, u, cy, d);
      else this.glyph(icon, u, cy, d, shade);
    }
    const tx = cx + (d ? d + 5 : 0) * 0.5;
    if (gold) {
      this.text(label, tx, cy + 1, size, '#ffdf86', room);
      this.text(label, tx, cy, size, shade, room);
    } else this.outlined(label, tx, cy, size, room, shade);
  }
  roundButton(
    id        ,
    label        ,
    icon     ,
    x        ,
    y        ,
    d = 46,
    style = 'blue',
    dot = false,
  ) {
    this.hit(id, label, x - d / 2, y - d / 2, d, d);
    const down = id === this.pressed;
    y += down ? 3 : 0;
    const classic = style === 'navy' || (style === 'blue' && this.primary === 'blue');
    if (classic) this.disc(x, y, d + 1);
    else this.bevel(x - d / 2, y - d / 2, d, d, style, d / 2, down);
    if (typeof icon === 'number') this.icon(icon, x, y, d * 0.81);
    else this.glyph(icon, x, y, d * 0.548, style === 'gold' ? '#6b2a0e' : light);
    if (dot) this.dot(x + d * 0.36, y - d * 0.34);
  }
  dot(x        , y        ) {
    this.circle(x, y, 7.5, '#f6323d', '#fff5e7', 2);
    this.circle(x - 2, y - 2, 2, '#ffa3a9');
  }
  meter(
    x        ,
    y        ,
    w        ,
    h        ,
    value        ,
    colors = ['#fff376', '#ffab19'],
  ) {
    this.box(x, y, w, h, h / 2, '#0b223b', '#f9e6b1', 1.08);
    const size = Math.max(0, Math.min(1, value)) * (w - 4);
    if (size > 0) this.box(x + 2, y + 1.8, size, h - 3.6, h / 2, this.grad(y, h, colors));
  }
  // The shop reuses the same transform on its postcard, in local coordinates.
  entrance(kind        , direction        , q        , width        , height        ) {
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
  sparkle(x        , y        , r        , tint = '#fffbd0') {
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
