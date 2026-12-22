import {
  start,
  race,
  goalOf,
  people,
  places,
  stops,
  spawn,
  routes,
  run,
  focus,
  walk,
  HZ,
  clamp,
  rolls,
  bearing,
} from './trail.mjs';
import { subject, validPose } from './landmarks.mjs';
import { reportAt } from './fireworks.ts';
import { computer } from './race.mjs';
import { encounters, meeting, playLine } from './encounters.mjs';
import { mint, rust } from './paint.mjs';
import { copy, uid } from './archive.mjs';

export const opening = Object.freeze({ x: -5, z: 4, yaw: -0.765, pitch: 0.147, zoom: 1 });
const plain = (goals = [], stop = 0) => ({
  id: 'free',
  goals,
  start: stop,
  seconds: 0,
  title: '自由漫游',
});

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
  get nextLevel() {
    const i = rolls.findIndex((d, n) => !this.data.best[d.id] && !(this.club.verified > n));
    return i < 0 ? rolls.length - 1 : i;
  }
  unlocked(i) {
    return this.dev || i === 0 || this.club.verified >= i || !!this.data.best[rolls[i - 1]?.id];
  }
  nearest() {
    const { z } = this.camera;
    return stops.reduce((p, q) => (Math.abs(q[2] - z) < Math.abs(p[2] - z) ? q : p))[0];
  }
  brief(def) {
    if (!this.unlocked(+def.id - 1)) return this.toast('先完成上一卷');
    this.open('brief', { def });
  }
  choose() {
    const page = Math.floor((+(this.session?.run.def.id || 1) - 1) / 3);
    this.home();
    this.open('levels', { page });
  }
  nextBrief() {
    const next = rolls[+this.session.run.def.id];
    this.choose();
    if (next) {
      this.view.page = Math.floor((+next.id - 1) / 3);
      this.brief(next);
    }
  }
  // Each roll owns its recorder. A completed reel can finish while the player
  // turns the page. A subsequent recording waits for that verified clear first.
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
      if (+s.run.def.id > this.club.verified + 1) {
        await this.club.progress();
        if (!active()) return;
        if (+s.run.def.id > this.club.verified + 1) {
          s.gap = this.club.verified + 1;
          s.status = 'practice';
          return;
        }
      }
      const run = await s.recorder.start({ mode: 'campaign', levelId: s.run.def.id });
      if (!active() || !run) return;
      s.record = true;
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
      if (s.run.state === 'won') this.club.rememberLevel(+s.run.def.id);
      this.club.next = 0;
      void this.club.refresh();
    }
  }
  frame(s, input, ticks) {
    if (s.record) s.recorder.record(input, ticks);
  }
  begin(def, extra = {}) {
    if (!extra.online && this.rooms.active) return this.toast('请先离开约战房间');
    this.cancelRecord();
    const s = (this.session = {
      run: start(def),
      mode: 'story',
      fixed: def.id === 'duel',
      near: -1,
      ...extra,
    });
    this.fraction = 0;
    this.photo = null;
    this.reset('play');
    if (s.mode === 'story') void this.record(s);
    this.focusNow();
    this.host.focus();
  }
  free(route) {
    if (!Object.hasOwn(routes, route)) route = null;
    const stop = route === 'architecture' ? 1 : route === 'bridges' ? 4 : 0;
    this.begin(plain(route ? routes[route] : [], stop), { mode: 'free', route, assist: !!route });
  }
  revisit(pose) {
    if (!validPose(pose) || this.rooms.active) return;
    this.free();
    const { x, z, yaw, pitch, zoom } = pose;
    this.session.run.cam = { x, z, yaw, pitch, zoom };
    this.focusNow();
    this.toast('重返机位 · ' + this.nearest());
  }
  teleport(index) {
    if (this.session?.mode !== 'free') return;
    this.session.show = false;
    this.session.run.cam = spawn(index);
    this.reset('play');
    this.focusNow();
    this.host.focus();
    this.toast(stops[index][0]);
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
        '离开约战',
        '离开后本轮会按退出结算。',
        () => this.rooms.operate('leave'),
        '退出',
      );
    }
    if (this.session?.mode === 'free') return this.home();
    this.confirm('返回首页', '还没有显影的这一卷将重新计时。', () => this.home(), '返回首页');
  }
  zoom(value) {
    if (this.playing && Number.isFinite(value)) this.camera.zoom = clamp(value, 1, 3);
  }
  assist() {
    if (!this.playing || this.session.mode !== 'story') return;
    if (this.session.assist) return this.toast('提示已开启 · 本卷仅练习');
    this.confirm(
      '开启方向提示',
      '标出目标方位与构图位置。仍可解锁下一卷，本次不计入排行与金币任务。',
      () => {
        this.session.assist = true;
        this.cancelRecord();
        this.session.status = 'practice';
      },
      '免费开启',
    );
  }
  talk() {
    const i = this.session?.near;
    if (!this.playing || this.session.mode !== 'free' || !(i >= 0)) return;
    this.open('encounter', meeting(i));
    if (i === 1) playLine(this);
    else this.sound.play(encounters[i].sound, 0.65);
  }
  findGuest(i = [0, 1, 2, 3].find((n) => !this.data.secrets.includes(String(n)))) {
    if (i === undefined) return this.celebrate();
    const [x, z, , name] = people[i];
    this.free();
    const cam = this.camera;
    cam.x = x + (x < -7 ? 4 : -4);
    cam.z = z + 2;
    const { yaw, pitch } = bearing(cam, ['red', 'sax', 'mail', 'umbrella'][i]);
    Object.assign(cam, { yaw, pitch });
    this.focusNow();
    this.toast(name + '  ·  ' + this.nearest());
  }
  get festival() {
    return this.data.secrets.length === 4 || this.club.verified === 12 || !!this.data.best['12'];
  }
  celebrate() {
    if (!this.festival && !this.dev) return;
    this.free();
    this.session.show = true;
    this.camera.pitch = 0.296;
    this.note('来信已送达  ·  江上烟花', '按快门留下这一刻');
  }
  focusNow() {
    const s = this.session,
      g = s.run,
      t = g.tick / HZ;
    const before = s.focus?.hit,
      id = goalOf(g);
    if (s.mode === 'free') {
      s.near = people.slice(0, 4).findIndex(([x, z]) => Math.hypot(x - g.cam.x, z - g.cam.z) < 5.4);
      // Let a passing landmark slip by silently when the visitor is panning.
      const found = !id && !s.show ? subject(g.cam, t) : undefined;
      if (found !== s.looking) {
        s.looking = found;
        s.since = g.tick;
        s.sight = null;
      }
      if (found && !s.sight && g.tick - s.since >= HZ * 0.32) {
        s.sight = found;
        if (!this.data.stamps.includes(found)) this.sound.play('focus', 0.16);
      }
    }
    s.focus = id ? focus(g.cam, id, t) : null;
    if (!before && s.focus?.hit && this.clock - (s.beep || -1) > 0.45) {
      s.beep = this.clock;
      this.sound.play(this.outfit.音效 === 'bell' ? 'bell' : 'focus', 0.29);
    }
  }
  tick(dt) {
    const s = this.session,
      g = s.run;
    if (s.calibrating) {
      if (this.clock > s.deadline) {
        this.cancelRecord(s);
        s.status = 'unavailable';
        this.toast('摄影社连接超时，本卷仅本机记录');
      }
      return;
    }
    this.fraction += HZ * dt;
    const ticks = Math.min(600, Math.floor(this.fraction));
    this.fraction -= ticks;
    if (ticks <= 0) return;
    const { x: px, z: pz } = g.cam,
      input = this.controls.input(dt);
    if (s.online) this.rooms.paint(dt);
    else if (s.mode === 'free') {
      g.tick += ticks;
      walk(g.cam, input.x, input.z, ticks / HZ);
      if (s.show && this.time < 14 && reportAt(this.time) > reportAt((g.tick - ticks) / HZ))
        this.sound.play('bloom', this.settings.steady ? 0.21 : 0.43);
    } else {
      run(g, input, ticks);
      this.frame(s, input, ticks);
      if (s.mode === 'bot' && s.rival.state === 'playing') computer(s.rival, ticks, s.difficulty);
      if (g.state !== 'playing') return this.finish();
    }
    this.sound.step(dt, Math.hypot(px - g.cam.x, pz - g.cam.z) > 0.001);
    this.focusNow();
  }
  note(main, sub, color) {
    this.session.note = { main, sub, color, until: this.clock + 2.95 };
  }
  get shutterBusy() {
    const s = this.session,
      g = s.run;
    return (
      s.calibrating ||
      g.state !== 'playing' ||
      (s.mode === 'story' && g.tick < HZ / 4) ||
      g.tick - g.last < 48 ||
      (s.online && (this.rooms.shot || this.rooms.lag || this.rooms.elapsed < 0))
    );
  }
  shoot() {
    if (!this.playing || this.modal || this.waiting) return;
    const s = this.session,
      g = s.run;
    if (this.shutterBusy) return;
    const input = { ...this.controls.input(0), shot: true };
    if (s.online && !this.rooms.fire(input)) return;
    this.sound.play('snap', 0.76);
    if (this.settings.buzz) this.host.buzz();
    this.flash = this.clock + 0.148;
    this.done('lens');
    if (s.online) return;
    const id = goalOf(g);
    if (s.mode === 'free') {
      g.last = g.tick;
      const key = id && focus(g.cam, id, g.tick / HZ).hit ? id : subject(g.cam, g.tick / HZ);
      if (key) {
        if (id === key) g.count++;
        this.success(key, id === key && !goalOf(g) ? '路线完成 · ' : null);
      } else this.note('已拍摄 · ' + this.nearest(), '点右侧相册，回看最近的照片');
      this.capture(key);
      this.focusNow();
      return;
    }
    const result = run(g, input, 0);
    this.frame(s, input, 0);
    if (result?.hit) {
      this.success(id);
      if (s.mode === 'story') this.capture(id);
    } else this.miss(result);
    if (g.state !== 'playing') this.finish();
    else this.focusNow();
  }
  success(id, prefix) {
    const s = this.session;
    s.lastId = id;
    s.focus = null;
    if (!s.fixed && !this.data.stamps.includes(id)) {
      this.data.stamps.push(id);
      this.save();
    }
    this.sound.play(
      id === 'customs' ? 'bell' : id === 'boat' ? 'horn' : id === 'bird' ? 'gull' : 'print',
      0.49,
    );
    this.spark = this.clock + 0.77;
    this.note((prefix || '已显影 · ') + places[id][0], places[id][2], mint);
  }
  miss(f) {
    this.sound.play('miss', 0.43);
    this.note(
      f?.far ? '距离太远' : f?.blocked ? '前方有遮挡' : '未合焦',
      f?.far ? '靠近后再拍' : f?.blocked ? '换个位置试试' : '对准目标，取景框变绿时再拍',
      rust,
    );
  }
  resizePrint(pic, width = 512) {
    if (pic.width <= width && pic.getContext) return pic;
    const copy = this.host.canvas();
    copy.width = Math.min(width, pic.width);
    copy.height = Math.round((copy.width * pic.height) / pic.width);
    copy.getContext('2d').drawImage(pic, 0, 0, copy.width, copy.height);
    return copy;
  }
  capture(id) {
    try {
      // Render immediately with this shutter pose. The overlay is composited only
      // after readback, so neither a reticle nor the flash is burned into the picture.
      this.renderer.scene(this.camera, this.time, this.film, this.show);
      this.photo = this.renderer.take(this.host.canvas());
      const stamp = uid(),
        name = places[id]?.[0] || this.nearest();
      const full = this.photo;
      const pose = { ...this.camera };
      const print = { name, pic: this.resizePrint(full), pose };
      this.thumbs.set(stamp, print);
      this.data.photos.push(stamp);
      const outdated = this.data.photos.length > 12 ? this.data.photos.shift() : null;
      if (outdated) this.thumbs.delete(outdated);
      if (this.dev || this.journal.temporary) return;
      this.writing = this.writing
        .then(async () => {
          const image = await this.host.encode(
            this.host.printWidth ? this.resizePrint(full, this.host.printWidth) : full,
          );
          print.image = image;
          await this.journal.storePrint(stamp, { name, image, pose });
        })
        .catch(() => this.toast('照片未能导出，仅保留在本次漫游'));
    } catch {
      this.toast('照片未能保存，寻景进度已保留');
    }
  }
  async pictures() {
    for (const id of this.data.photos) {
      if (this.thumbs.has(id) || this.disposed) continue;
      try {
        const row = (await this.storage.read('print:' + id))?.value;
        if (!row) continue;
        const pic = await this.host.decode(row.image);
        if (!this.disposed && this.data.photos.includes(id)) {
          this.thumbs.set(id, {
            name: row.name,
            pic: this.resizePrint(pic),
            image: row.image,
            pose: row.pose,
          });
          this.dirty();
        }
      } catch {
        /* One bad preview does not discard the album. */
      }
    }
  }
  async savePhoto(print) {
    try {
      if (print && !print.image) await this.writing;
      await this.host.export(print?.pic || this.photo, print?.image);
      this.toast('照片已保存');
    } catch {
      this.toast('照片仍在相册，请检查设备保存权限');
    }
  }
  finish() {
    const s = this.session,
      g = s.run,
      win = g.state === 'won';
    if (s.mode === 'story') {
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
      this.verification = this.settle(s).finally(() => {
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
      !this.dev &&
      !!this.host.ads?.available &&
      s?.mode === 'story' &&
      s.run.state === 'film' &&
      !s.extra
    );
  }
  extra() {
    if (!this.adAvailable || this.waiting) return;
    const s = this.session;
    this.confirm(
      '再补一张底片',
      '完整观看一次激励视频，继续本卷。辅助拍摄不计入正式排行或奖励。',
      async () => {
        if (!this.adAvailable || this.session !== s || this.waiting) return;
        this.waiting = true;
        this.sound.pause(true);
        try {
          const result = await this.host.ads.offer({ id: 'bund-extra-' + uid() });
          if (this.session !== s || this.disposed || s.extra || this.screen !== 'result') return;
          if (result?.status !== 'completed') return this.toast('视频未完成，未消耗补片机会');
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
        rivalYaw: other.cam.yaw,
        label: r.players[1 - r.you]?.nickname || '对手',
      });
      s = this.session;
    } else {
      const current = s.run;
      if (mine.count > current.count) this.success(goalOf(current));
      else if (mine.misses > current.misses) this.miss();
      s.run = { ...copy(mine), cam: current.cam };
      s.rival = copy(other);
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
