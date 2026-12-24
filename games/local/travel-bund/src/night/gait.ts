import type { Walker } from './street.ts';
import { footLevel, onFlight, treadDepth } from './furniture.ts';
import { randomFor, type Visitor } from './wardrobe.ts';

const tau = Math.PI * 2;
const clip = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const unit = (v: number) => clip(v, 0, 1);
const fract = (v: number) => v - Math.floor(v);
const ease = (v: number) => v * v * (3 - 2 * v);
export const wrap = (angle: number) => angle - tau * Math.round(angle / tau);

// Use a separate seed from the wardrobe. Two people walking together have
// the same path speed but different strike times, posture and joint arcs.
function traits(id: number) {
  const r = randomFor(Math.imul(0x297a2d39, id) ^ 0x17c4af);
  const energy = r(),
    spring = r(),
    reach = r();
  return {
    support: 0.619 - 0.064 * energy + 0.018 * (r() - 0.5),
    lead: 0.302 + reach * 0.019,
    split: (r() - 0.5) * 0.033,
    track: 0.066 + 0.033 * r(),
    splay: 0.021 + 0.165 * r(),
    arc: 0.009 + 0.036 * r(),
    toe: 0.345 + 0.196 * energy + 0.071 * spring,
    heel: 0.116 + 0.168 * reach,
    lift: 0.024 + 0.035 * spring + 0.016 * energy,
    bounce: 0.011 + 0.013 * spring + 0.004 * energy,
    weight: 0.021 + 0.022 * r(),
    tilt: 0.039 * energy + 0.027 * r() - 0.022,
    hip: 0.069 + 0.065 * reach,
    reach: 0.63 + 0.43 * energy + 0.32 * r(),
    drag: 0.009 + 0.058 * r(),
    carry: 0.007 + 0.039 * r(),
    loose: 0.46 + 0.65 * r(),
    bias: 0.23 * (r() - 0.5),
    tempo: 0.84 + 0.87 * r(),
    phase: r() * tau,
    elbow: 0.39 * r() ** 2,
    pocket: r() < 0.226,
  };
}
type Style = ReturnType<typeof traits>;
const styles = new Map<number, Style>();
export function gait(id: number) {
  let style = styles.get(id);
  if (!style) {
    style = traits(id);
    styles.set(id, style);
  }
  return style;
}

// Campaign clothes and faces are clues, independent of street visitors.
// Keep the dimensions used by the contacts identical to those of the mesh.
export function castBuild(id: number, coat: number) {
  const sex = coat % 2;
  return {
    size: (sex ? 0.938 : 0.992) + 0.032 * Math.sin(id * 23.1),
    build: 1 + 0.043 * Math.cos(id * 17.45) + (id % 3 === 1 && !sex ? 0.058 : 0),
    length: 1.23 + 0.125 * Math.cos(id * 3.4) - sex * 0.045,
    phase: id * 0.235,
  };
}

type Proportions = Pick<Visitor, 'size' | 'build' | 'length' | 'phase'>;
type Contact = { x: number; z: number; yaw: number };
export type Footwork = {
  cycle: number;
  cadence: number;
  settle: number;
  sprint: number;
  drive: number;
  effort: number;
  turn: number;
  dx: number;
  dz: number;
  left: Contact;
  right: Contact;
  steps: number;
  target?: { side: number; foot: Contact; from: number; to: number };
};

const timing = (cycle: number, side: number, style: Style) =>
  cycle + (side < 0 ? 0.5 + style.split : 0);
// Leave room for the other shoe as the feet pass. The same constraint
// applies on the last frame of flight and the first frame of contact.
function clearance(
  dx: number,
  dz: number,
  a: number,
  b: number,
  side: number,
  size: number,
  build: number,
) {
  const gap = Math.abs(dx * a + dz * b) / size;
  if (gap >= 0.47) return 0;
  const separation = (dx * b - dz * a) * side;
  return side * Math.max(0, 0.142 * size * build - separation) * ease(unit((0.47 - gap) / 0.348));
}

