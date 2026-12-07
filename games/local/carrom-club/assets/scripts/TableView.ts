import {
  Node,
  UITransform,
  Graphics,
  Label,
  Color,
  Sprite,
  SpriteFrame,
  Texture2D,
  resources,
  Vec3,
  HorizontalTextAlignment,
  VerticalTextAlignment,
  Layers,
  Rect,
  tween,
  Tween,
  UIOpacity,
} from 'cc';
import { pocketsFor, aimPreview } from '../../src/core.mjs';
import { guideSegment } from '../../src/aim.mjs';
import { worldToSeat } from '../../src/friends-core.mjs';

export const ink = '#18354a',
  muted = '#45625f',
  gold = '#94501c';
const color = (hex: string) => new Color().fromHEX(hex);
export function node(parent: Node, name: string, x = 0, y = 0, w = 1, h = 1) {
  const n = new Node(name);
  n.layer = Layers.Enum.UI_2D;
  parent.addChild(n);
  n.addComponent(UITransform).setContentSize(w, h);
  n.setPosition(x, -y);
  return n;
}
function rect(g: Graphics, x: number, y: number, w: number, h: number, fill: string, r = 0) {
  g.fillColor = color(fill);
  if (r) g.roundRect(x, -y - h, w, h, r);
  else g.rect(x, -y - h, w, h);
  g.fill();
}
function circle(g: Graphics, x: number, y: number, r: number, fill: string) {
  g.fillColor = color(fill);
  g.circle(x, -y, r);
  g.fill();
}
function ring(g: Graphics, x: number, y: number, r: number, t: number, c: string) {
  g.lineWidth = t;
  g.strokeColor = color(c);
  g.circle(x, -y, r);
  g.stroke();
}
function line(g: Graphics, x: number, y: number, ex: number, ey: number, t: number, c: string) {
  g.lineWidth = t;
  g.strokeColor = color(c);
  g.moveTo(x, -y);
  g.lineTo(ex, -ey);
  g.stroke();
}
type Target = {
  x: number;
  y: number;
  w: number;
  h: number;
  fn: () => void;
  name: string;
  group?: Node;
  range?: string;
};
const faces: Record<string, string[]> = {
  black: ['#151e20', '#384246', '#86918b'],
  white: ['#936e40', '#f1dcb2', '#fff4d7'],
  queen: ['#771e1d', '#c94439', '#ffa799'],
  striker: ['#b48946', '#f4df9f', '#fff7da'],
  cyan: ['#16536b', '#39a4b6', '#b0ffff'],
  orange: ['#94551b', '#f3a452', '#fff0a6'],
  purple: ['#58315c', '#b377c4', '#ffd8ff'],
  green: ['#346533', '#6ca860', '#d3f6c2'],
};

