import { bankRadius, deck, dockAngle, pond } from './Paths';
import { bank } from './Bank';
import { pasture } from './Pasture';
import type { CameraRig } from './Camera';
import { HerdLibrary } from './HerdRig';
import { Grazing } from './Grazing';
import { bottom, pool, Shoal, fishCount, inhabitant, species } from './Pond';
import { skiff } from './Skiff';
import { Posed, Rowing } from './Crew';
import { Wake } from './Wake';
import { seated } from './Boating';
import { Boots } from './Walker';
import { Feeding } from './Feeding';
import type { Save } from './Orchard';
import { residents, pondCount } from './Husbandry';
import {
  Shape,
  Surface,
  frustum,
  len,
  sub,
  woodUV,
  View,
  Geometry,
  V,
  add,
  all,
  gray,
  mix,
  instance,
  rad,
  rgb,
  turn,
  up,
  unit,
  pointAt,
  rot,
  smooth,
  clamp,
  cross,
  along,
} from './Geometry';

export function aquatic(id: number) {
  const g = new Shape('solid'),
    tail = new Shape('solid'),
    spec = residents[id];
  const body = rgb(spec.color),
    marks = rgb(spec.marks),
    ink = rgb(0x241f18);
  const shrimp = id >= 12,
    fancy = [3, 4, 11].includes(id);
  const size = shrimp ? 0.055 : fancy ? 0.113 : id === 5 || id === 6 ? 0.073 : 0.094;
  // Cross sections narrow to the caudal peduncle. Body markings follow the
  // skin so that the fish can turn without sliding through the pattern.
  const rings = shrimp ? 24 : 32;
  const width = (t: number) =>
    size *
    Math.pow(Math.sin(Math.PI * t), shrimp ? 0.54 : 0.365 + 0.196 * smooth((t - 0.16) / 0.37)) *
    (1.26 - 0.69 * t);
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    const r = width(t) * (shrimp ? (t < 0.44 ? 1.2 : j % 2 ? 0.87 : 0.99) : 1);
    for (let k = 0; k <= 14; k++) {
      const angle = (k * turn) / 14,
        x = Math.sin(angle),
        y = Math.cos(angle);
      const m =
        Math.sin(17 * t + 1.78 * x) +
        0.41 * Math.sin(38 * t - x * 5) +
        0.38 * Math.cos(17 * x + t * 6 + id);
      const back = 1 - 0.17 * Math.pow(y, 4);
      const c = shrimp
        ? mix(body, marks, (t > 0.39 && j % 2 === 1 ? 0.55 : 0.12) + 0.12 * Math.abs(x))
        : id === 4
          ? t < 0.27
            ? marks
            : body
          : id === 2 && m < -0.83
            ? ink
            : m > 0.47
              ? marks
              : body;
      const v = g.vertex(
        [r * x, r * y * 0.78 + (shrimp ? 0.022 * Math.sin(Math.PI * t) : 0), 0.31 - 0.62 * t],
        unit([x, y, 0.35 - t]),
        mix(c, rgb(0x305247), 1 - back),
        shrimp ? Surface.Carapace : Surface.Scales,
        k / 14,
        t,
      );
      if (k && j) g.panel(v - 16, v - 15, v - 1, v);
    }
  }
  // Thin arched webs. Ray length and the curve of the trailing margin
  // vary across each fin, including the two vertical caudal lobes.
  function fan(mesh: Shape, base: V, outer: V, tip: V) {
    const n = unit(cross(sub(outer, base), sub(tip, base)));
    const root = mesh.vertex(base, n, body, Surface.Fin, 0, 0);
    for (let ray = 0; ray <= 20; ray++) {
      const f = ray / 20;
      const bow = Math.sin(f * Math.PI);
      const edge = mix(outer, tip, f);
      edge[2] -= (shrimp ? 0.017 : mesh === tail ? 0.024 : 0.019) * bow + (ray % 2) * 0.002;
      const ridge = along(mix(base, edge, 0.57), n, 0.009 * bow);
      const rayColor = mix(marks, body, 0.6 + (ray % 2) * 0.19);
      const k = mesh.vertex(
        ridge,
        unit(along(n, sub(outer, tip), f - 0.5)),
        rayColor,
        Surface.Fin,
        f * 0.57,
        0.57,
      );
      mesh.vertex(edge, n, mix(rayColor, rgb(0xfff5dd), 0.13), Surface.Fin, f, 1);
      if (ray) {
        mesh.tri(root, k - 2, k);
        mesh.panel(k - 2, k - 1, k, k + 1);
      }
    }
  }
  for (const d of [-1, 1]) {
    const radius = width(0.158),
      orb = id === 3 ? 0.034 : shrimp ? 0.009 : 0.012;
    const eye: V = [d * radius * (shrimp ? 0.91 : 0.837), radius * 0.38, 0.212];
    g.globe(eye, gray(orb * 1.16), shrimp ? ink : rgb(0x9c7a49), 10, 6);
    g.globe(add(eye, [d * 0.32 * orb, 0.32 * orb, 0.29 * orb]), gray(orb * 0.918), ink, 10, 6);
    g.globe(
      add(eye, [d * 0.53 * orb, orb * 1.11, 0.6 * orb]),
      gray(orb * 0.186),
      rgb(0xfefadd),
      5,
      4,
    );
    const spread = shrimp ? 0.084 : fancy ? 0.135 : 0.093;
    if (shrimp || fancy)
      fan(
        tail,
        [0, 0.009, 0.035],
        [d * spread, shrimp ? 0.027 : 0.071, shrimp ? -0.058 : -0.315],
        [0, shrimp ? 0.015 : -0.039, shrimp ? -0.037 : -0.149],
      );
    else fan(tail, [0, 0, 0.045], [d * 0.039, d * 0.099, -0.157], [0, 0, -0.082]);
    if (shrimp) {
      fan(tail, [0, 0.016, 0.032], [d * 0.046, 0.02, -0.097], [0, 0.014, -0.074]);
      const shell = mix(body, marks, 0.52);
      // Jointed walking legs fan out from the thorax. Smaller swimmerets
      // fold back beneath the abdomen, clear of the flexible tail fan.
      for (let j = 0; j < 5; j++) {
        const z = 0.169 - j * 0.044;
        const reach = [0.083, 0.106, 0.114, 0.102, 0.094][j];
        const sweep = [0.129, 0.081, 0.013, -0.052, -0.102][j];
        const toe: V = [d * (reach - 0.024), -0.062, z + sweep];
        g.branch(
          [
            [d * 0.023, -0.006, z],
            [d * reach * 0.71, -0.008, z + sweep * 0.17],
            [d * reach, 0.009, z + sweep * 0.48],
            [d * reach * 0.93, -0.031, z + sweep * 0.78],
            toe,
          ],
          [0.007, 0.006, 0.005, 0.003, 0.0014],
          5,
          j === 0 ? marks : shell,
          all,
          Surface.Matte,
        );
        if (!j)
          for (const side of [-1, 1])
            g.rod(
              toe,
              add(toe, [side * 0.011, 0.006, 0.033]),
              0.006,
              0.001,
              shell,
              5,
              all,
              Surface.Matte,
            );
      }
      for (let j = 0; j < 4; j++) {
        const z = -0.026 - j * 0.041;
        const x = 0.052 - j * 0.004;
        fan(
          g,
          [d * 0.016, -0.009, z],
          [d * x, -0.025, z - 0.05],
          [d * (x + 0.02), -0.018, z - 0.041],
        );
      }
      for (const short of [false, true]) {
        const length = short ? 0.158 : id === 13 ? 0.455 : 0.356;
        const arc = Array.from({ length: 8 }, (_, j): V => {
          const t = j / 7;
          return [
            d * (0.03 + length * (short ? 0.18 : 0.51) * t ** 1.65),
            0.013 + 0.032 * Math.sin(t * 3.57),
            0.236 + length * t,
          ];
        });
        g.branch(
          arc,
          arc.map((_, i) => 0.0052 - 0.00066 * i),
          5,
          shell,
          all,
          Surface.Matte,
        );
      }
    } else {
      fan(
        g,
        [d * size * 0.72, -0.014, 0.134],
        [d * (size + 0.084), 0.018, 0.036],
        [d * (size + 0.022), -0.014, -0.036],
      );
      fan(
        g,
        [d * 0.04, -0.029, -0.062],
        [d * (size + 0.025), -0.016, -0.156],
        [d * 0.049, -0.024, -0.176],
      );
      if (id < 3)
        g.branch(
          [
            [d * 0.022, 0.001, 0.283],
            [d * 0.052, 0.01, 0.29],
            [d * 0.067, 0.002, 0.237],
          ],
          [0.003, 0.002, 0.0007],
          4,
          body,
          all,
          Surface.Matte,
        );
    }
  }
  if (!shrimp) {
    fan(g, [0, 0.017, 0.094], [0.008, size * 0.88 + 0.013, -0.031], [0, 0.03, -0.162]);
    const lip = mix(body, rgb(0xab533c), 0.53);
    g.globe([0, -0.004, 0.302], [0.022, 0.011, 0.017], lip, 12, 5);
    g.globe([0, -0.004, 0.313], [0.016, 0.005, 0.009], ink, 9, 5);
  }
  const shade = new Shape('shadow');
  shade.disk([0, 0, 0], size * 1.58, 0.435, 0.29);
  return [g.finish(), tail.finish(), shade.finish()];
}

