import { Graphics, Node } from 'cc';
import { circle, color, line, node, rect, ring } from './ClubPaint';

const palettes = {
  wood: {
    base: '#40200e',
    dark: '#56240e',
    panel: '#803911',
    bright: '#aa5018',
    glow: '#ffb440',
    light: '#fff1d7',
    accent: '#ffca54',
    trim: '#ffe292',
  },
  'sea-glass': {
    base: '#062f3c',
    dark: '#073e4c',
    panel: '#126170',
    bright: '#218493',
    glow: '#42f2d4',
    light: '#eafff7',
    accent: '#7ce5cc',
    trim: '#b9ffef',
  },
  sakura: {
    base: '#401027',
    dark: '#62162c',
    panel: '#8f2b45',
    bright: '#b8425b',
    glow: '#ff7294',
    light: '#fff1ef',
    accent: '#ffa8ad',
    trim: '#ffdfad',
  },
  starlight: {
    base: '#261246',
    dark: '#351953',
    panel: '#542887',
    bright: '#6835a0',
    glow: '#a863ff',
    light: '#faf2ff',
    accent: '#f3b4fb',
    trim: '#ffe187',
  },
  bamboo: {
    base: '#102d29',
    dark: '#193e35',
    panel: '#285644',
    bright: '#45775a',
    glow: '#a0c56c',
    light: '#fffae1',
    accent: '#c0e197',
    trim: '#f7da91',
  },
};
export function clubTheme(equipment: Record<string, string>) {
  const style = equipment['主题风格'] || '';
  const id = equipment['主题色'] || style || 'wood';
  return { ...(palettes[id as keyof typeof palettes] ?? palettes.wood), id, style, custom: id !== 'wood' };
}
type Theme = ReturnType<typeof clubTheme>;

function sparkle(g: Graphics, x: number, y: number, r: number, fill: string) {
  g.fillColor = color(fill);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      d = r * (i % 2 ? 0.32 : 1);
    const u = x + d * Math.cos(a),
      v = -y + d * Math.sin(a);
    if (i) g.lineTo(u, v);
    else g.moveTo(u, v);
  }
  g.close();
  g.fill();
}

export function decoration(parent: Node, theme: Theme, width: number, h: number, home: boolean) {
  const g = node(parent, '主题纹样').addComponent(Graphics);
  const cx = width / 2,
    cy = h * 0.44;
  if (home) for (let i = 0; i < 14; i++) circle(g, cx, cy, 385 - i * 22, theme.glow + '0e');
  if (theme.style === 'starlight') {
    for (let i = 0; i < 58; i++) {
      const x = 8 + ((i * 137) % (width - 16)),
        y = 8 + ((i * i * 23 + 67 * i) % (h - 16));
      if (i % 4) circle(g, x, y, 1 + (i % 2) * 0.45, '#fff4db96');
      else sparkle(g, x, y, 3 + (i % 5), theme.trim);
    }
    for (const r of [164, 170, 225]) ring(g, cx, cy, r, 1, theme.trim + '49');
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      sparkle(g, cx + Math.cos(a) * 167, cy + Math.sin(a) * 167, 7, theme.trim);
    }
  } else if (theme.style === 'bamboo') {
    for (const side of [-1, 1]) {
      const edge = side === 1 ? 0 : width;
      for (const offset of [0, 25]) {
        const trunk = (y: number) => edge + side * (offset + 15 + (h - y) * 0.07);
        for (let y = h; y > 0; y -= 84) {
          line(g, trunk(y), y, trunk(y - 80), y - 80, 9, theme.accent + '33');
          line(g, trunk(y) - 5, y, trunk(y) + 5, y, 2, theme.trim + '66');
          const dir = y % 168 >= 84 ? 1 : -1;
          for (let i = 0; i < 3; i++) {
            const x = trunk(y) + side * (10 + i * 13),
              py = y - 8 - i * 11;
            const a = ((dir * 28 + i * 20) * Math.PI) / 180,
              dx = 20 * Math.cos(a) * side,
              dy = 20 * Math.sin(a);
            g.fillColor = color(theme.accent + '48');
            g.moveTo(x - dx, -py - dy);
            g.quadraticCurveTo(x - dy * 0.34, -py + dx * 0.34, x + dx, -py + dy);
            g.quadraticCurveTo(x + dy * 0.34, -py - dx * 0.34, x - dx, -py - dy);
            g.fill();
          }
        }
      }
    }
    for (const k of [8, 12]) {
      g.strokeColor = color(theme.trim + '75');
      g.lineWidth = 1;
      g.rect(k, -h + k, width - 2 * k, h - 2 * k);
      g.stroke();
    }
  }
}

