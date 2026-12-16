import {
  SCENES,
  BREAKS,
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

import { attributes, HEROES } from './progression.mjs';
export function breaksFor(run, index) {
  const key = sceneAt(run, index);
  const thermal = SCENES[key].vehicle === 'glider';
  const rand = randomFor(run.seed ^ Math.imul(index + 5, 0x8f42d1));
  return BREAKS[key].map((s, i) => ({
    type: 'gap',
    thermal,
    d: index * LENGTH + s + (index && key !== 'tide' ? 2 * Math.floor(rand() * 3) - 2 : 0),
    x: 0,
    width: (index > 2 || run.route.difficulty >= 2 ? 10 : 8) + (i && index > 5 ? 2 : 0),
  }));
}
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
  const items = breaksFor(run, index);
  const hard = run.route.difficulty > 0;
  const density = hard ? Math.min(3, index + (run.route.id === 'snowline' ? 0 : 1)) : 0;
  for (let s = 32; s < 307; s += 12) {
    if (hard && Math.abs(s - 274) < 18) continue;
    items.push({ type: 'star', x: at(s), d: base + s, r: 1.35 });
  }
  for (const s of [127, 234]) {
    // A deliberate pocket between the optimal line and the far edge.
    const x = at(s) - Math.sign(at(s)) * (2.52 + rand() * 0.4);
    const type =
      index + run.route.difficulty >= 2 && s === 127
        ? 'spire'
        : s === 234 && index >= 3
          ? 'meteor'
          : 'shard';
    items.push({ type, x, d: base + s, r: 1.18 + density * 0.055 });
  }
  if (hard) items.push({ type: 'gate', x: at(274), d: base + 274, r: 2.1 });
  else items.push({ type: 'ring', x: at(274), d: base + 274, r: 2.05 });
  return items.sort((a, b) => a.d - b.d);
}

