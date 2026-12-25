export const FRONT = 'ashfall-front';
export const RANGE = 'vibeJam-myself-nullrange';
export const INTRO_MS = 2500;
export const ROUND_MS = 90000;
export const durationMs = INTRO_MS + ROUND_MS;
export const versionOf = (id: string) =>
  id === FRONT ? 'ashfall-relay-v1' : 'nullrange-dogfight-v1';
export type Orders = {
  x: number;
  y: number;
  fire: boolean;
  boost: boolean;
  special: boolean;
  scan: boolean;
  ax: number;
  ay: number;
};
export const neutralOrders = (): Orders => ({
  x: 0,
  y: 0,
  fire: false,
  boost: false,
  special: false,
  scan: false,
  ax: 0,
  ay: 0,
});
const fields = Object.keys(neutralOrders());
export function isOrder(input: any): input is Orders {
  return (
    !!input &&
    typeof input === 'object' &&
    !Array.isArray(input) &&
    Object.keys(input).length === fields.length &&
    ['x', 'y', 'ax', 'ay'].every((k) => Number.isFinite(input[k]) && Math.abs(input[k]) <= 1) &&
    ['fire', 'boost', 'special', 'scan'].every((k) => typeof input[k] === 'boolean')
  );
}
export function frontOrders(c: any, player: { x: number; y: number; h: number }): Orders {
  const direction = c.aim
    ? { x: c.aim.x - player.x, y: c.aim.y - player.y + player.h * 0.61 }
    : c.aimDirection;
  const length = direction ? Math.hypot(direction.x, direction.y) || 1 : 1;
  return {
    x: c.move || 0,
    y: c.climb || 0,
    fire: !!c.fire,
    special: !!c.jump,
    boost: !!c.dash,
    scan: false,
    ax: direction ? direction.x / length : 0,
    ay: direction ? direction.y / length : 0,
  };
}
export function groundCommands(o: Orders) {
  return {
    move: o.x,
    climb: o.y,
    fire: o.fire,
    dash: o.boost,
    jump: o.special,
    aimDirection: { x: o.ax, y: o.ay },
    viewWidth: 1280,
  };
}
export function flightCommands(o: Orders) {
  return { x: o.x, y: o.y, fire: o.fire, boost: o.boost, missile: o.special, scan: o.scan };
}
export function airOrders(c: ReturnType<typeof flightCommands>): Orders {
  return {
    ...neutralOrders(),
    x: c.x ?? 0,
    y: c.y ?? 0,
    fire: !!c.fire,
    boost: !!c.boost,
    special: !!c.missile,
    scan: !!c.scan,
  };
}

export type Engine = {
  id: string;
  title: string;
  mode: string;
  rules: string;
  initial: (seed: number) => any;
  step: (game: any, controls: Orders[], tick: number) => void;
  over: (game: any) => boolean;
  compare: (game: any) => number;
  effort: (game: any) => boolean;
  bot: (game: any, seat: number, difficulty: number, tick: number) => Orders;
  seat: (game: any, seat: number) => any;
  score: (game: any, seat: number) => number;
  pack?: (game: any) => any;
  unpack?: (data: any) => any;
};
export type Match = {
  mode: string;
  seed: number;
  ms: number;
  tick: number;
  held: Orders[];
  last: number[];
  participated: boolean[];
  game: any;
  conceded: number;
};
export const ended = (engine: Engine, state: Match) =>
  state.conceded >= 0 || state.ms >= durationMs || engine.over(state.game);
