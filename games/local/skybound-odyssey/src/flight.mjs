import {
  SCENES,
  VEHICLES,
  GATE_LIMIT,
  WIDTH,
  LENGTH,
  clamp,
  mix,
  randomFor,
  sceneAt,
  routeById,
  jumpHeight,
  STEP,
} from './content.mjs';

export function patterns(run, index) {
  const base = index * LENGTH;
  const rand = randomFor(run.seed ^ Math.imul(index + 1, 0x9e3779b1));
  const side = rand() < 0.5 ? -1 : 1;
  const line = [
    0,
    side * 2.4,
    side * (-2.4 - rand() * 0.9),
    side * (2.2 + rand() * 0.9),
    side * (-1.7 - rand()),
    side * 1.2,
    0,
  ];
  const xs = [0, 66, 127, 183, 234, 274, LENGTH];
  const at = (d) => {
    const k = xs.findIndex((v) => v >= d);
    if (k <= 0) return 0;
    const u = (d - xs[k - 1]) / (xs[k] - xs[k - 1]);
    return mix(line[k - 1], line[k], u * u * (3 - 2 * u));
  };
  const items = [];
  const hard = run.route.hearts > 0;
  const density = hard ? Math.min(3, index + (run.route.id === 'snowline' ? 0 : 1)) : 0;
  for (let s = 32; s < 307; s += 12) {
    if (hard && Math.abs(s - 274) < 18) continue;
    items.push({ type: 'star', x: at(s), d: base + s, r: 1.35 });
  }
  for (const s of [127, ...(density >= 2 ? [183] : []), 234]) {
    // A deliberate pocket between the optimal line and the far edge.
    const x = at(s) - Math.sign(at(s)) * (2.52 + rand() * 0.4);
    items.push({ type: 'shard', x, d: base + s, r: 1.18 + density * 0.055 });
  }
  if (hard) items.push({ type: 'gate', x: at(274), d: base + 274, r: 2.1 });
  else items.push({ type: 'ring', x: at(274), d: base + 274, r: 2.05 });
  return items.sort((a, b) => a.d - b.d);
}

export function newRun(id, seed, { watch = false, practice = false, scene = 0 } = {}) {
  const template = routeById(id);
  if (!template) throw Error('Unknown flight');
  if (
    !Number.isInteger(scene) ||
    scene < 0 ||
    scene >= template.scenes.length ||
    (scene > 0 && (!practice || id !== 'dream'))
  )
    throw Error('Invalid practice start');
  const route = scene ? { ...template, scenes: template.scenes.slice(scene) } : template;
  const run = {
    route,
    scene,
    seed: seed >>> 0,
    watch,
    practice: watch || practice,
    length: id === 'endless' ? Infinity : route.scenes.length * LENGTH,
    status: 'playing',
    reason: '',
    time: 0,
    remainder: 0,
    index: 0,
    key: route.scenes[0],
    x: 0,
    vx: 0,
    d: 0,
    speed: 24,
    braking: false,
    edge: 0,
    hearts: route.hearts,
    boost: 0,
    hit: 0,
    stars: 0,
    streak: 0,
    bestStreak: 0,
    points: 0,
    rings: 0,
    dodges: 0,
    items: [],
    events: [],
    settled: false,
  };
  run.items = patterns(run, 0);
  if (run.length > LENGTH) run.items.push(...patterns(run, 1));
  return run;
}
export const score = (run) => Math.floor(run.d) + run.points;

