import { LEVELS, LAB_MODES, endlessRules, pointsPerCoin } from './content.mjs';
export { LEVELS };

export const SIZE = 1000;
export const STEP = 1 / 240;
export const COIN_POINTS = 1;
export const QUEEN_POINTS = 3;
// A 4.45 cm opening on a 73.5–74 cm playing surface (860 world units).
export const POCKET_RADIUS = 26;
export const POCKETS = [
  [96, 96],
  [904, 96],
  [96, 904],
  [904, 904],
];
const V1_POCKETS = [
  [104, 104],
  [896, 104],
  [104, 896],
  [896, 896],
];
// Released v1 clients animate their own copy of the simulation; preserve its geometry
// for those rooms and authoritative duel states, including historical unmarked saves.
export const pocketsFor = (game) =>
  game?.legacyGeometry || (game && game.pocketRadius == null) ? V1_POCKETS : POCKETS;
export function useLegacyGeometry(game) {
  game.legacyGeometry = true;
  game.pocketRadius = 32;
  return game;
}
export const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
export const sideColor = (side) => (side === 0 ? 'white' : 'black');
export const remaining = (game, side) =>
  game.coins.filter((c) => !c.pocketed && c.kind === sideColor(side)).length;

// Derive points from the board so returned coins, foul debt and older saves
// cannot leave a separate score counter out of sync with the actual game.
export function scoreBreakdown(game, side) {
  if (game.variant === 'classic' && game.phase === 'over') {
    if (game.winner !== side) return { coins: 0, queen: 0, total: 0 };
    const queen = game.queenOwner === side || game.queen !== 'covered' ? QUEEN_POINTS : 0;
    const coins = remaining(game, 1 - side);
    return { coins, queen, total: Math.max(1, coins + queen) };
  }
  const coins =
    game.coins.filter((c) => c.pocketed && c.kind === sideColor(side)).length * COIN_POINTS;
  const queen = game.queen === 'covered' && game.queenOwner === side ? QUEEN_POINTS : 0;
  return { coins, queen, total: coins + queen };
}
export const scoreFor = (game, side) => scoreBreakdown(game, side).total;
export const scoresFor = (game) => [scoreFor(game, 0), scoreFor(game, 1)];

const disk = (id, kind, x, y) => ({
  id,
  kind,
  x,
  y,
  px: x,
  py: y,
  vx: 0,
  vy: 0,
  r: kind === 'striker' ? 24 : 18,
  mass: kind === 'striker' ? 1.7 : 1,
  pocketed: false,
});

export function createGame(levelId = null, variant = 'legacy', rules = undefined) {
  const level = levelId ? LEVELS.find((l) => l.id === levelId) : null;
  if (levelId && !level) throw new Error('Unknown level');
  if (!['legacy', 'classic', ...Object.keys(LAB_MODES)].includes(variant))
    throw new Error('未知玩法');
  const lab = level ? null : LAB_MODES[variant];
  const coins = [];
  if (lab) {
    lab.coins.forEach(([x, y], index) => {
      const coin = disk(`lab-${index}`, 'white', x, y);
      coin.r *= lab.scale ?? 1;
      coin.ice = lab.ice?.[index] ?? 0;
      coins.push(coin);
    });
  } else if (level)
    level.coins.forEach(([kind, x, y], i) => coins.push(disk(`coin-${i}`, kind, x, y)));
  else {
    coins.push(disk('queen', 'queen', 500, 500));
    for (let ring = 1; ring <= 2; ring++) {
      for (let i = 0; i < ring * 6; i++) {
        const angle = (i / (ring * 6)) * Math.PI * 2 - Math.PI / 2;
        coins.push(
          disk(
            `coin-${coins.length}`,
            // On the classic rack three white spokes form a Y, each with two white disks.
            variant === 'classic' && ring === 2
              ? [0, 3, 4, 7, 8, 11].includes(i)
                ? 'white'
                : 'black'
              : (i + (variant === 'classic' ? 1 : 0)) % 2
                ? 'white'
                : 'black',
            500 + Math.cos(angle) * ring * 38,
            500 + Math.sin(angle) * ring * 38,
          ),
        );
      }
    }
  }
  const game = {
    version: 1,
    variant: level ? 'practice' : variant,
    pocketRadius: POCKET_RADIUS * (lab?.scale ?? 1),
    obstacles: (level?.obstacles ?? lab?.obstacles)?.map((item) => ({ ...item })) ?? [],
    ...(variant === 'orbit' ? { fieldTime: 0 } : {}),
    ...(level ? { shotLimit: level.shots, lessonEdition: 3 } : {}),
    ...(lab ? { shotLimit: lab.shots ?? null } : {}),
    ...(variant === 'endless'
      ? { endlessRules: endlessRules(rules), endlessScore: 0, combo: 0, misses: 0 }
      : {}),
    levelId,
    coins,
    striker: disk('striker', 'striker', 500, 790),
    turn: 0,
    phase: 'ready',
    shots: 0,
    playerShots: 0,
    fouls: 0,
    debt: [0, 0],
    queen: !lab && (level?.queen || !level) ? 'board' : 'none',
    queenOwner: null,
    shotPots: [],
    shotFoul: false,
    quiet: 0,
    elapsed: 0,
    winner: null,
    finisher: null,
    message: lab?.tip ?? level?.tip ?? '你的回合 · 白子先行',
    events: [],
    totals: [
      coins.filter((c) => c.kind === 'white').length,
      coins.filter((c) => c.kind === 'black').length,
    ],
  };
  placeStriker(game, 500);
  return game;
}

