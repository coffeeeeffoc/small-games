import { act, advanceSteps, RULES } from './core/simulation.ts';
import {
  appendFrame,
  recover,
  replay,
  raceStep,
  INTRO_MS,
  BATCH_STEPS,
  compare,
} from './core/race.ts';
import type { Frame } from './core/race.ts';
import type { Action, Run } from './core/simulation.ts';
import type { Harbor } from './Harbor.ts';
import { reason, retiredRoom } from './Harbor.ts';

// 预演立即响应的本地输入。回执包含权威物理帧和动作序号，重新演算尚未到达的边沿。
// 对方模型的屏幕位置只用于显示，结算、追平和断线推进均由服务端时钟决定。
export class Duel {
  harbor: Harbor;
  run: Run;
  rival: Run;
  remote: Run;
  lastPaint = 0;
  code: string;
  seat: number;
  queue: Frame[] = [];
  begin = 0;
  offset = 0;
  last = 0;
  synced = 0;
  sending = false;
  uncertain = false;
  done = false;
  stopped = false;
  countdown = 3;
  message = '';
  verdict = 0;
  result: any = null;
  label = '';
  constructor(harbor: Harbor) {
    const r = harbor.room;
    this.harbor = harbor;
    this.seat = r.you;
    this.code = r.code;
    this.label = r.players[1 - r.you]?.nickname || r.players[1 - r.you]?.name || '对手';
    this.run = recover(r.state.lanes[this.seat]);
    this.remote = recover(r.state.lanes[1 - this.seat]);
    this.rival = { ...this.remote };
    this.receive(r, 0);
  }
  receive(snapshot: any, rtt: number) {
    if (this.stopped || !snapshot) return;
    this.synced = Date.now();
    this.uncertain = false;
    this.message = '';
    const fresh = snapshot.serverNow - snapshot.startedAt + Math.min(70, rtt / 2) - this.synced;
    this.offset = Math.abs(fresh - this.offset) > 110 ? fresh : this.offset * 0.85 + fresh * 0.15;
    const lanes = snapshot.state?.lanes;
    if (lanes) {
      this.remote = recover(lanes[1 - this.seat]);
      if (snapshot.status !== 'playing' || !this.lastPaint) Object.assign(this.rival, this.remote);
      const mine = recover(lanes[this.seat]);
      let skip = (mine.ticks - this.begin) * 2;
      while (this.queue.length && skip >= this.queue[0].ticks) skip -= this.queue.shift()!.ticks;
      if (skip > 0 && this.queue.length)
        this.queue[0] = { ticks: this.queue[0].ticks - skip, input: { actions: [] } };
      this.begin = mine.ticks;
      if (snapshot.status === 'playing' && mine.phase === 'running') replay(mine, this.queue);
      Object.assign(this.run, mine);
    }
    if (snapshot.status !== 'playing') {
      this.done = this.stopped = true;
      this.verdict = Math.sign(compare(this.run, this.rival));
      this.result = snapshot.results?.[this.seat];
      if (snapshot.status !== 'finished') this.message = '比赛已取消';
      void this.harbor.refreshWallet().catch(() => {});
    }
  }
  // One-way visual prediction. Never use the extrapolated pose as a checkpoint,
  // a source of inputs or a finishing distance.
  paintRival(now: number, target: number) {
    const from = this.remote,
      view = this.rival;
    const dt = Math.min(0.15, Math.max(0, (now - this.lastPaint) / 1000));
    this.lastPaint = now;
    const blend = 1 - Math.exp(-dt * 14);
    const ahead =
      from.phase === 'running' ? Math.min(1.45, Math.max(0, target - from.ticks) / 60) : 0;
    const meters = Math.min(from.limit, from.s + ahead * from.speed);
    const distance = view.s + (meters - view.s) * blend;
    const lane = from.lane + (from.laneVisual - from.lane) * Math.exp(-RULES.laneRate * ahead);
    const laneVisual = view.laneVisual + (lane - view.laneVisual) * blend;
    const actionRemaining = Math.max(0, from.actionRemaining - ahead);
    const jumpHeight =
      from.action === 'jump'
        ? Math.sin((actionRemaining / RULES.jumpDuration) * Math.PI) * RULES.jumpHeight
        : 0;
    const stride = from.stride + ahead * (9.6 + from.speed * 0.4);
    Object.assign(view, from, {
      s: distance,
      laneVisual,
      stride,
      actionRemaining,
      jumpHeight,
      dash: Math.max(0, from.dash - ahead),
      elapsed: from.elapsed + ahead,
      action: actionRemaining ? from.action : 'run',
    });
  }
  async sync() {
    this.sending = true;
    this.last = Date.now();
    const room = this.harbor.room;
    if (!room || room.code !== this.code) {
      this.stopped = this.done = true;
      this.sending = false;
      this.message = this.harbor.fault || '竞速房已关闭';
      return;
    }
    let body: any;
    if (this.queue.length && !this.uncertain && room.state.lanes[this.seat].phase === 'running') {
      const frames: Frame[] = [];
      let ticks = 0;
      for (const f of this.queue) {
        const size = Math.min(f.ticks, 2 * BATCH_STEPS - ticks);
        frames.push({ ticks: size, input: f.input });
        ticks += size;
        if (ticks === 2 * BATCH_STEPS || frames.length === 52) break;
      }
      body = { seq: room.seq + 1, action: { start: this.begin, frames } };
    }
    try {
      const snapshot = await this.harbor.sync(this.code, body);
      this.receive(snapshot, Date.now() - this.last);
    } catch (e) {
      if (retiredRoom(e) || !this.harbor.room) {
        this.stopped = this.done = true;
        this.message = reason(e);
        return;
      }
      this.uncertain = true;
      if (Date.now() - this.synced > 1300) this.message = '网络波动 · 正在追赶';
    } finally {
      this.sending = false;
    }
  }
  tick(keys: Action[]) {
    if (this.stopped) return;
    const now = Date.now(),
      elapsed = now + this.offset;
    if (this.uncertain && now - this.synced > 14000) {
      this.stopped = this.done = true;
      this.message = '连接中断 · 可返回竞速房';
      this.harbor.returning = this.code;
      this.harbor.room = null;
      this.harbor.roomSerial++;
      return;
    }
    this.countdown = Math.max(0, Math.min(3, Math.ceil((INTRO_MS - elapsed) / 1000)));
    if (this.countdown) keys.length = 0;
    const target = raceStep(elapsed);
    this.paintRival(now, target);
    const n = target - this.run.ticks;
    if (n > 0 && this.run.phase === 'running') {
      // Time spent suspended is neutral, not a reason to discard a fresh
      // jump on the current frame. Old input is cleared on hide.
      if (n > 16) {
        const prev = this.run.ticks;
        advanceSteps(this.run, Math.min(4800, n - 4));
        appendFrame(this.queue, [], this.run.ticks - prev);
        this.run.events.length = 0;
      }
      const pressed = keys.splice(0);
      for (const a of pressed) act(this.run, a);
      const at = this.run.ticks;
      advanceSteps(this.run, Math.min(16, target - at));
      let rest = this.run.ticks - at;
      while (rest > 0) {
        const size = Math.min(rest, 60);
        appendFrame(this.queue, pressed, size);
        rest -= size;
        pressed.length = 0;
      }
    }
    if (this.run.ticks - this.begin > BATCH_STEPS) {
      this.uncertain = true;
    }
    const interval = this.uncertain ? 420 : this.countdown > 1 ? 650 : 215;
    if (!this.sending && now - this.last >= interval) void this.sync();
  }
}
