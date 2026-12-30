import { cockpit } from './Cockpit';
import { FlightDeck } from './FlightDeck';
import type { FlightOperations } from './FlightDeck';
import { menuBottom } from './sortie/Deck';
import { MISSILE_RANGE } from './core/content';
import { projectedAim, drawSight, gateLabels, altitudeTape, flightData } from './FlightHUD';
import type { Gunsight } from './FlightHUD';
import {
  Camera,
  Sprite,
  SpriteFrame,
  Texture2D,
  Rect,
  resources,
  Canvas,
  Color,
  Graphics,
  Label,
  Layers,
  Node,
  ResolutionPolicy,
  UITransform,
  macro,
  sys,
  view,
} from 'cc';
import { DT, distance, lineClear, targetInCone } from './core/rules';
import type { State, Point } from './core/rules';
import type { Progress } from './core/progress';
import {
  logicalInsets,
  lockCaption,
  navigationCaption,
  splitHeader,
  safeBounds,
  ZERO_INSETS,
  radarContacts,
  salvageContacts,
  objectiveText,
  navigationTarget,
  campaignNotice,
  engagementHint,
  distanceText,
} from './core/presentation';
import type { Insets } from './core/presentation';

export type Screen =
  | 'station'
  | 'home'
  | 'missions'
  | 'prepare'
  | 'playing'
  | 'paused'
  | 'result'
  | 'settings'
  | 'help'
  | 'online';
export type Control = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  disabled: boolean;
  round?: boolean;
};
const C = {
  navy: '#102538',
  cyan: '#65e6ff',
  amber: '#ffb34f',
  white: '#f6faff',
  muted: '#a9c3ce',
  red: '#ff8563',
  edge: '#79c4e183',
};
const color = (hex: string) => new Color().fromHEX(hex);
const center = Label.HorizontalAlign.CENTER,
  right = Label.HorizontalAlign.RIGHT;
