import { physicalPieces, avoidBuildings, rise } from './Walkways';
import { Tree, available, columns, origin, phase, spacing } from './Crops';
import { Save, currentTree } from './Orchard';
import { Grove, atPlot, scaffolds, siteAt, touchCrown, treeSize, trunkHeight } from './Botany';
import {
  V,
  View,
  add,
  along,
  angleDiff,
  axes,
  clamp,
  dot,
  len,
  mix,
  mul,
  pi,
  pointAt,
  project,
  rad,
  ray,
  smooth,
  sub,
  unit,
  up,
  zero,
} from './Geometry';
import { bowl, inside } from './Meadow';
import { Riding } from './Riding';
import { BoatPose, Crossing, moored, mooring, nearestLanding, seated } from './Boating';
import type { HerdLibrary } from './HerdRig';
import { pondCount } from './Husbandry';
import {
  Area,
  afloat,
  bankRadius,
  pond,
  bed,
  fieldEntry,
  gatePass,
  gateX,
  hut,
  inCabin,
  onPasture,
  shore,
  west,
} from './Paths';
import { Walker } from './Walker';

export function nearestPlot(p: V, size: number) {
  const col = (origin % columns) + Math.round(p[0] / spacing);
  const row = Math.floor(origin / columns) + Math.round(p[2] / spacing);
  return col < 0 || col >= columns || row < 0 || row * columns >= size ? -1 : row * columns + col;
}
export function freePoint(p: V, s: Save, radius: number, ignoreBowl = false) {
  let q = inside(p, s.plots.length, radius + 0.14);
  const i = nearestPlot(q, s.plots.length);
  const avoid = (o: V, r: number) => {
    const x = q[0] - o[0],
      z = q[2] - o[2],
      d = Math.hypot(x, z);
    if (d < r) q = [o[0] + (d ? x / d : 1) * r, q[1], o[2] + (d ? z / d : 0) * r];
  };
  if (s.plots[i]) avoid(atPlot(i), radius + 0.135);
  if (!ignoreBowl) avoid(bowl, radius + 0.155);
  return physicalPieces(s.lot).length
    ? inside(avoidBuildings(q, physicalPieces(s.lot), radius), s.plots.length, radius + 0.14)
    : q;
}
// Anchors live in unscaled tree coordinates so growth cannot move them off screen.
type Anchor = {
  point: V;
  azimuth: number;
  pitch: number;
  min: number;
  site: number;
  stage: number;
};
export type Watch = {
  pos: V;
  size: number;
  head: number;
  yaw: number;
  sleeping: number;
  face: V;
  drinking: number;
  retrieving: number;
  mouth: V;
};
const start: V = [0, 0, 7.74];
export class CameraRig {
  constructor(
    private grove?: Grove,
    private herd?: HerdLibrary,
  ) {}
  explore = false;
  area: Area = 'orchard';
  lowView = false;
  boat = false;
  boatThird = false;
  boatPhase = 0;
  handsBusy = false;
  boatYaw = moored;
  private berth = moored;
  boatSpeed = 0;
  private boatTurn = 0;
  private sailSpeed = 0;
  private bob = 0;
  private crossing?: Crossing;
  get transferring() {
    return !!this.crossing;
  }
  get vessel(): BoatPose {
    return (
      this.crossing?.pose ?? {
        pos: this.boat ? this.feet : mooring(this.berth).deck,
        yaw: this.boat ? this.boatYaw : this.berth,
        seated: this.boat ? 1 : 0,
        power: this.boat ? this.boatSpeed : 0,
        phase: this.boatPhase,
        turn: this.boatTurn,
        bob: this.bob,
      }
    );
  }
  lying = false;
  sitting = false;
  rest = 0;
  private breath = 0;
  private savedWalk?: { feet: V; yaw: number; pitch: number };
  private homePoint?: { feet: V; yaw: number; pitch: number };
  avoidHerd?: (p: V, r: number) => V;
  private footpoint(p: V, s: Save, r: number, lean = false): V {
    if (!this.explore) return freePoint(p, s, r, lean);
    if (this.area === 'cabin') return inCabin(p, r);
    if (this.boat) return afloat(p);
    if (gatePass(p, r)) return p;
    if (west(p)) {
      const q = onPasture(p, r);
      return this.avoidHerd ? onPasture(this.avoidHerd(q, r), r) : q;
    }
    if (Math.abs(p[0] - hut[0]) < 1.42 - r && p[2] < hut[2] + 7.5)
      return [p[0], p[1], Math.max(p[2], hut[2] + 3.18 + r)];
    return freePoint(p, s, r, lean);
  }
  place(area: Area, p: V, yaw: number, pitch: number) {
    this.sitting = false;
    this.back(true);
    this.area = area;
    this.feet = [...p];
    this.yaw = yaw;
    this.pitch = pitch;
    this.lowView = this.boat = this.boatThird = this.lying = false;
    this.rest = this.boatSpeed = this.boatTurn = this.sailSpeed = 0;
    this.crossing = undefined;
    this.savedWalk = undefined;
  }
  visit(area: Area) {
    if (area !== 'orchard' && this.area === 'orchard')
      this.homePoint = { feet: [...this.feet], yaw: this.yaw, pitch: this.pitch };
    this.mount = undefined;
    if (area === 'cabin') this.place(area, add(hut, [-0.83, 0, -1.84]), 2.28, -0.208);
    else if (area === 'pond') {
      this.berth = moored;
      this.place(area, shore, -moored + 0.22, -0.548);
    } else if (area === 'pasture') this.place(area, fieldEntry, -0.775, -0.238);
    else {
      const p = this.homePoint;
      this.place('orchard', p?.feet ?? start, p?.yaw ?? 0, p?.pitch ?? -0.038);
      this.homePoint = undefined;
    }
  }
  setBoat(on: boolean, reduced = false) {
    if (this.area !== 'pond' || this.crossing || on === this.boat) return;
    const initial = this.vessel;
    // The walk onto land starts at the seat, never at the orbiting camera.
    const from = this.boatThird
      ? {
          ...this.view,
          eye: seated(initial.pos, initial.yaw, initial.bob),
          yaw: -initial.yaw,
          pitch: -0.408,
        }
      : this.view;
    this.berth =
      on && len(sub(this.feet, mooring(this.berth).shore)) < 3.45
        ? this.berth
        : nearestLanding(this.feet);
    const landing = mooring(this.berth);
    this.place(
      'pond',
      on ? landing.deck : landing.shore,
      on ? -this.berth : -this.berth + 0.22,
      on ? -0.408 : -0.548,
    );
    this.boat = on;
    this.boatYaw = this.berth;
    this.boatPhase = 0;
    if (!reduced) this.crossing = new Crossing(on, from, initial, this.berth);
  }
  switchBoatView() {
    if (!this.boat || this.crossing) return;
    this.boatThird = !this.boatThird;
    this.zoom = 1;
    this.pitch = this.boatThird ? -0.56 : -0.408;
    if (!this.walking) this.yaw = -this.boatYaw;
  }
  lie(reduced: boolean) {
    if (this.area !== 'cabin') return;
    this.stop();
    this.zoom = 1;
    this.lying = !this.lying;
    if (this.lying) {
      this.savedWalk = { feet: this.feet, yaw: this.yaw, pitch: this.pitch };
      this.feet = add(bed, [0, 0, -0.838]);
      this.yaw = pi;
      this.pitch = -0.101;
    } else if (this.savedWalk) {
      Object.assign(this, this.savedWalk);
      this.savedWalk = undefined;
    }
    if (reduced) this.rest = this.lying ? 1 : 0;
    this.transition(reduced, 0.92);
  }
  switchRide() {
    const mount = this.mount;
    if (!mount) return;
    mount.switchView();
    this.zoom = 1;
    this.pitch = mount.third ? -0.279 : mount.povPitch;
    if (!mount.third) this.yaw = pi - mount.facing;
  }
  feet: V = [...start];
  yaw = 0;
  pitch = -0.038;
  zoom = 1;
  keys = new Set<string>();
  stick = [0, 0];
  walking = false;
  waypoint: V | null = null;
  mode: 'walk' | 'tree' | 'pet' = 'walk';
  watching = -1;
  width = 390;
  height = 844;
  view: View = {
    eye: [0, 1.55, start[2]],
    yaw: 0,
    pitch: 0,
    width: 390,
    height: 844,
    fov: pi * 0.36,
  };
  focus = 0;
  subject?: V;
  anchor?: Anchor;
  private azimuth = 0;
  private elevation = 0;
  private offset: V = zero;
  mount?: Riding;
  ride(animal: number, s: Save) {
    this.back(true);
    this.lowView = this.boat = this.boatThird = false;
    this.mount = new Riding(
      animal,
      this.yaw,
      this.herd?.create(animal - pondCount),
      s.outfit,
      this.herd?.hand,
    );
    this.feet = this.footpoint(this.feet, s, this.mount.radius);
    this.pitch = this.mount.povPitch;
  }
  dismount(reduced: boolean) {
    this.mount = undefined;
    this.pitch = -0.038;
    this.back(reduced);
  }
  readonly walker = new Walker();
  get stride() {
    return this.mount?.stride ?? this.walker.stride;
  }
  sensitivity = 1;
  private petYaw = 0;
  private motion?: { from: View; time: number; duration: number; orbit: boolean };
  private maxZoom = 80;
  get turning() {
    return !!this.motion || this.transferring;
  }
  private transition(reduced: boolean, duration = 0.34, orbit = false) {
    this.motion = reduced
      ? undefined
      : { from: this.view, time: 0, duration: duration / this.sensitivity, orbit };
  }
  private get fov() {
    return clamp(pi * 0.36 * Math.sqrt(this.height / this.width / 1.74), 0.93, 1.33);
  }
  private distance(t: Tree, now: number) {
    const h = trunkHeight(t, now);
    const w = phase(t, now) < 2 ? 0.62 : 2.92 * treeSize(t, now);
    return Math.max(h / 0.72, (w * this.height) / this.width / 0.94) / (2 * Math.tan(this.fov / 2));
  }
  stop() {
    this.stick = [0, 0];
    this.keys.clear();
    this.waypoint = null;
    this.walking = false;
    this.walker.reset();
  }
  reset() {
    this.sitting = false;
    this.area = 'orchard';
    this.berth = moored;
    this.homePoint = this.savedWalk = undefined;
    this.lowView = this.boat = this.boatThird = this.lying = false;
    this.rest = this.boatSpeed = this.boatTurn = this.sailSpeed = 0;
    this.crossing = undefined;
    this.mount = undefined;
    this.stop();
    this.mode = 'walk';
    this.watching = -1;
    this.yaw = 0;
    this.pitch = -0.038;
    this.feet = [...start];
    this.zoom = 1;
    this.anchor = undefined;
    this.motion = undefined;
    this.offset = zero;
  }
  enter(s: Save) {
    this.reset();
    // Once the aisle behind the starter tree is planted, enter on the path.
    if (s.plots[origin + columns] || s.plots[origin + columns * 2]) {
      this.feet = [spacing / 2, 0, 7.5];
      this.yaw = -0.217;
    }
  }
  back(reduced: boolean) {
    this.crossing = undefined;
    this.stop();
    this.mode = 'walk';
    this.watching = -1;
    this.anchor = undefined;
    this.zoom = 1;
    this.offset = zero;
    this.transition(reduced);
  }
  goTo(i: number, s: Save) {
    this.area = 'orchard';
    this.mount = undefined;
    this.boat = this.boatThird = false;
    this.crossing = undefined;
    this.stop();
    this.mode = 'walk';
    this.zoom = 1;
    this.anchor = undefined;
    const p = atPlot(i);
    const options = [rad(0.41, 4.15), rad(-0.41, 4.15), rad(pi - 0.43, 4.15), rad(0.67, 3.4)];
    let best = Infinity;
    for (const v of options) {
      const goal = add(p, v),
        q = freePoint(goal, s, 0.245);
      const score = len(sub(q, goal)) * 3 + len(sub(q, this.feet)) * 0.001;
      if (score < best) {
        this.feet = q;
        best = score;
      }
    }
    this.yaw = pointAt(this.feet, p).yaw;
    this.pitch = -0.055;
    this.motion = undefined;
  }
  tree(s: Save, reduced: boolean) {
    const target = atPlot(s.tree);
    this.stop();
    this.mode = 'tree';
    this.watching = -1;
    this.azimuth = Math.atan2(this.feet[0] - target[0], this.feet[2] - target[2]);
    const stage = phase(currentTree(s), s.now);
    this.elevation = stage === 0 ? 0.738 : stage === 1 ? 0.49 : stage === 2 ? 0.236 : 0.048;
    this.anchor = undefined;
    this.zoom = 1;
    this.offset = zero;
    this.transition(reduced);
  }
  watch(id: number, yaw: number, reduced: boolean) {
    this.stop();
    this.mode = 'pet';
    this.watching = id;
    this.zoom = 1;
    this.anchor = undefined;
    this.petYaw = yaw;
    this.azimuth = 0.68;
    this.elevation = 0.27;
    this.transition(reduced, 0.44);
  }
  rotate(dx: number, dy: number, twist = 0) {
    this.motion = undefined;
    const sensitivity = clamp(this.width / 390, 1, 2.1) / this.sensitivity;
    if (this.mode === 'walk') {
      this.yaw += (twist * this.sensitivity - (dx * 0.0067) / sensitivity) / this.zoom;
      this.tilt((dy * 0.0058 * this.sensitivity) / this.zoom);
    } else {
      this.azimuth += (dx * 0.011) / sensitivity - twist * this.sensitivity;
      this.elevation = clamp(this.elevation + dy * 0.007 * this.sensitivity, -0.63, 1.34);
    }
  }
  pan(dx: number, dy: number) {
    if (this.mode !== 'tree') return;
    const { right, top, focal } = axes(this.view);
    const scale = (this.focus || 1.3) / focal;
    this.offset = along(along(this.offset, right, -dx * scale), top, dy * scale);
    if (len(this.offset) > 1.22) this.offset = mul(unit(this.offset), 1.22);
  }
  point(s: Save, x: number, y: number) {
    if (this.mode !== 'walk') return;
    const d = ray(this.view, x, y);
    if (d[1] > -0.038) return;
    const p = along(this.view.eye, d, -this.view.eye[1] / d[1]);
    if (!this.lying && !this.sitting)
      this.waypoint = this.footpoint(p, s, this.mount?.radius ?? 0.39);
  }
  private pickAnchor(s: Save, i: number): Anchor {
    const t = currentTree(s),
      stage = phase(t, s.now);
    const layout = scaffolds(t),
      site = layout.sites[i];
    const arm = layout.arms[t.kind === 4 ? [0, 2, 3, 5, 8, 9][i >> 1] : i];
    const bud = add(
      along(site.spur ? site.attach : mix(arm.bend, arm.tip, 0.91), up, 0.043),
      rad(arm.angle, 0.026),
    );
    return {
      point: stage === 2 ? arm.tip : stage === 3 || stage === 4 ? bud : site.center,
      azimuth: site.angle,
      pitch: 0.047,
      min: stage <= 4 ? 0.042 : Math.max(0.036, site.radius * 2.74),
      site: i,
      stage,
    };
  }
  seek(s: Save, index: number | undefined, reduced: boolean) {
    const t = currentTree(s),
      stage = phase(t, s.now);
    if (this.mode !== 'tree') this.tree(s, true);
    if (stage < 2) {
      this.zoom = stage === 0 ? 2.6 : 1.8;
      this.elevation = stage === 0 ? 0.81 : 0.435;
      this.transition(reduced);
      return;
    }
    if (index === undefined) {
      const mask = available(t, s.now) || ~t.picked & 4095 || 4095;
      const last = this.anchor?.site ?? -1;
      for (let j = 1; j <= 12; j++) {
        const pos = (last + j) % 12;
        if (mask & (1 << pos)) {
          index = pos;
          break;
        }
      }
    }
    this.anchor = this.pickAnchor(s, index ?? 0);
    this.azimuth = this.anchor.azimuth;
    this.elevation = this.anchor.pitch;
    this.offset = zero;
    const range =
      (stage === 6 || stage === 5
        ? this.anchor.min * (t.kind === 4 ? 4.6 : 3.74)
        : stage === 2
          ? 0.26
          : 0.143) * treeSize(t, s.now);
    this.zoom = Math.max(1.7, this.distance(t, s.now) / range);
    this.transition(reduced, 0.48, true);
  }
  insect(s: Save, grove: Grove, reduced: boolean) {
    const t = currentTree(s),
      bug = grove.nextLadybird(t, s.tree, s.now);
    if (!bug) return;
    const k = treeSize(t, s.now),
      d = sub(bug.eye, bug.look);
    const point = bug.look;
    this.azimuth = Math.atan2(d[0], d[2]);
    this.elevation = Math.asin(d[1] / len(d));
    this.anchor = {
      point,
      azimuth: this.azimuth,
      pitch: this.elevation,
      min: 0.043,
      site: -1,
      stage: phase(t, s.now),
    };
    this.offset = zero;
    this.zoom = this.distance(t, s.now) / Math.max(0.045, len(d) * k);
    this.transition(reduced, 0.48, true);
  }
  zoomBy(s: Save, ratio: number, x = this.width / 2, y = this.height / 2) {
    this.motion = undefined;
    if (this.mode === 'pet') {
      this.zoom = clamp(this.zoom * ratio, 0.48, 3.6);
      return;
    }
    if (this.mode === 'walk') {
      this.zoom = clamp(this.zoom * ratio, 0.75, this.boatThird ? 1.85 : 5);
      return;
    }
    const t = currentTree(s),
      home = this.distance(t, s.now);
    if (!this.anchor && ratio > 1 && phase(t, s.now) > 1) {
      let nearest = Infinity;
      const layout = scaffolds(t);
      for (let i = 0; i < 12; i++) {
        const f = siteAt(t, s.tree, i, s.now, layout),
          pt = project(this.view, f.center);
        const penalty = dot(rad(f.angle), rad(this.azimuth)) < 0 ? 180 : 0;
        const v =
          Math.hypot(pt.x - x, pt.y - y) + penalty + pt.z * 3 + (t.picked & (1 << i) ? 99 : 0);
        if (pt.z > 0 && v < nearest) {
          nearest = v;
          this.anchor = this.pickAnchor(s, i);
        }
      }
      if (this.grove && nearest > 21) {
        const k = treeSize(t, s.now);
        const local = mul(sub(this.view.eye, atPlot(s.tree)), 1 / k);
        const meshes = this.grove.tree(t, s.tree, 0, s.now).crown.mesh;
        const hit = touchCrown(meshes, local, ray(this.view, x, y));
        if (hit)
          this.anchor = {
            point: hit,
            azimuth: this.azimuth,
            pitch: this.elevation,
            min: 0.035,
            site: -2,
            stage: phase(t, s.now),
          };
      }
    }
    const near = Math.max(0.031, (this.anchor?.min ?? 0.043) * treeSize(t, s.now));
    this.maxZoom = Math.max(2, Math.min(170, home / near));
    this.zoom = clamp(this.zoom * ratio, 1, this.maxZoom);
    if (this.zoom === 1) {
      this.anchor = undefined;
      this.offset = zero;
    }
  }
  resetZoom(reduced: boolean) {
    this.zoom = 1;
    this.offset = zero;
    this.anchor = undefined;
    this.elevation = 0.065;
    this.transition(reduced, 0.39, true);
  }
  private tilt(angle: number) {
    this.pitch = clamp(this.pitch + angle, -1.49, 1.54);
  }
  private walk(s: Save, dt: number, reduced: boolean) {
    if (this.area === 'pond') {
      this.breath += dt * 1.86;
      this.bob = reduced
        ? 0
        : 0.011 * Math.sin(this.breath) + 0.012 * this.boatSpeed * Math.cos(2 * this.boatPhase);
    }
    if (this.crossing) dt = 0;
    const key = (...keys: string[]) => Number(keys.some((v) => this.keys.has(v)));
    const axis = (n: number) => Math.sign(n) * clamp((Math.abs(n) - 0.14) / 0.86);
    // Separate movement and look axes. Looking around never changes a
    // destination or causes a step, even when the view points straight up.
    const steer = key('KeyE', 'ArrowRight', 'KeyL') - key('KeyQ', 'ArrowLeft', 'KeyJ');
    const tilt = key('KeyI') - key('KeyK');
    const angular = (dt * this.sensitivity) / this.zoom;
    this.yaw += clamp(steer, -1, 1) * angular * 2.04;
    this.tilt(clamp(tilt, -1, 1) * angular * 1.43);
    const x = axis(this.stick[0]) + key('KeyD') - key('KeyA'),
      y = axis(this.stick[1]) + key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp');
    if (x || y) this.waypoint = null;
    let v: V = [
      x * Math.cos(this.yaw) - y * Math.sin(this.yaw),
      0,
      x * Math.sin(this.yaw) + y * Math.cos(this.yaw),
    ];
    const fast = !!key('ShiftLeft', 'ShiftRight');
    const pace =
      this.lying || this.sitting
        ? 0
        : this.boat
          ? 1.93
          : (this.mount?.pace(fast) ?? (this.area === 'cabin' ? 1.02 : fast ? 2.57 : 1.52));
    const radius = this.mount?.radius ?? 0.29;
    let speed =
      Math.min(len(v), 1) * pace * (1 - (0.32 * Math.abs(x)) / (len(v) || 1) - 0.21 * clamp(y));
    if (this.waypoint) {
      v = sub(this.waypoint, this.feet);
      speed = Math.min(this.mount || this.area !== 'orchard' ? pace : 1.61, len(v) * 4.4);
      if (len(v) < 0.077) {
        this.waypoint = null;
        speed = 0;
      }
    }
    if (this.boat) {
      // Let the boat coast while the right hand is off its oar.
      if (this.handsBusy) speed = 0;
      const effort = clamp(speed / pace);
      let turn = 0,
        sign = 1;
      if (effort > 0.031) {
        const towards = Math.atan2(-v[0], -v[2]);
        let diff = angleDiff(this.boatYaw, towards);
        if (Math.abs(diff) > 2.05) {
          sign = -1;
          diff = angleDiff(this.boatYaw, towards + pi);
        }
        turn = clamp(diff * 2.22, -1, 1);
        this.boatYaw += turn * dt * 1.59;
        speed *= Math.max(0, Math.cos(diff));
      }
      this.boatTurn += (turn - this.boatTurn) * (1 - Math.exp(-dt * 6));
      this.boatSpeed += (effort - this.boatSpeed) * (1 - Math.exp(-dt * (effort ? 5.1 : 3.4)));
      // One catch and one recovery per stroke. Power builds during the
      // submerged half, inertia carries the hull while the blade is clear.
      if (this.boatSpeed > 0.006)
        this.boatPhase += dt * sign * (3.46 + 1.13 * effort) * smooth(this.boatSpeed * 4);
      const drive = sign * speed * (1 + 0.44 * Math.sin(this.boatPhase));
      this.sailSpeed += (drive - this.sailSpeed) * (1 - Math.exp(-dt * (effort ? 3.48 : 2.32)));
      v = rad(this.boatYaw, this.sailSpeed < 0 ? 1 : -1);
      speed = Math.abs(this.sailSpeed);
    }
    const before = this.feet;
    if (speed > (this.boat ? 0.006 : 0.06) && dt > 0) {
      const next = along(this.feet, unit(v), speed * dt);
      const p = this.footpoint(next, s, radius);
      if (this.waypoint && len(sub(p, next)) > 0.001) {
        // Slide around a trunk even on a perfectly head-on approach.
        const tangent = unit([v[2], 0, -v[0]]);
        this.feet = this.footpoint(along(p, tangent, Math.min(0.081, speed * dt)), s, radius);
      } else this.feet = p;
    }
    const delta = sub(this.feet, before);
    if (dt > 0) this.walking = len(delta) > 0.06 * dt;
    if (this.explore && this.area !== 'cabin' && len(delta) > 0.00001) {
      if (this.feet[0] < gateX - 0.14) {
        if (this.area === 'orchard') this.homePoint = undefined;
        if (this.feet[2] > 0.95 || len(sub(this.feet, pond)) < bankRadius + 1.29)
          this.area = 'pond';
        else if (this.feet[2] < 0.38 || this.area === 'orchard') this.area = 'pasture';
      } else if (this.feet[0] > gateX + 0.14) this.area = 'orchard';
    }
    if (this.area === 'cabin') {
      this.breath += 1.62 * dt;
      this.rest = clamp(this.rest + (this.lying ? 1 : -1) * dt * 1.18);
      if (this.lying)
        return add(this.feet, [0, 1.079 + (reduced ? 0 : 0.005 * Math.sin(this.breath)), 0]);
    }
    if (this.boat) return seated(this.feet, this.boatYaw, this.bob);
    if (this.sitting) return add(this.feet, [0, 1.22 + rise(physicalPieces(s.lot), this.feet), 0]);
    if (this.mount) return this.mount.step(this.feet, this.yaw, delta, dt, reduced);
    const eye = this.walker.step(this.feet, this.yaw, delta, dt, reduced);
    if (this.area === 'orchard') eye[1] += rise(physicalPieces(s.lot), this.feet);
    if (this.area === 'orchard') this.lowView = false;
    if (this.lowView) eye[1] -= 0.89;
    return eye;
  }
  update(s: Save, dt: number, reduced: boolean, pet?: Watch, preview = false): void {
    const t = currentTree(s),
      p = phase(t, s.now);
    const v: View = {
      width: this.width,
      height: this.height,
      fov: this.fov,
      eye: zero,
      yaw: 0,
      pitch: 0,
    };
    this.focus = 0;
    let pivot: V | undefined,
      distance = 0,
      elevation = this.elevation,
      angle = this.azimuth;
    if (this.mode === 'walk' && !preview) {
      v.fov = 2 * Math.atan(Math.tan(v.fov / 2) / this.zoom);
      v.eye = this.walk(s, dt, reduced);
      // Lean over the boots without pushing the eye through a nearby trunk.
      const lean =
        this.mount || this.boat || this.lying || this.sitting
          ? 0
          : 0.305 * smooth((-this.pitch - 0.54) / 0.95);
      if (lean) {
        const p = this.footpoint(add(v.eye, rad(-this.yaw, -lean)), s, 0.19, true);
        v.eye = [p[0], v.eye[1], p[2]];
      }
      if (this.lying) this.pitch = clamp(this.pitch, -0.51, 1.54);
      if (this.boatThird) {
        this.pitch = clamp(this.pitch, -1.22, -0.11);
        v.fov = this.fov;
      } else if (this.boat) {
        this.pitch = clamp(this.pitch, -1.23, 1.23);
        // Turn from the waist to look over a gunwale. Keep the neck
        // ahead of the shoulder instead of looking through a loose sleeve.
        const side = smooth(Math.abs(angleDiff(-this.boatYaw, this.yaw)) / 1.045);
        const dip = smooth((-this.pitch - 0.408) / 0.62);
        v.eye = add(v.eye, rad(-this.yaw, -0.124 * dip - side * (0.188 + 0.073 * dip)));
      }
      if (this.mount)
        this.pitch = this.mount.third
          ? clamp(this.pitch, -1.05, 0.043)
          : clamp(this.pitch, -0.85, 1.17);
      v.pitch = this.pitch;
      v.yaw = this.yaw;
      if (this.boatThird) {
        // Look over the starboard quarter so the hat doesn't hide the throw.
        // This offset is visual only: switching cameras never steers the hull.
        v.yaw -= 0.76;
        const span = Math.tan(v.fov / 2) * Math.min(1, v.width / v.height);
        const range = Math.max(4.25, 2.26 / span) / this.zoom;
        const target = add(this.feet, [0, 0.45, 0]);
        v.eye = add(target, rad(-v.yaw, range * Math.cos(v.pitch), -range * Math.sin(v.pitch)));
      }
      if (this.mount?.third) {
        v.fov = this.fov;
        this.mount.chase(v, this.zoom);
      }
    } else if (this.mode === 'tree' && !preview) {
      const base = trunkHeight(t, s.now),
        center = along(atPlot(s.tree), up, p === 0 ? 0.037 : base * 0.51);
      const factor = smooth((this.zoom - 1) / 1.44);
      const size = treeSize(t, s.now);
      if (this.anchor && this.anchor.site >= 0 && p !== this.anchor.stage) {
        const site = this.anchor.site;
        this.anchor = this.pickAnchor(s, site);
        this.zoom = Math.min(
          this.zoom,
          this.distance(t, s.now) / Math.max(0.031, this.anchor.min * size),
        );
        this.transition(reduced, 0.36);
      }
      pivot = this.anchor
        ? mix(center, along(atPlot(s.tree), this.anchor.point, size), factor)
        : center;
      pivot = add(pivot, this.offset);
      pivot[1] = Math.max(0.043, pivot[1]);
      distance = this.distance(t, s.now) / this.zoom;
      distance = Math.max(0.031, (this.anchor?.min ?? 0.046) * size, distance);
      if (distance < 2.9) this.focus = distance;
    } else if (pet) {
      const delta = angleDiff(this.petYaw, pet.yaw);
      this.petYaw += reduced
        ? delta
        : clamp(
            delta * Math.min(1, dt * 2.1 * this.sensitivity),
            -dt * 1.26 * this.sensitivity,
            dt * 1.26 * this.sensitivity,
          );
      angle = (preview ? pet.yaw : this.petYaw) + this.azimuth;
      const size = pet.size * (1 + 0.115 * pet.retrieving);
      const high = clamp((this.zoom - 1) / 1.17);
      const body = along(
        pet.pos,
        up,
        pet.head * (0.455 - 0.23 * pet.sleeping - 0.14 * pet.drinking),
      );
      const detail = pet.drinking ? mix(pet.face, bowl, 0.42 * pet.drinking) : pet.face;
      pivot = mix(body, detail, smooth(high) + 0.14 * pet.drinking * (1 - smooth(high)));
      // Keep the muzzle in frame through the turn back to the owner.
      pivot = mix(pivot, pet.mouth, pet.retrieving * (0.39 + 0.61 * smooth(high)));
      // Short portraits have a narrower vertical lens and two rows of
      // commands below the feet. Reserve their space through the first
      // zoom stop. Deeper zoom still moves in on the muzzle and eyes.
      let range = clamp((this.height / this.width) * 0.91, 1.3, 2.2);
      if (!preview) {
        const sideButtons = this.width >= 800;
        const portrait = 1 - smooth((this.zoom - 1.7) / 0.89);
        const step = clamp((this.zoom - 1) / 0.65);
        const span =
          (sideButtons ? 1.91 * (0.68 + 0.32 * step) : 2.7 * (0.8 + 0.2 * step)) * portrait;
        range = Math.max(range, span / (2 * Math.tan(v.fov / 2)));
        const lower = sideButtons ? 0.032 : 0.19 * clamp((862 - this.height) / 134);
        const free = (1 - pet.retrieving) * (1 - pet.drinking) * (1 - pet.sleeping);
        pivot = along(pivot, up, -pet.head * lower * smooth(step) * portrait * free);
      }
      distance = (size * range) / this.zoom;
      elevation = clamp(this.elevation + 0.135 * pet.sleeping + 0.18 * pet.drinking, 0.024, 1.21);
      this.focus = distance * (0.9 + 0.093 * high);
    } else {
      this.mode = 'walk';
      return this.update(s, 0, reduced);
    }
    this.subject = pivot;
    if (pivot) {
      const min = Math.asin(clamp((0.055 - pivot[1]) / distance, -1, 1));
      elevation = Math.max(elevation, min);
      v.eye = add(
        pivot,
        rad(angle, distance * Math.cos(elevation), distance * Math.sin(elevation)),
      );
      v.yaw = -angle;
      v.pitch = -elevation;
    }
    if (this.motion) {
      this.motion.time += dt;
      const { time, duration, from } = this.motion;
      const f = smooth(time / duration);
      if (this.motion.orbit) {
        // Retreat around the outside of the crown when changing branches.
        // Linear eye interpolation would fly right through the trunk.
        const base = atPlot(s.tree),
          a = sub(from.eye, base),
          b = sub(v.eye, base);
        const start = Math.atan2(a[0], a[2]);
        const angle = start + angleDiff(start, Math.atan2(b[0], b[2])) * f;
        const travel = Math.hypot(a[0] - b[0], a[2] - b[2]);
        const back = 4 * f * (1 - f) * Math.min(0.54 * treeSize(t, s.now), travel * 0.37);
        const radius = (1 - f) * Math.hypot(a[0], a[2]) + f * Math.hypot(b[0], b[2]) + back;
        v.eye = add(base, rad(angle, radius, a[1] * (1 - f) + b[1] * f));
      } else v.eye = mix(from.eye, v.eye, f);
      v.yaw = from.yaw + angleDiff(from.yaw, v.yaw) * f;
      v.pitch = from.pitch + (v.pitch - from.pitch) * f;
      v.fov = from.fov + (v.fov - from.fov) * f;
      if (f < 0.9) this.focus = 0;
      if (f >= 1) this.motion = undefined;
    }
    if (this.crossing?.update(v, dt, this.bob)) this.crossing = undefined;
    this.view = v;
  }
}