// The reference mesh is shared within a species. Only the few swimmers
// near the lens need independent, reusable buffers for the travelling wave.
export class Spine {
  readonly mesh: Geometry;
  private sway = new Float32Array(65);
  private bend = new Float32Array(65);
  constructor(
    readonly rest: Geometry,
    private shrimp = false,
  ) {
    this.mesh = {
      ...rest,
      positions: rest.positions.slice(),
      normals: rest.normals.slice(),
      revision: 1,
    };
  }
  swim(phase: number, speed: number) {
    const { positions: p, normals: n } = this.rest;
    const reach = this.shrimp ? 0.012 + 0.021 * speed : 0.036 + 0.059 * speed;
    const feeler = this.shrimp ? 0.032 * Math.sin(phase * 0.67) : 0;
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const a = phase + 3.38 * (1 - t);
      this.sway[i] = reach * t * t * Math.sin(a);
      this.bend[i] = (reach * t * (2 * Math.sin(a) - 3.38 * t * Math.cos(a))) / 0.52;
    }
    for (let i = 0; i < p.length; i += 3) {
      const f = clamp((0.241 - p[i + 2]) / 0.52) * 64;
      const j = Math.min(63, Math.floor(f)),
        u = f - j;
      const dx = this.sway[j] * (1 - u) + this.sway[j + 1] * u;
      const slope = this.bend[j] * (1 - u) + this.bend[j + 1] * u;
      const norm = 1 / Math.sqrt(1 + slope * slope);
      this.mesh.positions[i] = dx + p[i] * norm;
      this.mesh.positions[i + 2] = p[i + 2] + p[i] * slope * norm;
      this.mesh.normals[i] = (n[i] - n[i + 2] * slope) * norm;
      this.mesh.normals[i + 2] = (n[i + 2] + n[i] * slope) * norm;
      if (this.shrimp && p[i + 2] > 0.285)
        this.mesh.positions[i] += feeler * smooth((p[i + 2] - 0.285) / 0.374);
    }
    this.mesh.revision++;
    return { x: this.sway[64], angle: -Math.atan(this.bend[64]) };
  }
}

