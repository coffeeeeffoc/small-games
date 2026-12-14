import { createGame, rotate, brake, leap, step, getLanding } from './core/engine.js';
import { LEVELS } from './core/levels.js';

type Frame = { input: { rotation?: number; brake?: boolean; leap?: boolean }; ticks: number };
const course = LEVELS[2];
const tick = 1 / 120;

// Render the other runner on a separate lane. Prediction never mutates the local run.
export class Ghost {
  sim: any;
  pose: any;
  age = 0;
  stamp = -1;
  accept(sample: any) {
    if (sample.elapsed <= this.stamp) return;
    this.stamp = sample.elapsed;
    this.sim = { ...sample, level: course, events: [] };
    this.age = 0;
    if (!this.pose || Math.abs(sample.y - this.pose.y) > 345) this.pose = { ...sample };
  }
  update(dt: number) {
    if (!this.sim) return;
    const travel = Math.min(dt, Math.max(0, 0.35 - this.age));
    this.age += dt;
    if (travel > 0) step(this.sim, travel);
    const error = this.sim.y - this.pose.y;
    Object.assign(this.pose, this.sim, {
      y: Math.abs(error) < 0.02 ? this.sim.y : this.pose.y + error * (1 - Math.exp(-dt * 20)),
    });
  }
}

