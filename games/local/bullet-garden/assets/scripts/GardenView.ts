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
  sys,
  view,
} from 'cc';
import {
  type GardenTask,
  getRunLevel,
  skillTarget,
  SKILLS,
  HERO_FRAMES,
  gardenCamera,
  createHeroMotion,
  advanceHeroMotion,
} from './generated/core.js';
export type Box = { x: number; y: number; w: number; h: number };
export type Control = { id: string; label: string; rect: Box; disabled: boolean };
export const GOLD = '#ffda81',
  CREAM = '#fff7da',
  GREEN = '#073f48';
const color = (hex: string, alpha = 255) => {
  const c = new Color().fromHEX(hex);
  c.a = alpha;
  return c;
};
const ACTORS = [
  'hero',
  'sprout',
  'runner',
  'brute',
  'charger',
  'brood',
  'shield',
  'burrower',
  'glider',
  'spitter',
  'warden',
  'bastionlord',
  'overgrowth',
  'shrub',
  'frost',
  'poison',
];
const sheets: Record<string, [number, string[]]> = {
  actors: [4, ACTORS],
  abilities: [
    4,
    [
      'blast',
      'gale',
      'cart',
      'horse',
      'laser',
      'attack-power',
      'attack-speed',
      'multishot',
      'burst',
      'ricochet',
      'ice-shot',
      'fire-shot',
      'explosive-shot',
      'split-shot',
      'split-explosion',
      'wild-heart',
    ],
  ],
  badges: [
    4,
    [
      'camp',
      'map',
      'contest',
      'quests',
      'wheel',
      'shop',
      'bag',
      'book',
      'gear',
      'coin',
      'heart',
      'bolt',
      'prize',
      'potion',
      'armour',
      'lock',
    ],
  ],
  poses: [2, ['happy', 'victory', 'sad', 'reading']],
  plants: [
    3,
    ['thorn', 'ice', 'mushroom', 'sunflower', 'stormreed', 'bloomturret', 'pet', 'pillar', 'rock'],
  ],
};
const ART = [
  'home',
  'home-battle',
  'ground',
  'moon',
  'rose',
  'icon',
  'levels',
  'hero-motion',
  ...Object.keys(sheets),
];
const aliases: Record<string, string> = {
  minion: 'sprout',
  sentinel: 'shield',
  'sprout-helper': 'pet',
  wall: 'pillar',
  slope: 'rock',
  mud: 'rock',
  shrub: 'thorn',
  trench: 'thorn',
  frost: 'ice',
  poison: 'mushroom',
};