export class TableView {
  layer: Node;
  targets: Target[] = [];
  h = 780;
  width = 390;
  wide = false;
  scale = 1;
  board = { x: 0, y: 0, size: 0 };
  private sprite: Sprite | null = null;
  private art: SpriteFrame | null = null;
  private decals: SpriteFrame[] = [];
  private waiting: { sprite: Sprite; index: number }[] = [];
  private surface: Graphics | null = null;
  private inkLayer: Graphics | null = null;
  private knob: Node | null = null;
  private cancelNode: Node | null = null;
  private heldButton: Node | null = null;
  private rangeNodes = new Map<
    string,
    { knob: Node; label: Label; x: number; w: number; y: number }
  >();
  cancelZone = { x: 0, y: 0, w: 0, h: 0 };
  knobPosition = 500;
  constructor(private host: Node) {
    this.layer = node(host, 'Club');
    const load = (key: string, first: number, cols: number, rows: number) =>
      resources.load(key + '/texture', Texture2D, (err, tex) => {
        if (err || !this.layer.isValid) return;
        const w = tex.width / cols,
          h = tex.height / rows;
        for (let i = 0; i < cols * rows; i++) {
          const frame = new SpriteFrame();
          frame.texture = tex;
          frame.rect = new Rect((i % cols) * w, Math.floor(i / cols) * h, w, h);
          this.decals[first + i] = frame;
        }
        this.waiting = this.waiting.filter(({ sprite, index }) => {
          if (!sprite.isValid) return false;
          if (!this.decals[index]) return true;
          sprite.spriteFrame = this.decals[index];
          return false;
        });
      });
    load('stickers', 0, 3, 2);
    load('keyart', 6, 1, 1);
    resources.load('board/texture', Texture2D, (e, texture) => {
      if (!e) {
        const f = new SpriteFrame();
        f.texture = texture;
        this.art = f;
        if (this.sprite?.isValid) this.sprite.spriteFrame = f;
      }
    });
  }
  resize(w: number, h: number, play = false) {
    Tween.stopAllByTarget(this.layer);
    this.wide = play && w / h > 1.35;
    this.width = this.wide ? 740 : 390;
    this.scale = Math.min(w / this.width, h / (this.wide ? 380 : 700));
    this.h = Math.min(910, h / this.scale);
    this.layer.setScale(this.scale, this.scale, 1);
    this.layer.setPosition((-this.width / 2) * this.scale, (this.h / 2) * this.scale);
  }
  point(ui: { x: number; y: number }) {
    const p = this.layer.getComponent(UITransform)!.convertToNodeSpaceAR(new Vec3(ui.x, ui.y, 0));
    return { x: p.x, y: -p.y };
  }
  clear() {
    for (const child of [...this.layer.children]) {
      child.removeFromParent();
      child.destroy();
    }
    this.targets = [];
    this.knob = null;
    this.sprite = null;
    this.surface = null;
    this.inkLayer = null;
    this.waiting = [];
    this.rangeNodes.clear();
    this.cancelNode = null;
    this.heldButton = null;
    const g = node(this.layer, '漫画纸').addComponent(Graphics);
    rect(g, -1500, -1000, 3400, 3000, '#a4decf');
    rect(g, 0, 0, this.width, this.h, '#fff5df');
    g.fillColor = color('#e5d9b9');
    for (let x = 6; x < this.width; x += 20)
      for (let y = 6; y < this.h; y += 20) g.circle(x, -y, 0.9);
    g.fill();
    g.fillColor = color('#94e4cb');
    g.moveTo(0, 0);
    g.lineTo(this.width, 0);
    g.lineTo(this.width, -115);
    g.lineTo(0, -131);
    g.close();
    g.fill();
    line(g, 0, 131, this.width, 115, 2, '#64b9a6');
    for (let x = 10; x < this.width; x += 15)
      line(g, x, this.h - 5, x + 6, this.h - 12, 2, '#e8d9ae');
  }
  picture(index: number, x: number, y: number, w: number, h: number, parent = this.layer) {
    const sp = node(parent, '插画', x + w / 2, y + h / 2, w, h).addComponent(Sprite);
    sp.sizeMode = Sprite.SizeMode.CUSTOM;
    if (this.decals[index]) sp.spriteFrame = this.decals[index];
    else this.waiting.push({ sprite: sp, index });
  }
  hero(y: number) {
    const g = node(this.layer, '主视觉画框').addComponent(Graphics);
    rect(g, 19, y + 4, 352, 239, ink, 12);
    rect(g, 17, y, 354, 238, ink, 10);
    this.picture(6, 20, y + 3, 348, 232);
  }
  enter(reduced: boolean) {
    const fade = this.layer.getComponent(UIOpacity) || this.layer.addComponent(UIOpacity);
    Tween.stopAllByTarget(fade);
    fade.opacity = reduced ? 255 : 130;
    if (!reduced) {
      tween(fade).to(0.15, { opacity: 255 }, { easing: 'quadOut' }).start();
      const rest = this.layer.position.clone();
      this.layer.setPosition(rest.x, rest.y - 7 * this.scale, rest.z);
      tween(this.layer).to(0.16, { position: rest }, { easing: 'quadOut' }).start();
    }
  }
  press(target?: Target, reduced = false) {
    if (this.heldButton?.isValid) this.heldButton.setPosition(0, 0);
    this.heldButton = target?.group ?? null;
    if (this.heldButton && !reduced) this.heldButton.setPosition(0, -3);
  }
  lesson(
    x: number,
    y: number,
    w: number,
    h: number,
    l: any,
    index: number,
    stars: number,
    fn: (() => void) | null,
  ) {
    const g = node(this.layer, l.title + ' 木牌').addComponent(Graphics);
    rect(g, x, y + 3, w, h, ink, 14);
    rect(g, x, y, w, h, ink, 14);
    rect(g, x + 2, y + 2, w - 4, h - 4, fn ? '#fffaf0' : '#dfdfd0', 12);
    this.text(
      String(index + 1).padStart(2, '0') + '   ' + l.title,
      x + 3,
      y + 3,
      w - 6,
      27,
      16,
      fn ? ink : muted,
    );
    const size = Math.min(h - 37, 90),
      bx = x + 7,
      by = y + 32;
    const sprite = node(
      this.layer,
      '棋谱缩图',
      bx + size / 2,
      by + size / 2,
      size,
      size,
    ).addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    if (this.art) sprite.spriteFrame = this.art;
    const drawing = node(this.layer, '缩图棋位').addComponent(Graphics);
    for (const [px, py] of pocketsFor(null))
      circle(
        drawing,
        bx + (px * size) / 1000,
        by + (py * size) / 1000,
        Math.max(1, size * 0.026),
        '#171c15',
      );
    for (const [kind, px, py] of l.coins)
      circle(
        drawing,
        bx + (px * size) / 1000,
        by + (py * size) / 1000,
        Math.max(2, size * 0.026),
        kind === 'white' ? '#fff6d7' : kind === 'queen' ? '#bd3b2d' : '#212928',
      );
    this.text(
      fn ? (stars ? '★'.repeat(stars) : '挑战') : '锁定',
      bx + size + 2,
      by,
      w - size - 14,
      34,
      14,
      fn ? gold : muted,
    );
    this.text(l.shots + ' 杆', bx + size + 2, by + 31, w - size - 14, 34, 14, ink);
    if (fn) this.targets.push({ x, y, w, h, fn, name: index + 1 + '   ' + l.title });
  }
  slider(x: number, y: number, w: number, h: number) {
    const g = node(this.layer, '铜制摆位轨道').addComponent(Graphics);
    rect(g, x, y + 3, w, h, ink, h / 2);
    rect(g, x, y, w, h, ink, h / 2);
    rect(g, x + 2, y + 2, w - 4, h - 4, '#fff8df', h / 2);
    line(g, x + 16, y + h / 2, x + w - 16, y + h / 2, 4, '#5da994');
    for (let i = 0; i <= 16; i++) {
      const px = x + 16 + (i * (w - 32)) / 16;
      line(g, px, y + h / 2 - 3, px, y + h / 2 + 3, 1, ink);
    }
    this.knob = node(this.layer, '摆位手柄', 0, y + h / 2);
    const dot = this.knob.addComponent(Graphics);
    circle(dot, 0, 1, 13, ink);
    circle(dot, 0, -1, 10, '#ffbd54');
    for (const dx of [-3, 2]) line(dot, dx, -5, dx, 4, 1.5, ink);
    this.targets.push({ x, y, w, h, fn: () => {}, name: '底 线 摆 位' });
  }
  slideKnob(position: number) {
    this.knobPosition = position;
    const rail = this.targets.find((t) => t.name.includes('底 线'));
    if (rail && this.knob)
      this.knob.setPosition(
        rail.x + 12 + ((rail.w - 24) * (position - 235)) / 530,
        -(rail.y + rail.h / 2),
      );
  }
  text(
    title: string,
    x: number,
    y: number,
    w: number,
    h: number,
    size: number,
    c = ink,
    left = false,
    parent = this.layer,
  ) {
    const n = node(parent, title.slice(0, 28), x + w / 2, y + h / 2, w, h);
    const l = n.addComponent(Label);
    l.string = title;
    l.fontSize = size;
    l.isBold = size >= 19;
    l.lineHeight = size + 5;
    l.color = color(c);
    l.overflow = Label.Overflow.SHRINK;
    l.enableWrapText = true;
    l.horizontalAlign = left ? HorizontalTextAlignment.LEFT : HorizontalTextAlignment.CENTER;
    l.verticalAlign = VerticalTextAlignment.CENTER;
    return l;
  }
  header(title: string, hint: string, back?: () => void) {
    if (back) this.button('‹', 16, 26, 46, 46, back);
    this.text(title, back ? 72 : 20, 24, back ? 300 : 350, 49, 30, ink, true);
    this.text(hint, 22, 78, 347, 49, 16, muted, true);
  }
  private glyph(parent: Node, id: string, x: number, y: number, scale = 1) {
    const icon = node(parent, id, x, y);
    icon.setScale(scale, scale, 1);
    const g = icon.addComponent(Graphics);
    const bar = (a: number, b: number, c: number, d: number, t = 3) => line(g, a, b, c, d, t, ink);
    if (id === 'settings') {
      for (const [py, px] of [
        [-7, 5],
        [0, -4],
        [7, 2],
      ]) {
        bar(-10, py, 10, py, 2);
        circle(g, px, py, 3.3, ink);
        circle(g, px, py, 1.5, '#ffcb55');
      }
    } else if (id === 'back' || id === 'next') {
      const sign = id === 'back' ? 1 : -1;
      bar(7 * sign, -8, -3 * sign, 0);
      bar(-3 * sign, 0, 7 * sign, 8);
    } else if (id === 'trash') {
      rect(g, -7, -4, 14, 14, ink, 2);
      bar(-10, -7, 10, -7);
      bar(-4, -11, 4, -11);
      line(g, -3, -1, -3, 7, 1.4, '#fff4df');
      line(g, 3, -1, 3, 7, 1.4, '#fff4df');
    } else if (id === 'video') {
      rect(g, -12, -9, 24, 18, ink, 4);
      g.fillColor = color('#ffda74');
      g.moveTo(-3, 5);
      g.lineTo(6, 0);
      g.lineTo(-3, -5);
      g.close();
      g.fill();
    } else if (id === 'sound') {
      rect(g, -10, -4, 5, 8, ink, 1);
      bar(-5, -4, 1, -9);
      bar(1, -9, 1, 9);
      bar(1, 9, -5, 4);
      bar(6, -5, 9, 0);
      bar(9, 0, 6, 5);
    } else if (id === 'book') {
      rect(g, -11, -8, 22, 17, ink, 3);
      line(g, 0, -6, 0, 7, 2, '#fff4df');
    } else {
      ring(g, 0, 0, 9, 2, ink);
      circle(g, 0, 0, 3, ink);
    }
  }
  settingsButton(x: number, y: number, open: () => void) {
    this.iconButton('设置与规则', 'settings', x, y, open);
  }
  iconButton(name: string, id: string, x: number, y: number, fn: () => void) {
    const group = node(this.layer, name),
      g = group.addComponent(Graphics);
    rect(g, x, y + 3, 46, 44, ink, 15);
    rect(g, x, y, 46, 44, ink, 15);
    rect(g, x + 2, y + 2, 42, 40, '#fff6de', 13);
    this.glyph(group, id, x + 23, y + 21);
    this.targets.push({ name, x, y, w: 46, h: 46, fn, group });
  }
  button(
    title: string,
    x: number,
    y: number,
    w: number,
    h: number,
    fn: (() => void) | null,
    accent = false,
    detail = '',
    symbol?: number | string,
    caption = title,
  ) {
    if (title === '‹' && fn) {
      this.iconButton(title, 'back', x, y, fn);
      return;
    }
    const group = node(this.layer, title),
      g = group.addComponent(Graphics);
    const fill = !fn
      ? '#e3e2d4'
      : accent
        ? '#ffcb56'
        : title === '无尽模式'
          ? '#a3e9d7'
          : '#fff9e9';
    rect(g, x + 1, y + 4, w, h, ink, 14);
    rect(g, x, y, w, h, ink, 14);
    rect(g, x + 2, y + 2, w - 4, h - 4, fill, 12);
    const i =
      symbol ??
      (/规则/.test(title)
        ? 'book'
        : /声音/.test(title)
          ? 'sound'
          : /调试|控制台|接口|灵敏|引导线长度/.test(title)
            ? 5
            : /挑战|奖|关卡/.test(title)
              ? 1
              : /商城|签到|装扮|会所/.test(title)
                ? 3
                : /好友|大厅|联机|通讯|邀请|留言/.test(title)
                  ? 2
                  : /机关|弹|冰|无尽|流沙/.test(title)
                    ? 4
                    : 0);
    const iconSize = Math.min(detail ? 39 : 32, h - 12);
    if (w >= 108) {
      if (typeof i === 'number')
        this.picture(i, x + 10, y + (h - iconSize) / 2, iconSize, iconSize, group);
      else this.glyph(group, i, x + 26, y + h / 2);
    }
    const pad = w >= 108 ? iconSize + 19 : 5,
      fg = fn ? ink : '#657071';
    if (detail) {
      this.text(caption, x + pad, y + 3, w - pad - 8, 28, 19, fg, true, group);
      this.text(detail, x + pad, y + 29, w - pad - 9, h - 31, 14, muted, true, group);
    } else this.text(caption, x + pad, y + 1, w - pad - 6, h - 2, 18, fg, w >= 108, group);
    if (fn) this.targets.push({ name: title, x, y, w, h, fn, group });
  }
  range(
    key: string,
    title: string,
    x: number,
    y: number,
    w: number,
    min: number,
    max: number,
    value: number,
  ) {
    const g = node(this.layer, title).addComponent(Graphics);
    rect(g, x, y + 3, w, 74, ink, 14);
    rect(g, x, y, w, 74, ink, 14);
    rect(g, x + 2, y + 2, w - 4, 70, '#fff9e9', 12);
    this.text(title, x + 15, y + 5, w - 100, 28, 18, ink, true);
    const label = this.text('', x + w - 76, y + 5, 64, 28, 17, muted);
    line(g, x + 18, y + 50, x + w - 18, y + 50, 6, '#79bdaa');
    const knob = node(this.layer, title + '旋钮'),
      dot = knob.addComponent(Graphics);
    circle(dot, 0, 0, 11, ink);
    circle(dot, 0, -1, 8, '#ffcb56');
    this.rangeNodes.set(key, { x: x + 18, y: y + 50, w: w - 36, label, knob });
    this.setRange(key, min, max, value);
    this.targets.push({
      name: title,
      x: x + 18,
      y: y + 28,
      w: w - 36,
      h: 44,
      fn: () => {},
      range: key,
    });
  }
  setRange(key: string, min: number, max: number, value: number) {
    const r = this.rangeNodes.get(key);
    if (!r) return;
    r.label.string = value + '%';
    r.knob.setPosition(r.x + (r.w * (value - min)) / (max - min), -r.y);
  }
  cancelSlot(x: number, y: number, w: number, h: number) {
    this.cancelZone = { x, y, w, h };
    const zone = node(this.layer, '取消击球'),
      g = zone.addComponent(Graphics);
    rect(g, x, y + 3, w, h, ink, 14);
    rect(g, x, y, w, h, ink, 14);
    rect(g, x + 2, y + 2, w - 4, h - 4, '#ff806d', 12);
    this.glyph(zone, 'trash', x + 25, y + h / 2);
    this.text('拖到此处取消', x + 42, y, w - 50, h, 16, ink, true, zone);
    zone.active = false;
    this.cancelNode = zone;
  }
  overBin(pt: { x: number; y: number }) {
    const r = this.cancelZone;
    return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
  }
  hit(x: number, y: number) {
    return this.targets.find((t) => x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h);
  }
  makeBoard(x: number, y: number, size: number, dark: boolean) {
    this.board = { x, y, size };
    const n = node(this.layer, '枫木棋盘', x + size / 2, y + size / 2, size, size);
    const sprite = n.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    if (this.art) sprite.spriteFrame = this.art;
    sprite.color = color(dark ? '#cc9875' : '#ffffff');
    this.sprite = sprite;
    const overlay = node(this.layer, '棋面', x, y);
    overlay.setScale(size / 1000, size / 1000, 1);
    this.surface = node(overlay, '袋口与机关').addComponent(Graphics);
    this.inkLayer = node(overlay, '棋子与球路').addComponent(Graphics);
  }
  scenery(game: any, seat = 0) {
    const g = this.surface;
    if (!g) return;
    g.clear();
    if (game.variant === 'marsh')
      for (let y = 155; y <= 845; y += 21) line(g, 929, y, 929, y + 12, 8, '#56776c');
    for (const [px, py] of pocketsFor(game)) {
      const r = game.pocketRadius ?? 32;
      circle(g, px, py, r + 3, '#ba8c55');
      circle(g, px, py, r, '#1a1511');
      circle(g, px, py - 2, r - 3, '#0c1816');
    }
    for (const ob of game.obstacles || []) {
      if (ob.orbit) {
        const p = worldToSeat({ x: ob.orbit.cx, y: ob.orbit.cy }, seat);
        ring(g, p.x, p.y, ob.orbit.r, 2, '#874a47');
      }
      const { x, y } = worldToSeat(ob, seat);
      const magnetic = ob.kind === 'magnet';
      const fill =
        ob.kind === 'sand'
          ? '#bc975e'
          : ob.kind === 'bumper'
            ? '#34594f'
            : ob.pole === 'N'
              ? '#a94136'
              : '#327998';
      circle(g, x, y, ob.r, ob.kind === 'bumper' ? fill : fill + '45');
      ring(g, x, y, ob.r - 3, 2, fill);
      if (magnetic) {
        circle(g, x, y, 17, fill);
        if (ob.pole === 'N') {
          line(g, x - 6, y + 8, x - 6, y - 8, 3, ink);
          line(g, x - 6, y - 8, x + 6, y + 8, 3, ink);
          line(g, x + 6, y + 8, x + 6, y - 8, 3, ink);
        } else {
          line(g, x + 6, y - 7, x - 6, y - 7, 3, ink);
          line(g, x - 6, y - 7, x - 6, y, 3, ink);
          line(g, x - 6, y, x + 6, y, 3, ink);
          line(g, x + 6, y, x + 6, y + 7, 3, ink);
          line(g, x + 6, y + 7, x - 6, y + 7, 3, ink);
        }
      } else if (ob.kind === 'bumper') ring(g, x, y, ob.r * 0.55, 4, '#ba9160');
      else
        for (let d = -ob.r * 0.55; d < ob.r * 0.55; d += 10)
          line(g, x + d, y - 8, x + d + 4, y + 8, 2, '#e8c487');
    }
  }
  pieces(
    game: any,
    seat: number,
    gesture: any,
    equipped: any,
    effects: any[],
    guide = false,
    cueLength = 42,
    objectLength = 50,
  ) {
    const g = this.inkLayer;
    if (!g) return;
    g.clear();
    for (const c of [...game.coins, game.striker]) {
      if (c.pocketed) continue;
      const { x, y } = worldToSeat(c, seat),
        r = c.r;
      const [rim, face, edge] = faces[c.kind] || faces.white;
      circle(g, x + 1, y + 3, r + 2, '#9d774e');
      circle(g, x, y, r, rim);
      circle(g, x, y - 1, r - 2, face);
      ring(g, x, y - 1, r * 0.72, 1.6, equipped['棋子'] === 'jade' ? '#499f8a' : edge);
      ring(g, x, y - 1, r * 0.49, 1.3, edge);
      if (c.kind === 'striker') circle(g, x, y - 1, r * 0.14, '#ac854c');
      if (c.value && game.mode === 'mixer') {
        const segs = [
          [0, 0, 6, 0],
          [6, 0, 6, 6],
          [6, 6, 6, 12],
          [6, 12, 0, 12],
          [0, 12, 0, 6],
          [0, 6, 0, 0],
          [0, 6, 6, 6],
        ];
        const digits = [
          '012345',
          '12',
          '01643',
          '01236',
          '5612',
          '05623',
          '054623',
          '012',
          '0123456',
          '012356',
        ];
        const s = String(c.value);
        for (let i = 0; i < s.length; i++)
          for (const part of digits[Number(s[i])]) {
            const [a, b, u, v] = segs[Number(part)],
              left = x - s.length * 4 + i * 8;
            line(
              g,
              left + a,
              y - 6 + b,
              left + u,
              y - 6 + v,
              2,
              c.kind === 'black' ? '#fff5dc' : '#422b23',
            );
          }
      }
      if (c.ice > 0) {
        ring(g, x, y, r + 2, 3, '#7adeff');
        for (let i = 0; i < c.ice; i++)
          line(g, x - 5 + i * 6, y - 6, x - 5 + i * 6, y + 6, 2, '#389cbc');
      }
      if (c.symbol && ['cyan', 'orange', 'purple', 'green'].includes(c.kind)) {
        if (c.kind === 'cyan') circle(g, x, y, 4, edge);
        if (c.kind === 'orange' || c.kind === 'purple') {
          g.fillColor = color(edge);
          g.moveTo(x, -y + 6);
          g.lineTo(x + 6, -y - 3);
          if (c.kind === 'purple') g.lineTo(x, -y - 7);
          g.lineTo(x - 6, -y - 3);
          g.close();
          g.fill();
        }
        if (c.kind === 'green') {
          line(g, x - 5, y, x + 5, y, 2, edge);
          line(g, x, y - 5, x, y + 5, 2, edge);
        }
      }
    }
    const aim = gesture?.shot;
    if (this.cancelNode) this.cancelNode.active = !!gesture;
    if (aim?.power > 0 && !gesture.cancelReady) {
      const s = game.striker,
        start = worldToSeat(s, seat);
      const axis = worldToSeat({ x: s.x + aim.dx, y: s.y + aim.dy }, seat);
      const dx = axis.x - start.x,
        dy = axis.y - start.y;
      // The spring stretches behind the striker along its actual launch axis.
      const length = 28 + aim.power * 133,
        turns = 6,
        steps = turns * 8;
      let lastX = start.x - dx * s.r,
        lastY = start.y - dy * s.r;
      for (let j = 1; j <= steps; j++) {
        const t = j / steps,
          offset = Math.sin(t * turns * Math.PI * 2) * 12;
        const x = start.x - dx * (s.r + length * t) - dy * offset,
          y = start.y - dy * (s.r + length * t) + dx * offset;
        line(g, lastX, lastY, x, y, 7, ink);
        line(g, lastX, lastY - 1, x, y - 1, 3.5, '#58e3c0');
        lastX = x;
        lastY = y;
      }
      circle(g, lastX, lastY, 5, ink);
      const ray = aimPreview(game, aim.dx, aim.dy);
      if (ray) {
        const end = worldToSeat(guideSegment(s, ray, cueLength, 65), seat);
        const len = Math.hypot(end.x - start.x, end.y - start.y);
        for (let d = s.r + 6; d < len; d += 15) {
          const t = d / len;
          circle(
            g,
            start.x + (end.x - start.x) * t,
            start.y + (end.y - start.y) * t,
            3.2,
            '#2c696a',
          );
        }
        if (guide && ray.hit && game.coins.includes(ray.hit)) {
          const hit = ray.hit,
            hx = hit.x - ray.x,
            hy = hit.y - ray.y;
          const next = aimPreview(game, hx, hy, hit);
          if (next) {
            const origin = worldToSeat(hit, seat),
              tip = worldToSeat(guideSegment(hit, next, objectLength, 56), seat);
            line(g, origin.x, origin.y, tip.x, tip.y, 4, '#dd5643');
            circle(g, tip.x, tip.y, 4, '#dd5643');
          }
        }
      }
    }
    for (const e of effects) {
      const p = worldToSeat(e, seat),
        r = 8 + (1 - e.life / 0.32) * 28;
      ring(g, p.x, p.y, r, 2, '#fff3bf');
      if (equipped['碰撞'] === 'bloom')
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          line(
            g,
            p.x + Math.cos(a) * r,
            p.y + Math.sin(a) * r,
            p.x + Math.cos(a) * (r + 8),
            p.y + Math.sin(a) * (r + 8),
            3,
            gold,
          );
        }
    }
  }
}
