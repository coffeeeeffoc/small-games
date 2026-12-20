import {
  Geometry,
  Model,
  Shape,
  Surface,
  V,
  along,
  clamp,
  cross,
  dot,
  instance,
  len,
  mix,
  pi,
  rgb,
  rot,
  smooth,
  sub,
  turn,
  unit,
  up,
} from './Geometry';

// The support foot stays in world space. Distance travelled AFTER collision
// resolution drives the swing, body sway and the alternating footstep sounds.
export class Walker {
  stride = 0;
  private progress = 0;
  private weight = 0;
  private starting = true;
  private feet: V[] = [];
  private liftOff?: V;
  private boots?: Boots;
  private sway = 0;
  private rise = 0;
  reset() {
    this.progress = this.weight = this.sway = this.rise = 0;
    this.liftOff = undefined;
    this.starting = true;
    this.feet = [];
  }
  step(center: V, yaw: number, delta: V, dt: number, reduced: boolean) {
    const distance = len(delta),
      moving = distance > 0.06 * dt;
    const right: V = [Math.cos(yaw), 0, Math.sin(yaw)];
    const stance = (i: number) => along(center, right, i ? 0.115 : -0.115);
    if (!this.weight && !moving) return along(center, up, 1.54);
    if (!this.feet.length) this.feet = [sub(stance(0), delta), sub(stance(1), delta)];
    this.weight = clamp(this.weight + dt * (moving ? 6 : -5));
    if (moving) {
      const direction = unit(delta);
      const side = Math.abs(dot(right, direction));
      const speed = distance / dt;
      const length =
        Math.min(0.67 + 0.135 * clamp(speed - 1.55), 0.12 + 0.48 * speed) * (1 - 0.49 * side);
      const i = this.stride % 2;
      this.liftOff ??= this.feet[i];
      this.progress += distance / (this.starting ? length * 0.58 : length);
      const t = clamp(this.progress);
      const target = along(stance(i), direction, length * 0.48);
      const swing = mix(this.liftOff, target, smooth(t));
      swing[1] = t === 1 ? 0 : Math.sin(t * pi) ** 2 * 0.115;
      this.feet[i] = swing;
      if (t === 1) {
        this.progress -= 1;
        this.starting = false;
        this.stride++;
        this.liftOff = undefined;
      }
    } else if (dt > 0) {
      // Set the trailing boot down on release, even halfway through a step.
      for (let i = 0; i < 2; i++)
        this.feet[i] = mix(this.feet[i], stance(i), this.weight ? Math.min(1, dt * 12) : 1);
      if (!this.weight) this.reset();
    }
    const motion = reduced ? 0 : this.weight;
    this.rise = -0.029 * Math.cos(turn * this.progress) * motion;
    this.sway = Math.sin(pi * this.progress) * (this.stride % 2 ? -1 : 1) * 0.033 * motion;
    return along(along(center, up, 1.54 + this.rise), right, this.sway);
  }
  draw(center: V, yaw: number, outfit: number): Model[] {
    if (this.boots?.outfit !== outfit) this.boots = new Boots(outfit);
    const boots = this.boots;
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      const foot = this.feet[i] ? rot(sub(this.feet[i], center), yaw) : ([side * 0.115, 0, 0] as V);
      // Limit the reach on sudden reversals and rapid changes of heading.
      foot[0] = side * clamp(side * foot[0], 0.074, 0.29);
      foot[2] = clamp(foot[2], -0.39, 0.39);
      const hip: V = [side * 0.107 + this.sway * 0.42, 0.962 + this.rise, 0.152];
      const ankle = along(foot, up, 0.092);
      const axis = sub(hip, ankle);
      const bend = unit(cross([1, 0, 0], axis));
      const knee = along(
        mix(hip, ankle, 0.5),
        bend,
        -Math.sqrt(Math.max(0.002, 0.448 ** 2 - dot(axis, axis) / 4)),
      );
      boots.pose(i, hip, knee, ankle, foot);
    }
    boots.shadow.tintRevision = boots.shadow.revision + 1;
    return [boots.body, boots.shadow].map((g) => {
      g.revision++;
      return instance(g, center, -yaw);
    });
  }
}

