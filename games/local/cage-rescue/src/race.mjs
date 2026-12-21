import {
  newRush,
  rushClock,
  rushStep,
  RUSH_TICKS,
  RUSH_VERSION,
  getPersonLandingX,
} from './core.mjs';
import { copy } from './archive.mjs';
import { clamp } from './paint.mjs';
import { errorText } from './club.mjs';

// One packet is bounded by the server grace window and the route's JSON limit.
// A bolt is an edge on the first frame of a span, never repeated when coalesced.
export function pack(start, pending) {
  const frames = [];
  for (let i = 0; i < Math.min(pending.length, 240); i++) {
    const { x, bolt } = pending[i],
      last = frames[frames.length - 1];
    if (last && last.x === x && !bolt) last.ticks++;
    else if (frames.length === 120) break;
    else frames.push({ x, ticks: 1, ...(bolt ? { bolt: true } : {}) });
  }
  return { start, frames };
}
function bot(s, difficulty) {
  const every = [63, 35, 16][difficulty];
  if (s.raceTick % every) return { targetX: s.botX };
  const people = s.people.filter((p) => p.status === 'falling').sort((a, b) => b.y - a.y);
  const target = people[0];
  const ball = [s.ball, ...s.extraBalls]
    .filter((b) => b.active && b.vy > 0)
    .sort((a, b) => b.y - a.y)[0];
  let x = 195;
  if (target && target.y > [536, 490, 462][difficulty]) x = getPersonLandingX(s, target);
  else if (ball) {
    const prediction = ball.x + ((622 - ball.y) * ball.vx) / ball.vy;
    const cycle = (((prediction - 23) % 688) + 688) % 688;
    x = 23 + Math.min(cycle, 688 - cycle);
  } else if (target) x = getPersonLandingX(s, target);
  else {
    const cages = s.cages.filter((c) => c.hp);
    x = cages.length ? cages[0].x + 25 : 195;
  }
  s.botX = x + Math.sin(s.raceTick * 0.008 + s.seed) * [57, 33, 11][difficulty];
  return { targetX: s.botX, bolt: difficulty > 0 && s.energy >= 100 };
}
export class Race {
  constructor(
    {
      room,
      seed = Date.now() >>> 0,
      mode = 'sprint',
      difficulty = 1,
      handoff = false,
      first = null,
    },
    now = Date.now(),
  ) {
    this.handoff = handoff;
    this.online = !!room;
    this.first = first;
    this.difficulty = difficulty;
    this.mode = room?.mode || mode;
    this.seed = room?.state.seed ?? seed;
    this.game = newRush(this.seed, this.mode);
    this.rival = room ? null : first || newRush(this.seed, this.mode);
    this.caption = room
      ? '同步出发 · 限时 60 秒'
      : handoff
        ? first
          ? '二号机出发'
          : '一号机出发'
        : ['见习飞行员', '精英飞行员', '王牌飞行员'][difficulty];
    this.baseline = now;
    this.elapsed = 0;
    this.ack = 0;
    this.pending = [];
    this.mirror = null;
    if (room) this.receive(room, now);
  }
  receive(room, now = Date.now()) {
    if (
      !this.online ||
      room.version !== RUSH_VERSION ||
      !room.state ||
      room.state.seed !== this.seed ||
      (this.code && this.code !== room.code) ||
      room.serverNow < this.lastTime ||
      room.seq < this.seq
    )
      return false;
    const self = room.state.lanes[room.you],
      rival = room.state.lanes[1 - room.you];
    if (self.raceTick < this.ack || self.raceTick > RUSH_TICKS) return false;
    this.code = room.code;
    this.seq = room.seq;
    this.lastTime = room.serverNow;
    this.baseline = now - (room.serverNow - room.startedAt);
    this.elapsed = now - this.baseline;
    // Rebuild from the last authoritative frame; don't replay sound or visual events.
    this.pending.splice(0, self.raceTick - this.ack);
    this.ack = self.raceTick;
    this.game = copy(self);
    if (room.status === 'finished' || self.withdrawn) this.pending.length = 0;
    for (const input of this.pending) rushStep(this.game, { targetX: input.x, bolt: input.bolt });
    this.game.events = [];
    if (!this.mirror || rival.raceTick > this.mirror.raceTick || room.status === 'finished') {
      const dt = (rival.raceTick - (this.mirror?.raceTick || 0)) / 120;
      const snap = !this.rival || room.status === 'finished' || now - this.received > 1200;
      this.vx =
        snap || dt <= 0 ? 0 : clamp((rival.paddle.x - this.mirror.paddle.x) / dt, -480, 480);
      if (snap) this.rival = copy(rival);
      else
        Object.assign(this.rival, {
          score: rival.score,
          totalRescued: rival.totalRescued,
          perfect: rival.perfect,
          withdrawn: rival.withdrawn,
        });
      this.mirror = copy(rival);
      this.received = now;
    }
    return true;
  }
  tick(delta, x, onEvent, now = Date.now()) {
    this.elapsed = this.online ? now - this.baseline : this.elapsed + delta * 1000;
    const game = this.game;
    // Skip speculative physics after a long gap. A GET will supply the new server lane.
    const end = Math.min(rushClock(this.elapsed), this.online ? this.ack + 240 : RUSH_TICKS);
    while (game.raceTick < end && !game.withdrawn) {
      const bolt = !!this.nextBolt;
      this.nextBolt = false;
      const input = { x: Math.round(clamp(x, 0, 390)), bolt };
      rushStep(game, { targetX: input.x, bolt });
      if (this.online) this.pending.push(input);
      if (!this.online && !this.handoff) rushStep(this.rival, bot(this.rival, this.difficulty));
      if (game.events.length) onEvent(game.events);
    }
    if (this.online && this.mirror) {
      const age = clamp((now - this.received) / 1000, 0, 0.18);
      const weight = 1 - Math.exp(-delta * 18);
      const shift = (p, k, target) => {
        const gap = target - p[k];
        p[k] += Math.abs(gap) > 135 ? gap : gap * weight;
      };
      shift(this.rival.paddle, 'x', clamp(this.mirror.paddle.x + this.vx * age, 0, 390));
      this.rival.ball.active = this.mirror.ball.active;
      for (const k of ['x', 'y'])
        shift(
          this.rival.ball,
          k,
          clamp(this.mirror.ball[k] + this.mirror.ball['v' + k] * age, 0, k === 'x' ? 390 : 665),
        );
    }
  }
  get remaining() {
    return Math.max(0, 60 - Math.max(0, this.elapsed - 3000) / 1000);
  }
  get countdown() {
    return Math.max(0, (3000 - this.elapsed) / 1000);
  }
  get stale() {
    return (
      this.online && this.remaining > 0 && Date.now() - this.received > 1250 && this.elapsed > 4000
    );
  }
}

