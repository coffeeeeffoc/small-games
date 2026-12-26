import {
  Camera,
  Canvas,
  Color,
  Graphics,
  ImageAsset,
  Label,
  Layers,
  Node,
  ResolutionPolicy,
  Rect as ClipRect,
  Size,
  UIOpacity,
  Sprite,
  SpriteFrame,
  Texture2D,
  UITransform,
  resources,
  view,
} from 'cc';
import {
  Projection,
  cubeGeometry,
  rotateVector,
  type Point,
  type Turn,
} from './core/projection.js';
import { glyph } from './OrbitIcons';
import { keySurface, tones } from './OrbitMaterial';
import type { Cell, Vec } from './core/engine.js';

export type Rect = { x: number; y: number; w: number; h: number };
export type Control = Rect & { id: string; label: string; disabled: boolean };
export const C = {
  ink: '#090d31',
  panel: '#142154',
  muted: '#b2c3f0',
  text: '#edf5ff',
  mint: '#83eed9',
  amber: '#ffe38b',
  violet: '#bc9cf5',
};
const color = (hex: string) => new Color().fromHEX(hex);
const shade = (hex: string | Color, brightness: number, alpha = 255) => {
  const c = typeof hex === 'string' ? color(hex) : hex;
  return new Color(
    Math.min(255, c.r * brightness),
    Math.min(255, c.g * brightness),
    Math.min(255, c.b * brightness),
    alpha,
  );
};
const lighting = (normal: Vec) => 0.79 + normal[0] * 0.11 + normal[1] * 0.02 + normal[2] * 0.31;
const gems: Record<string, string> = {
  '#63e7ff': '#0acfee',
  '#ffe08a': '#ffc32b',
  '#ffae7a': '#ff8234',
  '#c3a5ff': '#aa6dff',
  '#7cf0bf': '#1ae19e',
  '#ff86ba': '#ff509b',
  '#92b5ff': '#528cff',
  '#f9a1e3': '#ef6ada',
  '#51c7db': '#0abedc',
  '#9d88df': '#9b65ee',
  '#e8b764': '#ffac37',
  '#64c9ad': '#25d69d',
};
const faces = [
  {
    axis: 0,
    sign: -1,
    light: 0.58,
    v: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
  },
  {
    axis: 0,
    sign: 1,
    light: 0.78,
    v: [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1],
    ],
  },
  {
    axis: 1,
    sign: -1,
    light: 0.7,
    v: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  },
  {
    axis: 1,
    sign: 1,
    light: 0.6,
    v: [
      [0, 1, 0],
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
    ],
  },
  {
    axis: 2,
    sign: -1,
    light: 0.48,
    v: [
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  },
  {
    axis: 2,
    sign: 1,
    light: 1.12,
    v: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  },
];

