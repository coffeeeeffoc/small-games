import {
  createGame,
  createEndlessGame,
  stepGame,
  FIXED_STEP,
  LEVELS,
  launchBall,
  fireBolt,
  canRevive,
  reviveGame,
  setPaused,
  boltTarget,
  rushCompare,
  RUSH_TICKS,
} from './core.mjs';
import { completeLevel, unlockedCount } from './progress.mjs';
import { Effects } from './effects.mjs';
import { Painter, clamp, layout } from './paint.mjs';
import { Logbook, copy } from './archive.mjs';
import { Club } from './club.mjs';
import { Race, Rooms } from './race.mjs';
import { aimAt, controlBox } from './render.mjs';
import { drawPage } from './pages.mjs';

const isInside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
const localModes = ['campaign', 'endless'];
const ranks = {
  local: '本地挑战',
  connecting: '正在连接…',
  recording: '成绩验证中',
  syncing: '同步成绩中…',
  finished: '成绩已验证',
  unavailable: '离线挑战 · 本局不入榜',
  'update-required': '请更新游戏后再冲榜',
  practice: '试玩 · 不计进度',
};
export const grade = (s) =>
  s?.phase === 'won' ? 1 + Number(s.lives >= 2) + Number(s.perfect >= 3 && !s.usedRevive) : 0;