export class UI {
  ops!: FlightOperations;
  adReady = false;
  trial = false;
  wheelReady = false;
  resultAge = 0;
  get resultReady() {
    return this.resultAge >= 1;
  }
  spinFrom = 0;
  wheelAngle = 0;
  spinItems: { coins?: number; label?: string }[] = [];
  spinner(x: number, y: number, reduced = false) {
    const angle = reduced ? 0 : Date.now() * 0.007;
    for (let i = 0; i < 10; i++) {
      const t = angle + (i * Math.PI) / 5;
      this.circle(
        x + Math.cos(t) * 9,
        y + Math.sin(t) * 9,
        1.5 + i * 0.095,
        '#8feaff' + (48 + i * 23).toString(16),
        '',
      );
    }
  }
  shortcut(id: string, label: string, icon: string, x: number, y: number, disabled = false) {
    const h = this.touch,
      cx = x + h / 2,
      cy = y + h / 2;
    this.hot(id, label, x, y, h, h, disabled);
    const active = this.pressed.has(id);
    this.circle(cx, cy, 17, active ? '#376287ca' : '#0618274a', active ? C.cyan : '#a2cde140');
    this.icon(icon, cx, cy, 21, disabled ? C.muted : active ? C.cyan : C.white);
  }
  adBusy = false;
  root: Node;
  camera: Camera;
  graphics: Graphics;
  width = 844;
  height = 390;
  scale = 1;
  safe = safeBounds(844, 390, ZERO_INSETS, ZERO_INSETS);
  controls: Control[] = [];
  cards: Sprite[] = [];
  cover: Sprite;
  atlasReady = false;
  insigniaReady = false;
  private symbols: SpriteFrame[] = [];
  private badgeAtlas(path: string, index: number, rects: number[][]) {
    resources.load('textures/' + path + '/texture', Texture2D, (error, texture) => {
      if (error || this.disposed) return;
      for (const [x, y, width, height] of rects) {
        const frame = new SpriteFrame();
        frame.texture = texture;
        frame.rect = new Rect(x, y, width, height);
        this.symbols[index++] = frame;
      }
      this.insigniaReady = !!this.symbols[0] && !!this.symbols[9];
    });
  }
  private badges: Sprite[] = [];
  private used = 0;
  previewSensitivity?: number;
  capsule = 0;
  headerRight = 826;
  headerSplit?: ReturnType<typeof splitHeader>;
  private tapFlight?: { below(x: number, y: number, w: number, h: number): number };
  get touch() {
    return Math.max(46, 44 / this.scale);
  }
  get accent() {
    return C.amber;
  }
  badge(index: number, x: number, y: number, size: number) {
    if (!this.symbols[index]) return;
    let icon = this.badges[this.used++];
    if (!icon) {
      const n = new Node('Insignia');
      n.layer = Layers.Enum.UI_2D;
      this.root.addChild(n);
      n.addComponent(UITransform);
      icon = n.addComponent(Sprite);
      icon.sizeMode = Sprite.SizeMode.CUSTOM;
      this.badges.push(icon);
    }
    icon.node.active = true;
    icon.spriteFrame = this.symbols[index];
    const rect = icon.spriteFrame.rect;
    const factor = size / Math.max(rect.width, rect.height);
    icon.node.getComponent(UITransform)!.setContentSize(rect.width * factor, rect.height * factor);
    icon.node.setPosition(x - this.width / 2, this.height / 2 - y);
  }
  private disposed = false;
  labels = new Map<string, Label>();
  seen = new Set<string>();
  pressed = new Set<string>();
  stick = { x: 0, y: 0 };
  project?: (p: Point) => { x: number; y: number; visible: boolean };
  gunsight: Gunsight | null = null;
  navigationBox: { x: number; y: number; w: number; h: number } | null = null;
  targetMarker: { id: number; x: number; y: number; labelX: number; labelY: number } | null = null;
  constructor(parent: Node) {
    this.root = new Node('FlightUI');
    this.root.layer = Layers.Enum.UI_2D;
    parent.addChild(this.root);
    const canvas = this.root.addComponent(Canvas),
      cn = new Node('UICamera');
    parent.addChild(cn);
    this.camera = cn.addComponent(Camera);
    this.camera.projection = Camera.ProjectionType.ORTHO;
    this.camera.priority = 2;
    this.camera.visibility = Layers.Enum.UI_2D;
    this.camera.clearFlags = Camera.ClearFlag.DEPTH_ONLY;
    this.camera.near = 0.1;
    this.camera.far = 2000;
    canvas.cameraComponent = this.camera;
    const background = new Node('AboveTheStorm');
    background.layer = Layers.Enum.UI_2D;
    this.root.addChild(background);
    background.addComponent(UITransform);
    this.cover = background.addComponent(Sprite);
    background.active = false;
    resources.load('textures/sortie/texture', Texture2D, (err, tex) => {
      if (err || this.disposed) return;
      const f = new SpriteFrame();
      f.texture = tex;
      this.cover.spriteFrame = f;
      this.cover.sizeMode = Sprite.SizeMode.CUSTOM;
    });
    const drawing = new Node('Instruments');
    drawing.layer = Layers.Enum.UI_2D;
    this.root.addChild(drawing);
    drawing.addComponent(UITransform);
    this.graphics = drawing.addComponent(Graphics);
    for (let i = 0; i < 6; i++) {
      const n = new Node('MissionIllustration' + i);
      n.layer = Layers.Enum.UI_2D;
      this.root.addChild(n);
      n.addComponent(UITransform);
      this.cards.push(n.addComponent(Sprite));
      n.active = false;
    }
    resources.load('textures/mission-atlas/texture', Texture2D, (err, texture) => {
      if (err || this.disposed) return;
      const bounds = [0, 683, 1365, 2048];
      this.cards.forEach((sprite, i) => {
        const f = new SpriteFrame();
        f.texture = texture;
        f.rect = new Rect(
          bounds[i % 3],
          Math.floor(i / 3) * 384,
          bounds[(i % 3) + 1] - bounds[i % 3],
          384,
        );
        sprite.spriteFrame = f;
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
      });
      this.atlasReady = true;
    });
    // Use actual art bounds, including bright wing tips and engine glow.
    this.badgeAtlas('insignia', 0, [
      [5, 34, 207, 141],
      [239, 4, 145, 190],
      [429, 25, 188, 159],
      [18, 214, 181, 183],
      [221, 208, 185, 193],
      [417, 229, 205, 161],
      [13, 445, 179, 134],
      [211, 411, 202, 196],
      [422, 406, 192, 220],
    ]);
    this.badgeAtlas('equipment', 9, [
      [19, 22, 179, 190],
      [226, 22, 180, 192],
      [446, 27, 166, 178],
      [25, 221, 168, 179],
      [215, 230, 202, 155],
      [430, 218, 200, 180],
      [7, 421, 205, 174],
      [216, 421, 198, 168],
      [424, 427, 201, 171],
    ]);
    this.resize();
  }
  resize() {
    view.setOrientation(macro.ORIENTATION_LANDSCAPE);
    const f = view.getFrameSize(),
      short = Math.min(f.width, f.height),
      long = Math.max(f.width, f.height);
    // On 4:3 tablets grow the logical height instead of crushing the radar,
    // heading strip and damage panel into less than their combined width.
    this.width = Math.max(Math.min(710, long), (390 * long) / short);
    this.height = (this.width * short) / long;
    this.scale = short / this.height;
    view.setDesignResolutionSize(this.width, this.height, ResolutionPolicy.SHOW_ALL);
    const host = (
        globalThis as typeof globalThis & {
          NullRangeHost?: { safeArea(): Insets & { rotated: boolean } };
        }
      ).NullRangeHost,
      physical = host?.safeArea();
    // Web's host already rotates physical CSS insets; Creator reads those unrotated.
    const tap =
      physical && !physical.rotated
        ? (globalThis as any).SmallGamesTapViewport?.project(this.width, this.height, this.scale)
        : undefined;
    if (physical) {
      const insets = logicalInsets(physical, physical.rotated, this.scale);
      if (tap) insets.top = tap.top;
      this.safe = safeBounds(this.width, this.height, insets, ZERO_INSETS);
    } else {
      const n = sys.getSafeAreaRect(false);
      this.safe = safeBounds(this.width, this.height, ZERO_INSETS, {
        left: n.x,
        bottom: n.y,
        right: this.width - n.x - n.width,
        top: this.height - n.y - n.height,
      });
    }
    // A host menu only affects the portions of the HUD it intersects.
    this.capsule = physical ? 0 : menuBottom(this.height);
    this.headerRight = this.safe.right;
    this.headerSplit = undefined;
    this.tapFlight = tap;
    if (tap) {
      this.capsule = tap.menu.bottom + 6 / this.scale;
      const leftEnd = tap.rightAt(this.safe.right, this.safe.top, this.touch);
      this.headerSplit = splitHeader(
        leftEnd,
        this.safe.right,
        tap.menu.right + 6 / this.scale,
        this.touch,
      );
      if (!this.headerSplit) this.headerRight = leftEnd;
    } else if (this.capsule > this.safe.top) {
      const wx = (globalThis as any).wx;
      const menu = wx.getMenuButtonBoundingClientRect?.();
      const screen = wx.getWindowInfo?.() || wx.getSystemInfoSync?.();
      this.headerRight = Math.min(
        this.headerRight,
        Math.max(
          this.width * 0.6,
          Math.floor((menu?.left / screen?.windowWidth) * this.width - 6) || this.width - 128,
        ),
      );
    }
    this.root.getComponent(UITransform)!.setContentSize(this.width, this.height);
    this.root.setPosition(this.width / 2, this.height / 2);
    this.camera.node.setPosition(this.width / 2, this.height / 2, 1000);
    this.camera.orthoHeight = this.height / 2;
  }
  polygon(points: number[][], fill: string, stroke = '', width = 1) {
    const g = this.graphics;
    if (fill) {
      g.moveTo(points[0][0] - this.width / 2, this.height / 2 - points[0][1]);
      for (const [x, y] of points.slice(1)) g.lineTo(x - this.width / 2, this.height / 2 - y);
      g.close();
      if (fill) {
        g.fillColor = color(fill);
        g.fill();
      }
    }
    if (stroke)
      for (let i = 0; i < points.length; i++) {
        const a = points[i],
          b = points[(i + 1) % points.length];
        this.line(a[0], a[1], b[0], b[1], stroke, width);
      }
  }
  rect(x: number, y: number, w: number, h: number, fill: string, stroke = '') {
    this.polygon(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      fill,
      stroke,
    );
  }
  plate(x: number, y: number, w: number, h: number, fill = '#091e2be8', stroke = C.edge, cut = 8) {
    this.polygon(
      [
        [x + cut, y],
        [x + w, y],
        [x + w, y + h - cut],
        [x + w - cut, y + h],
        [x, y + h],
        [x, y + cut],
      ],
      fill,
      stroke,
    );
  }
  line(x: number, y: number, tx: number, ty: number, stroke = C.cyan, width = 1) {
    const length = Math.hypot(tx - x, ty - y) || 1,
      dx = ((-(ty - y) / length) * width) / 2,
      dy = (((tx - x) / length) * width) / 2;
    this.polygon(
      [
        [x + dx, y + dy],
        [tx + dx, ty + dy],
        [tx - dx, ty - dy],
        [x - dx, y - dy],
      ],
      stroke,
    );
  }
  circle(x: number, y: number, r: number, fill: string, stroke = C.cyan, width = 1) {
    const g = this.graphics;
    if (fill) g.circle(x - this.width / 2, this.height / 2 - y, r);
    if (fill) {
      g.fillColor = color(fill);
      g.fill();
    }
    if (stroke) this.arc(x, y, r, 1, stroke, width);
  }
  arc(x: number, y: number, r: number, fraction: number, stroke: string, width = 3) {
    const n = Math.ceil(Math.max(0, Math.min(1, fraction)) * 40);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / 40) * Math.PI * 2,
        b = -Math.PI / 2 + (Math.min(i + 1, fraction * 40) / 40) * Math.PI * 2;
      this.line(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        x + Math.cos(b) * r,
        y + Math.sin(b) * r,
        stroke,
        width,
      );
    }
  }
  text(
    id: string,
    value: string,
    x: number,
    y: number,
    size = 16,
    fill = C.white,
    w = 300,
    align = Label.HorizontalAlign.LEFT,
    bold = false,
    lines = 1,
  ) {
    this.seen.add(id);
    let l = this.labels.get(id);
    if (!l) {
      const n = new Node(id);
      n.layer = Layers.Enum.UI_2D;
      this.root.addChild(n);
      n.addComponent(UITransform);
      l = n.addComponent(Label);
      l.useSystemFont = true;
      l.fontFamily = 'Arial, Microsoft YaHei, sans-serif';
      l.overflow = Label.Overflow.CLAMP;
      this.labels.set(id, l);
    }
    l.node.active = true;
    l.enableWrapText = false;
    l.string = value;
    // Explicit line breaks only. Leave room for the final glyph and its bold stroke.
    const units = Math.max(
      1,
      ...value
        .split('\n')
        .map((row) =>
          Array.from(row).reduce(
            (sum, c) => sum + (c === ' ' ? 0.3 : /[\x00-\x7F]/.test(c) ? 0.62 : 1),
            0,
          ),
        ),
    );
    size = Math.min(size, Math.max(1, w - 2) / units);
    // A higher source resolution keeps labels sharp when scaled by the Canvas.
    const res = Math.min(
      2,
      Math.max(this.scale, id.startsWith('deck-') || id.startsWith('button:') ? 1.6 : 1),
    );
    size *= res;
    l.node.setScale(1 / res, 1 / res, 1);
    l.fontSize = size;
    l.lineHeight = size * 1.45;
    l.color = color(fill);
    l.isBold = bold;
    l.horizontalAlign = align;
    l.verticalAlign = Label.VerticalAlign.CENTER;
    l.node.getComponent(UITransform)!.setContentSize(w * res, size * 1.6 * lines);
    l.node.setPosition(x + w / 2 - this.width / 2, this.height / 2 - y);
  }
  icon(id: string, x: number, y: number, size = 20, ink = C.white) {
    const k = size / 24,
      line = (a: number, b: number, c: number, d: number) =>
        this.line(x + a * k, y + b * k, x + c * k, y + d * k, ink, 1.8 * k);
    const poly = (p: number[][], fill = ink) =>
      this.polygon(
        p.map(([a, b]) => [x + a * k, y + b * k]),
        fill,
        ink,
        1.2 * k,
      );
    if (id === 'pause') {
      this.rect(x - 8 * k, y - 10 * k, 5 * k, 20 * k, ink);
      this.rect(x + 3 * k, y - 10 * k, 5 * k, 20 * k, ink);
    } else if (id === 'fire') {
      for (const a of [-7, 0, 7])
        poly([
          [a - 1.7, 10],
          [a - 1.7, -5],
          [a, -10],
          [a + 1.7, -5],
          [a + 1.7, 10],
        ]);
    } else if (id === 'missile') {
      poly([
        [-9, 8],
        [-5, 1],
        [-4, -4],
        [6, -9],
        [10, -10],
        [9, -6],
        [4, 4],
        [-1, 5],
        [-8, 10],
      ]);
      line(-5, 5, -11, 11);
    } else if (id === 'boost') {
      for (const b of [-5, 4]) {
        line(-10, b + 5, 0, b - 4);
        line(0, b - 4, 10, b + 5);
      }
    } else if (id === 'scan') {
      poly(
        [
          [-10, -9],
          [-5, -9],
          [-5, 3],
          [-3, 6],
          [3, 6],
          [5, 3],
          [5, -9],
          [10, -9],
          [10, 4],
          [6, 10],
          [-6, 10],
          [-10, 4],
        ],
        '',
      );
      for (const d of [-1, 1]) line(5 * d, -4, 10 * d, -4);
      line(-1, -8, 1, -6);
      line(1, -6, -1, -3);
    } else if (id === 'jam') {
      for (const sign of [-1, 1]) {
        for (const r of [6, 11]) {
          line(r * sign, 0, (r - 3) * sign, -r * 0.77);
          line(r * sign, 0, (r - 3) * sign, r * 0.77);
        }
      }
      this.circle(x, y, 2 * k, ink, '');
    } else if (id === 'play') {
      poly([
        [-6, -9],
        [9, 0],
        [-6, 9],
      ]);
    } else if (id === 'video') {
      this.rect(x - 11 * k, y - 8 * k, 22 * k, 16 * k, '', ink);
      poly([
        [-3, -4],
        [4, 0],
        [-3, 4],
      ]);
    } else if (id === 'home') {
      line(-11, 0, 0, -10);
      line(0, -10, 11, 0);
      poly(
        [
          [-8, -2],
          [-8, 9],
          [-2, 9],
          [-2, 3],
          [2, 3],
          [2, 9],
          [8, 9],
          [8, -2],
          [0, -9],
        ],
        '',
      );
    } else if (id === 'lock') {
      this.circle(x, y - 3 * k, 5 * k, '', ink, 1.5 * k);
      this.rect(x - 8 * k, y - 2 * k, 16 * k, 11 * k, ink, '');
    } else if (id === 'history') {
      this.circle(x, y, 10 * k, '', ink, 1.7 * k);
      line(0, -6, 0, 0);
      line(0, 0, 5, 3);
    } else if (id === 'refresh') {
      for (let i = 0; i < 15; i++) {
        const t = i * 0.34 + 0.4;
        line(9 * Math.cos(t), 9 * Math.sin(t), 9 * Math.cos(t + 0.34), 9 * Math.sin(t + 0.34));
      }
      line(7, -10, 7, -3);
      line(7, -3, 0, -4);
    } else if (id === 'shield') {
      poly(
        [
          [-8, -9],
          [0, -12],
          [8, -9],
          [7, 4],
          [0, 11],
          [-7, 4],
        ],
        '',
      );
      line(0, -7, 0, 5);
    } else if (id === 'plane') {
      poly([
        [0, -12],
        [3, -4],
        [11, 4],
        [11, 7],
        [3, 4],
        [3, 9],
        [6, 12],
        [0, 10],
        [-6, 12],
        [-3, 9],
        [-3, 4],
        [-11, 7],
        [-11, 4],
        [-3, -4],
      ]);
    } else if (id === 'missions') {
      poly(
        [
          [-12, 10],
          [-4, -8],
          [4, 10],
        ],
        '',
      );
      poly(
        [
          [-1, 10],
          [6, -3],
          [13, 10],
        ],
        '',
      );
      line(-7, 0, -3, 1);
      line(-3, 1, -1, -2);
    } else if (id === 'online') {
      line(-10, -10, 10, 10);
      line(-10, 10, 10, -10);
      line(5, -10, 10, -10);
      line(10, -10, 10, -5);
      line(-10, -10, -5, -10);
      line(-10, -10, -10, -5);
    } else if (id === 'collect') {
      line(0, -10, 0, 3);
      line(-5, -2, 0, 3);
      line(5, -2, 0, 3);
      line(-9, 3, -9, 9);
      line(-9, 9, 9, 9);
      line(9, 9, 9, 3);
    } else if (id === 'message') {
      poly(
        [
          [-10, -8],
          [10, -8],
          [10, 5],
          [0, 5],
          [-6, 10],
          [-6, 5],
          [-10, 5],
        ],
        '',
      );
      line(-5, -1, 5, -1);
    } else if (id === 'check') {
      line(-8, 0, -2, 6);
      line(-2, 6, 9, -6);
    } else if (id === 'people') {
      this.circle(x - 3 * k, y - 4 * k, 4 * k, '', ink, 1.7 * k);
      line(-11, 8, -8, 3);
      line(-8, 3, 2, 3);
      line(2, 3, 5, 8);
      line(5, -8, 8, -5);
      line(8, -5, 5, -1);
      line(7, 2, 11, 7);
    } else if (id === 'settings') {
      this.circle(x, y, 7 * k, '', ink, 2);
      this.circle(x, y, 2 * k, '', ink, 2);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        line(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 11, Math.sin(a) * 11);
      }
    } else if (id === 'help') {
      this.circle(x, y, 10 * k, '', ink, 1.7);
      line(-3, -4, 0, -6);
      line(0, -6, 4, -3);
      line(4, -3, 0, 1);
      line(0, 1, 0, 3);
      this.circle(x, y + 7 * k, 1 * k, ink, '');
    } else if (id === 'back') {
      line(4, -9, -5, 0);
      line(-5, 0, 4, 9);
    } else if (id === 'chevron') {
      line(-3, -6, 3, 0);
      line(3, 0, -3, 6);
    } else if (id === 'sound') {
      poly([
        [-10, -3],
        [-5, -3],
        [1, -9],
        [1, 9],
        [-5, 3],
        [-10, 3],
      ]);
      line(5, -5, 8, 0);
      line(8, 0, 5, 5);
    } else if (id === 'reduced') {
      line(-10, 7, -3, -7);
      line(-3, -7, 3, 4);
      line(3, 4, 7, -3);
      line(7, -3, 12, 7);
    }
  }
  hot(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    disabled = false,
    round = false,
  ) {
    this.controls.push({ id, label, x, y, w, h, disabled, round });
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w = 180,
    h = 48,
    accent = false,
    icon = '',
    disabled = false,
  ) {
    this.hot(id, label, x, y, w, h, disabled);
    this.keycap(id, label, x, y, w, h, accent, icon, disabled);
  }
  keycap(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    primary = false,
    icon = '',
    disabled = false,
    fs = 17,
  ) {
    const pressed = !disabled && this.pressed.has(id);
    const main = primary && !disabled;
    const ink = disabled ? '#93aabd' : main ? '#102338' : '#deeffa';
    const cy = y + h / 2 + (pressed ? 1.5 : 0);
    const height = Math.min(h - 3, id === 'start' ? 52 : main ? 42 : 36);
    const width = Math.min(w, id === 'start' ? w : main ? 210 : 192);
    const left = x + (w - width) / 2,
      top = cy - height / 2;
    this.plate(
      left,
      top,
      width,
      height,
      disabled
        ? '#13283aad'
        : main
          ? pressed
            ? '#ffe49c'
            : C.amber
          : pressed
            ? '#265675'
            : '#0c2b43dc',
      disabled ? '#4d69826b' : main ? '#ffe2a8' : '#7bb8d778',
      5,
    );
    if (main) {
      this.line(left + 6, top + 1, left + width - 1, top + 1, '#fff6c7cc', 1.5);
      this.line(left + 1, top + height - 2, left + width - 6, top + height - 2, '#4a27072a', 2);
    }
    if (!label) return;
    const textSize = Math.min(fs, main ? 16 : 14);
    const showIcon = icon && width >= 90;
    const textW = Math.min(width - (showIcon ? 40 : 14), textSize * label.length + 5);
    const tx = x + (w - textW + (showIcon ? 29 : 0)) / 2;
    if (showIcon) {
      if (icon === 'coins') this.badge(17, tx - 16, cy, 24);
      else this.icon(icon, tx - 16, cy, 21, main ? ink : disabled ? ink : C.cyan);
    }
    this.text('button:' + id, label, tx, cy, textSize, ink, textW, center, main && !showIcon);
  }
  hit(x: number, y: number) {
    return this.controls.find(
      (c) =>
        !c.disabled &&
        (c.round
          ? Math.hypot((x - c.x - c.w / 2) / (c.w / 2), (y - c.y - c.h / 2) / (c.h / 2)) <= 1
          : x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h),
    );
  }
  shade(side: 'left' | 'right', strength = 0.8) {
    for (let i = 0; i < 96; i++) {
      const alpha = Math.round(strength * 255 * (1 - i / 96) ** 1.6)
        .toString(16)
        .padStart(2, '0');
      this.rect(
        side === 'left' ? (i * this.width) / 120 : this.width - ((i + 1) * this.width) / 120,
        0,
        this.width / 120,
        this.height,
        '#071a29' + alpha,
      );
    }
  }
  actionCircle(
    id: string,
    label: string,
    x: number,
    y: number,
    r: number,
    disabled: boolean,
    amount = 0,
    accent = false,
  ) {
    const ink = disabled && !accent ? C.muted : C.white;
    r = Math.max(r, this.touch / 2);
    this.hot(id, label, x - r, y - r, 2 * r, 2 * r, disabled, true);
    this.circle(
      x,
      y,
      r,
      this.pressed.has(id) ? '#456675dd' : '#061b285e',
      accent ? C.amber : disabled ? '#8aa7b566' : C.white,
      accent ? 2.4 : 1.2,
    );
    this.circle(
      x,
      y,
      r - 4,
      accent ? '#e8942524' : '',
      disabled && !accent ? '#8291aa33' : accent ? '#ffce805d' : '#bbebff44',
    );
    if (!disabled) {
      for (const dir of [-1, 1])
        this.line(x + dir * (r - 5), y, x + dir * (r + 1), y, accent ? C.amber : '#bfdde7', 1.4);
    }
    this.icon(id === 'scan' && this.ops.fight ? 'jam' : id, x, y - 7, r * 0.78, ink);
    this.text('button:' + id, label, x - r, y + r * 0.475, 12, ink, r * 2, center, true);
    if (amount > 0) this.arc(x, y, r + 3, amount, disabled && !accent ? C.muted : C.amber, 2.5);
  }
  hud(s: State, practice: boolean, reduced: boolean) {
    const a = this.safe,
      x = a.left,
      y = a.top,
      w = a.width;
    const mid = x + Math.max(320, w / 2);
    this.plate(x, y, 202, 76, '#051929df', '#93ccde85', 6);
    this.line(x + 6, y + 1, x + 72, y + 1, C.cyan, 2);
    const headingY = this.tapFlight?.below(mid - 112, y, 224, 52) ?? y;
    this.plate(mid - 112, headingY, 224, 44, '#061a2cdb', '#93ccde65', 6);
    const heading = ((((s.player.yaw * 180) / Math.PI) % 360) + 360) % 360;
    this.line(mid - 101, headingY + 45, mid + 101, headingY + 45, '#173a4dcd', 1.5);
    for (let m = -6; m <= 6; m++) {
      const dx = (m * 10 - (heading % 10)) * 1.62;
      const major = (Math.floor(heading / 10) + m) % 3 === 0;
      this.line(mid + dx, headingY + 45, mid + dx, headingY + 45 + (major ? 7 : 4), '#0d2c3c', 2.2);
      this.line(mid + dx, headingY + 45, mid + dx, headingY + 45 + (major ? 7 : 4), '#e9fdff', 1);
    }
    this.polygon(
      [
        [mid - 4, headingY + 46],
        [mid + 4, headingY + 46],
        [mid, headingY + 51],
      ],
      C.amber,
      '#61340d',
    );
    this.plate(mid - 83, a.bottom - 33, 166, 29, '#061627c7', '#91c7d95c', 4);
    for (const [id, name, value, max, dy] of [
      ['shield', '护盾', s.player.shield, s.craft.shield, 17],
      ['plane', '机体', s.player.hull, s.craft.hull, 39],
    ] as const) {
      this.icon(id, x + 12, y + dy, 14);
      this.text(id, name, x + 27, y + dy, 12, C.white, 30);
      this.plate(x + 61, y + dy - 4, 91, 7, '#274553', C.edge, 2);
      this.plate(
        x + 61,
        y + dy - 4,
        Math.min(91, Math.max(0, (91 * value) / max)),
        7,
        id === 'shield' ? C.cyan : '#8adce4',
        '',
        2,
      );
      this.text(
        id + '%',
        value > max ? '+' + Math.ceil(value - max) : Math.ceil((value / max) * 100) + '%',
        x + 154,
        y + dy,
        11,
        C.white,
        42,
        right,
      );
    }
    this.polygon(
      [
        [x + 7, y + 60],
        [x + 12, y + 55],
        [x + 17, y + 60],
        [x + 12, y + 65],
      ],
      '',
      C.amber,
    );
    const duel = this.ops.fight;
    const flight = flightData(s);
    this.text(
      'objective',
      duel
        ? duel.rivalName +
            '  ·  敌机 ' +
            Math.ceil(duel.rival.player.hull + duel.rival.player.shield)
        : objectiveText(s),
      x + 27,
      y + 60,
      12,
      C.white,
      174,
    );
    this.text(
      'speed',
      duel
        ? '命中伤害    ' + duel.scores.join('    /    ')
        : `${Math.round(s.player.speed * 3.6)} km/h  ·  俯仰 ${Math.round((s.player.pitch * 180) / Math.PI)}°`,
      mid - 105,
      headingY + 11,
      12,
      C.white,
      210,
      center,
    );
    const rx = a.right - this.touch - 52,
      ry = (this.tapFlight?.below(rx - 43, y, 86, 90) ?? Math.max(y, this.capsule)) + 45,
      rr = 43;
    this.circle(rx, ry, rr, '#071e2bba', '#73b6c2', 1.2);
    for (const r of [14, 28]) this.circle(rx, ry, r, '', '#5ed5ce45');
    this.line(rx - rr, ry, rx + rr, ry, '#5ed5ce45');
    this.line(rx, ry - rr, rx, ry + rr, '#5ed5ce45');
    this.line(rx, ry, rx - 26, ry - 34, '#5ed5ce55');
    this.line(rx, ry, rx + 26, ry - 34, '#5ed5ce55');
    for (const e of radarContacts(s)) {
      const ex = rx + e.x * (rr - 5),
        ey = ry + e.y * (rr - 5);
      this.polygon(
        [
          [ex, ey - 3],
          [ex + 3, ey + 2],
          [ex - 3, ey + 2],
        ],
        e.outside ? '' : C.red,
        C.red,
      );
    }
    if (!duel) {
      if (s.scanTime > 0) this.circle(rx, ry, (rr - 5) * 0.15, '#5fffe342', C.cyan);
      for (const p of salvageContacts(s)) {
        const dx = rx + p.x * (rr - 5),
          dy = ry + p.y * (rr - 5);
        this.rect(dx - 2, dy - 2, 4, 4, p.near ? '#8bffde' : C.cyan, '#062e41');
      }
    }
    this.icon('plane', rx, ry, 10, C.white);
    const edge = this.touch,
      py = this.tapFlight?.below(a.right - edge, y, edge, edge) ?? Math.max(y, this.capsule);
    this.hot('pause', '暂停', a.right - edge, py, edge, edge);
    this.plate(
      a.right - edge + 2,
      py + 2,
      edge - 4,
      edge - 4,
      this.pressed.has('pause') ? '#337da2' : '#091c2d68',
      C.edge,
      6,
    );
    this.icon('pause', a.right - edge / 2, py + edge / 2, 22);
    const target = targetInCone(s, 25, MISSILE_RANGE),
      cx = x + w / 2;
    const aim = (this.gunsight = projectedAim(this, s));
    this.targetMarker = null;
    for (const enemy of s.enemies) {
      const marker = this.project?.(enemy);
      if (!marker?.visible || enemy === target || !lineClear(s.player, enemy)) continue;
      const ex = marker.x * this.width,
        ey = marker.y * this.height;
      if (enemy.priority)
        this.polygon(
          [
            [ex, ey - 9],
            [ex + 9, ey],
            [ex, ey + 9],
            [ex - 9, ey],
          ],
          '',
          C.amber,
          2,
        );
      else this.rect(ex - 5, ey - 5, 10, 10, '', C.red);
    }
    const marker = target && this.project?.(target);
    if (target && marker?.visible) {
      const mx = marker.x * this.width,
        my = marker.y * this.height;
      const { labelX, labelY } = lockCaption(a, mx, my, aim);
      this.targetMarker = { id: target.id, x: mx, y: my, labelX, labelY };
      for (const sx of [-1, 1])
        for (const sy of [-1, 1]) {
          this.line(mx + sx * 14, my + sy * 8, mx + sx * 14, my + sy * 14, C.amber);
          this.line(mx + sx * 8, my + sy * 14, mx + sx * 14, my + sy * 14, C.amber);
        }
      this.rect(labelX, labelY - 10, 140, 20, '#071927eb');
      if (!reduced) this.arc(mx, my, 18, Math.min(1, (s.tick % 72) / 36), C.amber, 1);
      this.text(
        'lock',
        `${duel ? '对手' : target.priority ? '主目标' : '敌机'} ${distanceText(distance(target, s.player))} ${target.y - s.player.y > 80 ? '↑' : target.y - s.player.y < -80 ? '↓' : ''}`,
        labelX,
        labelY,
        12,
        C.amber,
        140,
        center,
      );
    }
    const jx = x + 58,
      jy = a.bottom - 59;
    this.hot('stick', '飞行摇杆', jx - 55, jy - 55, 110, 110, false, true);
    this.circle(jx, jy, 53, '#0a202b45', '#b8d5dfa0');
    this.circle(jx, jy, 37, '', '#a9c3ce26');
    for (const sign of [-1, 1]) {
      this.line(jx + sign * 46, jy, jx + sign * 50, jy, C.muted);
      this.line(jx, jy + sign * 46, jx, jy + sign * 50, C.muted);
    }
    this.circle(
      jx + this.stick.x * 32,
      jy - this.stick.y * 32,
      19,
      this.pressed.has('stick') ? '#5ed5ce88' : '#a9c3ce4d',
      C.white,
    );
    const fx = a.right - 41,
      fy = a.bottom - 41;
    this.actionCircle(
      'fire',
      s.overheated ? '冷却中' : '开火',
      fx,
      fy,
      36,
      s.overheated,
      s.heat,
      true,
    );
    this.actionCircle(
      'missile',
      s.missileCooldown > 0
        ? `${Math.ceil(s.missileCooldown)}s`
        : !target && s.missiles > 0
          ? '待锁定'
          : `导弹 ${s.missiles}`,
      fx - 83,
      fy + 4,
      28,
      s.missiles === 0 || s.missileCooldown > 0 || !target,
      s.missileCooldown / 3,
    );
    this.actionCircle(
      'boost',
      '加速',
      fx + 5,
      fy - 82,
      27,
      s.player.energy < 1,
      1 - s.player.energy / 100,
    );
    this.actionCircle(
      'scan',
      s.scanTime > 0
        ? (duel ? '干扰' : '磁吸') + Math.ceil(s.scanTime)
        : s.scanCooldown > 0
          ? `${Math.ceil(s.scanCooldown)}s`
          : duel
            ? '干扰'
            : '磁吸',
      fx - 72,
      fy - 68,
      26,
      s.scanCooldown > 0,
      s.scanTime > 0 ? s.scanTime / (duel ? 1.7 : 6) : s.scanCooldown / (duel ? 9 : 10),
      s.scanTime > 0 ||
        (duel
          ? s.noticeTime > 0 && s.notice.includes('导弹接近')
          : s.pickups.some((item) => distance(item, s.player) < 900)),
    );
    this.rect(fx - 42, fy - 131, 84, 20, '#102538c9');
    this.text(
      'energy',
      `能量 ${Math.ceil(s.player.energy)}`,
      fx - 42,
      fy - 121,
      11,
      C.cyan,
      84,
      center,
    );
    this.rect(cx - 58, a.bottom - 11, 116, 3, '#173a4bcc');
    this.rect(cx - 58, a.bottom - 11, 116 * s.heat, 3, s.overheated ? C.red : C.amber);
    this.text(
      'heat',
      `热量 ${Math.round(s.heat * 100)}%`,
      cx - 58,
      a.bottom - 23,
      11,
      s.overheated ? C.red : C.white,
      116,
      center,
    );
    this.navigationBox = null;
    const nav = navigationTarget(s);
    if (nav && !(nav.point === target && marker?.visible)) {
      const navColor = s.enemies.some((e) => e === nav.point && e.priority) ? C.amber : C.cyan;
      const delta =
        Math.atan2(nav.point.x - s.player.x, -(nav.point.z - s.player.z)) - s.player.yaw;
      const heading = Math.atan2(Math.sin(delta), Math.cos(delta));
      // Keep the pointer accurate but fit its caption inside the corridor between the sticks.
      const nx = cx + Math.max(-150, Math.min(150, heading * 110));
      const box = navigationCaption(a, this.height, nx, aim, this.targetMarker);
      this.navigationBox = box;
      if (box) {
        const { x: left, y: top, w: labelWidth, h: labelHeight } = box;
        if (box.pointer)
          this.polygon(
            [
              [nx, top - 13],
              [nx + 5, top - 8],
              [nx, top - 3],
              [nx - 5, top - 8],
            ],
            '',
            navColor,
            1.5,
          );
        this.rect(left, top, labelWidth, labelHeight, '#102538dc');
        this.text(
          'navigation',
          `${heading < -0.3 ? '‹ ' : heading > 0.3 ? '› ' : ''}${nav.label} ${distanceText(distance(nav.point, s.player))} ${nav.point.y - s.player.y > 80 ? '↑' : nav.point.y - s.player.y < -80 ? '↓' : ''}`,
          left,
          top + labelHeight / 2,
          11,
          navColor,
          labelWidth,
          center,
        );
      }
    }
    const threat = s.enemies
      .filter((e) => e.telegraph > 0)
      .sort((a, b) => a.cooldown - b.cooldown)[0];
    if (threat) {
      const heading = Math.atan2(threat.x - s.player.x, -(threat.z - s.player.z)) - s.player.yaw;
      const relative = Math.atan2(Math.sin(heading), Math.cos(heading));
      const bearing =
        Math.abs(relative) > Math.PI * 0.65
          ? '后方'
          : relative < -0.3
            ? '左侧'
            : relative > 0.3
              ? '右侧'
              : '前方';
      const marker = this.project?.(threat);
      if (marker?.visible)
        this.arc(marker.x * this.width, marker.y * this.height, 22, threat.telegraph, C.red, 2.7);
      const warningY = headingY + 67;
      const protectedElite =
        threat.kind === 'elite' && s.enemies.some((e) => e.kind !== 'elite' && e.hp > 0);
      const response = protectedElite
        ? '护盾链接，升降躲避'
        : threat.chargeHits
          ? '再中一炮打断'
          : s.transport
            ? '两炮打断'
            : '升降躲避或两炮打断';
      this.rect(mid - 108, warningY - 10, 216, 20, '#291622e9');
      this.text(
        'threat',
        `${bearing}${s.transport ? '瞄准友机' : '齐射'} ${threat.cooldown.toFixed(1)}s · ${response}`,
        mid - 108,
        warningY,
        12,
        C.red,
        216,
        center,
        true,
      );
    }
    this.text(
      'bearing',
      String(Math.round(heading) % 360).padStart(3, '0') + '°',
      mid - 103,
      headingY + 31,
      11,
      C.cyan,
      46,
      center,
      true,
    );
    this.text(
      'clearance',
      `离地 ${Math.round(flight.clearance)}m`,
      mid - 70,
      headingY + 31,
      11,
      C.white,
      140,
      center,
    );
    this.text(
      'timer',
      duel ? duel.remaining + 's' : `${Math.ceil(s.mission.timeLimit - s.tick * DT)}s`,
      mid + 50,
      headingY + 31,
      11,
      C.amber,
      51,
      right,
      true,
    );
    const damage = s.impacts.find(
      (e) => (e.kind === 'damage' || e.kind === 'shield') && s.tick - e.tick < 21,
    );
    if (damage) {
      const edge = damage.kind === 'shield' ? '#69dfff' : '#ff6036';
      for (const side of [0, 1])
        for (let i = 0; i < 5; i++)
          this.rect(
            side ? this.width - (i + 1) * 5 : i * 5,
            0,
            5,
            this.height,
            edge + ['aa', '65', '42', '27', '13'][i],
          );
    }
    const flightWarning = altitudeTape(this, s, flight, !!duel);
    gateLabels(this, s);
    drawSight(this, s, reduced);
    const message =
      flightWarning ||
      (s.mission.objective.kind === 'intercept' && nav && s.enemies.some((e) => e.priority)
        ? engagementHint(s, nav.point)
        : s.noticeTime > 0
          ? duel
            ? s.notice
                .replace('扫描可干扰来袭导弹', '干扰可解除导弹追踪')
                .replace('扫描干扰', '点按干扰')
            : campaignNotice(s)
          : '');
    if (message) {
      this.plate(
        cx - 156,
        a.bottom - 55,
        312,
        25,
        flight.danger ? '#4e1821ef' : '#102538dc',
        '',
        4,
      );
      this.text(
        'notice',
        message,
        cx - 153,
        a.bottom - 43,
        12,
        flight.danger ? '#ffb793' : C.white,
        306,
        center,
      );
    }
    if (practice) {
      this.plate(x + 111, y + 79, 52, 20, '#081a2cdc', '', 4);
      this.text('practice', '练习', x + 111, y + 89, 12, C.cyan, 52, center, true);
    }
  }
  draw(screen: Screen, s: State, p: Progress, practice: boolean) {
    this.gunsight = null;
    this.controls = [];
    this.used = 0;
    for (const b of this.badges) b.node.active = false;
    this.seen.clear();
    this.graphics.clear();
    const o = this.ops;
    C.amber =
      ({ polar: '#79dbff', copper: '#ffcb5b' } as Record<string, string>)[o.gear['主题色']] ||
      '#ffb34f';
    this.cover.node.active =
      (['home', 'settings', 'help', 'missions'].includes(screen) || !!o.current) &&
      !o.inspecting &&
      !!this.cover.spriteFrame;
    if (this.cover.node.active) {
      const ratio = 2.196;
      const width = Math.max(this.width, this.height * ratio);
      this.cover.node.getComponent(UITransform)!.setContentSize(width, width / ratio);
      this.cover.node.setPosition((this.width - width) * 0.24, 0);
    }
    for (const card of this.cards) card.node.active = false;
    if (o.current) {
      if (!o.inspecting) this.rect(0, 0, this.width, this.height, '#041526bc');
      new FlightDeck(o, this).draw();
    } else {
      if (screen === 'playing') this.hud(s, practice, p.reduced);
      else cockpit(this, screen, s, p, practice);
      if (o.battle) o.overlay(this);
    }
    if (o.busy && !o.current && screen !== 'playing') {
      this.circle(this.width / 2, this.height / 2, 20, '#07192fd6', C.edge);
      this.spinner(this.width / 2, this.height / 2, p.reduced);
    }
    for (const [id, l] of this.labels) if (!this.seen.has(id)) l.node.active = false;
  }
  dispose() {
    this.disposed = true;
    this.cover.spriteFrame?.destroy();
    for (const f of this.symbols) f?.destroy();
    for (const c of this.cards) c.spriteFrame?.destroy();
    this.root.destroy();
    this.camera.node.destroy();
  }
}
