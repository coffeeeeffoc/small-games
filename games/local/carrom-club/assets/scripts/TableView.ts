import {
  Node,
  Mask,
  UITransform,
  UIOpacity,
  Graphics,
  Label,
  Sprite,
  SpriteFrame,
  Rect,
  Texture2D,
  resources,
  Vec3,
  tween,
  HorizontalTextAlignment,
  VerticalTextAlignment,
  Camera,
} from 'cc';
import { GOODS } from '../../src/club-wallet.mjs';
import { pocketsFor, POCKET_RADIUS } from '../../src/core.mjs';
import { aimFrame } from '../../src/aim.mjs';
import { worldToSeat } from '../../src/friends-core.mjs';

import { color, node, rect, circle, ring, line } from './ClubPaint';
import { clubTheme, decoration, themeBadge, themedIcon, transitionBadge } from './ClubTheme';
export { node, rect, circle, ring, line } from './ClubPaint';

export const ink = '#502811',
  muted = '#685039',
  gold = '#ae5714';
// The simulation uses 70..930 for the playing surface, independent of the wood surround.
// Dimensions in cm follow the Indian Carrom Federation equipment diagram, sections A.1–A.7.
function markBoard(parent: Node, miniature = false) {
  const cm = 860 / 73.75, black = '#2c1b14', red = '#b52620';
  const base = 70 + 10.15 * cm, radius = 1.59 * cm;
  const end = 500 - 23.5 * cm + radius;
  // Prevent subpixel diagonals and circles from dropping out on low-DPI phone canvases.
  const thin = miniature ? 7 : Math.max(.15*cm, 1.1/Math.max(.14,Math.abs(parent.worldScale.y)));
  const center = node(parent,'中心圈').addComponent(Graphics);
  const outer = 8.5 * cm;
  ring(center,500,500,outer,Math.max(thin,.3 * cm),black);
  circle(center,500,500,radius,red);
  ring(center,500,500,radius,thin,black);
  if (!miniature) {
    // Eight two-tone points printed inside the rack circle.
    for (let i=0; i<8; i++) {
      const a = i*Math.PI/4, dx=Math.cos(a), dy=Math.sin(a);
      for (const sign of [-1,1]) {
        center.fillColor=color(sign<0 ? '#9b291f' : '#4b2319');
        center.moveTo(500+25*dx,-500+25*dy);
        center.lineTo(500+90*dx,-500+90*dy);
        center.lineTo(500+39*dx-sign*15*dy,-500+39*dy+sign*15*dx);
        center.close(); center.fill();
      }
    }
  }
  for (let side=0;side<4;side++) {
    const edge=node(parent,'基线与袋口箭头',500,500);
    edge.angle=90*side;
    const g=node(edge,'印线',-500,-500).addComponent(Graphics);
    // The thick line lies inside the 3.18 cm band. Red spots close each end.
    line(g,end,base+.28*cm,1000-end,base+.28*cm,.56*cm,black);
    line(g,end,base+2*radius,1000-end,base+2*radius,thin,black);
    for (const x of [end,1000-end]) {
      ring(g,x,base+radius,radius,thin,black);
      circle(g,x,base+radius,1.27*cm,red);
    }
    const tip=96+(POCKET_RADIUS+5*cm)*Math.SQRT1_2;
    const tail=tip+25.7*cm*Math.SQRT1_2;
    line(g,tip,tip,tail,tail,thin,black);
    if (miniature) continue;
    for (const side of [-1,1]) {
      line(g,tip,tip,tip+16+side*8,tip+16-side*8,thin,black);
    }
    const arc = 3.175*cm;
    const start = -11*Math.PI/12, finish = 5*Math.PI/12;
    g.arc(tail,-tail,arc,start,finish,true);
    g.stroke();
    for (const a of [start,finish]) {
      const x=tail+arc*Math.cos(a), y=tail-arc*Math.sin(a);
      const sign=a<0 ? 1 : -1;
      for (const wing of [-1,1]) {
        const u=-Math.sin(a)*sign, v=-Math.cos(a)*sign;
        line(g,x,y,x+u*9+v*4*wing,y+v*9-u*4*wing,thin,black);
      }
    }
  }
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
  black: ['#0d090b', '#27222a', '#837972'],
  white: ['#714321', '#fff2ce', '#fffdf3'],
  queen: ['#69091b', '#db1733', '#ff9683'],
  striker: ['#082b4c', '#1076ac', '#e3fcff'],
  cyan: ['#16536b', '#39a4b6', '#b0ffff'],
  orange: ['#94551b', '#f3a452', '#fff0a6'],
  purple: ['#58315c', '#b377c4', '#ffd8ff'],
  green: ['#346533', '#6ca860', '#d3f6c2'],
};

function drawDisk(g: Graphics, x: number, y: number, r: number, kind: string, skin: string, marked=false) {
  const [rim, face, edge] = faces[kind] || faces.white;
  // Keep the outer rim on the simulation radius, including scaled and local-rule tables.
  const hit = kind === 'striker';
  circle(g, x+1, y+2, r, '#381a0a88');
  circle(g, x, y, r, rim);
  circle(g, x, y-1, r-2.3, face);
  ring(g, x, y-1, r-3.1, hit ? 2.3 : 1.5, edge);
  if (hit) {
    // A light compass in a blue resin face reads differently from any of the wooden disks.
    g.fillColor = color('#ffffff');
    for (let i=0; i<8; i++) {
      const a = i*Math.PI/4, reach = r*(i%2 ? .26 : .63);
      const px = x+reach*Math.cos(a), py = 1-y+reach*Math.sin(a);
      if (i===0) g.moveTo(px,py);
      else g.lineTo(px,py);
    }
    g.close(); g.fill();
    circle(g,x,y-1,r*.14,'#073961');
  } else if (kind !== 'queen' && !marked) {
    ring(g,x,y-1,r*.5,2,kind==='black' ? '#665b51' : rim+'ae');
  }
  if (skin) coinInlay(g,skin,x,y-1,r,edge);
  if (kind === 'queen') {
    line(g, x - 7, y - 3, x - 4, y + 4, 3, '#ffe6ac');
    line(g, x - 4, y + 4, x, y - 3, 3, '#ffe6ac');
    line(g, x, y - 3, x + 4, y + 4, 3, '#ffe6ac');
    line(g, x + 4, y + 4, x + 7, y - 3, 3, '#ffe6ac');
  }
  return edge;
}