export function placeStriker(game, requestedX) {
  if (game.phase !== 'ready' || !Number.isFinite(requestedX)) return false;
  const y = game.turn === 0 ? 790 : 210;
  const desired = clamp(requestedX, 235, 765);
  const free = (x) =>
    !game.coins.some((c) => !c.pocketed && Math.hypot(c.x - x, c.y - y) < c.r + 25);
  let x = desired;
  if (!free(x)) {
    let best = null;
    for (let candidate = 235; candidate <= 765; candidate += 2) {
      if (
        free(candidate) &&
        (best === null || Math.abs(candidate - desired) < Math.abs(best - desired))
      )
        best = candidate;
    }
    if (best === null) return false;
    x = best;
  }
  Object.assign(game.striker, disk('striker', 'striker', x, y));
  game.striker.r *= LAB_MODES[game.variant]?.scale ?? 1;
  return true;
}

export function shoot(game, dx, dy, power) {
  const length = Math.hypot(dx, dy);
  if (
    game.phase !== 'ready' ||
    !Number.isFinite(length) ||
    length < 0.001 ||
    !Number.isFinite(power) ||
    power < 0.025 ||
    power > 1 ||
    !placeStriker(game, game.striker.x)
  )
    return false;
  game.striker.vx = (dx / length) * (180 + power * 1670);
  game.striker.vy = (dy / length) * (180 + power * 1670);
  game.phase = 'moving';
  game.quiet = 0;
  game.elapsed = 0;
  game.shotPots = [];
  game.shotFoul = false;
  game.shots++;
  if (game.turn === 0) game.playerShots++;
  game.message = '听，棋子在滑行';
  game.events.push({ type: 'strike', strength: power });
  return true;
}

export function step(game, dt = STEP) {
  if (advancePhysics(game, dt)) resolveShot(game);
}

// Shared deterministic physics; each ruleset owns its own turn settlement.
export function positionField(game) {
  for (const ob of game.obstacles) {
    if (!ob.orbit) continue;
    const { cx, cy, r, speed, phase } = ob.orbit,
      angle = game.fieldTime * speed + phase;
    ob.x = cx + r * Math.cos(angle);
    ob.y = cy + r * Math.sin(angle);
  }
}

