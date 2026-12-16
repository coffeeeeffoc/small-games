import {
  Camera,
  Canvas,
  Color,
  Graphics,
  ImageAsset,
  Label,
  Layers,
  Node,
  Rect,
  ResolutionPolicy,
  Sprite,
  SpriteFrame,
  Texture2D,
  UITransform,
  resources,
  view,
} from 'cc';
import { FRIENDS, EMOTES } from './Companions';
export const W = 360;
export const C = {
  deep: '#332254',
  ink: '#582546',
  gold: '#f4d493',
  jade: '#8ed6ca',
  white: '#fff8ed',
  muted: '#bdd4e1',
  border: '#f0b8eecc',
  red: '#ff8477',
};
export const color = (hex: string) => new Color().fromHEX(hex);
export type Control = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  disabled: boolean;
  visual?: 'icon' | 'actor';
};
const SKY = 1 << 19;
const IMAGES = ['sky-atlas', 'sky-alternate', 'title', 'kit', 'icons', 'portraits'];
const KIT: Record<string, number[]> = {
  logo: [21, 3, 629, 411],
  cloud: [656, 60, 591, 342],
  pad: [7, 424, 690, 465],
  honey: [699, 426, 553, 225],
  lilac: [699, 655, 553, 224],
  ribbon: [12, 927, 664, 266],
  round: [677, 908, 292, 296],
  tile: [969, 913, 280, 288],
};
const ICONS = [
  'coin',
  'star',
  'gift',
  'mail',
  'shield',
  'feather',
  'time',
  'magnet',
  'bag',
  'tasks',
  'wheel',
  'bell',
  'settings',
  'cup',
  'lock',
  'shop',
];
export const PLUM = '#5c244c',
  GRAPE = '#572b72',
  COCOA = '#824567';
