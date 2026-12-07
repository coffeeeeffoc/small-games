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
} from 'cc';
import { pocketsFor, aimPreview } from '../../src/core.mjs';
import { worldToSeat } from '../../src/friends-core.mjs';

export const ink = '#f4e7c8',
  muted = '#b2c9b7',
  gold = '#e2b876';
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
type Target = { x: number; y: number; w: number; h: number; fn: () => void; name: string };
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
  private felt: SpriteFrame | null = null;
  private cloth: Sprite | null = null;
  private surface: Graphics | null = null;
  private inkLayer: Graphics | null = null;
  private knob: Node | null = null;
  constructor(private host: Node) {
    this.layer = node(host, 'Club');
    resources.load('felt/texture', Texture2D, (e, texture) => {
      if (e || !this.layer.isValid) return;
      this.felt = new SpriteFrame();
      this.felt.texture = texture;
      if (this.cloth?.isValid) this.cloth.spriteFrame = this.felt;
    });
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
    const g = node(this.layer, 'Felt').addComponent(Graphics);
    rect(g, -1500, -1000, 3400, 3000, '#102e2b');
    rect(g, 0, 0, this.width, this.h, '#123730');
    const panel = node(this.layer, '织纹桌毡', this.width / 2, this.h / 2, this.width, this.h);
    this.cloth = panel.addComponent(Sprite);
    this.cloth.sizeMode = Sprite.SizeMode.CUSTOM;
    if (this.felt) this.cloth.spriteFrame = this.felt;
  }
  plaque() {
    const g = node(this.layer, '铜色题签').addComponent(Graphics);
    rect(g, 44, 30, 302, 70, '#081e19', 10);
    rect(g, 47, 33, 296, 64, '#93713e', 9);
    rect(g, 49, 35, 292, 60, '#1b3930', 8);
    for (const x of [61, 329]) {
      circle(g, x, 65, 3, '#dbc188');
      line(g, x - 2, 65, x + 2, 65, 0.8, '#6f5633');
    }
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
    rect(g, x, y + 3, w, h, '#0a2019', 8);
    rect(g, x, y, w, h, '#816543', 8);
    rect(g, x + 2, y + 2, w - 4, h - 4, fn ? '#453426' : '#322e26', 7);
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
    rect(g, x, y + 2, w, h, '#0f2c24', h / 2);
    rect(g, x + 1, y + 1, w - 2, h - 2, '#736548', h / 2);
    rect(g, x + 2, y + 2, w - 4, h - 4, '#183e32', h / 2);
    line(g, x + 15, y + h / 2, x + w - 15, y + h / 2, 2, '#887856');
    for (let i = 0; i <= 20; i++) {
      const cx = x + 17 + (i * (w - 34)) / 20;
      line(g, cx, y + h / 2 - 3, cx, y + h / 2 + (i % 5 ? 4 : 7), 1, '#a58d60');
    }
    this.knob = node(this.layer, '摆位旋钮', 0, y + h / 2);
    const dot = this.knob.addComponent(Graphics);
    circle(dot, 0, 1, 14, '#382d1c');
    circle(dot, 0, 0, 12, '#d8ae65');
    ring(dot, 0, 0, 9, 1, '#f8daa1');
    line(dot, 0, -5, 0, 5, 2, '#846037');
    this.targets.push({ x, y, w, h, fn: () => {}, name: '底 线 摆 位' });
  }
  slideKnob(position: number) {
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
  ) {
    const n = node(this.layer, title.slice(0, 28), x + w / 2, y + h / 2, w, h);
    const l = n.addComponent(Label);
    l.string = title;
    l.fontSize = size;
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
  button(
    title: string,
    x: number,
    y: number,
    w: number,
    h: number,
    fn: (() => void) | null,
    accent = false,
    detail = '',
  ) {
    const g = node(this.layer, title + ' / 底板').addComponent(Graphics);
    rect(g, x, y + 3, w, h, '#0b2622', 10);
    rect(g, x, y, w, h, fn ? (accent ? '#e2b876' : '#285147') : '#294038', 10);
    if (accent) {
      rect(g, x + 2, y + 2, w - 4, h - 4, '#ab8248', 9);
      rect(g, x + 4, y + 4, w - 8, h - 8, '#dbb477', 8);
      rect(g, x + 12, y + 5, w - 24, 1, '#ffe4ac');
    }
    const fg = fn ? (accent ? '#29291e' : ink) : '#91a497';
    if (detail) {
      this.text(title, x + 14, y + 5, w - 28, 28, 19, fg, true);
      this.text(detail, x + 14, y + 32, w - 28, h - 34, 14, accent ? '#594d32' : muted, true);
    } else this.text(title, x + 4, y + 2, w - 8, h - 4, 18, fg);
    if (fn) this.targets.push({ x, y, w, h, fn, name: title });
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
  pieces(game: any, seat: number, aim: any, equipped: any, effects: any[]) {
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
              c.kind === 'black' ? ink : '#422b23',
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
    if (aim?.power > 0) {
      const start = worldToSeat(game.striker, seat),
        ray = aimPreview(game, aim.dx, aim.dy);
      if (ray) {
        const end = worldToSeat(ray, seat);
        const dist = Math.hypot(end.x - start.x, end.y - start.y);
        for (let t = 26; t < dist; t += 17)
          circle(
            g,
            start.x + ((end.x - start.x) * t) / dist,
            start.y + ((end.y - start.y) * t) / dist,
            3,
            '#fff7d5',
          );
        ring(g, end.x, end.y, game.striker.r, 2, '#fff2cc');
        if (ray.hit) {
          const hit = worldToSeat(ray.hit, seat),
            dx = hit.x - end.x,
            dy = hit.y - end.y,
            L = Math.hypot(dx, dy) || 1;
          line(g, hit.x, hit.y, hit.x + (dx / L) * 67, hit.y + (dy / L) * 67, 5, '#247882');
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