function drawPocket(g: Graphics, x: number, y: number, r: number) {
  circle(g,x,y,r+2,'#9d5e33');
  circle(g,x,y,r,'#160e0b');
  circle(g,x,y+2,r-3,'#322017');
  circle(g,x,y+4,r-6,'#1d1410');
}

const icons = ['table', 'trophy', 'people', 'house', 'target', 'gear', 'coin', 'avatar', 'disks'];
const badges = ['wheel-icon', 'messages', 'friends', 'missions', 'present', 'wardrobe', 'scroll',
  'more', 'gold-crown', 'gold-lobby', 'flags', 'satchel', 'head-boy', 'head-girl', 'currency', 'gift-box'];
const materials = ['gold', 'cream', 'copper', 'purple', 'orange', 'green', 'blue', 'red', 'mahogany'];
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

const powerColors = ['#55efd0', '#ffda58', '#ff7849'];
const powerBand = (power: number) => power < .5 ? 0 : power < .8 ? 1 : 2;

// In the striker's frame +X points back along the pull. Use the space below the
// wood surround as well, stopping before the status plaque or the safe edge.
function makePowerGuide(parent: Node, length: number) {
  const root = node(parent, '回拉方向');
  const bar = node(root,'五格力度');
  const body = node(bar,'蓄力槽').addComponent(Graphics);
  rect(body,-5,-14,length+10,28,'#2f1a12',8);
  rect(body,-2,-11,length+4,22,'#ffe3a4',6);
  rect(body,0,-9,length,18,'#553022',4);
  const bands = powerColors.map(tint => {
    const fill = node(bar,'实际力度').addComponent(Graphics);
    rect(fill,0,-9,length,18,tint,3);
    rect(fill,1,-8,length-2,4,'#ffffff70',2);
    const arrow = node(root,'出杆方向').addComponent(Graphics);
    for (const sign of [-1,1]) {
      line(arrow,0,sign*16,-17,0,13,'#2c1916');
      line(arrow,0,sign*16,-17,0,7,tint);
    }
    return { fill:fill.node, arrow:arrow.node };
  });
  const ticks = node(bar,'五格刻度').addComponent(Graphics);
  for (let i=1;i<5;i++) rect(ticks,i*length/5-1.5,-9,3,18,'#382015');
  const cap = node(bar,'力度指针').addComponent(Graphics);
  rect(cap,-3,-11,6,22,'#ffffff',2);
  root.active = false;
  return {root, bar, bands, cap:cap.node, length};
}
function placePowerGuide(ray: ReturnType<typeof makePowerGuide>, from: {x:number;y:number},
  dx:number, dy:number, radius:number, power:number, clear:number, available:number) {
  const start = radius+10;
  ray.root.active = true;
  ray.bar.setScale(Math.min(1, (available - start) / ray.length), 1, 1);
  ray.root.setPosition(from.x-dx*start,-from.y+dy*start);
  ray.root.angle = -Math.atan2(-dy,-dx)*180/Math.PI;
  const selected = powerBand(power);
  ray.bands.forEach(({fill,arrow},i) => {
    fill.active = i===selected;
    arrow.active = fill.active && clear >= radius+36;
    if (fill.active) fill.setScale(power,1,1);
    if (arrow.active) arrow.setPosition(-start-radius-10,0);
  });
  ray.cap.setPosition(ray.length*power,0);
}

