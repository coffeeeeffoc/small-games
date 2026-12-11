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
import { aimFrame } from '../../src/aim.mjs';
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
export function rect(g: Graphics, x: number, y: number, w: number, h: number, fill: string, r = 0) {
  g.fillColor = color(fill);
  if (r) g.roundRect(x, -y - h, w, h, r);
  else g.rect(x, -y - h, w, h);
  g.fill();
}
export function circle(g: Graphics, x: number, y: number, r: number, fill: string) {
  g.fillColor = color(fill);
  g.circle(x, -y, r);
  g.fill();
}
export function ring(g: Graphics, x: number, y: number, r: number, t: number, c: string) {
  g.lineWidth = t;
  g.strokeColor = color(c);
  g.circle(x, -y, r);
  g.stroke();
}
export function line(g: Graphics, x: number, y: number, ex: number, ey: number, t: number, c: string) {
  g.lineWidth = t;
  g.strokeColor = color(c);
  g.moveTo(x, -y);
  g.lineTo(ex, -ey);
  g.stroke();
}
export function coinInlay(g: Graphics, id: string, x: number, y: number, r: number, edge: string) {
  const trim = id === 'jade' ? '#499f8a' : id === 'plum-rim' ? '#a44962' : edge;
  ring(g, x, y, r * .72, 1.6, trim);
  if (id === 'plum-rim') for (let i = 0; i < 5; i++) {
    const a = i * 2 * Math.PI / 5;
    circle(g, x + r*.72*Math.cos(a), y + r*.72*Math.sin(a), r*.1, trim);
  }
}
export function impactSpark(g: Graphics, id: string, x: number, y: number, r: number, alpha = 'ff') {
  const ice = id === 'ice-spark', count = ice ? 4 : 6;
  for (let i = 0; i < count; i++) {
    const a = i * 2 * Math.PI / count + (ice ? Math.PI/4 : 0);
    const dx = Math.cos(a), dy = Math.sin(a);
    if (ice) {
      const cx = x + r*dx, cy = -y + r*dy;
      g.fillColor = color('#87dcff' + alpha);
      g.moveTo(cx + dx*7, cy + dy*7); g.lineTo(cx - dy*3, cy + dx*3);
      g.lineTo(cx - dx*7, cy - dy*7); g.lineTo(cx + dy*3, cy - dx*3);
      g.close(); g.fill();
    } else line(g, x + dx*r, y + dy*r, x + dx*(r+8), y + dy*(r+8), 3, '#ffd574' + alpha);
  }
}
export type Target = {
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

type TurnCue = { seat: number; actor: string; target: string; color: string };
export type TableEffect = {
  type: 'collision' | 'pocket' | 'scratch' | 'ice' | 'queen';
  x: number;
  y: number;
  life: number;
  duration: number;
  strength: number;
};

// Keep the cue dashes at a constant screen proportion as the target moves.
function makeGuide(parent: Node, name: string, tint: string, kind: 'cue' | 'arrow' | 'pull') {
  const root = node(parent, name);
  const body = node(root, '线').addComponent(Graphics);
  const tip = node(root, '端点').addComponent(Graphics);
  if (kind === 'arrow') {
    for (const sign of [-1, 1]) {
      line(tip, -13, sign * 8, 0, 0, 7, '#28534c');
      line(tip, -13, sign * 8, 0, 0, 3.4, tint);
    }
  }
  root.active = false;
  return { root, body, tip: tip.node, kind, tint, drawn: -1 };
}
type GuideStroke = ReturnType<typeof makeGuide>;
function placeGuide(ray: GuideStroke, from: { x: number; y: number }, dx: number, dy: number,
  start: number, end: number) {
  const length = end - start;
  ray.root.active = length > 0;
  if (!ray.root.active) return;
  ray.root.setPosition(from.x + dx * start, -from.y - dy * start);
  ray.root.angle = -Math.atan2(dy, dx) * 180 / Math.PI;
  if (Math.abs(ray.drawn - length) >= 0.5) {
    ray.drawn = length;
    ray.body.clear();
    if (ray.kind === 'cue') {
      for (let x = 0; x < length; x += 22) {
        const to = Math.min(length, x + 14);
        line(ray.body, x, 0, to, 0, 6, '#664a32');
        line(ray.body, x, 0, to, 0, 3.2, ray.tint);
      }
    } else {
      line(ray.body, 0, 0, length, 0, 6, ray.kind === 'arrow' ? '#28534c' : '#79532d');
      line(ray.body, 0, 0, length, 0, 3, ray.tint);
    }
  }
  ray.tip.active = length >= 14;
  ray.tip.setPosition(length, 0);
}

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
  private aimLayer: Graphics | null = null;
  private rays: { cue: GuideStroke; object: GuideStroke; pull: GuideStroke; contact: Node } | null =
    null;
  private knob: Node | null = null;
  private cancelNode: Node | null = null;
  private cancelHighlight: Node | null = null;
  private turnHud: {
    seat: number;
    diagram: Graphics;
    actor: Label;
    target: Label;
    chip: Graphics;
  } | null = null;
  private chargeHud: { root: Node; fills: Node[]; value: number; percent: Label } | null = null;
  private heldButton: Node | null = null;
  private rangeNodes = new Map<
    string,
    { knob: Node; label: Label; x: number; w: number; y: number }
  >();
  cancelZone = { x: 0, y: 0, w: 0, h: 0 };
  knobPosition = 500;
  constructor(private host: Node) {
    this.layer = node(host, 'Club');
    for (const key of ['board', 'crown-court', 'timber', 'modes', 'club-ui']) {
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
        } else if (key === 'modes') {
          for (let i=0;i<8;i++) frame('mode-'+i, new Rect((i%2)*640+2,Math.floor(i/2)*160+3,636,153));
        } else frame(key);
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
  private equipped: Record<string, string> = {};
  clear(screen: string, equipped: Record<string, string> = {}) {
    this.equipped = equipped;
    for (const child of [...this.layer.children]) {
      child.removeFromParent();
      child.destroy();
    }
    this.targets = [];
    this.knob = null;
    this.surface = null;
    this.inkLayer = null;
    this.aimLayer = null;
    this.rays = null;
    this.waiting = [];
    this.rangeNodes.clear();
    this.cancelNode = null;
    this.cancelHighlight = null;
    this.turnHud = null;
    this.chargeHud = null;
    this.heldButton = null;
    const g = node(this.layer, '球房背景').addComponent(Graphics);
    rect(g, -1600, -1200, 3900, 3300, '#40200e');
    const wood = this.art('timber', 0, 0, this.width, this.h);
    wood.color = color('#e0ac84');
    if (screen === 'home') {
      const hero = this.art('crown-court', 0, 0, this.width, this.h);
      if (equipped['首页'] === 'moon-court') hero.color = color('#a3a7df');
      else if (equipped['首页'] === 'amber-court') hero.color = color('#ffbf87');
    } else {
      const trim = node(this.layer, '黄铜镶边').addComponent(Graphics);
      for (const x of [5, this.width - 6]) line(trim, x, 4, x, this.h - 4, 1.4, '#d6a169');
      rect(trim, 7, 3, this.width - 14, this.wide ? 49 : 69, '#56270dc9', 9);
      line(trim, 9, this.wide ? 53 : 73, this.width - 9, this.wide ? 53 : 73, 1.5, '#efbd77');
    }
  }
  brand(y: number) {
    const g = node(this.layer, '桂冠').addComponent(Graphics);
    const cx = this.width / 2;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const a = (17 + i * 9) * Math.PI / 180;
        const x = cx + side * 105 * Math.sin(a), yy = y + 34 * Math.cos(a);
        const leaf = node(this.layer, '金桂叶', x, yy);
        leaf.angle = side * (12 + i * 9);
        const b = leaf.addComponent(Graphics);
        b.fillColor = color(i % 2 ? '#e7a238' : '#ffdc6b');
        b.ellipse(0, 0, 4, 11); b.fill();
      }
    }
    g.fillColor = color('#ffc232');
    g.moveTo(cx - 18, -(y - 23)); g.lineTo(cx - 24, -(y - 39)); g.lineTo(cx - 9, -(y - 33));
    g.lineTo(cx, -(y - 47)); g.lineTo(cx + 10, -(y - 33)); g.lineTo(cx + 24, -(y - 39));
    g.lineTo(cx + 18, -(y - 23)); g.close(); g.fill();
    const title = this.text('克朗棋', cx - 94, y - 32, 188, 62, 48, '#ffdd75');
    title.enableOutline = true; title.outlineWidth = 4; title.outlineColor = color('#71320c');
    rect(g, cx - 66, y + 26, 132, 19, '#a62e17', 7);
    this.text('C R O W N   C H E S S', cx - 65, y + 25, 130, 20, 12, '#fff0bc');
  }
  shortcut(name: string, icon: string, x: number, y: number, fn: () => void) {
    const group = node(this.layer, name);
    const g = group.addComponent(Graphics);
    circle(g, x + 26, y + 24, 22, '#8a481c');
    circle(g, x + 26, y + 22, 21, '#ffe097');
    circle(g, x + 26, y + 22, 18.5, '#ad6225');
    if (icons.includes(icon)) this.emblem(icon, x + 26, y + 21, 40, group);
    else this.glyph(group, icon, x + 26, y + 21);
    rect(g, x, y + 39, 52, 19, '#683315ef', 8);
    this.text(name, x, y + 38, 52, 20, 13, '#fff2cd', false, group);
    this.targets.push({name, x, y, w: 52, h: 58, fn, group});
  }
  modeBanner(index:number,name:string,detail:string,y:number,h:number,fn:() => void) {
    const group=node(this.layer,name);
    this.art('mode-'+index,16,y,358,h,group);
    const title=this.text(name,38,y+3,194,h*.55,24,'#fff4d0',true,group);
    title.enableOutline=true; title.outlineWidth=1.7; title.outlineColor=color('#5d351b');
    const sub=this.text(detail,39,y+h*.51,217,h*.39,15,'#fff8e2',true,group);
    sub.enableOutline=true; sub.outlineWidth=1.2; sub.outlineColor=color('#704319');
    this.targets.push({name,x:16,y,w:358,h,fn,group});
  }
  modeCard(name: string, detail: string, icon: string, tint: string, x: number, y: number,
      w: number, h: number, fn: () => void) {
    const group = node(this.layer, name), g = group.addComponent(Graphics);
    rect(g, x, y + 3, w, h, '#54270f', 12);
    rect(g, x, y, w, h, '#ffd894', 12);
    rect(g, x + 2, y + 2, w - 4, h - 4, tint, 11);
    rect(g, x + 5, y + 4, w - 10, h * .39, '#ffffff23', 9);
    const single = !detail, inset = w < 200 ? 51 : 82;
    this.text(name, x + 13, y + (single ? h * .46 : 2), w - (single ? 25 : inset), single ? h * .5 : h * .55,
      single ? 18 : 22, '#fff9dd', !single, group);
    if (single) this.emblem(icon, x + w/2, y + h*.27, h*.57, group);
    else {
      this.text(detail, x + 14, y + h * .52, w - 24, h * .42, 14, '#fff3dc', true, group);
      this.emblem(icon, x + w - (w < 200 ? 26 : 39), y + (w < 200 ? h*.33 : h/2), Math.min(w < 200 ? 36 : 54,h - 2), group);
    }
    this.targets.push({name,x,y,w,h,fn,group});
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
  sticker(id: string, x: number, y: number, size: number, parent = this.layer) {
    const badge = node(parent, '棋子表情', x + size / 2, y + size / 2);
    badge.setScale(size / 64, size / 64, 1);
    const g = badge.addComponent(Graphics);
    const face = id === 'taunt' ? '#ef8d60' : id === 'praise' ? '#ffcf66' : '#9edcc5';
    circle(g, 0, 2, 24, '#613b29');
    circle(g, 0, -1, 22, face);
    ring(g, 0, -1, 19, 1.4, '#fff0c4');
    for (const side of [-1, 1]) {
      if (id === 'praise') {
        line(g, side * 8 - 3, -3, side * 8, -6, 2.5, ink);
        line(g, side * 8, -6, side * 8 + 3, -3, 2.5, ink);
      } else {
        circle(g, side * 8, -4, 2.5, ink);
        if (id === 'taunt') line(g, side * 13, -11, side * 5, -7, 2.5, ink);
      }
    }
    line(g, -6, 4, -1, 8, 2.4, ink);
    line(g, -1, 8, 7, 4, 2.4, ink);
    if (id === 'praise') {
      for (const side of [-1, 1]) {
        line(g, side * 24, -24, side * 24, -15, 2.5, '#ffe4a4');
        line(g, side * 20, -20, side * 28, -20, 2.5, '#ffe4a4');
      }
    } else if (id === 'hello') {
      circle(g, 21, 1, 6, '#f9d399');
      for (let i = 0; i < 3; i++) line(g, 17 + 3*i, 0, 16 + 4*i, -8, 2.7, '#ffe0aa');
      line(g, 26, -14, 30, -18, 2, '#ffe9af');
    } else {
      line(g, 23, -10, 30, -17, 3, '#efad56');
      line(g, 28, -6, 31, -8, 2, '#ffe8a4');
    }
    return badge;
  }
  portraitMark(avatar: string, frame: string, x: number, y: number, r: number, parent = this.layer) {
    const g = node(parent, '棋手装扮').addComponent(Graphics);
    if (avatar === 'red-queen') {
      circle(g, x, y, r, '#842f25');
      circle(g, x, y, r * .87, '#b94437');
      ring(g, x, y, r * .78, 1.6, '#ffd597');
      this.text('后', x-r, y-r, 2*r, 2*r, r, '#ffe6ae', false, parent);
    } else if (avatar === 'jade-seal') {
      rect(g, x-r, y-r, r*2, r*2, '#cdae6c', 6);
      rect(g, x-r+2, y-r+2, r*2-4, r*2-4, '#24675c', 5);
      this.text('弈', x-r, y-r, 2*r, 2*r, r, '#ffedb6', false, parent);
    }
    if (frame === 'laurel') {
      ring(g, x, y, r, 2, '#f5ca63');
      ring(g, x, y, r-3, 1, '#ffeeb9');
    } else if (frame === 'coral-frame') {
      ring(g, x, y, r, 1.7, '#df8d6b');
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        circle(g, x+r*Math.cos(a), y+r*Math.sin(a), r*.115, '#ee846c');
      }
    }
  }
  homeBar(balance: number | string, cleared: number, stars: number, settings: () => void, player = '棋社棋手') {
    const g = node(this.layer, '棋友状态').addComponent(Graphics);
    rect(g, 15, 8, 125, 38, '#53280ee5', 19);
    rect(g, 147, 12, 81, 32, '#80512d', 16);
    rect(g, 149, 14, 77, 28, '#55290f', 14);
    rect(g, 234, 12, 96, 32, '#583315', 16);
    rect(g, 236, 14, 92, 28, '#55290f', 14);
    this.emblem('avatar', 32, 29, 46);
    this.portraitMark(this.equipped['头像'], this.equipped['装饰'], 32, 29, 23);
    this.text(player, 60, 6, 83, 23, 16, '#fff2c8', true);
    this.text('已通关 ' + cleared + ' / 120', 62, 27, 116, 15, 12, '#ffe3a0', true);
    this.emblem('trophy', 162, 28, 28);
    this.text(String(stars), 176, 13, 48, 29, 16, '#ffdf88');
    this.emblem('coin', 248, 28, 30);
    this.text(String(balance), 263, 13, 63, 29, 18, '#ffe4a7');
    this.settingsButton(337, 4, settings);
  }
  primaryPlate(parent:Node,x:number,y:number,w:number,h:number) {
    const g=node(parent,'鎏金按钮').addComponent(Graphics);
    rect(g,x,y+4,w,h,'#682b0d',h*.36);
    rect(g,x,y,w,h,'#aa5a14',h*.36);
    rect(g,x+1,y+1,w-2,h-4,'#fff2bb',h*.34);
    rect(g,x+3,y+3,w-6,h-8,'#ecab15',h*.32);
    rect(g,x+5,y+4,w-10,h*.52,'#ffd34e',h*.23);
    line(g,x+h*.37,y+5,x+w-h*.37,y+5,1.2,'#fff4bc');
  }
  homeAction(name:string, x:number, y:number, w:number, h:number, fn:() => void) {
    const group=node(this.layer,name);
    this.primaryPlate(group,x,y,w,h);
    this.text('▶',x+w*.13,y,w*.13,h,27,'#6b310a',false,group);
    this.text(name,x+w*.28,y-2,w*.57,h,29,'#562707',false,group);
    this.targets.push({name,x,y,w,h,fn,group});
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
      .to(0.16, { opacity: 0 }, { easing: 'sineOut' })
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
    this.text('限 ' + l.shots + ' 杆', bx + size + 2, by + 29, w - size - 14, 22, 14, '#18382d');
    if (fn) this.text('三星 ≤' + l.par + '杆', bx + size + 2, by + 52, w - size - 14, 22, 13, '#66411a');
    if (fn) this.targets.push({ x, y, w, h, fn, name: index + 1 + '   ' + l.title });
  }
  slider(x: number, y: number, w: number, h: number) {
    this.art('parchment', x, y, w, h);
    const g = node(this.layer, '铜制摆位轨道').addComponent(Graphics);

    line(g, x + 16, y + h / 2, x + w - 16, y + h / 2, 4, '#c07b27');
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
        rail.x + 16 + ((rail.w - 32) * (position - 235)) / 530,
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
    const feltColor = c === ink ? '#fff5db' : c === muted ? '#f4d9af' : c === gold ? '#f0c77e' : c;
    l.color = color(parent === this.layer ? feltColor : c);
    if (parent === this.layer && (c === ink || c === muted || c === gold)) {
      l.enableOutline = true;
      l.outlineWidth = 1.4;
      l.outlineColor = color('#50250d');
    }
    l.overflow = Label.Overflow.SHRINK;
    l.enableWrapText = true;
    l.horizontalAlign = left ? HorizontalTextAlignment.LEFT : HorizontalTextAlignment.CENTER;
    l.verticalAlign = VerticalTextAlignment.CENTER;
    return l;
  }
  ruleHint(value: string, x: number, y: number, w: number, h: number) {
    const g = node(this.layer, '棋桌规则').addComponent(Graphics);
    rect(g, x, y, w, h, '#662f12e0', 11);
    this.text(value, x + 9, y + 1, w - 18, h - 2, 15, '#fff3ce', true);
  }
  shotHud(x: number, y: number, w: number, h: number, rule: string, competitive: boolean) {
    if (competitive) {
      const panel = node(this.layer, '对局席位', x, y);
      const g = panel.addComponent(Graphics);
      const split = Math.floor(w * 0.54);
      rect(g, 0, 0, w, h, '#733814', 12);
      rect(g, split, 3, w - split - 3, h - 6, '#ffe1a0', 9);
      const cy = h / 2;
      this.turnHud = {
        seat: -1,
        diagram: node(panel, '出杆席位图', split + 21, cy).addComponent(Graphics),
        chip: node(panel, '目标棋子', 21, cy).addComponent(Graphics),
        target: this.text('', 39, 0, split - 44, h, 17, '#fff5d7', true, panel),
        actor: this.text('', split + 41, 0, w - split - 47, h, 16, '#492b12', false, panel),
      };
    } else this.ruleHint(rule, x, y, w, h);

    const charge = node(this.layer, '击球力度', x, y);
    const g = charge.addComponent(Graphics);
    rect(g, 0, 0, w, h, '#733814', 12);
    this.text('力度', 8, 0, 47, h, 16, '#ffefce', false, charge);
    const width = w - 130;
    const percent = this.text('', w - 68, 0, 62, h, 19, '#fff4d5', false, charge);
    const bar = node(charge, '蓄力刻度', 58, h / 2 - 8);
    rect(bar.addComponent(Graphics), 0, 0, width, 16, '#916144', 5);
    const fills = ['#65e4c6', '#ffda76', '#ff9b49'].map((tint) => {
      const fill = node(bar, '力度').addComponent(Graphics);
      rect(fill, 0, 0, width, 16, tint, 5);
      line(fill, width - 1, 2, width - 1, 14, 2, '#fff6dd');
      fill.node.active = false;
      return fill.node;
    });
    const ticks = node(bar, '分格').addComponent(Graphics);
    for (let i = 1; i < 10; i++)
      line(ticks, (width * i) / 10, 0, (width * i) / 10, 16, 2, '#62391e');
    this.chargeHud = { root: charge, fills, value: -1, percent };
    charge.active = false;
  }
  showTurn(cue: TurnCue) {
    const hud = this.turnHud;
    if (!hud) return;
    if (hud.seat !== cue.seat) {
      hud.seat = cue.seat;
      const g = hud.diagram;
      g.clear();
      rect(g, -14, -14, 28, 28, '#794624', 6);
      rect(g, -10, -10, 20, 20, '#efd197', 3);
      const dx = [0, 1, 0, -1][cue.seat],
        dy = [1, 0, -1, 0][cue.seat];
      circle(g, dx * 11, dy * 11, 7, '#763d16');
      circle(g, dx * 11, dy * 11, 4, '#ffce50');
    }
    if (hud.actor.string !== cue.actor) hud.actor.string = cue.actor;
    if (hud.target.string === cue.target) return;
    hud.target.string = cue.target;
    const g = hud.chip;
    g.clear();
    if (cue.color) {
      const [rim, face, edge] = faces[cue.color];
      circle(g, 0, 0, 13, '#ffe4a9');
      circle(g, 0, 0, 11.5, rim);
      circle(g, 0, -0.7, 9.5, face);
      ring(g, 0, -0.7, 6, 1.1, edge);
    } else {
      for (const [offset, kind] of [
        [-5, 'black'],
        [5, 'white'],
      ] as const) {
        circle(g, offset, 0, 8.5, '#ffe4a9');
        circle(g, offset, 0, 7, faces[kind][1]);
      }
    }
  }
  private showCharge(gesture: any) {
    const hud = this.chargeHud;
    if (!hud) return;
    hud.root.active = !!gesture;
    if (!gesture) return;
    const power = gesture.cancelReady ? 0 : gesture.shot.power;
    const value = gesture.cancelReady ? '撤杆' : Math.round(power * 100) + '%';
    if (hud.percent.string !== value) hud.percent.string = value;
    if (hud.value === power) return;
    hud.value = power;
    const selected = power < 0.5 ? 0 : power < 0.8 ? 1 : 2;
    hud.fills.forEach((fill, i) => {
      fill.active = power > 0 && i === selected;
      if (fill.active) fill.setScale(power, 1, 1);
    });
  }
  header(title: string, hint: string, back?: () => void) {
    if (back) this.button('‹', 16, 26, 46, 46, back);
    this.text(title, 65, 15, this.width-130, 54, 25, '#fff0ce');
    this.text(hint, 22, 78, 347, 49, 16, muted, true);
  }
  glyph(parent: Node, id: string, x: number, y: number, scale = 1) {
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
    } else if (id === 'mail') {
      rect(g, -11, -8, 22, 16, ink, 2);
      line(g, -9, -6, 0, 1, 1.8, '#ffe4af');
      line(g, 0, 1, 9, -6, 1.8, '#ffe4af');
    } else if (id === 'bulletin') {
      bar(-8, -4, -3, -4); bar(-8, 3, -3, 3);
      bar(-3, -4, 9, -9); bar(-3, 3, 9, 8); bar(9, -9, 9, 8);
      bar(-8, -4, -8, 3); bar(-6, 3, -4, 10);
    } else if (id === 'online' || id === 'friend') {
      circle(g, -3, -6, 4, ink);
      rect(g, -11, 0, 16, 9, ink, 4);
      if (id === 'online') {
        circle(g, 7, -5, 3, ink); rect(g, 6, 1, 6, 7, ink, 3);
      } else { bar(9, -1, 9, 7, 2); bar(5, 3, 13, 3, 2); }
    } else if (id === 'close') {
      bar(-6, -6, 6, 6, 2.7); bar(6, -6, -6, 6, 2.7);
    } else if (id === 'refresh') {
      g.strokeColor = color(ink); g.lineWidth = 2.4;
      g.arc(0, 0, 8, 0.6, Math.PI * 1.93, false); g.stroke();
      bar(8, -6, 8, 0, 2); bar(8, 0, 2.5, -1, 2);
    } else if (id === 'sticker') {
      ring(g, 0, 0, 9, 2, ink); circle(g, -3, -2, 1.5, ink); circle(g, 3, -2, 1.5, ink);
      bar(-4, 3, 0, 5, 1.8); bar(0, 5, 4, 3, 1.8);
    } else if (id === 'invite') {
      circle(g, -5, 5, 5.5, ink); ring(g, 5, -5, 5, 2, ink);
      bar(-1, 1, 1, -1, 2);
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
  resultCard(
    result: {
      title: string;
      mode: string;
      detail: string;
      icon: string;
      stats: { label: string; value: string }[];
      stars: number | null;
      reward: string;
    },
    replay: string,
    again: () => void,
    exit: () => void,
    bonus: (() => void) | null,
    next: (() => void) | null,
  ) {
    const wide = this.wide;
    const cardW = wide ? 674 : 350;
    const colW = wide ? 310 : cardW - 36;
    const rows = Math.ceil(result.stats.length / 2);
    const statsH = rows * 61 - 7;
    const rewardH = result.reward ? 46 : 0;
    const heroH = (wide ? 162 : 186) + (result.detail ? 43 : 0) + (result.stars !== null ? 32 : 0);
    const bodyH = statsH + rewardH + 125 + (bonus ? 54 : 0);
    const cardH = wide ? Math.max(heroH, bodyH) + 36 : heroH + bodyH + 28;
    const x = (this.width - cardW) / 2,
      y = (this.h - cardH) / 2;
    const panel = node(this.layer, '结算记分牌').addComponent(Graphics);
    rect(panel, x, y + 4, cardW, cardH, '#102d24', 23);
    rect(panel, x, y, cardW, cardH, '#b99155', 23);
    rect(panel, x + 2, y + 2, cardW - 4, cardH - 4, '#88451e', 21);
    for (const px of [x + 13, x + cardW - 13])
      for (const py of [y + 14, y + cardH - 14]) circle(panel, px, py, 2, '#cda466');

    const heroW = wide ? cardW - colW - 43 : cardW;
    const cx = x + heroW / 2;
    const heroY = wide ? y + (cardH - heroH) / 2 : y + 5;
    const artSize = wide ? 74 : 94;
    const artY = heroY + 12;
    circle(panel, cx, artY + artSize / 2, artSize / 2, '#ac5824');
    ring(panel, cx, artY + artSize / 2, artSize / 2, 1.4, '#c3995d');
    this.art(result.icon, cx - artSize / 2, artY, artSize, artSize);
    const modeY = artY + artSize + 4;
    this.text(result.mode, cx - heroW / 2 + 12, modeY, heroW - 24, 24, 16, '#e5c890');
    const titleY = modeY + 23;
    rect(panel, cx - heroW * .39, titleY + 3, heroW * .78, 45, '#ffcf73', 13);
    rect(panel, cx - heroW * .39 + 2, titleY + 5, heroW * .78 - 4, 41, '#a7341b', 12);
    this.text(result.title, cx - heroW * .37, titleY, heroW * .74, 50, 33, '#ffe69b');
    if (result.stars !== null) {
      for (let i = 0; i < 3; i++) {
        this.text(
          i < result.stars ? '★' : '☆',
          cx - 55 + 37 * i,
          titleY + 48,
          36,
          32,
          26,
          i < result.stars ? '#ffcf69' : '#a8b9a6',
        );
      }
    }
    if (result.detail)
      this.text(
        result.detail,
        cx - heroW / 2 + 22,
        titleY + 49 + (result.stars !== null ? 32 : 0),
        heroW - 44,
        39,
        16,
        '#fff1d0',
      );

    const colX = wide ? x + cardW - colW - 19 : x + 18;
    const bodyY = wide ? y + (cardH - bodyH) / 2 : y + heroH + 10;
    if (wide) line(panel, colX - 15, y + 26, colX - 15, y + cardH - 26, 1, '#64826c');
    const tileW = (colW - 8) / 2;
    result.stats.forEach((stat, i) => {
      const tx = colX + (i % 2) * (tileW + 8),
        ty = bodyY + Math.floor(i / 2) * 61;
      rect(panel, tx, ty, tileW, 54, '#ffebc6', 8);
      this.text(stat.label, tx + 6, ty + 3, tileW - 12, 20, 14, '#88572f');
      this.text(stat.value, tx + 5, ty + 22, tileW - 10, 28, 21, '#552c14');
    });
    let actionY = bodyY + statsH + 8;
    if (result.reward) {
      this.art('coin', colX + 4, actionY + 4, 32, 32);
      this.text(result.reward, colX + 42, actionY, colW - 48, 41, 16, '#ffe0a2', true);
      actionY += rewardH;
    }
    if (bonus) {
      this.button(
        '额外 10 金币',
        colX,
        actionY,
        colW,
        49,
        bonus,
        false,
        '',
        'video',
        '看视频再领 10 金币',
      );
      actionY += 54;
    }
    this.button(next ? '挑战下一关' : replay, colX, actionY, colW, 55, next ?? again, true);
    const secondaryW = next ? (colW - 8) / 2 : colW;
    if (next) this.button('再练本关', colX, actionY + 60, secondaryW, 53, again);
    this.button('回到会所', colX + colW - secondaryW, actionY + 60, secondaryW, 53, exit, false, '', 3);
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
              : /签到|金币/.test(title)
                ? 6
                : /好友|大厅|联机|通讯|邀请|留言/.test(title)
                  ? 2
                  : /机关|冰|流沙|练习/.test(title)
                    ? 4
                    : 0);
    if (accent && fn) this.primaryPlate(group,x,y,w,h);
    else {
      const plate = this.art('parchment',x,y,w,h,group);
      if (!fn) plate.color = color('#bcb6a8');
    }
    const hasIcon = w >= 125 && !title.includes('页') && !accent;
    const size = Math.min(h - 6, detail ? 51 : 41);
    if (hasIcon) {
      if (typeof motif === 'number')
        this.emblem(icons[motif], x + size / 2 + 8, y + h / 2, size, group);
      else this.glyph(group, motif, x + 25, y + h / 2);
    }
    const pad = hasIcon ? size + 15 : 7,
      fg = accent ? '#512805' : fn ? ink : '#575b51';
    if (detail) {
      this.text(caption, x + pad, y + 3, w - pad - 8, 28, 19, fg, true, group);
      this.text(
        detail,
        x + pad,
        y + 29,
        w - pad - 9,
        h - 31,
        14,
        accent ? '#74411b' : muted,
        true,
        group,
      );
    } else {
      const titleLabel = this.text(caption, x + pad, y, w - pad - 6, h, 18, fg, hasIcon, group);
      if (accent) {
        titleLabel.enableOutline = true;
        titleLabel.outlineColor = color('#ffe496');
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
  cancelSlot(x: number, y: number) {
    const w = 60,
      h = 56;
    this.cancelZone = { x, y, w, h };
    const zone = node(this.layer, '取消击球', x + w / 2, y + h / 2);
    const draw = (parent: Node, armed: boolean) => {
      const g = parent.addComponent(Graphics);
      const fg = armed ? '#473019' : '#f7ead3';
      rect(g, -28, -24, 56, 48, armed ? '#fff1bb' : '#d2bc8e', 12);
      rect(g, -26.5, -22.5, 53, 45, armed ? '#ffcb74' : '#77401e', 11);
      line(g, -8, -8, 7, -8, 2.8, fg);
      line(g, 7, -8, 7, -2, 2.8, fg);
      line(g, -8, -8, -2, -14, 2.8, fg);
      line(g, -8, -8, -2, -2, 2.8, fg);
      this.text(armed ? '松手撤杆' : '撤杆', -26, 0, 52, 21, armed ? 12 : 14, fg, false, parent);
    };
    draw(zone, false);
    this.cancelHighlight = node(zone, '松手撤杆');
    draw(this.cancelHighlight, true);
    this.cancelHighlight.active = false;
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
    sprite.color = color(this.equipped['棋桌'] === 'seaglass' ? '#9ed8c6' : dark ? '#cc9875' : '#ffffff');
    const overlay = node(this.layer, '棋面', x, y);
    overlay.setScale(size / 1000, size / 1000, 1);
    this.surface = node(overlay, '袋口与机关').addComponent(Graphics);
    this.inkLayer = node(overlay, '棋子').addComponent(Graphics);
    this.aimLayer = node(overlay, '出杆提示').addComponent(Graphics);
    const contact = node(overlay, '碰撞接触点').addComponent(Graphics);
    // Unit ghost disk, scaled to the striker radius at first contact.
    for (let i = 0; i < 12; i++) {
      const start = (Math.PI * i) / 6, end = start + Math.PI / 9;
      for (const [t, tint] of [[3.6, '#705138'], [1.8, '#fff2cf']] as const) {
        contact.lineWidth = t;
        contact.strokeColor = color(tint);
        contact.moveTo(24 * Math.cos(start), 24 * Math.sin(start));
        const mid = (start + end) / 2;
        contact.lineTo(24 * Math.cos(mid), 24 * Math.sin(mid));
        contact.lineTo(24 * Math.cos(end), 24 * Math.sin(end));
        contact.stroke();
      }
    }
    contact.node.active = false;
    this.rays = {
      cue: makeGuide(overlay, '母球路线', '#fff1c9', 'cue'),
      object: makeGuide(overlay, '子球路线', '#a4f1e0', 'arrow'),
      pull: makeGuide(overlay, '回拉方向', '#ffd18d', 'pull'),
      contact: contact.node,
    };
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
  pieces(game: any, seat: number, equipped: any, effects: TableEffect[]) {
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
      coinInlay(g, equipped['棋子'], x, y - 1, r, edge);
      ring(g, x, y - 1, r * 0.49, 1.3, edge);
      if (c.kind === 'striker') {
        line(g, x - 5, y, x, y - 5, 3, '#80552a');
        line(g, x, y - 5, x + 5, y, 3, '#80552a');
        line(g, x + 5, y, x, y + 5, 3, '#80552a');
        line(g, x, y + 5, x - 5, y, 3, '#80552a');
      }
      if (c.kind === 'queen') {
        line(g, x - 7, y - 3, x - 4, y + 4, 3, '#ffe6ac');
        line(g, x - 4, y + 4, x, y - 3, 3, '#ffe6ac');
        line(g, x, y - 3, x + 4, y + 4, 3, '#ffe6ac');
        line(g, x + 4, y + 4, x + 7, y - 3, 3, '#ffe6ac');
      }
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
    for (const e of effects) {
      const p = worldToSeat(e, seat);
      const progress = 1 - e.life / e.duration;
      const impact = e.type === 'collision';
      const r = impact ? 5 + progress * (12 + 19 * e.strength) : 27 + progress * 34;
      const alpha = Math.round(235 * (1 - progress)).toString(16).padStart(2, '0');
      const tint = ({ collision: '#fffbe4', pocket: '#fff398', scratch: '#ff977f',
        queen: '#ffce6b', ice: '#9decff' })[e.type] + alpha;
      if (e.type === 'scratch') {
        const d = 8 + progress * 8;
        line(g, p.x - d, p.y - d, p.x + d, p.y + d, 4, tint);
        line(g, p.x - d, p.y + d, p.x + d, p.y - d, 4, tint);
      } else ring(g, p.x, p.y, r, impact ? 2.6 : 4, tint);
      if (e.type !== 'scratch' && ['ice-spark', 'bloom'].includes(equipped['碰撞']))
        impactSpark(g, equipped['碰撞'], p.x, p.y, r, alpha);
      else if (e.type !== 'scratch' && !impact)
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          line(
            g,
            p.x + Math.cos(a) * r,
            p.y + Math.sin(a) * r,
            p.x + Math.cos(a) * (r + 8),
            p.y + Math.sin(a) * (r + 8),
            3,
            tint,
          );
        }
    }
  }
  aimOverlay(
    game: any,
    seat: number,
    gesture: any,
    guide: boolean,
    cueLength: number,
    objectLength: number,
    activeSeat?: number,
    frameMs = 0,
  ) {
    const g = this.aimLayer;
    const rays = this.rays;
    if (!g || !rays) return;
    g.node.active = !gesture;
    if (!gesture) g.clear();
    const aim = gesture?.shot;
    if (this.cancelNode) this.cancelNode.active = !!gesture;
    if (this.cancelHighlight) this.cancelHighlight.active = !!gesture?.cancelReady;
    this.showCharge(gesture);
    if (activeSeat !== undefined && game.phase === 'ready' && !gesture) {
      // A double chevron on the active baseline points at the striker from its owner's seat.
      const p = worldToSeat(game.striker, seat);
      const side = (activeSeat - seat + 4) % 4;
      const dx = [0, 1, 0, -1][side],
        dy = [1, 0, -1, 0][side];
      for (const offset of [43, 66]) {
        const x = p.x + dx * offset,
          y = p.y + dy * offset;
        for (const sign of [-1, 1]) {
          const endX = x + dx * 17 + dy * 26 * sign;
          const endY = y + dy * 17 - dx * 26 * sign;
          line(g, x, y, endX, endY, 13, '#20493b');
          line(g, x, y, endX, endY, 6, '#ffe19b');
        }
      }
    }
    if (!aim?.power || gesture.cancelReady) {
      for (const ray of [rays.cue, rays.object, rays.pull]) ray.root.active = false;
      rays.contact.active = false;
      if (gesture) gesture.guideFrame = null;
      return;
    }
    const { cue, object } = aimFrame(gesture, guide, cueLength, objectLength, frameMs, Date.now());
    const striker = worldToSeat(game.striker, seat);
    const tip = worldToSeat(cue.tip, seat);
    const length = Math.hypot(tip.x - striker.x, tip.y - striker.y);
    const forward = worldToSeat({ x: game.striker.x + aim.dx, y: game.striker.y + aim.dy }, seat);
    const dx = length > 0 ? (tip.x - striker.x) / length : forward.x - striker.x;
    const dy = length > 0 ? (tip.y - striker.y) / length : forward.y - striker.y;
    placeGuide(rays.cue, striker, dx, dy, game.striker.r, length - (cue.contact ? game.striker.r : 0));
    placeGuide(rays.pull, striker, -dx, -dy, game.striker.r + 4, Math.min(aim.pull, 112));
    rays.contact.active = !!cue.contact;
    if (cue.contact) {
      rays.contact.setPosition(tip.x, -tip.y);
      rays.contact.setScale(game.striker.r / 24, game.striker.r / 24, 1);
    }
    if (object) {
      const disk = worldToSeat(cue.hit, seat);
      const end = worldToSeat(object.tip, seat);
      const span = Math.hypot(end.x - disk.x, end.y - disk.y);
      if (span > cue.hit.r)
        placeGuide(
          rays.object,
          disk,
          (end.x - disk.x) / span,
          (end.y - disk.y) / span,
          cue.hit.r,
          span,
        );
      else rays.object.root.active = false;
    } else rays.object.root.active = false;
  }
}