// Keep each distant swimmer at its simulated position, but submit the
// whole school in one draw instead of three draws per fish. The fixed
// slots share a buffer across frames. Unused slots collapse to a point.
function distantShoal() {
  const shape = new Shape('solid');
  const slots = [0];
  for (let i = 0; i < fishCount; i++) {
    const id = species(i),
      spec = residents[id];
    const width = id >= 12 ? 0.055 : [3, 4, 11].includes(id) ? 0.113 : 0.085;
    shape.globe(
      [0, 0, 0],
      [width, width * 0.8, 0.31],
      rgb(spec.color),
      6,
      4,
      id >= 12 ? Surface.Carapace : Surface.Scales,
    );
    const tail = rgb(spec.marks);
    const tip = shape.vertex([0, 0, -0.19], up, tail, Surface.Fin);
    shape.vertex([-width, 0, -0.4], up, tail, Surface.Fin);
    shape.vertex([width, 0, -0.4], up, tail, Surface.Fin);
    shape.tri(tip, tip + 1, tip + 2);
    slots.push(shape.size);
  }
  return { body: new Posed(shape.finish()), slots };
}

function landing() {
  const g = new Shape('terrain');
  for (let i = 0; i < 9; i++) {
    const p: V = [1.427 + 0.146 * i, 0.133, 0];
    g.block(p, 0.132, 0.075, 1.68, woodUV, rgb(0xd7ac7a, 0.81 + (i % 4) * 0.06), Surface.Bark);
    for (const d of [-1, 1])
      g.globe(add(p, [0, 0.21 - 0.133, 0.648 * d]), [0.014, 0.003, 0.014], rgb(0x544235), 6, 3);
  }
  for (const d of [-1, 1])
    for (const x of [1.46, 2.47]) {
      const p: V = [x, 0, 0.72 * d];
      g.rod(p, add(p, [0, 0.49, 0]), 0.064, 0.058, rgb(0xc29570), 9, woodUV);
      g.globe(add(p, [0, 0.49, 0]), [0.058, 0.019, 0.058], rgb(0x977850), 10, 4);
    }
  return g.finish();
}
function rings() {
  const g = new Shape('shadow');
  for (const r of [0.63, 0.86]) {
    for (let i = 0; i <= 48; i++) {
      const a = (i * turn) / 48;
      for (let j = 0; j < 2; j++) {
        const k = g.vertex(rad(a, r + 0.012 * j), up, rgb(0xb4d4bb), Surface.Ripple, i / 48, j);
        if (i && j) g.panel(k - 3, k - 2, k - 1, k);
      }
    }
  }
  return g.finish();
}

