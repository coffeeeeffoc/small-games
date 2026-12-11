import { aimPreview, clamp, pocketsFor } from './core.mjs';

const DEAD_ZONE = 1.75;
const RETURN_RADIUS = 6;
const SETTLE_MS = 70;
const QUIET_MS = 100;
export const FULL_POWER_PULL = 372;
export const WIDE_FULL_POWER_PULL = 207;
const PULL_START = 12;

export function createAimGesture(
  id,
  x,
  y,
  pixelsPerUnit,
  now,
  game = null,
  tuning = null,
  fullPowerPull = FULL_POWER_PULL,
) {
  return {
    id,
    x,
    y,
    pixelsPerUnit,
    game,
    tuning,
    fullPowerPull,
    point: { x, y },
    stepX: 0,
    stepY: 0,
    dragging: false,
    rawAngle: null,
    angle: null,
    acceptedAt: now,
    pending: null,
    shot: { dx: 0, dy: 0, power: 0, pull: 0 },
  };
}

function powerForPull(pull, fullPowerPull, sensitivity = 100) {
  const fraction = (pull - PULL_START) / (fullPowerPull - PULL_START);
  return Math.pow(clamp((fraction * sensitivity) / 100, 0, 1), 1.35);
}

export function updateAimGesture(gesture, point, now, settled = false) {
  if (gesture.tuning) {
    const s = gesture.game?.striker ?? gesture;
    const dx = s.x - point.x,
      dy = s.y - point.y;
    const pull = Math.hypot(dx, dy);
    const moved = Math.hypot(point.x - gesture.x, point.y - gesture.y) * gesture.pixelsPerUnit;
    if (moved > RETURN_RADIUS) gesture.dragging = true;
    const stepX = point.x - gesture.point.x,
      stepY = point.y - gesture.point.y;
    const dot = stepX * gesture.stepX + stepY * gesture.stepY;
    gesture.continuous =
      dot > 0.7 * Math.hypot(stepX, stepY) * Math.hypot(gesture.stepX, gesture.stepY);
    gesture.stepX = stepX;
    gesture.stepY = stepY;
    gesture.interval = now - gesture.acceptedAt;
    gesture.acceptedAt = now;
    gesture.point = point;
    const power = powerForPull(pull, gesture.fullPowerPull, gesture.tuning.power);
    gesture.shot =
      gesture.dragging && pull * gesture.pixelsPerUnit > RETURN_RADIUS
        ? {
            dx: dx / pull,
            dy: dy / pull,
            power: power >= 0.025 ? power : 0,
            pull: Math.min(pull, 207),
          }
        : { dx: 0, dy: 0, power: 0, pull: 0 };
    return gesture.shot;
  }
  const { x, y, pixelsPerUnit } = gesture;
  const dx = x - point.x,
    dy = y - point.y;
  const pull = Math.hypot(dx, dy);
  const distance = Math.hypot(point.x - gesture.point.x, point.y - gesture.point.y) * pixelsPerUnit;
  if (pull * pixelsPerUnit <= RETURN_RADIUS) {
    gesture.angle = gesture.rawAngle = null;
    gesture.pending = null;
    gesture.point = point;
    gesture.acceptedAt = now;
    gesture.shot = { dx: 0, dy: 0, power: 0, pull: 0 };
    return gesture.shot;
  }
  if (distance < DEAD_ZONE) {
    gesture.pending = null;
    return gesture.shot;
  }
  // A small, isolated movement after resting often comes from the fingertip lifting.
  // Keep both the preview and the eventual shot unchanged until that movement persists.
  if (!settled && gesture.angle !== null && distance <= 6 && now - gesture.acceptedAt >= QUIET_MS) {
    gesture.pending = { point, at: gesture.pending?.at ?? now };
    if (now - gesture.pending.at < SETTLE_MS) return gesture.shot;
  }
  const rawAngle = Math.atan2(dy, dx);
  if (gesture.angle === null) gesture.angle = rawAngle;
  else {
    const delta = Math.atan2(
      Math.sin(rawAngle - gesture.rawAngle),
      Math.cos(rawAngle - gesture.rawAngle),
    );
    const previousPull = Math.hypot(x - gesture.point.x, y - gesture.point.y);
    // Slow down only while the displayed ray actually hits a live coin. Keep
    // incremental rotation in both modes, so acquiring/leaving a target never
    // snaps the aim back to the finger's absolute angle.
    const target =
      gesture.game &&
      gesture.shot.power > 0.015 &&
      aimPreview(gesture.game, gesture.shot.dx, gesture.shot.dy)?.hit;
    // A minimum effective lever length still protects short pulls from jitter.
    const legacyGain =
      (target ? 0.22 : 1) *
      Math.min((((pull + previousPull) / 2) * pixelsPerUnit) / (target ? 70 : 36), 1);
    gesture.angle += delta * legacyGain;
  }
  gesture.rawAngle = rawAngle;
  gesture.point = point;
  gesture.acceptedAt = now;
  gesture.pending = null;
  const power = powerForPull(pull, gesture.fullPowerPull);
  gesture.shot = {
    dx: Math.cos(gesture.angle),
    dy: Math.sin(gesture.angle),
    pull: Math.min(pull, 207),
    power: power >= 0.025 ? power : 0,
  };
  return gesture.shot;
}