type Plane = 'sky' | 'paper' | 'button' | 'icon' | 'notice';
export class TowerUI {
  H = 740;
  scale = 1;
  hitSize = 52;
  root: Node;
  sky: Node;
  camera: Camera;
  skyCamera: Camera;
  graphics: Graphics;
  nodes = new Map<string, Node>();
  seen = new Set<string>();
  controls: Control[] = [];
  pressed = '';
  layouts = new WeakMap<Node, string>();
  ready = false;
  error = '';
  disposed = false;
  textures: Texture2D[] = [];
  loadId = 0;
  frames: SpriteFrame[] = [];
  skies: Sprite[] = [];
  cover: Sprite;
  art = new Map<string, SpriteFrame>();
  planes: Record<Plane, Node>;
  stars: Graphics;
  safeTop = 12;
  safeBottom = 10;
  peach = false;
  constructor(parent: Node) {
    const makeCanvas = (name: string, layer: number, priority: number) => {
      const root = this.node(name, parent, layer);
      const canvas = root.addComponent(Canvas);
      const cn = new Node(name + 'Camera');
      parent.addChild(cn);
      const cam = cn.addComponent(Camera);
      cam.projection = Camera.ProjectionType.ORTHO;
      cam.priority = priority;
      cam.near = 0.1;
      cam.far = 2000;
      cam.visibility = layer;
      cam.clearFlags = priority === 0 ? Camera.ClearFlag.SOLID_COLOR : Camera.ClearFlag.DEPTH_ONLY;
      cam.clearColor = color(C.deep);
      canvas.cameraComponent = cam;
      return { root, cam };
    };
    const bg = makeCanvas('SkyCanvas', SKY, 0),
      ui = makeCanvas('TowerCanvas', Layers.Enum.UI_2D, 3);
    this.root = ui.root;
    this.camera = ui.cam;
    this.sky = bg.root;
    this.skyCamera = bg.cam;
    for (let i = 0; i < 4; i++)
      this.skies.push(this.node('Sky' + i, this.sky, SKY).addComponent(Sprite));
    this.cover = this.node('Title', this.sky, SKY).addComponent(Sprite);
    const sky = this.node('CloudPlatform', this.sky, SKY);
    this.stars = this.node('Stardust', sky, SKY).addComponent(Graphics);
    const paper = this.node('Patchwork', this.root);
    this.graphics = this.node('Ornament', this.root).addComponent(Graphics);
    this.planes = {
      sky,
      paper,
      button: this.node('Buttons', this.root),
      icon: this.node('Illustrations', this.root),
      notice: this.node('Notice', this.root),
    };
    this.resize();
    this.load();
  }
  node(name: string, parent: Node, layer = Layers.Enum.UI_2D) {
    const n = new Node(name);
    n.layer = layer;
    parent.addChild(n);
    n.addComponent(UITransform);
    return n;
  }
  resize() {
    const frame = view.getFrameSize();
    this.H = Math.max(640, Math.min(960, (W * frame.height) / frame.width));
    this.scale = Math.min(frame.width / W, frame.height / this.H);
    this.hitSize = Math.max(52, 44 / this.scale);
    const host = (globalThis as any).__towerHost;
    const insets = host?.insets?.() || {};
    const letterbox = (frame.height - this.H * this.scale) / 2;
    this.safeTop = Math.max(10, Math.min(85, ((insets.top || 0) - letterbox) / this.scale + 4));
    this.safeBottom = Math.min(
      44,
      Math.max(10, ((insets.bottom || 0) - letterbox) / this.scale + 4),
    );
    view.setDesignResolutionSize(W, this.H, ResolutionPolicy.SHOW_ALL);
    for (const [root, cam] of [
      [this.root, this.camera],
      [this.sky, this.skyCamera],
    ] as [Node, Camera][]) {
      root.getComponent(UITransform)!.setContentSize(W, this.H);
      root.setPosition(W / 2, this.H / 2);
      cam.node.setPosition(W / 2, this.H / 2, 1000);
      cam.orthoHeight = this.H / 2;
    }
  }
  load() {
    const id = ++this.loadId;
    this.ready = false;
    this.error = '';
    this.frames.forEach((f) => f.destroy());
    this.textures.forEach((t) => t.destroy());
    this.frames = [];
    this.textures = [];
    for (const frame of this.art.values()) frame.destroy();
    this.art.clear();
    IMAGES.forEach((name, atlas) =>
      resources.load(name, ImageAsset, (error, asset) => {
        if (this.disposed || id !== this.loadId) return;
        if (error) {
          this.error = '天空加载失败 · 点击重试';
          return;
        }
        const texture = new Texture2D();
        texture.image = asset;
        this.textures[atlas] = texture;
        if (atlas >= 3) {
          const add = (key: string, [x, y, w, h]: number[]) => {
            const f = new SpriteFrame();
            f.texture = texture;
            f.rect = new Rect(x, y, w, h);
            this.art.set(key, f);
          };
          if (atlas === 3) {
            for (const key of Object.keys(KIT)) add(key, KIT[key]);
          } else {
            const cols = atlas === 4 ? 4 : EMOTES.length,
              rows = atlas === 4 ? 4 : FRIENDS.length;
            for (let i = 0; i < rows * cols; i++) {
              const w = asset.width / cols,
                h = asset.height / rows;
              add(atlas === 4 ? ICONS[i] : 'face' + i, [
                (i % cols) * w + 1,
                Math.floor(i / cols) * h + 1,
                w - 2,
                h - 2,
              ]);
            }
          }
        } else if (atlas === 2) {
          const f = new SpriteFrame();
          f.texture = texture;
          this.frames[8] = f;
          this.cover.spriteFrame = f;
          this.cover.sizeMode = Sprite.SizeMode.CUSTOM;
        } else
          for (let i = 0; i < 4; i++) {
            const f = new SpriteFrame();
            f.texture = texture;
            f.rect = new Rect((i * asset.width) / 4 + 1, 0, asset.width / 4 - 2, asset.height);
            this.frames[atlas * 4 + i] = f;
          }
        this.ready =
          this.frames.filter(Boolean).length === 9 &&
          this.art.size === Object.keys(KIT).length + ICONS.length + FRIENDS.length * EMOTES.length;
      }),
    );
  }
  background(environment: any, time: number, reduced: boolean, distance: number) {
    if (!this.ready) return;
    const e = environment;
    const motion = reduced ? 0.2 : 1;
    const local = 0.5 - 0.5 * Math.cos(time * 0.075 + distance * 0.2 * motion);
    const weights = [
      (1 - e.blend) * (1 - local),
      (1 - e.blend) * local,
      e.blend * (1 - local),
      e.blend * local,
    ];
    const views = [e.from, e.from + 4, e.to, e.to + 4];
    let total = 0;
    this.skies.forEach((s, i) => {
      s.spriteFrame = this.frames[views[i]];
      s.sizeMode = Sprite.SizeMode.CUSTOM;
      total += weights[i];
      s.color = new Color(255, 255, 255, total ? Math.round((weights[i] / total) * 255) : 0);
      const phase = time * 0.055 + distance * 0.11 * motion;
      s.node.getComponent(UITransform)!.setContentSize(W + 56, this.H + 110);
      s.node.setPosition(
        Math.sin(phase + (i % 2)) * 16 * motion,
        Math.sin(phase * 0.8 + (i % 2)) * 38 * motion,
      );
    });
  }
  begin() {
    this.controls = [];
    this.seen.clear();
    this.graphics.clear();
    this.stars.clear();

    this.cover.node.getComponent(UITransform)!.setContentSize(W, this.H);
    this.cover.color = color(this.peach ? '#ffc8b5' : '#ffffff');
  }
  end() {
    for (const [id, n] of this.nodes) if (!this.seen.has(id)) n.active = false;
    if (this.seen.has('notice')) this.planes.notice.setSiblingIndex(this.root.children.length - 1);
  }
  picture(
    id: string,
    key: string,
    x: number,
    y: number,
    w: number,
    h = w,
    plane: Plane = 'icon',
    tint = '#ffffff',
    degrees = 0,
  ) {
    const frame = this.art.get(key);
    if (!frame) return;
    const node = this.cached('art:' + plane + ':' + id, this.planes[plane]);
    const sprite = node.getComponent(Sprite) || node.addComponent(Sprite);
    const signature = [x, y, w, h, tint, degrees, this.H].join('/');
    if (sprite.spriteFrame === frame && this.layouts.get(node) === signature) return sprite;
    this.layouts.set(node, signature);
    if (sprite.spriteFrame !== frame) sprite.spriteFrame = frame;
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    sprite.color = color(tint);
    node.setPosition(x - W / 2, this.H / 2 - y);
    node.setRotationFromEuler(0, 0, degrees);
    node.getComponent(UITransform)!.setContentSize(w, h);
    return sprite;
  }
  avatar(id: string, row: number, col: number, x: number, y: number, size: number, tilt = 0) {
    this.picture(
      'avatar:' + id,
      'face' + (row * EMOTES.length + col),
      x,
      y,
      size,
      size,
      'icon',
      '#ffffff',
      tilt,
    );
  }
  pad(x: number, y: number, w: number, h: number, id = 'card') {
    this.picture(
      id,
      'pad',
      x + w / 2,
      y + h / 2,
      w,
      h,
      'paper',
      this.peach ? '#ffeddf' : '#fffdfb',
    );
  }
  banner(label: string, y: number, w = 244) {
    this.picture(
      'banner',
      'ribbon',
      180,
      y + 6,
      w,
      w * 0.35,
      'button',
      this.peach ? '#ffb4b8' : '#ffffff',
    );
    this.text('banner-shadow', label, 180, y + 2, 23, w * 0.65, '#642e73');
    this.text('banner-title', label, 180, y - 1, 23, w * 0.65);
  }
  cloud(y: number, w: number, x = 180) {
    this.picture('cloud', 'cloud', x, y, w, w * 0.49, 'sky');
  }
  footprint(x: number, y: number, size: number, altitude: number) {
    const n = this.cached('soft-ground', this.planes.sky);
    const g = n.getComponent(Graphics) || n.addComponent(Graphics);
    g.clear();
    const shadow = Math.max(0.56, 1 - altitude * 1.33);
    for (let i = 0; i < 5; i++) {
      const radius = size * (0.2 + 0.041 * i) * shadow;
      g.fillColor = new Color(101, 36, 88, (22 - 3 * i) * shadow);
      g.ellipse(x - W / 2, this.H / 2 - y, radius, radius * 0.209);
      g.fill();
    }
  }
  decorations(act: string, age: number, x: number, y: number, size: number) {
    if (['wink', 'clap', 'hop', 'cheer', 'gift', 'comfort', 'bell'].includes(act)) {
      const f = Math.min(1, Math.max(0, (age - (act === 'comfort' ? 0.4 : 0)) / 1.16));
      if (f >= 1) return;
      const pulse = Math.sin(f * Math.PI);
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1;
        const tx = x + size * side * (0.46 + 0.21 * f + (i > 1 ? 0.16 : 0));
        const ty = y - size * (0.88 + f * 0.58 - (i > 1 ? 0.46 : 0));
        const d = pulse * size * (i > 1 ? 0.098 : 0.171);
        if (d > 2)
          this.picture(
            'response' + i,
            'star',
            tx,
            ty,
            d,
            d,
            'sky',
            '#ffffff',
            side * (23 - f * 94),
          );
      }
    }
    if (act === 'doze' || act === 'rest') {
      for (let i = 0; i < 2; i++) {
        const f = (age * 0.59 + i * 0.5) % 1;
        this.text(
          'drowsy' + i,
          i ? 'z' : 'Z',
          x + size * (0.52 + 0.19 * f),
          y - size * (1.07 + 0.45 * f),
          Math.max(12, size * 0.148),
          46,
          '#fff7c2',
        );
      }
    }
  }
  sparkle(t: number, reduced: boolean) {
    const g = this.stars;
    for (let i = 0; i < 15; i++) {
      const x = ((i * 131.3) % 346) + 8 - W / 2,
        y = this.H / 2 - ((i * 99.41 + 40 + (reduced ? 0 : t * 6)) % this.H);
      const s =
        (reduced ? 0.6 : 0.56 + 0.41 * Math.sin(t * 2 + i * 1.78)) * (i % 3 === 0 ? 6 : 3.2);
      g.fillColor = color(i % 2 ? '#fff2ccdc' : '#fffdfaba');
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4,
          r = k % 2 ? 0.28 * s : s;
        if (k === 0) g.moveTo(x + r, y);
        else g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a) * 1.28);
      }
      g.close();
      g.fill();
    }
  }
  cached(id: string, parent = this.root) {
    this.seen.add(id);
    let n = this.nodes.get(id);
    if (!n) {
      n = this.node(id, parent, parent.layer);
      this.nodes.set(id, n);
    }
    n.active = true;
    return n;
  }
  panel(x: number, y: number, w: number, h: number, fill = C.deep, stroke = '', r = 14) {
    const g = this.graphics;
    g.fillColor = color(fill);
    g.roundRect(x - W / 2, this.H / 2 - y - h, w, h, r);
    g.fill();
    if (stroke) {
      g.strokeColor = color(stroke);
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  line(x: number, y: number, tx: number, ty: number, fill = C.gold, width = 2) {
    const g = this.graphics;
    g.strokeColor = color(fill);
    g.lineWidth = width;
    g.moveTo(x - W / 2, this.H / 2 - y);
    g.lineTo(tx - W / 2, this.H / 2 - ty);
    g.stroke();
  }
  circle(x: number, y: number, r: number, fill: string, stroke = '', width = 2) {
    const g = this.graphics;
    g.fillColor = color(fill);
    g.circle(x - W / 2, this.H / 2 - y, r);
    g.fill();
    if (stroke) {
      g.strokeColor = color(stroke);
      g.lineWidth = width;
      g.stroke();
    }
  }
  text(
    id: string,
    value: string,
    x: number,
    y: number,
    size = 20,
    width = 320,
    fill = C.white,
    height = size * 1.5,
  ) {
    const n = this.cached(id, id === 'notice' ? this.planes.notice : this.root);
    const l = n.getComponent(Label) || n.addComponent(Label);
    const signature = [x, y, size, width, fill, height, this.H].join('/');
    if (this.layouts.get(n) === signature) {
      if (l.string !== value) l.string = value;
      return l;
    }
    this.layouts.set(n, signature);
    n.setPosition(x - W / 2, this.H / 2 - y);
    // Render type at double density even on low-DPI game canvases.
    n.setScale(0.5, 0.5, 1);
    n.getComponent(UITransform)!.setContentSize(width * 2, height * 2);
    if (l.string !== value) l.string = value;
    l.fontFamily = 'Microsoft YaHei';
    l.fontSize = size * 2;
    l.lineHeight = size * 2.9;
    l.isBold = size >= 15;
    l.color = color(fill);
    l.overflow = Label.Overflow.SHRINK;
    l.horizontalAlign = Label.HorizontalAlign.CENTER;
    l.verticalAlign = Label.VerticalAlign.CENTER;
    return l;
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h = this.hitSize,
    primary = false,
    disabled = false,
  ) {
    h = Math.max(h, this.hitSize);
    const pressed = this.pressed === id;
    const cx = x + w / 2,
      cy = y + h / 2 + (pressed ? 2 : 0);
    this.picture(
      id,
      primary ? 'honey' : 'lilac',
      cx,
      cy,
      w,
      h - (pressed ? 4 : 0),
      'button',
      disabled ? '#b3adbf' : pressed ? '#efded7' : this.peach && !primary ? '#ffbfa3' : '#ffffff',
    );
    const size = id === 'start' ? 25 : primary && w >= 180 ? 21 : w < 110 ? 15 : 17;
    this.text(
      'b:' + id,
      label,
      cx,
      cy,
      size,
      w * 0.84,
      disabled ? '#562f63' : primary ? PLUM : GRAPE,
      h - 6,
    );
    this.hit(id, label, x, y, w, h, disabled);
  }
  hit(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    disabled = false,
    visual?: Control['visual'],
  ) {
    this.controls.push({ id, label, x, y, w, h, disabled, visual });
  }
  at(x: number, y: number) {
    return [...this.controls]
      .reverse()
      .find((c) => !c.disabled && x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
  }
  progress(x: number, y: number, w: number, h: number, fraction: number) {
    this.panel(x, y, w, h, '#895687', '#fff8ed', h / 2);
    const n = Math.min(w, Math.max(0, w * fraction));
    if (n > 1) {
      this.panel(x + 1, y + 1, n - 1, h - 2, '#ffb62e', '', Math.min((n - 1) / 2, (h - 2) / 2));
      if (n > 10) this.line(x + 5, y + 3, x + n - 4, y + 3, '#fff49a', 1.5);
    }
  }
  wheel(x: number, y: number, r: number, angle: number) {
    const g = this.graphics;
    this.circle(x, y, r + 7, '#e39338', '#ffefba', 2);
    this.circle(x, y, r + 4, '#ffcf62', '#ffaf47', 1);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + Math.PI / 6 - (i * Math.PI) / 3 - angle;
      const cx = x - W / 2,
        cy = this.H / 2 - y;
      g.fillColor = color(['#ffb7cf', '#dcbbff', '#acf0db', '#ffce9f', '#deb5ff', '#b8deff'][i]);
      g.moveTo(cx, cy);
      for (let k = 0; k <= 24; k++)
        g.lineTo(
          cx + r * Math.cos(a - (k * Math.PI) / 72),
          cy + r * Math.sin(a - (k * Math.PI) / 72),
        );
      g.close();
      g.fill();
      this.line(x, y, x + r * Math.cos(a), y - r * Math.sin(a), '#fff2dd', 2);
    }
    for (let i = 0; i < 18; i++) {
      const a = (Math.PI * i) / 9;
      this.circle(x + Math.sin(a) * (r + 4), y + Math.cos(a) * (r + 4), 2.5, '#fffde9');
    }
    this.picture('spinner', 'coin', x, y, r * 0.36);
    this.picture('needle', 'star', x, y - r, 32);
  }
  pause(x: number, y: number) {
    const s = this.hitSize;
    this.picture(
      'pause',
      'round',
      x + s / 2,
      y + s / 2,
      s,
      s,
      'paper',
      this.pressed === 'pause' ? '#ffceab' : '#fff4f5',
    );
    this.panel(x + s * 0.34, y + s * 0.31, 6, s * 0.37, PLUM, '', 3);
    this.panel(x + s * 0.56, y + s * 0.31, 6, s * 0.37, PLUM, '', 3);
    this.hit('pause', '暂停', x, y, s, s);
  }
  brake(y: number, charge: number, left: number, duration = 0.8) {
    const x = W / 2,
      r = 47;
    this.picture(
      'brake',
      'round',
      x,
      y,
      110,
      110,
      'button',
      left ? '#c0fcfc' : charge ? '#ffffff' : '#bdadc8',
    );
    this.text('brake-title', left > 0 ? '定格' : '刹车', x, y - 8, 23, 78, PLUM);
    this.text(
      'brake-sub',
      left > 0
        ? left.toFixed(1) + '秒'
        : charge
          ? '轻点 ' + Number(duration.toFixed(2)) + '秒'
          : '连穿3层补充',
      x,
      y + 14,
      12,
      83,
      GRAPE,
    );
    this.hit('brake', '刹车', x - r - 7, y - r - 7, 2 * (r + 7), 2 * (r + 7), !charge || left > 0);
  }
  radar(landing: any, x: number, y: number) {
    if (!landing) return;
    const g = this.graphics,
      r = 27;
    this.circle(x, y, r + 6, '#472359df', '#ffcfbc', 1.5);
    const layer = landing.layer;
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const local =
        (((a - landing.effectiveRotation) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const inside = (arc: any) =>
        arc &&
        (local - arc.start + Math.PI * 2) % (Math.PI * 2) <
          (arc.end - arc.start + Math.PI * 2) % (Math.PI * 2);
      if (inside(layer.gap)) continue;
      g.strokeColor = color(layer.danger.some(inside) ? C.red : C.jade);
      g.lineWidth = 7;
      g.moveTo(x - W / 2 + Math.cos(a) * r, this.H / 2 - y - Math.sin(a) * r);
      g.lineTo(x - W / 2 + Math.cos(a + 0.08) * r, this.H / 2 - y - Math.sin(a + 0.08) * r);
      g.stroke();
    }
    this.circle(x, y + r, 4, C.white, C.gold, 1);
    const labels: any = { gap: '可穿越', danger: '危险', normal: '可反弹', finish: '终点' };
    this.panel(x - 35, y + 35, 70, 23, '#472359ee', '', 11);
    this.text(
      'radar-label',
      labels[landing.type],
      x,
      y + 46,
      13,
      90,
      landing.type === 'danger' ? C.red : C.white,
    );
  }
  dispose() {
    this.disposed = true;
    this.root.destroy();
    this.sky.destroy();
    this.camera.node.destroy();
    this.skyCamera.node.destroy();
    this.frames.forEach((f) => f.destroy());
    this.textures.forEach((t) => t.destroy());
    for (const frame of this.art.values()) frame.destroy();
    for (const id of IMAGES) resources.release(id, ImageAsset);
  }
}
