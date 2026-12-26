import {
  Color,
  Graphics,
  Label,
  Layers,
  Node,
  Rect,
  Size,
  Sprite,
  SpriteFrame,
  UIOpacity,
  UITransform,
  view,
} from 'cc';

export type Box = { x: number; y: number; w: number; h: number; cx: number; bottom: number };
export type Action = [string, (() => void) | null, string?, number?, string?];

export type Point = { x: number; y: number };
export type Press = Point & {
  w: number;
  h: number;
  id: string;
  click: (p: Point) => void;
  drag?: (p: Point, end: boolean, grab: Point) => void;
};
const palettes = {
  yard: {
    ink: '#512B19',
    edge: '#63361D',
    panel: '#FFE9BC',
    card: '#FFF7DF',
    soft: '#F5DEAF',
    sub: '#794C2B',
    hot: '#FFC445',
    depth: '#BD531E',
    action: '#53270F',
    accent: '#12786D',
    accentInk: '#FFFBDE',
    line: '#D3A365',
    bad: '#AF3420',
    dim: '#341E168A',
  },
  patrol: {
    ink: '#102E59',
    edge: '#123868',
    panel: '#FFF8E1',
    card: '#FFFEF3',
    soft: '#D9F6EF',
    sub: '#426483',
    hot: '#FFCF40',
    depth: '#E57723',
    action: '#12315B',
    accent: '#118775',
    accentInk: '#FFFFFF',
    line: '#C3D4CC',
    bad: '#BA402B',
    dim: '#06224394',
  },
  street: {
    ink: '#FFF7DB',
    edge: '#081B35',
    panel: '#102A42',
    card: '#173D55',
    soft: '#13495B',
    sub: '#AFD8DC',
    hot: '#FF622D',
    depth: '#A72E24',
    action: '#FFF9DE',
    accent: '#38E7C1',
    accentInk: '#072B41',
    line: '#397285',
    bad: '#FF9366',
    dim: '#041A32A8',
  },
  chess: {
    ink: '#263E34',
    edge: '#674B2B',
    panel: '#F7EACB',
    card: '#FFF6DD',
    soft: '#E2E9CB',
    sub: '#665D46',
    hot: '#14554B',
    depth: '#13392E',
    action: '#FFF0BE',
    accent: '#A7372A',
    accentInk: '#FFF0C7',
    line: '#CDB484',
    bad: '#9B352B',
    dim: '#152E2CA1',
  },
};
export type Style = keyof typeof palettes;
type Skin = typeof palettes.patrol;
export function palette(style: Style, accent: string, theme: string): Skin {
  const result = { ...palettes[style] };
  if (theme === 'dusk')
    Object.assign(result, {
      panel: '#17264A',
      card: '#263C61',
      ink: '#FFF8DA',
      sub: '#C0DCF0',
      soft: '#214861',
      line: '#537D91',
      accent: '#85E5EA',
      accentInk: '#102C49',
      bad: '#FFAC7C',
    });
  if (theme === 'dawn')
    Object.assign(result, {
      panel: '#FFE8BA',
      card: '#FFF4D2',
      ink: '#512C2B',
      sub: '#75463C',
      soft: '#FFD9A4',
      line: '#E3AF79',
      accent: '#A93727',
      accentInk: '#FFF9EA',
      bad: '#983623',
    });
  if (style === 'yard') {
    if (theme === 'willow')
      Object.assign(result, {
        panel: '#D8EFC8',
        card: '#FFFFDC',
        soft: '#BCDFBE',
        line: '#93BF8E',
        ink: '#174231',
        sub: '#375D42',
        edge: '#365539',
        accent: '#19715C',
      });
    if (theme === 'snow')
      Object.assign(result, {
        panel: '#DCEDFF',
        card: '#F5FBFF',
        soft: '#C7DFF8',
        line: '#94B2CC',
        ink: '#173857',
        sub: '#405679',
        edge: '#335C81',
        accent: '#3875AB',
      });
    if (theme === 'peach')
      Object.assign(result, {
        panel: '#FFE2D4',
        card: '#FFF6E9',
        soft: '#FFD0B9',
        line: '#E89C88',
        ink: '#662C37',
        sub: '#873E41',
        edge: '#853F36',
        accent: '#B53859',
      });
  }
  if (accent === 'sea-glass')
    Object.assign(result, {
      hot: '#48EDC6',
      depth: '#118B80',
      action: '#0A3346',
      accent: '#1B8079',
      accentInk: '#FFFFFF',
    });
  if (accent === 'sakura')
    Object.assign(result, {
      hot: '#EC5776',
      depth: '#922B51',
      action: '#FFFFFF',
      accent: '#AB3462',
      accentInk: '#FFFFFF',
    });
  return result;
}
const colors = new Map<string, Color>();
function color(hex: string) {
  if (!colors.has(hex)) colors.set(hex, new Color().fromHEX(hex));
  return colors.get(hex)!;
}
function node(parent: Node, name: string) {
  const child = new Node(name);
  child.layer = Layers.Enum.UI_2D;
  child.addComponent(UITransform);
  parent.addChild(child);
  return child;
}
export function cut(value: unknown, max: number) {
  const chars = Array.from(String(value ?? ''));
  return chars.length <= max ? chars.join('') : chars.slice(0, Math.max(1, max - 1)).join('') + '…';
}
export function lines(value: string, limit: number, count: number) {
  const out: string[] = [];
  for (const part of String(value ?? '').split('\n')) {
    let current = '',
      size = 0;
    for (const c of Array.from(part)) {
      const unit = c.charCodeAt(0) < 128 ? 0.59 : 1;
      if (size + unit > limit) {
        out.push(current);
        size = 0;
        current = '';
      }
      current += c;
      size += unit;
    }
    if (current) out.push(current);
  }
  if (out.length > count) out[count - 1] = cut(out[count - 1] + '…', Math.floor(limit));
  return out.slice(0, count);
}
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
// One group of Graphics per consecutive sequence of shapes. Glyphs and atlas
// quads are recycled between renders. Hit regions use the same design coordinates.
export class Paint {
  root: Node;
  opacity: UIOpacity;
  w = 390;
  h = 844;
  scale = 1;
  wide = false;
  left = 0;
  tap?: {
    rightAt(x: number, y: number, h: number): number;
    below(x: number, y: number, w: number, h: number): number;
  };
  // A centred menu can leave too little space for even the compact header.
  // Only move this row in that case; the stage and board keep their origins.
  fitHeader(x: number, y: number, w: number, h: number, minimum: number) {
    const end = this.headerEnd(x + w, y, h);
    if (this.tap && end - x < minimum) return { y: this.tap.below(x, y, w, h), width: w };
    return { y, width: end - x };
  }
  headerEnd(x: number, y: number, h: number) {
    return this.tap?.rightAt(x, y, h) ?? x;
  }
  top = 0;
  screenW = 390;
  screenH = 844;
  style: Style;
  t: Skin;
  frames: Record<string, SpriteFrame> = {};
  // An adapter can supply its own illustrations without replacing input,
  // navigation, or any of the shared gameplay / community flows.
  controls?: {
    button: Paint['button'];
    panel: Paint['panel'];
    header: (title: string, icon: number, right?: Action) => Box;
    filters: (box: Box, actions: Action[], active: number, columns: number) => number;
    drawer: (title: string, bounds: Box) => void;
    level?: (box: Box, level: number, available: boolean, stars: number) => void;
    prompt: (message: string, bounds: Box) => void;
    notice: (message: string, y: number, icon: number) => void;
    tap: (id: string, p: Point) => void;
    finish: () => void;
  };
  // The title, player portraits and controls share the same safe rectangle.
  // Only the sky, ground and outer edges extend past it on a notched screen.
  private posterGrid(key: string) {
    if (key === 'alternate') return { x: [0, 0.079, 0.89, 1], y: [0, 0.103, 0.83, 1] };
    return this.street
      ? { x: [0, 0.09, 0.97, 1], y: [0, 0.025, 0.79, 1] }
      : { x: [0, 0.047, 0.953, 1], y: [0, 0.072, 0.82, 1] };
  }
  pressed = '';
  hits: Press[] = [];
  words: string[] = [];
  private boxes: Record<string, Node[]> = {};
  private cursor: Record<string, number> = {};
  private order = 0;
  private pen: Graphics | null = null;
  private ox = 0;
  private oy = 0;
  private lastSize = '';
  constructor(parent: Node, style: Style) {
    this.root = node(parent, '游戏画面');
    this.opacity = this.root.addComponent(UIOpacity);
    this.style = style;
    this.t = palette(style, '', '');
  }
  get street() {
    return this.style === 'street';
  }
  get ink() {
    return this.style === 'chess';
  }
  get mid() {
    return this.w * 0.5;
  }
  get radius() {
    return this.street ? 4 : this.ink ? 7 : 17;
  }
  get font() {
    return this.ink
      ? 'KaiTi, STKaiti, SimSun, serif'
      : '"Microsoft YaHei", "PingFang SC", sans-serif';
  }
  resize(sdk: any, force = false) {
    const tap = (globalThis as any).SmallGamesTapViewport;
    const s = view.getVisibleSize();
    let x = 0,
      y = 0,
      w = s.width,
      h = s.height;
    const css = view.getScaleX() / Math.max(1, view.getDevicePixelRatio());
    if (!w || !h || !css) return false;
    try {
      const info = sdk?.getWindowInfo?.() || sdk?.getSystemInfoSync?.(),
        safe = info?.safeArea;
      if (!tap && safe && info.windowWidth && info.windowHeight) {
        const top = Math.max(safe.top, sdk.getMenuButtonBoundingClientRect?.()?.bottom || 0);
        const sx = s.width / info.windowWidth,
          sy = s.height / info.windowHeight;
        if (safe.right > safe.left && safe.bottom > top) {
          x = safe.left * sx;
          y = top * sy;
          w = (safe.right - safe.left) * sx;
          h = (safe.bottom - top) * sy;
        }
      } else {
        const inset = (globalThis as any).__clubInsets?.();
        if (inset) {
          x = inset.left / css;
          y = inset.top / css;
          w -= (inset.left + inset.right) / css;
          h -= (inset.top + inset.bottom) / css;
        }
      }
    } catch {}
    const key = [x, y, w, h, css, tap && JSON.stringify(tap.menu)].join('/');
    if (!force && this.lastSize === key) return false;
    this.lastSize = key;
    this.wide = w > 1.24 * h;
    const factor = this.wide
      ? clamp(Math.min((w * css) / 760, (h * css) / 370), 0.78, 2.1)
      : clamp(Math.min((w * css) / 390, (h * css) / 780), 0.84, 1.85);
    this.scale = Math.min(factor / css, w / (this.wide ? 575 : 320), h / (this.wide ? 286 : 532));
    this.w = Math.min(this.wide ? 1000 : 520, w / this.scale);
    this.h = Math.min(this.wide ? 560 : 1010, h / this.scale);
    this.screenW = s.width / this.scale;
    this.screenH = s.height / this.scale;
    this.left = (x + w * 0.5) / this.scale - this.w * 0.5;
    this.top = (y + h * 0.5) / this.scale - this.h * 0.5;
    const pixels = css * this.scale;
    this.tap = tap
      ? tap.project(this.w, this.h, pixels, this.left * pixels, this.top * pixels)
      : undefined;
    this.ox = this.left * this.scale - s.width / 2;
    this.oy = s.height / 2 - this.top * this.scale;
    this.motion(1, 0, 0, 1);
    return true;
  }
  motion(fade: number, dx: number, dy: number, zoom: number) {
    this.root.setScale(this.scale * zoom, this.scale * zoom, 1);
    this.root.setPosition(
      this.ox + this.scale * (dx + this.mid * (1 - zoom)),
      this.oy - this.scale * (dy + this.h * 0.5 * (1 - zoom)),
      0,
    );
    this.opacity.opacity = Math.round(255 * clamp(fade, 0, 1));
  }
  point(pos: Point) {
    return { x: pos.x / this.scale - this.left, y: this.screenH - pos.y / this.scale - this.top };
  }
  begin() {
    this.order = 0;
    this.pen = null;
    this.cursor = {};
    this.hits = [];
    this.words = [];
  }
  end() {
    for (const key of Object.keys(this.boxes)) {
      const group = this.boxes[key];
      for (let i = this.cursor[key] || 0; i < group.length && group[i].active; i++)
        group[i].active = false;
    }
  }
  private next(key: string) {
    const index = this.cursor[key] || 0;
    this.cursor[key] = index + 1;
    const group = (this.boxes[key] ??= []);
    const n = (group[index] ??= node(this.root, key));
    n.active = true;
    if (n.getSiblingIndex() !== this.order) n.setSiblingIndex(this.order);
    this.order++;
    return n;
  }
  private graphics() {
    if (!this.pen) {
      const n = this.next('图形');
      this.pen = n.getComponent(Graphics) || n.addComponent(Graphics);
      this.pen.clear();
    }
    return this.pen;
  }
  private finish(g: Graphics, fill: string, edge: string, width: number) {
    if (fill) {
      g.fillColor = color(fill);
      g.fill();
    }
    if (edge && width > 0) {
      g.strokeColor = color(edge);
      g.lineWidth = width;
      g.stroke();
    }
  }
  box(x: number, y: number, w: number, h: number, fill: string, r = 0, edge = '', width = 1) {
    if (!(w > 0 && h > 0)) return;
    const g = this.graphics();
    if (r > 0) g.roundRect(x, -y - h, w, h, Math.min(r, w / 2, h / 2));
    else g.rect(x, -y - h, w, h);
    this.finish(g, fill, edge, width);
  }
  path(coords: number[], fill: string, edge = '', width = 1) {
    const g = this.graphics();
    g.moveTo(coords[0], -coords[1]);
    for (let i = 2; i < coords.length; i += 2) g.lineTo(coords[i], -coords[i + 1]);
    g.close();
    this.finish(g, fill, edge, width);
  }
  line(x: number, y: number, u: number, v: number, stroke: string, width = 1) {
    const g = this.graphics();
    g.moveTo(x, -y);
    g.lineTo(u, -v);
    this.finish(g, '', stroke, width);
  }
  dot(x: number, y: number, r: number, fill: string, edge = '', width = 1) {
    if (r <= 0) return;
    const g = this.graphics();
    g.circle(x, -y, r);
    this.finish(g, fill, edge, width);
  }
  frame(id: string, sf: SpriteFrame) {
    this.frames[id] = sf;
    const { width, height } = sf.texture;
    const tile = (
      key: string | number,
      left: number,
      top: number,
      right: number,
      bottom: number,
    ) => {
      const frame = new SpriteFrame();
      const x = Math.round(left * width),
        y = Math.round(top * height);
      const w = Math.round(right * width) - x,
        h = Math.round(bottom * height) - y;
      frame.reset({
        texture: sf.texture,
        rect: new Rect(x, y, w, h),
        originalSize: new Size(w, h),
      });
      this.frames[key] = frame;
    };
    if (this.style === 'yard') {
      if (id === 'hero') {
        tile('sky', 0, 0, 1, 0.068);
        tile('story', 0, 0.068, 1, 0.704);
        tile('ground', 0, 0.704, 1, 1);
        return;
      }
      if (id === 'scenes') {
        ['willow', 'snow', 'peach'].forEach((name, i) => {
          tile(name, i / 3 + 0.002, 0, (i + 1) / 3 - 0.002, 1);
          tile(name + '-card', i / 3 + 0.002, 0.016, (i + 1) / 3 - 0.002, 0.32);
        });
        return;
      }
      if (['actors', 'mates', 'friends', 'pieces', 'sprites', 'emote', 'boards'].includes(id)) {
        const cols = id === 'boards' ? 2 : 4;
        for (let i = 0; i < cols * cols; i++) {
          const x = (i % cols) / cols,
            y = Math.floor(i / cols) / cols;
          const key = id === 'emote' ? 16 + i : id === 'sprites' ? i : id + i;
          const trim = id === 'boards' ? 0.006 : 0;
          tile(key, x + trim, y + trim, x + 1 / cols - trim, y + 1 / cols - trim);
        }
        return;
      }
    }
    if (id === 'hero' || id === 'alternate') {
      const { x, y } = this.posterGrid(id);
      for (let i = 0; i < 9; i++) {
        const col = i % 3,
          row = Math.floor(i / 3);
        tile(id + i, x[col], y[row], x[col + 1], y[row + 1]);
      }
    }
    if (id === 'themes') {
      if (this.street) {
        tile('dusk', 0, 0, 1, 0.499);
        tile('dawn', 0, 0.501, 1, 1);
        tile('dusk-card', 0.09, 0, 0.91, 0.499);
        tile('dawn-card', 0.09, 0.501, 0.91, 1);
      } else {
        tile('dusk', 0, 0, 0.499, 1);
        tile('dawn', 0.501, 0, 1, 1);
        tile('dusk-card', 0, 0.008, 0.499, 0.31);
        tile('dawn-card', 0.501, 0.008, 1, 0.31);
      }
    }
    if (id === 'reactions') {
      for (let i = 0; i < 8; i++) {
        const x = (i % 4) / 4,
          y = Math.floor(i / 4) / 2;
        tile('reaction' + i, x, y, x + 0.25, y + 0.5);
      }
    }
    if (id === 'sprites' || id === 'emote') {
      // Use the transparent gutters from the individual 960px atlases.
      const rows =
        id === 'emote'
          ? [0, this.ink ? 0.29 : this.street ? 0.269 : 0.263, 0.5, 0.745, 1]
          : [0, 0.25, 0.5, 0.75, 1];
      const cols = [0, this.street && id === 'sprites' ? 0.256 : 0.25, 0.5, 0.746, 1];
      for (let i = 0; i < 16; i++) {
        const col = i % 4,
          row = Math.floor(i / 4);
        tile((id === 'emote' ? 16 : 0) + i, cols[col], rows[row], cols[col + 1], rows[row + 1]);
      }
    }
  }
  poster(key: 'hero' | 'alternate', tint: string) {
    const { w, h, left, top, screenW, screenH, mid } = this;
    const width = key === 'alternate' ? clamp(w, h * 1.52, h * 2.08) : w;
    if (Math.abs(screenW - w) < 0.01 && Math.abs(screenH - h) < 0.01 && width === w) {
      this.image(key, mid, h / 2, w, h, tint);
      return;
    }
    const grid = this.posterGrid(key);
    const x = grid.x.map((t) => mid + (t - 0.5) * width);
    const y = grid.y.map((t) => t * h);
    x[0] = Math.min(x[0], -left);
    x[3] = Math.max(x[3], screenW - left);
    y[0] = -top;
    y[3] = screenH - top;
    for (let i = 0; i < 9; i++) {
      const col = i % 3,
        row = Math.floor(i / 3);
      this.image(
        key + i,
        (x[col] + x[col + 1]) * 0.5,
        (y[row] + y[row + 1]) * 0.5,
        x[col + 1] - x[col],
        y[row + 1] - y[row],
        tint,
      );
    }
  }
  scene(theme: string) {
    return ['dusk', 'dawn', 'willow', 'snow', 'peach'].includes(theme) && this.frames[theme]
      ? theme
      : 'scene';
  }
  image(key: string | number, x: number, y: number, w: number, h = w, tint = '#FFFFFF', angle = 0) {
    const sf = this.frames[key];
    if (!sf || w <= 0 || h <= 0) return;
    this.pen = null;
    const n = this.next('插画');
    const sprite = n.getComponent(Sprite) || n.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    if (sprite.spriteFrame !== sf) sprite.spriteFrame = sf;
    sprite.color = color(tint);
    n.getComponent(UITransform)!.setContentSize(w, h);
    n.setPosition(x, -y, 0);
    n.angle = angle;
  }
  text(
    value: unknown,
    x: number,
    y: number,
    size: number,
    fill = this.t.ink,
    w = this.w - 20,
    bold = false,
    align: 'left' | 'center' | 'right' = 'center',
    outline = '',
  ) {
    const str = String(value ?? '');
    if (!str || w < 1) return;
    this.pen = null;
    this.words.push(str);
    const n = this.next('文字'),
      l = n.getComponent(Label) || n.addComponent(Label);
    l.fontFamily = this.font;
    l.useSystemFont = true;
    l.string = str;
    l.fontSize = Math.round(size * 2);
    l.lineHeight = Math.round(size * 2.48);
    l.isBold = bold;
    l.color = color(fill);
    l.enableWrapText = false;
    l.overflow = Label.Overflow.SHRINK;
    l.enableOutline = !!outline;
    if (outline) {
      l.outlineColor = color(outline);
      l.outlineWidth = Math.max(2, Math.round(size * 0.19));
    }
    l.horizontalAlign =
      align === 'left'
        ? Label.HorizontalAlign.LEFT
        : align === 'center'
          ? Label.HorizontalAlign.CENTER
          : Label.HorizontalAlign.RIGHT;
    l.verticalAlign = Label.VerticalAlign.CENTER;
    n.getComponent(UITransform)!.setContentSize(Math.round(2 * w), Math.round(size * 3.32));
    n.setScale(0.5, 0.5, 1);
    n.setPosition(x + (align === 'left' ? w / 2 : align === 'right' ? -w / 2 : 0), -y, 0);
  }
  paragraph(
    value: string,
    x: number,
    y: number,
    w: number,
    size: number,
    max: number,
    fill = this.t.sub,
    center = false,
  ) {
    const rows = lines(value, w / (size * 1.02), max);
    rows.forEach((str, i) =>
      this.text(str, x, y + i * (size + 6), size, fill, w, false, center ? 'center' : 'left'),
    );
    return rows.length * (size + 6);
  }
  panel(
    x: number,
    y: number,
    w: number,
    h: number,
    fill = this.t.panel,
    r = this.radius,
    stroke = this.t.edge,
  ) {
    if (this.controls) return this.controls.panel(x, y, w, h, fill, r, stroke);
    if (this.street && w > 48 && h > 34) {
      const d = Math.min(13, w / 6);
      this.path(
        [x + d, y, x + w, y, x + w, y + h - d, x + w - d, y + h, x, y + h, x, y + d],
        fill,
        stroke,
        2,
      );
      this.line(x + d, y + 1, x + Math.min(58, w * 0.48), y + 1, this.t.accent, 2);
    } else {
      this.box(x, y + 3, w, h, '#021A3852', r);
      this.box(x, y, w, h, fill, r, stroke, this.ink ? 1.8 : 2.4);
      if (this.ink) this.box(x + 4, y + 4, w - 8, h - 8, '', Math.max(2, r - 3), '#BD914E', 1);
    }
  }
  hit(
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
    click: (p: Point) => void,
    drag?: Press['drag'],
  ) {
    if (w <= 0 || h <= 0) return;
    this.hits.push({ id, x, y, w, h, click, drag });
  }
  find(p: Point) {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const a = this.hits[i];
      if (p.x >= a.x && p.y >= a.y && p.x <= a.x + a.w && p.y <= a.y + a.h) return a;
    }
    return null;
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    click: (() => void) | null,
    kind = 'light',
    icon = -1,
    size = 16,
  ) {
    if (this.controls) {
      this.controls.button(id, label, x, y, w, h, click, kind, icon, size);
      if (click) this.hit(id, x, y, w, h, click);
      return;
    }
    const t = this.t,
      hot = kind === 'hot',
      accent = kind === 'accent',
      quiet = kind === 'quiet',
      held = this.pressed === id;
    const fill = !click ? t.line : hot ? t.hot : accent ? t.accent : quiet ? t.soft : t.card;
    const fg = !click ? t.sub : hot ? t.action : accent ? t.accentInk : t.ink;
    const depth = held ? 1 : hot ? 5 : 3;
    const top = y + (held ? 3 : 0) + 1,
      bh = h - 6,
      r = Math.min(this.radius, bh * 0.46);
    if (this.street) {
      const d = Math.min(w * 0.11, 11);
      for (const shift of [depth, 0]) {
        const a = top + shift;
        this.path(
          [x + d, a, x + w, a, x + w - d, a + bh, x, a + bh],
          shift ? (hot ? t.depth : t.edge) : fill,
          hot ? '#FF9A53' : accent ? t.accent : '#51B9BA',
          1.4,
        );
      }
      if (hot && w > 155)
        for (let i = 0; i < 3; i++)
          this.line(x + w - 21 - i * 5, top + 6, x + w - 25 - i * 5, top + 15, '#FFEABC', 2);
    } else {
      this.box(x, top + depth, w, bh, hot ? t.depth : t.edge, r, t.edge, 2);
      this.box(x, top, w, bh, fill, r, t.edge, this.ink ? 1.4 : 2.1);
      if (this.ink) this.box(x + 3, top + 3, w - 6, bh - 6, '', Math.max(1, r - 2), '#C29753', 1);
      else {
        this.box(x + 5, top + 2, w - 10, Math.min(10, bh * 0.25), '#FFFFFF39', Math.min(8, r));
        if (hot) this.line(x + 15, top + 4, x + w - 15, top + 4, '#FFF5A0', 2.4);
      }
    }
    const cy = top + bh / 2,
      iw = icon < 0 ? 0 : Math.min(bh * 0.88, w * 0.3, 44);
    if (iw) this.image(icon, label ? x + iw / 2 + 8 : x + w * 0.5, cy, iw);
    if (label)
      this.text(
        label,
        x + w * 0.5 + iw * 0.48,
        cy,
        size,
        fg,
        w - iw - (this.street ? 21 : 14),
        true,
      );
    if (click) this.hit(id, x, y, w, h, click);
  }
  pause(x: number, y: number, size: number, run: () => void) {
    x = this.headerEnd(x + size / 2, y - size / 2, size) - size / 2;
    const r = size * 0.43;
    this.dot(x, y, r, this.t.panel, this.t.edge, 2);
    for (const n of [-1, 1])
      this.box(x + n * r * 0.27 - r * 0.12, y - r * 0.43, r * 0.24, r * 0.86, this.t.ink, 1.8);
    this.hit('暂停', x - size * 0.5, y - size * 0.5, size, size, run);
  }
  destroy() {
    for (const frame of Object.values(this.frames)) frame.destroy();
  }
}