export function settleAimGesture(gesture, now) {
  if (gesture.pending && now - gesture.pending.at >= SETTLE_MS)
    return updateAimGesture(gesture, gesture.pending.point, now, true);
  return gesture.shot;
}

export const controlRanges = {
  power: { label: '力度灵敏度', min: 50, max: 200, initial: 100 },
  rotation: { label: '旋转灵敏度', min: 50, max: 200, initial: 100 },
  cue: { label: '母球引导线', min: 0, max: 100, initial: 100 },
  object: { label: '子球引导线', min: 0, max: 100, initial: 0 },
};
export function readControls(value) {
  return Object.fromEntries(
    Object.entries(controlRanges).map(([key, range]) => [
      key,
      Number.isFinite(value?.[key])
        ? clamp(Math.round(value[key]), range.min, range.max)
        : range.initial,
    ]),
  );
}
export function guideSegment(start, end, percent, minimum) {
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const short = Math.min(length, minimum);
  const ratio =
    length > 0 ? (short + ((length - short) * clamp(percent, 0, 100)) / 100) / length : 0;
  return { x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio };
}

// The guide follows the moving center. Only a struck disk has a contact marker.
export function guidePath(game, disk, dx, dy, percent, short) {
  const collision = aimPreview(game, dx, dy, disk);
  if (!collision) return null;
  const length = Math.hypot(dx, dy);
  dx /= length;
  dy /= length;
  let end = collision;
  let stop =
    collision.hit ||
    (Math.abs(collision.x - (dx > 0 ? 930 - disk.r : 70 + disk.r)) < 0.001
      ? dx > 0
        ? 'right'
        : 'left'
      : dy > 0
        ? 'bottom'
        : 'top');
  let distance = Math.hypot(end.x - disk.x, end.y - disk.y);
  for (const pocket of pocketsFor(game)) {
    const [x, y] = pocket;
    const ax = x - disk.x,
      ay = y - disk.y;
    const along = ax * dx + ay * dy;
    const across = ax * dy - ay * dx;
    const radius = game.pocketRadius ?? 32;
    if (along < 0 || Math.abs(across) >= radius) continue;
    const entry = Math.max(0, along - Math.sqrt(radius * radius - across * across));
    if (entry < distance) {
      distance = entry;
      stop = pocket;
      end = { x: disk.x + dx * entry, y: disk.y + dy * entry, hit: null };
    }
  }
  let nx = 0,
    ny = 0;
  if (end.hit) {
    const span = Math.hypot(end.hit.x - end.x, end.hit.y - end.y);
    nx = (end.hit.x - end.x) / span;
    ny = (end.hit.y - end.y) / span;
  }
  return {
    stop,
    tip: guideSegment(disk, end, percent, short),
    contact: end.hit && (percent === 100 || distance <= short) ? { x: end.x + nx * disk.r, y: end.y + ny * disk.r } : null,
    hit: end.hit,
    nx,
    ny,
  };
}

// Bridge sparse, continuous input for one presentation frame. The shot and collision
// solver always use the real touch. Limit lag at every visible endpoint, including cuts.
export function aimFrame(gesture, guide, cueLength, objectLength, frameMs, now) {
  const shot = gesture.shot;
  const previous = gesture.guideFrame;
  if (previous?.shot === shot) return previous;
  const game = gesture.game;
  const cue = guidePath(game, game.striker, shot.dx, shot.dy, cueLength, 65);
  const object =
    guide && cue?.hit && !cue.hit.ice && game.coins.includes(cue.hit)
      ? guidePath(game, cue.hit, cue.nx, cue.ny, objectLength, 120)
      : null;
  const current = { shot, cue, object };
  gesture.guideFrame = current;
  if (
    !previous?.cue ||
    !cue ||
    !gesture.continuous ||
    frameMs <= 0 ||
    gesture.interval < frameMs * 1.35 ||
    gesture.interval > 65 ||
    now - gesture.acceptedAt > frameMs ||
    previous.cue.stop !== cue.stop ||
    previous.object?.stop !== object?.stop ||
    previous.shot.dx * shot.dx + previous.shot.dy * shot.dy < 0.985
  )
    return current;

  const travel = (a, b) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0);
  const distance = Math.max(
    travel(previous.cue.tip, cue.tip),
    travel(previous.cue.contact, cue.contact),
    travel(previous.object?.tip, object?.tip),
    travel(previous.object?.contact, object?.contact),
  );
  const lagPixels = (2 * (200 - gesture.tuning.rotation)) / 150;
  const mix = Math.min(0.5, lagPixels / (distance * gesture.pixelsPerUnit));
  if (!(distance > 0 && mix > 0)) return current;

  const point = (p, last) =>
    p && last ? { x: p.x + (last.x - p.x) * mix, y: p.y + (last.y - p.y) * mix } : p;
  const blend = (path, last) =>
    path && { ...path, tip: point(path.tip, last.tip), contact: point(path.contact, last.contact) };
  gesture.dirty = true;
  return { shot, cue: blend(cue, previous.cue), object: blend(object, previous.object) };
}
