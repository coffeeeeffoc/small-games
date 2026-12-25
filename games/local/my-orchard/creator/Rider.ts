import {
  add,
  along,
  unit,
  cross,
  sub,
  up,
  all,
  clamp,
  Geometry,
  gray,
  instance,
  mix,
  Model,
  rgb,
  rot,
  Shape,
  Surface,
  turn,
  V,
} from './Geometry';
import { wardrobe, cord, embroidery } from './Wardrobe';
import { Hand, HandTemplate } from './Hands';

// Seat-local coordinates. The knees straddle the ribcage; the leather runs
// from the stirrups to the saddle. Hide only the rider's head and shoulders
// in first person, keeping hands, reins and boots at their real positions.
const leather = rgb(0x6b3820),
  welt = rgb(0x3a2016),
  brass = rgb(0xe2ad4f),
  straw = rgb(0xe0ab55);
const skin = rgb(0xd99668),
  hair = rgb(0x392016),
  shirt = rgb(0xffe9bd);
function band(g: Shape, points: V[], r: number, c: V) {
  g.branch(
    points,
    points.map(() => r),
    6,
    c,
    all,
    Surface.Matte,
  );
}
function loop(g: Shape, x: number, y: number, z: number, w: number, d: number, r: number, c: V) {
  band(
    g,
    Array.from(
      { length: 29 },
      (_, i) => [x + w * Math.cos((turn * i) / 28), y, z + d * Math.sin((turn * i) / 28)] as V,
    ),
    r,
    c,
  );
}
function palette(outfit: number) {
  const denim = rgb(wardrobe[outfit].cloth);
  const stripe = rgb(wardrobe[outfit].trim);
  const cloth = rgb(0xefe0bb);
  return { denim, stripe, cloth };
}
function clothes(g: Shape, outfit: number, width: number, third: boolean) {
  const { denim, stripe, cloth } = palette(outfit);
  // Pillowed blanket with stitched trim, pommel and cantle.
  g.globe([0, -0.071, 0], [width + 0.025, 0.086, 0.336], stripe, 22, 9);
  loop(g, 0, -0.052, 0, width + 0.021, 0.327, 0.008, cloth);
  g.globe([0, -0.025, 0], [0.226, 0.074, 0.31], leather, 24, 9);
  g.globe([0, 0.028, -0.225], [0.192, 0.078, 0.073], welt, 18, 7);
  g.globe([0, 0.036, 0.225], [0.121, 0.072, 0.053], leather, 18, 7);
  for (const sign of [-1, 1]) {
    const outer = sign * width;
    g.globe([outer * 0.73, -0.142, 0], [0.112, 0.242, 0.208], leather, 16, 9);
    const knee: V = [outer + 0.032 * sign, -0.205, 0.243],
      heel: V = [outer + 0.068 * sign, -0.568, 0.107];
    band(g, [[outer * 0.74, -0.025, 0.058], [outer, -0.236, 0.04], heel], 0.021, welt);
    g.branch(
      [
        [sign * 0.091, 0.126, -0.043],
        [sign * 0.146, 0.054, 0.072],
        [outer * 0.89, -0.082, 0.177],
        knee,
        [outer + 0.032 * sign, -0.307, 0.195],
        [outer + 0.06 * sign, -0.44, 0.151],
        heel,
      ],
      [0.108, 0.123, 0.108, 0.092, 0.083, 0.076, 0.05],
      14,
      denim,
      all,
      Surface.Denim,
    );
    g.globe(knee, [0.09, 0.106, 0.092], denim, 14, 8, Surface.Denim);
    embroidery(g, outfit, add(knee, [0, 0.066, 0.069]), [0, 0.655, 0.756], 0.04);
    const shoe = rgb(wardrobe[outfit].boot),
      trim = rgb(wardrobe[outfit].trim);
    const boot = [
      add(heel, [0, 0.237, 0.068]),
      add(heel, [0, 0.204, 0.056]),
      add(heel, [0, 0.09, 0]),
      heel,
      add(heel, [0, -0.036, 0.07]),
      add(heel, [0, -0.04, 0.131]),
    ];
    g.branch(boot, [0.087, 0.093, 0.071, 0.065, 0.067, 0.049], 14, shoe, all, Surface.Matte);
    loop(g, boot[0][0], boot[0][1], boot[0][2], 0.087, 0.088, 0.01, trim);
    loop(g, boot[1][0], boot[1][1], boot[1][2], 0.093, 0.096, 0.008, cloth);
    g.globe(add(heel, [0, -0.048, 0.094]), [0.071, 0.057, 0.135], shoe, 16, 8);
    for (let j = 0; j < 3; j++) {
      const z = 0.095 + 0.022 * j;
      cord(
        g,
        [
          add(heel, [-0.04, -0.004, z]),
          add(heel, [0, 0.01, z + 0.012]),
          add(heel, [0.04, -0.004, z]),
        ],
        0.004,
        wardrobe[outfit].lace,
      );
    }
    g.globe(add(heel, [0, -0.088, 0.079]), [0.073, 0.03, 0.158], welt, 16, 8);
    const ring: V[] = [];
    for (let i = 0; i <= 18; i++) {
      const a = (turn * i) / 18;
      ring.push(add(heel, [0.098 * Math.cos(a), -0.017 + 0.109 * Math.sin(a), 0.096]));
    }
    band(g, ring, 0.01, brass);
  }
  torso(g, outfit, third);
}

