import {
  Node,
  UITransform,
  Graphics,
  Label,
  Color,
  Sprite,
  SpriteFrame,
  Rect,
  Texture2D,
  resources,
  Vec3,
  HorizontalTextAlignment,
  VerticalTextAlignment,
  Layers,
  tween,
  Tween,
  UIOpacity,
} from 'cc';
import { pocketsFor } from '../../src/core.mjs';
import { guidePath } from '../../src/aim.mjs';
import { worldToSeat } from '../../src/friends-core.mjs';

export const ink = '#502811',
  muted = '#685039',
  gold = '#ae5714';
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

const icons = ['table', 'trophy', 'people', 'house', 'target', 'gear', 'coin', 'avatar', 'disks'];
const skins = ['flame', 'aqua', 'peach', 'lilac', 'mint', 'honey', 'walnut', 'parchment'];

export class TableView {
  layer: Node;
  targets: Target[] = [];
  h = 780;
  width = 390;
  wide = false;
  scale = 1;
  board = { x: 0, y: 0, size: 0 };
  private frames = new Map<string, SpriteFrame>();
  private waiting: { sprite: Sprite; key: string }[] = [];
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
    for (const key of ['board', 'keyart', 'courtyard', 'club-ui']) {
      resources.load(key + '/texture', Texture2D, (error, texture) => {
        if (error || !this.layer.isValid) return;
        const frame = (name: string, clip?: Rect) => {
          const f = new SpriteFrame();
          f.texture = texture;
          if (clip) f.rect = clip;
          this.frames.set(name, f);
        };
        if (key === 'club-ui') {
          icons.forEach((name, i) =>
            frame(name, new Rect((i % 3) * 192, Math.floor(i / 3) * 192, 192, 192)),
          );
          skins.forEach((name, i) => frame(name, new Rect(2, 578 + i * 120, 572, 116)));
        } else if (key === 'keyart') {
          frame('hero', new Rect(0, 0, texture.width, 904));
          frame('leaves', new Rect(0, 904, texture.width, texture.height - 904));
        } else {
          frame(key);
          if (key === 'courtyard')
            frame(
              'courtyard-wide',
              new Rect(0, texture.height * 0.17, texture.width, texture.width * 0.55),
            );
        }
        this.waiting = this.waiting.filter(({ sprite, key: name }) => {
          if (!sprite.isValid) return false;
          const ready = this.frames.get(name);
          if (!ready) return true;
          sprite.spriteFrame = ready;
          return false;
        });
      });
    }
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
  clear(screen: string) {
    for (const child of [...this.layer.children]) {
      child.removeFromParent();
      child.destroy();
    }
    this.targets = [];
    this.knob = null;
    this.surface = null;
    this.inkLayer = null;
    this.waiting = [];
    this.rangeNodes.clear();
    this.cancelNode = null;
    this.heldButton = null;
    const g = node(this.layer, '球房背景').addComponent(Graphics);
    rect(g, -1600, -1200, 3900, 3300, '#063b35');
    if (screen === 'home') {
      const horizon = this.h * 0.54;
      this.art('hero', 0, 0, this.width, horizon);
      this.art('leaves', 0, horizon - 0.5, this.width, this.h - horizon + 1);
    } else {
      const bg = this.art(this.wide ? 'courtyard-wide' : 'courtyard', 0, 0, this.width, this.h);
      bg.color = color(this.wide ? '#7c9691' : '#a2b3a2');
      if (screen !== 'play') {
        const shade = node(this.layer, '菜单衬底').addComponent(Graphics);
        rect(shade, 12, 77, this.width - 24, this.h - 96, '#073c39c9', 17);
        line(shade, 29, 80, this.width - 29, 80, 1, '#e6c17494');
      }
    }
  }
  private applyArt(sprite: Sprite, key: string) {
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    const frame = this.frames.get(key);
    if (frame) sprite.spriteFrame = frame;
    else this.waiting.push({ sprite, key });
  }
  art(key: string, x: number, y: number, w: number, h: number, parent = this.layer) {
    const sp = node(parent, key, x + w / 2, y + h / 2, w, h).addComponent(Sprite);
    this.applyArt(sp, key);
    return sp;
  }
  private emblem(key: string, x: number, y: number, size: number, parent = this.layer) {
    return this.art(key, x - size / 2, y - size / 2, size, size, parent);
  }
  homeBar(balance: number, cleared: number, stars: number, settings: () => void) {
    const g = node(this.layer, '棋友状态').addComponent(Graphics);
    rect(g, 15, 8, 125, 38, '#15392be5', 19);
    rect(g, 147, 12, 81, 32, '#80512d', 16);
    rect(g, 149, 14, 77, 28, '#24342a', 14);
    rect(g, 234, 12, 96, 32, '#583315', 16);
    rect(g, 236, 14, 92, 28, '#24342a', 14);
    this.emblem('avatar', 32, 29, 50);
    this.text('棋社棋手', 62, 6, 120, 22, 17, '#fff2c8', true);
    this.text('已通关 ' + cleared + ' / 120', 62, 27, 116, 15, 12, '#ffe3a0', true);
    this.emblem('trophy', 162, 28, 28);
    this.text(String(stars), 176, 13, 48, 29, 16, '#ffdf88');
    this.emblem('coin', 248, 28, 30);
    this.text(String(balance), 263, 13, 63, 29, 18, '#ffe4a7');
    this.settingsButton(337, 4, settings);
  }
  homeNav(entries: { title: string; icon: string; action?: () => void }[]) {
    const y = this.h - 58;
    this.art('walnut', 0, y, 390, 58);
    entries.forEach(({ title, icon, action }, i) => {
      const x = 14 + i * 91,
        group = node(this.layer, title);
      this.emblem(icon, x + 45, y + 17, 32, group);
      if (i === 0) this.art('honey', x + 13, y + 32, 64, 21, group);
      this.text(title, x, y + 30, 90, 24, 15, i === 0 ? ink : '#fff0c9', false, group);
      if (action)
        this.targets.push({ name: '导航 · ' + title, x, y, w: 90, h: 56, fn: action, group });
    });
  }
  homeAction(
    name: string,
    skin: string,
    icon: string,
    x: number,
    y: number,
    w: number,
    h: number,
    fn: () => void,
    caption = name,
  ) {
    const group = node(this.layer, name);
    this.art(skin, x, y, w, h, group);
    const large = skin === 'flame' || skin === 'aqua';
    if (large) {
      const circleX = x + w * 0.275,
        cy = y + h / 2;
      const stamp = node(group, '按钮徽章').addComponent(Graphics);
      const radius = Math.min(19, h * 0.3);
      circle(stamp, circleX, cy, radius + 1, skin === 'flame' ? '#ffe694' : '#8af4e5');
      circle(stamp, circleX, cy, radius, skin === 'flame' ? '#b3500b' : '#087484');
      this.text(
        skin === 'flame' ? '▶' : '∞',
        circleX - radius,
        cy - radius - 1,
        radius * 2,
        radius * 2,
        skin === 'flame' ? 23 : 31,
        '#fff5d3',
        false,
        group,
      );
      const label = this.text(
        caption,
        x + w * 0.35,
        y - 1,
        w * 0.45,
        h,
        skin === 'flame' ? 30 : 27,
        '#fff4ce',
        false,
        group,
      );
      label.enableOutline = true;
      label.outlineColor = color(skin === 'flame' ? '#9b390b' : '#09616a');
      label.outlineWidth = 2;
    } else {
      const sz = Math.min(w > 200 ? 64 : 55, h);
      this.emblem(icon, x + sz * 0.6, y + h / 2, sz, group);
      if (w > 200) this.emblem('disks', x + w - 33, y + h * 0.54, 49, group);
      this.text(
        caption,
        x + sz + 4,
        y,
        w - sz - (w > 200 ? 66 : 12),
        h,
        w > 200 ? 23 : 19,
        ink,
        w < 200,
        group,
      );
      if (w < 200) this.text('›', x + w - 19, y, 17, h, 22, '#ab7347', false, group);
    }
    this.targets.push({ name, x, y, w, h, fn, group });
  }
  private outgoing: Node | null = null;
  get transitioning() {
    return !!this.outgoing?.isValid;
  }
  prepareTransition(reduced: boolean) {
    if (this.outgoing?.isValid) {
      this.outgoing.removeFromParent();
      this.outgoing.destroy();
    }
    this.outgoing = null;
    if (reduced || !this.layer.children.length) return;
    const old = this.layer;
    this.outgoing = old;
    this.layer = node(this.host, 'Club');
    old.setSiblingIndex(this.host.children.length - 1);
    // Only the outgoing page animates. New controls stay at their final hit coordinates.
    const fade = old.getComponent(UIOpacity) || old.addComponent(UIOpacity);
    tween(fade)
      .to(0.34, { opacity: 0 }, { easing: 'sineInOut' })
      .call(() => {
        if (this.outgoing === old) this.outgoing = null;
        if (old.isValid) old.destroy();
      })
      .start();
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
    const panel = this.art(fn ? 'honey' : 'peach', x, y, w, h);
    if (!fn) panel.color = color('#bfc5bc');
    this.text(
      String(index + 1).padStart(2, '0') + '   ' + l.title,
      x + 3,
      y + 3,
      w - 6,
      27,
      16,
      fn ? '#18382d' : '#566459',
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
    this.applyArt(sprite, 'board');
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
      fn ? '#90551e' : '#566459',
    );
    this.text(l.shots + ' 杆', bx + size + 2, by + 31, w - size - 14, 34, 14, '#18382d');
    if (fn) this.targets.push({ x, y, w, h, fn, name: index + 1 + '   ' + l.title });
  }
  slider(x: number, y: number, w: number, h: number) {
    this.art('parchment', x, y, w, h);
    const g = node(this.layer, '铜制摆位轨道').addComponent(Graphics);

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
    l.isBold = size >= 17;
    l.lineHeight = size + 5;
    const feltColor = c === ink ? '#fff5db' : c === muted ? '#c9dacf' : c === gold ? '#f0c77e' : c;
    l.color = color(parent === this.layer ? feltColor : c);
    if (parent === this.layer && (c === ink || c === muted || c === gold)) {
      l.enableOutline = true;
      l.outlineWidth = 1.4;
      l.outlineColor = color('#12352b');
    }
    l.overflow = Label.Overflow.SHRINK;
    l.enableWrapText = true;
    l.horizontalAlign = left ? HorizontalTextAlignment.LEFT : HorizontalTextAlignment.CENTER;
    l.verticalAlign = VerticalTextAlignment.CENTER;
    return l;
  }
  ruleHint(value: string, x: number, y: number, w: number, h: number) {
    const g = node(this.layer, '棋桌规则').addComponent(Graphics);
    rect(g, x, y, w, h, '#05372fe0', 11);
    this.text(value, x + 9, y + 1, w - 18, h - 2, 15, '#fff3ce', true);
  }
  header(title: string, hint: string, back?: () => void) {
    if (back) this.button('‹', 16, 26, 46, 46, back);
    this.art('walnut', back ? 68 : 22, 13, back ? 307 : 346, 62);
    this.text(title, back ? 89 : 42, 17, back ? 266 : 306, 51, 26, '#ffe3a1');
    this.text(hint, 22, 78, 347, 49, 16, muted, true);
  }
  private glyph(parent: Node, id: string, x: number, y: number, scale = 1) {
    const icon = node(parent, id, x, y);
    icon.setScale(scale, scale, 1);
    const g = icon.addComponent(Graphics);
    const bar = (a: number, b: number, c: number, d: number, t = 3) => line(g, a, b, c, d, t, ink);
    if (id.startsWith('settings-')) {
      ring(g, 0, 0, 10, 2, ink);
      if (id.endsWith('-on')) {
        bar(-5, 0, -1, 4);
        bar(-1, 4, 6, -5);
      } else bar(-5, 0, 5, 0);
    } else if (id === 'settings') {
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
    } else if (id === 'trophy') {
      bar(-8, -8, 8, -8);
      bar(-8, -8, -6, 2);
      bar(-6, 2, 0, 5);
      bar(0, 5, 6, 2);
      bar(6, 2, 8, -8);
      bar(0, 5, 0, 10);
      bar(-5, 10, 5, 10);
    } else if (id === 'chat') {
      rect(g, -11, -9, 22, 15, ink, 4);
      bar(-6, 4, -6, 10);
      bar(-6, 10, 0, 5);
      for (const px of [-5, 0, 5]) circle(g, px, -2, 1.3, '#fff1ca');
    } else if (id === 'club') {
      bar(-10, -1, 0, -9);
      bar(0, -9, 10, -1);
      bar(-7, -1, -7, 8);
      bar(7, -1, 7, 8);
      bar(-7, 8, 7, 8);
    } else if (id === 'infinity') {
      ring(g, -5, 0, 6, 2.6, ink);
      ring(g, 5, 0, 6, 2.6, ink);
    } else if (id.startsWith('haptics')) {
      rect(g, -5, -9, 10, 18, ink, 2);
      if (id.endsWith('-on')) {
        bar(-9, -5, -10, 4, 2);
        bar(9, -5, 10, 4, 2);
      }
    } else if (id.startsWith('motion')) {
      circle(g, 4, 0, 6, ink);
      if (id.endsWith('-off')) {
        bar(-11, -4, -3, -4, 2);
        bar(-9, 3, -4, 3, 2);
      } else bar(-8, -6, -8, 6, 3);
    } else if (id.startsWith('guide')) {
      ring(g, -6, 5, 4, 2, ink);
      if (id.endsWith('-on')) {
        bar(-2, 1, 9, -8, 2);
        bar(4, -8, 9, -8, 2);
      } else {
        bar(4, -6, 10, 0, 2);
        bar(4, 0, 10, -6, 2);
      }
    } else if (id.startsWith('sound')) {
      rect(g, -10, -4, 5, 8, ink, 1);
      bar(-5, -4, 1, -9);
      bar(1, -9, 1, 9);
      bar(1, 9, -5, 4);
      if (id.endsWith('-off')) {
        bar(5, -3, 11, 3, 2);
        bar(5, 3, 11, -3, 2);
      } else {
        bar(6, -5, 9, 0);
        bar(9, 0, 6, 5);
      }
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
    if (id === 'settings') this.emblem('gear', x + 23, y + 22, 45, group);
    else {
      circle(g, x + 23, y + 23, 20, '#633512');
      circle(g, x + 23, y + 21, 19, '#ffc55e');
      circle(g, x + 23, y + 21, 16, '#ffe8a1');
      this.glyph(group, id, x + 22, y + 21);
    }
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
    const group = node(this.layer, title);
    const motif =
      symbol ??
      (/规则/.test(title)
        ? 'book'
        : /调试|控制台|接口|灵敏|引导线/.test(title)
          ? 5
          : /挑战|奖|关卡/.test(title)
            ? 1
            : /商城|装扮|会所/.test(title)
              ? 3
              : /签到|棋票/.test(title)
                ? 6
                : /好友|大厅|联机|通讯|邀请|留言/.test(title)
                  ? 2
                  : /机关|冰|流沙|练习/.test(title)
                    ? 4
                    : 0);
    const skin = accent
      ? 'flame'
      : motif === 1
        ? 'lilac'
        : motif === 2
          ? 'mint'
          : motif === 3 || motif === 6
            ? 'honey'
            : 'peach';
    const plate = this.art(skin, x, y, w, h, group);
    if (!fn) plate.color = color('#b4b6b0');
    const hasIcon = w >= 125 && !title.includes('页') && !accent;
    const size = Math.min(h - 6, detail ? 51 : 41);
    if (hasIcon) {
      if (typeof motif === 'number')
        this.emblem(icons[motif], x + size / 2 + 8, y + h / 2, size, group);
      else this.glyph(group, motif, x + 25, y + h / 2);
    }
    const pad = hasIcon ? size + 15 : 7,
      fg = accent ? '#fff3c5' : fn ? ink : '#575b51';
    if (detail) {
      this.text(caption, x + pad, y + 3, w - pad - 8, 28, 19, fg, true, group);
      this.text(
        detail,
        x + pad,
        y + 29,
        w - pad - 9,
        h - 31,
        14,
        accent ? '#fff4d9' : muted,
        true,
        group,
      );
    } else {
      const titleLabel = this.text(caption, x + pad, y, w - pad - 6, h, 18, fg, hasIcon, group);
      if (accent) {
        titleLabel.enableOutline = true;
        titleLabel.outlineColor = color('#984217');
        titleLabel.outlineWidth = 1.5;
      }
    }
    if (fn) this.targets.push({ name: title, x, y, w, h, fn, group });
  }
  toggle(title: string, id: string, y: number, on: boolean, fn: (() => void) | null, name: string) {
    const group = node(this.layer, name);
    this.art(on ? 'mint' : 'peach', 22, y, 346, 48, group);
    const g = node(group, '状态滑块').addComponent(Graphics);
    this.glyph(group, id === 'video' ? id : id + (on ? '-on' : '-off'), 48, y + 24);
    this.text(title, 74, y, 201, 48, 18, ink, true, group);
    rect(g, 305, y + 12, 46, 24, on ? '#287458' : '#687770', 12);
    circle(g, on ? 339 : 317, y + 24, 9, '#fff8e5');
    if (on) {
      line(g, 335, y + 24, 338, y + 27, 1.7, ink);
      line(g, 338, y + 27, 343, y + 21, 1.7, ink);
    } else line(g, 313, y + 24, 321, y + 24, 1.7, ink);
    if (fn) this.targets.push({ name, x: 22, y, w: 346, h: 48, fn, group });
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
    this.art('parchment', x, y, w, 74);
    const g = node(this.layer, title).addComponent(Graphics);
    this.text(title, x + 15, y + 5, w - 100, 28, 18, '#18382d', true);
    const label = this.text('', x + w - 76, y + 5, 64, 28, 17, '#506154');
    line(g, x + 18, y + 50, x + w - 18, y + 50, 6, '#79bdaa');
    const knob = node(this.layer, title + '旋钮'),
      dot = knob.addComponent(Graphics);
    circle(dot, 0, 0, 11, ink);
    circle(dot, 0, -1, 8, '#e8b970');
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
    const zone = node(this.layer, '取消击球');
    this.art('lilac', x, y, w, h, zone);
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
    this.applyArt(sprite, 'board');
    sprite.color = color(dark ? '#cc9875' : '#ffffff');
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
      circle(g, px, py, r + 4, '#f4c16d');
      circle(g, px, py, r + 1, '#663819');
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
      circle(g, x + 2, y + 5, r + 2, '#88572c');
      circle(g, x, y, r, rim);
      circle(g, x, y - 2, r - 2, face);
      ring(g, x, y - 2, r - 2, 1.6, edge);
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
      const drawPath = (disk: any, vx: number, vy: number, percent: number, object: boolean) => {
        const path = guidePath(game, disk, vx, vy, percent, object ? 56 : 65);
        if (!path) return null;
        const from = worldToSeat(disk, seat),
          tip = worldToSeat(path.tip, seat);
        const len = Math.hypot(tip.x - from.x, tip.y - from.y);
        const tint = object ? '#a33224' : '#1a5d58';
        // Start at the visible rim. A dot at the exact endpoint survives any dash spacing.
        if (len > disk.r) {
          const ux = (tip.x - from.x) / len,
            uy = (tip.y - from.y) / len;
          for (let d = disk.r; d < len; d += object ? 20 : 16) {
            const end = Math.min(d + (object ? 13 : 6), len);
            line(
              g,
              from.x + ux * d,
              from.y + uy * d,
              from.x + ux * end,
              from.y + uy * end,
              4.2,
              tint,
            );
          }
        }
        if (path.contact) {
          const p = worldToSeat(path.contact, seat);
          line(g, tip.x, tip.y, p.x, p.y, 3.3, tint);
          circle(g, p.x, p.y, 4, tint);
        } else circle(g, tip.x, tip.y, 3.5, tint);
        return path;
      };
      const path = drawPath(s, aim.dx, aim.dy, cueLength, false);
      if (guide && path?.hit && game.coins.includes(path.hit) && !path.hit.ice)
        drawPath(path.hit, path.nx, path.ny, objectLength, true);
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