// Themed shortcuts use their own silhouettes. Portraits, pieces and earned goods keep their artwork.
export function themedIcon(parent: Node, t: Theme, key: string, x: number, y: number, size = 44) {
  const base = node(parent, '主题图标' + key, x, y);
  base.setScale(size / 44, size / 44, 1);
  const g = base.addComponent(Graphics),
    ink = t.trim;
  if (t.style === 'starlight') {
    circle(g, 0, 2, 22, t.base);
    circle(g, 0, 0, 21, t.bright);
    ring(g, 0, 0, 20, 1.7, ink);
    sparkle(g, 14, -15, 6, '#fffbe3');
  } else {
    rect(g, -21, -19, 42, 42, t.base, 8);
    rect(g, -21, -21, 42, 42, ink, 8);
    rect(g, -19, -19, 38, 38, t.panel, 7);
    rect(g, -16, -16, 32, 32, t.bright, 5);
  }
  const stroke = (a: number, b: number, c: number, d: number) => line(g, a, b, c, d, 2.3, ink);
  if (key === 'wheel-icon') {
    ring(g, 0, 0, 12, 2, ink);
    for (let i = 0; i < 4; i++)
      stroke(12 * Math.sin(i * 0.785), 12 * Math.cos(i * 0.785), -12 * Math.sin(i * 0.785), -12 * Math.cos(i * 0.785));
    circle(g, 0, 0, 4, ink);
  } else if (key === 'messages') {
    rect(g, -12, -9, 24, 18, ink, 4);
    rect(g, -10, -7, 20, 14, t.panel, 3);
    stroke(-10, -6, 0, 2);
    stroke(0, 2, 10, -6);
  } else if (key === 'friends' || key === 'head-girl') {
    for (const d of key === 'friends' ? [-6, 6] : [0]) {
      circle(g, d, -5, 4.6, ink);
      rect(g, d - 5, 1, 10, 8, ink, 4);
    }
    if (key === 'head-girl') ring(g, 0, 0, 13, 1.6, ink);
  } else if (key === 'missions') {
    rect(g, -10, -11, 20, 23, ink, 3);
    rect(g, -8, -9, 16, 19, t.panel, 2);
    rect(g, -5, -13, 10, 5, ink, 2);
    stroke(-5, 0, -1, 5);
    stroke(-1, 5, 6, -4);
  } else if (key === 'present') {
    rect(g, -11, -2, 22, 13, ink, 2);
    rect(g, -13, -7, 26, 5, ink, 2);
    for (const d of [-4, 4]) ring(g, d, -9, 3.6, 2, ink);
    line(g, 0, -6, 0, 10, 3, t.panel);
  } else if (key === 'wardrobe') {
    ring(g, 0, -8, 4, 2, ink);
    stroke(0, -4, -12, 6);
    stroke(0, -4, 12, 6);
    stroke(-12, 6, 12, 6);
  } else if (key === 'house') {
    stroke(-12, 0, 0, -11);
    stroke(0, -11, 12, 0);
    rect(g, -9, -1, 18, 12, ink, 2);
    rect(g, -3, 3, 6, 9, t.panel);
  } else if (key === 'trophy') {
    ring(g, 0, -4, 8, 3, ink);
    stroke(0, 4, 0, 10);
    stroke(-6, 11, 6, 11);
    sparkle(g, 0, -4, 5, ink);
  } else if (key === 'target') {
    for (const r of [4, 8, 12]) ring(g, 0, 0, r, 1.8, ink);
    stroke(0, 0, 11, -11);
  } else {
    for (const a of [-6, 6]) for (const b of [-6, 6]) rect(g, a - 4.5, b - 4.5, 9, 9, ink, 2);
  }
}
export function themeBadge(parent: Node, slot: string, id: string, x: number, y: number, size: number) {
  const t = clubTheme({ [slot]: id });
  const base = node(parent, '主题样章', x, y);
  base.setScale(size / 100, size / 100, 1);
  const g = base.addComponent(Graphics);
  rect(g, -44, -42, 88, 88, t.base, 18);
  rect(g, -44, -45, 88, 88, t.trim, 18);
  rect(g, -42, -43, 84, 84, t.panel, 17);
  rect(g, -39, -40, 78, 78, t.bright, 15);
  if (t.style) themedIcon(base, t, t.style === 'bamboo' ? 'house' : 'trophy', 0, -8, 53);
  else
    for (const d of [-1, 0, 1]) {
      circle(g, d * 19, -7, 16, t.base);
      circle(g, d * 19, -8, 14, [t.accent, t.light, t.glow][d + 1]);
    }
  for (const i of [-1, 0, 1]) rect(g, i * 23 - 10, 25, 20, 7, [t.dark, t.accent, t.light][i + 1], 3);
}