function emit(run, type, value) {
  run.events.push({ type, value, x: run.x, d: run.d, time: run.time });
}
export function takeControl(run) {
  if (run.watch) {
    run.watch = false;
    emit(run, 'takeover');
  }
}
export function upcomingGate(run) {
  return run.items.find((o) => o.type === 'gate' && !o.passed && o.d - run.d < 76 && o.d >= run.d);
}
// An optional hands-off tour. It drives the same steering and throttle as the player.
export function pilot(run) {
  const target = run.items.find((o) => o.d > run.d + 6 && o.type !== 'shard');
  const gate = upcomingGate(run);
  const desired = target?.x ?? 0;
  const steer = clamp((desired - run.x - run.vx * 0.072) * 0.9, -1, 1);
  return { steer, throttle: gate ? -1 : 0.2 + 0.32 * Math.sin(run.d * 0.022) };
}
function damage(run, reason) {
  if (run.hit > 0) return;
  run.hit = 1;
  run.streak = run.boost = 0;
  run.speed = Math.max(13, run.speed * 0.56);
  if (run.route.hearts && --run.hearts === 0) {
    run.status = 'failed';
    run.reason = reason;
  }
  emit(run, 'hit', reason);
}
function collect(run, o) {
  const gap = Math.abs(o.x - run.x);
  if (o.type === 'star') {
    if (gap <= o.r) {
      run.stars++;
      run.bestStreak = Math.max(run.bestStreak, ++run.streak);
      run.points += 10 + Math.min(run.streak, 15) * 2;
      emit(run, 'star', run.streak);
      if (run.streak % 6 === 0) {
        run.boost = 2.05;
        emit(run, 'rush', run.streak);
      }
    } else run.streak = 0;
  } else if (o.type === 'shard') {
    if (gap < o.r) damage(run, '撞上了赤晶');
    else if (gap < o.r + 1.12) {
      run.dodges++;
      run.points += 75;
      emit(run, 'skim');
    }
  } else if (o.type === 'gate' && gap > o.r) damage(run, '错过了金门');
  else if (o.type === 'gate' && run.speed > GATE_LIMIT) damage(run, '通过金门时超过 90 km/h');
  else if (gap <= o.r) {
    run.points += 120;
    run.rings++;
    run.boost = 2;
    emit(run, 'ring');
  }
}
function simulate(run, input, dt) {
  const { steer = 0, throttle = 0 } = run.watch ? pilot(run) : input;
  const vehicle = VEHICLES[SCENES[run.key].vehicle];
  run.time += dt;
  run.hit = Math.max(0, run.hit - dt);
  run.boost = Math.max(0, run.boost - dt);
  const wind = vehicle.wind * Math.sin(run.d * 0.049 + (run.seed % 11));
  const drift = wind + clamp(steer, -1, 1) * vehicle.lateral;
  const recovering = run.hit > 0.45 && Math.abs(run.x) > WIDTH * 0.75;
  run.vx +=
    ((recovering ? -Math.sign(run.x) * 8 : drift) - run.vx) *
    (1 - Math.exp(-dt * vehicle.response));
  run.x = clamp(run.x + run.vx * dt, -WIDTH - 0.4, WIDTH + 0.4);
  if (Math.abs(run.x) > WIDTH) {
    run.edge += dt;
    if (run.edge > 0.47) {
      damage(run, '滑出了航线');
      run.vx = -Math.sign(run.x) * 7;
      run.edge = 0;
    }
  } else run.edge = 0;
  if (run.status !== 'playing') return;
  const power = clamp(throttle, -1, 1);
  const cruising = 30 + (run.route.id === 'endless' ? Math.min(6, run.index * 0.35) : 0);
  run.braking = power < -0.2;
  const target =
    power < 0 ? mix(cruising, 14, -power) : cruising + power * 13 + Math.min(1, run.boost * 2) * 9;
  run.speed +=
    (target - run.speed) * (1 - Math.exp(-dt * (run.braking ? 5.2 : run.hit ? 1.4 : 2.35)));
  const previous = run.d;
  run.d = Math.min(run.length, run.d + run.speed * dt);
  for (const o of run.items) {
    if (o.passed || o.d > run.d) continue;
    o.passed = true;
    collect(run, o);
    if (run.status !== 'playing') return;
  }
  if (run.d >= run.length) {
    run.status = 'complete';
    emit(run, 'complete');
    return;
  }
  if (previous < LENGTH * (run.index + 1) && run.d >= LENGTH * (run.index + 1)) {
    run.index++;
    run.key = sceneAt(run, run.index);
    run.items = run.items.filter((o) => !o.passed);
    if ((run.index + 1) * LENGTH < run.length) run.items.push(...patterns(run, run.index + 1));
    emit(run, 'landscape', run.key);
  }
  if (jumpHeight(run, previous) > 0 && jumpHeight(run, run.d) === 0) emit(run, 'land');
}
export function advance(run, input, seconds) {
  run.events.length = 0;
  if (run.status !== 'playing' || !Number.isFinite(seconds)) return;
  run.remainder += clamp(seconds, 0, 0.12);
  while (run.remainder >= STEP && run.status === 'playing') {
    simulate(run, input, STEP);
    run.remainder -= STEP;
  }
}