export class Race {
  room: any;
  rooms: any[] = [];
  message = '选公开房或随机匹配，双方共用一条航线';
  pending = false;
  queuedReady = false;
  listing = false;
  refresh = false;
  elapsed = 0;
  playing = false;
  finished = false;
  result = '';
  closed = false;
  ghost = new Ghost();
  frames: Frame[] = [];
  packet: any;
  wait = 0;
  bot: any;
  local: any;
  speed = 0;
  constructor(
    private api: any,
    private start: (s: any) => void,
  ) {}
  launch(sample: any) {
    this.local = { ...createGame(course), ...sample, events: [] };
    this.playing = true;
    this.start(this.local);
  }
  train(speed: number) {
    if (this.pending && !this.listing) return;
    this.message = '';
    this.speed = speed;
    this.bot = createGame(course);
    this.launch({});
  }
  record(input: Frame['input'], ticks: number) {
    if (!this.playing || this.bot || this.finished) return;
    const last = this.frames[this.frames.length - 1];
    if (ticks && last && last.ticks < 120) last.ticks += ticks;
    else if (!ticks && last && !last.ticks) {
      if (input.rotation) last.input.rotation = (last.input.rotation || 0) + input.rotation;
      if (input.brake) last.input.brake = true;
      if (input.leap) last.input.leap = true;
    } else this.frames.push({ input, ticks });
  }
  close() {
    this.closed = true;
    if (this.room && !this.finished) this.leave(this.room);
  }
  leave(room: any) {
    void this.api.roomAction({ code: room.code, operation: 'leave' }).catch(() => {});
  }
  settle(winner: number, seat: number) {
    this.finished = true;
    this.result = winner === -1 ? '平分秋色' : winner === seat ? '竞速获胜' : '对手获胜';
  }
  async request(op: string) {
    if (this.closed || this.finished || this.bot) return;
    if (this.pending) {
      if (op === 'ready') this.queuedReady = true;
      return;
    }
    this.listing = op === 'list';
    this.wait = 0.19;
    if (!this.api) {
      this.message = '联机未配置，可选择陪练';
      return;
    }
    this.pending = true;
    const code = this.room?.code;
    try {
      if (op === 'list') {
        const { rooms } = await this.api.listRooms();
        if (this.closed || this.bot) return;
        this.rooms = rooms.filter((r: any) => r.canJoin && r.version === 'tower-race-v1');
        this.message = this.rooms.length ? '点房号加入，再点准备' : '暂无公开房，可建房或随机匹配';
        return;
      }
      if (!this.refresh && !this.packet && op === 'sync' && this.frames.length) {
        const frames = [];
        let ticks = 0;
        while (this.frames.length && frames.length < 65 && ticks + this.frames[0].ticks <= 240) {
          const frame = this.frames.shift()!;
          frames.push(frame);
          ticks += frame.ticks;
        }
        this.packet = { seq: this.room.seq + 1, action: { frames } };
      }
      const room =
        op === 'create'
          ? await this.api.createRoom({ visibility: 'public' })
          : op === 'match'
            ? await this.api.match()
            : op.startsWith('join-')
              ? await this.api.joinRoom({ code: op.slice(5) })
              : op === 'ready'
                ? await this.api.roomAction({ code, operation: 'ready', body: { ready: true } })
                : this.packet
                  ? await this.api.roomAction({ code, operation: 'actions', body: this.packet })
                  : await this.api.getRoom({ code });
      if (this.closed) {
        if (!code) this.leave(room);
        return;
      }
      if (room.version !== 'tower-race-v1') {
        this.leave(room);
        this.result = '版本不符，请更新';
        this.finished = true;
        return;
      }
      this.packet = null;
      this.refresh = false;
      this.room = room;
      this.message = '';
      if (room.status === 'waiting') return;
      if (room.status === 'abandoned' || room.status === 'expired') {
        this.result = '房间已关闭';
        this.finished = true;
        return;
      }
      const { runners, winner } = room.state;
      const sample = runners[room.you];
      if (!this.playing) this.launch(sample);
      this.ghost.accept(runners[1 - room.you]);
      if (room.status === 'finished') {
        Object.assign(this.local, sample);
        this.settle(winner, room.you);
        return;
      }
      // Reapply only unacknowledged input from the server checkpoint. Normal replies
      // agree with local physics, so receiving a packet does not move the avatar.
      const corrected = { ...sample, level: course, events: [] };
      for (const f of this.frames) {
        if (f.input.rotation) rotate(corrected, f.input.rotation);
        if (f.input.leap) leap(corrected);
        if (f.input.brake) brake(corrected);
        for (let j = 0; j < f.ticks; j++) step(corrected, tick);
      }
      if (
        Math.abs(corrected.y - this.local.y) > 0.01 ||
        corrected.status !== this.local.status ||
        Math.abs(corrected.rotation - this.local.rotation) > 0.0001 ||
        corrected.charge !== this.local.charge
      )
        Object.assign(this.local, corrected, { events: [] });
    } catch (e: any) {
      if (this.bot || this.closed) return;
      this.message = '网络暂不可用 · 正在重连';
      if (!code) this.message = '未连接，请重试或选择陪练';
      if (['MATCH_CLOSED', 'PLAYER_FINISHED'].includes(e.code)) {
        this.packet = null;
        this.frames = [];
        this.refresh = true;
      } else if (code && !['SERVICE_UNAVAILABLE', 'NETWORK_ERROR'].includes(e.code)) {
        this.finished = true;
        this.result = '同步中断 · 请重新入房';
      }
    } finally {
      this.pending = false;
      this.listing = false;
      if (this.refresh) this.wait = 0;
      else if (this.message) this.wait = 1;
      else if (!this.playing) this.wait = 0.62;
      if (this.queuedReady && this.room?.status === 'waiting') {
        this.queuedReady = false;
        void this.request('ready');
      }
    }
  }
  update(dt: number) {
    if (this.closed || this.finished) return;
    if (this.bot) {
      const b = this.bot;
      const aim = getLanding(b);
      this.elapsed += dt;
      if (aim) {
        if (aim.type === 'danger' && aim.y - b.ballRadius - b.y < 90 && b.v > 0) brake(b);
        rotate(b, Math.max(-this.speed * dt, Math.min(this.speed * dt, aim.rotationToGap)));
        step(b, dt);
      }
      this.ghost.pose = b;
      if (
        this.elapsed >= 90 ||
        this.local.status === 'won' ||
        b.status === 'won' ||
        (b.status === 'lost' && this.local.totalFloors > b.totalFloors) ||
        (this.local.status === 'lost' &&
          (b.status === 'lost' || b.totalFloors > this.local.totalFloors))
      ) {
        const diff =
          Number(this.local.status === 'won') - Number(b.status === 'won') ||
          this.local.totalFloors - b.totalFloors ||
          this.local.bells - b.bells;
        this.settle(diff === 0 ? -1 : diff > 0 ? 0 : 1, 0);
      }
    } else if (this.room) {
      this.ghost.update(dt);
      this.wait -= dt;
      if (this.wait <= 0 && !this.pending) void this.request('sync');
    }
  }
}
