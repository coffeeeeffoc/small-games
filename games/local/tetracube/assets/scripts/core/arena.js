import { Game, rotateCells } from './engine.js';
import { DEFAULT_CONFIG, SHAPES } from './config.js';

export const ARENA_VERSION = 'tetracube-orbit-2';
export const TARGET = 5;
export const START_MS = 2700;
export const LIMIT_MS = START_MS + 90000;
export const ROOMS = [
  { id: 'race', title: '同题竞速', tag: '1v1' },
  { id: 'pair', title: '双人合拍', tag: '1+1' },
  { id: 'relay', title: '星环接力', tag: '2v2' },
];
export const seats = (mode) => (mode === 'relay' ? 4 : 2);
export const laneOf = (mode, seat) =>
  mode === 'pair' ? 0 : mode === 'relay' ? Math.floor(seat / 2) : seat;
const templates = [
  [['line'], ['square'], ['line', 'XY'], ['elbow'], ['step']],
  [
    ['tee', 'XY'],
    ['elbow', 'XY'],
    ['step', 'XY'],
  ],
  [['tripod', 'XY'], ['twist'], ['helix', 'XY']],
  [
    ['elbow', 'XZ'],
    ['square', 'YZ'],
    ['tripod', 'YZ'],
  ],
  [
    ['tee', 'XY', 'YZ'],
    ['helix', 'YZ', 'XY'],
    ['twist', 'XZ', 'XY'],
  ],
];
const sides = [4, 4, 5, 5, 5];
const interval = 1650;
const paint = ['#26cef4', '#fb749e', '#8084ff', '#ffb63d', '#39d6a5'];
const minimum = (cells, i) => Math.min(...cells.map((c) => c[i]));
const mix = (n) => {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
};

// Only the seed, the active piece and progress travel over the wire. Both peers
// derive the same immutable puzzle floor from (seed, number of clears).
export function gate(seed, index) {
  const n = mix(seed + 7919 * (1 + index)),
    options = templates[index];
  const [id, ...turns] = options[n % options.length];
  const shape = SHAPES.find((s) => s.id === id);
  const side = sides[index];
  const rotated = turns.reduce((cells, p) => rotateCells(cells, p), shape.cells);
  const origin = [0, 1, 2].map((k) => minimum(rotated, k));
  const cells = rotated.map((c) => c.map((x, i) => x - origin[i]));
  const counts = [0, 1].map((k) => side - Math.max(...cells.map((c) => c[k])));
  const spot = counts.map((count, k) => (n >>> (6 + 8 * k)) % count);
  // Keep every edge available but never reward an idle first drop.
  if (index === 0 && !turns.length && spot.every((p, i) => p === Math.floor((counts[i] - 1) / 2))) {
    const axis = counts[0] === 1 ? 1 : 0;
    spot[axis] = (spot[axis] + 1) % counts[axis];
  }
  const holes = new Set(
    cells.filter((c) => !c[2]).map(([x, y]) => (y + spot[1]) * side + x + spot[0]),
  );
  const board = [];
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const i = y * side + x;
      if (!holes.has(i))
        board.push({ id: i + 1, x, y, z: 0, color: paint[(x + 2 * y + index) % paint.length] });
    }
  return { shape, board, turns, spot, side };
}

export function gateGame(state, team = 0) {
  const lane = state.lanes[team];
  const index = Math.min(TARGET - 1, lane.stars);
  const { shape, board, side } = gate(state.seed, index);
  const game = new Game({
    seed: state.seed,
    config: { ...DEFAULT_CONFIG, id: 'orbit', shapes: [shape], dims: [side, side, 8] },
  });
  game.board = board;
  game.serial = side * side;
  if (lane.active) game.active = structuredClone(lane.active);
  game.next = Array.from({ length: 3 }, (_, i) => state.lanes[team].stars + i + 1)
    .filter((k) => k < TARGET)
    .map((k) => gate(state.seed, k).shape);
  if (!game.next.length) game.next.push(shape);
  game.drainEvents();
  return game;
}

export function arenaStart(seed, mode = 'race') {
  if (!ROOMS.some((r) => r.id === mode)) throw Error('Unknown arena');
  const state = {
    seed: seed >>> 0,
    mode,
    ms: 0,
    winner: null,
    inputs: Array(seats(mode)).fill(0),
    lanes: Array.from({ length: mode === 'pair' ? 1 : 2 }, () => ({
      stars: 0,
      turn: 0,
      combo: 0,
      best: 0,
      at: START_MS,
      fallAt: START_MS + interval,
      active: null,
      ready: [-1, -1],
      harmony: 0,
      storm: 0,
      charge: false,
      last: '',
      lastAt: 0,
      shotAt: 0,
      revision: 0,
    })),
  };
  state.lanes.forEach((lane, i) => (lane.active = gateGame(state, i).active));
  return state;
}

export function duty(state, seat) {
  const lane = state.lanes[laneOf(state.mode, seat)];
  if (!lane || !Number.isInteger(seat) || seat < 0 || seat >= seats(state.mode)) return 'wait';
  if (state.mode === 'pair') return lane.stars % 2 === seat ? 'move' : 'rotate';
  if (state.mode === 'relay' && seat % 2 !== lane.turn % 2) return 'wait';
  return 'pilot';
}