const terminal = [
  'INVITATION_NOT_FOUND',
  'GAME_DISABLED',
  'ROOM_NOT_FOUND',
  'NOT_A_MEMBER',
  'WRONG_GAME',
  'INVITATION_EXPIRED',
  'GAME_CANCELLED',
  'RULE_VERSION_CHANGED',
  'ROOM_NOT_AVAILABLE',
];
export class Rooms {
  constructor(app) {
    this.a = app;
    this.api = app.platform.api;
    this.rev = 0;
    this.next = 0;
    this.last = 0;
    this.issue = false;
  }
  get active() {
    return ['waiting', 'playing'].includes(this.room?.status);
  }
  get blocked() {
    return !!(this.active || this.a.data.room);
  }
  get blocksSolo() {
    return !!(this.a.club.ready && this.blocked && !this.issue);
  }
  detach() {
    // Offline flight is independent. Keep the last room key for explicit reconnect.
    ++this.rev;
    this.busy = false;
    this.polling = false;
    this.room = null;
    this.issue = false;
  }
  remember(code) {
    if (this.a.data.room !== code) {
      this.a.data.room = code;
      this.a.save();
    }
  }
  accept(room, focus = false) {
    const a = this.a;
    if (a.disposed || room.game !== 'cage-rescue' || room.players[room.you]?.id !== a.club.owner)
      return;
    if (room.version !== RUSH_VERSION) throw { code: 'RULE_VERSION_CHANGED' };
    const old = this.room;
    if (old?.code === room.code && (old.serverNow > room.serverNow || old.seq > room.seq)) return;
    if (this.a.invite === room.code) this.a.invite = null;
    this.room = room;
    this.issue = false;
    this.last = Date.now();
    this.next = this.last + (room.status === 'waiting' ? 950 : Math.max(180, room.pollMs || 220));
    this.remember(this.active ? room.code : '');
    if (room.status === 'waiting') {
      if (focus || old?.code !== room.code) {
        if (a.duel?.online) a.stop();
        a.roomPage();
      }
    } else if (['playing', 'finished'].includes(room.status)) {
      if (!a.duel?.online || a.duel.code !== room.code) a.startRace({ room });
      else {
        const accepted = a.duel.receive(room, this.last);
        if (!accepted) return;
        a.game = a.duel.game;
      }
      if (room.status === 'finished' && old?.status !== 'finished') {
        a.finishRace(room);
        void a.club.refresh();
      }
    } else this.close('房间已关闭');
  }
  close(reason) {
    this.rev++;
    this.busy = false;
    this.room = null;
    this.issue = false;
    this.remember('');
    this.a.exitRoom();
    if (reason) this.a.toast(reason);
  }
  async request(work, focus = false, quiet = false) {
    if (!this.api || this.busy) return;
    this.busy = true;
    this.polling = quiet;
    const token = ++this.rev;
    try {
      const room = await work();
      if (token !== this.rev || this.a.disposed) return;
      if (room) this.accept(room, focus);
      return room;
    } catch (e) {
      if (token !== this.rev || this.a.disposed) return;
      if (terminal.includes(e?.code) && this.blocked) this.close(errorText(e));
      else {
        this.issue = true;
        this.next =
          Date.now() +
          (['SEQUENCE_CONFLICT', 'ILLEGAL_ACTION', 'MATCH_CLOSED'].includes(e?.code) ? 20 : 620);
        if (!quiet) this.a.toast(errorText(e));
      }
    } finally {
      if (token === this.rev) {
        this.polling = false;
        this.busy = false;
      }
    }
  }
  tick() {
    if (!this.active || this.busy || Date.now() < this.next || this.a.hidden || this.a.disposed)
      return;
    const race = this.a.duel,
      { code, seq } = this.room;
    if (!this.issue && this.room.status === 'playing' && race?.online && race.pending.length) {
      const action = pack(race.ack, race.pending);
      void this.request(
        () => this.api.roomAction({ code, operation: 'actions', body: { seq: seq + 1, action } }),
        false,
        true,
      );
    } else void this.request(() => this.api.getRoom({ code }), false, true);
  }
  restore() {
    if (!this.a.club.require()) return;
    const code = this.a.data.room;
    if (code) return this.request(() => this.api.getRoom({ code }), true);
  }
  async enter(type, config = {}, recipientId) {
    const a = this.a;
    if (!a.club.require()) return;
    if (this.blocked) {
      if (this.room?.status === 'waiting' && recipientId && !this.room.quickMatch)
        return a.club.send('一起参加云海竞速！', recipientId, this.room.code);
      if (config.code && config.code !== a.data.room) return a.toast('请先退出原房间');
      return this.restore();
    }
    const room = await this.request(async () => {
      if (type === 'join') {
        try {
          return await this.api.joinRoom(config);
        } catch (e) {
          if (e.code !== 'INVALID_PASSWORD') throw e;
          a.ask(
            config.password ? '密码不正确，请重试' : '请输入房间密码',
            '',
            64,
            (value) => void this.enter('join', { ...config, password: value }),
            true,
          );
          return;
        }
      }
      if (type === 'match') return this.api.match();
      return this.api.createRoom(config);
    }, true);
    if (recipientId && room?.status === 'waiting')
      await a.club.send('一起参加云海竞速！', recipientId, room.code);
  }
  async enterRematch(code) {
    try {
      return await this.api.joinRoom({ code });
    } catch (e) {
      if (e.code !== 'INVALID_PASSWORD') throw e;
      this.a.ask(
        '再次输入好友房密码',
        '',
        64,
        (password) => void this.enter('join', { code, password }),
        true,
      );
    }
  }
  op(operation, body = {}) {
    if (!this.room) return;
    const code = this.room.code;
    if (this.busy) {
      // Ready and leave must not be swallowed by a background GET.
      if (!this.polling && operation !== 'leave') return this.a.toast('正在同步房间，请稍候');
      this.rev++;
      this.busy = false;
    }
    return this.request(async () => {
      const data = await this.api.roomAction({ code, operation, body });
      if (operation === 'leave') {
        this.close('已退出房间');
        return;
      }
      if (operation === 'rematch') return this.enterRematch(data.rematch);
      return data;
    }, true);
  }
}
