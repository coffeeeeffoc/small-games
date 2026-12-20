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
} from './Geometry';

function aquatic(id: number) {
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
  const rings = shrimp ? 17 : 32;
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    const r =
      size *
      Math.pow(Math.sin(Math.PI * t), 0.54) *
      (1.26 - 0.69 * t) *
      (shrimp ? (j % 2 ? 0.85 : 1) : 1);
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
        ? j % 4 === 1
          ? marks
          : body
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
  // Fin rays spread out in a fan. The two tail lobes share the pivot
  // at the end of the body and the fins keep their scalloped edges.
  function fan(mesh: Shape, base: V, outer: V, tip: V) {
    const root = mesh.vertex(base, up, body, Surface.Fin, 0, 0);
    for (let ray = 0; ray <= 20; ray++) {
      const f = ray / 20;
      const edge = mix(outer, tip, f);
      edge[2] -= (shrimp ? 0.028 : 0.041) * Math.sin(f * Math.PI) + (ray % 2) * 0.005;
      const rayColor = mix(marks, body, 0.51 + (ray % 2) * 0.28);
      const k = mesh.vertex(edge, up, rayColor, Surface.Fin, f, 1);
      if (ray) mesh.tri(root, k - 1, k);
    }
  }
  for (const d of [-1, 1]) {
    const eye: V = [d * size * 0.73, 0.025, 0.206];
    g.globe(eye, gray(id === 3 ? 0.037 : 0.017), ink, 8, 6);
    g.globe(add(eye, [0, 0.013, 0.006]), gray(0.005), gray(1), 5, 4);
    const spread = shrimp ? 0.068 : fancy ? 0.135 : 0.093;
    fan(
      tail,
      [0, 0.014, 0.05],
      [d * spread, 0.024, shrimp ? -0.058 : fancy ? -0.335 : -0.157],
      [0, 0.015, shrimp ? -0.037 : -0.08],
    );
    if (shrimp) {
      fan(tail, [0, 0.016, 0.032], [d * 0.024, 0.02, -0.081], [0, 0.014, -0.069]);
      for (let n = 0; n < 6; n++)
        g.branch(
          [
            [0, 0.002, 0.15 - n * 0.055],
            [d * 0.085, 0.01, 0.12 - n * 0.055],
            [d * 0.109, -0.01, 0.07 - n * 0.055],
          ],
          [0.009, 0.006, 0.002],
          4,
          marks,
          all,
          Surface.Matte,
        );
      g.branch(
        [eye, [d * 0.083, 0.04, 0.39], [d * 0.18, 0.018, id === 13 ? 0.65 : 0.54]],
        [0.006, 0.004, 0.001],
        4,
        marks,
        all,
        Surface.Matte,
      );
    } else {
      fan(g, [d * 0.054, 0.012, 0.123], [d * 0.17, 0.018, 0.052], [d * 0.104, 0.009, -0.012]);
      fan(g, [d * 0.04, 0.01, -0.085], [d * 0.112, 0.018, -0.111], [d * 0.043, 0.004, -0.151]);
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
  const shade = new Shape('shadow');
  shade.disk([0, 0, 0], size * 1.58, 0.435, 0.29);
  return [g.finish(), tail.finish(), shade.finish()];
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
    const target = fish ? this.swim(focus, clock).pos : this.grazing.find(focus).target;
    const aim = pointAt(view.eye, target);
    let fov = view.fov;
    if (fish) {
      const desired = focus >= 12 ? 0.89 : 1.98;
      const span = (desired * view.height) / view.width;
      fov = clamp(2 * Math.atan((0.5 * span) / len(sub(target, view.eye))), 0.205, 1.32);
    }
    return {
      ...view,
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
    const models = [
      ...this.pasture,
      instance(this.pool.bed, pond),
      instance(this.bank, pond),
      instance(this.landing, deck, dockAngle - Math.PI / 2),
    ];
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
        if (!inhabitant(i, s.livestock, focus)) continue;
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
        models.push(
          instance(shade, [pos[0] - 0.092, bottom + 0.009, pos[2] + 0.086], yaw, gray(size)),
          instance(fish, pos, yaw + 0.043 * wag, gray(size)),
          instance(
            tail,
            add(pos, rad(yaw + 0.043 * wag, -0.279 * size)),
            yaw + 0.395 * wag,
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