export function result(engine: Engine, state: Match, seat = 0) {
  const finished = ended(engine, state);
  const lead =
    state.conceded < 0
      ? (seat === 0 ? 1 : -1) * engine.compare(state.game)
      : state.conceded === seat
        ? -1
        : 1;
  return {
    finished,
    eligible: finished && state.participated.every(Boolean) && engine.effort(state.game),
    score: lead > 0 ? 3 : lead < 0 ? 0 : 1,
    secondary: Math.round((state.tick * 1000) / 60),
  };
}
export function initial(engine: Engine, seed: number, mode = engine.mode): Match {
  if (mode !== engine.mode) throw Error('Unknown mode');
  return {
    mode,
    seed,
    ms: 0,
    tick: 0,
    game: engine.initial(seed),
    conceded: -1,
    held: [neutralOrders(), neutralOrders()],
    last: [-99, -99],
    participated: [false, false],
  };
}
// Digital edge commands survive network coalescing, but are only consumed once.
export function setOrder(engine: Engine, state: Match, o: Orders, seat: number) {
  if (!isOrder(o) || (seat !== 0 && seat !== 1)) throw Error('Invalid control');
  const prev = state.held[seat];
  state.held[seat] = {
    ...o,
    special: o.special || prev.special,
    scan: o.scan || prev.scan,
    boost: o.boost || (engine.id === FRONT && prev.boost),
  };
  if (o.x || o.y || o.fire || o.special || o.boost) state.participated[seat] = true;
  state.last[seat] = state.tick;
}
export function stepArena(engine: Engine, state: Match) {
  for (let i = 0; i < 2; i++) if (state.tick - state.last[i] > 24) state.held[i] = neutralOrders();
  engine.step(state.game, state.held, ++state.tick);
  for (const c of state.held) {
    c.special = false;
    c.scan = false;
    if (engine.id === FRONT) c.boost = false;
  }
}
export function advance(engine: Engine, state: Match, elapsed: number) {
  if (!Number.isFinite(elapsed) || elapsed <= state.ms || ended(engine, state)) return state;
  const until = Math.floor(((Math.min(durationMs, elapsed) - INTRO_MS) * 60) / 1000);
  while (state.tick < until && !engine.over(state.game)) stepArena(engine, state);
  state.ms = Math.min(durationMs, elapsed);
  return state;
}
export function multiplayer(engine: Engine) {
  return {
    id: engine.id,
    title: engine.title,
    version: versionOf(engine.id),
    durationMs,
    duel: true,
    pollMs: 180,
    description: engine.rules,
    modes: [{ id: engine.mode, title: engine.title }],
    initial: (seed: number, mode?: string) => initial(engine, seed, mode),
    advance: (state: Match, elapsed: number) => advance(engine, state, elapsed),
    action(state: Match, input: Orders, elapsed: number, seat: number) {
      if (!isOrder(input) || !Number.isFinite(elapsed) || elapsed < 0) throw Error('Invalid order');
      advance(engine, state, elapsed);
      if (!ended(engine, state)) setOrder(engine, state, input, seat);
      return state;
    },
    withdraw(state: Match, elapsed: number, seat: number) {
      if (elapsed < INTRO_MS) return false;
      advance(engine, state, elapsed);
      if (!ended(engine, state)) state.conceded = seat;
      return true;
    },
    view: (state: Match) => ({
      ...state,
      game: engine.pack ? engine.pack(state.game) : state.game,
    }),
    result: (state: Match, seat = 0) => result(engine, state, seat),
  };
}

type Frame = { input: Orders | { upgrade: string }; ticks: number };
export class Log {
  id: string;
  seed: number;
  level: number;
  batches: Frame[][] = [];
  ticks = 0;
  checkpoint?: () => void;
  constructor(id: string, level: number, seed: number) {
    this.id = id;
    this.level = level;
    this.seed = seed;
  }
  input(input: Frame['input']) {
    const ticks = 'upgrade' in input ? 0 : 2;
    let frames = this.batches[this.batches.length - 1];
    if (!frames || this.ticks + ticks > 2200 || frames.length >= 350) {
      frames = [];
      this.batches.push(frames);
      this.ticks = 0;
      if (this.batches.length > 1) this.checkpoint?.();
    }
    const previous = frames[frames.length - 1];
    if (
      ticks &&
      previous &&
      previous.ticks < 240 &&
      JSON.stringify(previous.input) === JSON.stringify(input)
    )
      previous.ticks += ticks;
    else frames.push({ input, ticks });
    this.ticks += ticks;
  }
}