// Each marker is a single solid disk. Stacked thin strokes flicker when rotated.
function makeGuide(parent: Node, name: string, tint: string, kind: 'cue' | 'arrow') {
  const root = node(parent, name);
  const body = node(root, '线').addComponent(Graphics);
  const tip = node(root, '端点').addComponent(Graphics);
  if (kind === 'arrow') {
    for (const sign of [-1, 1]) {
      line(tip, -16, sign * 10, 0, 0, 6, tint);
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
    const stop = length - (ray.kind === 'arrow' ? 12 : 4);
    for (let x = 6; x <= stop; x += 11) circle(ray.body, x, 0, 3.5, ray.tint);
  }
  ray.tip.active = length >= 14;
  ray.tip.setPosition(length, 0);
}

export class TableView {
  layer: Node;
  targets: Target[] = [];
  h = 780;
  width = 390;
  bleedTop = 0;
  tap?: {
    rightAt(x: number, y: number, h: number): number;
    below(x: number, y: number, w: number, h: number): number;
  };
  headerEnd(x: number, y: number) {
    return this.tap?.rightAt(x, y, 46) ?? x;
  }
  wide = false;
  scale = 1;
  board = { x: 0, y: 0, size: 0 };
  private frames = new Map<string, SpriteFrame>();
  private waiting: { sprite: Sprite; key: string }[] = [];
  private surface: Graphics | null = null;
  private inkLayer: Graphics | null = null;
  private aimLayer: Graphics | null = null;
  private rays: { cue: GuideStroke; object: GuideStroke; pull: ReturnType<typeof makePowerGuide>; contact: Node } | null =
    null;
  private knob: Node | null = null;
  private rail: Node | null = null;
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
  theme = clubTheme({});
  constructor(private host: Node, shared?:TableView) {
    this.layer = node(host, 'Club');
    if (shared) {
      this.frames=shared.frames;
      this.waiting=shared.waiting;
      return;
    }
    for (const key of ['board', 'crown-court', 'timber', 'modes', 'club-ui', 'club-icons', 'club-materials', 'join-art', 'showcase', 'victory-ribbon', 'prize-room', 'launch', 'emotes', 'products']) {
      resources.load(key + '/texture', Texture2D, (error, texture) => {
        if (error || !this.layer.isValid) return;
        const frame = (name: string, clip?: Rect) => {
          const f = new SpriteFrame();
          f.texture = texture;
          if (clip) f.rect = clip;
          this.frames.set(name, f);
          return f;
        };
        if (key === 'club-ui') {
          icons.forEach((name, i) =>
            frame(name, new Rect((i % 3) * 192, Math.floor(i / 3) * 192, 192, 192)),
          );
          skins.forEach((name, i) => frame(name, new Rect(2, 578 + i * 120, 572, 116)));
        } else if (key === 'club-icons') {
          badges.forEach((name,i) => frame(name,new Rect(i % 4 * 128, Math.floor(i / 4) * 128, 128, 128)));
        } else if (key === 'club-materials') {
          materials.forEach((name,i) => {
            const skin = frame('plate-' + name, new Rect(i % 3 * 80, Math.floor(i / 3) * 80, 80, 80));
            skin.insetLeft = skin.insetRight = skin.insetTop = skin.insetBottom = 15;
          });
        } else if (key === 'modes') {
          for (let i=0;i<8;i++) frame('mode-'+i, new Rect((i%2)*640+2,Math.floor(i/2)*160+3,636,153));
        } else if (key==='board') {
          frame(key);
          // Separate the maple from the darker frame so skins only tint the playing surface.
          frame('maple',new Rect(46,46,texture.width-92,texture.height-92));
        } else if (key==='products') {
          const stock=['jade','chime','bloom','walnut','salute','tea-stickers','west-seat','moon-court',
            'red-queen','laurel','seaglass','plum-rim','ice-spark','amber-court','jade-seal','coral-frame'];
          stock.forEach((id,i)=>frame('item-'+id,new Rect(i%4*160,Math.floor(i/4)*160,160,160)));
        } else if (key==='emotes') {
          ['hello','taunt','praise'].forEach((id,i)=>frame('emote-'+id,new Rect(i*128,0,128,128)));
        } else if (key==='crown-court') {
          frame(key);
          const seam=Math.round(texture.height*.16), end=Math.round(texture.height*.79);
          frame('court-top',new Rect(0,0,texture.width,seam));
          frame('court-center',new Rect(0,seam,texture.width,end-seam));
          frame('court-foot',new Rect(0,end,texture.width,texture.height-end));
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
  private resumable = false;
  clear(screen: string, equipped: Record<string, string> = {}, resumable=false) {
    this.equipped = equipped;
    this.resumable = resumable;
    this.theme = clubTheme(equipped);
    for (const child of [...this.layer.children]) {
      child.removeFromParent();
      child.destroy();
    }
    this.targets = [];
    this.knob = null;
    this.rail = null;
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
    rect(g, -1600, -1200, 3900, 3300, this.theme.base);
    if (screen !== 'home') {
      const key=screen==='joinRoom' ? 'join-art' : screen==='result' ? 'prize-room' : 'timber';
      this.art(key,0,-this.bleedTop,this.width,this.h+this.bleedTop);
      if (this.theme.style) decoration(this.layer,this.theme,this.width,this.h,false);
    }
    if (screen === 'wheel') return;
    if (screen === 'home') {
      this.court(this.layer,this.h,equipped['首页'],resumable);
    } else {
      if (screen !== 'result') {
        const trim = node(this.layer, '木框标题栏').addComponent(Graphics);
        const bottom = this.wide ? 53 : 63;
        rect(trim, 0, 0, this.width, bottom, this.theme.custom ? this.theme.dark+'db' : '#5c270e48');
        line(trim, 0, bottom, this.width, bottom, 1, '#eeaf685c');
      }
    }
  }
  plate(key: string, x: number, y: number, w: number, h: number, parent = this.layer) {
    const t=this.theme;
    if (t.custom && key!=='blue' && key!=='red') {
      const g=node(parent,'主题面板'+key).addComponent(Graphics);
      const light=key==='cream'||key==='gold', r=Math.min(t.style==='bamboo'?5:16,w/2,h/2);
      if (h<10 || w<10) { rect(g,x,y,w,h,t.trim); return g; }
      rect(g,x,y+2,w,h,t.base,r);
      rect(g,x,y,w,h,light?t.accent:t.trim,r);
      rect(g,x+1.5,y+1.5,w-3,h-3,key==='cream'?t.light:key==='gold'?t.accent:key==='mahogany'?t.dark:t.panel,Math.max(1,r-1));
      line(g,x+r,y+3,x+w-r,y+3,1.5,light?'#ffffffad':t.trim+'66');
      if (t.style && w>=90 && h>=32) {
        for(const edge of [x+7,x+w-7]) {
          if(t.style==='starlight') circle(g,edge,y+h/2,2,light?t.panel+'70':t.trim);
          else line(g,edge,y+7,edge,y+h-7,1,light?t.panel+'48':t.trim+'7a');
        }
      }
      return g;
    }
    const sprite = this.art('plate-' + key,x,y,w,h,parent);
    sprite.type = Sprite.Type.SLICED;
    return sprite;
  }
  sheet(x: number, y: number, w: number, h: number, parent = this.layer) {
    return this.plate('cream', x, y, w, h, parent);
  }
  shortcutY(index: number, developer: boolean) {
    // Leave room for the floating dev button at the top right on small screens.
    const start = Math.max(this.h * .16, developer ? 168 : 0);
    return start + index * Math.min(76, (this.h * .55 - start - 55) / 3);
  }
  shortcut(name: string, icon: string, right:boolean, i:number, developer:boolean, fn: () => void, online?: number) {
    const bamboo=this.theme.style==='bamboo',stars=this.theme.style==='starlight';
    const w=bamboo?46:56;
    const x=bamboo ? 11+(i+(right?4:0))*46 : stars ? 40+i*85 : right ? 326 : 8;
    const y=bamboo || stars && right ? this.h*.738-113 : stars ? this.h*.15 : this.shortcutY(i,developer);
    const group = node(this.layer, name);
    if(this.theme.style) themedIcon(group,this.theme,icon,x+w/2,y+26,bamboo?39:46);
    else if (icon === 'play-modes') {
      const tiles = node(group,'玩法合集').addComponent(Graphics);
      ['gold-crown','target','flags','disks'].forEach((key,i) => {
        const cx=x+17.5+(i%2)*21, cy=y+17+Math.floor(i/2)*21;
        rect(tiles,cx-10,cy-9,20,21,'#602408',5);
        rect(tiles,cx-10,cy-10,20,20,'#ffd678',5);
        rect(tiles,cx-9,cy-9,18,18,['#a447bd','#198e88','#4765bc','#de6320'][i],4);
        this.emblem(key,cx,cy,17,group);
      });
    } else this.emblem(icon, x + 28, y + 27, 42, group);
    if (online !== undefined) {
      const g = node(group,'在线人数').addComponent(Graphics);
      rect(g,x+w/2-15,y+38,32,17,'#f9d57d',8);
      rect(g,x+w/2-14,y+39,30,15,'#17684f',7);
      this.text(online > 99 ? '99+' : String(online),x+w/2-14,y+37,30,18,13,'#fff7d9',false,group);
    }
    this.targets.push({name, x, y, w, h: 55, fn, group});
  }
  bulletin(name:string, title:string, y:number, fn:() => void) {
    const group = node(this.layer, name);
    this.plate('copper', 12, y, 366, 36, group);
    circle(node(group,'公告标识').addComponent(Graphics),32,y+17,13,'#ffd68a');
    this.glyph(group,'bulletin',32,y+17,.78);
    this.text(title,47,y+1,294,32,15,'#fff0cf',true,group);
    this.text('›',345,y,24,33,24,'#ffdd93',false,group);
    this.targets.push({name,x:12,y:y-4,w:366,h:44,fn,group});
  }
  modeBanner(index:number,name:string,detail:string,y:number,h:number,fn:() => void) {
    const group=node(this.layer,name);
    this.art('mode-'+index,12,y,366,h,group);
    if(this.theme.custom) {
      const strip=node(group,'主题横幅').addComponent(Graphics);
      rect(strip,15,y+3,360,h-6,this.theme.dark+'90',8);
      line(strip,25,y+5,365,y+5,1,this.theme.trim);
    }
    const title=this.text(name,37,y+4,220,h*.54,26,'#fff4d0',true,group);
    title.enableOutline=true; title.outlineWidth=1.7; title.outlineColor=color('#5d351b');
    const sub=this.text(detail,39,y+h*.51,217,h*.39,15,'#fff8e2',true,group);
    sub.enableOutline=true; sub.outlineWidth=1.2; sub.outlineColor=color('#704319');
    this.targets.push({name,x:16,y,w:358,h,fn,group});
  }
  modeCard(name: string, detail: string, icon: string, material: string, x: number, y: number,
      w: number, h: number, fn: () => void) {
    const group = node(this.layer, name);
    this.plate(material,x,y,w,h,group);
    const single = !detail;
    const iconKey = ({house:'gold-lobby',trophy:'gold-crown',target:'flags'} as Record<string,string>)[icon] || icon;
    const size = Math.min(single ? h*.52 : h*.57, w*.55);
    if (single && this.theme.style) {
      const across=this.theme.style==='bamboo';
      themedIcon(group,this.theme,icon,across?x+25:x+w/2,y+h*(across ? .5:.32),across?36:42);
      this.text(name,x+(across?43:3),y+(across?0:h*.56),w-(across?48:6),h*(across?1:.42),across?17:19,this.theme.light,false,group);
      this.targets.push({name,x,y,w,h,fn,group});
      return;
    }
    this.emblem(iconKey, single ? x+w/2 : x+w-size*.6, y+h*(single ? .30 : .34), size, group);
    const label = this.text(name,x+8,y+(single ? h*.51 : 2),w-(single ? 16 : size+10),h*.45,
      single ? 21 : 19,'#fff6dd',!single,group);
    label.enableOutline=true; label.outlineWidth=1.5; label.outlineColor=color('#704020');
    if (detail) this.text(detail,x+10,y+h*.53,w-20,h*.40,14,'#fff5dd',true,group);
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
    if (this.theme.custom && ['timber','join-art','prize-room','walnut'].includes(key)) {
      sp.grayscale=true;
      sp.color=color(this.theme.glow);
      rect(node(parent,'主题底色').addComponent(Graphics),x,y,w,h,this.theme.panel+'95');
    }
    return sp;
  }
  emblem(key: string, x: number, y: number, size: number, parent = this.layer) {
    return this.art(key, x - size / 2, y - size / 2, size, size, parent);
  }
  sticker(id: string, x: number, y: number, size: number, parent = this.layer) {
    return this.art('emote-' + id,x,y,size,size,parent).node;
  }
  portrait(x:number,y:number,r:number,avatar=this.equipped['头像'],frame=this.equipped['装饰'],parent=this.layer) {
    const size=frame ? r*1.66 : r*2;
    this.emblem(avatar ? 'item-'+avatar : 'head-boy',x,y,size,parent);
    if (frame) this.emblem('item-'+frame,x,y,r*2.24,parent);
  }
  homeBar(balance: number | string, cleared: number, stars: number, settings: () => void, player = '棋社棋手') {
    const g = node(this.layer, '棋友状态').addComponent(Graphics);
    const edge = this.headerEnd(383, 4);
    const split = edge < 212 && this.tap?.below(337,4,46,46) === 4;
    const gear = (split ? 383 : edge) - 46;
    if (edge < 383) {
      // Keep the avatar and both counters in the free part of the first row.
      this.portrait(32,29,23);
      const cell = split ? Math.min(70, edge-62) : (gear - 68) / 2;
      for (const [i, value] of [stars, balance].entries()) {
        const x = split && i ? gear - cell - 4 : 62 + i * cell;
        rect(g,x,12,cell-4,32,this.theme.bright,16);
        rect(g,x+2,14,cell-8,28,this.theme.dark,14);
        this.emblem(i ? 'currency' : 'gold-crown',x+13,28,25);
        this.text(String(value),x+25,13,cell-30,29,16,'#ffe4a7');
      }
      this.settingsButton(gear, 4, settings);
      return;
    }
    rect(g, 15, 8, 125, 38, this.theme.dark+'e5', 19);
    rect(g, 147, 12, 81, 32, this.theme.bright, 16);
    rect(g, 149, 14, 77, 28, this.theme.dark, 14);
    rect(g, 234, 12, 96, 32, this.theme.bright, 16);
    rect(g, 236, 14, 92, 28, this.theme.dark, 14);
    this.portrait(32,29,23);
    this.text(player, 60, 6, 83, 23, 16, '#fff2c8', true);
    this.text('已通关 ' + cleared + ' / 120', 62, 27, 116, 15, 12, '#ffe3a0', true);
    this.emblem('gold-crown', 162, 28, 28);
    this.text(String(stars), 176, 13, 48, 29, 16, '#ffdf88');
    this.emblem('currency', 248, 28, 30);
    this.text(String(balance), 263, 13, 63, 29, 18, '#ffe4a7');
    this.settingsButton(337, 4, settings);
  }
  primaryPlate(parent:Node,x:number,y:number,w:number,h:number) {
    this.plate('gold',x,y,w,h,parent);
  }
  homeAction(name:string, x:number, y:number, w:number, h:number, fn:() => void) {
    const group=node(this.layer,name);
    if (this.theme.custom) this.primaryPlate(group,x,y,w,h);
    else this.art('launch',x,y,w,h,group);
    this.text('▶',x+w*.13,y,w*.13,h,27,'#6b310a',false,group);
    this.text(name,x+w*.28,y-2,w*.57,h,29,'#562707',false,group);
    this.targets.push({name,x,y,w,h,fn,group});
  }
  private flight: { elapsed: number; duration: number; apply: (p: number) => void; finish: () => void } | null = null;
  get transitioning() { return this.flight !== null; }

  // Put the previous view on the adjoining wall of the same room. Both planes
  // meet at the edge of the viewport. Only the camera moves during the turn.
  prepareTransition(reduced: boolean, returning: boolean, table: boolean, effect=this.equipped['转场']) {
    this.finishTransition();
    if (effect==='instant') return;
    const camera = this.host.getComponentInChildren(Camera);
    if (!this.layer.children.length) return;
    const old = this.layer;
    this.layer = node(this.host, 'Club');
    old.getChildByName('球房背景')!.active = false;
    if (reduced || !camera || effect) {
      // Move only the outgoing page. The new layer keeps its safe-area transform and hit boxes.
      old.setSiblingIndex(this.layer.getSiblingIndex());
      const fade = old.addComponent(UIOpacity);
      const origin=old.position.clone(), scale=old.scale.clone();
      const direction=returning ? 1 : -1;
      const gentle=reduced || !camera;
      const slide=!gentle && effect==='slide', zoom=!gentle && effect==='zoom';
      const sweep=direction*this.width*this.scale;
      this.flight = {
        elapsed: 0, duration: gentle ? .32 : slide ? .48 : .54,
        apply: p => {
          fade.opacity = Math.round(255 * (1 - (slide ? p*p : p)));
          if (slide) old.setPosition(origin.x+sweep*p,origin.y,origin.z);
          if (zoom) {
            const amount=direction*.18*p;
            old.setScale(scale.x*(1+amount),scale.y*(1+amount),scale.z);
            old.setPosition(origin.x-this.width*scale.x*amount/2,origin.y+this.h*scale.y*amount/2,origin.z);
          }
        },
        finish: () => { old.removeFromParent(); old.destroy(); },
      };
      return;
    }
    const eye = camera.node;
    const origin = eye.position.clone(), rotation = eye.rotation.clone();
    const { fov, near, projection, orthoHeight } = camera;
    const distance = Math.max(430, Math.min(origin.z, orthoHeight * 1.55));
    const angle = (half: number) => 360 / Math.PI * Math.atan(half / distance);
    const tilt = table && !this.wide;
    const turn = angle((tilt ? this.h : this.width) * this.scale / 2) * (returning ? -1 : 1);
    const pivot = node(this.host, '球房视角');
    eye.setPosition(origin.x, origin.y, distance);
    pivot.setPosition(eye.position);
    old.setParent(pivot, true);
    pivot.setRotationFromEuler(tilt ? turn : 0, tilt ? 0 : -turn, 0);
    camera.near = 1;
    camera.projection = Camera.ProjectionType.PERSPECTIVE;
    const apply = (p: number) => {
      const remaining = turn * (1 - p);
      const arc = Math.sin(Math.PI * p);
      eye.setRotationFromEuler(tilt ? remaining : -1.5 * arc, tilt ? 0 : -remaining, 0);
      camera.fov = angle(orthoHeight * (1 - .045 * arc));
    };
    apply(0);
    this.flight = {
      elapsed: 0, duration: .62, apply,
      finish: () => {
        eye.setPosition(origin);
        eye.setRotation(rotation);
        camera.projection = projection;
        camera.near = near;
        camera.fov = fov;
        pivot.removeFromParent();
        pivot.destroy();
      },
    };
  }
  advanceTransition(dt: number) {
    const flight = this.flight;
    if (!flight) return;
    // A slow first layout must not skip the opening frames.
    flight.elapsed += Math.min(dt, .05);
    const t = Math.min(1, flight.elapsed / flight.duration);
    if (t === 1) this.finishTransition();
    else flight.apply(t * t * (3 - 2 * t));
  }
  finishTransition() {
    this.flight?.finish();
    this.flight = null;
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
    const preview = this.woodBoard(bx,by,size,true);
    const drawing = node(preview, '缩图棋位').addComponent(Graphics);
    for (const [px, py] of pocketsFor(null)) circle(drawing,px,py,POCKET_RADIUS,'#211611');
    for (const [kind, px, py] of l.coins)
      circle(drawing,px,py,18,kind === 'white' ? '#fff6d7' : kind === 'queen' ? '#bd3b2d' : '#212928');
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
  slider(x: number, y: number, w: number, h: number, preview?:Node) {
    const rail = node(preview || this.layer, '摆位滑轨');
    this.plate('mahogany', x, y, w, h, rail);
    const g = node(rail, '铜制摆位轨道').addComponent(Graphics);

    line(g,x+16,y+h/2,x+w-16,y+h/2,9,'#49230f');
    line(g,x+16,y+h/2-1,x+w-16,y+h/2-1,4,'#aa651b');
    const knob = node(rail, '黄铜摆位柄', x+w/2, y + h / 2);
    const dot = knob.addComponent(Graphics);
    circle(dot, 0, 2, 13, '#6c340f');
    circle(dot, 0, 0, 12, '#ffeaa5');
    circle(dot, 0, -1, 10, '#ffba33');
    circle(dot, -2, -4, 5, '#ffe593');
    if (preview) return;
    this.rail=rail; this.knob=knob;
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
      rect(g, 0, 0, w, h, this.theme.panel, 12);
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
    rect(g, 0, 0, w, h, this.theme.panel, 12);
    this.text('力度', 8, 0, 47, h, 16, '#ffefce', false, charge);
    const width = w - 130;
    const percent = this.text('', w - 68, 0, 62, h, 19, '#fff4d5', false, charge);
    const bar = node(charge, '蓄力刻度', 58, h / 2 - 8);
    rect(bar.addComponent(Graphics), 0, 0, width, 16, '#916144', 5);
    const fills = powerColors.map((tint) => {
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
    const selected = powerBand(power);
    hud.fills.forEach((fill, i) => {
      fill.active = power > 0 && i === selected;
      if (fill.active) fill.setScale(power, 1, 1);
    });
  }
  header(title: string, hint: string, back?: () => void) {
    if (back) this.button('‹', 8, 7, 46, 46, back);
    const room = this.headerEnd(this.width-65, 5)-65;
    this.text(title, 65, 5, room, 50, room < 118 ? 17 : 25, '#fff0ce');
    if (hint) this.text(hint, 22, 72, 347, 49, 16, muted, true);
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
      g.strokeColor = color(ink); g.lineWidth = 2.7;
      g.arc(0, 0, 9, 0.5, Math.PI * 1.91, true); g.stroke();
      bar(9, -11, 9, -4); bar(9, -4, 2, -4);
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
    trial = false,
  ) {
    const wide = this.wide, cw = wide ? 334 : 354, cx = wide ? 184 : this.width/2;
    const top = wide ? 48 : Math.max(62,(this.h-552)/2);
    this.art('victory-ribbon',cx-160,top,320,109);
    const heading=this.text(result.title,cx-114,top+14,228,54,33,'#fff3bb');
    heading.enableOutline=true; heading.outlineWidth=2; heading.outlineColor=color('#8a340c');
    const crestY = top+87;
    if (result.stars !== null) {
      for (let i=0;i<3;i++) {
        const star=this.text(i<result.stars?'★':'☆',cx-82+i*53,crestY-(i===1?9:0),58,62,i===1?52:44,
          i<result.stars?'#ffd13a':'#e4bc8c');
        star.enableOutline=true; star.outlineWidth=2; star.outlineColor=color('#985017');
      }
    } else this.art('gold-crown',cx-25,crestY-4,50,50);
    const bx=wide ? this.width-cw-19 : (this.width-cw)/2;
    const by=wide ? 24 : crestY+76;
    const rows=[{label:'对战模式',value:result.mode}, ...result.stats];
    if (result.reward) rows.push({label:'奖励',value:result.reward});
    const rh=wide ? Math.min(36,(this.h-196)/rows.length) : 43, sh=rh*rows.length+14;
    this.sheet(bx,by,cw,sh);
    const g=node(this.layer,'成绩明细').addComponent(Graphics);
    rows.forEach(({label,value},i) => {
      const y=by+7+i*rh;
      if (i) line(g,bx+12,y,bx+cw-12,y,1,'#dfc1a3');
      this.text(label,bx+18,y,cw*.38,rh,16,'#714225',true);
      this.text(value,bx+cw*.42,y,cw*.54,rh,17,'#482510');
    });
    let y=by+sh+9;
    if (result.detail) {
      if (wide) this.text(result.detail,cx-155,crestY+65,310,54,16,'#ffedcc');
      else {this.text(result.detail,bx+6,y,cw-12,34,15,'#ffedcc');y+=38;}
    }
    if (bonus) {this.button('额外 10 金币',bx+26,y,cw-52,44,bonus,true,'',trial ? 'coin' : 'video',trial ? '模拟领取 10 金币' : '看视频再领 10 金币');y+=48;}
    const w=(cw-8)/2;
    const play=next?'挑战下一关':replay;
    const group=node(this.layer,play);
    this.plate(this.theme.custom?'gold':'green',bx,y,w,51,group);
    this.text(play,bx+4,y,w-8,49,20,'#493310',false,group);
    this.targets.push({name:play,x:bx,y,w,h:51,fn:next??again,group});
    this.button('回到会所',bx+w+8,y,w,51,exit,false,'','','返回大厅');
    if (next) this.button('再练本关',bx+cw*.25,y+57,cw*.5,42,again);
  }
  iconButton(name: string, id: string, x: number, y: number, fn: () => void) {
    const group = node(this.layer, name),
      g = group.addComponent(Graphics);
    if (id === 'settings') this.emblem('gear', x + 23, y + 22, 45, group);
    else if (id === 'back') {
      circle(g,x+23,y+23,17,this.theme.dark);
      circle(g,x+23,y+21,16,this.theme.custom?this.theme.trim:'#ac611d');
      circle(g,x+23,y+20,14,this.theme.bright);
      line(g,x+26,y+13,x+18,y+20,3.2,'#fff3cf');
      line(g,x+18,y+20,x+26,y+27,3.2,'#fff3cf');
    } else {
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
    const motif = symbol;
    const plate = this.plate(accent && fn ? 'gold' : 'cream',x,y,w,h,group);
    if (!fn && this.theme.custom) group.addComponent(UIOpacity).opacity=165;
    else if (!fn) plate.color = color('#bbb1a2');
    const hasIcon = !!motif && w >= 125;
    const size = Math.min(h - 6, detail ? 51 : 41);
    if (hasIcon) {
      if (typeof motif === 'number')
        this.emblem(icons[motif], x + size / 2 + 8, y + h / 2, size, group);
      else if (motif) this.glyph(group, motif, x + 25, y + h / 2);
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
    this.sheet(22,y,346,50,group);
    const dial = node(group, '棋子').addComponent(Graphics);
    circle(dial,52,y+24,19,'#884213');
    circle(dial,52,y+23,18,'#ffce54');
    circle(dial,52,y+22,15,'#ffecaa');
    this.glyph(group, id === 'video' ? id : id + (on ? '-on' : '-off'), 52, y + 23);
    this.text(title, 82, y, 192, 48, 18, ink, true, group);
    rect(dial, 286, y + 9, 68, 31, '#693819', 15);
    rect(dial, 288, y + 11, 64, 27, on ? '#25815c' : '#87715c', 13);
    const knob = on ? 338 : 302;
    circle(dial,knob,y+25,12,'#9a5218');
    circle(dial,knob,y+24,12,'#ffe698');
    circle(dial,knob,y+23,9,'#ffb534');
    circle(dial,knob-2,y+20,4,'#ffe999');
    this.text(on ? '开' : '关',on ? 292 : 316,y+9,32,30,15,'#fff8e4',false,group);
    if (fn) this.targets.push({ name, x: 22, y, w: 346, h: 50, fn, group });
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
    this.sheet(x, y, w, 74);
    const g = node(this.layer, title).addComponent(Graphics);
    this.text(title, x + 15, y + 5, w - 100, 28, 18, '#18382d', true);
    const label = this.text('', x + w - 76, y + 5, 64, 28, 17, '#506154');
    line(g, x + 18, y + 50, x + w - 18, y + 50, 9, '#73370f');
    line(g, x+18, y+49, x+w-18, y+49, 4, '#cd8229');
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
  cancelSlot(x: number, y: number, preview?:Node) {
    const w = 60,
      h = 56;
    if (!preview) this.cancelZone = { x, y, w, h };
    const zone = node(preview || this.layer, '取消击球', x + w / 2, y + h / 2);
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
    if (preview) return;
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
  private court(parent:Node,h:number,theme:string,compact=false) {
    const bleed = parent === this.layer ? this.bleedTop : 0;
    const centerH=Math.min(h*.63,390*1.02);
    const top=h*.446-centerH*.49-(compact?Math.max(0,177-h*.16):0);
    const tint=theme==='moon-court'?'#a3a7df':theme==='amber-court'?'#ffbf87':'#ffffff';
    if(this.theme.style) {
      this.art('timber',0,-bleed,390,h+bleed,parent);
      decoration(parent,this.theme,390,h,true);
      const star=this.theme.style==='starlight';
      const y=h*(star ? .272:.218);
      if (!star) this.emblem('gold-crown',195,y-30,38,parent);
      this.text('克 朗 棋',88,y-20,214,49,36,this.theme.base,false,parent);
      this.text('克 朗 棋',88,y-23,214,49,36,this.theme.trim,false,parent);
      for(const x of [83,307]) {
        const g=node(parent,'题签').addComponent(Graphics);
        line(g,x-21,y,x+21,y,2,this.theme.trim);circle(g,x,y,4,this.theme.trim);
      }
    } else {
      this.art('court-top',0,-bleed,390,top+1+bleed,parent).color=color(tint);
      this.art('court-center',0,top,390,centerH,parent).color=color(tint);
      this.art('court-foot',0,top+centerH-1,390,h-top-centerH+1,parent).color=color(tint);
      if(this.theme.custom) {
        // Keep the gold lettering in the courtyard artwork legible.
        const shade=node(parent,'庭院主题色').addComponent(Graphics);
        const titleY=top+centerH*.28;
        rect(shade,0,0,390,h,this.theme.panel+'44');
        for(let i=0;i<12;i++) {
          const distance=25+12*i;
          rect(shade,0,0,390,titleY-distance,this.theme.panel+'10');
          rect(shade,0,titleY+distance,390,h-titleY-distance,this.theme.panel+'10');
        }
      }
    }
    if (theme==='moon-court' || theme==='amber-court') {
      const night=theme==='moon-court', sky=node(parent,'庭院天色').addComponent(Graphics);
      rect(sky,0,0,390,h,night?'#17285d85':'#e546192e');
      const y=this.theme.style ? h*.355 : top+centerH*.087;
      for (let i=5;i>0;i--) circle(sky,270,y,19+i*5,night?'#b7d5ff0c':'#ffab251c');
      circle(sky,270,y,20,night?'#fff6ce':'#ffa522');
      if (night) {
        circle(sky,263,y-5,17,'#383058');
        for(const [x,dy] of [[92,8],[126,-12],[154,8],[204,-15],[236,16],[312,-12]]) {
          line(sky,x-3,y+dy,x+3,y+dy,1.3,'#ffe3ae');
          line(sky,x,y+dy-4,x,y+dy+4,1.3,'#ffe3ae');
        }
      }
    }
    const cy=this.theme.style ? h*(this.theme.style==='starlight' ? .446:.408) : top+centerH*.614;
    // Match the perspective of the club illustration, using the same printed surface and skins.
    const tilt=node(parent,'会所棋桌',195,cy);
    if(this.theme.style) tilt.setScale(.86,.54,1);
    else tilt.setScale(1,.68,1);
    const table=node(tilt,'桌面');
    table.angle=20;
    const rim=node(table,'桌沿').addComponent(Graphics);
    for (let i=20;i>0;i-=2)
      rect(rim,-114-i*.36,-114+i*.93,228,228,i>16 ? '#421805' : '#753411',9);
    this.sampleBoard(table,-112,-112,224);
  }
  private sampleBoard(parent:Node,x:number,y:number,size:number,skin=this.equipped['棋桌']) {
    const surface=this.woodBoard(x,y,size,false,parent,skin);
    const g=node(surface,'展示棋局').addComponent(Graphics);
    for (const [x,y] of pocketsFor(null)) drawPocket(g,x,y,POCKET_RADIUS);
    const pieces: [string,number,number][] = [
      ['queen',500,500],['striker',500,790],['white',287,334],['white',407,553],
      ['white',625,661],['white',717,395],['black',496,363],['black',606,464],
      ['black',319,624],['black',669,277],
    ];
    for (const [kind,x,y] of pieces) {
      const r=kind==='striker' ? 24 : 18;
      circle(g,x-3,y+8,r,'#50230b99');
      drawDisk(g,x,y,r,kind,this.equipped['棋子']);
    }
  }
  previewHome(slot:string,id:string,x:number,y:number,h:number) {
    // Share textures only. All controls and targets belong to this isolated sample.
    const ratio=h/this.h;
    const clip=node(this.layer,'预览窗口',x,y,390*ratio,h);
    clip.addComponent(Mask);
    const sample=new TableView(clip,this);
    sample.h=this.h;
    sample.layer.setPosition(-195*ratio,h/2);
    sample.layer.setScale(ratio,ratio,1);
    sample.equipped={...this.equipped,[slot]:id};
    sample.theme=clubTheme(sample.equipped);
    sample.court(sample.layer,sample.h,sample.equipped['首页'],this.resumable);
    return sample;
  }
  prizeIcon(id:string,x:number,y:number,size:number,parent=this.layer) {
    const item=GOODS.find(g=>g.id===id);
    if(item?.slot.startsWith('主题')) themeBadge(parent,item.slot,id,x,y,size);
    else this.emblem(id?'item-'+id:'coin',x,y,size,parent);
  }
  previewItem(slot:string,id:string,x:number,y:number,size:number,animate:boolean) {
    const stage=node(this.layer,'试穿'+slot,x,y);
    const scale=size/240;
    stage.setScale(scale,scale,1);
    if (slot==='转场') return transitionBadge(stage,this.theme,id);
    if (slot.startsWith('主题')) return themeBadge(stage,slot,id,0,0,230);
    switch(slot) {
      case '头像': this.portrait(0,0,102,id,undefined,stage); break;
      case '装饰': this.portrait(0,0,102,undefined,id,stage); break;
      case '棋桌': this.sampleBoard(stage,-115,-115,230,id); break;
      case '首页': {
        const court=node(stage,'庭院预览',-78,-120);
        court.setScale(.4,.4,1);
        this.court(court,600,id); break;
      }
      case '布局': {
        const west=id==='west-seat';
        this.sampleBoard(stage,-88,-119,176);
        const controls=node(stage,'左右手布局',-118,64);
        controls.setScale(.77,.77,1);
        this.slider(west?66:0,5,236,46,controls);
        this.cancelSlot(west?0:242,0,controls);
        break;
      }
      case '棋子': case '碰撞': {
        const pair=node(stage,'实战棋子');
        pair.setScale(2.72,2.72,1);
        const g=pair.addComponent(Graphics);
        const skin=slot==='棋子'?id:this.equipped['棋子'];
        drawDisk(g,-18,5,18,'white',skin);
        drawDisk(g,18,-5,18,'black',skin);
        if(slot==='碰撞' && id) {
          const spark=node(pair,'碰撞火花');
          impactSpark(spark.addComponent(Graphics),id,0,0,14);
          if(animate) tween(spark).set({scale:new Vec3(.28,.28,1)})
            .to(.4,{scale:new Vec3(1.34,1.34,1)},{easing:'quadOut'}).delay(.55).union().repeatForever().start();
        }
        break;
      }
      case '表情':
        this.sticker('taunt',-117,-58,116,stage);
        this.sticker('praise',1,-58,116,stage); break;
      case '回复':
        this.emblem('item-'+id,0,-24,166,stage);
        this.sheet(-85,58,170,51,stage);
        this.text('承让了！',-85,58,170,51,25,'#613413',false,stage); break;
      default: this.emblem('item-'+id,0,0,210,stage);
    }
  }
  private woodBoard(x:number,y:number,size:number,miniature:boolean,parent=this.layer,skin=this.equipped['棋桌']) {
    const board = node(parent,'枫木棋盘',x,y);
    board.setScale(size/1000,size/1000,1);
    this.art('board',-8,-8,1016,1016,board).color=color(skin==='seaglass'?'#769b82':skin==='walnut'?'#683422':'#804236');
    const lip = node(board,'红木内框').addComponent(Graphics);
    rect(lip,53,53,894,894,'#481e0d',46);
    rect(lip,58,58,884,884,'#914522',43);
    rect(lip,63,63,874,874,'#361e11',40);
    this.art('maple',70,70,860,860,board).color=color(
      skin==='seaglass' ? '#9ed8c6' : skin==='walnut' ? '#cc9875' : '#fff6ef');
    if (skin==='seaglass') rect(node(board,'青瓷釉色').addComponent(Graphics),70,70,860,860,'#76ddcdb5',29);
    markBoard(board,miniature);
    return board;
  }
  makeBoard(x: number, y: number, size: number) {
    this.board = { x, y, size };
    const overlay = this.woodBoard(x,y,size,false);
    this.surface = node(overlay, '袋口与机关').addComponent(Graphics);
    this.inkLayer = node(overlay, '棋子').addComponent(Graphics);
    this.aimLayer = node(overlay, '出杆提示').addComponent(Graphics);
    const contact = node(overlay, '碰撞接触点').addComponent(Graphics);
    // Unit ghost disk, scaled to the striker radius at first contact.
    for (let i = 0; i < 15; i++) {
      const angle = (2 * Math.PI * i) / 15;
      circle(contact, 24 * Math.cos(angle), 24 * Math.sin(angle), 2.8, '#fff9de');
    }
    contact.node.active = false;
    this.rays = {
      cue: makeGuide(overlay, '母球路线', '#fff9de', 'cue'),
      object: makeGuide(overlay, '子球路线', '#08766e', 'arrow'),
      pull: makePowerGuide(overlay, this.wide ? 176 : 318),
      contact: contact.node,
    };
  }
  scenery(game: any, seat = 0) {
    const g = this.surface;
    if (!g) return;
    g.clear();
    if (game.variant === 'marsh')
      for (let y = 155; y <= 845; y += 21) line(g, 929, y, 929, y + 12, 8, '#56776c');
    for (const [px, py] of pocketsFor(game)) drawPocket(g,px,py,game.pocketRadius ?? 32);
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
      const edge = drawDisk(g,x,y,r,c.kind,equipped['棋子'],!!(c.symbol || c.value));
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
    if (this.rail) this.rail.active = this.wide || !aim?.power || gesture.cancelReady;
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
    const clear = length - (cue.contact ? game.striker.r : 0);
    placeGuide(rays.cue, striker, dx, dy, game.striker.r, clear);
    const { x, size } = this.board;
    const side = dx > 0 ? striker.x + x * 1000 / size : (this.width - x) * 1000 / size - striker.x;
    const available = (side - 17) / Math.max(.001, Math.abs(dx));
    placePowerGuide(rays.pull, striker, dx, dy, game.striker.r, aim.power, clear, available);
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