// Reuse the same vertex buffers. Each row is height, half width, half depth,
// centre towards the toe and fabric colour, in the local frame of a limb.
export class Boots {
  readonly body: Geometry;
  readonly shadow: Geometry;
  private readonly bind: Float32Array;
  private readonly normals: Float32Array;
  private readonly ends: number[] = [0];
  constructor(readonly outfit: number) {
    const g = new Shape('solid'),
      shade = new Shape('shadow');
    const denim = [0x53765d, 0xb46a72, 0x577795, 0x625989][outfit];
    const rubber = [0xa4622f, 0xb33e39, 0xbb622c, 0x4c356a][outfit];
    const trim = 0xefbb65;
    const tube = (rows: number[][]) => {
      const n = 28;
      for (const [j, [h, w, d, z, tint]] of rows.entries()) {
        const prev = rows[Math.max(j - 1, 0)],
          next = rows[Math.min(j + 1, rows.length - 1)];
        for (let k = 0; k <= n; k++) {
          const x = Math.sin((turn * k) / n),
            y = Math.cos((turn * k) / n);
          const slope =
            ((prev[1] - next[1]) * x * x + (prev[2] - next[2]) * y * y + (next[3] - prev[3]) * y) /
            (next[0] - prev[0]);
          const cloth = tint === denim;
          const crease = cloth
            ? 0.0038 * Math.sin(y * 6 + x * 5 + h * 49) * Math.cos(h * 16 + x * 2)
            : 0;
          const a = g.vertex(
            [x * (w + crease), h, y * (d + crease) - z],
            unit([x, slope + crease * 35, y]),
            rgb(tint),
            cloth ? Surface.Denim : Surface.Glaze,
            k / n,
            h,
          );
          if (j && k) g.panel(a - n - 2, a - n - 1, a - 1, a);
        }
      }
      this.ends.push(g.size * 3);
    };
    for (let i = 0; i < 2; i++) {
      tube([
        [-0.064, 0.029, 0.028, 0, denim],
        [-0.032, 0.076, 0.078, 0, denim],
        [0.025, 0.083, 0.091, 0.004, denim],
        [0.069, 0.076, 0.081, 0, denim],
        [0.088, 0.083, 0.086, 0, denim],
        [0.104, 0.078, 0.083, 0, denim],
        [0.14, 0.083, 0.09, 0, denim],
        [0.17, 0.09, 0.098, 0, denim],
        [0.196, 0.086, 0.093, 0, denim],
        [0.24, 0.092, 0.104, 0, denim],
        [0.33, 0.097, 0.111, 0, denim],
        [0.45, 0.101, 0.111, 0, denim],
        [0.515, 0.105, 0.132, 0, denim],
        [0.53, 0, 0, 0, denim],
      ]);
      tube([
        [-0.044, 0.05, 0.06, 0, rubber],
        [0.056, 0.063, 0.07, 0, rubber],
        [0.184, 0.073, 0.081, 0, rubber],
        [0.19, 0.077, 0.084, 0, trim],
        [0.205, 0.077, 0.084, 0, trim],
        [0.208, 0.064, 0.069, 0, denim],
        [0.224, 0.071, 0.078, 0, denim],
        [0.25, 0.066, 0.069, 0, denim],
        [0.35, 0.07, 0.075, 0, denim],
        [0.445, 0.078, 0.077, 0, denim],
      ]);
      tube([
        [0.002, 0.062, 0.14, 0.065, 0x352b24],
        [0.018, 0.073, 0.152, 0.069, 0x352b24],
        [0.03, 0.073, 0.152, 0.069, trim],
        [0.036, 0.071, 0.15, 0.069, rubber],
        [0.067, 0.068, 0.145, 0.07, rubber],
        [0.096, 0.061, 0.123, 0.06, rubber],
        [0.112, 0.057, 0.094, 0.034, rubber],
        [0.146, 0.048, 0.055, 0, rubber],
      ]);
      shade.disk([0, 0.004, -0.063], 0.128, 0.239, 0.86);
    }
    this.body = g.finish();
    this.bind = this.body.positions.slice();
    this.normals = this.body.normals.slice();
    this.shadow = shade.finish();
  }
  sit() {
    // Feet are braced on the floorboards, knees below the return stroke.
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      this.pose(
        i,
        [side * 0.092, 0.285, 0.415],
        [side * 0.113, 0.248, 0.021],
        [side * 0.121, 0.092, -0.391],
        [side * 0.121, 0, -0.391],
      );
    }
    // In the boat the knees and feet sit in the shade of the oars and
    // the front thwart. Keep the same boots and colours as on the bank.
    const { positions, colors } = this.body;
    for (let j = 0; j < positions.length / 3; j++) {
      const z = positions[3 * j + 2];
      // Tuck the thigh caps inside the seated pelvis, above the thwart.
      if (z > 0.28) positions[3 * j + 2] = 0.28 + (z - 0.28) * 0.52;
      const occlusion = 0.74 - 0.31 * smooth((-z - 0.07) / 0.32) - 0.19 * smooth((z - 0.18) / 0.19);
      for (let channel = 0; channel < 3; channel++) colors[j * 4 + channel] *= occlusion;
    }
    return this.body;
  }
  pose(i: number, hip: V, knee: V, ankle: V, foot: V) {
    this.joint(i * 3, knee, unit(sub(hip, knee)));
    this.joint(i * 3 + 1, ankle, unit(sub(knee, ankle)));
    const pitch = -foot[1] * 1.75;
    this.joint(i * 3 + 2, foot, [0, Math.cos(pitch), Math.sin(pitch)]);
    const p = this.shadow.positions;
    for (let k = 0; k < 4; k++) {
      const j = 12 * i + 3 * k;
      this.shadow.colors[16 * i + 4 * k] = 0.86 - foot[1] * 5;
      p[j] = foot[0] + (k % 2 ? 0.128 : -0.128);
      p[j + 2] = foot[2] - 0.063 + (k < 2 ? -0.239 : 0.239);
    }
  }
  private joint(part: number, origin: V, y: V) {
    const z = unit(cross([1, 0, 0], y)),
      x = cross(y, z);
    const { positions, normals } = this.body;
    for (let j = this.ends[part]; j < this.ends[part + 1]; j += 3) {
      for (let k = 0; k < 3; k++) {
        positions[j + k] =
          origin[k] + this.bind[j] * x[k] + this.bind[j + 1] * y[k] + this.bind[j + 2] * z[k];
        normals[j + k] =
          this.normals[j] * x[k] + this.normals[j + 1] * y[k] + this.normals[j + 2] * z[k];
      }
    }
  }
}
