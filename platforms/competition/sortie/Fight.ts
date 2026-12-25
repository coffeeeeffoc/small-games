import {
  FRONT,
  INTRO_MS,
  durationMs,
  initial,
  setOrder,
  ended,
  advance,
  result,
  neutralOrders,
} from './arena.ts';
import type { Match, Orders, Engine } from './arena.ts';
import type { Squadron } from './Squadron.ts';
import { reason } from './Squadron.ts';

export type Mode = 'cpu' | 'relay' | 'network';
export type Attempt = { score: number; advantage: number; time: number; seed: number };
export const difficultyNames = ['见习', '精锐', '王牌'];

export class Fight {
  engine: Engine;
  team: Squadron;
  state: Match;
  mode: Mode;
  difficulty: number;
  seat = 0;
  code = '';
  first?: Attempt;
  done = false;
  stopped = false;
  outcome = '';
  message = '';
  result: any;
  pending = false;
  uncertain = false;
  last = 0;
  synced = 0;
  pulse = neutralOrders();
  offset = 0;
  elapsed = 0;
  constructor(team: Squadron, mode: Mode, difficulty = 1, first?: Attempt) {
    this.team = team;
    this.engine = team.engine;
    this.mode = mode;
    this.difficulty = difficulty;
    this.first = first;
    this.state = initial(this.engine, first?.seed ?? Math.floor(Math.random() * 0x100000000));
    if (mode === 'network') {
      this.seat = team.room.you;
      this.code = team.room.code;
      this.receive(team.room, 0);
    }
  }
  get online() {
    return this.mode === 'network';
  }
  get active() {
    return !this.done && !this.stopped;
  }
  get mine() {
    return this.engine.seat(this.state.game, this.seat);
  }
  get rival() {
    return this.engine.seat(this.state.game, 1 - this.seat);
  }
  get rivalName() {
    return this.online
      ? this.team.room?.players?.[1 - this.seat]?.name || '对手'
      : difficultyNames[this.difficulty] + '陪练';
  }
  get remaining() {
    return Math.max(0, Math.ceil((durationMs - Math.max(INTRO_MS, this.elapsed)) / 1000));
  }
  get countdown() {
    return Math.max(0, Math.ceil((INTRO_MS - this.elapsed) / 1000));
  }
  get reconnecting() {
    return this.online && this.active && Date.now() - this.synced > 1500;
  }
  get attempt(): Attempt {
    return {
      score: this.engine.score(this.state.game, this.seat),
      advantage: this.engine.compare(this.state.game) * (this.seat ? -1 : 1),
      seed: this.state.seed,
      time: Math.round((this.state.tick * 1000) / 60),
    };
  }
  get scores() {
    return [
      this.engine.score(this.state.game, this.seat),
      this.engine.score(this.state.game, 1 - this.seat),
    ];
  }
  get scoreLabel() {
    return this.engine.id === FRONT ? '阵地分' : '命中伤害';
  }
  receive(snapshot: any, ping: number) {
    if (!snapshot || !this.active || snapshot.code !== this.code || snapshot.you !== this.seat)
      return;
    const now = Date.now();
    this.synced = now;
    this.uncertain = false;
    const state = snapshot.state;
    this.offset = snapshot.serverNow - snapshot.startedAt + Math.min(90, ping / 2) - now;
    this.elapsed = Math.max(0, now + this.offset);
    // Local prediction only. Never send a state or result to the service.
    if (state?.game) {
      const data = JSON.parse(JSON.stringify(state));
      if (this.engine.unpack) data.game = this.engine.unpack(data.game);
      this.state = data;
    }
    this.message = '';
    if (snapshot.status === 'playing') return;
    this.done = true;
    const receipt = snapshot.results?.[this.seat];
    this.result = receipt?.result;
    const score = this.result?.score;
    this.outcome =
      snapshot.status !== 'finished' || score === undefined
        ? '本局已取消'
        : score === 3
          ? '作战胜利'
          : score === 1
            ? '势均力敌'
            : '作战失利';
    this.message = receipt?.reason || (receipt?.rated ? '联机计分' : '本局不计积分');
    void this.team.refreshWallet().catch(() => {
      this.team.fault = '请刷新钱包';
    });
  }
  async sync() {
    if (
      this.pending ||
      !this.active ||
      !this.online ||
      this.team.changing ||
      this.last + 170 > Date.now()
    )
      return;
    if (this.team.room?.code !== this.code) {
      this.done = true;
      this.outcome = '房间已关闭';
      this.message = this.team.fault;
      return;
    }
    this.pending = true;
    const start = (this.last = Date.now());
    const body =
      this.uncertain || this.reconnecting || ended(this.engine, this.state)
        ? undefined
        : { seq: this.team.room.seq + 1, action: this.pulse };
    if (body) this.pulse = neutralOrders();
    try {
      const room = await this.team.sync(this.code, body);
      this.receive(room, Date.now() - start);
    } catch (e) {
      this.uncertain = true;
      this.message = reason(e);
    } finally {
      this.pending = false;
    }
  }
  step(input: Orders) {
    if (!this.active) return;
    const { state, engine } = this;
    if (this.online) {
      this.elapsed = Math.max(0, Date.now() + this.offset);
      const prev = this.pulse;
      this.pulse = {
        ...input,
        special: input.special || prev.special,
        scan: input.scan || prev.scan,
        fire: input.fire || prev.fire,
        boost: input.boost || (engine.id === FRONT && prev.boost),
      };
      void this.sync();
      if (this.reconnecting || ended(engine, state)) return;
      setOrder(engine, state, input, this.seat);
      // Limit speculation on slow devices and after visibility changes.
      advance(engine, state, Math.min(this.elapsed, state.ms + 100));
      return;
    }
    this.elapsed += 1000 / 60;
    setOrder(engine, state, input, 0);
    setOrder(engine, state, engine.bot(state.game, 1, this.difficulty, state.tick + 1), 1);
    advance(engine, state, this.elapsed + 0.0001);
    if (ended(engine, state)) {
      this.result = result(engine, state);
      this.done = true;
      this.outcome = ['作战失利', '势均力敌', '', '作战胜利'][this.result.score];
      if (this.mode === 'relay') {
        const prev = this.first,
          cur = this.attempt;
        const lead =
          prev &&
          (cur.advantage - prev.advantage || cur.score - prev.score || prev.time - cur.time);
        this.outcome =
          lead === undefined
            ? '一号完成挑战'
            : lead > 0
              ? '二号获胜'
              : lead < 0
                ? '一号获胜'
                : '双人平局';
      }
    }
  }
}
