import * as cc from '../vendor/cocos/cc.js';
import { Paint } from './Paint.js';
                                          
                                                
import { drawPage } from './Pages.js';
import { drawPlay, drawPause, drawResult } from './Play.js';
import { themes } from './Harbor.js';
const host = globalThis       ;
function insets(height        ) {
  try {
    if (host.wx?.getMenuButtonBoundingClientRect) {
      const win = host.wx.getWindowInfo?.() || host.wx.getSystemInfoSync();
      const ratio = 390 / win.windowWidth;
      const pad = Math.max(0, (win.windowHeight * ratio - height) / 2);
      return [
        Math.max(0, (host.wx.getMenuButtonBoundingClientRect().bottom + 4) * ratio - pad),
        Math.max(0, (win.windowHeight - win.safeArea.bottom + 3) * ratio - pad),
      ];
    }
    const style = host.getComputedStyle(host.document.documentElement);
    const factor =
      height / Math.max(1, host.document.getElementById('GameCanvas')?.clientHeight || height);
    return ['--top', '--bottom'].map((k) =>
      Math.max(0, (parseFloat(style.getPropertyValue(k)) || 0) * factor),
    );
  } catch {
    return [0, 0];
  }
}
function hudTexture() {
  const texture = new cc.Texture2D();
  texture.setFilters(cc.Texture2D.Filter.LINEAR, cc.Texture2D.Filter.LINEAR);
  return texture;
}
export class Hud {
  root         ;
  camera           ;
  sprite           ;
  surface     ;
  texture              ;
  frame                ;
  pen       ;
  controls            = [];
  width = 390;
  height = 844;
  key = '';
  top = 0;
  bottom = 0;
  headerRight = 380;
  menuRight = Infinity;
  k = 1;
  dx = 0;
  prev = -1;
  constructor(scene          , images     ) {
    this.root = new cc.Node('晴港 · 游戏界面');
    this.root.layer = cc.Layers.Enum.UI_2D;
    scene.addChild(this.root);
    this.root.addComponent(cc.UITransform);
    const canvas = this.root.addComponent(cc.Canvas);
    const cn = new cc.Node('UI Camera');
    scene.addChild(cn);
    this.camera = cn.addComponent(cc.Camera);
    this.camera.projection = cc.Camera.ProjectionType.ORTHO;
    this.camera.near = 0.1;
    this.camera.far = 2000;
    this.camera.visibility = cc.Layers.Enum.UI_2D;
    this.camera.priority = 10;
    this.camera.clearFlags = cc.Camera.ClearFlag.DEPTH_ONLY;
    canvas.cameraComponent = this.camera;
    const layer = new cc.Node('Harbor UI');
    layer.layer = cc.Layers.Enum.UI_2D;
    this.root.addChild(layer);
    layer.addComponent(cc.UITransform);
    this.sprite = layer.addComponent(cc.Sprite);
    this.sprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
    this.surface = host.wx?.createCanvas?.() || host.document.createElement('canvas');
    this.pen = new Paint(this.surface.getContext('2d'), images);
    this.texture = hudTexture();
    this.frame = new cc.SpriteFrame();
  }
  resize(w        , h        ) {
    this.width = w;
    this.height = h;
    const padding = insets(h);
    const tap = !host.wx && host.SmallGamesTapViewport?.project(w, h);
    this.top = Math.min(125, tap ? tap.top : padding[0]);
    this.bottom = Math.min(60, padding[1]);
    this.k = Math.min(1, (h - this.top - this.bottom) / 610);
    this.dx = (w - w * this.k) / 2;
    this.menuRight = tap ? (tap.menu.right - this.dx) / this.k + 7 : Infinity;
    this.headerRight = tap
      ? (tap.rightAt(this.dx + 380 * this.k, this.top + 6 * this.k, 62 * this.k) - this.dx) / this.k
      : 380;
    this.root.getComponent(cc.UITransform) .setContentSize(w, h);
    this.root.setPosition(w / 2, h / 2, 0);
    this.camera.node.setPosition(w / 2, h / 2, 1000);
    this.camera.orthoHeight = h / 2;
    const dpr = host.wx ? 1.5 : Math.max(1.5, Math.min(host.devicePixelRatio || 1, 2));
    const width = Math.ceil(w * dpr),
      height = Math.ceil(h * dpr);
    if (width !== this.texture.width || height !== this.texture.height) {
      // WebGL can retain the old binding after an in-place texture resize. A new frame
      // and texture refresh the sprite without changing its position or input coordinates.
      if (!host.wx && this.sprite.spriteFrame) {
        this.sprite.spriteFrame = null;
        this.frame.destroy();
        this.texture.destroy();
        this.texture = hudTexture();
        this.frame = new cc.SpriteFrame();
      }
      this.surface.width = width;
      this.surface.height = height;
      this.texture.reset({ width, height, format: cc.Texture2D.PixelFormat.RGBA8888 });
      this.frame.reset({
        texture: this.texture,
        rect: new cc.Rect(0, 0, width, height),
        originalSize: new cc.Size(width, height),
      });
      this.frame.packable = false;
      this.sprite.spriteFrame = this.frame;
    }
    this.sprite.node.getComponent(cc.UITransform) .setContentSize(w, h);
    this.key = '';
  }
  at(x        , y        ) {
    for (let i = this.controls.length - 1; i >= 0; i--) {
      const c = this.controls[i];
      if (!c.disabled && x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return c;
    }
    return null;
  }
  draw(g           ) {
    const p = this.pen,
      c = p.c,
      menu = g.screen !== 'running',
      t = g.ambient,
      age = t - g.entered;
    const motion = !g.progress.reducedMotion;
    const animated =
      (motion &&
        (age < 0.32 || g.screen === 'home' || g.screen === 'result' || g.screen === 'item')) ||
      !menu ||
      g.spin ||
      g.lock;
    const stamp = [
      g.screen,
      g.page.tab,
      g.page.index,
      g.page.level,
      g.page.loading,
      g.page.loaded,
      g.page.error,
      g.page.exit,
      g.page.prize,
      g.pressed?.id,
      g.inputCount,
      g.toast,
      g.lock,
      g.rewardPending,
      g.rewardMessage,
      g.guide,
      g.harbor.syncMessage,
      g.harbor.fault,
      g.selected,
      g.harbor.wallet.balance,
      g.harbor.unlocked,
      g.harbor.room?.seq,
      g.harbor.online,
      g.harbor.serviceClosed,
      g.harbor.connecting,
      g.harbor.order?.action,
      g.harbor.pending?.id,
      Math.floor(t / 5),
    ].join('/');
    if (stamp === this.key && (!animated || t - this.prev < 1 / (menu ? 24 : 32))) return;
    this.prev = t;
    this.key = stamp;
    p.motion = motion;
    p.t = motion ? t : 0;
    p.pressed = g.pressed?.id || '';
    const gear = g.gear;
    const theme = Math.max(0, themes.indexOf(gear['主题']));
    p.primary =
      gear['主题色'] === 'sea-glass'
        ? 'teal'
        : gear['主题色'] === 'sakura'
          ? 'red'
          : ['blue', 'teal', 'blue', 'lilac', 'red', 'lilac'][theme];
    p.h = (this.height - this.top - this.bottom) / this.k;
    p.controls = [];
    c.save();
    c.scale(this.surface.width / this.width, this.surface.height / this.height);
    c.clearRect(0, 0, this.width, this.height);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const playing = g.screen === 'running',
      paused = g.screen === 'paused',
      result = g.screen === 'result';
    const reveal = result && motion ? Math.min(1, Math.max(0, (age - 0.52) * 3.6)) : 1;
    if (!playing && !paused && reveal > 0) {
      c.globalAlpha = reveal;
      if (g.screen === 'home') {
        const v = Math.sin(p.t * 1.32) * 1.8;
        p.image('harbor', 0, -3, -3 + v, 396, this.height + 8, 0, true, 0.49, 0.12);
        p.box(
          0,
          this.height - 218,
          390,
          218,
          0,
          p.grad(this.height - 218, 218, ['rgba(4,49,96,0)', 'rgba(8,50,102,.53)']),
        );
      } else {
        p.image('streets', theme, 0, 0, 390, this.height);
        p.box(
          0,
          0,
          390,
          this.height,
          0,
          p.grad(0, this.height, ['rgba(24,142,226,.1)', 'rgba(7,61,123,.3)']),
        );
      }
    } else if (paused) p.box(0, 0, 390, this.height, 0, 'rgba(4,25,47,.67)');
    c.translate(this.dx, this.top);
    c.scale(this.k, this.k);
    if (menu && motion) {
      const q = Math.max(0, 1 - (result ? age - 0.52 : age) / 0.22);
      p.entrance(gear['转场'], g.direction, q, 390, p.h);
    }
    if (playing) drawPlay(p, g);
    else if (paused) drawPause(p, g);
    else if (result) {
      if (reveal > 0) drawResult(p, g);
    } else drawPage(p, g, theme);
    if (g.lock) {
      p.controls = [];
      if (t - g.lockedAt > 0.18) {
        p.box(80, p.h * 0.5 - 28, 230, 56, 26, 'rgba(11,45,91,.93)', '#e1fcff', 2);
        c.save();
        c.translate(111, p.h * 0.5);
        c.rotate(p.t * 6);
        p.glyph('refresh', 0, 0, 24);
        c.restore();
        p.text(g.lock, 208, p.h * 0.5, 17, '#fff', 154);
      }
    } else if (g.toast && !playing && reveal > 0) {
      const y = paused ? p.h * 0.18 : p.h - 95;
      p.box(32, y - 22, 326, 44, 22, 'rgba(12,42,85,.96)', '#ebfaff', 1.8);
      p.text(g.toast, 195, y, 16, '#fff9de', 296);
    }
    c.restore();
    this.controls = p.controls.map((b) => ({
      ...b,
      x: this.dx + b.x * this.k,
      y: this.top + b.y * this.k,
      w: b.w * this.k,
      h: b.h * this.k,
    }));
    this.texture.uploadData(this.surface);
  }
  destroy() {
    this.sprite.spriteFrame = null;
    this.frame.destroy();
    this.texture.destroy();
    this.camera.node.destroy();
    this.root.destroy();
    this.surface.width = 1;
    this.surface.height = 1;
  }
}
