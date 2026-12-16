import { advanceTicks, newRun, patterns } from './flight.mjs';
import { LENGTH } from './content.mjs';
export const VERSION = 'skybound-2';
export const INTRO_MS = 3000;
export const LATE_TICKS = 138;
export const raceTick = (elapsed) => Math.max(0, Math.floor((elapsed - INTRO_MS) * 0.12));
export const CAMPAIGN = ['snowline', 'cloudpass', 'wavecrest', 'dream'];
export function boardFor(id, fair) {
  return {
    mode: id === 'endless' ? 'endless' : 'campaign',
    levelId: fair ? (id === 'endless' ? undefined : id) : 'journey-' + id,
  };
}
const commandKeys = ['steer', 'throttle', 'jump', 'skill'];
const shape = (obj, keys) =>
  obj &&
  typeof obj === 'object' &&
  !Array.isArray(obj) &&
  Object.keys(obj).every((key) => keys.includes(key));
export function validateFrames(frames, maximum = 2400, count = 1200) {
  if (!Array.isArray(frames) || frames.length === 0 || frames.length > count)
    throw Error('Invalid flight frames');
  let sum = 0;
  for (const frame of frames) {
    if (
      !shape(frame, ['input', 'ticks']) ||
      !Number.isSafeInteger(frame.ticks) ||
      frame.ticks < 1 ||
      (sum += frame.ticks) > maximum
    )
      throw Error('Invalid tick count');
    const cmd = frame.input;
    if (!shape(cmd, commandKeys)) throw Error('Invalid input');
    for (const k of ['steer', 'throttle']) {
      if (k in cmd && (!Number.isFinite(cmd[k]) || Math.abs(cmd[k]) > 1))
        throw Error('Invalid direction');
    }
    for (const k of ['jump', 'skill'])
      if (k in cmd && typeof cmd[k] !== 'boolean') throw Error('Invalid move');
  }
  return sum;
}
// A button press belongs to the first tick in its frame, never to a retransmitted tail.
export function replay(r, frames, skipped = 0) {
  for (const { input, ticks } of frames) {
    if (skipped < ticks) {
      advanceTicks(
        r,
        skipped ? { steer: input.steer, throttle: input.throttle } : input,
        ticks - skipped,
      );
      r.events.length = 0;
    }
    skipped = Math.max(0, skipped - ticks);
  }
  return r;
}
export function appendInput(frames, input, ticks) {
  const prev = frames[frames.length - 1];
  if (
    !input.jump &&
    !input.skill &&
    prev &&
    prev.input.steer === input.steer &&
    prev.input.throttle === input.throttle &&
    prev.ticks + ticks <= 600
  ) {
    prev.ticks += ticks;
  } else frames.push({ input: { ...input }, ticks });
}
// Don't transmit the deterministic item stream, geometry or static stats.
// Preserve an already consumed gap when reconnecting during its crossing.
const moving = [
  'tick',
  'd',
  'x',
  'vx',
  'speed',
  'braking',
  'edge',
  'health',
  'energy',
  'air',
  'airDuration',
  'landedAt',
  'jumpPeak',
  'phase',
  'ward',
  'buffer',
  'cooldown',
  'jumps',
  'skills',
  'clearedGaps',
  'hurt',
  'rest',
  'sapped',
  'falling',
  'boost',
  'hit',
  'stars',
  'streak',
  'bestStreak',
  'points',
  'rings',
  'dodges',
  'status',
  'withdrawn',
  'reason',
  'index',
  'key',
];
export function checkpoint(run) {
  const state = {};
  for (const k of moving) state[k] = run[k];
  state.chimed = run.items
    .filter((o) => o.type === 'gap' && o.chimed && o.d >= run.d)
    .map((o) => o.d);
  return state;
}
export function recover(route, seed, state) {
  const r = newRun(route, seed, { practice: true });
  for (const k of moving) r[k] = state[k];
  r.time = r.tick / 120;
  r.items = patterns(r, r.index);
  if ((r.index + 1) * LENGTH < r.length) r.items.push(...patterns(r, r.index + 1));
  for (const item of r.items) {
    if (item.type === 'gap') item.chimed = state.chimed.includes(item.d);
    item.passed = item.d + (item.width || 0) <= r.d;
  }
  return r;
}