// Predict the landing point in world space. Follow the actual path, but
// turn the foot into the bend and keep its reach on its side of the hip.
function landing(
  p: Walker,
  size: number,
  build: number,
  style: Style,
  state: Footwork,
  side: number,
  remaining: number,
  swing = 1,
  initial = false,
) {
  const a = Math.cos(p.yaw),
    b = Math.sin(p.yaw);
  const near = side > 0 ? state.left : state.right;
  const other = side > 0 ? state.right : state.left;
  const lead = (style.lead - 0.136 * state.sprint - 0.047 * state.steps + remaining) * state.drive;
  const heading = state.turn * (0.114 + Math.min(0.089, remaining));
  const track = (style.track + (1 - state.drive) * 0.025) * size * build * side;
  const sideways = (state.dx * b - state.dz * a) * state.drive * style.lead;
  // In a side step the leading foot opens the stance before the other
  // one closes it. A symmetric reach would keep pushing both shoes away.
  const lateral = sideways * (sideways * side > 0 ? -0.32 : 0.71);
  const through = ease(swing);
  let x = p.x + state.dx * lead + Math.sin(p.yaw + heading) * track - b * lateral;
  let z = p.z + state.dz * lead - Math.cos(p.yaw + heading) * track + a * lateral;
  let yaw = p.yaw + heading - style.splay * side;
  if (swing < 1) {
    x = near.x + (x - near.x) * through;
    z = near.z + (z - near.z) * through;
    const start = wrap(near.yaw - p.yaw);
    yaw = p.yaw + start + (heading - style.splay * side - start) * through;
  }
  const shift = initial
    ? 0
    : clearance(x - other.x, z - other.z, a, b, side, size, build) * ease(unit(swing * 3));
  x += b * shift;
  z -= a * shift;
  if (state.steps && swing === 1) {
    // Leave room on a tread for the heel and the toe. The front of the
    // flight is oblique, so test it at the lateral position of each shoe.
    const at = onFlight(x, z);
    if (at > -0.25 && at < 8.25) {
      const rim = Math.min(treadDepth * 0.47, 0.183 * size);
      const phase = at - treadDepth * Math.floor(at / treadDepth);
      x += clip(phase, rim, treadDepth - rim) - phase;
    }
  }
  return { x, z, yaw };
}

// Lock the tread at toe-off, but keep following lateral motion. Locking
// both axes makes the legs split when the walker has to sidestep.
function planStep(p: Walker, v: Proportions, style: Style, state: Footwork) {
  if (!state.steps || state.sprint > 0.05) return;
  for (const side of [1, -1]) {
    const f = fract(timing(state.cycle, side, style));
    if (f <= style.support) continue;
    const foot = landing(p, v.size, v.build, style, state, side, 1 - f);
    const anchor = side > 0 ? state.left : state.right;
    // Avoid skipping a tread after yielding to another walker.
    const prior = state.target;
    const from = prior?.from ?? footLevel(anchor);
    if (!prior) {
      const advance = footLevel(foot) - from;
      if (Math.abs(advance) > 0.39) foot.x -= Math.sign(advance) * treadDepth;
    }
    const other = side > 0 ? state.right : state.left;
    const fixed = prior?.foot ?? foot;
    const at = onFlight(fixed.x, fixed.z);
    // If both shoes share a step, make room along its edge.
    const gap = 0.159 * v.size * v.build;
    if (Math.abs(fixed.x - other.x) < gap && Math.abs(foot.z - other.z) < gap) {
      foot.z = other.z + gap * side * (Math.cos(p.yaw) > 0 ? -1 : 1);
    }
    const offset = at - onFlight(foot.x, foot.z);
    if (Number.isFinite(offset)) foot.x += offset;
    state.target = { side, foot, from, to: footLevel(foot) };
  }
}

// When a sprinting player suddenly cuts across a walker, allow time to
// transfer the load. A planted leg cannot stretch through a full sidestep.
// Only ambient steering uses this bound. Campaign coordinates never move.
export function stepLimit(
  p: Walker,
  state: Footwork,
  size: number,
  dx: number,
  dz: number,
  speed: number,
) {
  const style = gait(p.id);
  for (const side of [1, -1]) {
    const f = fract(timing(state.cycle, side, style));
    if (f > style.support) continue;
    const anchor = side > 0 ? state.left : state.right;
    const x = p.x - dx - anchor.x,
      z = p.z - dz - anchor.z;
    if (x * dx + z * dz < 0 || x * x + z * z < 0.058) continue;
    const remaining = (0.548 - 0.103 * state.steps) * size - Math.hypot(x, z);
    speed = Math.min(
      speed,
      Math.max(0.37, (remaining * (1.52 - 0.387 * state.steps)) / (style.support + 0.027 - f)),
    );
  }
  return speed;
}