export function advancePhysics(game, dt = STEP) {
  if (game.phase !== 'moving') return;
  if (!Number.isFinite(dt) || dt <= 0 || dt > 1 / 60) throw new Error('Physics step out of range');
  const bodies = [...game.coins, game.striker].filter((c) => !c.pocketed);
  const lab = LAB_MODES[game.variant];
  const obstacles = game.obstacles ?? [];
  game.elapsed += dt;
  if (game.variant === 'orbit') {
    game.fieldTime += dt;
    positionField(game);
  }
  for (const c of bodies) {
    c.px = c.x;
    c.py = c.y;
    let drag = lab?.drag ?? 430;
    const moving = Math.hypot(c.vx, c.vy) > 20;
    for (const ob of obstacles) {
      const dx = ob.x - c.x,
        dy = ob.y - c.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= ob.r) continue;
      if (ob.kind === 'sand') drag = 1350;
      if (ob.kind === 'magnet' && moving && distance > 1) {
        const impulse = ((ob.pole === 'S' ? 1 : -1) * 380 * (1 - distance / ob.r) * dt) / distance;
        c.vx += dx * impulse;
        c.vy += dy * impulse;
      }
    }
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    const speed = Math.hypot(c.vx, c.vy);
    const next = Math.max(0, speed - drag * dt);
    if (speed) {
      c.vx *= next / speed;
      c.vy *= next / speed;
    }
    const pocket = pocketsFor(game).find(
      ([x, y]) => Math.hypot(x - c.x, y - c.y) < (game.pocketRadius ?? 32),
    );
    if (pocket) {
      c.pocketed = true;
      c.vx = c.vy = 0;
      if (c.kind === 'striker') game.shotFoul = true;
      else game.shotPots.push(c.id);
      game.events.push({ type: 'pocket', x: pocket[0], y: pocket[1], kind: c.kind });
      continue;
    }
    let hit = false;
    for (const ob of obstacles) {
      if (ob.kind !== 'bumper') continue;
      const dx = c.x - ob.x,
        dy = c.y - ob.y,
        distance = Math.hypot(dx, dy);
      if (distance >= c.r + ob.r) continue;
      const nx = distance ? dx / distance : 1,
        ny = distance ? dy / distance : 0;
      c.x = ob.x + nx * (c.r + ob.r);
      c.y = ob.y + ny * (c.r + ob.r);
      const normal = c.vx * nx + c.vy * ny;
      if (normal < 0) {
        c.vx -= 1.98 * normal * nx;
        c.vy -= 1.98 * normal * ny;
        hit = true;
      }
    }
    const wall = lab?.wall ?? 0.83;
    for (const axis of ['x', 'y']) {
      const key = axis === 'x' ? 'vx' : 'vy';
      if (c[axis] < 70 + c.r) {
        c[axis] = 70 + c.r;
        c[key] = Math.abs(c[key]) * wall;
        hit = true;
      }
      if (c[axis] > 930 - c.r) {
        c[axis] = 930 - c.r;
        c[key] = -Math.abs(c[key]) * (lab?.softRail === 'right' && axis === 'x' ? 0.12 : wall);
        hit = true;
      }
    }
    if (hit && speed > 80 && c.kind === 'striker' && game.mode === 'polarity')
      game.chargedRail = true;
    if (hit && speed > 80) game.events.push({ type: 'wall', strength: Math.min(speed / 1200, 1) });
  }
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i];
    if (a.pocketed) continue;
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      if (b.pocketed) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const d = Math.hypot(dx, dy),
        radius = a.r + b.r;
      if (d >= radius) continue;
      const nx = d > 0.0001 ? dx / d : 1,
        ny = d > 0.0001 ? dy / d : 0;
      const velocity = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      // Ice takes the impulse on the hit that breaks it. Only later contacts move the disk.
      const massA = a.ice > 0 ? Infinity : a.mass;
      const massB = b.ice > 0 ? Infinity : b.mass;
      if (velocity < -95) {
        for (const coin of [a, b])
          if (coin.ice > 0) {
            coin.ice--;
            game.events.push({ type: 'ice', x: coin.x, y: coin.y, remaining: coin.ice });
          }
      }
      const inverse = 1 / massA + 1 / massB;
      if (!inverse) continue;
      const overlap = radius - d + 0.005;
      a.x -= (nx * overlap) / massA / inverse;
      a.y -= (ny * overlap) / massA / inverse;
      b.x += (nx * overlap) / massB / inverse;
      b.y += (ny * overlap) / massB / inverse;
      if (velocity >= 0) continue;
      const impulse = (-(1 + 0.94) * velocity) / inverse;
      a.vx -= (impulse * nx) / massA;
      a.vy -= (impulse * ny) / massA;
      b.vx += (impulse * nx) / massB;
      b.vy += (impulse * ny) / massB;
      if (-velocity > 60)
        game.events.push({
          type: 'collision',
          x: a.x + nx * a.r,
          y: a.y + ny * a.r,
          strength: Math.min(-velocity / 1000, 1),
        });
    }
  }
  const moving = bodies.some((c) => !c.pocketed && Math.hypot(c.vx, c.vy) > 0.01);
  game.quiet = moving ? 0 : game.quiet + dt;
  return game.quiet > 0.15;
}