/** Every visible game element is a Creator Sprite, Graphics primitive or Label. */
export class GardenView {
  root: Node;
  camera: Camera;
  backdrop: Sprite;
  ground: Sprite;
  scenery: Sprite;
  shade: Graphics;
  field: Graphics;
  actors: Node;
  effects: Graphics;
  ui: Graphics;
  labels: Node;
  decals: Node;
  glints: Graphics;
  decalPool: Sprite[] = [];
  di = 0;
  pressed = new Set<string>();
  scene = 'ground';
  trail = { color: '#ffbc23', spark: '#ffffb9' };
  reduced = false;
  frames = new Map<string, SpriteFrame>();
  owned: (Texture2D | SpriteFrame)[] = [];
  spritePool: Sprite[] = [];
  labelPool: Label[] = [];
  si = 0;
  li = 0;
  controls: Control[] = [];
  w = 390;
  h = 844;
  top = 12;
  bottom = 10;
  landscape = false;
  battle: Box = { x: 0, y: 76, w: 390, h: 540 };
  cameraX = 720;
  cameraY = 450;
  zoom = 0.8;
  loaded = new Set<string>();
  loading = new Set<string>();
  failed = false;
  disposed = false;
  images: ImageAsset[] = [];
  left = 10;
  right = 10;
  headerRight = 380;
  menuRight = Infinity;
  artCount = ART.length;
  heroRun: any = null;
  heroMotion: any = null;
  heroPose: any = null;
  bulletOrigins = new Map<number, { x: number; y: number; time: number }>();
  constructor(
    parent: Node,
    private changed: () => void,
  ) {
    this.root = new Node('GardenCanvas');
    parent.addChild(this.root);
    this.root.layer = Layers.Enum.UI_2D;
    this.root.addComponent(UITransform);
    const canvas = this.root.addComponent(Canvas);
    const camera = new Node('GardenCamera');
    parent.addChild(camera);
    this.camera = camera.addComponent(Camera);
    this.camera.projection = Camera.ProjectionType.ORTHO;
    this.camera.near = 0.1;
    this.camera.far = 2000;
    this.camera.clearFlags = Camera.ClearFlag.SOLID_COLOR;
    this.camera.clearColor = color(GREEN);
    this.camera.visibility = Layers.Enum.UI_2D;
    canvas.cameraComponent = this.camera;
    this.scenery = this.node('GardenScenery').addComponent(Sprite);
    this.shade = this.node('GardenDepth').addComponent(Graphics);
    this.backdrop = this.node('HomeArt').addComponent(Sprite);
    this.ground = this.node('GroundArt').addComponent(Sprite);
    this.field = this.node('TerrainAndWarnings').addComponent(Graphics);
    this.actors = this.node('Actors');
    this.effects = this.node('BulletsAndEffects').addComponent(Graphics);
    this.ui = this.node('Interface').addComponent(Graphics);
    this.decals = this.node('Illustrations');
    this.glints = this.node('PreviewAndTrails').addComponent(Graphics);
    this.labels = this.node('Labels');
    this.resize();
    this.loadArt();
  }
  node(name: string, parent = this.root) {
    const n = new Node(name);
    n.layer = Layers.Enum.UI_2D;
    parent.addChild(n);
    n.addComponent(UITransform);
    return n;
  }
  get ready() {
    return this.loaded.size === this.artCount;
  }
  loadArt() {
    this.failed = false;
    for (const name of ART) {
      if (this.loaded.has(name) || this.loading.has(name)) continue;
      this.loading.add(name);
      resources.load(`art/${name}`, ImageAsset, (error, asset) => {
        if (this.disposed) return;
        this.loading.delete(name);
        if (error) {
          this.failed = true;
          this.changed();
          return;
        }
        asset.addRef();
        this.images.push(asset);
        const texture = new Texture2D();
        texture.image = asset;
        this.owned.push(texture);
        const frame = new SpriteFrame();
        frame.texture = texture;
        this.frames.set(name, frame);
        this.owned.push(frame);
        if (sheets[name]) {
          const [columns, keys] = sheets[name],
            tw = asset.width / columns,
            th = asset.height / columns;
          keys.forEach((key, i) => {
            const tile = new SpriteFrame();
            tile.texture = texture;
            // Leave a transparent gutter on the first sprout beside the ranger's muzzle.
            const inset = key === 'sprout' ? Math.floor(tw * 0.145) : 1;
            tile.rect = new Rect(
              (i % columns) * tw + inset,
              Math.floor(i / columns) * th + 1,
              tw - inset - 1,
              th - 2,
            );
            this.frames.set(key, tile);
            this.owned.push(tile);
          });
        }
        if (name === 'hero-motion')
          HERO_FRAMES.forEach((rect: number[], i: number) => {
            const tile = new SpriteFrame();
            tile.texture = texture;
            tile.rect = new Rect(rect[0] - 2, rect[1] - 2, rect[2] + 4, rect[3] + 4);
            this.frames.set(`hero-${i}`, tile);
            this.owned.push(tile);
          });
        this.loaded.add(name);
        this.resize();
        this.changed();
      });
    }
  }
  resize() {
    const frame = view.getFrameSize();
    this.w = Math.max(280, frame.width);
    this.h = Math.max(320, frame.height);
    this.landscape = this.w > this.h;
    view.setDesignResolutionSize(this.w, this.h, ResolutionPolicy.SHOW_ALL);
    this.root.getComponent(UITransform)!.setContentSize(this.w, this.h);
    this.root.setPosition(this.w / 2, this.h / 2);
    this.camera.node.setPosition(this.w / 2, this.h / 2, 1000);
    this.camera.orthoHeight = this.h / 2;
    const safe = sys.getSafeAreaRect(false);
    const tap = sys.isBrowser && (globalThis as any).SmallGamesTapViewport?.project(this.w, this.h);
    this.top = Math.max(12, tap ? tap.top : this.h - safe.y - safe.height);
    this.bottom = Math.max(10, safe.y);
    this.left = Math.max(10, safe.x);
    this.right = Math.max(10, this.w - safe.x - safe.width);
    if (!sys.isBrowser) {
      const sdk = (globalThis as any).tap || (globalThis as any).wx;
      try {
        const capsule = sdk?.getMenuButtonBoundingClientRect?.();
        if (capsule?.bottom) this.top = Math.max(this.top, capsule.bottom + 8);
      } catch {}
    }
    this.menuRight = tap ? tap.menu.right + 6 : Infinity;
    this.headerRight = tap ? tap.rightAt(this.w - this.right, this.top, 55) : this.w - this.right;
    this.battle = {
      x: 0,
      y: this.top + 65,
      w: this.w,
      h: this.h - this.top - 65 - this.bottom - (this.landscape ? 0 : 108),
    };
  }
  pos(n: Node, x: number, y: number) {
    n.setPosition(x - this.w / 2, this.h / 2 - y);
  }
  box(
    g: Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    hex: string,
    radius = 14,
    alpha = 255,
    stroke = 0,
  ) {
    if (w <= 0 || h <= 0) return;
    g.roundRect(x - this.w / 2, this.h / 2 - y - h, w, h, Math.min(radius, h / 2, w / 2));
    if (stroke) {
      g.strokeColor = color(hex, alpha);
      g.lineWidth = stroke;
      g.stroke();
    } else {
      g.fillColor = color(hex, alpha);
      g.fill();
    }
  }
  circle(g: Graphics, x: number, y: number, r: number, hex: string, alpha = 255, stroke = 0) {
    g.circle(x - this.w / 2, this.h / 2 - y, r);
    if (stroke) {
      g.strokeColor = color(hex, alpha);
      g.lineWidth = stroke;
      g.stroke();
    } else {
      g.fillColor = color(hex, alpha);
      g.fill();
    }
  }
  chargeRing(x: number, y: number, value: number) {
    const start = Math.PI / 2;
    this.circle(this.ui, x, y, 25.5, '#062b44', 210, 3);
    if (value >= 1) this.circle(this.ui, x, y, 25.5, GOLD, 255, 3);
    else if (value > 0) {
      this.ui.arc(x - this.w / 2, this.h / 2 - y, 25.5, start, start - value * 2 * Math.PI, false);
      this.ui.strokeColor = color('#6bffdf');
      this.ui.lineWidth = 3;
      this.ui.stroke();
    }
  }
  // Draw beneath buttons and labels. Only the picture is inset at screen edges,
  // never the moving input origin or the player's velocity.
  directionDial(
    origin: { x: number; y: number },
    move: { x: number; y: number },
    travel: number,
    bottomInset: number,
  ) {
    const g = this.effects,
      b = this.battle;
    const pad = 48;
    let x = Math.max(this.left + pad, Math.min(this.w - this.right - pad, origin.x));
    const dash = this.landscape && this.controls.find((c) => c.id === 'dash')?.rect;
    if (dash)
      x =
        dash.x < this.w / 2
          ? Math.max(x, dash.x + dash.w + pad + 10)
          : Math.min(x, dash.x - pad - 10);
    const y = Math.max(b.y + pad, Math.min(b.y + b.h - pad - bottomInset, origin.y));
    this.circle(g, x, y, 37, '#013f48', 92);
    this.circle(g, x, y, 36, '#033f48', 205, 4);
    this.circle(g, x, y, 36, '#fff0bb', 230, 1.5);
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * i) / 4,
        dx = Math.cos(angle),
        dy = Math.sin(angle);
      this.circle(g, x + dx * 30, y + dy * 30, i % 2 ? 1.5 : 2.5, CREAM, 210);
    }
    const length = Math.hypot(move.x, move.y);
    const tx = x + move.x * travel,
      ty = y + move.y * travel;
    if (length) {
      const dx = move.x / length,
        dy = move.y / length;
      this.line(g, x, y, tx, ty, CREAM, 4, 180);
      // The chevron extends beyond the fingertip even when the stick is at full travel.
      for (const width of [8, 4]) {
        for (const side of [-1, 1]) {
          this.line(
            g,
            x + dx * 33 - side * dy * 10,
            y + dy * 33 + side * dx * 10,
            x + dx * 44,
            y + dy * 44,
            width === 8 ? GREEN : GOLD,
            width,
          );
        }
      }
    }
    this.circle(g, tx, ty + 1, 13, GREEN, 230);
    this.circle(g, tx, ty, 11, CREAM, 248);
    this.circle(g, tx, ty, 9, length ? '#ffa52c' : '#19b6a3', 246);
    this.circle(g, tx - 2, ty - 3, 4, CREAM, 146);
  }
  skillFocus(x: number, y: number, ready: boolean, clock: number) {
    this.circle(this.glints, x, y, 29, ready ? CREAM : '#8df4e6', 240, 2);
    if (!ready) return;
    const dx = this.landscape ? (x < this.w / 2 ? 1 : -1) : 0;
    const dy = this.landscape ? 0 : -1;
    const length = this.reduced ? 43 : 43 + Math.sin(clock * 6) * 3;
    for (const side of [-1, 1]) {
      this.line(
        this.glints,
        x + dx * (length - 7) - side * dy * 8,
        y + dy * (length - 7) + side * dx * 8,
        x + dx * length,
        y + dy * length,
        GOLD,
        4,
      );
    }
  }
  line(
    g: Graphics,
    x: number,
    y: number,
    xx: number,
    yy: number,
    hex: string,
    width = 2,
    alpha = 255,
  ) {
    g.moveTo(x - this.w / 2, this.h / 2 - y);
    g.lineTo(xx - this.w / 2, this.h / 2 - yy);
    g.strokeColor = color(hex, alpha);
    g.lineWidth = width;
    g.stroke();
  }
  text(
    str: string,
    x: number,
    y: number,
    size = 20,
    hex = CREAM,
    width = this.w - 32,
    height = size * 2.8,
  ) {
    let label = this.labelPool[this.li++];
    if (!label) {
      label = this.node('Text', this.labels).addComponent(Label);
      this.labelPool.push(label);
      label.fontFamily = 'Microsoft YaHei, sans-serif';
      label.horizontalAlign = Label.HorizontalAlign.CENTER;
      label.verticalAlign = Label.VerticalAlign.CENTER;
      label.overflow = Label.Overflow.SHRINK;
      label.enableWrapText = true;
    }
    label.node.active = true;
    this.pos(label.node, x, y);
    label.node.getComponent(UITransform)!.setContentSize(width, height);
    if (label.string !== str) label.string = str;
    label.fontSize = size;
    label.lineHeight = size * 1.4;
    label.color = color(hex);
    label.fontFamily = 'Microsoft YaHei, sans-serif';
    label.isBold = false;
    label.enableWrapText = true;
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    return label;
  }
  heading(str: string, x: number, y: number, size: number, width = this.w - 32, hex = CREAM) {
    const label = this.text(str, x, y, size, hex, width, size * 1.7);
    label.enableWrapText = false;
    label.isBold = true;
    return label;
  }
  polygon(points: number[][], hex: string, alpha = 255) {
    const g = this.ui;
    points.forEach(([x, y], i) => {
      if (i === 0) g.moveTo(x - this.w / 2, this.h / 2 - y);
      else g.lineTo(x - this.w / 2, this.h / 2 - y);
    });
    g.close();
    g.fillColor = color(hex, alpha);
    g.fill();
  }
  decal(key: string, x: number, y: number, w: number, h = w, alpha = 255) {
    let sprite = this.decalPool[this.di++];
    if (!sprite) {
      sprite = this.node('Picture', this.decals).addComponent(Sprite);
      this.decalPool.push(sprite);
    }
    this.image(sprite, key, x, y, w, h);
    sprite.color = new Color(255, 255, 255, alpha);
    sprite.node.angle = 0;
    return sprite;
  }
  image(sprite: Sprite, key: string, x: number, y: number, w: number, h = w) {
    sprite.spriteFrame = this.frames.get(key) || this.frames.get(aliases[key]) || null;
    sprite.node.active = !!sprite.spriteFrame;
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    sprite.node.getComponent(UITransform)!.setContentSize(w, h);
    this.pos(sprite.node, x, y);
  }
  actor(key: string, x: number, y: number, size: number, alpha = 255) {
    let sprite = this.spritePool[this.si++];
    if (!sprite) {
      sprite = this.node('Actor', this.actors).addComponent(Sprite);
      this.spritePool.push(sprite);
    }
    this.image(sprite, key, x, y, size);
    sprite.node.angle = 0;
    sprite.node.setScale(1, 1, 1);
    sprite.color = new Color(255, 255, 255, alpha);
    return sprite;
  }
  begin(battle = false, screen = 'home') {
    if (battle && !this.landscape) {
      // Rehearsals also have a row for previous, replay and next.
      this.battle.h = this.h - this.battle.y - this.bottom - (screen === 'lesson' ? 138 : 108);
    }
    this.di = 0;
    this.controls = [];
    this.si = 0;
    this.li = 0;
    this.field.clear();
    this.shade.clear();
    this.effects.clear();
    this.ui.clear();
    this.glints.clear();
    this.backdrop.node.active = !battle;
    this.ground.node.active = battle;
    const split = screen === 'home' && this.landscape;
    this.scenery.node.active = battle || split || this.w > this.h * 0.78;
    if (this.scenery.node.active) {
      const key = battle ? 'levels' : 'home';
      const image = this.frames.get(key);
      const ratio = image ? image.width / image.height : 0.53;
      const width = Math.max(this.w, this.h * ratio),
        height = width / ratio;
      this.image(this.scenery, key, this.w / 2, this.h * 0.5, width, height);
      const tint =
        this.scene === 'moon' ? '#0c1645' : this.scene === 'rose' ? '#52253e' : '#033a42';
      this.box(this.shade, 0, 0, this.w, this.h, battle ? tint : GREEN, 0, battle ? 166 : 110);
    }
    if (!battle) {
      const key = screen === 'levels' ? 'levels' : screen === 'home' ? 'home-battle' : 'home';
      const splitWidth = Math.min(this.w * 0.46, this.h * 0.64);
      if (screen === 'home') {
        const width = split ? splitWidth : Math.min(this.w, this.h * 0.78);
        this.image(this.backdrop, key, split ? width / 2 : this.w / 2, this.h / 2, width, this.h);
      } else if (this.landscape) {
        const f = this.frames.get(key);
        const h = this.w * (f ? f.height / f.width : 2.1);
        const center = this.h / 2 + h * (screen === 'levels' ? 0.13 : 0.24);
        this.image(this.backdrop, key, this.w / 2, center, this.w, h);
      } else this.image(this.backdrop, key, this.w / 2, this.h / 2, this.w, this.h);
    }
    if (!battle && screen !== 'home' && screen !== 'levels') {
      this.box(this.field, 0, 0, this.w, this.h, '#002934', 0, 103);
      this.box(this.field, 0, this.h * 0.68, this.w, this.h * 0.32, '#032f36', 0, 52);
    }
  }
  end() {
    for (let i = this.di; i < this.decalPool.length; i++) this.decalPool[i].node.active = false;
    for (let i = this.si; i < this.spritePool.length; i++) this.spritePool[i].node.active = false;
    for (let i = this.li; i < this.labelPool.length; i++) this.labelPool[i].node.active = false;
    if (this.ground.node.active) {
      const foot = (sprite: Sprite) =>
        sprite.node.position.y - sprite.node.getComponent(UITransform)!.height / 2;
      this.spritePool
        .slice(0, this.si)
        .sort((a, b) => foot(b) - foot(a))
        .forEach((sprite, i) => sprite.node.setSiblingIndex(i));
    }
  }
  target(id: string, label: string, x: number, y: number, w: number, h: number, disabled = false) {
    this.controls.push({ id, label, rect: { x: x - w / 2, y: y - h / 2, w, h }, disabled });
    return this.pressed.has(id) && !disabled ? 3 : 0;
  }
  rewardDot(x: number, y: number) {
    this.circle(this.ui, x, y, 7, GOLD);
    this.circle(this.ui, x, y, 5.5, '#ed453a');
  }
  panel(x: number, y: number, w: number, h: number, paper = false, r = 20) {
    this.box(this.ui, x, y + 4, w, h, '#062d37', r, 176);
    this.box(this.ui, x, y, w, h, paper ? '#fff4ce' : '#054b53', r, paper ? 255 : 242);
    this.box(
      this.ui,
      x + 2,
      y + 2,
      w - 4,
      h - 4,
      paper ? '#fff8df' : '#08636a',
      r - 2,
      paper ? 255 : 110,
    );
    this.box(this.ui, x, y, w, h, paper ? '#e6ab4e' : GOLD, r, 245, 2);
  }
  pill(
    x: number,
    y: number,
    w: number,
    h: number,
    primary = false,
    disabled = false,
    d = 0,
    r = 23,
  ) {
    const base = disabled ? '#466166' : primary ? '#dc7929' : '#02464f';
    this.box(this.ui, x - w / 2, y - h / 2 + 5 - d, w, h, '#031f27', r, 156);
    this.box(this.ui, x - w / 2, y - h / 2 + 3 - d, w, h, base, r);
    this.box(
      this.ui,
      x - w / 2 - 1,
      y - h / 2 - 1,
      w + 2,
      h + 1,
      disabled ? '#97b4b1' : primary ? '#fff4b9' : GOLD,
      r + 1,
    );
    this.box(
      this.ui,
      x - w / 2 + 1,
      y - h / 2 + 1,
      w - 2,
      h - 4,
      disabled ? '#557074' : primary ? '#ffac3b' : '#087880',
      r,
    );
    this.box(
      this.ui,
      x - w / 2 + 2,
      y - h / 2 + 1,
      w - 4,
      (h - 2) * 0.7,
      primary ? '#ffe888' : '#35c4b2',
      r,
      disabled ? 0 : 108,
    );
    this.box(
      this.ui,
      x - w / 2 + 4,
      y - h / 2 + 2,
      w - 8,
      h - 8,
      primary ? '#fff8ca' : '#b1ffe9',
      r - 3,
      disabled ? 0 : 80,
      1.3,
    );
    this.box(
      this.ui,
      x - w / 2,
      y - h / 2,
      w,
      h - 1,
      disabled ? '#9cbdba' : primary ? '#fff4b9' : GOLD,
      r,
      255,
      primary ? 2.5 : 1.6,
    );
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h = 52,
    primary = false,
    disabled = false,
    icon = '',
    size = 18,
  ) {
    y += this.target(id, label, x, y, w, h, disabled);
    const d = this.pressed.has(id) && !disabled ? 3 : 0;
    this.pill(x, y, w, h, primary, disabled, d);
    const pic = icon ? Math.min(h - 9, w * 0.28, 42) : 0;
    if (pic) this.decal(icon, x - w / 2 + pic / 2 + 9, y - 1, pic, pic, disabled ? 155 : 255);
    this.heading(
      label,
      x + pic * 0.52,
      y - 1,
      size,
      w - 18 - pic,
      disabled ? '#d2e2dc' : primary ? '#603108' : CREAM,
    );
  }
  badge(
    id: string,
    label: string,
    icon: string,
    x: number,
    y: number,
    r = 25,
    disabled = false,
    primary = false,
  ) {
    const d = this.target(id, label, x, y, 2 * r, 2 * r, disabled);
    y += d;
    this.pill(x, y, r * 2, r * 2, primary, disabled, d, r);
    if (icon === 'back') {
      this.line(this.ui, x + 4, y - 10, x - 5, y - 1, CREAM, 4);
      this.line(this.ui, x - 5, y - 1, x + 4, y + 8, CREAM, 4);
    } else if (icon === 'pause') {
      for (const dx of [-7, 2]) this.box(this.ui, x + dx, y - 11, 6, 20, CREAM, 1);
    } else this.decal(icon, x, y - 1, r * 1.57, r * 1.57, disabled ? 135 : 255);
  }
  taskCard(task: GardenTask, x: number, y: number, w: number, h: number) {
    const { id, name, value, goal, available, claimed, icon, prize } = task;
    const progress = value + ' / ' + goal;
    const status = claimed ? '已领取' : available ? '领取' : '未达成 ' + progress;
    const label = name + '，' + prize + ' 金币，' + status;
    const d = this.target('claim:' + id, label, x + w / 2, y + h / 2, w, h, !available);
    const mid = y + h / 2,
      pic = Math.min(56, h - 14, w * 0.16);
    const left = x + 19 + pic,
      width = w - pic - 128;
    const offset = Math.min(16, h * 0.19),
      size = Math.min(18, h * 0.3);
    this.panel(x, y, w, h, true, 16);
    this.decal(icon, x + 11 + pic / 2, mid, pic, pic, claimed ? 168 : 255);
    const title = this.heading(name, left + width / 2, mid - offset, size, width, GREEN);
    title.horizontalAlign = Label.HorizontalAlign.LEFT;
    const coinSpace = icon === 'coin' ? 0 : 24;
    if (coinSpace) this.decal('coin', left + 10, mid + offset, Math.min(22, h * 0.36));
    const reward = this.heading(
      prize + ' 金币',
      left + coinSpace + (width - coinSpace) / 2,
      mid + offset,
      Math.min(15, size),
      width - coinSpace,
      '#8a4b0e',
    );
    reward.horizontalAlign = Label.HorizontalAlign.LEFT;
    const cx = x + w - 56;
    if (available) {
      this.pill(cx, mid + d, 84, Math.min(44, h - 10), true, false, d);
      this.heading('领取', cx, mid + d, 18, 76, '#603108');
    } else if (claimed) {
      this.circle(this.ui, cx - 29, mid, 10, '#187568');
      this.line(this.ui, cx - 34, mid, cx - 30, mid + 4, CREAM, 2.5);
      this.line(this.ui, cx - 30, mid + 4, cx - 24, mid - 4, CREAM, 2.5);
      this.heading('已领取', cx + 11, mid, 16, 56, '#226454');
    } else {
      const gap = Math.min(16, h * 0.28);
      this.heading('未达成', cx, mid - gap, 13, 82, '#476264');
      this.heading(progress, cx, mid + 2, 15, 82, GREEN);
      this.box(this.ui, cx - 40, mid + gap, 80, 6, '#c4d6c6', 3);
      this.box(this.ui, cx - 40, mid + gap, (80 * value) / goal, 6, '#0c9382', 3);
    }
  }
  card(
    id: string,
    title: string,
    description: string,
    icon: string,
    x: number,
    y: number,
    w: number,
    h: number,
    disabled = false,
  ) {
    if (id) y += this.target(id, title + ' ' + description, x + w / 2, y + h / 2, w, h, disabled);
    this.panel(x, y, w, h, true, 16);
    const pic = Math.min(72, w * 0.2, h - 8);
    if (icon === 'icon' || icon === 'ground' || icon === 'moon' || icon === 'rose')
      this.box(this.ui, x + 8, y + (h - pic) / 2 - 2, pic + 4, pic + 4, GOLD, 4);
    this.decal(icon, x + 10 + pic / 2, y + h / 2, pic, pic, disabled ? 155 : 255);
    const left = x + 19 + pic,
      tw = w - 36 - pic;
    const heading = this.heading(
      title,
      left + tw / 2,
      y + h * 0.29,
      Math.min(20, h * 0.3),
      tw,
      disabled ? '#4c6862' : GREEN,
    );
    heading.horizontalAlign = Label.HorizontalAlign.LEFT;
    const body = this.text(
      description,
      left + tw / 2,
      y + h * 0.695,
      Math.min(15, h * 0.23),
      '#315457',
      tw,
      h * 0.51,
    );
    body.horizontalAlign = Label.HorizontalAlign.LEFT;
  }
  hit(x: number, y: number, includeDisabled = false) {
    return [...this.controls]
      .reverse()
      .find(
        (b) =>
          (includeDisabled || !b.disabled) &&
          x >= b.rect.x &&
          x <= b.rect.x + b.rect.w &&
          y >= b.rect.y &&
          y <= b.rect.y + b.rect.h,
      );
  }
  levelNode(
    id: string,
    order: number,
    x: number,
    y: number,
    selected: boolean,
    locked: boolean,
    cleared: boolean,
  ) {
    const r = this.h < 590 ? 23 : 28;
    const d = this.target(
      'level:' + id,
      order + ' ' + (locked ? '未解锁' : cleared ? '已通关' : '可挑战'),
      x,
      y,
      2 * r,
      2 * r,
      locked,
    );
    y += d;
    this.circle(this.ui, x, y + 4, r + 4, '#003844', 175);
    if (selected) this.circle(this.ui, x, y, r + 6, '#fff1a3', 235, 2);
    this.pill(x, y, 2 * r, 2 * r, selected, locked, d, r);
    if (locked) this.decal('lock', x, y - 1, r * 1.27);
    else this.heading(String(order), x, y - 1, 24, r * 1.45, selected ? '#653006' : CREAM);
    if (cleared) this.decal('prize', x + r * 0.78, y + r * 0.7, 26);
  }
  world(x: number, y: number) {
    return {
      x: this.battle.w / 2 + (x - this.cameraX) * this.zoom,
      y: this.battle.y + this.battle.h / 2 + (y - this.cameraY) * this.zoom,
    };
  }
  unworld(x: number, y: number) {
    return {
      x: this.cameraX + (x - this.battle.w / 2) / this.zoom,
      y: this.cameraY + (y - this.battle.y - this.battle.h / 2) / this.zoom,
    };
  }
  drawSpell(e: any) {
    const p = this.world(e.x, e.y),
      end = this.world(e.targetX, e.targetY);
    const t = Math.min(1, e.age / e.life),
      rad = e.radius * this.zoom;
    const def = SKILLS[e.kind];
    if (e.kind === 'laser') {
      const width = Math.max(5, e.width * this.zoom * (this.reduced ? 0.44 : 0.22 + 0.7 * (1 - t)));
      this.line(this.effects, p.x, p.y, end.x, end.y, '#f29931', width);
      this.line(this.effects, p.x, p.y, end.x, end.y, '#ffe878', width * 0.7);
      this.line(this.effects, p.x, p.y, end.x, end.y, '#fffeee', width * 0.3);
      this.circle(this.effects, end.x, end.y, width * 0.8, '#fff185', 156);
      return;
    }
    if (e.kind === 'cart' || e.kind === 'horse') {
      const start = this.world(e.startX, e.startY);
      this.line(
        this.field,
        start.x,
        start.y,
        p.x,
        p.y,
        e.kind === 'cart' ? '#e9944b' : '#17b6a1',
        Math.max(3, e.width * this.zoom * 0.56),
      );
      this.line(this.field, start.x, start.y, p.x, p.y, '#ffefa4', 3);
      this.line(this.field, p.x, p.y, end.x, end.y, CREAM, 2);
      const rider = this.actor(e.kind, p.x, p.y - 6, Math.max(32, e.width * this.zoom * 1.25));
      rider.node.setScale(e.dx < 0 ? -1 : 1, 1, 1);
      return;
    }
    const gale = e.kind === 'gale',
      active = gale || e.triggered;
    this.circle(this.field, p.x, p.y, rad, def.color, active ? 80 : 36);
    this.circle(this.effects, p.x, p.y, rad, def.color, 230, 3);
    const size = gale ? rad * 0.92 : e.triggered ? rad * (1.8 - t) : rad * 0.5;
    const flower = this.actor(e.kind, p.x, p.y, size, active ? 182 : 226);
    if (!this.reduced) {
      flower.node.angle = gale ? 360 * t : 0;
      const radius =
        rad *
        (gale
          ? 0.85
          : e.triggered
            ? Math.min(1, 0.65 + (e.age - e.delay))
            : Math.max(0, 1 - e.age / e.delay));
      for (let i = 0; i < 9; i++) {
        const a = (i / 9 + (gale ? t : -t)) * Math.PI * 2;
        this.circle(
          this.effects,
          p.x + Math.cos(a) * radius,
          p.y + Math.sin(a) * radius,
          gale ? 3 : 4,
          gale ? '#dbfcfc' : '#ffeb98',
          200,
        );
      }
    }
  }
  drawBattle(state: any, aim: { x: number; y: number; index: number } | null) {
    const level = getRunLevel(state),
      bounds = level.bounds;
    const camera = gardenCamera(bounds, this.battle);
    this.cameraX = camera.x;
    this.cameraY = camera.y;
    this.zoom = camera.zoom;
    const center = this.world((bounds.left + bounds.right) / 2, (bounds.top + bounds.bottom) / 2);
    this.image(
      this.ground,
      this.scene,
      center.x,
      center.y,
      (bounds.right - bounds.left + 72) * this.zoom,
      (bounds.bottom - bounds.top + 80) * this.zoom,
    );
    // Visible arena limits belong to the same logical world as movement and projectiles.
    const { left, right, top, bottom } = bounds;
    for (const [x1, y1, x2, y2] of [
      [left, top, right, top],
      [left, bottom, right, bottom],
      [left, top, left, bottom],
      [right, top, right, bottom],
    ]) {
      const a = this.world(x1, y1),
        b = this.world(x2, y2);
      this.line(this.field, a.x, a.y, b.x, b.y, '#426b42', 4);
    }
    // Weather particles stay under combatants and never affect simulation randomness.
    const weather = state.weather;
    if (!this.reduced && (weather.kind === 'rain' || weather.kind === 'hail' || weather.wind)) {
      const rain = weather.kind === 'rain',
        hail = weather.kind === 'hail';
      const w = this.battle.w - 20,
        h = this.battle.h - 20;
      for (let i = 0; i < (rain ? 23 : 11); i++) {
        const t = state.time * (1 + (i % 3) * 0.13);
        const x = 10 + ((i * 127 + t * (rain ? 46 : hail ? 8 : 90)) % w);
        const y = this.battle.y + 10 + ((i * 239 + t * (rain ? 230 : hail ? 126 : 17)) % h);
        if (hail) this.circle(this.field, x, y, 2.2, '#a3eafd', 180);
        else
          this.line(
            this.field,
            x,
            y,
            x + (rain ? 2 : 8),
            y + (rain ? 9 : 2),
            rain ? '#9dcddc' : '#faffcc',
            1.4,
          );
      }
    }
    for (const t of [...state.terrain, ...state.plants]) {
      const p = this.world(t.x, t.y);
      const r = (t.radius || 24) * this.zoom;
      this.circle(
        this.field,
        p.x,
        p.y,
        r,
        t.kind === 'ice' || t.kind === 'frost' ? '#8fd9e5' : '#7daf61',
        60,
      );
      if (t.kind === 'mud' || t.kind === 'slope') {
        const tint = t.kind === 'mud' ? '#986834' : '#358e74';
        this.circle(this.field, p.x, p.y, r, tint, 100);
        this.circle(this.field, p.x, p.y, r, tint, 188, 1.5);
        for (const d of [-5, 5])
          this.line(this.field, p.x - 8, p.y + d, p.x + 8, p.y + d - 3, tint, 2.5);
      } else this.actor(t.kind, p.x, p.y, Math.max(32, Math.min(76, r * 1.45)));
    }
    for (const t of state.telegraphs) {
      const p = this.world(t.x, t.y),
        danger = t.dangerous || ['charge', 'ranged', 'emerge'].includes(t.kind),
        hex = danger ? '#df3252' : GOLD,
        r = (t.radius || 8) * this.zoom;
      this.circle(
        this.field,
        p.x,
        p.y,
        r,
        hex,
        this.reduced ? 70 : Math.round(80 + 40 * Math.sin(state.time * 14)),
      );
      this.circle(this.field, p.x, p.y, r, hex, 235, 2);
      if (t.kind === 'lightning' && Number.isFinite(t.targetX)) {
        const q = this.world(t.targetX, t.targetY);
        this.line(this.effects, p.x, p.y, q.x, q.y, '#704fd5', 5);
        this.line(this.effects, p.x, p.y, q.x, q.y, '#fbf4ff', 2);
      }
      if (Number.isFinite(t.angle)) {
        const length = (t.length || 190) * this.zoom;
        const ax = p.x + Math.cos(t.angle) * length,
          ay = p.y + Math.sin(t.angle) * length;
        for (const d of [-0.65, 0.65])
          this.line(
            this.field,
            ax,
            ay,
            ax - Math.cos(t.angle + d) * 13,
            ay - Math.sin(t.angle + d) * 13,
            hex,
            4,
          );
        this.line(
          this.field,
          p.x,
          p.y,
          p.x + Math.cos(t.angle) * length,
          p.y + Math.sin(t.angle) * length,
          hex,
          5,
        );
      }
      if (
        danger &&
        (p.x < 12 ||
          p.x > this.w - 12 ||
          p.y < this.battle.y + 12 ||
          p.y > this.battle.y + this.battle.h - 12)
      )
        this.circle(
          this.effects,
          Math.max(12, Math.min(this.w - 12, p.x)),
          Math.max(this.battle.y + 12, Math.min(this.battle.y + this.battle.h - 12, p.y)),
          8,
          hex,
        );
    }
    for (const e of state.enemies) {
      if (e.hp <= 0) continue;
      const p = this.world(e.x, e.y);
      const visible =
        p.x > -30 &&
        p.x < this.w + 30 &&
        p.y > this.battle.y - 30 &&
        p.y < this.battle.y + this.battle.h + 30;
      if (!visible) {
        const dx = p.x - this.w / 2,
          dy = p.y - (this.battle.y + this.battle.h / 2),
          ratio = Math.min(
            (this.w / 2 - 14) / Math.max(1, Math.abs(dx)),
            (this.battle.h / 2 - 14) / Math.max(1, Math.abs(dy)),
          );
        const xx = this.w / 2 + dx * ratio,
          yy = this.battle.y + this.battle.h / 2 + dy * ratio;
        this.circle(this.effects, xx, yy, 5, '#b24153');
        continue;
      }
      const size = Math.max(34, e.radius * this.zoom * 2.4);
      this.circle(this.field, p.x, p.y + size * 0.3, size * 0.24, '#213021', 75);
      const foe = this.actor(
        e.kind,
        p.x,
        p.y - size * 0.12,
        size,
        e.layer === 'underground' ? 105 : 255,
      );
      if (e.hit > 0 && !this.reduced) {
        const a = e.hit / 0.13;
        foe.node.setScale(1 + 0.12 * a, 1 - 0.13 * a, 1);
        this.circle(this.effects, p.x, p.y, size * 0.38, '#fff4b7', Math.round(130 * a));
      }
      if (e.shield > 0) this.circle(this.effects, p.x, p.y, size * 0.49, '#36b1e0', 215, 2.4);
      if (e.stunned > 0 || e.feared > 0 || e.vulnerable > 0) {
        const tint = e.stunned > 0 ? '#ffa61d' : e.feared > 0 ? '#14a697' : '#df388c';
        this.circle(this.effects, p.x, p.y + size * 0.21, size * 0.35, tint, 225, 2.2);
      }
      if (e.hp < e.maxHp) {
        this.box(this.effects, p.x - 19, p.y - size * 0.58, 38, 5, '#532c32', 2);
        this.box(this.effects, p.x - 19, p.y - size * 0.58, (38 * e.hp) / e.maxHp, 5, '#ed7161', 2);
      }
    }
    if (state.pet) {
      const p = this.world(state.pet.x, state.pet.y);
      this.actor(
        'sprout-helper',
        p.x,
        p.y + (this.reduced ? 0 : Math.sin(state.time * 5) * 1.5),
        28,
      );
    }
    const hero = this.world(state.player.x, state.player.y);
    if (state.player.dashTime > 0 && !this.reduced) {
      for (let k = 1; k < 5; k++)
        this.circle(
          this.field,
          hero.x - state.player.dashX * k * 8,
          hero.y - 9 - state.player.dashY * k * 8,
          15 - k * 2,
          '#42d3e3',
          180 - 30 * k,
        );
    }
    if (state.player.invulnerable > 0)
      this.circle(this.effects, hero.x, hero.y, 28, '#fff4b2', 180, 2);
    if (this.heroRun !== state) {
      this.heroRun = state;
      this.heroMotion = createHeroMotion(state);
      this.bulletOrigins.clear();
    }
    const motion = advanceHeroMotion(this.heroMotion, state);
    const frameIndex = motion.frame * 8 + motion.direction;
    const source = HERO_FRAMES[frameIndex];
    const height = Math.max(22, Math.min(44, this.zoom * 76));
    const scale = height / 188,
      sw = (source[2] + 4) * scale,
      sh = (source[3] + 4) * scale;
    const anchor = [0.42, 0.42, 0.46, 0.57, 0.58, 0.57, 0.52, 0.44][motion.direction];
    const rx = Math.cos(motion.shotAngle) * motion.recoil,
      ry = Math.sin(motion.shotAngle) * motion.recoil * 0.55;
    const bob = motion.moving ? Math.abs(Math.sin((motion.stride / 88) * Math.PI * 2)) * 1.2 : 0;
    // A two-tone foot marker keeps the player distinct in a group of enemies.
    this.field.ellipse(hero.x - this.w / 2, this.h / 2 - hero.y, height * 0.37, height * 0.145);
    this.field.strokeColor = color('#0d6d59', 215);
    this.field.lineWidth = 3.5;
    this.field.stroke();
    this.field.ellipse(hero.x - this.w / 2, this.h / 2 - hero.y, height * 0.37, height * 0.145);
    this.field.strokeColor = color('#fff6a1');
    this.field.lineWidth = 1.8;
    this.field.stroke();
    this.field.fillColor = color('#213021', 90);
    this.field.ellipse(hero.x - this.w / 2, this.h / 2 - hero.y, height * 0.24, height * 0.09);
    this.field.fill();
    const body = this.actor(
      `hero-${frameIndex}`,
      hero.x + sw * (0.5 - anchor) - rx,
      hero.y - sh / 2 - bob - ry,
      sw,
    );
    body.node.getComponent(UITransform)!.setContentSize(sw, sh);
    body.node.angle = motion.lean;
    const muzzleOffsets = [
      [0.96, 0.56],
      [0.96, 0.6],
      [0.9, 0.6],
      [0.06, 0.58],
      [0.04, 0.57],
      [0.1, 0.47],
      [0.1, 0.52],
      [0.96, 0.45],
    ];
    const offset = muzzleOffsets[motion.direction];
    const muzzle = {
      x: hero.x + sw * (offset[0] - anchor) - rx,
      y: hero.y - sh * (1 - offset[1]) - bob - ry,
    };
    if (motion.flash) {
      const dx = Math.cos(motion.shotAngle),
        dy = Math.sin(motion.shotAngle);
      this.line(
        this.effects,
        muzzle.x,
        muzzle.y,
        muzzle.x + dx * 11,
        muzzle.y + dy * 11,
        '#ffca55',
        5,
      );
      this.circle(this.effects, muzzle.x, muzzle.y, 3.5, '#fff8cf');
    }
    this.heroPose = { ...motion, screen: hero, muzzle, width: sw, height: sh, frameIndex };
    const liveBullets = new Set<number>();
    for (const b of state.bullets) {
      const p = this.world(b.x, b.y),
        hostile = b.kind === 'hostile';
      liveBullets.add(b.id);
      if (b.source === 'normal' && b.generation === 0 && !b.reflected) {
        if (!this.bulletOrigins.has(b.id))
          this.bulletOrigins.set(b.id, {
            x: muzzle.x - hero.x,
            y: muzzle.y - hero.y,
            time: state.time,
          });
        const origin = this.bulletOrigins.get(b.id)!;
        const blend = Math.max(0, 1 - (state.time - origin.time) / 0.12);
        p.x += origin.x * blend;
        p.y += origin.y * blend;
        this.line(
          this.effects,
          p.x - b.vx * 0.009 * this.zoom,
          p.y - b.vy * 0.009 * this.zoom,
          p.x,
          p.y,
          this.trail.color,
          3,
        );
      }
      const rad = Math.max(3.5, (b.radius || 4) * this.zoom);
      this.circle(this.effects, p.x, p.y, rad + 3, hostile ? '#ff224d' : this.trail.color, 98);
      this.circle(this.effects, p.x, p.y, rad + 0.8, hostile ? '#9c1041' : this.trail.color);
      this.circle(this.effects, p.x, p.y, rad - 1, hostile ? '#ff5986' : this.trail.spark);
      this.circle(this.effects, p.x - 1, p.y - 1, 1.5, CREAM);
    }
    for (const id of this.bulletOrigins.keys())
      if (!liveBullets.has(id)) this.bulletOrigins.delete(id);
    for (const e of state.skillEffects) this.drawSpell(e);
    if (!this.reduced)
      for (const t of state.floaters.slice(-7)) {
        const v = this.world(t.x, t.y);
        const y = Math.max(this.battle.y + 10, Math.min(this.battle.y + this.battle.h - 12, v.y));
        const x = Math.min(this.w - 23, Math.max(23, v.x));
        const sz = t.text.startsWith('−') ? 19 : 15;
        this.heading(t.text, x + 1, y + 1, sz, 80, '#153536');
        this.heading(t.text, x, y, sz, 80, t.color);
      }
    if (!this.reduced)
      for (const particle of state.particles) {
        const p = this.world(particle.x, particle.y);
        this.circle(
          this.effects,
          p.x,
          p.y,
          particle.size,
          particle.color,
          Math.round((180 * particle.life) / particle.maxLife),
        );
      }
    if (aim) {
      const target = skillTarget(state, this.unworld(aim.x, aim.y), aim.index);
      if (target) {
        const p = this.world(target.point.x, target.point.y),
          def = SKILLS[state.skillSlots[aim.index].kind];
        // Leave threats readable inside the real skill footprint on light and dark tiles.
        if (def.shape === 'line')
          this.line(
            this.effects,
            hero.x,
            hero.y,
            p.x,
            p.y,
            '#13968c',
            Math.max(3, def.width * this.zoom),
            71,
          );
        this.line(this.effects, hero.x, hero.y, p.x, p.y, '#08464c', 4.5, 215);
        this.line(this.effects, hero.x, hero.y, p.x, p.y, CREAM, 2);
        if (def.shape === 'circle') {
          this.circle(this.effects, p.x, p.y, def.radius * this.zoom, GOLD, 62);
          this.circle(this.effects, p.x, p.y, def.radius * this.zoom, '#006965', 238, 4.5);
          this.circle(this.effects, p.x, p.y, def.radius * this.zoom, CREAM, 252, 2);
        }
        this.circle(this.effects, p.x, p.y, 6, '#005454');
        this.circle(this.effects, p.x, p.y, 3.5, GOLD);
      }
    }
  }
  clientRect(rect: Box): Box {
    if (!sys.isBrowser) return { ...rect };
    const canvas = document.getElementById('GameCanvas');
    const box = canvas?.getBoundingClientRect();
    if (!box) return { ...rect };
    const scale = Math.min(box.width / this.w, box.height / this.h),
      ox = box.x + (box.width - this.w * scale) / 2,
      oy = box.y + (box.height - this.h * scale) / 2;
    return { x: ox + rect.x * scale, y: oy + rect.y * scale, w: rect.w * scale, h: rect.h * scale };
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.root.destroy();
    // The owning node may have already destroyed its Camera child.
    this.camera.node?.destroy();
    for (const asset of [...this.owned].reverse()) asset.destroy();
    for (const asset of this.images) asset.decRef();
  }
}