// Run after avoidance, for nearby visitors in *all* directions. Each
// contact is written only when that foot lands, including a turn in place.
// The route, collisions and time of the investigation never depend on it.
export function advanceFeet(
  p: Walker,
  v: Proportions,
  dt: number,
  dx: number,
  dz: number,
  yawChange: number,
) {
  const style = gait(p.id);
  const pace = p.pace ?? 1;
  let state = p.feet;
  const reset = !state || dt < 0 || dt > 0.35;
  const filter = reset ? 1 : 1 - Math.exp(-dt * 13);
  const sprint = (state?.sprint ?? 0) * (1 - filter) + (p.sprint ? filter : 0);
  const at = onFlight(p.x, p.z);
  const steps = unit(Math.min(at + 1.25, 9.25 - at) * 1.4);
  const flat = v.size * v.length;
  const strideLength = steps
    ? flat + (2 * treadDepth - flat) * steps * Math.abs(Math.cos(p.yaw))
    : flat;
  const length = strideLength * (1 - sprint) + sprint * 2.045;
  if (!state || reset) {
    const cycle = p.metres / length + v.phase;
    state = p.feet = {
      cycle,
      cadence: 0,
      steps,
      settle: cycle,
      sprint,
      drive: pace,
      effort: pace,
      turn: 0,
      dx: Math.cos(p.yaw) * length,
      dz: Math.sin(p.yaw) * length,
      left: { x: 0, z: 0, yaw: 0 },
      right: { x: 0, z: 0, yaw: 0 },
    };
    state.left = landing(p, v.size, v.build, style, state, 1, -fract(cycle), 1, true);
    state.right = landing(p, v.size, v.build, style, state, -1, -fract(timing(cycle, -1, style)));
    planStep(p, v, style, state);
    return;
  }
  if (!dt) return;
  const turn = wrap(yawChange);
  const distance = Math.hypot(dx, dz);
  const speed = distance / dt;
  const angular = Math.abs(turn) / dt;
  state.sprint = sprint;
  state.steps = steps;
  state.turn += (clip(turn / dt, -4, 4) - state.turn) * filter;
  // Keep taking short steps while slowing or turning. Finish transferring
  // weight if the route stops in the middle of the recovery stroke.
  const across = Math.abs(dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)) / dt;
  const linear = Math.max(speed / length, Math.min(0.81, speed * 2.4), across * 1.31);
  const natural = Math.hypot(linear, angular * 0.474);
  let demand = natural;
  // A short step out of a pivot cannot support a full-speed departure.
  // Transfer the load before the trailing leg runs out of reach.
  for (const side of [1, -1]) {
    const f = fract(timing(state.cycle, side, style));
    if (f < 0.154 || f > style.support) continue;
    const anchor = side > 0 ? state.left : state.right;
    const ax = p.x - anchor.x,
      az = p.z - anchor.z;
    if (ax * dx + az * dz <= 0) continue;
    const left = (0.52 - 0.106 * steps) * v.size - Math.hypot(ax - dx, az - dz);
    demand = Math.max(demand, ((style.support + 0.014 - f) * speed) / Math.max(0.031, left));
  }
  // Smooth the beat separately from translation: short changes of
  // direction should shorten the next stride, not freeze the swinging leg.
  // A planted foot near its reach limit still has priority over smoothing.
  const response = state.cadence ? 1 - Math.exp(-dt * (steps ? 16 : 9)) : 1;
  state.cadence += (natural - state.cadence) * response;
  const rate =
    natural <= 0.227
      ? 0
      : Math.min(
          1.566 - 0.387 * steps,
          Math.max(state.cadence, natural * 0.85, demand > natural ? demand : 0),
        );
  const drive = natural > 0.227 ? unit(speed / (length * natural)) : 0;
  state.drive += (drive - state.drive) * filter;
  const old = state.cycle;
  const beat = 1 + 0.018 * Math.sin(style.phase + old * style.tempo);
  if (rate > 0.227) {
    state.cycle += rate * dt * beat;
    state.settle = Math.ceil((state.cycle + 0.119) * 2) * 0.5 + 0.032;
  } else if (state.settle > old) {
    state.cycle = Math.min(state.settle, old + dt * 1.038);
  }
  const activity = Math.max(
    speed / 0.93,
    angular * 0.26,
    state.cycle < state.settle && rate <= 0.227 ? 0.44 : 0,
  );
  state.effort += (unit(activity) - state.effort) * filter;
  if (speed > 0.05) {
    const step = length / distance;
    state.dx += (dx * step - state.dx) * filter;
    state.dz += (dz * step - state.dz) * filter;
  }
  for (const side of [1, -1]) {
    const f = timing(state.cycle, side, style);
    if (Math.floor(f) === Math.floor(timing(old, side, style))) continue;
    const plan = state.target;
    let contact: Contact;
    if (plan?.side === side) {
      contact = plan.foot;
      state.target = undefined;
    } else contact = landing(p, v.size, v.build, style, state, side, -fract(f));
    if (side > 0) state.left = contact;
    else state.right = contact;
  }
  if (steps) planStep(p, v, style, state);
}

