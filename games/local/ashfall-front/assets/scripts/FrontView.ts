import { menuBottom } from './sortie/Deck';
import { WEAPONS } from './core/weapons.js';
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
  sys,
} from 'cc';
export type Control = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  disabled?: boolean;
};
const c = (hex: string) => new Color().fromHEX(hex);
export class FrontView {
  W = 844;
  H = 390;
  scale = 1;
  root: Node;
  camera: Camera;
  graphics: Graphics;
  terrain: Graphics;
  controls: Control[] = [];
  pressed = new Set<string>();
  nodes = new Map<string, Node>();
  seen = new Set<string>();
  frames = new Map<string, SpriteFrame>();
  textures: Texture2D[] = [];
  ready = false;
  disposed = false;
  error = '';
  accent = '#ff933e';
  shake = 0;
  cameraX = 0;
  cameraY = 0;
  worldScale = 1;
  spriteIndex = 0;
  tapViewport?: {
    rightAt(right: number, y: number, h: number): number;
    below(x: number, y: number, w: number, h: number): number;
  };
  safe = { left: 0, top: 0, right: 844, bottom: 430 };
  constructor(parent: Node) {
    this.root = new Node('FrontCanvas');
    this.root.layer = Layers.Enum.UI_2D;
    parent.addChild(this.root);
    this.root.addComponent(UITransform);
    const canvas = this.root.addComponent(Canvas);
    const cameraNode = new Node('FrontCamera');
    parent.addChild(cameraNode);
    this.camera = cameraNode.addComponent(Camera);
    this.camera.projection = Camera.ProjectionType.ORTHO;
    this.camera.near = 0.1;
    this.camera.far = 2000;
    this.camera.visibility = Layers.Enum.UI_2D;
    this.camera.clearFlags = Camera.ClearFlag.SOLID_COLOR;
    this.camera.clearColor = c('#091116');
    canvas.cameraComponent = this.camera;
    this.terrain = this.node('TerrainGraphics').addComponent(Graphics);
    this.graphics = this.node('WorldGraphics').addComponent(Graphics);
    this.resize();
    const names = [
      'foundry',
      'steelworks',
      'dock',
      'forge',
      'trench',
      'rangers',
      'machines',
      'ignition',
    ];
    let loaded = 0;
    for (const name of names)
      resources.load('art/' + name, ImageAsset, (err, asset) => {
        if (this.disposed) return;
        if (err) {
          this.error = '战区资源加载失败，请重新加载';
          return;
        }
        const t = new Texture2D();
        t.image = asset;
        this.textures.push(t);
        const f = new SpriteFrame();
        f.texture = t;
        this.frames.set(name, f);
        const region = (id: string, x: number, y: number, w: number, h: number) => {
          const frame = new SpriteFrame();
          frame.texture = t;
          frame.rect = new Rect(x, y, w, h);
          this.frames.set(id, frame);
        };
        if (name === 'rangers') {
          for (const [row, actor] of ['player', 'shooter', 'chaser'].entries())
            for (let i = 0; i < 4; i++)
              region(actor + '-' + i, 362 * i + 2, 362 * row + 1, 358, 360);
        }
        if (name === 'machines') {
          region('boss', 4, 0, 607, 502);
          region('drone', 621, 88, 376, 300);
          region('turret', 1086, 102, 390, 374);
          region('pickup', 36, 622, 507, 359);
          region('barrel', 650, 554, 264, 440);
          region('relay', 1107, 482, 322, 526);
        }
        if (name === 'ignition') {
          for (let i = 0; i < 4; i++)
            region('fx' + i, (i % 2) * 627, Math.floor(i / 2) * 627, 627, 627);
        }
        if (name === 'trench') region('platform', 0, 0, 960, 97);
        if (['steelworks', 'dock', 'forge'].includes(name)) {
          for (let i = 0; i < 2; i++)
            region(
              name + i,
              Math.floor(t.width * (i ? 0.55 : 0.08)),
              Math.floor(t.height * 0.12),
              Math.floor(t.width * 0.29),
              Math.floor(t.height * 0.76),
            );
        }
        this.ready = ++loaded === names.length;
      });
  }
  resize() {
    const f = view.getFrameSize();
    this.H = Math.max(430, (this.W * f.height) / f.width);
    this.scale = Math.min(f.width / this.W, f.height / this.H);
    view.setDesignResolutionSize(this.W, this.H, ResolutionPolicy.SHOW_ALL);
    this.root.getComponent(UITransform)!.setContentSize(this.W, this.H);
    this.root.setPosition(this.W / 2, this.H / 2);
    this.camera.node.setPosition(this.W / 2, this.H / 2, 1000);
    this.camera.orthoHeight = this.H / 2;
    const area = sys.getSafeAreaRect(false);
    const tap = (globalThis as any).SmallGamesTapViewport?.project(this.W, this.H, this.scale);
    this.tapViewport = tap;
    this.safe = {
      left: Math.max(0, area.x),
      right: Math.min(this.W, area.x + area.width),
      top: tap?.top ?? Math.max(menuBottom(this.H), this.H - area.y - area.height),
      bottom: Math.min(this.H, this.H - area.y),
    };
  }
  node(id: string) {
    const n = new Node(id);
    n.layer = Layers.Enum.UI_2D;
    this.root.addChild(n);
    n.addComponent(UITransform);
    return n;
  }
  get(id: string) {
    let n = this.nodes.get(id);
    if (!n) {
      n = this.node(id);
      this.nodes.set(id, n);
    }
    n.active = true;
    this.seen.add(id);
    return n;
  }
  begin() {
    this.seen.clear();
    this.controls = [];
    this.graphics.clear();
    this.terrain.clear();
    this.spriteIndex = 0;
  }
  end() {
    this.graphics.node.setSiblingIndex(this.spriteIndex);
    for (const [id, n] of this.nodes) {
      if (!this.seen.has(id) && /^sprite-[eb]\d+$/.test(id)) {
        n.destroy();
        this.nodes.delete(id);
      } else if (!this.seen.has(id)) n.active = false;
      else if (id.startsWith('text-')) n.setSiblingIndex(this.root.children.length - 1);
    }
  }
  text(
    id: string,
    text: string,
    x: number,
    y: number,
    w: number,
    size = 22,
    color = '#fff4e5',
    height = size * 1.5 * text.split('\n').length,
    left = false,
  ) {
    const n = this.get('text-' + id);
    n.setPosition(x + w / 2 - this.W / 2, this.H / 2 - y - height / 2);
    const l = n.getComponent(Label) || n.addComponent(Label);
    l.string = text;
    l.fontSize = size;
    l.lineHeight = size * 1.35;
    l.color = c(color);
    l.overflow = Label.Overflow.SHRINK;
    l.verticalAlign = Label.VerticalAlign.CENTER;
    l.horizontalAlign = left ? Label.HorizontalAlign.LEFT : Label.HorizontalAlign.CENTER;
    n.getComponent(UITransform)!.setContentSize(w, height);
    return l;
  }
  box(x: number, y: number, w: number, h: number, fill: string, stroke = '#829077') {
    this.graphics.fillColor = c(fill);
    this.graphics.strokeColor = c(stroke);
    this.graphics.lineWidth = 1.5;
    this.graphics.roundRect(x - this.W / 2, this.H / 2 - y - h, w, h, Math.min(3, w / 4, h / 4));
    this.graphics.fill();
    this.graphics.stroke();
  }
  panel(x: number, y: number, w: number, h: number, fill = '#101b22f2', stroke = '#66808b') {
    const g = this.graphics,
      cut = Math.min(10, h / 4);
    g.fillColor = c(fill);
    g.strokeColor = c(stroke);
    g.lineWidth = 1;
    g.moveTo(x - this.W / 2, this.H / 2 - y);
    for (const [px, py] of [
      [x + w - cut, y],
      [x + w, y + cut],
      [x + w, y + h],
      [x + cut, y + h],
      [x, y + h - cut],
    ])
      g.lineTo(px - this.W / 2, this.H / 2 - py);
    g.close();
    g.fill();
    g.stroke();
  }
  icon(id: string, x: number, y: number, color: string) {
    const line = (a: number, b: number, d: number, e: number) =>
      this.line(x + a, y + b, x + d, y + e, color, 2.5);
    if (id === 'pause') {
      this.box(x - 8, y - 10, 5, 20, color, color);
      this.box(x + 3, y - 10, 5, 20, color, color);
    } else if (id === 'fire') {
      const g = this.graphics;
      g.strokeColor = c(color);
      g.lineWidth = 2;
      g.circle(x - this.W / 2, this.H / 2 - y, 11);
      g.stroke();
      line(-20, 0, -7, 0);
      line(7, 0, 20, 0);
      line(0, -20, 0, -7);
      line(0, 7, 0, 20);
    } else if (id === 'move') {
      line(-24, 0, -18, 0);
      line(18, 0, 24, 0);
      line(0, -24, 0, -18);
      line(0, 18, 0, 24);
    } else if (id === 'jump') {
      line(-10, 0, 0, -10);
      line(0, -10, 10, 0);
      line(0, -10, 0, 12);
    } else if (id === 'dash') {
      for (const offset of [-8, 4]) {
        line(offset - 5, -9, offset + 5, 0);
        line(offset + 5, 0, offset - 5, 9);
      }
    } else {
      const direction = id === 'left' ? -1 : 1;
      line(-6 * direction, -10, 6 * direction, 0);
      line(6 * direction, 0, -6 * direction, 10);
    }
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h = 54,
    primary = false,
    disabled = false,
    quiet = false,
  ) {
    h = Math.max(h, 44 / this.scale);
    w = Math.max(w, 44 / this.scale);
    x = Math.max(this.safe.left + 8, Math.min(x, this.safe.right - w - 8));
    y = Math.max(this.safe.top + 8, Math.min(y, this.safe.bottom - h - 8));
    if (this.tapViewport) {
      const free =
        this.tapViewport.below(x, y, w, h) === y ? x : this.tapViewport.rightAt(x + w, y, h) - w;
      // Keep pause clear of the two-player score strip, which ends at x = 671.
      if (id === 'pause' && free < 679) y = this.tapViewport.below(x, y, w, h);
      else x = Math.max(this.safe.left + 8, free);
    }
    const pressed = this.pressed.has(id),
      ink = disabled ? '#90a0a6' : primary ? '#161b20' : '#f6f8f7',
      fill = disabled ? '#151f26d9' : pressed ? '#486476f8' : primary ? this.accent : '#0b1823d9',
      stroke = disabled ? '#344650' : primary ? '#ffbd81' : '#7b909baf',
      pad = ['move', 'jump', 'dash', 'fire', 'pause'].includes(id),
      visualH = h >= 100 ? h - 8 : Math.min(h - 10, pad ? 74 : 44),
      top = y + (h - visualH) / 2;
    if (pad) {
      const r = Math.min(w - 10, visualH) / 2;
      const g = this.graphics;
      g.fillColor = c(pressed ? '#647c8aba' : '#07131f9a');
      g.strokeColor = c(primary ? this.accent : '#d8e7f0ba');
      g.lineWidth = primary ? 2 : 1;
      g.circle(x + w / 2 - this.W / 2, this.H / 2 - y - h / 2, r);
      g.fill();
      g.stroke();
      g.lineWidth = 1;
      g.strokeColor = c('#f2f8ff4d');
      g.circle(x + w / 2 - this.W / 2, this.H / 2 - y - h / 2, r - 4);
      g.stroke();
      this.icon(id, x + w / 2, y + h / 2, disabled ? '#78909b' : '#fff7ea');
    } else {
      if (!quiet || pressed) this.panel(x, top, w, visualH, fill, stroke);
      if (primary) this.line(x + 10, top + 4, x + w - 16, top + 4, '#ffcf93', 1);
    }
    const rows = label.split('\n').length,
      size = rows > 1 ? 19 : 21,
      textHeight = Math.min(h - 12, rows * size * 1.35);
    if (!pad) {
      const tag = this.text(
        id,
        label,
        x + 5,
        y + (h - textHeight) / 2,
        w - 10,
        size,
        primary && pressed ? '#ffffff' : ink,
        textHeight,
      );
      tag.isBold = primary;
      if (primary && !disabled && w >= 190 && h < 100)
        for (let i = 0; i < 3; i++)
          this.line(
            x + w - 33 + 5 * i,
            top + visualH - 6,
            x + w - 26 + 5 * i,
            top + visualH - 17,
            '#5c290676',
            2.3,
          );
    }
    this.controls.push({ id, label, x, y, w, h, disabled });
    return this.controls[this.controls.length - 1];
  }
  image(
    id: string,
    frame: string,
    x: number,
    y: number,
    w: number,
    h: number,
    flip = false,
    flash = false,
    degrees = 0,
    opacity = 255,
    tint = '#ffffff',
  ) {
    const f = this.frames.get(frame);
    if (!f) return;
    const n = this.get('sprite-' + id);
    n.setPosition(x + w / 2 - this.W / 2, this.H / 2 - y - h / 2);
    n.setScale(flip ? -1 : 1, 1, 1);
    const s = n.getComponent(Sprite) || n.addComponent(Sprite);
    s.spriteFrame = f;
    s.sizeMode = Sprite.SizeMode.CUSTOM;
    n.angle = degrees;
    const ink = c(flash ? '#ff9d6b' : tint);
    ink.a = Math.max(0, Math.min(255, Math.round(opacity)));
    s.color = ink;
    n.getComponent(UITransform)!.setContentSize(w, h);
    n.setSiblingIndex(this.spriteIndex++);
  }
  line(x: number, y: number, tx: number, ty: number, color: string, width = 3) {
    const g = this.graphics;
    g.strokeColor = c(color);
    g.lineWidth = width;
    g.moveTo(x - this.W / 2, this.H / 2 - y);
    g.lineTo(tx - this.W / 2, this.H / 2 - ty);
    g.stroke();
  }
  circle(x: number, y: number, r: number, color: string) {
    this.graphics.fillColor = c(color);
    this.graphics.circle(x - this.W / 2, this.H / 2 - y, r);
    this.graphics.fill();
  }
  weather = -1;
  armorTint = '#ffffff';
  tracer = '#fff1b4';
  district(level: number) {
    return ['steelworks', 'dock', 'forge'][this.weather < 0 ? level % 3 : this.weather];
  }
  backdrop(ink: string) {
    const g = this.terrain,
      width = Math.max(this.W, view.getFrameSize().width / this.scale);
    g.fillColor = c(ink);
    g.rect(-width / 2, -this.H / 2, width, this.H);
    g.fill();
    g.node.setSiblingIndex(this.spriteIndex++);
  }
  cover() {
    const w = Math.max(this.W, view.getFrameSize().width / this.scale);
    const span = Math.max(w, this.H * 2.22);
    this.image('cover', 'foundry', (this.W - span) / 2, 0, span, span / 2.22);
  }
  world(run: any, menu: boolean, time: number, reduced: boolean, labels = true) {
    if (menu) {
      this.cover();
      return;
    }
    const worldText = (...args: Parameters<FrontView['text']>) => {
      if (labels) this.text(...args);
    };
    const s = (this.worldScale = this.H / 558),
      width = this.W / s;
    const magnitude = reduced ? 0 : this.shake * this.shake;
    const cx = (this.cameraX =
      Math.max(0, Math.min(run.level.width - width, run.player.x - width * 0.285)) +
      6 * magnitude * Math.sin(time * 67));
    const cy = (this.cameraY =
      run.level.ground -
      558 * 0.675 +
      Math.max(-120, Math.min(278, run.player.y - run.level.ground)) +
      4 * magnitude * Math.sin(time * 85));
    const visible = Math.max(this.W, view.getFrameSize().width / this.scale);
    const margin = (visible - this.W) / 2;
    const ground = (run.level.ground - cy) * s;
    const layer = this.district(run.levelIndex);
    const tile = (id: string, step: number, speed: number, y: number, h: number, opacity = 255) => {
      const stride = step * s;
      const start = Math.floor((cx * speed * s - margin) / stride);
      for (let i = 0; i < Math.ceil(visible / stride) + 1; i++) {
        const index = start + i;
        this.image(
          id + i,
          id === 'foundation' ? 'trench' : id,
          index * stride - cx * speed * s,
          y,
          stride + 1,
          h,
          !!(index & 1),
          false,
          0,
          opacity,
        );
      }
    };
    tile(layer, 1420, 0.19, ground - 481 * s + (cy - 193) * s * 0.58, 584 * s);
    const t = this.terrain;
    const bar = (x: number, y: number, x2: number, y2: number, tone: string, thick: number) => {
      t.strokeColor = c(tone);
      t.lineWidth = thick * s;
      t.moveTo(x - this.W / 2, this.H / 2 - y);
      t.lineTo(x2 - this.W / 2, this.H / 2 - y2);
      t.stroke();
    };
    t.fillColor = c('#07172845');
    t.rect(-visible / 2, -this.H / 2, visible, this.H);
    t.fill();
    t.fillColor = c('#09141d');
    t.rect(-visible / 2, -this.H / 2, visible, this.H - ground);
    t.fill();
    // The fence moves independently of both the far towers and the traversable catwalk.
    for (let i = -1; i <= Math.ceil(visible / (142 * s)) + 1; i++) {
      const x = (142 * i - ((cx * 0.76) % 142)) * s - margin;
      const beam = ground - 68 * s;
      bar(x, ground, x, beam, '#121e27bc', 6);
      bar(x, beam, x + 142 * s, beam, '#18232cba', 5);
      bar(x, beam + s, x + 142 * s, beam + s, '#9c8a7894', 1.6);
      bar(x, beam + 31 * s, x + 142 * s, beam + 31 * s, '#17202ca6', 3);
      bar(x, beam, x + 65 * s, ground, '#121e2775', 4);
      bar(x + 141 * s, beam, x + 76 * s, ground, '#121e2775', 4);
      bar(x + 3 * s, beam, x + 3 * s, beam + 11 * s, '#cb8a48ad', 4);
      if (i % 4 === 0) bar(x + 3 * s, beam - 3 * s, x + 7 * s, beam - 3 * s, '#ff9a4d', 4);
    }
    if (!reduced) {
      for (let i = 0; i < 50; i++) {
        const x =
          ((i * 131 + time * (18 + (i % 5) * 8) + visible * 4 - ((cx * 0.28) % visible)) %
            visible) -
          margin;
        const y = ground - ((i * 107 + time * (13 + (i % 8) * 5)) % this.H);
        if (layer === 'dock') bar(x, y, x - 3, y + 14, '#a7d2ec59', 1);
        else bar(x, y, x + 2, y - 2, i % 5 === 0 ? '#ffd284c5' : '#f687455c', (i % 3) + 1);
      }
    }
    this.terrain.node.setSiblingIndex(this.spriteIndex++);
    tile('trench', 880, 1, ground, 295 * s);
    if (ground + 295 * s < this.H) tile('foundation', 880, 1, ground + 295 * s, 295 * s, 110);
    const wave = run.level.waves[run.waveIndex];
    const beacon = (wave.checkpointX - cx) * s;
    if (beacon > -90 && beacon < this.W + 90) {
      this.image('relay', 'relay', beacon - 46 * s, ground - 150 * s, 92 * s, 150 * s);
      const pct = run.checkpointComplete
        ? 1
        : Math.max(0, Math.min(1, run.capture / wave.captureSeconds));
      const glow = run.contested ? '#ff6f54' : '#6af6fe';
      const y = ground - 168 * s;
      this.line(beacon - 36 * s, y, beacon + 36 * s, y, '#071c29', 6);
      if (pct > 0) this.line(beacon - 36 * s, y, beacon - 36 * s + 72 * pct * s, y, glow, 4);
      for (const side of [-1, 1]) this.line(beacon + side * 6, y - 13, beacon, y - 7, glow, 3);
      this.line(beacon - wave.radius * s, ground, beacon + wave.radius * s, ground, glow + '99', 2);
    }
    const actor = (a: any, id: string, player = false) => {
      if (a.x < cx - 220 || a.x > cx + width + 220) return;
      const x = (a.x - cx) * s,
        y = (a.y - cy) * s;
      const flip = player ? Math.cos(a.aimAngle) < 0 : a.facing < 0;
      const boss = a.type === 'boss',
        drone = a.type === 'drone',
        turret = a.type === 'turret',
        machine = boss || drone || turret;
      const running = !reduced && Math.abs(a.vx || 0) > 10;
      const phase = running ? [1, 2, 3, 2][Math.floor(time * 10) % 4] : 0;
      const frame = machine
        ? a.type
        : (player ? 'player' : a.type) + '-' + (a.onGround === false ? 2 : phase);
      const h = (boss ? 150 : turret ? 68 : drone ? 53 : player ? 85 : 75) * s;
      const w = machine ? (boss ? 1.22 : turret ? 1.08 : 1.34) * h : h;
      const bob = reduced
        ? 0
        : drone
          ? Math.sin(time * 6 + a.x) * 2
          : boss && running
            ? Math.abs(Math.sin(time * 9)) * 4
            : 0;
      if (!drone && a.onGround !== false)
        this.line(x - a.w * s * 0.59, y, x + a.w * s * 0.59, y, '#020913b9', 3);
      this.image(
        id,
        frame,
        x - w / 2,
        y - h + (machine ? 0 : h * 0.044) + bob,
        w,
        h,
        flip,
        !reduced && a.hitFlash > 0,
        boss && a.state === 'recover' ? 5 : 0,
        255,
        player ? this.armorTint : '#ffffff',
      );
      const top = y - h - 6;
      if (player) {
        const muzzle = (a.fireFlash > 0 && !reduced ? 39 : 44) * s;
        const ax = Math.cos(a.aimAngle),
          ay = Math.sin(a.aimAngle);
        const py = y - a.h * 0.61 * s;
        const gun = (from: number, to: number, lift: number, thick: number, tone: string) => {
          const dy = lift * s * (flip ? -1 : 1);
          this.line(
            x + ax * from * muzzle - ay * dy,
            py + ay * from * muzzle + ax * dy,
            x + ax * to * muzzle - ay * dy,
            py + ay * to * muzzle + ax * dy,
            tone,
            thick * s,
          );
        };
        const heavy = ['gatling', 'cannon', 'flame'].includes(run.weapon);
        gun(-0.18, 1, 0, heavy ? 10 : 6, '#141922');
        gun(-0.25, 0.66, 0, 14, '#10151b');
        gun(-0.16, 0.62, -3, 4, '#6f7478');
        gun(0.06, 0.48, 1, 3, this.accent);
        gun(0.67, 1, -2, 2, '#a6afb4');
        gun(0.9, 1.02, 0, heavy ? 14 : 9, '#0a1017');
        gun(0.9, 0.94, 0, 7, '#8e8d86');
        this.line(
          x + ax * 60 * s,
          py + ay * 60 * s,
          x + ax * 78 * s,
          py + ay * 78 * s,
          this.accent,
          1.7,
        );
        this.line(x - 8, top - 7, x, top - 1, '#1f1710', 5);
        this.line(x + 8, top - 7, x, top - 1, '#1f1710', 5);
        this.line(x - 8, top - 7, x, top - 1, this.accent, 3);
        this.line(x + 8, top - 7, x, top - 1, this.accent, 3);
      } else {
        const shield = !a.fired && !boss;
        const w = (boss ? 146 : turret ? 62 : 38) * s;
        this.line(x - w / 2, top, x + w / 2, top, '#081821', boss ? 9 : 5);
        this.line(
          x - w / 2,
          top,
          x - w / 2 + w * Math.max(0.03, a.hp / a.maxHp),
          top,
          shield ? '#a6e7ff' : '#ff6141',
          boss ? 5 : 2.5,
        );
        if (shield)
          for (const sign of [-1, 1])
            this.line(x + (sign * w) / 2, top - 4, x + (sign * w) / 2, top + 4, '#a6e7ff', 2);
        if (a.state === 'telegraph' && a.attack) {
          const tx = (a.attack.targetX - cx) * s;
          const length = Math.abs(tx - x);
          if (a.attack.kind === 'charge') {
            for (let i = 0; i < length; i += 15) {
              const from = x + i * Math.sign(tx - x);
              this.line(from, y - 5, from + 10 * Math.sign(tx - x), y - 5, '#ff5d43cc', 4);
            }
          } else {
            for (const off of [-0.19, 0, 0.19])
              this.line(x, y - h * 0.55, tx, ground + length * off, '#ff563fca', 2);
          }
          worldText(
            'alert-' + id,
            a.attack.kind === 'charge' ? '冲撞 · 跳跃' : '齐射 · 闪避',
            x - 78,
            top - 32,
            156,
            16,
            '#ffdfac',
          );
        }
      }
      if (a.fireFlash > 0) {
        const distance = (player ? 47 : turret ? 37 : boss ? 69 : 31) * s;
        const ex = x + Math.cos(a.aimAngle) * distance,
          ey = y - a.h * 0.61 * s + Math.sin(a.aimAngle) * distance;
        const flame = (reduced ? 22 : player ? 83 : 62) * s;
        this.image(
          'flash-' + id,
          'fx0',
          ex - flame * 0.5,
          ey - flame * 0.56,
          flame,
          flame,
          false,
          false,
          (-a.aimAngle * 180) / Math.PI,
        );
      }
    };
    for (const [i, l] of run.level.ladders.entries()) {
      const x = (l.x - cx) * s,
        top = (l.top - cy) * s,
        bottom = (l.bottom - cy) * s;
      if (x < -50 || x > this.W + 50) continue;
      this.line(x - 16 * s, top - 8 * s, x - 16 * s, bottom, '#c79d61', 3);
      this.line(x + 16 * s, top - 8 * s, x + 16 * s, bottom, '#c79d61', 3);
      for (let y = top; y < bottom; y += 23 * s)
        this.line(x - 16 * s, y, x + 16 * s, y, '#e0c79c', 2);
      if (Math.abs(l.x - run.player.x) < 155 && Math.abs(top - ground) < 80) {
        this.panel(x - 36, top - 30, 72, 22, '#0d1922cc', '#b69770');
        worldText(
          'ladder-' + i,
          l.bottom > run.level.ground ? '↓ 地下' : '↑ 攀梯',
          x - 48,
          top - 29,
          96,
          14,
          '#fff8dd',
        );
      }
    }
    for (const item of run.pickups) {
      const x = (item.x - cx) * s,
        y = (item.y - cy - 23) * s;
      if (x < -60 || x > this.W + 60) continue;
      this.image('case-' + item.id, 'pickup', x - 32 * s, y - 22 * s, 64 * s, 45 * s);
      if (Math.abs(item.x - run.player.x) < 260)
        worldText(
          'pickup-name-' + item.id,
          WEAPONS[item.weapon as keyof typeof WEAPONS].name,
          x - 45,
          y - 37,
          90,
          13,
          '#f3d6a0',
          20,
        );
    }
    const exit = (run.level.exitX - cx) * s;
    if (exit > -60 && exit < this.W + 60) {
      this.box(
        exit - 32 * s,
        ground - 120 * s,
        64 * s,
        120 * s,
        run.exitOpen ? '#426b45' : '#334538',
        run.exitOpen ? '#d6e8a7' : '#ce9a61',
      );
      worldText(
        'exit-label',
        run.exitOpen ? '出口开放 →' : '出口封锁',
        exit - 70,
        ground - 120 * s - 32,
        140,
        17,
        '#f0cc8c',
        28,
      );
    }
    for (const [i, p] of run.level.platforms.entries())
      if (p.x + p.w > cx && p.x < cx + width)
        this.image(
          'platform-' + i,
          'platform',
          (p.x - cx) * s,
          (p.y - 4 - cy) * s,
          p.w * s,
          26 * s,
        );
    for (const b of run.barrels)
      if (b.active && b.x > cx - 60 && b.x < cx + width + 60)
        this.image(b.id, 'barrel', (b.x - cx - 18) * s, (b.y - 59 - cy) * s, 36 * s, 59 * s);
    for (const a of run.enemies) actor(a, a.id);
    actor(run.player, 'player', true);
    for (const b of run.bullets) {
      const dx = (b.x - b.px) * s,
        dy = (b.y - b.py) * s;
      const x = (b.x - cx) * s,
        y = (b.y - cy) * s;
      if (x < -40 || x > this.W + 40) continue;
      const player = b.owner === 'player',
        flame = b.weapon === 'flame',
        blast = b.weapon === 'cannon';
      const tone = flame ? '#ff9144' : player ? this.tracer : '#ff412b';
      const thickness = (flame ? 12 : blast ? 7 : player ? 3 : 5) * s;
      this.line(x - dx * 2.5, y - dy * 2.5, x, y, tone + '55', thickness + 3);
      this.line(x - dx * 1.7, y - dy * 1.7, x, y, tone, thickness);
      this.circle(x, y, player ? 1.7 : 2.2, '#fffcdf');
    }
  }
  burst(e: any, index: number, reduced: boolean) {
    const s = this.worldScale,
      x = (e.x - this.cameraX) * s,
      y = (e.y - this.cameraY) * s;
    if (!isFinite(x + y) || x < -120 || x > this.W + 120) return;
    const pct = 1 - e.life / e.duration;
    const blast = e.type === 'explode' || e.type === 'kill';
    const size =
      s *
      (e.type === 'explode'
        ? Math.min(290, (e.radius || 100) * 1.7)
        : e.type === 'kill'
          ? 104
          : 55) *
      (reduced ? 0.48 : 1);
    const fw = size * (0.6 + Math.sqrt(pct) * 0.65);
    const fade = Math.min(1, (1 - pct) * 2);
    this.image(
      'effect' + index,
      blast ? 'fx' + (pct < 0.32 ? 1 : pct < 0.61 ? 2 : 3) : 'fx0',
      x - fw * 0.5,
      y - fw * 0.5 - (reduced ? 0 : pct * fw * 0.19),
      fw,
      fw,
      false,
      false,
      (e.id * 37) % 90,
      fade * 240,
    );
    if (reduced) return;
    for (let i = 0; i < (blast ? 11 : 4); i++) {
      const a = e.id * 3.17 + i * 2.4,
        d = size * (0.45 + (i % 3) * 0.22);
      const sx = Math.cos(a) * d,
        sy = Math.sin(a) * d;
      this.line(
        x + sx * pct,
        y + sy * pct + 34 * pct * pct,
        x + sx * (pct - 0.13),
        y + sy * (pct - 0.13) + 31 * pct * pct,
        i % 2 ? '#fff2b6' : '#ff924f',
        1.7 * (1 - pct) + 0.3,
      );
    }
  }
  hit(x: number, y: number, includeDisabled = false) {
    for (let i = this.controls.length - 1; i >= 0; i--) {
      const b = this.controls[i];
      if (
        (includeDisabled || !b.disabled) &&
        x >= b.x &&
        x <= b.x + b.w &&
        y >= b.y &&
        y <= b.y + b.h
      )
        return b;
    }
    return undefined;
  }
  dispose() {
    this.disposed = true;
    for (const f of this.frames.values()) f.destroy();
    this.textures.forEach((t) => t.destroy());
  }
}