function returnCoin(game, coin) {
  if (!coin) return;
  for (let i = 0; i < 2000; i++) {
    const radius = i ? 10 * Math.sqrt(i) : 0,
      angle = i * 2.4;
    const x = 500 + Math.cos(angle) * radius,
      y = 500 + Math.sin(angle) * radius;
    if (x < 130 || x > 870 || y < 130 || y > 870) continue;
    if (
      game.coins.some(
        (c) => c !== coin && !c.pocketed && Math.hypot(c.x - x, c.y - y) < c.r + coin.r + 2,
      )
    )
      continue;
    if (
      (game.obstacles ?? []).some(
        (ob) => ob.kind === 'bumper' && Math.hypot(ob.x - x, ob.y - y) < ob.r + coin.r + 2,
      )
    )
      continue;
    const radiusBeforeReturn = coin.r;
    Object.assign(coin, disk(coin.id, coin.kind, x, y), { r: radiusBeforeReturn });
    return;
  }
  throw new Error('No return space');
}

export { disk as createDisk, returnCoin };

export function resolveShot(game) {
  if (game.phase === 'over') return;
  if (LAB_MODES[game.variant]) {
    resolveLabShot(game);
    return;
  }
  const side = game.turn,
    color = sideColor(side);
  const own = game.coins.filter((c) => game.shotPots.includes(c.id) && c.kind === color);
  const queen = game.coins.find((c) => c.kind === 'queen');
  let queenPotted = queen && game.shotPots.includes(queen.id);
  const prematureQueen =
    game.variant === 'classic' &&
    queenPotted &&
    (game.debt[side] > 0 ||
      !game.coins.some((c) => c.kind === color && c.pocketed && !game.shotPots.includes(c.id)));
  if (prematureQueen) {
    returnCoin(game, queen);
    queenPotted = false;
  }
  let keep = own.length > 0;
  if (game.shotFoul) {
    if (side === 0) game.fouls++;
    own.forEach((c) => returnCoin(game, c));
    const penalty = game.coins.find((c) => c.kind === color && c.pocketed);
    if (penalty) returnCoin(game, penalty);
    else game.debt[side]++;
    if (queenPotted || game.queen === `pending-${side}`) {
      returnCoin(game, queen);
      game.queen = 'board';
      game.queenOwner = null;
    }
    keep = false;
    game.message = '击球子落袋 · 罚一子，换手';
  } else {
    for (const c of own)
      if (game.debt[side] > 0) {
        returnCoin(game, c);
        game.debt[side]--;
      }
    const credited = own.filter((c) => c.pocketed).length;
    keep = credited > 0;
    if (game.queen === `pending-${side}` || queenPotted) {
      if (credited > 0) {
        game.queen = 'covered';
        game.queenOwner = side;
        game.message = `红后已补进 · 红后 +${QUEEN_POINTS} 分`;
        keep = true;
      } else if (queenPotted && !game.queen.startsWith('pending')) {
        game.queen = `pending-${side}`;
        keep = true;
        game.message = '红后入袋 · 下一杆补进本色棋子';
      } else {
        returnCoin(game, queen);
        game.queen = 'board';
        game.queenOwner = null;
        keep = false;
        game.message = '未能补进 · 红后返场';
      }
    } else
      game.message = credited
        ? `漂亮！${credited > 1 ? '一杆多进 · ' : ''}继续出杆`
        : game.levelId ? '沿底线换个角度，再试一杆' : '本杆未得分 · 换手';
  }
  if (prematureQueen) {
    keep = false;
    game.message = '先入本色再收红后 · 红后返场并换手';
  }
  // When both last coins fall in one shot, the active player is the finisher.
  for (const player of game.levelId ? [0] : [side, 1 - side]) {
    if (remaining(game, player) === 0) {
      if (game.queen === 'covered' || game.queen === 'none') {
        game.phase = 'over';
        game.finisher = player;
        const scores = scoresFor(game);
        game.winner =
          game.variant === 'classic'
            ? player
            : game.levelId
              ? 0
              : scores[0] === scores[1]
                ? player
                : scores[0] > scores[1]
                  ? 0
                  : 1;
        game.message = game.levelId
          ? '清台！这一局属于你'
          : game.variant === 'classic'
            ? `${game.winner === 0 ? '白' : '黑'}方率先清台获胜`
            : `${game.winner === 0 ? '白方' : '黑方'} ${scores[game.winner]} 分获胜 · ${
                scores[0] === scores[1] ? '同分由清台方胜出' : '清台后比较总分'
              }`;
        return;
      }
      if (game.variant === 'classic') {
        game.phase = 'over';
        game.finisher = player;
        game.winner = 1 - side;
        game.message = '红后尚未补进时清台 · 对方赢盘';
        return;
      }
      returnCoin(
        game,
        game.coins.find((c) => c.kind === sideColor(player) && c.pocketed),
      );
      game.message = '先完成红后补进 · 最后一子返场';
    }
  }
  const level = LEVELS.find((l) => l.id === game.levelId);
  if (level && game.playerShots >= (game.shotLimit ?? level.shots)) {
    game.phase = 'over';
    game.winner = 1;
    game.message = '杆数用尽 · 再试一次';
    return;
  }
  if (!game.levelId && !keep) game.turn = 1 - side;
  game.phase = 'ready';
  if (!placeStriker(game, 500)) {
    // shortcut: a completely blocked baseline passes the turn; add manual referee placement for tournament rules.
    game.turn = game.levelId ? 0 : 1 - game.turn;
    placeStriker(game, 500);
    game.message = '底线被占满 · 换手';
  }
  game.events.push({ type: 'settled' });
}