// A shoe's reference point is the centre of the sole, before rolling.
// Positive pitch lifts the heel around the toe. Negative pitch lifts the
// toe around the heel. The planted edge stays fixed in world coordinates.
export function stride(
  p: Walker,
  side: number,
  cycle: number,
  length: number,
  size: number,
  build: number,
  effort: number,
  style: Style,
) {
  const state = p.feet;
  const drive = state?.drive ?? effort;
  const f = fract(timing(cycle, side, style));
  const sprint = state?.sprint ?? 0;
  const support = style.support * (1 - sprint) + 0.413 * sprint;
  const swing = Math.max(0, (f - support) / (1 - support));
  const through = ease(swing);
  const arc = Math.sin(swing * Math.PI);
  const recover = arc * arc * (1.62 - 0.62 * arc);
  const heel = 1 - ease(unit(f / 0.108));
  const toe = ease(unit((f - support + 0.136) / 0.136));
  const roll =
    swing > 0
      ? style.toe * (1 - ease(unit((swing - 0.112) / 0.51))) -
        style.heel * ease(unit((swing - 0.49) / 0.43))
      : style.toe * toe - style.heel * heel;
  let x = side * (style.track + (1 - drive) * 0.025);
  let z = (style.lead - f + through) * length * drive;
  let yaw = -style.splay * side;
  let level: number | undefined;
  if (state) {
    const a = Math.cos(p.yaw),
      b = Math.sin(p.yaw);
    const anchor = side > 0 ? state.left : state.right;
    let contact = anchor;
    if (swing > 0) {
      const plan = state.target;
      if (plan?.side === side) {
        // On the way up, clear the riser before advancing the toe. On
        // the way down, pass the edge before lowering the trailing heel.
        const climb = clip((plan.to - plan.from) / 0.148, -1, 1);
        const air = ease(
          unit((swing - Math.max(0, climb) * 0.294) / (1 - Math.abs(climb) * 0.294)),
        );
        const vertical = ease(
          unit((swing + Math.min(0, climb) * 0.35) / (1 - Math.abs(climb) * 0.35)),
        );
        level = plan.from + (plan.to - plan.from) * vertical;
        contact = {
          x: anchor.x + (plan.foot.x - anchor.x) * air,
          z: anchor.z + (plan.foot.z - anchor.z) * air,
          yaw: anchor.yaw + wrap(plan.foot.yaw - anchor.yaw) * through,
        };
        const other = side > 0 ? state.right : state.left;
        const shift =
          clearance(contact.x - other.x, contact.z - other.z, a, b, side, size, build) *
          ease(unit(swing * 4)) *
          ease(unit((1 - swing) * 4));
        contact.x += b * shift;
        contact.z -= a * shift;
      } else contact = landing(p, size, build, style, state, side, 1 - f, swing);
    }
    const dx = contact.x - p.x,
      dz = contact.z - p.z;
    yaw = wrap(contact.yaw - p.yaw);
    x = (dx * b - dz * a) / (size * build);
    z = (dx * a + dz * b) / size;
  }
  x += side * style.arc * recover * effort;
  return {
    x,
    z,
    yaw,
    swing,
    level,
    pitch: roll * drive,
    lift:
      (style.lift + 0.073 * sprint + (level === undefined ? 0 : 0.043)) *
      recover *
      (1.24 - 0.51 * swing + (1 - (state?.steps ?? 0)) * (1 - sprint) * 1.6 * (1 - swing) ** 2) *
      effort,
  };
}

// The shoulder leads, elbow follows and wrist catches up last. A carried
// load damps just the arm supporting it. No shared clock for idle gestures.
export function armPose(
  style: Style,
  phase: number,
  side: number,
  drive: number,
  effort: number,
  turn: number,
  sway: number,
  amplitude: number,
  bend: number,
  load: number,
) {
  const lag = phase - style.drag - 0.016 * (1 - drive);
  const lead = -side * Math.cos(tau * lag);
  const trail = -side * Math.cos(tau * (lag - 0.056));
  const flick = -side * Math.sin(tau * (lag - 0.112));
  const walking = drive * 0.74 + effort * 0.26;
  const power = amplitude * style.reach * (1 + style.bias * side + 0.055 * sway) * load;
  const arc = walking * power * (lead + 0.091 * Math.sin(2 * tau * lag + style.phase));
  const rest = (1 - effort) * (0.024 * side + 0.066 * sway);
  const turnOut = clip(turn * 0.046 * side, -0.14, 0.14);
  return {
    swing: clip(arc - turnOut * load + rest, -1.32, 1.26),
    flex:
      bend +
      style.elbow * load +
      style.loose *
        load *
        (walking * (0.103 * trail + 0.072 * flick) + (1 - effort) * (0.076 + 0.087 * sway)),
    spread:
      style.carry * 0.56 +
      walking * (0.012 * lead * lead + 0.008 * trail) +
      Math.max(0, turnOut) * 0.23,
    wrist: style.loose * load * (0.174 * flick * walking + 0.041 * sway),
  };
}