// Both seats use the same overalls, scarf and hat. The neck is the pivot
// for looking towards the water independently of the rowing stroke.
export function torso(g: Shape, outfit: number, third = true) {
  const { denim, stripe, cloth } = palette(outfit);
  g.globe([0, 0.119, 0], [0.207, 0.169, 0.154], denim, 18, 9, Surface.Denim);
  if (!third) return g.size;
  g.globe([0, 0.367, 0.023], [0.213, 0.26, 0.153], shirt, 18, 13);
  g.globe([0, 0.287, 0.006], [0.209, 0.196, 0.164], denim, 20, 10, Surface.Denim);
  g.globe([0, 0.582, 0.05], [0.081, 0.106, 0.085], skin, 13, 7);
  for (const d of [-1, 1]) {
    const path: V[] = [
      [-d * 0.08, 0.319, -0.137],
      [d * 0.04, 0.42, -0.132],
      [d * 0.126, 0.541, -0.077],
      [d * 0.143, 0.573, 0.037],
      [d * 0.123, 0.526, 0.137],
      [d * 0.11, 0.39, 0.162],
    ];
    band(g, path, 0.032, denim);
    band(
      g,
      path.map((p) => add(p, [0.022 * d, 0, -0.019])),
      0.003,
      cloth,
    );
    g.globe([d * 0.11, 0.39, 0.19], gray(0.015), brass, 7, 5);
  }
  loop(g, 0, 0.565, 0.034, 0.126, 0.1, 0.034, stripe);
  g.branch(
    [
      [0.05, 0.561, -0.071],
      [0.085, 0.518, -0.117],
      [0.124, 0.438, -0.167],
      [0.172, 0.395, -0.192],
    ],
    [0.024, 0.044, 0.032, 0.002],
    7,
    stripe,
    all,
    Surface.Matte,
  );
  const head = g.size;
  // Profiled jaw, eyelids, brows, sideburns and hair tucked below a woven hat.
  g.globe([0, 0.738, 0.075], [0.131, 0.158, 0.132], skin, 22, 14, Surface.Matte, all, (n) => [
    n[0] * (1 + Math.min(0, n[1]) * 0.22),
    n[1],
    n[2],
  ]);
  g.globe([0, 0.708, 0.202], [0.023, 0.027, 0.024], skin, 12, 7);
  g.globe([0, 0.765, 0.013], [0.148, 0.152, 0.115], hair, 20, 11);
  for (const d of [-1, 1]) {
    g.globe([d * 0.124, 0.718, 0.048], [0.024, 0.043, 0.031], skin, 9, 7);
    g.globe([d * 0.117, 0.773, 0.094], [0.023, 0.071, 0.038], hair, 10, 7);
    g.globe([d * 0.053, 0.738, 0.196], [0.018, 0.017, 0.011], hair, 11, 7);
    g.globe([d * 0.054, 0.744, 0.207], gray(0.0047), gray(1), 7, 5);
    band(
      g,
      [
        [d * 0.024, 0.772, 0.2],
        [d * 0.053, 0.779, 0.193],
        [d * 0.081, 0.772, 0.179],
      ],
      0.005,
      hair,
    );
  }
  band(
    g,
    [
      [-0.031, 0.674, 0.19],
      [0, 0.665, 0.193],
      [0.031, 0.674, 0.19],
    ],
    0.004,
    rgb(0x8d432e),
  );
  for (let i = 0; i < 13; i++) {
    const a = (i - 6) * 0.223;
    g.globe(
      [Math.sin(a) * 0.121, 0.69 + Math.abs(a) * 0.034, 0.025 - 0.096 * Math.cos(a)],
      [0.031, 0.074, 0.038],
      rgb(0x40251a, 0.82 + (i % 4) * 0.067),
      9,
      6,
    );
  }
  const hat: V = [0, 0.816, 0.056];
  g.globe(hat, [0.305, 0.022, 0.303], straw, 36, 8, Surface.Thatch, all, (n, a) => [
    n[0],
    n[1] + Math.sin(3 * a) * 0.36 + n[0] ** 2 * 0.78,
    n[2],
  ]);
  g.globe(add(hat, [0, 0.052, 0]), [0.165, 0.112, 0.164], straw, 28, 12, Surface.Thatch);
  for (let i = 0; i < 5; i++)
    loop(
      g,
      0,
      0.877 + i * 0.019,
      0.056,
      0.165 - i * i * 0.0034,
      0.164 - i * i * 0.0034,
      0.0035,
      rgb(0xb7803b),
    );
  loop(g, 0, 0.855, 0.056, 0.162, 0.164, 0.023, stripe);
  g.globe([-0.158, 0.852, 0.018], gray(0.029), brass, 9, 6);
  for (let j = 0; j < 7; j++) {
    const a = (j * turn) / 7;
    g.globe(
      [-0.168, 0.851 + 0.032 * Math.sin(a), 0.016 + 0.032 * Math.cos(a)],
      gray(0.018),
      cloth,
      7,
      5,
    );
  }
  return head;
}
export class Rider {
  readonly mesh: Geometry;
  private rest: Float32Array;
  private reins: Geometry;
  private hands: Hand[];
  constructor(outfit: number, width: number, third: boolean, template?: HandTemplate) {
    this.hands = template ? [new Hand(template, true), new Hand(template, true)] : [];
    const g = new Shape('solid');
    clothes(g, outfit, width, third);
    this.mesh = g.finish();
    this.mesh.revision = 1;
    this.rest = this.mesh.positions.slice();
    const leatherwork = new Shape('solid');
    for (let i = 0; i < 3; i++)
      band(
        leatherwork,
        Array.from({ length: 13 }, (_, j) => [j, 0, 0]),
        0.009,
        welt,
      );
    this.reins = leatherwork.finish();
    this.reins.revision = 1;
  }
  draw(
    pos: V,
    yaw: number,
    seat: V,
    bridle: V,
    width: number,
    lean: number,
    roll: number,
    lift: number,
  ): Model[] {
    const p = this.mesh.positions;
    // Pelvis follows the saddle, shoulders counter-sway; heels stay in the irons.
    for (let i = 0; i < p.length; i += 3) {
      const y = this.rest[i + 1],
        f = clamp((y + 0.04) * 2.7);
      p[i] = this.rest[i] + roll * Math.max(0, y);
      p[i + 1] = y + f * (lift - roll * this.rest[i] * 0.59);
      p[i + 2] = this.rest[i + 2] + lean * Math.max(0, y);
    }
    this.mesh.revision++;
    // A shallow catenary between each hand and the moving bit.
    const models = [
      instance(this.mesh, add(pos, rot(seat, yaw)), yaw),
      instance(this.reins, pos, yaw),
    ];
    const v = this.reins.positions;
    for (let side = 0; side < 3; side++) {
      const sign = side ? 1 : -1;
      const a =
        side === 2
          ? add(bridle, [-width, 0, 0])
          : add(seat, [sign * 0.151 + roll * 0.282, 0.282 + lift, 0.387 + lean * 0.282]);
      const b = add(bridle, [sign * width, 0, 0]);
      const hand = this.hands[side];
      if (hand) {
        // Hold the leather with thumbs on top, little fingers below.
        // Hand and rein share the same moving saddle-space contact.
        const back = unit([0, 0.136, -1]);
        const down = unit([0, -1, -0.136]);
        const x = along([sign * Math.sin(0.32), 0, 0], down, Math.cos(0.32));
        const y = along([sign * Math.cos(0.32), 0, 0], down, -Math.sin(0.32));
        const wrist = along(along(a, back, 0.086), y, 0.039);
        const elbow = add(seat, [sign * 0.247 + 0.35 * roll, 0.336 + lift, 0.069 + lean * 0.35]);
        const shoulder = add(seat, [sign * 0.182 + 0.5 * roll, 0.504 + lift, 0.034 + lean * 0.5]);
        models.push(instance(hand.pose(wrist, elbow, x, y, back, -1, 1, shoulder), pos, yaw));
      }
      // The folded end actually passes between the fingers. A short loop
      // exits below the little finger and takes the load of the rein.
      const path: V[] = [];
      for (let j = 0; j < 13; j++) {
        if (side !== 2 && j < 3) {
          path.push(add(a, [sign * (-0.017 + j * 0.012), 0.052 - 0.039 * j, 0.007 - 0.0053 * j]));
          continue;
        }
        const f = side === 2 ? j / 12 : (j - 3) / 9;
        const center = mix(a, b, f),
          crown = Math.sin(f * Math.PI);
        center[1] += side === 2 ? width * 1.27 * crown : -0.091 * crown - 0.054 * (1 - f);
        center[0] += side === 2 ? 0 : sign * 0.105 * crown;
        path.push(center);
      }
      for (let j = 0; j < 13; j++) {
        const axis = unit(sub(path[Math.min(12, j + 1)], path[Math.max(0, j - 1)]));
        const across = unit(cross(axis, side === 2 ? up : [1, 0, 0])),
          high = cross(axis, across);
        for (let k = 0; k <= 6; k++) {
          const index = ((side * 13 + j) * 7 + k) * 3;
          const a = (k * turn) / 6;
          const w = side !== 2 && j < 4 ? (j === 0 ? 0.011 : 0.016) : 0.01;
          const x = Math.cos(a),
            y = Math.sin(a);
          for (let k = 0; k < 3; k++) {
            v[index + k] = path[j][k] + across[k] * w * x + high[k] * 0.008 * y;
            this.reins.normals[index + k] = high[k] * y + across[k] * x;
          }
        }
      }
    }
    this.reins.revision++;
    return models;
  }
}