function resolveLabShot(game) {
  const pots = game.coins.filter((coin) => game.shotPots.includes(coin.id));
  if (game.variant === 'endless') {
    if (game.shotFoul) game.fouls++;
    // Only object disks count. Every pocketed disk returns, even on a scratch.
    if (pots.length) {
      game.combo++;
      game.misses = 0;
      const gained = pots.length * pointsPerCoin(game.endlessRules, game.combo);
      game.endlessScore += gained;
      game.message = `进 ${pots.length} 子，+${gained} 分`;
      for (const coin of pots) {
        // The shuffled starting slot and coprime stride visit every safe slot once.
        const start = Math.floor(Math.random() * 120);
        for (let i = 0; i < 120; i++) {
          const slot = (start + i * 37) % 120;
          const x = 170 + (slot % 12) * 60,
            y = 175 + Math.floor(slot / 12) * 60;
          if (
            game.coins.every(
              (other) => other.pocketed || Math.hypot(other.x - x, other.y - y) >= 40,
            )
          ) {
            Object.assign(coin, disk(coin.id, 'white', x, y));
            break;
          }
        }
      }
    } else {
      game.combo = 0;
      game.misses++;
      game.message = `连续 ${game.misses} 杆未进球`;
    }
    const over = game.misses >= game.endlessRules.missLimit;
    game.phase = over ? 'over' : 'ready';
    game.winner = over ? 1 : null;
  } else {
    if (game.shotFoul) {
      game.fouls++;
      for (const coin of pots) returnCoin(game, coin);
    }
    const left = remaining(game, 0);
    const won = left === 0;
    game.phase =
      won || (game.shotLimit != null && game.playerShots >= game.shotLimit) ? 'over' : 'ready';
    game.winner = game.phase === 'over' ? (won ? 0 : 1) : null;
    game.message = won
      ? '清台成功！'
      : game.variant === 'training'
        ? `剩 ${left} 子`
        : `剩 ${left} 子 · 余 ${game.shotLimit - game.playerShots} 杆`;
  }
  if (game.phase === 'ready') placeStriker(game, 500);
  game.events.push({ type: 'settled' });
}

export function aimPreview(game, dx, dy, s = game.striker) {
  const length = Math.hypot(dx, dy);
  if (!length) return null;
  const nx = dx / length,
    ny = dy / length;
  let distance = Infinity,
    hit = null;
  for (const c of [...game.coins, ...(game.obstacles ?? []).filter((ob) => ob.kind === 'bumper')]) {
    if (c === s || c.pocketed) continue;
    const ax = c.x - s.x,
      ay = c.y - s.y,
      projection = ax * nx + ay * ny;
    const perpendicular = ax * ax + ay * ay - projection * projection;
    const radius = s.r + c.r;
    if (projection < 0 || perpendicular > radius * radius) continue;
    const t = projection - Math.sqrt(Math.max(0, radius * radius - perpendicular));
    if (t >= -0.01 && t < distance) {
      distance = Math.max(0, t);
      hit = c;
    }
  }
  for (const [pos, dir] of [
    [s.x, nx],
    [s.y, ny],
  ]) {
    if (Math.abs(dir) < 0.00001) continue;
    const t = ((dir > 0 ? 930 - s.r : 70 + s.r) - pos) / dir;
    if (t >= -0.01 && t < distance) {
      distance = Math.max(0, t);
      hit = null;
    }
  }
  return { x: s.x + nx * distance, y: s.y + ny * distance, hit };
}