// Keep the swimming paths continuous when a handful of grain enters the
// water. Angular offsets keep the school from collapsing into a single point.
export class FarmScene {
  private bank = bank();
  private pasture = pasture();
  private landing = landing();
  private hull = skiff();
  private lap?: { outfit: number; legs: Geometry };
  private wake = new Wake();
  private rowing: Rowing;
  readonly feeding: Feeding;
  private rings = rings();
  private pool = pool();
  private shoal = new Shoal();
  private distant = distantShoal();
  private fish = new Map<number, Geometry[]>();
  private spines = new Map<number, Spine>();
  readonly grazing: Grazing;
  constructor(lib: HerdLibrary) {
    const hands = lib.hand;
    this.rowing = new Rowing(hands);
    this.feeding = new Feeding(hands);
    this.grazing = new Grazing(lib);
  }
  sprinkle(point: V) {
    return this.feeding.request(point);
  }
  swim(i: number, clock: number) {
    return this.shoal.at(i, clock);
  }
  // The album uses the same swimmers and residents as the world, with
  // optical zoom for the small fish. Keep the selected animal above the card.
  portrait(view: View, focus: number, clock: number): View {
    const fish = focus < pondCount;
    let target = fish ? this.swim(focus, clock).pos : this.grazing.find(focus).target;
    let eye = view.eye;
    let fov = view.fov;
    if (fish) {
      // A higher angle avoids the reflective strip at the horizon. The
      // album changes only this lens, never the player's boat or heading.
      const a = Math.atan2(view.eye[0] - pond[0], view.eye[2] - pond[2]);
      eye = add(target, rad(a, 1.03, 2.41));
      const desired = focus >= 12 ? 0.88 : 1.66;
      const span = (desired * view.height) / view.width;
      fov = clamp(2 * Math.atan((0.5 * span) / len(sub(target, eye))), 0.205, 1.59);
    } else {
      const animal = this.grazing.find(focus);
      if (animal.kind < 2) target = add(target, rad(animal.yaw, 0.047));
      const dist = len(sub(target, eye));
      const angle = Math.atan2(eye[0] - target[0], eye[2] - target[2]) - animal.yaw;
      const length = [0.58, 0.64, 1.25, 2.46, 2.77][animal.kind];
      const span = ((0.69 + 0.68 * Math.abs(Math.sin(angle))) * length * view.height) / view.width;
      const height = [1.07, 1.11, 1.81, 2.82, 3.91][animal.kind];
      fov = clamp(2 * Math.atan((Math.max(height, span) * 0.54) / dist), 0.51, 1.65);
    }
    const aim = pointAt(eye, target);
    return {
      ...view,
      eye,
      fov,
      yaw: aim.yaw,
      pitch: aim.pitch - Math.atan(0.201 * Math.tan(fov * 0.5)),
    };
  }
  draw(
    s: Save,
    c: CameraRig,
    v: View,
    clock: number,
    dt: number,
    focus: number,
    visible = frustum(v),
  ) {
    const herd = this.grazing.draw(c, v, clock, dt, focus, visible);
    if (
      c.area !== 'pond' &&
      !this.shoal.grains &&
      !visible(pond, [bankRadius + 3, 3, bankRadius + 3])
    )
      return [...this.pasture, ...herd];
    // Treat the album as a cutaway over one swimmer. At the mooring a
    // passing fish can otherwise spend the entire shot under the bow or
    // behind a larger koi. Keep the actual shoal, grain and boat simulation.
    const portrait = focus >= 0 && focus < pondCount;
    const models = [...this.pasture, instance(this.pool.bed, pond), instance(this.bank, pond)];
    if (!portrait) models.push(instance(this.landing, deck, dockAngle - Math.PI / 2));
    const seeFish = visible(pond, [bankRadius, 1, bankRadius]);
    const vessel = c.vessel;
    const cast = this.feeding.draw(
      models,
      v,
      dt,
      c.transferring,
      this.shoal,
      vessel.seated === 1 ? vessel : undefined,
    );
    if (!portrait)
      models.push(instance(this.hull, add(vessel.pos, [0, vessel.bob, 0]), vessel.yaw));
    // Follow the camera through the step, so the player never sees a
    // second pair of arms or a seated lap from the end of the boat.
    const body = add(vessel.pos, [0, vessel.bob, 0]);
    if (vessel.seated < 1 && vessel.seated > 0) {
      const shift = sub(v.eye, seated(vessel.pos, vessel.yaw, vessel.bob));
      for (let j = 0; j < 3; j++) body[j] += shift[j];
    }
    if (vessel.seated > 0.001 && focus < 0) {
      if (this.lap?.outfit !== s.outfit)
        this.lap = { outfit: s.outfit, legs: new Boots(s.outfit).sit() };
      const sit = smooth(vessel.seated);
      const feet = add(body, rot([0, 0.165 - (1 - sit) * 0.3, (1 - sit) * 0.68], vessel.yaw));
      models.push(instance(this.lap.legs, feet, vessel.yaw));
    }
    this.wake.draw(models, vessel, dt);
    if (!portrait)
      this.rowing.draw(
        models,
        vessel,
        cast,
        this.rings,
        dt,
        body,
        c.boatThird ? s.outfit : undefined,
      );
    if (seeFish || c.area === 'pond' || this.shoal.grains)
      this.shoal.step(clock, dt, vessel.pos, vessel.yaw, s.livestock, focus);
    if (this.shoal.grains) {
      const { target, time: t } = this.shoal.grains;
      if (t < 1.6)
        models.push(
          instance(this.rings, add(target, [0, 0.086, 0]), 0, [
            0.17 + t * 0.57,
            1,
            0.17 + t * 0.57,
          ]),
        );
    }
    if (seeFish) {
      const { body, slots } = this.distant;
      let batched = false;
      body.mesh.positions.fill(0);
      for (let i = 0; i < fishCount; i++) {
        if (portrait ? i !== focus : !inhabitant(i, s.livestock, focus)) continue;
        const { pos, yaw, phase, speed } = this.swim(i, clock);
        const id = species(i);
        // Allow for the tail and apparent displacement from refraction.
        if (i !== focus && !visible(pos, [0.72, 0.85, 0.72])) continue;
        const size =
          id >= 12 ? 0.52 : i === focus ? 1.34 : i >= pondCount ? 0.59 + (i % 5) * 0.072 : 1;
        const wag = Math.sin(phase) * (0.47 + speed * 0.53);
        if (i !== focus && len(sub(pos, v.eye)) > 11.5) {
          const angle = yaw + 0.075 * wag;
          body.place(pos, rad(angle + Math.PI / 2), up, rad(angle), slots[i], slots[i + 1], size);
          batched = true;
          continue;
        }
        if (!this.fish.has(id)) this.fish.set(id, aquatic(id));
        const [fish, tail, shade] = this.fish.get(id)!;
        const animated = i === focus || len(sub(pos, v.eye)) < 6.8;
        let spine = this.spines.get(i);
        if (animated && !spine) this.spines.set(i, (spine = new Spine(fish, id >= 12)));
        const end = animated ? spine!.swim(phase, speed) : undefined;
        const angle = yaw + (end ? -0.051 : 0.043) * wag;
        const waterline: V = [pos[0], Math.min(pos[1], 0.075 - 0.127 * size), pos[2]];
        const pivot: V = [(end?.x ?? 0) * size, 0, -0.279 * size];
        models.push(
          instance(shade, [pos[0] - 0.092, bottom + 0.009, pos[2] + 0.086], yaw, gray(size)),
          instance(end ? spine!.mesh : fish, waterline, angle, gray(size)),
          instance(
            tail,
            add(waterline, rot(pivot, angle)),
            angle + (end ? end.angle - 0.128 * Math.sin(phase - 0.63) : 0.352 * wag),
            gray(size),
          ),
        );
      }
      if (batched) models.push(instance(body.mesh));
    }
    models.push(instance(this.pool.water, pond));
    models.push(...herd);
    return models;
  }
}