export function newRun(
  id,
  seed,
  { watch = false, practice = false, scene = 0, stats = attributes() } = {},
) {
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
    stats: { ...stats },
    health: stats.health,
    energy: stats.energy,
    angel: stats.angel,
    revived: false,
    tick: 0,
    air: 0,
    airDuration: 1,
    jumpPeak: 0,
    phase: 0,
    ward: 0,
    buffer: 0,
    cooldown: 0,
    landedAt: -120,
    jumps: 0,
    skills: 0,
    clearedGaps: 0,
    hurt: 0,
    rest: 0,
    sapped: false,
    falling: false,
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
export function upcomingGate(run, from = run.d) {
  return run.items.find((o) => o.type === 'gate' && !o.passed && o.d - from < 68 && o.d >= from);
}
export function nextBreak(run) {
  return run.items.find((o) => o.type === 'gap' && !o.passed);
}
const jumpBuffer = 0.11;
const minAirSpeed = 26;
const cruiseSpeed = 30;
const speedResponse = 2.35;

function canCueJump(run) {
  // Late in a jump the next press can already be buffered. In slow motion
  // under braking the remaining air timer counts down more gradually.
  return !run.phase && run.air <= jumpBuffer * Math.min(1, run.speed / minAirSpeed);
}

function jumpCueDistance(run, gap) {
  // Estimate the distance a normal jump carries after releasing the throttle.
  // Integrate the same exponential easing as the board, instead of promising
  // the player that a short star boost lasts through the entire jump.
  const t = run.stats.airTime;
  const minimum = minAirSpeed * t;
  const speed = Math.max(minAirSpeed, run.speed);
  const cruise = upcomingGate(run, gap.d) ? minAirSpeed : cruiseSpeed;
  const coast =
    cruise * t + ((speed - cruise) * (1 - Math.exp(-speedResponse * t))) / speedResponse;
  return (run.braking ? minimum : Math.max(minimum, coast)) - gap.width - 1.5;
}

export function cue(run) {
  const gap = nextBreak(run);
  const speed = Math.max(minAirSpeed, run.speed);
  if (run.edge > 0) return { label: '向中间转', urgent: true };
  const target = run.items.find(
    (o) => !o.passed && o.type !== 'star' && o.type !== 'ring' && o.d - run.d < run.speed * 1.7 + 6,
  );
  if (!target) return null;
  const distance = target.d - run.d;
  if (target.type === 'gap') {
    if (!canCueJump(run) || distance < 0) return null;
    const budget = jumpCueDistance(run, target);
    const urgent = distance <= budget;
    const label = target.thermal ? '逆风' : '断崖';
    const low = run.energy < run.stats.jumpCost;
    const progress =
      1 - clamp((distance - budget) / Math.max(1, run.speed * 1.7 + 6 - budget), 0, 1);
    return {
      label: low
        ? '松手回能 · 准备起跳'
        : urgent
          ? '现在起跳'
          : label + '  ' + Math.ceil(distance) + ' m',
      urgent,
      jump: true,
      progress,
    };
  }
  if (target.type === 'gate')
    return { label: run.speed > GATE_LIMIT ? '减速至 90 km/h' : '对准金门' };
  if (run.ward || run.phase || Math.abs(run.x - target.x) > target.r + 0.45) return null;
  if (target.type === 'shard' && airHeight(run) > 2.15 && distance < 3.8) return null;
  if (gap && gap.d - run.d < speed * 0.85 && target.type !== 'spire') return null;
  return {
    label:
      target.type === 'meteor'
        ? '落星 · 远离红圈'
        : target.type === 'spire'
          ? '晶壁 · 侧身绕开'
          : '赤晶 · 转向或跳跃',
  };
}
// The spectator follows visible stars and spends the same energy as a player.
export function pilot(run) {
  const target = run.items.find(
    (o) => o.d > run.d + 6 && ['star', 'gate', 'ring'].includes(o.type),
  );
  const gate = upcomingGate(run);
  const desired = target?.x ?? 0;
  const steer = clamp((desired - run.x - run.vx * 0.072) * 0.9, -1, 1);
  const gap = nextBreak(run);
  const jump =
    !!gap &&
    gap.d - run.d < Math.min(12, Math.max(26, run.speed) * 0.38) &&
    gap.d > run.d &&
    !run.air;
  return { steer, jump, throttle: gate ? -1 : 0.2 + 0.32 * Math.sin(run.d * 0.022) };
}
function fatal(run, reason) {
  run.streak = run.boost = 0;
  run.health = 0;
  if (run.angel) {
    run.angel = false;
    run.revived = true;
    run.hurt = 4;
    run.health = Math.ceil(run.stats.health * 0.5);
    run.energy = Math.max(36, run.energy);
    run.ward = 2;
    run.phase = 1;
    run.edge = run.vx = 0;
    run.x = clamp(run.x, -3, 3);
    emit(run, 'revive', '守护天使 · 再次启程');
    return;
  }
  run.status = 'failed';
  run.reason = reason;
  emit(run, 'fail', reason);
}
function damage(run, reason, kind) {
  if (run.hit > 0 || run.phase > 0 || run.ward > 0) return;
  const s = run.stats;
  const block = s.armor + (kind === 'crystal' ? (s.bracer ? 0.08 : 0) : s.helmet ? 0.1 : 0);
  const amount = Math.round((36 + run.route.difficulty * 4) * (1 - Math.min(0.65, block)));
  run.health = Math.max(0, run.health - amount);
  run.hit = 0.95;
  run.hurt = 4;
  run.streak = run.boost = 0;
  run.speed = Math.max(13, run.speed * 0.56);
  emit(run, 'hit', reason);
  run.events[run.events.length - 1].amount = amount;
  if (!run.health) fatal(run, reason + ' · 生命耗尽');
}
export function airHeight(run) {
  const t = run.air / run.airDuration;
  return 4 * t * (1 - t) * run.jumpPeak;
}
function spring(run, high = false) {
  run.air = run.airDuration = run.stats.airTime + (high ? 0.36 : 0);
  run.jumpPeak = high ? 5.4 : 3.3;
  run.jumps++;
  emit(run, 'jump', high);
}
function perform(run, input) {
  if (input.skill && !run.cooldown) {
    const hero = HEROES.find((h) => h.id === run.stats.hero);
    if (run.energy >= hero.cost) {
      run.cooldown = hero.cd * (1 - run.stats.cooldown);
      run.skills++;
      run.energy -= hero.cost;
      run.rest = 0.58;
      switch (hero.id) {
        case 'fox':
          run.phase = 1.4;
          run.boost = 1.4;
          break;
        case 'hare':
          spring(run, true);
          break;
        case 'deer':
          run.health = Math.min(run.stats.health, run.health + 32);
          run.ward = 3;
          break;
        case 'cat':
          run.phase = 2.2;
          break;
      }
      emit(run, 'skill', hero.skill);
    } else emit(run, 'tired', '能量不足 · 松手恢复');
  }
  if (input.jump && run.air <= jumpBuffer) run.buffer = 0.13;
  if (run.buffer && !run.air) {
    run.buffer = 0;
    if (run.energy >= run.stats.jumpCost) {
      run.energy -= run.stats.jumpCost;
      run.rest = 0.5;
      spring(run);
    } else emit(run, 'tired', '能量不足 · 松手恢复');
  }
}
function collect(run, o) {
  const gap = Math.abs(o.x - run.x),
    s = run.stats;
  if (o.type === 'star') {
    if (gap <= o.r + s.magnet || (run.phase > 0 && s.hero === 'cat')) {
      run.stars++;
      run.energy = Math.min(s.energy, run.energy + 0.8 + s.starEnergy);
      run.bestStreak = Math.max(run.bestStreak, ++run.streak);
      run.points += 10 + Math.min(run.streak, 15) * 2;
      emit(run, 'star', run.streak);
      if (run.streak % 6 === 0) {
        run.boost = 2.05;
        emit(run, 'rush', run.streak);
      }
    } else run.streak = 0;
  } else if (['shard', 'spire', 'meteor'].includes(o.type)) {
    const over = o.type === 'shard' && airHeight(run) >= 2.15;
    if (gap < o.r && !over)
      damage(
        run,
        o.type === 'meteor' ? '被落星击中' : o.type === 'spire' ? '撞上了晶壁' : '撞上了赤晶',
        o.type === 'meteor' ? 'meteor' : 'crystal',
      );
    else if (gap < o.r + 1.12) {
      run.dodges++;
      run.points += 75;
      emit(run, 'skim');
    }
  } else if (o.type === 'gate' && gap > o.r) damage(run, '错过了金门', 'gate');
  else if (o.type === 'gate' && run.speed > GATE_LIMIT)
    damage(run, '通过金门时超过 90 km/h', 'gate');
  else if (gap <= o.r) {
    run.points += 120;
    run.rings++;
    run.boost = 2;
    run.health = Math.min(s.health, run.health + s.healOnRing);
    emit(run, 'ring');
  }
}
function simulate(run, input) {
  const dt = STEP;
  if (run.watch) input = pilot(run);
  const { steer = 0, throttle = 0 } = input;
  const vehicle = VEHICLES[SCENES[run.key].vehicle],
    stats = run.stats;
  run.time = ++run.tick * dt;
  for (const key of timers) if (run[key] > 0) run[key] = Math.max(0, run[key] - dt);
  if (run.air) {
    // In a tight turn or under braking, wings still carry us over at least 26 m.
    run.air = Math.max(0, run.air - dt * Math.min(1, run.speed / minAirSpeed));
    if (!run.air) {
      run.landedAt = run.tick;
      emit(run, 'land');
    }
  }
  perform(run, input);
  if (!run.hurt && run.health < stats.health)
    run.health = Math.min(stats.health, run.health + dt * stats.regen);
  if (!run.sapped && run.energy < 1) run.sapped = true;
  if (run.energy >= 25) run.sapped = false;
  const power = clamp(throttle, -1, run.sapped ? 0 : 1);
  const sprint = power > 0.55;
  if (sprint) {
    run.energy = Math.max(0, run.energy - dt * power * 24);
    run.rest = 0.35;
  } else if (!run.rest && !run.air) {
    const quiet = Math.abs(steer) < 0.12 && Math.abs(throttle) < 0.16;
    run.energy = Math.min(stats.energy, run.energy + dt * stats.recharge * (quiet ? 1 : 0.58));
  }
  const wind = vehicle.wind * Math.sin(run.d * 0.049 + (run.seed % 11));
  // The last 80 cm of the bank catch a released board. Holding outwards still
  // goes over the edge. The spring only affects lateral motion, never gaps.
  const bank = clamp((Math.abs(run.x) - WIDTH + 0.8) / 0.8, 0, 1);
  const grip = bank * (1 - Math.abs(clamp(steer, -1, 1)));
  const drift = wind + clamp(steer, -1, 1) * vehicle.lateral - Math.sign(run.x) * grip * 3.8;
  run.vx += (drift - run.vx) * (1 - Math.exp(-dt * mix(vehicle.response, 15, grip)));
  run.x = clamp(run.x + run.vx * dt, -WIDTH - 0.4, WIDTH + 0.4);
  if (Math.abs(run.x) > WIDTH) {
    run.edge += dt;
    if (run.edge > 0.38) fatal(run, '滑出了航线 · 提前回转');
  } else run.edge = 0;
  if (run.status !== 'playing') return;
  const cruising = cruiseSpeed + (run.route.id === 'endless' ? Math.min(6, run.index * 0.35) : 0);
  run.braking = power < -0.2;
  const target =
    power < 0
      ? mix(cruising, 14, -power)
      : cruising + power * stats.sprint + Math.min(1, run.boost * 2) * 9;
  run.speed +=
    (target - run.speed) *
    (1 - Math.exp(-dt * (run.braking ? 5.2 : run.hit ? 1.4 : speedResponse)));
  const previous = run.d;
  run.d = Math.min(run.length, run.d + run.speed * dt);
  for (const o of run.items) {
    if (o.passed) continue;
    if (o.d > run.d) {
      if (
        o.type === 'gap' &&
        !o.chimed &&
        canCueJump(run) &&
        o.d - run.d <= Math.max(run.speed, cruiseSpeed) * stats.airTime &&
        o.d - run.d <= jumpCueDistance(run, o)
      ) {
        // A second gap may come into range while still flying over the first.
        // Consume its bell only when the player can actually use it.
        o.chimed = true;
        emit(run, 'lift');
      }
      continue;
    }
    if (o.type === 'gap') {
      // Permit ~90 ms of late takeoff at the lip. On the far side, landing
      // within 0.8 m counts as catching the edge with the nose of the board.
      if (!run.air && !run.phase && run.d < o.d + o.width - 0.8 && run.d - o.d > run.speed * 0.09) {
        o.passed = true;
        run.falling = true;
        const advice =
          run.tick - run.landedAt < 44
            ? '起跳太早 · 等双铃再跳'
            : run.energy < stats.jumpCost
              ? '能量不足 · 崖前松开加速'
              : o.thermal
                ? '被逆风卷落 · 起跳借力'
                : '坠入云隙 · 在崖前起跳';
        fatal(run, advice);
        if (run.status === 'playing') run.falling = false;
      } else if (run.d >= o.d + o.width) {
        o.passed = true;
        run.clearedGaps++;
        run.points += 55;
        emit(run, 'cross');
      }
    } else {
      o.passed = true;
      collect(run, o);
    }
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
  if (!run.air && jumpHeight(run, previous) > 0 && jumpHeight(run, run.d) === 0) emit(run, 'land');
}
const timers = ['hit', 'boost', 'rest', 'hurt', 'ward', 'phase', 'cooldown', 'buffer'];
export function advanceTicks(run, input, ticks) {
  const held = { steer: input.steer, throttle: input.throttle };
  for (let i = 0; i < ticks && run.status === 'playing'; i++) simulate(run, i ? held : input);
}
export function advance(run, input, seconds, record) {
  run.events.length = 0;
  if (run.status !== 'playing' || !Number.isFinite(seconds)) return;
  run.remainder += clamp(seconds, 0, 0.12);
  const steps = Math.floor((run.remainder + 1e-10) / STEP);
  if (!steps) {
    run.pendingJump ||= !!input.jump;
    run.pendingSkill ||= !!input.skill;
    return;
  }
  const command = {
    steer: input.steer || 0,
    throttle: input.throttle || 0,
    jump: !!(input.jump || run.pendingJump),
    skill: !!(input.skill || run.pendingSkill),
  };
  run.pendingJump = run.pendingSkill = false;
  const start = run.tick;
  advanceTicks(run, command, steps);
  run.remainder = Math.max(0, run.remainder - steps * STEP);
  if (record && run.tick > start) record(command, run.tick - start);
}