function place(state, team, game, at, manual) {
  const lane = state.lanes[team];
  const clean = manual && game.hardDrop() && game.lines > 0;
  lane.last = clean ? 'clear' : manual ? 'miss' : 'timeout';
  lane.lastAt = at;
  lane.combo = clean ? lane.combo + 1 : 0;
  lane.best = Math.max(lane.best, lane.combo);
  if (clean) {
    if (state.mode === 'pair') {
      if (Math.abs(lane.ready[0] - lane.ready[1]) <= 850) lane.harmony++;
    } else lane.charge = true;
    lane.stars++;
    if (lane.stars === TARGET) state.winner = team;
  }
  lane.ready = [-1, -1];
  lane.turn++;
  lane.active = null;
  lane.at = at + (clean ? 440 : 1050);
  lane.fallAt = lane.at + interval;
  if (lane.stars < TARGET) lane.active = gateGame(state, team).active;
}

export function advanceArena(state, ms) {
  if (state.winner !== null || !Number.isFinite(ms)) return state;
  const now = Math.max(state.ms, Math.min(LIMIT_MS, Math.floor(ms)));
  state.ms = now;
  for (let team = 0; team < state.lanes.length; team++) {
    const lane = state.lanes[team];
    for (let i = 0; i < lane.ready.length; i++) if (now - lane.ready[i] > 2500) lane.ready[i] = -1;
    while (lane.fallAt <= now) {
      const game = gateGame(state, team);
      const at = lane.fallAt;
      game.tick();
      if (game.placed) place(state, team, game, at, false);
      else {
        lane.active = game.active;
        lane.fallAt += interval;
      }
    }
  }
  if (now >= LIMIT_MS) {
    const [a, b] = state.lanes;
    state.winner = !b ? -2 : a.stars === b.stars ? -1 : Number(b.stars > a.stars);
  }
  return state;
}

const keys = (object, allowed) =>
  !!object &&
  typeof object === 'object' &&
  !Array.isArray(object) &&
  Object.keys(object).length === allowed.length &&
  allowed.every((k) => Object.hasOwn(object, k));
export function playArena(state, seat, input) {
  const team = laneOf(state.mode, seat),
    lane = state.lanes[team],
    role = duty(state, seat);
  if (!lane || role === 'wait' || state.winner !== null || lane.at > state.ms) return false;
  const action = input?.action;
  if (action === 'storm' && keys(input, ['action'])) {
    if (!lane.charge || state.mode === 'pair') return false;
    lane.charge = false;
    lane.shotAt = state.ms;
    state.lanes[1 - team].storm = state.ms + 3400;
    return true;
  }
  const game = gateGame(state, team);
  if (action === 'drop') {
    if (state.mode === 'pair') {
      // Allow simultaneous confirmations of one pose. A delayed withdrawal
      // must never become a new confirmation after its 2.5s window expires.
      if (
        !keys(input, ['action', 'revision', 'ready']) ||
        input.revision !== lane.revision ||
        typeof input.ready !== 'boolean' ||
        input.ready === lane.ready[seat] >= 0
      )
        return false;
      lane.ready[seat] = input.ready ? state.ms : -1;
      if (lane.ready.some((t) => t < 0)) return true;
    } else if (!keys(input, ['action'])) return false;
    place(state, team, game, state.ms, true);
  } else {
    const move =
      action === 'move' &&
      role !== 'rotate' &&
      keys(input, ['action', 'axis', 'direction']) &&
      [0, 1].includes(input.axis);
    const rotate =
      action === 'rotate' &&
      role !== 'move' &&
      keys(input, ['action', 'plane', 'direction']) &&
      ['XY', 'XZ', 'YZ'].includes(input.plane);
    if (!(move || rotate) || ![-1, 1].includes(input.direction)) return false;
    if (
      !(move ? game.move(input.axis, input.direction) : game.rotate(input.plane, input.direction))
    )
      return false;
    lane.active = game.active;
    // Neither player can drop a different pose using a partner's old confirmation.
    lane.ready = [-1, -1];
    // Gravity and the other player's consent do not change the landing pose.
    lane.revision++;
  }
  state.inputs[seat]++;
  return true;
}

// A batch is bound to ONE piece. Reject it atomically: a delayed double-tap
// cannot consume a teammate's next turn, including when the original response is lost.
export function applyBatch(state, action, ms, seat) {
  const lane = state.lanes[laneOf(state.mode, seat)];
  if (
    !lane ||
    !keys(action, ['turn', 'inputs']) ||
    !Array.isArray(action.inputs) ||
    action.turn !== lane.turn ||
    !action.inputs.length ||
    action.inputs.length > 12
  )
    throw Error('Invalid orbit action');
  const next = advanceArena(structuredClone(state), ms);
  for (const cmd of action.inputs) {
    if (next.lanes[laneOf(state.mode, seat)].turn !== action.turn || !playArena(next, seat, cmd))
      throw Error('Stale or illegal input');
  }
  return next;
}

// A bot sends the same rotate/move/drop inputs as a person. No score or
// coordinate shortcut is used. This plan is also a solvability witness.
export function solution(state, team = 0) {
  const game = gateGame(state, team);
  const { turns, spot } = gate(state.seed, state.lanes[team].stars);
  const inputs = [];
  for (const plane of turns) {
    if (!game.rotate(plane)) throw Error('Blocked puzzle');
    inputs.push({ action: 'rotate', plane, direction: 1 });
  }
  for (const axis of [0, 1]) {
    const d = spot[axis] - minimum(game.cells(), axis);
    for (let i = 0; i < Math.abs(d); i++)
      inputs.push({ action: 'move', axis, direction: Math.sign(d) });
  }
  inputs.push({ action: 'drop' });
  return inputs;
}