export class RescueApp {
  constructor(platform) {
    this.platform = platform;
    this.u = new Painter(platform.ctx, platform.art);
    this.log = new Logbook(platform, (text) => this.toast(text));
    this.club = new Club(this);
    this.rooms = new Rooms(this);
    this.stack = [{ id: 'home' }];
    this.viewCache = new Map();
    this.game = null;
    this.duel = null;
    this.fx = new Effects();
    this.time = 0;
    this.since = 0;
    this.rev = 0;
    this.rewardToken = 0;
    this.keys = new Set();
    this.scoreStatus = 'local';
    this.pointer = null;
    this.recorder = platform.recorder?.((status) => {
      this.scoreStatus = status;
      if (status === 'update-required') this.toast(ranks[status]);
    });
    this.size = layout(390, 844);
  }
  async init() {
    await this.club.start();
    this.incoming(this.platform.query || {});
    this.toScreen();
    return this;
  }
  incoming(q) {
    if (q.room && /^[0-9A-F]{12}$/.test(q.room) && this.club.online) {
      this.invite = q.room;
      if (this.view.id === 'home' && this.data.room !== q.room)
        this.open('invite', { code: q.room });
    }
    if (q.challenge === 'rescue-v1') {
      const i = LEVELS.findIndex((l) => l.id === q.level);
      const clean = (n) => (/^[0-6]$/.test(String(n)) ? Number(n) : 0);
      if (i >= 0)
        this.challenge = { index: i, rescued: clean(q.targetRescued), combo: clean(q.targetCombo) };
    }
  }
  get data() {
    return this.log.data;
  }
  get settings() {
    return this.data.settings;
  }
  get progress() {
    return this.data.progress;
  }
  get view() {
    return this.stack[this.stack.length - 1];
  }
  get screen() {
    return this.view.id;
  }
  get outfit() {
    return this.preview || this.equipment || {};
  }
  get face() {
    return this.outfit['头像'] === 'portrait' ? 2 : this.outfit['头像'] === 'medal' ? 3 : 0;
  }
  get scene() {
    return this.outfit['主题'] || this.progress.theme;
  }
  get color() {
    return (
      { 'sea-glass': 'teal', sakura: 'rose', lilac: 'lilac' }[this.outfit['主题色']] || 'orange'
    );
  }
  get current() {
    return unlockedCount(this.progress) - 1;
  }
  get name() {
    return this.club.lobby.me?.name || this.data.name;
  }
  get countdown() {
    return this.duel?.countdown || 0;
  }
  get remaining() {
    return this.duel?.remaining ?? 0;
  }
  get opponent() {
    return this.duel?.handoff && !this.duel.first ? null : this.duel?.rival;
  }
  get syncIssue() {
    return this.rooms.issue ? '正在恢复原对局…' : this.duel?.stale ? '对手同步中…' : '';
  }
  get rankingNote() {
    if (this.game?.usedRevive) return '已补球 · 本局不入榜';
    if (this.practice) return '试玩 · 不计进度，不入榜';
    if (this.shared) return '好友挑战 · 本局不入榜';
    if (this.duel) return this.resultNote;
    return ranks[this.scoreStatus] || ranks.local;
  }
  save() {
    return this.log.save();
  }
  pageTip(text) {
    this.toast(text);
    this.notice.view = this.view;
  }
  toast(text, duration = 2.35) {
    this.notice = { text, until: this.time + duration };
  }
  done(step) {
    if (!this.data.steps[step]) {
      this.data.steps[step] = true;
      void this.save();
    }
  }
  teach(step, target, text, y = this.size.h - 30) {
    if (this.settings.guide && !this.data.steps[step] && !this.tip)
      this.tip = { step, target, text, y };
  }
  sound(id) {
    if (this.settings.sound && !this.hidden)
      this.platform.audio.play(id, this.outfit['音效'] === 'chime');
  }
  music() {
    this.platform.audio.music(
      !!this.settings.music && !this.hidden && !this.rewardBusy,
      this.screen === 'play',
    );
  }
  set(k, v) {
    this.settings[k] = v;
    if (k === 'sound') {
      this.progress.sound = v;
      this.sound('rescue1');
    }
    if (k === 'vibration' && v) this.platform.haptic?.();
    this.music();
    void this.save();
  }
  ask(title, value, limit, then, secret = false) {
    const page = this.view;
    this.cancelTouch();
    this.platform.input({ title, value, limit, secret }, (text) => {
      if (!this.disposed && this.view === page && text != null) then(text);
    });
  }
  async share(text, params = {}) {
    let result;
    try {
      result = await this.platform.share({ text, params });
    } catch {}
    this.toast(
      { shared: '已打开分享面板', copied: '链接已复制', cancelled: '已取消分享' }[result?.status] ||
        '暂时无法分享，请稍后重试',
    );
  }
  challengeRun() {
    const q = this.challenge;
    if (!q) return;
    if (q.index > this.current) return this.toast('完成上一关，解锁好友航线');
    this.start(q.index, { shared: true });
  }
  shareLevel() {
    const s = this.game;
    if (!s) return;
    const challenge = s.mode === 'campaign' && !this.practice;
    this.share(
      s.level.name +
        ' · 我已救回 ' +
        s.totalRescued +
        ' 人，最高 ' +
        s.bestRescueCombo +
        ' 连救' +
        (s.usedRevive ? '（补球）' : '') +
        '。来接力吧！',
      challenge
        ? {
            challenge: 'rescue-v1',
            level: s.levelId,
            targetRescued: s.rescued,
            targetCombo: s.bestRescueCombo,
          }
        : {},
    );
  }
  cancelTouch() {
    this.pointer = null;
    this.secondary = null;
    this.pressed = null;
    this.keys.clear();
  }
  toScreen(back = false) {
    this.cancelTouch();
    this.since = this.time;
    this.backwards = back;
    if (this.notice?.view && this.notice.view !== this.view) this.notice = null;
    this.tip = null;
    this.platform.screen?.(this.screen, !!this.game);
    this.music();
    if (this.screen === 'leaderboard') {
      this.view.level ??= this.current + 1;
      if (!back || !this.view.rank) void this.club.rank(this.view);
    }
    if (this.screen === 'rooms') void this.club.list();
    if (['mail', 'friends', 'messages', 'store', 'tasks', 'wheel', 'profile'].includes(this.screen))
      void this.club.refresh();
    if (this.screen === 'store' || this.screen === 'settings') this.showcase = null;
  }
  open(id, params = {}) {
    if (this.screen === 'result') this.cancelReward();
    // Reciprocal shortcuts return to the existing page, including the visible
    // selection, search and pagination. A private thread has a separate context.
    const previous = this.stack[this.stack.length - 2];
    if (
      previous?.id === id &&
      ((['store', 'bag'].includes(id) &&
        ['store', 'bag'].includes(this.screen) &&
        params.tab !== undefined) ||
        (id === 'friends' && this.screen === 'messages' && !params.inviting) ||
        (id === 'messages' && this.screen === 'friends' && !previous.peer && !params.peer))
    ) {
      if (params.tab !== undefined && previous.tab !== params.tab) {
        previous.tab = params.tab;
        previous.page = 0;
      }
      return this.back();
    }
    const page = { tab: 0, page: 0, ...this.viewCache.get(id), id, ...params };
    this.stack.push(page);
    this.toScreen();
  }
  confirm(title, message, yes, label = '确认') {
    this.open('confirm', { title, message, yes, label });
  }
  back() {
    if (this.screen === 'play') return this.pause();
    if (this.screen === 'pause') return this.resume();
    if (this.screen === 'result') return this.exitGame();
    if (this.screen === 'handoff') return this.exitGame();
    if (this.screen === 'room' && this.rooms.room?.quickMatch) return this.rooms.op('leave');
    if (this.screen === 'invite') this.invite = null;
    if (this.screen === 'home') return;
    const v = this.stack.pop();
    if (
      ['store', 'bag', 'levels', 'tasks', 'leaderboard', 'friends', 'mail', 'versus'].includes(v.id)
    ) {
      const state = { tab: v.tab, page: v.page };
      if (v.id === 'levels') {
        state.selected = v.selected;
        state.chapter = v.chapter;
      }
      if (v.id === 'leaderboard') state.level = v.level;
      if (v.id === 'friends') state.filter = v.filter;
      this.viewCache.set(v.id, state);
    }
    if (v.id === 'preview') this.preview = null;
    this.toScreen(true);
  }
  home() {
    if (this.duel?.online && this.rooms.active)
      return this.confirm(
        '退出竞速',
        '退出会结束本场竞速，确定离开吗？',
        () => this.rooms.op('leave'),
        '退出',
      );
    this.stop();
    this.preview = null;
    this.stack = [{ id: 'home' }];
    this.toScreen(true);
  }
  roomPage() {
    const index = this.stack.findIndex((v) => v.id === 'room');
    if (index >= 0) this.stack.length = index + 1;
    else this.stack.push({ id: 'room' });
    this.toScreen();
  }
  exitRoom() {
    if (this.duel?.online) this.stop();
    const index = this.stack.findIndex((v) => v.id === 'room');
    if (index > 0) this.stack.length = index;
    if (this.screen === 'invite') this.stack.pop();
    this.toScreen(true);
  }
  exitGame() {
    const online = this.duel?.online;
    this.stop();
    if (online) this.exitRoom();
    else this.toScreen(true);
  }
  stop() {
    ++this.rev;
    this.starting = false;
    this.queuedLaunch = false;
    this.cancelReward();
    this.recorder?.invalidate();
    this.game = null;
    this.duel = null;
    this.practice = false;
    this.shared = false;
    const index = this.stack.findIndex((v) => v.id === 'play');
    if (index >= 0) this.stack.length = index;
    if (this.screen === 'preview') this.preview = this.view.outfit;
  }
  begin(s) {
    this.game = s;
    this.fx = new Effects();
    this.targetX = s.paddle.x;
    this.aim = undefined;
    this.guideKey = null;
    this.accum = 0;
    this.ending = 0;
    this.newBest = false;
    this.stack.push({ id: 'play' });
    this.toScreen();
  }
  async start(i = this.current, { practice = false, shared = false, endless = false } = {}) {
    if (!endless && !practice && i > this.current) return this.toast('完成上一关后解锁');
    if (this.rooms.blocksSolo) return this.toast('请先完成或退出当前房间');
    if (this.rooms.blocked) this.rooms.detach();
    this.stop();
    const run = this.rev;
    this.practice = !!(practice || (this.platform.dev && !this.platform.rankedDev));
    this.shared = shared;
    this.earned = 0;
    this.resultNote = '';
    this.begin(endless ? createEndlessGame() : createGame(i));
    // Play immediately if the gateway hasn't identified its rules yet.
    if (this.recorder && this.club.checkingService) {
      this.scoreStatus = 'unavailable';
      return;
    }
    if (this.recorder && this.club.online) {
      this.starting = true;
      const match = await this.recorder.start({
        mode: endless ? 'endless' : 'campaign',
        levelId: endless ? undefined : this.game.levelId,
        practice: this.practice || shared,
      });
      if (this.disposed || this.rev !== run) return;
      if (endless) {
        this.game = createEndlessGame(match?.seed ?? 0);
        if (this.hidden || this.screen !== 'play') setPaused(this.game);
      }
      this.starting = false;
      if (this.queuedLaunch && this.screen === 'play') this.launch();
      this.queuedLaunch = false;
    }
  }
  retry() {
    if (this.duel) {
      if (this.duel.online) {
        if (this.rooms.room.quickMatch) {
          this.exitGame();
          return this.rooms.enter('match');
        }
        return this.rooms.op('rematch');
      }
      const { mode, difficulty, handoff } = this.duel;
      return this.startRace({ mode, difficulty, handoff });
    }
    this.start(this.game.levelIndex, {
      practice: this.practice,
      shared: this.shared,
      endless: this.game.mode === 'endless',
    });
  }
  startRace(config) {
    if (!config.room && this.rooms.blocksSolo) return this.toast('请先退出原房间');
    if (!config.room && this.rooms.blocked) this.rooms.detach();
    this.stop();
    this.duel = new Race(config);
    if (config.room && this.screen !== 'room') this.roomPage();
    this.begin(this.duel.game);
    this.resultNote = '本地竞速 · 不入榜';
    this.sound('charge');
  }
  launch() {
    if (this.screen !== 'play' || this.duel || this.ending) return;
    if (this.starting) {
      this.queuedLaunch = true;
      return;
    }
    const s = this.game;
    s.events = [];
    if (!launchBall(s, this.aim)) return;
    const input = { launch: true, targetX: this.targetX };
    if (this.aim !== undefined) input.aim = this.aim;
    this.recorder?.record(input, 0);
    this.fx.on(this, s.events);
    this.aim = undefined;
    this.done('launch');
  }
  bolt() {
    const s = this.game;
    if (this.screen !== 'play' || !s || s.energy < 100 || !boltTarget(s) || this.ending) return;
    if (this.duel) {
      this.duel.nextBolt = true;
      this.done('bolt');
      return;
    }
    s.events = [];
    if (!fireBolt(s)) return;
    this.recorder?.record({ bolt: true, targetX: this.targetX }, 0);
    this.fx.on(this, s.events);
    this.done('bolt');
  }
  pause() {
    if (this.screen !== 'play' || !this.game || this.ending) return;
    if (this.duel?.online || setPaused(this.game)) this.open('pause');
  }
  resume() {
    if (this.screen !== 'pause' || this.hidden) return;
    if (!this.duel?.online) setPaused(this.game, false);
    this.stack.pop();
    this.toScreen(true);
  }
  visibility(hidden) {
    this.hidden = hidden;
    this.cancelTouch();
    if (hidden) {
      if (!this.duel?.online) this.pause();
      void this.save();
    } else {
      this.rooms.issue = !!this.rooms.active;
      this.rooms.next = 0;
      this.club.next = 0;
      if (this.rewardReady) this.applyRevive();
    }
    this.music();
  }
  get canAdvertise() {
    return !!(
      this.platform.reward &&
      this.game &&
      canRevive(this.game) &&
      !this.practice &&
      !this.shared &&
      !this.duel
    );
  }
  cancelReward() {
    ++this.rewardToken;
    if (this.rewardBusy)
      try {
        this.platform.reward?.cancel?.();
      } catch {}
    this.rewardBusy = false;
    this.rewardReady = false;
  }
  async revive() {
    if (this.screen !== 'result' || !this.canAdvertise || this.rewardBusy) return;
    const s = this.game,
      token = ++this.rewardToken;
    this.rewardBusy = true;
    this.music();
    let outcome;
    try {
      outcome = await this.platform.reward.offer({
        id: 'cage-rescue.revive',
        reward: { ballLives: 1, levelId: s.levelId },
      });
    } catch {}
    if (token !== this.rewardToken || this.disposed || this.screen !== 'result' || this.game !== s)
      return;
    if (outcome?.status === 'completed') {
      this.rewardReady = true;
      if (!this.hidden) this.applyRevive();
    } else {
      this.rewardBusy = false;
      this.music();
      this.toast(
        {
          dismissed: '未完整观看，机会保留',
          cancelled: '已取消，机会保留',
          unavailable: '暂无广告，可以免费重试',
        }[outcome?.status] || '广告未完成，可以免费重试',
      );
    }
  }
  applyRevive() {
    this.rewardReady = false;
    this.rewardBusy = false;
    if (!this.canAdvertise || !reviveGame(this.game)) return;
    this.recorder?.invalidate('practice');
    this.targetX = this.game.paddle.x;
    this.ending = 0;
    this.stack.pop();
    this.accum = 0;
    this.toScreen(true);
    this.toast(this.game.revivePrep ? '先移艇再发球 · 本局不入榜' : '已补一球 · 本局不入榜');
    this.sound('charge');
  }

