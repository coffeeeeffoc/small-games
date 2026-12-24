import { signage } from './furniture.ts';
import { createRenderer, assets } from './renderer.ts';
import { Field } from './field.mjs';
import { Club } from './club.mjs';
import { Rooms, roomCode } from './race.mjs';
import { Controls } from './controls.mjs';
import { journal } from './archive.mjs';
import { soundtrack } from './sound.mjs';
import { Paint } from './paint.mjs';
import { settings, handbook, tips, handoff, effects } from './menus.mjs';
import { play } from './play.mjs';
import { mapPage } from './map.mjs';
import { home, levels, brief, result, album, detail, duel, finish } from './gallery.mjs';
import {
  cabinet,
  profile,
  players,
  messages,
  letter,
  stickers,
  rooms,
  room,
  ranking,
} from './salon.mjs';
import { tasks, wheel, shop, item, trial, prizes } from './rewards.mjs';
import { missions, area, walks, places } from './trail.mjs';

const screens = {
  home,
  levels,
  brief,
  album,
  detail,
  play,
  settings,
  pause: settings,
  help: handbook,
  map: mapPage,
  result,
  duel,
  handoff,
  finish,
  club: cabinet,
  rewards: cabinet,
  profile,
  member: profile,
  players,
  lobby: messages,
  mail: messages,
  letter,
  stickers,
  rooms,
  room,
  rank: ranking,
  tasks,
  wheel,
  prizes,
  shop,
  bag: shop,
  item,
  trial,
};
export async function startBund(host) {
  const gl = host.surface.getContext('webgl', {
    alpha: false,
    antialias: true,
    depth: true,
    preserveDrawingBuffer: false,
  });
  if (!gl) throw Error('无法创建 WebGL 画面，请开启硬件加速');
  let loaded = 0;
  const total = Object.keys(assets).length;
  const art = {};
  // Asset order is intentionally all-around. No post-start network or camera-triggered loading.
  const [storage] = await Promise.all([
    host.storage(),
    ...Object.entries(assets).map(async ([id, file]) => {
      art[id] = await host.image(file);
      host.progress(++loaded, total);
    }),
  ]);
  art.signs = signage(host.canvas());
  const renderer = createRenderer(gl, art);
  let app;
  const log = await journal(storage, host.reduce, (t) => app?.toast(t));
  app = new Bund(host, gl, art, renderer, storage, log);
  host.bind(app);
  app.resize();
  app.home();
  app.frameAt(host.now());
  if (Object.hasOwn(walks, host.route)) {
    const [from, to] = walks[host.route];
    app.free(from);
    app.navigate(to);
  } else if (Object.hasOwn(places, host.route)) app.free(host.route);
  void app.club.refresh().then(() => {
    if (host.room) app.join(host.room);
  });
  return app;
}
export class Bund extends Field {
  constructor(host, gl, art, renderer, storage, log) {
    super();
    this.host = host;
    this.gl = gl;
    this.art = art;
    this.renderer = renderer;
    this.storage = storage;
    this.journal = log;
    this.data = log.data;
    this.settings = this.data.settings;
    if (host.detail) this.settings.detail = host.detail;
    this.dev = !!host.dev;
    this.hud = host.canvas();
    this.u = new Paint(this, this.hud.getContext('2d'));
    this.controls = new Controls(this);
    this.club = new Club(this);
    this.rooms = new Rooms(this);
    this.sound = soundtrack(host, this.settings);
    this.stack = [];
    this.clock = 0;
    this.lastMix = 0;
    this.lastPaint = 0;
    this.fps = 0;
    this.frames = 0;
    this.sample = 0;
    this.frameAt = this.frameAt.bind(this);
  }
  get view() {
    return this.stack[this.stack.length - 1];
  }
  get screen() {
    return this.view?.screen;
  }
  get rewardsReady() {
    const c = this.club;
    return (
      (!c.network || c.online) &&
      (c.owned.lastSign < c.day || c.tasks.some((t) => !t.claimed && t.progress >= t.target))
    );
  }
  get outfit() {
    const equipped = this.club.equipment;
    if (this.screen === 'trial') equipped[this.view.item.slot] = this.view.item.id;
    return equipped;
  }
  get film() {
    return { amber: 1, silver: 2 }[this.outfit.主题] || 0;
  }
  save() {
    return this.dev ? Promise.resolve() : this.journal.write();
  }
  done(key) {
    if (!this.data.seen.includes(key)) {
      this.data.seen.push(key);
      void this.save();
      this.dirty();
    }
  }
  dismiss() {
    if (this.tip) this.done(this.tip.key);
    this.tip = null;
    this.dirty();
  }
  replayTips() {
    this.settings.guide = true;
    this.data.seen = [];
    this.save();
    this.toast('引导已开启，下次进入可重新查看');
  }
  dirty() {
    this.changed = true;
  }
  toast(text) {
    this.notice = { text, until: this.clock + 2.4 };
    this.dirty();
    this.host.announce(text);
  }
  confirm(title, body, yes, ok, cancel) {
    this.controls.reset();
    this.host.unlock();
    this.modal = { title, body, yes, ok, cancel };
    this.dirty();
  }
  closeModal() {
    this.modal = null;
    this.dirty();
  }
  async input(title, placeholder, max, callback, value = '', allowEmpty = false) {
    if (this.waiting) return;
    const v = this.view;
    this.waiting = true;
    this.host.unlock();
    this.controls.reset();
    try {
      const res = await this.host.input(title, placeholder, max, value);
      if (res !== null && this.view === v) {
        const text = res.trim();
        if ((text || allowEmpty) && text.length <= max) return callback(text);
        this.toast('请输入 1～' + max + ' 个字');
      }
    } finally {
      this.waiting = false;
      if (!this.disposed) {
        this.sound.pause(!!this.hidden);
        this.resize();
      }
    }
  }
  message(person) {
    this.input(person ? '写给 ' + person.name : '发到聊天大厅', '请勿输入隐私信息', 80, (text) =>
      this.club.send(text, person?.id),
    );
  }
  async invite(person) {
    if (!this.club.require()) return;
    this.confirm(
      '发布约战',
      person ? '创建公开房并邀请 ' + person.name + '。' : '创建公开房，在聊天大厅邀请在线旅人。',
      async () => {
        await this.rooms.operate('create');
        if (this.rooms.room?.status === 'waiting')
          await this.club.send('来外滩比比谁的记性好', person?.id, this.rooms.room.code);
      },
      '创建并邀请',
    );
  }
  join(code) {
    if (!roomCode(code)) return this.toast('邀请房号无效');
    if (!this.club.require()) return;
    if (this.rooms.blocked) return this.offerReturn();
    this.confirm(
      '加入约战',
      '房号 ' + code + '。公开房请直接加入，密码房请另行向好友索取密码。',
      () => {
        this.input(
          '房间密码',
          '公开房留空即可',
          32,
          (p) => this.rooms.operate('join', code, p),
          '',
          true,
        );
      },
      '下一步',
    );
  }
  async share() {
    const code = this.rooms.room?.code;
    if (!code || !roomCode(code)) return;
    try {
      const message = await this.host.share(code);
      if (message) this.toast(message);
    } catch {
      this.toast('分享未完成，房号 ' + code);
    }
  }
  offerReturn() {
    if (!this.rooms.pending) return;
    this.confirm(
      '返回约战',
      '上一场约战仍有返房记录。重新连接后会同步服务器进度。',
      () => this.rooms.operate('recover'),
      '重新连接',
      '稍后',
    );
  }
  read(m, system) {
    this.data.read = [...new Set([...this.data.read, (system ? 'a' : '') + m.id])].slice(-160);
    this.save();
    this.open('letter', { m, system });
  }
  award({ message, prize }) {
    if (prize && this.screen === 'wheel') {
      this.spin = {
        message,
        index: prize.index,
        start: this.clock,
        duration: this.settings.steady ? 0.08 : 1.66,
        prizes: this.pool || this.club.prizes,
      };
    } else this.toast(message);
    this.dirty();
  }
  spinWheel(paid) {
    this.pool = this.club.prizes;
    this.club.pay(paid ? 'drawPaid' : 'draw');
  }
  tryOn(item) {
    this.open('trial', { item });
    this.preview(item);
  }
  preview(item) {
    if (item.id === 'glints') this.spark = this.clock + 0.77;
    if (item.slot === '转场') this.transition = this.clock + 0.34;
    this.sound.play(item.id === 'bell' ? 'bell' : 'focus', 0.55);
    if (this.settings.steady && ['特效', '转场'].includes(item.slot)) this.toast('减弱动态已开启');
    this.dirty();
  }
  setting(key, value) {
    this.settings[key] = value;
    if (key === 'detail') this.resize();
    if (key === 'buzz' && value) this.host.buzz();
    this.save();
    this.dirty();
  }
  home() {
    this.rememberWalk();
    this.cancelRecord();
    this.session = null;
    this.rooms.room = null;
    this.rooms.password = '';
    this.reset('home');
  }
  reset(screen, options = {}) {
    this.stack = [];
    this.open(screen, options);
  }
  swap(screen) {
    this.stack.pop();
    this.open(screen);
  }
  open(screen, options = {}) {
    this.dismiss();
    this.modal = this.notice = null;
    const v = { screen, page: 0, tab: 0, ...options };
    this.stack.push(v);
    if (tips[screen] && this.settings.guide && !this.data.seen.includes(screen))
      this.tip = { text: tips[screen], key: screen, until: this.clock + 3.6 };
    if (screen === 'rank') this.rankLevel(1);
    if (screen === 'wheel') this.spin = null;
    if (['club', 'rooms', 'players', 'mail', 'lobby', 'rewards', 'tasks'].includes(screen))
      this.club.next = 0;
    this.nav();
  }
  nav() {
    if (!this.playing) this.host.unlock();
    this.transition = this.clock + 0.34;
    this.controls.reset();
    this.u.items = [];
    this.host.phase(this);
    this.dirty();
  }
  back() {
    if (this.waiting || this.rooms.changing) return;
    if (this.modal) return this.closeModal();
    if (this.playing && this.session.run.paper) return this.command('close');
    if (this.playing) return this.pause();
    if (this.screen === 'pause') return this.resume();
    if (this.screen === 'room') return this.leave();
    this.dismiss();
    this.notice = null;
    if (this.stack.length < 2) return this.home();
    this.stack.pop();
    this.nav();
    if (this.playing) this.host.focus();
  }
  tab(i) {
    this.view.tab = i;
    this.view.page = 0;
    if (this.screen === 'rank') this.rankLevel(this.view.level || 1);
    this.dirty();
  }
  tabPage(n) {
    this.view.page = n;
    this.dirty();
  }
  rankLevel(level) {
    this.view.level = level;
    this.view.page = 0;
    void this.club.rank(this.view.tab, level);
  }
  resize() {
    const { surface } = this.host,
      { w, h, pixel, rotate = false, capsule = 0, left = 0, right = 0 } = this.host.dimensions();
    const cap =
      this.settings.detail === 'low' ? 1030 : this.settings.detail === 'high' ? 2048 : 1664;
    const density = Math.min(pixel, cap / w, Math.sqrt((1920 * 1080) / (w * h)));
    this.hud.width = Math.max(1, Math.round(w * density));
    this.hud.height = Math.max(1, Math.round(h * density));
    surface.width = rotate ? this.hud.height : this.hud.width;
    surface.height = rotate ? this.hud.width : this.hud.height;
    const k = Math.min((w - 2 * Math.max(left, right)) / 760, h / 388);
    const width = Math.min(1140, (w - 2 * Math.max(left, right)) / k),
      height = Math.min(h / k, 606);
    const dx = (w - width * k) * 0.5,
      dy = (h - height * k) * 0.5;
    this.size = {
      rotate,
      w: width,
      h: height,
      k: k * density,
      left: dx * density,
      top: dy * density,
      capsule: Math.max(0, (capsule - dx) / k),
      scale: k,
      dx,
      dy,
    };
    this.controls.reset();
    this.host.resized?.(this.size);
    this.dirty();
  }
  hide(flag) {
    if (flag === this.hidden) return;
    this.hidden = flag;
    this.last = 0;
    this.controls.reset();
    this.sound.pause(flag || !!this.waiting);
    if (flag && this.playing && !this.session.online && !this.waiting) this.pause();
    if (!flag) {
      this.rooms.next = this.club.next = 0;
      this.dirty();
    }
  }
  rebuild() {
    this.renderer = createRenderer(this.gl, this.art);
    this.resize();
    this.hide(false);
  }
  frameAt(now) {
    if (this.disposed) return;
    this.loop = this.host.frame(this.frameAt);
    if (this.hidden) return;
    const dt = this.last ? Math.max(0, Math.min(5, (now - this.last) / 1000)) : 0;
    this.last = now;
    this.clock += dt;
    if (this.tip && this.tip.until < this.clock) this.dismiss();
    if (this.notice && this.notice.until < this.clock) {
      this.notice = null;
      this.dirty();
    }
    if (this.spin && !this.spin.stopped && this.clock - this.spin.start >= this.spin.duration) {
      this.spin.stopped = true;
      this.sound.play('win', 0.47);
      this.dirty();
    }
    this.club.tick();
    void this.rooms.poll();
    if (this.playing && !this.modal && !this.waiting) this.tick(dt);
    if (this.clock - this.lastMix >= 0.1) {
      this.lastMix = this.clock;
      this.sound.mix(
        this.camera,
        this.time,
        this.playing,
        this.playing && this.session.mode === 'tail',
        this.playing && !!this.session.echo,
      );
    }
    const moving = this.playing || this.screen === 'home' || this.screen === 'trial';
    const animating =
      this.clock < Math.max(this.transition || 0, this.flash || 0, this.spark || 0) ||
      (this.screen === 'wheel' && this.spin && !this.spin.stopped);
    const gap = moving && this.playing ? 0 : moving || animating ? 30 : 650;
    if (!this.changed && now - this.lastPaint < gap) return;
    this.lastPaint = now;
    const refresh = this.changed || this.playing || animating || this.afterFx;
    this.afterFx = !!animating;
    this.renderer.scene(this.camera, this.time, this.film, this.show, this.layer);
    if (refresh) {
      this.changed = false;
      this.u.begin();
      screens[this.screen](this, this.u, this.view);
      effects(this, this.u);
      this.host.buttons(this.u.items, this);
    }
    this.renderer.overlay(this.hud, !!refresh);
    this.frames++;
    if (this.clock - this.sample >= 1) {
      this.fps = Math.round(this.frames / (this.clock - this.sample));
      this.frames = 0;
      this.sample = this.clock;
    }
  }
  snapshot() {
    const s = this.session,
      g = s?.run;
    return {
      screen: this.screen,
      phase: this.playing ? 'playing' : s ? 'paused' : 'home',
      mode: s?.mode,
      stamps: this.data.stamps.length,
      listening: s?.echo && {
        id: s.echo.rounds[s.echo.index].id,
        solved: s.echo.solved,
        index: s.echo.index,
      },
      heard: this.data.echoes.slice(),
      show: !!s?.show,
      objects: g?.def.mode === 'duel' ? s.layer.props.map((p) => p.kind) : undefined,
      mission: g?.def.id,
      stage: g?.phase,
      state: g?.state,
      paper: g?.paper,
      round: g?.round,
      location: area(this.camera),
      distance: s?.metres,
      stampsFound: this.data.stamps.slice(),
      cam: { ...this.camera },
      target: s?.target,
      near: s?.near,
      count: g?.count,
      score: g?.score,
      misses: g?.misses,
      tick: g?.tick,
      time: this.time,
      unlocked: missions.length,
      completed: Object.keys(this.data.best),
      exposure: g?.exposure,
      glance: g?.glance,
      warning: g?.warning,
      hidden: g?.hiding,
      ready: true,
      draws: this.renderer.draws,
      triangles: this.renderer.triangles,
      fps: this.fps,
      online: this.club.online,
      rank: this.club.scoreStatus,
      verified: this.club.verified,
      balance: this.club.owned.balance,
      duel: this.rooms.room?.status,
      room: this.rooms.room?.code,
      note: this.notice?.text || s?.barrier?.text || s?.note?.main,
      obstruction: s?.barrier && [s.barrier.text, s.barrier.sub].filter(Boolean).join(' · '),
      stick: this.controls.joy && {
        x: this.controls.joy.cx,
        y: this.controls.joy.cy,
        dx: this.controls.joy.dx,
        dy: this.controls.joy.dy,
      },
      assisted: !!s?.assist,
      buttons: this.u.items.map((b) => b.id),
    };
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.host.cancel(this.loop);
    this.sound.dispose();
    this.renderer.dispose();
    this.cancelRecord();
    this.host.dispose?.();
    void this.journal.close();
  }
}