/** Real Cocos Graphics geometry and Label/Sprite nodes; no Canvas texture renderer. */
export class TetracubeView {
  root: Node;
  camera: Camera;
  layers: Node[] = [];
  graphics: Graphics[] = [];
  nodes = new Map<string, Node>();
  seen = new Set<string>();
  controls: Control[] = [];
  projection = new Projection();
  w = 390;
  h = 844;
  private keyIndex = 0;
  pressed = '';
  released = '';
  releasedAt = -1;
  private offsetX = 0;
  private offsetY = 0;
  private inputScale = 1;
  ready = false;
  error = '';
  disposed = false;
  request = 0;
  frames = new Map<string, SpriteFrame>();
  textures = new Map<string, Texture2D>();
  clock = 0;
  outfit: Record<string, string> = {};
  interference = false;
  // One temporary message per frame. Hosts with a reserved line consume it
  // there, so notices never sit on top of a tutorial or its touch target.
  notice = '';
  onTarget = false;
  tint(hex: string) {
    if (this.outfit['皮肤'] !== 'sunset') return gems[hex] || hex;
    const swatch = ['#ff9646', '#ffcf4a', '#fb668d', '#85e987', '#6dcfff', '#ff8bd2', '#b987fc'];
    return swatch[parseInt(hex.slice(1), 16) % swatch.length] || hex;
  }
  worldClip: Rect | null = null;
  constructor(parent: Node) {
    this.root = this.node('TetracubeCanvas', parent);
    const canvas = this.root.addComponent(Canvas);
    const cn = new Node('TetracubeCamera');
    parent.addChild(cn);
    this.camera = cn.addComponent(Camera);
    this.camera.projection = Camera.ProjectionType.ORTHO;
    this.camera.near = 0.1;
    this.camera.far = 2000;
    this.camera.clearFlags = Camera.ClearFlag.SOLID_COLOR;
    this.camera.clearColor = color(C.ink);
    this.camera.visibility = Layers.Enum.UI_2D;
    canvas.cameraComponent = this.camera;
    // Background sprite, world, world labels, interface, interface labels, modal, modal labels.
    for (let i = 0; i < 9; i++) {
      const n = this.node('Layer' + i, this.root);
      this.layers.push(n);
      this.graphics.push(this.node('Geometry' + i, n).addComponent(Graphics));
    }
    this.resize();
    this.load();
  }
  node(name: string, parent: Node) {
    const n = new Node(name);
    n.layer = Layers.Enum.UI_2D;
    parent.addChild(n);
    n.addComponent(UITransform);
    return n;
  }
  resize() {
    const size = view.getFrameSize();
    this.w = Math.max(1, size.width);
    this.h = Math.max(1, size.height);
    view.setDesignResolutionSize(this.w, this.h, ResolutionPolicy.SHOW_ALL);
    this.root.getComponent(UITransform)!.setContentSize(this.w, this.h);
    this.root.setPosition(this.w / 2, this.h / 2);
    this.camera.node.setPosition(this.w / 2, this.h / 2, 1000);
    this.camera.orthoHeight = this.h / 2;
  }
  load() {
    this.error = '';
    const generation = ++this.request;
    const names = [
      'nebula',
      'galaxies',
      'title',
      'pilot',
      'orbits',
      'badges',
      'cats',
      'medals',
      'collectibles',
    ];
    for (const name of names) {
      if (this.textures.has(name)) continue;
      resources.load(name, ImageAsset, (err, asset) => {
        if (this.disposed || generation !== this.request) return;
        if (err || !asset) {
          this.error = '星图加载中断';
          return;
        }
        const tex = new Texture2D();
        tex.image = asset;
        this.textures.set(name, tex);
        if (names.every((key) => this.textures.has(key))) this.ready = true;
      });
    }
  }
  frame(name: string, index = 0) {
    const key = name + '#' + index;
    let frame = this.frames.get(key);
    if (!frame) {
      const t = this.textures.get(name);
      if (!t) return;
      const [cx, cy] = (
        {
          badges: [4, 4],
          cats: [3, 3],
          collectibles: [3, 3],
          orbits: [1, 3],
          galaxies: [2, 1],
          medals: [2, 2],
        } as Record<string, number[]>
      )[name] || [1, 1];
      const w = t.width / cx,
        h = t.height / cy;
      const inset = name === 'cats' ? 4 : cx === 1 && cy === 1 ? 0 : 1;
      // The lifted cube in the last row starts just above the nominal grid.
      const row = Math.floor(index / cx);
      const originY = row * h + (name === 'collectibles' ? [5, -8, -18][row] : 0);
      frame = new SpriteFrame();
      frame.texture = t;
      frame.rect = new ClipRect(
        (index % cx) * w + inset,
        originY + inset,
        w - 2 * inset,
        h - 2 * inset,
      );
      frame.originalSize = new Size(w - 2 * inset, h - 2 * inset);
      this.frames.set(key, frame);
    }
    return frame;
  }
  art(
    id: string,
    name: string,
    x: number,
    y: number,
    w: number,
    h = w,
    index = 0,
    layer = 4,
    alpha = 255,
    cover = false,
  ) {
    const frame = this.frame(name, index);
    if (!frame) return;
    const n = this.cached('art:' + id, layer);
    n.setPosition(x - this.w / 2, this.h / 2 - y);
    const sprite = n.getComponent(Sprite) || n.addComponent(Sprite);
    if (sprite.spriteFrame !== frame) sprite.spriteFrame = frame;
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    const scale = (cover ? Math.max : Math.min)(w / frame.rect.width, h / frame.rect.height);
    n.getComponent(UITransform)!.setContentSize(
      frame.rect.width * scale,
      frame.rect.height * scale,
    );
    if (sprite.color.a !== alpha) sprite.color = new Color(255, 255, 255, alpha);
  }
  badge(id: string, index: number, x: number, y: number, size: number, layer = 4, alpha = 255) {
    this.art(id, 'badges', x, y, size, size, index, layer, alpha);
  }
  cat(id: string, index: number, x: number, y: number, size: number, layer = 4, alpha = 255) {
    this.art(id, 'cats', x, y, size, size, index, layer, alpha);
  }
  medal(id: string, index: number, x: number, y: number, size: number, layer = 4) {
    this.art(id, 'medals', x, y, size, size, index, layer);
  }
  dot(x: number, y: number, r: number, fill: string, stroke = '', lineWidth = 1, layer = 3) {
    const g = this.graphics[layer];
    g.circle(x - this.w / 2, this.h / 2 - y, Math.max(0.1, r));
    g.fillColor = color(fill);
    g.fill();
    if (stroke) {
      g.strokeColor = color(stroke);
      g.lineWidth = lineWidth;
      g.stroke();
    }
  }
  star(x: number, y: number, r: number, fill: string, layer = 3, points = 5) {
    this.polygon(
      Array.from({ length: points * 2 }, (_, i) => {
        const a = -Math.PI / 2 + (Math.PI * i) / points,
          d = i % 2 ? r * (points === 4 ? 0.23 : 0.55) : r;
        return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
      }),
      fill,
      '',
      1,
      layer,
    );
  }
  icon(name: string, x: number, y: number, size: number, fill = C.text, layer = 3) {
    glyph(this, name, x, y, size, fill, layer);
  }
  animate(progress: number, style: string, back: boolean) {
    const t = 1 - Math.min(1, progress);
    this.offsetX = style === 'slide' ? t * t * this.w * (back ? -1 : 1) : 0;
    this.offsetY = style === 'lift' ? 15 * t * t : 0;
    this.inputScale = style === 'zoom' ? 1 - t * t * 0.16 + Math.sin(Math.PI * t) * 0.026 : 1;
    for (let j = 1; j < 7; j++) {
      const n = this.layers[j];
      n.setPosition(this.offsetX, -this.offsetY);
      const scale = this.inputScale;
      n.setScale(scale, scale, 1);
      const opacity = n.getComponent(UIOpacity) || n.addComponent(UIOpacity);
      opacity.opacity = Math.round(255 * (1 - (style === 'dissolve' ? t : t * 0.36)));
    }
  }
  begin() {
    this.keyIndex = 0;
    this.controls = [];
    this.seen.clear();
    this.graphics.forEach((g) => g.clear());
  }
  end() {
    for (const [id, n] of this.nodes) n.active = this.seen.has(id);
  }
  cached(id: string, layer: number) {
    this.seen.add(id);
    let n = this.nodes.get(id);
    if (!n) {
      n = this.node(id, this.layers[layer]);
      this.nodes.set(id, n);
    }
    if (n.parent !== this.layers[layer]) n.setParent(this.layers[layer]);
    n.active = true;
    return n;
  }
  background(main = false) {
    this.panel(0, 0, this.w, this.h, C.ink, '', 0, 0);
    const theme = this.outfit['主题'];
    this.art(
      'sky',
      theme ? 'galaxies' : 'nebula',
      this.w / 2,
      this.h / 2,
      this.w,
      this.h,
      theme === 'dusk' ? 1 : 0,
      0,
      255,
      true,
    );
    if (!main || theme)
      this.panel(
        0,
        0,
        this.w,
        this.h,
        main ? '#100d3520' : theme ? '#0e114778' : '#090b3244',
        '',
        0,
        1,
      );
    const t = this.clock;
    for (let i = 0; i < (main ? 32 : 14); i++) {
      const x = (((i * 173 + 31) % 997) / 997) * this.w;
      const y =
        ((((i * 97 + 23) % 709) / 709 + 1 - ((t * 0.003 * (1 + (i % 3))) % 1)) % 1) * this.h;
      const r = (i % 5 === 0 ? 3 : 1.1) + 0.55 * Math.sin(t * 1.45 + i);
      if (i % 5 === 0) this.star(x, y, r * 1.5, i % 3 ? '#fff2adb5' : '#bdfbffcc', 1, 4);
      else this.dot(x, y, r, '#d7e9ff90', '', 0, 1);
    }
  }
  clipPolygon(points: { x: number; y: number }[]) {
    const r = this.worldClip;
    if (!r) return points;
    let out = points;
    for (const [axis, edge, sign] of [
      ['x', r.x, 1],
      ['x', r.x + r.w, -1],
      ['y', r.y, 1],
      ['y', r.y + r.h, -1],
    ] as const) {
      const before = out;
      out = [];
      for (let i = 0; i < before.length; i++) {
        const a = before[i],
          b = before[(i + 1) % before.length];
        const insideA = (a[axis] - edge) * sign >= 0,
          insideB = (b[axis] - edge) * sign >= 0;
        if (insideA) out.push(a);
        if (insideA !== insideB) {
          const t = (edge - a[axis]) / (b[axis] - a[axis]);
          out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
        }
      }
    }
    return out;
  }
  polygon(
    points: { x: number; y: number }[],
    fill: string | Color,
    stroke = '',
    width = 1,
    layer = 1,
  ) {
    if (layer === 1) points = this.clipPolygon(points);
    if (points.length < 3) return;
    const g = this.graphics[layer];
    g.moveTo(points[0].x - this.w / 2, this.h / 2 - points[0].y);
    for (const p of points.slice(1)) g.lineTo(p.x - this.w / 2, this.h / 2 - p.y);
    g.close();
    g.fillColor = typeof fill === 'string' ? color(fill) : fill;
    g.fill();
    if (stroke) {
      g.strokeColor = color(stroke);
      g.lineWidth = width;
      g.stroke();
    }
  }
  panel(
    x: number,
    y: number,
    w: number,
    h: number,
    fill = C.panel,
    stroke = '',
    r = 12,
    layer = 3,
  ) {
    const g = this.graphics[layer];
    g.fillColor = color(fill);
    g.roundRect(x - this.w / 2, this.h / 2 - y - h, w, h, Math.min(r, h / 2));
    g.fill();
    if (stroke) {
      g.strokeColor = color(stroke);
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  path(points: { x: number; y: number }[], stroke: string, width: number, layer: number) {
    if (points.length < 2) return;
    const g = this.graphics[layer];
    g.strokeColor = color(stroke);
    g.lineWidth = width;
    g.moveTo(points[0].x - this.w / 2, this.h / 2 - points[0].y);
    for (let i = 1; i < points.length; i++)
      g.lineTo(points[i].x - this.w / 2, this.h / 2 - points[i].y);
    g.stroke();
  }
  line(
    a: { x: number; y: number },
    b: { x: number; y: number },
    stroke: string,
    width = 1,
    layer = 1,
  ) {
    if (layer === 1 && this.worldClip) {
      const r = this.worldClip;
      let low = 0,
        high = 1;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      for (const [p, q] of [
        [-dx, a.x - r.x],
        [dx, r.x + r.w - a.x],
        [-dy, a.y - r.y],
        [dy, r.y + r.h - a.y],
      ]) {
        if (Math.abs(p) < 1e-10) {
          if (q < 0) return;
          continue;
        }
        const t = q / p;
        if (p < 0) low = Math.max(low, t);
        else high = Math.min(high, t);
        if (low > high) return;
      }
      b = { x: a.x + dx * high, y: a.y + dy * high };
      a = { x: a.x + dx * low, y: a.y + dy * low };
    }
    const g = this.graphics[layer];
    g.strokeColor = color(stroke);
    g.lineWidth = width;
    g.moveTo(a.x - this.w / 2, this.h / 2 - a.y);
    g.lineTo(b.x - this.w / 2, this.h / 2 - b.y);
    g.stroke();
  }
  text(
    id: string,
    value: string,
    x: number,
    y: number,
    size = 16,
    w = 220,
    fill = C.text,
    layer = 4,
    h = size * 1.5,
    outline = '',
    weight = 2,
  ) {
    if (
      layer === 2 &&
      this.worldClip &&
      (x - w / 2 < this.worldClip.x ||
        x + w / 2 > this.worldClip.x + this.worldClip.w ||
        y - h / 2 < this.worldClip.y ||
        y + h / 2 > this.worldClip.y + this.worldClip.h)
    )
      return;
    const n = this.cached('text:' + id, layer);
    // Align texture corners with physical pixels to keep compact captions crisp.
    const width = Math.ceil(w * 0.5) * 2,
      height = Math.ceil(h * 0.5) * 2;
    n.setPosition(Math.round(x) - this.w / 2, this.h / 2 - Math.round(y));
    n.getComponent(UITransform)!.setContentSize(width, height);
    const l = n.getComponent(Label) || n.addComponent(Label);
    if (l.string !== value) l.string = value;
    l.fontFamily = 'Microsoft YaHei';
    l.enableOutline = !!outline;
    if (outline) {
      l.outlineColor = color(outline);
      l.outlineWidth = weight;
    }
    l.fontSize = Math.round(size);
    l.lineHeight = Math.ceil(size * 1.24);
    l.isBold = true;
    l.color = color(fill);
    l.overflow = Label.Overflow.SHRINK;
    l.enableWrapText = false;
    l.horizontalAlign = Label.HorizontalAlign.CENTER;
    l.verticalAlign = Label.VerticalAlign.CENTER;
  }
  hit(id: string, label: string, x: number, y: number, w: number, h: number, disabled = false) {
    this.controls.push({ id, label, x, y, w, h, disabled });
    if (disabled) return 0;
    if (this.pressed === id) return 3;
    const t = (this.clock - this.releasedAt) / 0.24;
    return id === this.released && t > 0 && t < 1
      ? -3.2 * Math.sin(Math.PI * t * 1.65) * (1 - t) ** 2
      : 0;
  }
  sheet(x: number, y: number, w: number, h: number, r = 18, layer = 3, bright = false) {
    this.panel(x, y + 3, w, h, '#06092892', '', r, layer);
    this.panel(
      x,
      y,
      w,
      h,
      bright ? '#304391ed' : '#131d52e6',
      bright ? '#82adff' : '#4f69bf',
      r,
      layer,
    );
    this.panel(
      x + 2,
      y + 1.6,
      w - 4,
      Math.min(16, h * 0.44),
      '#b1baff18',
      '',
      Math.min(10, r),
      layer,
    );
    this.line(
      { x: x + r, y: y + 1 },
      { x: x + w - r, y: y + 1 },
      bright ? '#d5eeffb0' : '#9cbfff55',
      1.2,
      layer,
    );
  }
  face(x: number, y: number, w: number, h: number, tone = 'blue', down = 0, layer = 3) {
    const theme = this.outfit['主题'],
      accent = this.outfit['主题色'];
    if (tone === 'amber' && accent) tone = accent === 'sakura' ? 'pink' : 'mint';
    if (tone === 'blue' && theme) tone = theme === 'dusk' ? 'ocean' : 'berry';
    const [shade, , , , fg] = tones[tone] || tones.blue;
    const card = h > 87;
    const id = 'key:' + tone + (card ? ':card' : '');
    if (!this.frames.has(id)) {
      const { frame, texture } = keySurface(tone, card);
      this.frames.set(id, frame);
      this.textures.set(id, texture);
    }
    const frame = this.frames.get(id)!;
    const n = this.cached('surface:' + layer + ':' + this.keyIndex++, layer);
    const sprite = n.getComponent(Sprite) || n.addComponent(Sprite);
    if (sprite.spriteFrame !== frame) sprite.spriteFrame = frame;
    sprite.type = Sprite.Type.SLICED;
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    const height = h - down + 2;
    const scale = height / 144;
    n.setScale(scale, scale, 1);
    n.setPosition(x + w / 2 - this.w / 2, this.h / 2 - y - h / 2 - down * 0.5);
    n.getComponent(UITransform)!.setContentSize((w + 2) / scale, 144);
    if (sprite.color.r !== (down > 0 ? 223 : 255))
      sprite.color = down > 0 ? new Color(223, 228, 255, 255) : Color.WHITE;
    return { fg, shade, cy: y + down + (h - down) * (card ? 0.48 : 0.445) };
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h = 44,
    tone = 'blue',
    disabled = false,
    layer = 3,
    icon = '',
    caption = label,
    size = 0,
  ) {
    const down = this.hit(id, label, x, y, w, h, disabled);
    const { cy, fg, shade } = this.face(x, y, w, h, disabled ? 'muted' : tone, down, layer);
    const symbol = icon ? Math.min(h * (caption ? 0.54 : 0.62), w * 0.68, 40) : 0;
    const chars = Array.from(caption).reduce((n, c) => n + (c.charCodeAt(0) < 128 ? 0.62 : 1), 0);
    const space = icon && caption ? Math.min(9, w * 0.05) : 0;
    const sz = Math.floor(
      Math.min(
        size || Math.min(h * 0.37, w < 55 ? 14 : 21),
        (w - symbol - space - 8) / Math.max(0.1, chars),
      ),
    );
    const cx = x + w / 2;
    if (icon) {
      const ix = cx - (caption ? (space + sz * chars) * 0.5 : 0);
      if (icon.startsWith('b:'))
        this.badge(
          'b:' + id,
          Number(icon.slice(2)),
          ix,
          cy,
          symbol * 1.28,
          layer + 1,
          disabled ? 118 : 255,
        );
      else if (icon.startsWith('c:'))
        this.cat(
          'c:' + id,
          Number(icon.slice(2)),
          ix,
          cy,
          symbol * 1.35,
          layer + 1,
          disabled ? 118 : 255,
        );
      else {
        if (!disabled) this.icon(icon, ix, cy + 1.4, symbol, shade, layer + 1);
        this.icon(icon, ix, cy, symbol, fg, layer + 1);
      }
    }
    if (caption)
      this.text(
        'button:' + id,
        caption,
        cx + (symbol + space) * 0.5,
        cy,
        Math.max(9, sz),
        w - symbol - space - 3,
        fg,
        layer + 1,
        h - 2,
        disabled ? '' : shade,
        sz >= 19 ? 2.5 : 1.5,
      );
  }
  key(
    id: string,
    label: string,
    icon: string,
    x: number,
    y: number,
    w: number,
    h = 44,
    tone = 'blue',
    disabled = false,
    layer = 3,
  ) {
    this.button(id, label, x, y, w, h, tone, disabled, layer, icon, '');
  }
  rotationButton(
    plane: 'XY' | 'XZ' | 'YZ',
    direction: number,
    x: number,
    y: number,
    w: number,
    h: number,
    disabled = false,
  ) {
    const id = 'rotate-' + plane + (direction < 0 ? '-minus' : '-plus');
    const label = { XY: '平转', XZ: '前后', YZ: '左右' }[plane];
    const shift = this.hit(
      id,
      label + (direction < 0 ? '反向' : '正向') + '旋转90度',
      x,
      y,
      w,
      h,
      disabled,
    );
    const { cy } = this.face(x, y, w, h, disabled ? 'muted' : 'quiet', shift, 3);
    const cx = x + w / 2;
    const scale = Math.min(13, (w - 10) / 3.5, (h - 8) / 3.75);
    const project = ([a, b, c]: number[]) => ({
      x: cx + (a - b) * scale * 0.88,
      y: cy + (a + b) * scale * 0.46 - c * scale * 1.08,
    });
    const tint = disabled ? '#9ba7c3' : { XY: '#7de7ff', XZ: '#5dffd8', YZ: '#ff91cc' }[plane];
    const face = (v: number[][], f: string) =>
      this.polygon(
        v.map((p) => project(p.map((n) => n * 0.68))),
        f,
        disabled ? '#8496b1' : '#e3ffff',
        1.05,
        4,
      );
    face(
      [
        [-1, 1, 1],
        [1, 1, 1],
        [1, 1, -1],
        [-1, 1, -1],
      ],
      disabled ? '#454f7a' : '#435ad7',
    );
    face(
      [
        [1, -1, 1],
        [1, 1, 1],
        [1, 1, -1],
        [1, -1, -1],
      ],
      disabled ? '#606c8d' : '#6f8dff',
    );
    face(
      [
        [-1, -1, 1],
        [1, -1, 1],
        [1, 1, 1],
        [-1, 1, 1],
      ],
      disabled ? '#8494b5' : '#a3e4ff',
    );
    const axes = { XY: [0, 1], XZ: [0, 2], YZ: [1, 2] }[plane];
    const arc = Array.from({ length: 23 }, (_, i) => {
      const a = { XY: 1.04, XZ: 2.9, YZ: 0.36 }[plane] - direction * i * 0.195;
      const v = [0, 0, 0];
      v[axes[0]] = Math.cos(a) * 1.54;
      v[axes[1]] = Math.sin(a) * 1.54;
      return project(v);
    });
    this.path(arc, '#0a165c', 5.4, 4);
    this.path(arc, tint, 3.1, 4);
    const tip = arc[arc.length - 1],
      prev = arc[arc.length - 2],
      a = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    this.polygon(
      [
        { x: tip.x + Math.cos(a) * 4, y: tip.y + Math.sin(a) * 4 },
        ...[-1, 1].map((s) => ({
          x: tip.x - 7 * Math.cos(a + s * 0.7),
          y: tip.y - 7 * Math.sin(a + s * 0.7),
        })),
      ],
      tint,
      '#18286c',
      0.9,
      4,
    );
  }
  at(x: number, y: number) {
    x = this.w / 2 + (x - this.w / 2 - this.offsetX) / this.inputScale;
    y = this.h / 2 + (y - this.h / 2 - this.offsetY) / this.inputScale;
    return [...this.controls]
      .reverse()
      .find((r) => !r.disabled && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  }
  mini(
    id: string,
    cells: Vec[],
    fill: string,
    x: number,
    y: number,
    scale = 9,
    turn: Turn | null = null,
  ) {
    if (!cells.length) return;
    const center = [0, 1, 2].map(
      (a) => (Math.min(...cells.map((c) => c[a])) + Math.max(...cells.map((c) => c[a]))) / 2,
    );
    const p = (v: Vec) => ({
      x: x + (v[0] - v[1]) * scale * 0.8,
      y: y + (v[0] + v[1]) * scale * 0.4 - v[2] * scale,
    });
    const col = this.tint(fill);
    const prism = this.outfit['皮肤'] === 'prism';
    const depth = (v: Vec) => v[0] + v[1] + 0.8 * v[2];
    const project = (v: Vec) => (turn ? rotateVector(v, turn) : v);
    const sorted = cells
      .map((c) => project(c.map((n, a) => n - center[a])))
      .sort((a, b) => depth(a) - depth(b));
    const sides = (turn ? [0, 1, 2, 3, 4, 5] : [3, 1, 5])
      .map((index) => {
        const face = faces[index];
        const normal = project([0, 1, 2].map((axis) => (axis === face.axis ? face.sign : 0)));
        return { face, normal, lit: 0.8 + normal[0] * 0.09 - normal[1] * 0.1 + normal[2] * 0.28 };
      })
      .filter((s) => depth(s.normal) > 0.0001);
    for (const cell of sorted) {
      for (const { face, normal, lit } of sides) {
        const top = normal[2] > 0.6;
        const location = (v: Vec, factor: number) =>
          p(
            project(v.map((n, a) => (n - 0.5) * (a === face.axis ? 0.96 : factor))).map(
              (n, a) => cell[a] + n,
            ),
          );
        const quad = face.v.map((v) => location(v, 0.966));
        const inset = face.v.map((v) => location(v, 0.78));
        this.polygon(
          quad,
          shade(col, lit),
          prism ? '#fff597' : '#1324628f',
          prism ? 1.65 : 1.15,
          4,
        );
        this.polygon(inset, top ? '#ffffff3c' : '#ffffff15', '', 0, 4);
        const [a, b] = quad.slice().sort((a, b) => a.y - b.y);
        this.line(a, b, top ? '#fffef4d8' : '#eeeaff8e', Math.max(1, scale * 0.087), 4);
        if (prism) this.polygon(inset.slice(0, 3), '#ffe89460', '', 0, 4);
      }
    }
  }
  world(
    rect: Rect,
    dims: Vec,
    board: Cell[],
    active: Vec[],
    activeColor: string,
    ghost: Vec[],
    flip: { axis: number; angle: number } | null = null,
    activeTurn: Turn | null = null,
    selectedLayer = -1,
    slice = false,
  ) {
    this.worldClip = rect;
    const p = this.projection;
    p.dims = dims;
    p.width = rect.w;
    p.height = rect.h;
    p.flip = flip;
    p._fit();
    const project = (v: Vec) => {
      const q = p.project(v);
      return { ...q, x: q.x + rect.x, y: q.y + rect.y };
    };
    const [w, d, h] = dims;
    const line = (a: Vec, b: Vec, c = '#80aafa56', width = 1.55) =>
      this.line(project(a), project(b), c, width);
    const direction = p._direction();
    const farX = direction[0] >= 0 ? 0 : w,
      farY = direction[1] >= 0 ? 0 : d;
    const counts = Array(h).fill(0);
    for (const c of board) if (Number.isInteger(c.z)) counts[c.z]++;
    for (const pos of ghost) counts[pos[2]]++;
    this.onTarget = !!ghost.length && counts.some((n) => n === w * d);
    const guide = this.onTarget ? '#ffdf48' : '#5effe7';
    const shimmer = (Math.sin(this.clock * 4) + 1) * 0.5;
    // The glass walls are behind the pieces, even after a free orbit.
    this.polygon(
      [
        [farX, 0, 0],
        [farX, d, 0],
        [farX, d, h],
        [farX, 0, h],
      ].map(project),
      '#1a3988a9',
    );
    this.polygon(
      [
        [0, farY, 0],
        [w, farY, 0],
        [w, farY, h],
        [0, farY, h],
      ].map(project),
      '#142b67b8',
    );
    this.polygon(
      [
        [0, 0, 0],
        [w, 0, 0],
        [w, d, 0],
        [0, d, 0],
      ].map(project),
      '#0c1b49ea',
    );
    for (let x = 0; x < w; x++)
      for (let y = 0; y < d; y++)
        if ((x + y) % 2 === 1)
          this.polygon(
            [
              [x, y, 0],
              [x + 1, y, 0],
              [x + 1, y + 1, 0],
              [x, y + 1, 0],
            ].map(project),
            '#449efb21',
          );
    for (let z = 0; z <= h; z++) {
      const tint = z === selectedLayer + 1 ? '#8cedff7a' : z % 3 === 0 ? '#7cbaff6a' : '#7cbaff3a';
      line([0, farY, z], [w, farY, z], tint);
      line([farX, 0, z], [farX, d, z], tint);
    }
    if (selectedLayer >= 0 && slice)
      this.polygon(
        [
          [0, 0, selectedLayer + 1],
          [w, 0, selectedLayer + 1],
          [w, d, selectedLayer + 1],
          [0, d, selectedLayer + 1],
        ].map(project),
        '#e7b55d14',
        '#e7b55d8a',
        1,
      );
    for (let x = 0; x <= w; x++) line([x, 0, 0], [x, d, 0], '#76dff298');
    for (let y = 0; y <= d; y++) line([0, y, 0], [w, y, 0], '#76dff298');
    for (let x = 0; x <= w; x++) line([x, farY, 0], [x, farY, h]);
    for (let y = 0; y <= d; y++) line([farX, y, 0], [farX, y, h]);
    for (const z of [0, h])
      for (const [a, b] of [
        [
          [0, 0, z],
          [w, 0, z],
        ],
        [
          [w, 0, z],
          [w, d, z],
        ],
        [
          [w, d, z],
          [0, d, z],
        ],
        [
          [0, d, z],
          [0, 0, z],
        ],
      ]) {
        const edge = z ? '#91eaff' : '#6d9dff';
        line(a, b, edge + '25', 9);
        line(a, b, edge + '79', 4);
        line(a, b, '#c1f9ff', 1.55);
      }
    for (const x of [0, w])
      for (const y of [0, d]) {
        const front = x !== farX && y !== farY;
        line([x, y, 0], [x, y, h], front ? '#7ee7ff1a' : '#89aaff30', front ? 3 : 7);
        line([x, y, 0], [x, y, h], front ? '#79b8ff43' : '#a0eaffbe', front ? 0.8 : 2);
        for (const z of [0, h]) line([x, y, z], [x, y, z + (z ? -1 : 1) * 0.4], '#dcffff', 2.4);
      }
    if (ghost.length && active.length && !this.interference && !activeTurn) {
      const guides = new Set<string>();
      ghost.forEach(([x, y, z], i) => {
        const a = active[i];
        if (!a || a[2] - z < 0.7) return;
        const key = x + ',' + y;
        if (guides.has(key)) return;
        guides.add(key);
        this.polygon(
          [
            [x, y, z + 0.9],
            [x + 1, y, z + 0.9],
            [a[0] + 1, a[1], a[2]],
            [a[0], a[1], a[2]],
          ].map(project),
          guide + '13',
        );
        line([x, y, z + 0.9], [a[0], a[1], a[2]], guide + '75', 1.5);
        line([x + 1, y + 1, z + 0.9], [a[0] + 1, a[1] + 1, a[2]], guide + '6a', 1.5);
      });
    }
    const rulerCorner = [
      [0, 0],
      [0, d],
      [w, 0],
      [w, d],
    ].sort((a, b) => project([a[0], a[1], h / 2]).x - project([b[0], b[1], h / 2]).x)[0];
    for (let z = 1; z <= h; z++) {
      if (z !== selectedLayer + 1 && z !== h && (!slice || z % 3 !== 0)) continue;
      const q = project([rulerCorner[0], rulerCorner[1], z]);
      this.text(
        'ruler:' + z,
        String(z),
        Math.max(rect.x + 12, q.x - 13),
        q.y,
        z === selectedLayer + 1 ? 12 : 10,
        22,
        z === selectedLayer + 1 ? C.amber : C.muted,
        2,
      );
    }
    if (slice && selectedLayer >= 0) board = board.filter((c) => c.z <= selectedLayer);
    type Face = {
      points: Point[];
      depth: number;
      fill: Color;
      ghost: boolean;
      center: boolean;
      seams: Point[][];
      top: boolean;
      cell: Cell;
      active: boolean;
    };
    const polygons: Face[] = [];
    const occupied = new Set(
      board.filter((c) => (c.scale ?? 1) >= 1).map((c) => `${c.x},${c.y},${c.z}`),
    );
    const dir = p._direction();
    const add = (cells: Cell[], isActive = false, isGhost = false) => {
      const turn = isActive ? activeTurn : null;
      const own = isActive
        ? new Set(cells.map((c) => `${Math.round(c.x)},${Math.round(c.y)},${Math.round(c.z)}`))
        : occupied;
      const makeSurfaces = (mask: number) =>
        (isGhost
          ? faces.map((face) => ({
              ...face,
              center: true,
              vertices: face.v.map((v) => v.map((n) => n - 0.5)),
              normal: [0, 1, 2].map((a) => (a === face.axis ? face.sign : 0)),
            }))
          : cubeGeometry(mask)
        )
          .map((face) => {
            const normal = p._rotate(rotateVector(face.normal, turn));
            return {
              ...face,
              normal,
              light: lighting(normal),
              vertices: face.vertices.map((v) => rotateVector(v, turn)),
              occluders: face.normal.flatMap((n, a) =>
                Math.abs(n) > 0.001 ? [a * 2 + (n > 0 ? 1 : 0)] : [],
              ),
            };
          })
          .filter((face) => face.normal.reduce((sum, n, a) => sum + n * dir[a], 0) > 0.001);
      const cache = new Map<number, ReturnType<typeof makeSurfaces>>();
      const surfacesFor = (mask: number) => {
        if (!cache.has(mask)) cache.set(mask, makeSurfaces(mask));
        return cache.get(mask)!;
      };
      for (const cell of cells) {
        const neighbors =
          !isGhost && !turn
            ? faces.map((face) => {
                const neighbor = [cell.x, cell.y, cell.z];
                neighbor[face.axis] += face.sign;
                return own.has(neighbor.join(','));
              })
            : null;
        if (neighbors?.every(Boolean)) continue;
        const baseColor = color(isGhost ? cell.color : this.tint(cell.color));
        const mask = neighbors?.reduce((value, n, i) => value | (n ? 1 << i : 0), 0) || 0;
        for (const f of surfacesFor(mask)) {
          // An edge stays visible unless neighbors hide every direction of its normal.
          if (neighbors && f.occluders.every((index) => neighbors[index])) continue;
          const s = cell.scale ?? 1;
          const vertices = f.vertices.map((v) =>
            project(v.map((n, a) => [cell.x, cell.y, cell.z][a] + 0.5 + n * s)),
          );
          polygons.push({
            points: vertices,
            depth: vertices.reduce((sum, v) => sum + v.depth, 0) / 4,
            fill: shade(
              baseColor,
              f.light * (isActive ? 1.07 : 0.99 + (0.05 * (cell.z + 1)) / h),
              isGhost ? (this.onTarget ? 137 : 70) + Math.round(shimmer * 28) : 255,
            ),
            ghost: isGhost,
            center: f.center,
            seams:
              f.center && neighbors && !isGhost
                ? neighbors.flatMap((connected, index) => {
                    const axis = Math.floor(index / 2);
                    if (!connected || axis === f.axis) return [];
                    const remaining = 3 - axis - f.axis;
                    return [
                      [-0.45, 0.45].map((value) => {
                        const point = [cell.x + 0.5, cell.y + 0.5, cell.z + 0.5];
                        point[f.axis] += f.sign * 0.5;
                        point[axis] += (index % 2 ? 1 : -1) * 0.5;
                        point[remaining] += value;
                        return project(point);
                      }),
                    ];
                  })
                : [],
            top: f.center && f.axis === 2 && f.sign === 1,
            cell,
            active: isActive,
          });
        }
      }
    };
    add(board);
    add(
      ghost.map(([x, y, z], id) => ({ x, y, z, id, color: guide })),
      false,
      true,
    );
    add(
      active.map(([x, y, z], id) => ({ x, y, z, id, color: activeColor })),
      true,
    );
    polygons.sort((a, b) => a.depth - b.depth);
    for (const f of polygons) {
      const prism = this.outfit['皮肤'] === 'prism';
      this.polygon(
        f.points,
        f.fill,
        f.center && !f.ghost ? (prism ? '#fff196' : f.active ? '#e7ffffed' : '#121845b3') : '',
        prism ? 2.15 : f.active ? 1.8 : 1.25,
      );
      if (f.center && !f.ghost && (f.top || f.active || prism)) {
        const mid = f.points.reduce((p, v) => ({ x: p.x + v.x * 0.25, y: p.y + v.y * 0.25 }), {
          x: 0,
          y: 0,
        });
        const inset = f.points.map((v) => ({
          x: v.x * 0.8 + mid.x * 0.2,
          y: v.y * 0.8 + mid.y * 0.2,
        }));
        if (prism) this.polygon([inset[0], inset[1], inset[2]], '#fff6c84c');
        if (f.top) this.polygon(inset, '#ffffff24');
        if (f.active || f.top) {
          const glow = f.points.slice().sort((a, b) => a.y - b.y);
          this.line(glow[0], glow[1], f.active ? '#ffffffef' : '#fffbdfad', f.active ? 2.4 : 1.6);
        }
        this.line(inset[0], inset[1], f.active ? '#ffffffd8' : '#ffffff8b', f.active ? 2.2 : 1.35);
        this.line(inset[0], inset[3], '#ffffff64', 1.2);
      }
      for (const seam of f.seams)
        this.line(seam[0], seam[1], f.active ? '#0d3669b0' : '#111d56a5', f.active ? 1.5 : 1.25);
      if (f.ghost) {
        for (let i = 0; i < 4; i++) {
          const a = f.points[i],
            b = f.points[(i + 1) % 4];
          if (!f.top) this.line(a, b, guide + 'cd', 1.8);
        }
      }
    }
    // Reinforce the upward landing silhouette after depth sorting. Hidden
    // internal seams are omitted, and the plate never covers a higher block.
    const visible = ghost.filter(
      ([x, y, z]) => !ghost.some(([xx, yy, zz]) => x === xx && y === yy && zz > z),
    );
    for (const [x, y, z] of visible) {
      if (board.some((c) => c.x === x && c.y === y && c.z > z)) continue;
      const surface = [
        [x, y, z + 1],
        [x + 1, y, z + 1],
        [x + 1, y + 1, z + 1],
        [x, y + 1, z + 1],
      ].map(project);
      for (let i = 0; i < 4; i++) {
        const dx = [0, 1, 0, -1][i],
          dy = [-1, 0, 1, 0][i];
        if (visible.some(([a, b, c]) => x + dx === a && y + dy === b && c === z)) continue;
        const a = surface[i],
          b = surface[(i + 1) % 4];
        const at = (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
        const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 12));
        this.line(a, b, '#081942b5', 4.5);
        this.line(a, b, guide + '55', 6.4 + shimmer);
        for (let j = 0; j < n; j++)
          this.line(
            at((j + 0.04) / n),
            at((j + 0.74) / n),
            this.onTarget ? '#fff479' : '#acfff5',
            2.8,
          );
      }
    }
    if (this.onTarget) {
      const z = counts.findIndex((n) => n === w * d) + 1;
      const corners = [
        [0, 0, z],
        [w, 0, z],
        [w, d, z],
        [0, d, z],
      ];
      corners.forEach((p, i) => {
        line(p, corners[(i + 1) % 4], guide + '54', 6 + shimmer * 1.5);
        line(p, corners[(i + 1) % 4], '#ffe86de8', 1.9 + shimmer);
      });
    }
    this.worldClip = null;
  }
  dispose() {
    this.disposed = true;
    this.root.destroy();
    this.camera.node.destroy();
    for (const frame of this.frames.values()) frame.destroy();
    for (const [name, texture] of this.textures) {
      texture.destroy();
      if (!name.startsWith('key:')) resources.release(name, ImageAsset);
    }
  }
}