  finishSolo() {
    const s = this.game;
    if (this.ending || !localModes.includes(s.mode)) return;
    this.ending = this.time + (this.settings.reduce ? 0.12 : s.phase === 'won' ? 0.79 : 0.47);
    if (!this.practice && !this.shared) {
      const high = this.data.high;
      if (s.mode === 'endless') {
        this.newBest = s.totalRescued > this.progress.endlessBest;
        this.progress.endlessBest = Math.max(this.progress.endlessBest, s.totalRescued);
      } else if (completeLevel(this.progress, s)) {
        this.newBest = s.score > (high[s.levelId] || 0);
        high[s.levelId] = Math.max(s.score, high[s.levelId] || 0);
        this.data.stars[s.levelId] = Math.max(grade(s), this.data.stars[s.levelId] || 0);
        if (!s.usedRevive) this.earned = this.club.localClear(s.levelId);
      }
      void this.save();
    }
    if (!s.usedRevive && this.recorder)
      void this.recorder.finish().then((r) => {
        if (r?.accepted && !this.disposed) void this.club.refresh();
      });
  }
  finishRace(room) {
    const d = this.duel;
    if (!d) return;
    const index = this.stack.findIndex((v) => v.id === 'play');
    if (index < 0) return;
    this.stack.length = index + 1;
    if (d.handoff && !d.first) {
      this.open('handoff');
      return;
    }
    this.raceVerdict = rushCompare(d.game, d.rival);
    if (room) {
      const result = room.results?.find((r) => r.playerId === this.club.owner);
      this.resultNote = result?.rated
        ? '已计分 · +' + result.result.score + ' 积分'
        : result?.reason || '本场不计分';
    } else if (this.raceVerdict > 0 && !d.handoff) {
      this.data.localWins++;
      void this.save();
    }
    this.sound(this.raceVerdict >= 0 ? 'win' : 'lose');
    this.open('result');
  }
  pointerDown(id, x, y) {
    if (this.hidden || this.disposed) return;
    this.platform.audio.unlock();
    let target;
    for (let i = this.u.buttons.length - 1; i >= 0; i--) {
      if (isInside(this.u.buttons[i], x, y)) {
        target = this.u.buttons[i];
        break;
      }
    }
    if (target?.disabled) return;
    if (this.pointer) {
      if (
        !this.secondary &&
        this.pointer.id !== id &&
        this.pointer.kind !== 'button' &&
        ['pause', 'launch', 'bolt'].includes(target?.id)
      ) {
        this.secondary = { id, view: this.view, target };
        this.pressed = target.id;
      }
      return;
    }
    const s = this.game;
    const kind =
      target && target.role !== 'slider'
        ? 'button'
        : this.screen !== 'play' || this.ending
          ? null
          : !this.duel && s.phase === 'ready' && y < this.size.h - 170 && !target
            ? 'aim'
            : 'steer';
    if (!kind) return;
    this.pointer = { id, kind, target, x, y, view: this.view, origin: this.targetX, moved: false };
    if (kind === 'button') this.pressed = target.id;
    if (kind === 'aim') this.aim = aimAt(x, y, s, this.size.h);
    if (kind === 'steer' && target?.role === 'slider') {
      const [left, , w] = controlBox(this.size.h);
      this.targetX = clamp(((x - left) * 390) / w, 0, 390);
      this.pointer.origin = this.targetX;
    }
  }
  pointerMove(id, x, y) {
    if (this.secondary?.id === id) {
      const target = this.secondary.target;
      this.pressed = isInside(target, x, y) ? target.id : null;
      return;
    }
    const p = this.pointer;
    if (!p || p.id !== id || p.view !== this.view) return;
    const dx = x - p.x,
      dy = y - p.y;
    if (Math.hypot(dx, dy) > 4) p.moved = true;
    if (p.kind === 'button') this.pressed = isInside(p.target, x, y) ? p.target.id : null;
    else if (p.kind === 'aim') this.aim = aimAt(x, y, this.game, this.size.h);
    else {
      this.targetX = clamp(
        p.origin +
          this.settings.sensitivity * dx * (p.target ? 390 / controlBox(this.size.h)[2] : 1),
        0,
        390,
      );
      if (Math.abs(dx) > 12) this.done('steer');
      if (dy < -44 && !p.swipe) {
        this.bolt();
        p.swipe = true;
      }
    }
  }
  pointerUp(id, x, y, cancel = false) {
    if (this.secondary?.id === id) {
      const { view, target } = this.secondary;
      this.secondary = null;
      this.pressed = null;
      if (!cancel && this.view === view && isInside(target, x, y)) this.activate(target.id);
      return;
    }
    const p = this.pointer;
    if (!p || p.id !== id) return;
    this.pointer = null;
    this.pressed = null;
    if (cancel || p.view !== this.view || this.hidden) return;
    if (p.kind === 'button' && isInside(p.target, x, y)) this.activate(p.target.id);
    else if (p.kind === 'aim') this.done('aim');
  }
  activate(id) {
    const b = this.u.buttons.find((btn) => btn.id === id);
    if (!b || b.disabled || this.hidden || this.disposed) return;
    this.platform.audio.unlock();
    if (!['launch', 'bolt', 'paddle-control'].includes(id)) this.sound('tap');
    if (this.tip && id !== 'skip' && this.tip.target.test(id)) this.done(this.tip.step);
    b.act();
  }
  key(key, down, repeat = false) {
    if (!down) {
      this.keys.delete(key);
      return;
    }
    if (this.hidden) return;
    this.keys.add(key);
    if (repeat) return;
    if (key === 'Escape') this.back();
    if (this.screen !== 'play') return;
    if (key === ' ' || key === 'Enter') this.game.phase === 'ready' ? this.launch() : this.bolt();
    if (key === 'p') this.pause();
    if (key === 'Home' || key === 'End') this.targetX = key === 'Home' ? 0 : 390;
    if (['q', 'e'].includes(key) && this.game.phase === 'ready')
      this.aim = clamp(
        (this.aim ?? this.game.level.initialAngle) + (key === 'q' ? -0.075 : 0.075),
        -1.02,
        1.02,
      );
  }
  tick(dt) {
    if (this.hidden || this.disposed) return;
    this.time += dt;
    this.rooms.tick();
    this.club.tick();
    if (this.screen !== 'play' && !(this.duel?.online && this.rooms.active)) return;
    if (this.starting || !this.game) return;
    const s = this.game;
    const k =
      (this.keys.has('ArrowRight') || this.keys.has('d') ? 1 : 0) -
      (this.keys.has('ArrowLeft') || this.keys.has('a') ? 1 : 0);
    if (k && this.screen === 'play') {
      this.targetX = clamp(s.paddle.x + k * dt * 465 * this.settings.sensitivity, 0, 390);
      this.done('steer');
    }
    this.fx.tick(dt, s, this.settings.reduce);
    if (this.duel) {
      this.duel.tick(dt, this.targetX, (events) => this.fx.on(this, events));
      if (!this.duel.online && s.raceTick >= RUSH_TICKS) this.finishRace();
      return;
    }
    if (this.ending) {
      if (this.time >= this.ending) this.open('result');
      return;
    }
    this.accum += dt;
    const input = { targetX: this.targetX };
    while (this.accum + 1e-9 >= FIXED_STEP) {
      this.accum -= FIXED_STEP;
      stepGame(s, FIXED_STEP, input);
      this.recorder?.record(input, 1);
      if (s.events.length) {
        this.fx.on(this, s.events);
        if (this.settings.guide && s.events.some((e) => e.type === 'rescue')) this.done('catch');
      }
      if (s.phase === 'won' || s.phase === 'lost') {
        this.finishSolo();
        break;
      }
    }
  }
  resize(width, height, insets) {
    this.cancelTouch();
    this.u.gradients.clear();
    this.size = layout(width, height, insets);
  }
  shouldPaint() {
    if (this.time - this.since < 0.28 || this.paintedNotice || this.notice?.until > this.time)
      return true;
    if (this.screen === 'pause') return !!this.duel?.online;
    if (this.screen === 'result')
      return (
        this.time - this.since < 4.8 ||
        this.rewardBusy ||
        this.lastReward !== this.canAdvertise ||
        this.lastResult !== this.rankingNote
      );
    if (['settings', 'levels', 'help'].includes(this.screen)) return false;
    return true;
  }
  draw() {
    this.paintedNotice = this.notice?.until > this.time;
    this.lastReward = this.canAdvertise;
    this.lastResult = this.rankingNote;
    const u = this.u,
      c = u.c;
    this.description = '';
    this.equipment = this.club.outfit;
    this.tip = null;
    u.begin(this);
    const t = clamp((this.time - this.since) / 0.24, 0, 1);
    const k = this.settings.reduce || this.screen === 'play' ? 0 : (1 - t) ** 3;
    const effect = this.outfit['转场'];
    c.save();
    if (k && effect === 'zoom') {
      c.translate(195, u.h * 0.5);
      c.scale(1 - 0.12 * k, 1 - 0.12 * k);
      c.translate(-195, -u.h * 0.5);
    } else if (k && effect === 'slide') c.translate((this.backwards ? -1 : 1) * 68 * k, 0);
    else if (k && effect !== 'dissolve') c.translate(0, 12 * k);
    drawPage(u, this);
    c.restore();
    if (k)
      u.rect(
        0,
        0,
        390,
        u.h,
        0,
        'rgba(245,254,255,' + k * (effect === 'dissolve' ? 0.92 : 0.37) + ')',
      );
    if (this.tip && !(this.screen === 'play' && this.paintedNotice)) {
      const { text, y, step } = this.tip;
      u.rect(17, y - 18, 356, 36, 18, '#0b3047ec', '#fff2c6', 1.5);
      u.icon(14, 36, y, 22);
      u.text(text, 54, y + 1, 14, '#fff7df', 'left', 266);
      u.icon('close', 350, y, 20, '#ffe598');
      u.hit('skip', '跳过这条提示', 326, y - 22, 46, 44, () => this.done(step));
    }
    if (this.notice?.until > this.time) {
      const home = this.screen === 'home';
      const y = home
        ? u.h - (u.h < 735 ? 275 : 337)
        : this.screen === 'play'
          ? 76
          : this.tip
            ? this.tip.y - 48
            : u.h - 37;
      const value = this.notice.text;
      u.font(15);
      const w = Math.min(home ? 242 : 368, u.width(value) + 42);
      u.alpha((this.notice.until - this.time) * 4, () => {
        u.rect(195 - w / 2, y - 19, w, 38, 19, '#0d344bef', '#fff3cd', 1.6);
        u.text(value, 195, y + 1, 15, '#fffbed', 'center', w - 20);
      });
    }
    this.platform.hits?.(u.buttons, this.size);
  }
  snapshot() {
    const brief = {
      screen: this.screen,
      game: this.game,
      activePointer: this.pointer?.id ?? null,
      targetX: this.targetX,
      aim: this.aim,
      progress: this.progress,
      unlocked: unlockedCount(this.progress),
      trial: this.practice || false,
      challenge: !!this.shared,
      starting: !!this.starting,
      rewardBusy: !!this.rewardBusy,
      competitionStatus: this.rankingNote,
      online: this.club.ready,
      roomStatus: this.rooms.room?.status,
      race: this.duel
        ? {
            remaining: this.remaining,
            opponent: this.opponent?.score,
            ack: this.duel.ack,
            issue: this.syncIssue,
          }
        : null,
      theme: this.scene,
      settings: this.settings,
      balance: this.club.walletKnown ? this.club.wallet.balance : null,
      help: this.tip?.step,
      stepCount: Object.keys(this.data.steps).length,
      view: {
        page: this.view.page,
        tab: this.view.tab,
        chapter: this.view.chapter,
        selected: this.view.selected,
        difficulty: this.view.difficulty,
      },
      control: controlBox(this.size.h),
      size: this.size,
      buttons: this.u.buttons.map(({ act, ...data }) => data),
    };
    return copy(brief);
  }
  async dispose() {
    this.disposed = true;
    this.stop();
    this.platform.audio.dispose();
    this.platform.session?.dispose();
    await this.log.queue;
    this.platform.storage.close?.();
  }
}