export function chooseShot(game) {
  const side = game.turn,
    y = side === 0 ? 790 : 210;
  const targets = game.coins.filter(
    (c) =>
      !c.pocketed &&
      (c.kind === sideColor(side) ||
        (c.kind === 'queen' &&
          !game.queen.startsWith('pending') &&
          (game.variant !== 'classic' || (remaining(game, side) < 9 && !game.debt[side])))),
  );
  let best = null;
  const candidates = [];
  for (const target of targets)
    for (const [px, py] of pocketsFor(game)) {
      const distance = Math.hypot(px - target.x, py - target.y);
      const ux = (px - target.x) / distance,
        uy = (py - target.y) / distance;
      const gx = target.x - ux * (target.r + game.striker.r),
        gy = target.y - uy * (target.r + game.striker.r);
      const ideal = Math.abs(uy) > 0.01 ? gx + ((y - gy) * ux) / uy : 500;
      for (const x of [clamp(ideal, 235, 765), 250, 380, 500, 620, 750]) {
        if (game.coins.some((c) => !c.pocketed && Math.hypot(c.x - x, c.y - y) < c.r + 25))
          continue;
        const dx = gx - x,
          dy = gy - y,
          travel = Math.hypot(dx, dy);
        const alignment = (dx * ux + dy * uy) / travel;
        if (alignment < 0.25) continue;
        const shadow = { ...game, striker: { ...game.striker, x, y } };
        const first = aimPreview(shadow, dx, dy);
        const blocked = first?.hit && first.hit.id !== target.id;
        const queenNeeded = game.queen === 'board' && remaining(game, side) <= 2;
        const blockedPocket = game.coins.some((coin) => {
          if (coin === target || coin.pocketed) return false;
          const along = (coin.x - target.x) * ux + (coin.y - target.y) * uy;
          return (
            along > 0 &&
            along < distance &&
            Math.hypot(coin.x - target.x - along * ux, coin.y - target.y - along * uy) <
              coin.r + target.r
          );
        });
        const score =
          Math.pow(alignment, 10) * 10 -
          distance / 1400 -
          travel / 5000 -
          (blocked ? 9 : 0) -
          (blockedPocket ? 8 : 0) +
          (queenNeeded && target.kind === 'queen' ? 8 : 0);
        const speed = Math.sqrt(860 * (travel + (distance / Math.max(0.4, alignment)) * 0.8)) + 80;
        const shot = { x, dx, dy, power: clamp((speed - 180) / 1670, 0.15, 1), score };
        if (!best || score > best.score) best = shot;
        if (game.levelId || game.shotLimit) candidates.push(shot);
      }
    }
  // Check practice hints against the narrower pockets. Try a stronger stroke when a
  // shallow deflection dissipates more speed than the straight-line estimate.
  if (candidates.length) {
    const left = remaining(game, side);
    for (const shot of candidates.sort((a, b) => b.score - a.score).slice(0, 18)) {
      for (const power of [shot.power, Math.min(1, shot.power * 1.35 + 0.08)]) {
        const trial = {
          ...game,
          coins: game.coins.map((c) => ({ ...c })),
          obstacles: (game.obstacles ?? []).map((ob) => ({ ...ob })),
          striker: { ...game.striker },
          debt: [...game.debt],
          events: [],
        };
        if (!placeStriker(trial, shot.x) || !shoot(trial, shot.dx, shot.dy, power)) continue;
        for (let tick = 0; tick < 1800 && trial.phase === 'moving'; tick++) step(trial);
        if (
          !trial.shotFoul &&
          (remaining(trial, side) < left ||
            (game.queen === 'board' && trial.queen !== 'board') ||
            trial.coins.some((coin, i) => coin.ice < game.coins[i].ice))
        )
          return { ...shot, power };
      }
    }
  }
  return (
    best ?? {
      x: 500,
      dx: targets[0]?.x - 500 || 0.1,
      dy: (targets[0]?.y ?? 500) - y,
      power: 0.8,
      score: -100,
    }
  );
}

export function starsFor(game) {
  const level = LEVELS.find((l) => l.id === game.levelId);
  if (!level || game.phase !== 'over' || game.winner !== 0) return 0;
  return game.playerShots <= level.par && !game.fouls
    ? 3
    : game.playerShots <= level.par + 3
      ? 2
      : 1;
}
