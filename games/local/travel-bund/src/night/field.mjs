import { beginListening, listen, advanceListening } from './listening.mjs';
import {
  start,
  race,
  run,
  scene,
  HZ,
  clamp,
  missions,
  arrive,
  area,
  nodes,
  route,
  height,
  camera,
  distance,
  places,
  viewpoints,
  unbound,
  chaseInfo,
  memoryTime,
  pathLength,
  suspects,
  heading,
  wrap,
  tokenColor,
  phenomena,
  modes,
} from './trail.mjs';
import { walkingFeedback, walkingRoute } from './wayfinding.mjs';
import { reportAt } from './fireworks.ts';
import { computer } from './race.mjs';
import { mint, rust } from './paint.mjs';
import { copy, uid } from './archive.mjs';

export const opening = camera({ x: -362, z: -205 }, -0.265, 0.147);
const learning = {
  free: '空白处拖动行走，拖「环顾」转身',
  detect: '走近物证后查看两面。现场可以倒回重看。',
  tail: '先看外套和包。跟上后，回头时按住隐蔽。',
  odd: '走近异常物品，直接点它。三次误判即结束。',
  duel: '记住四件物品。等画面一闪，选出变化的那件。',
};
const seed = () => Math.floor(Math.random() * 4294967296);
export class Field {
  get playing() {
    return this.screen === 'play' && !!this.session;
  }
  get camera() {
    return this.session?.run.cam || opening;
  }
  get show() {
    return this.session?.show ? (this.settings.steady ? 2 : 1) : 0;
  }
  get time() {
    return this.session ? this.session.run.tick / HZ : this.clock;
  }
  get layer() {
    return this.session?.layer || {};
  }
  nearest() {
    return viewpoints.reduce((a, b) =>
      distance(nodes[a], this.camera) < distance(nodes[b], this.camera) ? a : b,
    );
  }
  brief(def) {
    this.open('brief', { def });
  }
  choose(mode) {
    this.open('levels', { mode: mode || null });
  }
  nextBrief() {
    const g = this.session.run;
    const group = missions.filter((d) => d.mode === g.def.mode);
    const next = group[(group.findIndex((d) => d.id === g.def.id) + 1) % group.length];
    this.home();
    this.choose(next.mode);
    this.brief(next);
  }
  cancelRecord(s = this.session) {
    if (!s || s.finishing) return;
    s.cancelled = true;
    s.calibrating = false;
    s.record = false;
    s.recorder?.invalidate();
  }
  async record(s) {
    s.recorder = this.club.recorderFor(s);
    if (!s.recorder) return;
    // Server checks elapsed wall time. Don't start the challenge clock before the handshake.
    s.calibrating = true;
    s.status = 'connecting';
    s.deadline = this.clock + 4.5;
    const active = () => !s.cancelled && !s.assist && !this.disposed;
    try {
      await this.verification;
      if (!active()) return;
      if (!this.club.online || this.club.verified === undefined) await this.club.refresh();
      if (!active()) return;
      if (!this.club.online) {
        s.status = 'unavailable';
        return;
      }
      const run = await s.recorder.start({ mode: 'campaign', levelId: s.run.def.id });
      if (!active() || !run) return;
      s.run = start(s.run.def, run.seed);
      s.record = true;
      this.focusNow();
    } catch {
      if (active()) s.status = 'unavailable';
    } finally {
      s.calibrating = false;
      this.dirty();
    }
  }
  async settle(s) {
    if (!s.record || this.disposed) return;
    const result = await s.recorder.finish();
    if (result?.accepted && !this.disposed) {
      if (s.run.state === 'won') await this.club.progress();
      this.club.next = 0;
      void this.club.refresh();
    }
  }
  frame(s, input, ticks) {
    if (s.record) s.recorder.record(input, ticks);
  }