export function transitionBadge(parent: Node, t: Theme, id: string) {
  const g = node(parent, '转场图样').addComponent(Graphics);
  const page = (x: number, y: number, w: number, h: number, shade: string, ink: string) => {
    rect(g, x - w / 2, y - h / 2 + 4, w, h, t.base + '9a', 9);
    rect(g, x - w / 2, y - h / 2, w, h, ink, 9);
    rect(g, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, shade, 6);
    rect(g, x - w * 0.36, y - h * 0.23, w * 0.72, h * 0.15, ink, 3);
    rect(g, x - w * 0.36, y + h * 0.03, w * 0.54, h * 0.06, ink + 'ca', 2);
    rect(g, x - w * 0.36, y + h * 0.18, w * 0.36, h * 0.06, ink + '92', 2);
  };
  rect(g, -105, -96, 210, 196, t.base, 28);
  rect(g, -101, -92, 202, 188, t.trim, 26);
  rect(g, -97, -88, 194, 180, t.bright, 23);
  const zoom = id === 'zoom';
  if (id === 'instant') {
    page(0, 0, 116, 121, t.dark, t.trim);
    circle(g, 0, 1, 44, t.panel);
    ring(g, 0, 1, 44, 8, t.light);
    line(g, -29, 30, 29, -28, 8, t.light);
  } else if (id === 'dissolve') {
    for (let i = 0; i < 4; i++) {
      const x = -56 + i * 37;
      rect(g, x - 15, -54, 30, 110, t.light + ['30', '60', 'aa', 'ff'][i], 6);
    }
    sparkle(g, 33, -19, 23, t.trim);
  } else if (zoom) {
    rect(g, -72, -64, 144, 130, t.trim, 14);
    rect(g, -67, -59, 134, 120, t.panel, 10);
    page(0, 0, 90, 80, t.dark, t.light);
    for (const d of [-1, 1]) {
      line(g, 33 * d, -29 * d, 76 * d, -72 * d, 7, t.accent);
      line(g, 76 * d, -72 * d, 76 * d, -48 * d, 7, t.accent);
      line(g, 76 * d, -72 * d, 52 * d, -72 * d, 7, t.accent);
    }
  } else {
    page(33, -12, 94, 108, t.panel, t.light);
    page(-30, 12, 93, 105, t.dark, t.trim);
    if (id === 'slide') {
      line(g, 3, 23, 66, 23, 9, t.light);
      for (const d of [-1, 1]) line(g, 3, 23, 25, 23 + 20 * d, 9, t.light);
    }
  }
}
