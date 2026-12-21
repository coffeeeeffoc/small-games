import {
  DISTRICTS,
  LOOK_AHEAD,
  KEEP_BEHIND,
  WAVE_SPACING,
  GAP,
  SEGMENT_LENGTH,
  sampleRoute,
  segmentInfo,
  waveAt,
  coinsAt,
} from './route.ts';
import type { District, Obstacle, Coin } from './route.ts';
import { caseAt, RACE_LENGTH } from './cases.ts';
export const RULES = Object.freeze({
  fixedStep: 1 / 60,
  startSpeed: 13,
  maxSpeed: 21,
  acceleration: 0.12,
  jumpDuration: 0.8,
  slideDuration: 0.7,
  jumpHeight: 1.65,
  laneRate: 12,
  collisionProtection: 1.5,
  slowDuration: 1.15,
  health: 3,
  maxEvents: 24,
});
export type Action = 'left' | 'right' | 'jump' | 'slide' | 'dash';
export type Mode = 'endless' | 'campaign' | 'race';
export interface RunEvent {
  type: string;
  elapsed: number;
  [key: string]: unknown;
}
export interface Run {
  seed: number;
  departure: District;
  phase: 'running' | 'paused' | 'lost' | 'won';
  mode: Mode;
  level: number;
  limit: number;
  target: number;
  lead: number;
  energy: number;
  dash: number;
  bursts: number;
  inputs: number;
  lastHit: number;
  stride: number;
  practice: boolean;
  invincible: boolean;
  s: number;
  world: number;
  elapsed: number;
  ticks: number;
  accumulator: number;
  speed: number;
  lane: number;
  laneVisual: number;
  action: 'run' | 'jump' | 'slide';
  actionRemaining: number;
  jumpHeight: number;
  health: number;
  coins: number;
  combo: number;
  bestCombo: number;
  score: number;
  distance: number;
  thiefDistance: number;
  collisions: number;
  successes: number;
  protection: number;
  rewardProtectionUsed: boolean;
  slowRemaining: number;
  nextWave: number;
  obstacles: Obstacle[];
  pickups: Coin[];
  events: RunEvent[];
  reason: string;
  forkChoice: number;
  forkIndex: number;
  forks: number;
  lastWaveResolved: number;
  hint: string;
}
function emit(run: Run, type: string, details: Record<string, unknown> = {}) {
  run.events.push({ type, elapsed: run.elapsed, ...details });
  if (run.events.length > RULES.maxEvents)
    run.events.splice(0, run.events.length - RULES.maxEvents);
}
export function createRun({
  seed = 1,
  departure = 'old-town',
  practice = false,
  mode = 'endless',
  level = 1,
}: {
  seed?: number;
  departure?: District;
  practice?: boolean;
  mode?: Mode;
  level?: number;
} = {}): Run {
  const brief = mode === 'campaign' ? caseAt(level) : null;
  if (brief) {
    departure = brief.district;
    seed = brief.seed;
  }
  const run: Run = {
    mode,
    level,
    limit: brief?.limit ?? (mode === 'race' ? RACE_LENGTH : 0),
    lead: brief?.lead ?? 17,
    target: brief?.target ?? 0,
    energy: 0,
    dash: 0,
    bursts: 0,
    inputs: 0,
    lastHit: -10,
    stride: 0,
    seed: Number.isFinite(seed) ? seed >>> 0 || 1 : 1,
    departure: DISTRICTS.includes(departure) ? departure : 'old-town',
    phase: 'running',
    practice,
    invincible: false,
    s: 0,
    world: 0,
    elapsed: 0,
    ticks: 0,
    accumulator: 0,
    speed: brief?.pace ?? RULES.startSpeed,
    lane: 1,
    laneVisual: 1,
    action: 'run',
    actionRemaining: 0,
    jumpHeight: 0,
    health: RULES.health,
    coins: 0,
    combo: 0,
    bestCombo: 0,
    score: 0,
    distance: 0,
    thiefDistance: Math.min(23, brief?.lead ?? 17),
    collisions: 0,
    successes: 0,
    protection: 0,
    rewardProtectionUsed: false,
    slowRemaining: 0,
    nextWave: 0,
    obstacles: [],
    pickups: [],
    events: [],
    reason: '',
    forkChoice: -1,
    forkIndex: -1,
    forks: 0,
    lastWaveResolved: -1,
    hint: '上滑跳跃 · 下滑滑铲',
  };
  fill(run);
  return run;
}
export function act(run: Run, action: Action): boolean {
  if (run.phase !== 'running') return false;
  if (action === 'left' || action === 'right') {
    const next = Math.max(0, Math.min(2, run.lane + (action === 'left' ? -1 : 1)));
    if (next === run.lane) return false;
    // Once inside the split, the two streets are separated by the island.
    const route = sampleRoute(run.s, run.seed, run.departure);
    if (route.split > 0.05 && run.forkChoice >= 0) return false;
    run.lane = next;
  } else if (action === 'jump' || action === 'slide') {
    if (run.action !== 'run') return false;
    run.action = action;
    run.actionRemaining = action === 'jump' ? RULES.jumpDuration : RULES.slideDuration;
  } else if (action === 'dash' && run.energy >= 100 && run.dash <= 0) {
    run.energy = 0;
    run.bursts++;
    run.dash = 1.55;
    run.slowRemaining = 0;
  } else return false;
  run.inputs++;
  emit(run, 'action', { action, lane: run.lane });
  return true;
}
export function pauseRun(run: Run) {
  if (run.phase === 'running') {
    run.phase = 'paused';
    run.accumulator = 0;
  }
}
export function resumeRun(run: Run) {
  if (run.phase === 'paused') {
    run.phase = 'running';
    run.accumulator = 0;
  }
}
export function rewardProtection(run: Run): boolean {
  if (run.mode !== 'endless' || run.practice || run.phase !== 'paused' || run.rewardProtectionUsed)
    return false;
  run.rewardProtectionUsed = true;
  run.protection = Math.max(run.protection, 5);
  return true;
}
export function markPractice(run: Run) {
  run.practice = true;
}
export function visibleObstacles(run: Run) {
  return run.obstacles.filter((o) => o.at >= run.s - 8 && o.at <= run.s + LOOK_AHEAD);
}
export function visibleCoins(run: Run) {
  return run.pickups.filter((c) => !c.collected && c.at >= run.s - 3 && c.at <= run.s + LOOK_AHEAD);
}
export function drainEvents(run: Run) {
  const events = run.events.slice();
  run.events.length = 0;
  return events;
}
function fill(run: Run) {
  while (38 + run.nextWave * WAVE_SPACING < run.s + LOOK_AHEAD) {
    run.obstacles.push(
      ...waveAt(run.nextWave, run.seed, run.departure, run.mode === 'campaign' ? run.level : 0),
    );
    run.pickups.push(...coinsAt(run.nextWave, run.seed, run.departure));
    run.nextWave++;
  }
  run.obstacles = run.obstacles.filter((o) => o.at > run.s - KEEP_BEHIND);
  run.pickups = run.pickups.filter((c) => c.at > run.s - KEEP_BEHIND);
}
function lose(run: Run, reason: string) {
  if (run.phase !== 'running') return;
  run.phase = 'lost';
  run.reason = reason;
  run.accumulator = 0;
  emit(run, 'lose', { reason });
}
function gain(run: Run, points: number, close: number) {
  const previous = run.energy;
  if (run.dash <= 0) run.energy = Math.min(100, previous + points);
  if (previous < 100 && run.energy === 100) emit(run, 'charged');
  if (run.mode === 'campaign') run.lead = Math.max(0, run.lead - close);
}
function hit(run: Run, type: string, obstacleId?: string) {
  if (run.invincible) {
    run.practice = true;
    return;
  }
  if (type === 'gap') {
    run.health = 0;
    lose(run, '没有跳过沟壑');
    return;
  }
  if (run.dash > 0) {
    emit(run, 'smash', { obstacle: type, obstacleId });
    return;
  }
  if (run.protection > 0) {
    if (obstacleId) emit(run, 'deflect', { obstacle: type, obstacleId });
    return;
  }
  run.lastHit = run.elapsed;
  run.energy = Math.max(0, run.energy - 25);
  if (run.mode === 'campaign') run.lead += 2.5;
  run.health--;
  run.collisions++;
  run.combo = 0;
  run.protection = RULES.collisionProtection;
  run.slowRemaining = RULES.slowDuration;
  emit(run, 'collision', { obstacle: type, obstacleId, health: run.health });
  if (run.health <= 0) lose(run, type === 'island' ? '撞到了岔路中央的花坛' : '连续碰撞，体力耗尽');
}
function tick(run: Run) {
  const dt = RULES.fixedStep;
  run.ticks++;
  run.elapsed = run.ticks * dt;
  run.dash = Math.max(0, run.dash - dt);
  run.protection = Math.max(0, run.protection - dt);
  run.slowRemaining = Math.max(0, run.slowRemaining - dt);
  run.actionRemaining = Math.max(0, run.actionRemaining - dt);
  if (run.actionRemaining <= 0) run.action = 'run';
  const age = run.action === 'jump' ? 1 - run.actionRemaining / RULES.jumpDuration : 0;
  run.jumpHeight = run.action === 'jump' ? Math.sin(age * Math.PI) * RULES.jumpHeight : 0;
  run.laneVisual += (run.lane - run.laneVisual) * (1 - Math.exp(-RULES.laneRate * dt));
  const pace =
    run.mode === 'campaign' ? caseAt(run.level).pace : run.mode === 'race' ? 16 : RULES.startSpeed;
  run.speed =
    Math.min(RULES.maxSpeed, pace + run.elapsed * RULES.acceleration) *
      (run.slowRemaining > 0 ? 0.58 : 1) +
    (run.dash > 0 ? 6 : 0);
  // Integrate footfall phase. A speed change must never teleport a swinging leg.
  run.stride += dt * (9.6 + run.speed * 0.4);
  const before = run.s;
  run.s += run.speed * dt;
  run.world = run.s;
  run.distance = run.s;
  const route = sampleRoute(run.s, run.seed, run.departure);
  const info = segmentInfo(route.index, run.seed, run.departure);
  if (route.fork) {
    if (run.forkIndex !== route.index) {
      run.forkIndex = route.index;
      run.forkChoice = -1;
      emit(run, 'fork-warning', { riskSide: info.riskSide });
    }
    if (route.split >= 0.5 && run.forkChoice < 0) {
      run.forkChoice = run.laneVisual < 1 ? 0 : 2;
      run.lane = run.forkChoice;
      if (Math.abs(run.laneVisual - 1) < 0.72) {
        hit(run, 'island');
        // Recover into the safe passage; never leave the character inside geometry.
        run.forkChoice = info.riskSide === 0 ? 2 : 0;
        run.lane = run.forkChoice;
      }
      emit(run, 'fork-choice', { lane: run.forkChoice, risk: run.forkChoice === info.riskSide });
    }
    if (run.forkChoice >= 0 && route.split < 0.05 && run.s - info.start > SEGMENT_LENGTH * 0.8) {
      run.forks++;
      run.coins += run.forkChoice === info.riskSide ? 5 : 1;
      gain(
        run,
        run.forkChoice === info.riskSide ? 32 : 9,
        run.forkChoice === info.riskSide ? 3.4 : 0.5,
      );
      emit(run, 'fork-clear', { lane: run.forkChoice });
      run.forkChoice = -2;
    }
  } else run.forkChoice = -1;
  for (const o of run.obstacles) {
    // Moving props remain within their advertised lane, preserving the safe route.
    o.offset =
      o.type === 'cart'
        ? Math.sin(run.elapsed * 1.8 + o.wave) * 0.38
        : o.type === 'barrel'
          ? Math.sin(run.elapsed * 3 + o.wave) * 0.18
          : 0;
    const halfLength = o.type === 'gap' ? GAP.length / 2 : 0;
    if (o.resolved || o.at - halfLength > run.s) continue;
    const touched = o.fullWidth
      ? Math.round(run.laneVisual) === o.lane
      : Math.abs(run.laneVisual - (o.lane + o.offset / route.laneWidth)) <
        (o.type === 'gap' ? GAP.width / 2 : 0.38);
    const avoids =
      ((o.type === 'barrier' || o.type === 'gap' || o.type === 'barrel') &&
        run.jumpHeight > 0.55) ||
      (o.type === 'beam' &&
        run.action === 'slide' &&
        run.actionRemaining < RULES.slideDuration - 0.025 &&
        run.actionRemaining > 0.025);
    // Check the entire open trench, including switching into it or landing before its far lip.
    if (touched && !avoids && before < o.at + halfLength) hit(run, o.type, o.id);
    if (run.phase !== 'running') break;
    if (run.s < o.at + halfLength) continue;
    o.resolved = true;
    if (touched && avoids && before < o.at + Math.max(halfLength, run.speed * dt)) {
      run.combo++;
      run.successes++;
      run.bestCombo = Math.max(run.bestCombo, run.combo);
      run.lastWaveResolved = o.wave;
      gain(run, 26, 1.6 + Math.min(run.combo, 6) * 0.12);
      emit(run, 'clear', { obstacle: o.type, combo: run.combo });
    }
    // A clean sidestep is worth less than a timed vault. Resolve a row only once.
    if (
      run.lastWaveResolved !== o.wave &&
      !o.fullWidth &&
      !run.obstacles.some((other) => other.wave === o.wave && !other.resolved) &&
      run.elapsed - run.lastHit > 0.5
    ) {
      gain(run, 6, 0.4);
      run.lastWaveResolved = o.wave;
    }
    if (run.phase !== 'running') break;
  }
  if (run.phase === 'running')
    for (const coin of run.pickups) {
      if (
        !coin.collected &&
        coin.at >= before &&
        coin.at <= run.s &&
        (run.dash > 0 || Math.abs(run.laneVisual - coin.lane) < 0.4)
      ) {
        coin.collected = true;
        run.coins += coin.value;
        gain(run, 9, 0.22 * coin.value);
        emit(run, 'pickup', { value: coin.value });
      }
    }
  const targetDistance = Math.max(
    10,
    Math.min(
      24,
      17 +
        Math.sin(run.s / 58) * 3 -
        Math.min(run.combo, 8) * 0.5 +
        (run.slowRemaining > 0 ? 4 : 0),
    ),
  );
  if (run.mode === 'campaign') {
    if (run.dash > 0) run.lead = Math.max(0, run.lead - dt * 4.8);
    if (run.coins < run.target) run.lead = Math.max(2, run.lead);
    run.thiefDistance += (Math.min(run.lead, 23) - run.thiefDistance) * (1 - Math.exp(-dt * 5));
  } else run.thiefDistance += (targetDistance - run.thiefDistance) * (1 - Math.exp(-dt * 1.5));
  run.score =
    Math.floor(run.s) + run.coins * 25 + run.successes * 40 + run.bestCombo * 10 + run.bursts * 80;
  if (run.limit && run.phase === 'running') {
    if (run.mode === 'race' ? run.s >= run.limit : run.lead <= 0 && run.thiefDistance <= 1.1) {
      run.phase = 'won';
      run.reason = run.mode === 'race' ? '冲过终点' : '失物已追回';
      run.score += Math.max(0, Math.floor(run.limit - run.s)) * 5 + run.health * 100;
      run.accumulator = 0;
      emit(run, 'win');
    } else if (run.s >= run.limit) {
      lose(
        run,
        run.coins < run.target ? '失物不足，再多收集一路金币' : '小贼逃走了，蓄满闪电后点按冲刺',
      );
    }
  }
  const next = run.obstacles.find((o) => !o.resolved && o.at > run.s);
  run.hint =
    route.fork && run.forkChoice === -1 && route.split < 0.4
      ? '前方分路 · 向左或向右滑动'
      : next &&
          (run.mode !== 'campaign' || run.level === 1) &&
          next.wave < 3 &&
          next.at - run.s < 26
        ? ['上滑 · 跳过矮栏', '下滑 · 穿过横杆', '左右滑动 · 绕开箱堆'][next.wave]
        : next?.fullWidth && next.at - run.s < run.speed * 1.5
          ? next.type === 'beam'
            ? '整排横杆 · 下滑穿过'
            : '整排矮栏 · 上滑跳过'
          : next?.type === 'gap' && next.at - run.s < run.speed * 1.5
            ? '路面断口 · 提前跳跃或换道'
            : '';
  fill(run);
}
/** Consumes fixed simulation steps; rendering stalls cannot skip collision planes. Pause owns its clock. */
export function updateRun(run: Run, dt: number): Run {
  if (run.phase !== 'running' || !Number.isFinite(dt) || dt <= 0) return run;
  run.accumulator += dt;
  while (run.accumulator + 1e-10 >= RULES.fixedStep && run.phase === 'running') {
    run.accumulator = Math.max(0, run.accumulator - RULES.fixedStep);
    tick(run);
  }
  return run;
}

export function advanceSteps(run: Run, steps: number) {
  for (let i = 0; i < steps && run.phase === 'running'; i++) tick(run);
}