  rememberWalk() {
    const s = this.session;
    if (s?.mode === 'free' && !s.show)
      this.bookmark = { pose: { ...s.run.cam, lift: 0 }, target: s.target };
  }
  startListening() {
    if (this.session?.mode !== 'free') return;
    const s = this.session;
    s.echo = beginListening(this.camera, seed());
    if (!s.echo) return;
    s.note = null;
    this.soundCue();
    this.dirty();
  }
  soundCue() {
    const e = this.session.echo;
    if (!e || e.solved) return;
    const call = e.rounds[e.index],
      v = listen(this.camera, call);
    this.sound.play(call.sound, v.volume, v.pan);
    e.next = this.time + 3.35;
  }
  pointAtSound() {
    const e = this.session?.echo;
    if (!e) return;
    if (e.solved) {
      if (advanceListening(e)) {
        this.session.echo = null;
        this.note('三处声音都找到了', e.misses ? '下次试试一遍找准方向' : '全部一次命中', mint);
        this.sound.play('win', 0.4);
      } else this.soundCue();
      this.dirty();
      return;
    }
    const call = e.rounds[e.index],
      signal = listen(this.camera, call);
    if (!signal.aligned) {
      e.misses++;
      this.toast('再往' + (signal.angle < 0 ? '左' : '右') + '转一些');
      this.soundCue();
      return;
    }
    e.solved = true;
    this.spark = this.clock + 0.77;
    this.sound.play('focus', 0.47);
    if (this.settings.buzz) this.host.buzz();
    if (!this.data.echoes.includes(call.id)) {
      this.data.echoes.push(call.id);
      void this.save();
    }
    this.dirty();
  }
  begin(def, extra = {}) {
    if (!extra.online && this.rooms.active) return this.toast('请先离开对局房间');
    this.cancelRecord();
    if (def.mode !== 'free') this.rememberWalk();
    const mode = def.mode;
    const s = (this.session = {
      run: start(def, def.seed ?? seed()),
      mode,
      ranked: ['detect', 'odd', 'tail'].includes(mode),
      fixed: mode === 'duel',
      near: null,
      sprint: false,
      ...extra,
    });
    this.fraction = 0;
    this.reset('play');
    if (s.ranked && !this.dev) void this.record(s);
    const key = 'start-' + mode;
    if (this.settings.guide && !this.data.seen.includes(key) && !s.online) {
      s.note = {
        main: mode === 'free' && !this.host.touch ? 'WASD 行走，拖动鼠标环顾' : learning[mode],
        sub: mode === 'free' ? '过街请走斑马线' : '',
        until: this.clock + 4.8,
      };
      this.done(key);
    }
    this.focusNow();
    this.host.focus();
  }
  free(place, pose) {
    if (this.rooms.active) return this.offerReturn();
    const resume = !place && !pose ? this.bookmark : null;
    pose = pose || resume?.pose;
    this.begin(unbound, {
      mode: 'free',
      target: resume?.target,
      run: {
        ...start(unbound),
        cam: pose ? { ...pose } : arrive(Object.hasOwn(places, place) ? place : 'view'),
      },
    });
  }
  roam() {
    this.free(null, this.session?.run.cam);
  }
  teleport(place) {
    if (this.session && this.session.mode !== 'free') return;
    if (!Object.hasOwn(places, place)) return;
    this.free(place);
    this.note(places[place][0], places[place][1], mint);
  }
  navigate(id) {
    if (!this.session) this.free();
    if (this.session.mode !== 'free') return;
    this.session.echo = null;
    this.session.target = id;
    this.resume();
    this.focusNow();
    if (id) this.note('步行到' + places[id][0], '跟随地面金色箭头');
  }
  localRace(pass, difficulty) {
    const def = race(Math.floor(Math.random() * 4294967296));
    this.begin(
      def,
      pass
        ? { mode: 'pass' }
        : {
            mode: 'bot',
            difficulty,
            rival: start(def),
            label: ['学徒', '行家', '大师'][difficulty],
          },
    );
  }
  second() {
    const g = this.session.run;
    this.begin(g.def, { mode: 'pass', rival: g });
  }
  pause() {
    if (!this.playing) return;
    this.open('pause');
    this.host.unlock();
  }
  resume() {
    if (!this.session) return this.home();
    this.reset('play');
    this.host.focus();
  }
  leave() {
    if (this.rooms.active) {
      if (this.rooms.room.status === 'waiting') return this.rooms.operate('leave');
      return this.confirm(
        '退出约战',
        '联机局仍在计时。退出后会按离场结算。',
        () => this.rooms.operate('leave'),
        '退出',
      );
    }
    if (this.session?.mode === 'free' || this.session?.run.state !== 'playing') return this.home();
    this.confirm('返回首页', '当前挑战会结束，重新进入会另开一局。', () => this.home(), '返回首页');
  }
  zoom(value) {
    if (this.playing && Number.isFinite(value) && !this.session.fixed)
      this.camera.zoom = clamp(value, 1, 2);
  }
  assist() {
    const s = this.session;
    if (!s?.ranked) return;
    if (s.assist) return this.toast('已显示提示，本局为练习');
    this.confirm(
      '查看线索',
      '免费显示这局的额外提示。仍可完成挑战，本局不提交榜单或金币任务。',
      () => {
        s.assist = true;
        this.cancelRecord(s);
        s.status = 'practice';
        this.focusNow();
      },
      '查看提示',
    );
  }
  get festival() {
    return this.data.stamps.length >= 4 || Object.keys(this.data.best).length >= 3;
  }
  celebrate() {
    if (!this.festival && !this.dev) return this.toast('发现四处地标或完成三项挑战后开放');
    this.free('view');
    this.session.show = true;
    this.camera.pitch = 0.24;
    this.note('江畔烟花', '在观景平台欣赏江上的焰火');
  }
  note(main, sub = '', color) {
    this.session.note = { main, sub, color, until: this.clock + 3.2 };
  }
  markLandmark() {
    const id = this.nearest(),
      s = this.session;
    const near = distance(s.run.cam, nodes[id]) < 14;
    s.near = near ? id : null;
    if (near && !this.data.stamps.includes(id)) {
      this.data.stamps.push(id);
      this.save();
      this.sound.play('focus', 0.21);
      if (!s.note || s.note.until < this.clock)
        this.note('发现 · ' + places[id][0], places[id][1], mint);
    }
    if (s.target && distance(s.run.cam, nodes[s.target]) < 3.35) {
      this.note('抵达 · ' + places[s.target][0], places[s.target][1], mint);
      s.target = null;
    }
  }
  focusNow() {
    const s = this.session,
      g = s.run,
      d = g.def.mode;
    s.layer = scene(g);
    // The broken pocket watch keeps the time drawn on this case's evidence
    // card. The scene clock above it is the separate, scrubbed replay time.
    if (d === 'detect' && g.phase === 1 && g.def.method === 'watch') {
      const display = s.layer.props.find((p) => p.kind === 'display');
      if (display) display.angle = ((g.def.minute + 5) * Math.PI) / 30;
    }
    if (d === 'tail') {
      s.layer.glance = g.turn;
      s.layer.sprint = g.phase === 2;
    }
    if (d === 'free') {
      this.markLandmark();
      if (s.echo && this.time >= s.echo.next) this.soundCue();
    }
    s.fixed =
      d === 'duel' ||
      (d === 'detect' && (g.phase === 1 || g.paper)) ||
      (d === 'tail' && g.phase === 0);
    let dest =
      d === 'free' && !s.echo ? nodes[s.target] : d === 'detect' && !g.paper ? s.layer.focus : null;
    if (s.assist && d === 'odd') dest = g.items.find((p) => p.turned && !p.found);
    if (s.assist && d === 'tail') dest = chaseInfo(g).p;
    if (dest) {
      if (
        !s.path ||
        s.dest !== dest.id ||
        !s.origin ||
        distance(g.cam, s.origin) > 0.55 ||
        distance(s.path.at(-1), dest) > 0.45
      ) {
        s.origin = { ...g.cam };
        s.dest = dest.id;
        s.path = d === 'free' ? walkingRoute(g.cam, dest) : route(g.cam, dest);
      }
      s.metres = pathLength(s.path);
      if ((this.settings.directions || s.assist) && s.metres > 4.1) s.layer.route = s.path;
    } else {
      s.path = null;
      s.metres = 0;
    }
  }
  tick(dt) {
    const s = this.session,
      g = s.run;
    if (s.calibrating) {
      if (this.clock > s.deadline) {
        this.cancelRecord(s);
        s.status = 'unavailable';
        this.toast('联网超时，本局仅记在本机');
      }
      return;
    }
    if (s.online) {
      this.rooms.paint(dt);
      this.focusNow();
      return;
    }
    // A suspended frame can otherwise consume an entire warning using stale
    // input. Use the normal solo pause, including its controller reset. The
    // online room above always advances from the server clock.
    if (s.ranked && dt >= 1.25 && g.state === 'playing') {
      this.pause();
      this.toast('画面中断，挑战已暂停');
      return;
    }
    const exact = dt * HZ + this.fraction,
      ticks = Math.min(600, Math.floor(exact));
    this.fraction = exact - Math.floor(exact);
    if (!ticks || g.state !== 'playing') return;
    const pos = { ...g.cam },
      phase = g.phase,
      warning = g.warning,
      glance = g.glance;
    const input = this.controls.input(dt);
    const barrier = run(g, input, ticks);
    walkingFeedback(this, pos, input, ticks, barrier);
    this.frame(s, input, ticks);
    if (s.show && reportAt(this.time) > reportAt((g.tick - ticks) / HZ))
      this.sound.play('bloom', this.settings.steady ? 0.21 : 0.43);
    if (s.mode === 'bot' && s.rival.state === 'playing') computer(s.rival, ticks, s.difficulty);
    if (g.state !== 'playing') return this.finish();
    if (g.def.mode === 'tail') {
      if (!warning && g.warning) this.sound.play('key2', 0.5);
      if (!glance && g.glance) this.sound.play('key3', 0.41);
      if (phase === 1 && g.phase === 2) {
        this.note('截停时机到了', '冲刺靠近目标，按「截停」');
        this.sound.play('horn', 0.43);
      }
    }
    const moved = distance(pos, g.cam);
    this.sound.step(dt, moved > 0.001, input.sprint);
    s.travelled = (s.travelled || 0) + moved;
    if (!this.settings.steady && moved > 0.001) g.cam.lift = Math.sin(s.travelled * 4.95) * 0.028;
    else g.cam.lift = 0;
    if (g.def.mode === 'duel' && memoryTime(g) === 0 && g.round !== s.beat) {
      this.sound.play('rewind', 0.19);
      s.beat = g.round;
      this.flash = this.clock + 0.18;
    }
    this.focusNow();
  }
  act() {
    if (!this.playing || this.waiting || this.modal) return;
    const s = this.session,
      g = s.run;
    if (s.calibrating) return;
    if (g.def.mode === 'free') {
      if (s.echo) return this.pointAtSound();
      if (s.near) return this.open('detail', { id: s.near });
      return this.open('map');
    }
    if (g.def.mode === 'detect') {
      if (!g.paper && g.phase !== 1) return this.command('inspect');
      if (g.phase === 0) return this.command(g.seen === 3 ? 'replay' : 'flip');
      if (g.phase === 2) return this.command('unlock');
    }
    if (g.def.mode === 'tail' && g.phase === 2) return this.command('catch');
    if (g.def.mode === 'tail' && g.phase === 1) return;
    if (s.candidate !== undefined) return this.command('pick', s.candidate);
    this.toast(g.def.mode === 'duel' ? '按 1 至 4 选择变化的位置' : '点击现场目标');
  }
  command(op, value = 0) {
    if (!this.playing || this.waiting || this.modal) return;
    const s = this.session,
      g = s.run;
    if (s.calibrating || g.state !== 'playing') return;
    const input = { op, value };
    if (s.online) {
      if (memoryTime(g) > 0 || !g.revealed || op !== 'pick') return;
      if (!this.rooms.pick(input)) this.toast('正在同步对局');
      return;
    }
    const outcome = run(g, input, 0);
    // Invalidate stale touches as soon as an action changes the available choices.
    if (['found', 'trace', 'follow', 'inspect', 'close', 'replay'].includes(outcome)) {
      this.u.items = [];
      if (outcome !== 'found') this.controls.reset();
    }
    s.candidate = undefined;
    this.frame(s, input, 0);
    if (outcome === 'found' && g.def.mode === 'odd')
      this.note('已排除异常', phenomena[g.items[value].kind], mint);
    if (outcome === 'follow') this.note('锁定目标', '相距 4 至 24 米，回头时按住隐蔽');
    if (outcome === 'trace') this.note('线索吻合', g.def.direction, mint);
    if (outcome === 'inspect' || outcome === 'replay' || outcome === 'close') {
      this.host.unlock();
      this.flash = this.clock + 0.13;
    }
    if (outcome === 'flip') s.spinAt = this.clock;
    this.feedback(outcome);
    this.focusNow();
    if (g.state !== 'playing') this.finish();
    this.dirty();
  }
  feedback(outcome) {
    if (outcome === 'turn') return this.toast('翻到物证背面再开始回放');
    if (outcome === 'wait') return this.toast('再观察一下，变化还没发生');
    if (outcome === 'far') return this.toast('再走近一些，留意前方遮挡');
    if (outcome === 'wrong') {
      this.sound.play('miss', 0.41);
      this.session.errorAt = this.clock;
      if (this.settings.buzz) this.host.buzz();
      if (this.session.run.def.mode !== 'duel')
        this.note('判断有误', '还有 ' + (3 - this.session.run.misses) + ' 次机会', rust);
      return;
    }
    if (outcome === 'scrub' || outcome === 'close') return;
    const id =
      outcome === 'wheel'
        ? 'key' + (this.session.run.digits.reduce((a, b) => a + b, 0) % 4)
        : {
            inspect: 'unlock',
            flip: 'rewind',
            replay: 'rewind',
            found: 'focus',
            won: 'unlock',
            trace: 'bell',
            follow: 'focus',
          }[outcome] || 'tap';
    this.sound.play(this.outfit.音效 === 'bell' && id === 'focus' ? 'bell' : id, 0.43);
    if (['trace', 'found', 'follow'].includes(outcome)) {
      this.spark = this.clock + 0.77;
      if (this.settings.buzz) this.host.buzz();
    }
  }
  finish() {
    const s = this.session,
      g = s.run,
      win = g.state === 'won';
    if (s.ranked) {
      if (win && !this.dev) {
        const old = this.data.best[g.def.id];
        if (!s.assist) {
          this.data.best[g.def.id] = {
            score: Math.max(g.score, old?.score || 0),
            tick: Math.min(g.tick, old?.score ? old.tick : Infinity),
          };
          s.credit = this.club.localWin(g.def.id);
        } else if (!old) this.data.best[g.def.id] = { score: 0, tick: g.tick };
        this.save();
      }
      s.finishing = true;
      this.verificationPending = s;
      this.verification = this.settle(s)
        .catch(() => {
          s.status = 'unavailable';
        })
        .finally(() => {
          if (this.verificationPending === s) {
            this.verificationPending = null;
            this.dirty();
          }
        });
      this.reset('result');
    } else if (s.mode === 'pass' && !s.rival) this.reset('handoff');
    else {
      // Let the computer finish its own legal timeline if the player finishes first.
      if (s.mode === 'bot') while (s.rival.state === 'playing') computer(s.rival, 4, s.difficulty);
      this.reset('finish');
    }
    this.sound.play(win ? 'win' : 'miss', 0.59);
  }
  get adAvailable() {
    const s = this.session;
    return (
      !this.dev && !!this.host.ads?.available && s?.ranked && s.run.state === 'mistakes' && !s.extra
    );
  }
  extra() {
    if (!this.adAvailable || this.waiting) return;
    const s = this.session;
    this.confirm(
      '恢复一次判断机会',
      '完整观看一次视频，恢复一次机会。续玩仅作练习，不计排行或奖励。',
      async () => {
        if (!this.adAvailable || this.session !== s || this.waiting) return;
        this.waiting = true;
        this.sound.pause(true);
        try {
          const result = await this.host.ads.offer({ id: 'bund-extra-' + uid() });
          if (this.session !== s || this.disposed || s.extra || this.screen !== 'result') return;
          if (result?.status !== 'completed') return this.toast('没有看完，机会仍然保留');
          s.extra = s.assist = true;
          s.record = false;
          s.recorder?.invalidate('practice');
          s.run.state = 'playing';
          s.run.misses = 2;
          this.resume();
        } catch {
          this.toast('视频不可用，可免费重试');
        } finally {
          this.waiting = false;
          if (!this.hidden) this.sound.pause(false);
        }
      },
      '观看视频',
    );
  }
  roomChange(r, previous, force) {
    if (r.status === 'waiting') {
      if (force || previous?.code !== r.code) {
        this.session = null;
        this.reset('room');
      }
      this.dirty();
      return;
    }
    const [mine, other] = [r.state.lanes[r.you], r.state.lanes[1 - r.you]];
    let s = this.session;
    if (!s?.online || s.code !== r.code) {
      this.begin(mine.def, {
        mode: 'online',
        online: true,
        run: copy(mine),
        rival: copy(other),
        code: r.code,
        label: r.players[1 - r.you]?.nickname || '对手',
      });
      s = this.session;
    } else {
      const current = s.run;
      if (mine.revealed && !current.revealed) {
        this.sound.play('rewind', 0.19);
        this.flash = this.clock + 0.18;
      }
      if (mine.count > current.count) this.feedback('found');
      else if (mine.misses > current.misses) this.feedback('wrong');
      s.run = copy(mine);
      s.rival = copy(other);
      this.focusNow();
    }
    if (r.status === 'finished' && this.screen !== 'finish') {
      this.reset('finish');
      this.sound.play('win', 0.45);
    }
    this.dirty();
  }
  exitRoom(reason) {
    this.home();
    if (reason) this.toast(reason);
  }
}
