import { type Geometry, type Lens, type P, type Walker, type Point, scale } from './street.ts';
import { footLevel } from './furniture.ts';
import { height, lamps, parkLights, streetLights } from './trail.mjs';
import { eyeClosure, portrait, neck } from './portrait.ts';
import { tailor, styles, skin, type Pose, type Band, type Ring } from './attire.ts';

export const bags: P[] = [
  [0.91, 0.218, 0.095],
  [0.12, 0.78, 0.78],
  [1, 0.73, 0.13],
  [0.72, 0.39, 0.78],
];
const tau = Math.PI * 2;
const leather: P = [0.103, 0.088, 0.083],
  rubber: P = [0.037, 0.038, 0.048];
const shade: P = [0.029, 0.025, 0.04],
  fabric: P = [0.96, 0.96, 0.98];
const denim: P = [0.91, 0.936, 0.99];
const palettes: P[] = [
  [1, 0.964, 0.955],
  [0.556, 0.804, 0.891],
  [0.698, 0.915, 0.708],
  [0.644, 0.636, 0.635],
  [1.04, 0.79, 0.66],
];
const shoes: P[] = [
  [0.265, 0.148, 0.096],
  [0.697, 0.694, 0.646],
  [0.075, 0.06, 0.054],
  [0.087, 0.066, 0.054],
  [0.398, 0.422, 0.43],
  [0.096, 0.069, 0.055],
];

// Bucket the promenade lamps once. Light and shadow depend on the actor's
// position, never the view angle, the order drawn or the camera's distance.
const lampCells = new Map<number, Point[]>();
const lampKey = (x: number, z: number) => Math.floor(x / 8) * 4096 + Math.floor(z / 8);
for (const p of [...lamps, ...parkLights, ...streetLights]) {
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const cell = lampKey(p.x + i * 8, p.z + j * 8);
      if (!lampCells.has(cell)) lampCells.set(cell, []);
      lampCells.get(cell)!.push(p);
    }
}
function illumination(p: Point) {
  const candidates = lampCells.get(lampKey(p.x, p.z));
  let light = 0,
    x = 0.37,
    z = 0.21;
  if (candidates)
    for (const q of candidates) {
      const dx = q.x - p.x,
        dz = q.z - p.z,
        dd = dx * dx + dz * dz;
      if (dd >= 49) continue;
      const strength = (1 - dd / 49) ** 3;
      light += strength;
      x += dx * strength;
      z += dz * strength;
    }
  return { strength: Math.min(light, 1), yaw: Math.atan2(z, x) };
}
function cast(mark: Geometry, p: Point, yaw: number, bias: number, weight: number) {
  const dx = -Math.cos(yaw),
    dz = -Math.sin(yaw);
  const len = 0.88 + 0.56 * weight;
  const ground = (w: number, f: number): P => [p.x + dx * f - dz * w, bias, p.z + dz * f + dx * w];
  mark.quad(
    ground(-0.4, -0.35),
    ground(0.4, -0.35),
    ground(0.49, len),
    ground(-0.49, len),
    [0.035, 0.026, 0.045],
    25.24 + weight * 0.31,
  );
}

// The world-space planted sole is stationary throughout the first 60% of
// each cycle. The ankle leads before heel strike and flexes after toe-off.
export function stride(phase: number, length: number, hip: number) {
  const f = phase - Math.floor(phase);
  const lift = Math.max(0, (f - 0.6) / 0.4);
  const z =
    f < 0.6 ? length * (0.3 - f) : length * (lift * lift * (3 - 2 * lift) - 0.4 * lift - 0.3);
  const y = 0.086 + Math.sin(lift * Math.PI) ** 2 * (0.157 - 0.084 * lift);
  return legPose(hip, z, y, lift);
}
function legPose(hip: number, z: number, y: number, lift: number) {
  const h = hip - y,
    d = Math.max(0.04, Math.hypot(h, z));
  const bend = Math.sqrt(Math.max(0, 0.436 ** 2 - d * d * 0.25)) / d;
  return { z, y, kneeZ: z * 0.5 + h * bend, kneeY: y + 0.5 * h + z * bend, lift };
}
type Step = ReturnType<typeof legPose>;

function legs(
  band: Band,
  style: number,
  detail: number,
  side: number,
  x: number,
  hip: number,
  step: Step,
  pants: P,
  turn: number,
  phase: number,
  stance: number,
) {
  const [, , , , , , knee, ankle, hem] = styles[style];
  const { kneeY, kneeZ, z, y, lift } = step;
  const loose = style === 1 || style === 5;
  const fit = style === 2 ? 1.07 : style % 2 === 1 ? 0.914 : 1;
  const thigh = fit * 0.096,
    calf = fit * (loose ? 0.088 : 0.074),
    cuff = fit * (loose ? 0.085 : 0.063);
  const kneeX = x * (0.966 + Math.sin(phase * tau) * 0.023);
  const footX = x + stance;
  const seat = style === 2 ? 246 : style === 0 ? 240 : 230;
  const kneeV = style === 3 ? 330 : 339;
  const hemY = y + (style === 3 ? 0.041 : loose ? -0.009 : 0.012);
  const top: Ring = [
    x * 0.908,
    hip + 0.009,
    x * turn,
    thigh * 0.956,
    0.101,
    side * 22,
    seat,
    18,
    0.75,
    turn,
  ];
  const joint: Ring = [
    kneeX,
    kneeY,
    kneeZ,
    calf,
    0.075 * fit,
    knee * side,
    kneeV,
    loose ? 13 : 9,
    0.99,
  ];
  const end: Ring = [
    footX,
    hemY,
    z,
    cuff,
    0.066 * fit,
    side * ankle,
    hem - 7,
    loose ? 13 : 8,
    0.84,
  ];
  if (detail <= 1) {
    const dip = kneeZ * 0.69 + x * turn * 0.31;
    band(
      pants,
      [
        top,
        [
          x,
          hip * 0.69 + kneeY * 0.31,
          kneeZ * 0.31 + x * turn * 0.69,
          thigh * 0.986,
          0.098 * fit,
          side * 22,
          274,
          17,
          0.93,
        ],
        [
          kneeX,
          kneeY * 0.69 + hip * 0.31,
          dip,
          thigh * 0.91,
          0.082 * fit,
          side * (knee - 1),
          316,
          12,
          1.01,
        ],
        joint,
        [
          kneeX,
          kneeY * 0.84 + hemY * 0.16,
          kneeZ * 0.84 + z * 0.16 - 0.008,
          calf * 0.99,
          0.072,
          side * knee,
          kneeV + 17,
          9,
          0.85,
        ],
        [
          footX,
          hemY * 0.48 + kneeY * 0.52,
          z * 0.48 + kneeZ * 0.52 - 0.011,
          calf * 1.05,
          0.076 * fit,
          side * (knee + ankle) * 0.5,
          390,
          loose ? 13 : 9,
          0.99,
        ],
        [
          footX,
          hemY + 0.048,
          z * 0.9 + kneeZ * 0.1,
          cuff * 0.968,
          0.061 * fit,
          side * ankle,
          hem - 22,
          loose ? 13 : 8,
          0.98,
        ],
        end,
      ],
      'coat',
    );
  } else {
    if (detail >= 3) end[1] = y - 0.069;
    band(pants, [top, joint, end], 'coat');
  }
  if (detail >= 3) return;
  const ox = footX + side * 0.005,
    l = style % 2 === 1 ? 0.94 : 1;
  const angle = 0.09 * side;
  const rotation = lift > 0 ? 0.82 * Math.sin(lift * Math.PI) * Math.cos(lift * 3.36) : 0;
  const roll = Math.max(-0.019, Math.min(0.047, rotation * 0.115));
  const tilt = -roll;
  const sole: Ring = [
    ox,
    y - 0.085 + roll * 0.58,
    z + 0.058,
    0.06 * l,
    0.139 * l,
    0,
    0,
    0,
    0.54,
    -angle,
    tilt,
  ];
  const edge: Ring = [
    ox,
    y - 0.056 + roll * 0.58,
    z + 0.058,
    0.062 * l,
    0.14 * l,
    0,
    0,
    0,
    0.95,
    -angle,
    tilt,
  ];
  const white = style === 1 || style === 4;
  const color = shoes[style];
  if (detail <= 1) band(white ? [0.62, 0.606, 0.548] : rubber, [sole, edge]);
  const shoeCentre = [33, 20, 29, 25, 34, 20][style] * side,
    toeV = [472, 472, 469, 471, 468, 471][style];
  const toeW = style === 1 ? 8 : 10;
  const last = detail <= 1 ? edge : sole;
  const toe: Ring = [
    ox,
    y - 0.034 + roll * 0.4,
    z + 0.059,
    0.061 * l,
    0.14 * l,
    shoeCentre,
    toeV - 4,
    toeW,
    1.06,
    -angle,
    tilt - 0.005,
  ];
  const high: Ring = [
    footX,
    y + 0.019,
    z + 0.026,
    0.055 * l,
    0.091 * l,
    shoeCentre,
    toeV - 15,
    toeW,
    1.04,
    -angle,
    tilt * 0.63 - 0.035,
  ];
  const heel: Ring = [
    footX,
    y + 0.04,
    z - 0.015,
    0.047 * l,
    0.057 * l,
    shoeCentre,
    toeV - 19,
    8,
    0.82,
    -angle,
  ];
  if (detail === 0) {
    band(color, [
      last,
      [ox, y - 0.049 + roll * 0.48, z + 0.059, 0.061 * l, 0.14 * l, 0, 0, 0, 1.07, -angle, tilt],
      toe,
    ]);
    band(fabric, [toe, high, heel], 'coat');
    // A shadow line at the ankle keeps the rolled cuffs distinct from the shoe.
    band(white ? [0.506, 0.501, 0.478] : leather, [
      heel,
      [footX, y + 0.047, z - 0.009, 0.041 * l, 0.054 * l, 0, 0, 0, 0.61, -angle],
    ]);
  } else band(color, [last, toe, high, heel]);
}

function arm(
  g: Geometry,
  point: Pose,
  phone: boolean,
  grip: boolean,
  hand: P,
  band: Band,
  style: number,
  detail: number,
  side: number,
  x: number,
  y: number,
  z: number,
  swing: number,
  angle: number,
  jacket: P,
  idle: number,
) {
  const [, , , , sleeve, cuff] = styles[style];
  const sex = style % 2,
    fit = sex ? 0.886 : 1;
  const shoulder = y - 0.057;
  if (grip) {
    const u = x + side * 0.054,
      elbow = shoulder - 0.282;
    const wx = x - side * 0.057,
      wy = y - 0.201 + swing * 0.009;
    const du = sleeve * side;
    band(
      jacket,
      [
        [x - 0.06 * side, y + 0.006, z, 0.043, 0.037, du * 0.72, 116, 5, 0.98, angle],
        [x, shoulder, z, 0.069 * fit, 0.094 * fit, du * 0.81, 123, 6, 1.03, angle],
        [u, elbow + 0.049, z + 0.037, 0.064 * fit, 0.069, du, 163, 6, 0.955],
        [u, elbow, z + 0.094, 0.057 * fit, 0.053, du, 177, 6, 0.837, angle, -0.043],
        [
          u - side * 0.041,
          elbow + 0.028,
          z + 0.159,
          0.066 * fit,
          0.041,
          du,
          199,
          5,
          0.98,
          angle,
          -0.055,
        ],
        [wx, wy, z + 0.153, 0.046, 0.048, du, cuff - 4, 5, 0.94, angle, -0.012],
      ],
      'coat',
    );
    // Four curled fingertips cross the strap, with the thumb tucked in
    // behind. The wrist stays inside the tapered cuff at every elbow angle.
    band(
      hand,
      [
        [wx, wy - 0.019, z + 0.152, 0.032, 0.032, 0, 0, 0, 0.61],
        [wx - side * 0.014, wy + 0.026, z + 0.148, 0.034, 0.032, 0, 0, 0, 0.84],
        [wx - side * 0.019, wy + 0.06, z + 0.142, 0.037, 0.029, 0, 0, 0, 0.88],
        [wx - side * 0.028, wy + 0.096, z + 0.133, 0.029, 0.023, 0, 0, 0, 0.89],
        [wx - side * 0.026, wy + 0.104, z + 0.131, 0.004, 0.006, 0, 0, 0, 0.65],
      ],
      'solid',
      true,
    );
    if (detail < 2) {
      for (let f = 0; f < 4; f++) {
        const u = wx - side * (0.034 - 0.0018 * f),
          v = wy + 0.043 + 0.016 * f,
          d = z + 0.164 - 0.006 * f;
        band(
          hand,
          [
            [u, v - 0.01, d - 0.003, 0.021, 0.008, 0, 0, 0, 0.614],
            [u, v, d, 0.03, 0.013, 0, 0, 0, 0.98],
            [u, v + 0.008, d - 0.003, 0.02, 0.006, 0, 0, 0, 0.74],
          ],
          'solid',
          true,
        );
      }
      band(
        hand,
        [
          [wx + side * 0.004, wy + 0.035, z + 0.124, 0.015, 0.015, 0, 0, 0, 0.78],
          [wx - side * 0.011, wy + 0.076, z + 0.114, 0.014, 0.012, 0, 0, 0, 0.91],
          [wx - side * 0.025, wy + 0.105, z + 0.124, 0.008, 0.009, 0, 0, 0, 0.94],
        ],
        'solid',
        true,
      );
    }
    return;
  }
  if (phone) {
    // Wrist turns in towards the centreline, fingers curl around the
    // handset. The screen faces the character, never the viewer.
    const ex = x + side * 0.023,
      ey = shoulder - 0.27,
      ez = z + 0.093;
    const hx = x - side * 0.065,
      hy = ey + 0.048 + 0.011 * swing,
      hz = ez + 0.214;
    const bu = sleeve * side;
    band(
      jacket,
      [
        [x - 0.051 * side, y + 0.006, z, 0.032, 0.041, bu * 0.78, 112, 5, 0.91, angle],
        [x, shoulder, z, 0.071 * fit, 0.083 * fit, bu * 0.84, 128, 6, 1, angle],
        [ex, ey + 0.055, ez - 0.046, 0.059 * fit, 0.069 * fit, bu, 157, 5, 1, angle],
        [ex, ey, ez - 0.014, 0.062 * fit, 0.058 * fit, bu, 174, 5, 0.97, angle, -0.039],
        [
          ex - side * 0.021,
          ey + 0.004,
          ez + 0.075,
          0.061 * fit,
          0.014,
          bu,
          195,
          6,
          0.99,
          angle,
          -0.059,
        ],
        [hx, hy, hz, 0.044 * fit, -0.008, bu, cuff - 5, 5, 0.88, angle, -0.049],
      ],
      'coat',
    );
    band(
      hand,
      [
        [hx, hy, hz - 0.012, 0.03, 0.015, 0, 0, 0, 0.88, 0, -0.025],
        [hx - side * 0.02, hy + 0.016, hz + 0.04, 0.039, 0.021, 0, 0, 0, 0.91, 0, -0.028],
        [hx - side * 0.031, hy + 0.041, hz + 0.078, 0.024, 0.02, 0, 0, 0, 0.78, 0, -0.016],
      ],
      'solid',
      true,
    );
    const mobile = (u: number, v: number, d: number) =>
      point(
        hx - 0.039 * side + u,
        hy + 0.012 + 0.883 * v - 0.477 * d,
        hz + 0.044 + 0.477 * v + 0.883 * d,
      );
    g.beam(mobile(0, 0, 0), mobile(0, 0.139, 0), 0.073, rubber, 0.012);
    g.quad(
      mobile(-0.033, 0.135, -0.008),
      mobile(0.033, 0.135, -0.008),
      mobile(0.033, 0.012, -0.008),
      mobile(-0.033, 0.012, -0.008),
      [0.47, 0.616, 0.79],
      6,
    );
    g.beam(
      mobile(-0.019, 0.108, 0.008),
      mobile(-0.019, 0.129, 0.008),
      0.013,
      [0.176, 0.181, 0.179],
    );
    return;
  }
  const a = swing * 0.393 + 0.021 + idle * 0.163;
  const fore = a + 0.302 + idle * 0.19 + 0.084 * Math.max(0, swing);
  const ex = x + 0.031 * side,
    ey = shoulder - 0.292 * Math.cos(a),
    ez = z + 0.292 * Math.sin(a);
  const hx = ex - 0.023 * side,
    hy = ey - 0.269 * Math.cos(fore),
    hz = ez + 0.269 * Math.sin(fore);
  const bu = sleeve * side,
    tu = (sleeve - 9) * side;
  const sleeveStart: Ring = [x - 0.075 * side, y + 0.009, z, 0.021, 0.034, tu, 111, 6, 0.91, angle];
  const upper: Ring = [x, shoulder, z, 0.067 * fit, 0.085 * fit, tu, 125, 6, 1.04, angle];
  const elbow: Ring = [ex, ey, ez, 0.058 * fit, 0.069 * fit, bu, 177, 5, 0.91, angle];
  const wrist: Ring = [hx, hy, hz, 0.043 * fit, 0.047 * fit, bu, cuff - 4, 4, 0.84, angle];
  if (detail <= 1)
    band(
      jacket,
      [
        sleeveStart,
        [x - 0.028 * side, y - 0.008, z, 0.058 * fit, 0.074 * fit, tu, 115, 7, 1.08, angle],
        upper,
        [
          x * 0.49 + ex * 0.51,
          shoulder * 0.49 + ey * 0.51,
          z * 0.49 + ez * 0.51,
          0.069 * fit,
          0.071 * fit,
          (sleeve - 4) * side,
          151,
          6,
          0.99,
          angle,
        ],
        elbow,
        [ex, ey - 0.037, ez + (hz - ez) * 0.142, 0.062 * fit, 0.063 * fit, bu, 190, 5, 1.04, angle],
        [
          hx * 0.62 + ex * 0.38,
          hy * 0.62 + ey * 0.38,
          hz * 0.62 + ez * 0.38,
          0.057 * fit,
          0.061 * fit,
          bu,
          219,
          5,
          0.96,
          angle,
        ],
        [
          hx,
          hy + 0.031,
          hz - 0.02 * Math.sin(fore),
          0.052 * fit,
          0.056 * fit,
          bu,
          cuff - 12,
          5,
          1.08,
          angle,
        ],
        wrist,
      ],
      'coat',
    );
  else band(jacket, [upper, elbow, wrist], 'coat');
  if (detail > 2) return;
  const fz = hz + 0.044 * Math.sin(fore);
  const separate = detail === 0;
  const palm: Ring[] = [
    [hx, hy + 0.019, hz, 0.029 * fit, 0.036 * fit, 0, 0, 0, 0.5],
    [hx, hy - 0.029, fz, 0.025 * fit, 0.034 * fit, 0, 0, 0, 0.69, 0.16 * side],
    [hx, hy - 0.067, fz - 0.005, 0.022 * fit, 0.04 * fit, 0, 0, 0, 0.893, 0.14 * side],
  ];
  if (separate) {
    palm.push([hx - 0.006 * side, hy - 0.086, fz - 0.004, 0.017 * fit, 0.032 * fit, 0, 0, 0, 0.78]);
    for (let k = 0; k < 4; k++) {
      const a = hx - 0.006 * side,
        z0 = fz + (k - 1.68) * 0.017 * fit;
      const length = [0.041, 0.057, 0.064, 0.056][k] * fit;
      band(
        hand,
        [
          [a, hy - 0.072, z0, 0.012, 0.011, 0, 0, 0, 0.81],
          [a - 0.004 * side, hy - 0.092, z0, 0.01, 0.009, 0, 0, 0, 0.89],
          [a - 0.015 * side, hy - 0.068 - length, z0 + 0.002, 0.008, 0.008, 0, 0, 0, 0.827],
          [a - 0.022 * side, hy - 0.079 - length, z0 + 0.003, 0.004, 0.005, 0, 0, 0, 0.669],
        ],
        'solid',
        true,
      );
    }
  } else
    palm.push(
      [hx - 0.012 * side, hy - 0.132, fz - 0.004, 0.014 * fit, 0.027 * fit, 0, 0, 0, 0.74],
      [hx - 0.021 * side, hy - 0.142, fz, 0.002, 0.005, 0, 0, 0, 0.65],
    );
  band(hand, palm, 'solid', true);
  if (detail === 0)
    band(
      hand,
      [
        [hx, hy - 0.034, fz + 0.024, 0.016, 0.013],
        [hx - side * 0.012, hy - 0.064, fz + 0.041, 0.013, 0.012],
        [hx - side * 0.018, hy - 0.085, fz + 0.046, 0.004, 0.004],
      ],
      'solid',
      true,
    );
}
function body(
  band: Band,
  skinTone: P,
  style: number,
  d: number,
  hip: number,
  lean: number,
  shoulder: number,
  forward: number,
  twist: number,
  pelvis: number,
  cloth: P,
) {
  const [, , collar, hem] = styles[style];
  const fine = style % 2 === 1;
  const bulky = style === 4 || style === 0;
  const w = fine ? 0.906 : 1;
  const bottom = hip + [-0.047, -0.006, -0.129, -0.022, -0.038, -0.023][style];
  const lapel = shoulder + 0.031;
  const waist = fine ? 0.145 : 0.164;
  const seat: Ring = [
    0,
    bottom,
    -0.005,
    w * (bulky ? 0.215 : 0.203),
    style === 2 ? 0.16 : 0.143,
    0,
    hem - 1,
    fine ? 36 : 43,
    0.84,
    pelvis,
  ];
  const middle: Ring = [
    lean * 0.386,
    hip + 0.152,
    forward * 0.26,
    waist + 0.006,
    0.116,
    0,
    184,
    fine ? 36 : 40,
    0.946,
    pelvis * 0.36,
  ];
  const chest: Ring = [
    lean * 0.86,
    shoulder - 0.116,
    forward - 0.003,
    w * 0.193,
    0.123,
    0,
    128,
    fine ? 37 : 42,
    1.02,
    twist * 0.81,
  ];
  const line: Ring = [
    lean,
    shoulder - 0.002,
    forward,
    w * 0.177,
    0.098,
    0,
    collar + 18,
    fine ? 34 : 39,
    1.04,
    twist,
  ];
  const opening: Ring = [
    lean,
    lapel + 0.024,
    forward,
    0.064,
    0.066,
    0,
    collar + (style === 2 ? 8 : 3),
    16,
    0.78,
    twist,
  ];
  if (d >= 3) {
    chest[3] *= 1.22;
    chest[4] *= 1.17;
    band(cloth, [seat, chest, opening], 'coat');
    return;
  }
  if (d === 2) {
    band(cloth, [seat, middle, chest, line, opening], 'coat');
  } else {
    const trim = bulky ? 0.216 : 0.204;
    const puff = style === 2 ? 0 : 0.014;
    band(
      cloth,
      [
        [0, bottom - 0.009, -0.008, trim * w * 0.957, 0.142, 0, hem, 36, 0.5, pelvis],
        seat,
        [
          0,
          bottom + 0.028,
          -0.006,
          trim * w,
          style === 2 ? 0.163 : 0.143,
          0,
          hem - 6,
          fine ? 37 : 43,
          1.04,
          pelvis,
        ],
        [
          lean * 0.18,
          bottom + 0.072,
          0,
          (trim + puff) * w,
          0.141,
          0,
          hem - 15,
          fine ? 36 : 42,
          0.99,
          pelvis * 0.61,
        ],
        middle,
        [
          lean * 0.66,
          hip + 0.265,
          forward * 0.71,
          (0.178 + puff) * w,
          0.116,
          0,
          155,
          fine ? 35 : 44,
          0.965,
          twist * 0.4,
        ],
        chest,
        [
          lean,
          shoulder - 0.05,
          forward,
          w * 0.203,
          0.119,
          0,
          collar + 29,
          fine ? 39 : 44,
          0.995,
          twist,
        ],
        line,
        [lean, lapel + 0.009, forward, w * 0.104, 0.078, 0, collar + 10, 24, 0.96, twist],
        opening,
      ],
      'coat',
    );
  }
  if (d === 2)
    band(skinTone, [
      [lean, lapel - 0.014, forward, 0.069 * w, 0.058, 0, 0, 0, 0.69],
      [lean, hip + 0.64, forward + 0.006, 0.057 * w, 0.061, 0, 0, 0, 0.58],
    ]);
  if (d < 2 && style === 4) {
    band(
      cloth,
      [
        [lean, shoulder - 0.064, forward - 0.062, 0.148, 0.126, 0, 117, 41, 0.73, twist],
        [lean, shoulder + 0.035, forward - 0.046, 0.143, 0.119, 0, 100, 33, 0.88, twist],
        [lean, shoulder + 0.079, forward - 0.04, 0.093, 0.086, 0, 85, 22, 0.94, twist],
      ],
      'coat',
    );
  }
}

function hairstyle(
  band: Band,
  style: number,
  hip: number,
  lean: number,
  z: number,
  turn: number,
  wave: number,
) {
  const xo = lean + turn * 0.046;
  if (style === 5) {
    const hang = xo + wave * 0.018;
    band(
      fabric,
      [
        [xo, hip + 0.732, z - 0.071, 0.022, 0.035, 0, 27, 9, 1.04, turn],
        [xo, hip + 0.676, z - 0.096, 0.031, 0.039, 0, 63, 13, 1, turn],
        [hang, hip + 0.578, z - 0.123, 0.045, 0.04, 0, 84, 9, 0.89, turn],
        [hang, hip + 0.45, z - 0.167, 0.042, 0.043, 0, 108, 9, 1.02, turn],
        [hang + 0.012 * wave, hip + 0.375, z - 0.176, 0.012, 0.019, 0, 113, 4, 0.98, turn],
        [hang + 0.012 * wave, hip + 0.368, z - 0.175, 0, 0, 0, 113, 0, 0.88, turn],
      ],
      'hair',
    );
  } else if (style === 1 || style === 3) {
    const bob = style === 3;
    const tail = bob ? 0.556 : 0.285;
    const spread = bob ? 0.101 : 0.118;
    band(
      fabric,
      [
        [xo, hip + 0.736, z - 0.025, 0.084, 0.047, 0, 28, 16, 1, turn],
        [xo, hip + 0.678, z - 0.035, 0.094, 0.053, 0, 50, 22, 1.02, turn],
        [xo, hip + 0.603, z - 0.056, spread, 0.042, 0, 71, 23, 1.01, turn],
        [
          xo + wave * 0.008,
          hip + tail + 0.024,
          z - (bob ? 0.036 : 0.135),
          spread * 0.89,
          0.059,
          0,
          bob ? 78 : 139,
          bob ? 21 : 29,
          0.93,
          turn * 0.67,
        ],
        [
          xo + wave * 0.011,
          hip + tail,
          z - (bob ? 0.026 : 0.136),
          spread * 0.56,
          0.039,
          0,
          bob ? 80 : 143,
          13,
          0.76,
          turn * 0.61,
        ],
        [
          xo + wave * 0.013,
          hip + tail - 0.012,
          z - (bob ? 0.02 : 0.134),
          0,
          0,
          0,
          bob ? 79 : 143,
          0,
          0.66,
          turn * 0.56,
        ],
      ],
      'hair',
    );
  }
}

function backpack(
  band: Band,
  g: Geometry,
  point: Pose,
  hip: number,
  lean: number,
  z: number,
  turn: number,
  bag: number | undefined,
  detail: number,
) {
  const c: P = bag === undefined ? [0.238, 0.137, 0.082] : bags[bag];
  const x = lean * 0.62 + turn * 0.15,
    base = hip + 0.041;
  const row = (h: number, w: number, r: number, v: number, b: number): Ring => [
    x + turn * (v - 0.15),
    base + h,
    z - v,
    w,
    r,
    0,
    0,
    0,
    b,
    turn,
  ];
  const full = [
    row(0, 0.084, 0.041, 0.184, 0.53),
    row(0.023, 0.143, 0.078, 0.191, 0.72),
    row(0.082, 0.151, 0.092, 0.191, 1),
    row(0.337, 0.147, 0.091, 0.186, 1.06),
    row(0.39, 0.114, 0.069, 0.164, 1.04),
    row(0.411, 0.068, 0.058, 0.146, 0.86),
    row(0.414, 0.001, 0.001, 0.145, 0.52),
  ];
  band(c, detail < 2 ? full : [full[1], full[3], full[5]], 'bag');
  if (detail > 1) return;
  const trim = scale(c, 0.67);
  band(
    trim,
    [
      row(0.06, 0.092, 0.021, 0.268, 0.67),
      row(0.07, 0.116, 0.027, 0.271, 0.88),
      row(0.176, 0.116, 0.026, 0.271, 1.08),
      row(0.197, 0.103, 0.013, 0.267, 0.87),
    ],
    'bag',
  );
  const back = (x0: number, h: number, depth: number) =>
    point(x + x0 + turn * (depth - 0.15), base + h, z - depth + turn * x0);
  // Webbing handle, a raised top seam, and side binding on the front pocket.
  const web = scale(c, 0.48);
  g.beam(back(-0.049, 0.382, 0.151), back(-0.033, 0.445, 0.156), 0.015, web);
  g.beam(back(0.049, 0.382, 0.151), back(0.033, 0.445, 0.156), 0.015, web);
  g.beam(back(-0.033, 0.445, 0.156), back(0.033, 0.445, 0.156), 0.015, web);
  g.beam(back(-0.108, 0.338, 0.251), back(0.108, 0.338, 0.251), 0.007, web);
  for (const side of [-1, 1]) {
    g.beam(back(side * 0.108, 0.338, 0.251), back(side * 0.143, 0.286, 0.224), 0.009, web);
    g.beam(back(side * 0.143, 0.286, 0.224), back(side * 0.143, 0.079, 0.225), 0.009, web);
  }
  g.beam(back(-0.027, 0.278, 0.28), back(0.027, 0.278, 0.28), 0.024, leather, 0.009);
  g.beam(back(-0.021, 0.279, 0.285), back(0.021, 0.279, 0.285), 0.005, [0.614, 0.496, 0.34]);
  g.beam(back(-0.097, 0.164, 0.297), back(0.097, 0.164, 0.297), 0.009, leather);
  g.beam(back(0.062, 0.164, 0.302), back(0.057, 0.128, 0.304), 0.008, [0.891, 0.687, 0.384]);
  for (const side of [-1, 1]) {
    const u = side * 0.122 + lean,
      sh = hip + 0.51,
      rear = z + turn * side * 0.122;
    const harness = bag === undefined ? leather : scale(c, 0.57);
    g.beam(back(side * 0.097, 0.357, 0.149), point(u, sh, rear - 0.055), 0.036, harness, 0.025);
    g.beam(point(u, sh, rear - 0.055), point(u, sh + 0.002, rear + 0.058), 0.035, harness, 0.019);
    g.beam(
      point(u, sh + 0.002, rear + 0.058),
      point(u + side * 0.03, hip + 0.353, rear + 0.109),
      0.032,
      harness,
      0.02,
    );
    g.beam(
      point(u + side * 0.03, hip + 0.353, rear + 0.109),
      point(u + side * 0.048, hip + 0.159, rear),
      0.032,
      harness,
      0.021,
    );
  }
}
// Clothing is a clue, facial identity is not. Each group of three in a
// pursuit uses distinct faces even when the requested coats are identical.
export function appearance(actor: Walker) {
  const outfit = actor.coat ?? actor.id % styles.length;
  const face =
    actor.coat === undefined
      ? (Math.floor(actor.id / 6) + Math.floor(outfit / 2)) % 3
      : actor.id % 3;
  return { outfit, face: 2 * face + (outfit % 2) };
}

export function pedestrians(
  g: Geometry,
  camera: Lens,
  walkers: Walker[],
  span: number[],
  time = 0,
  decals: Geometry = g,
) {
  const cos = Math.cos(camera.yaw),
    sin = Math.sin(camera.yaw);
  const c = Math.cos(camera.pitch),
    s = Math.sin(camera.pitch);
  const ground = height(camera);
  for (const actor of walkers) {
    const dx = actor.x - camera.x,
      dz = actor.z - camera.z;
    const forward = dx * cos + dz * sin;
    const side = dz * cos - dx * sin;
    if (forward < -2 || Math.abs(side) > span[0] * (forward + 7) + 4) continue;
    const floor = height(actor);
    const dy = 0.87 - 1.68 + floor - ground;
    const depth = c * forward + dy * s;
    const outside = (offset: number, slope: number) =>
      Math.abs(offset) > depth * slope + 1.42 * Math.hypot(1, slope);
    if (depth < -1.42 || outside(side, span[0]) || outside(dy * c - forward * s, span[1])) continue;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.34) continue;
    const range = dist / camera.zoom;
    const detail = range < 3.45 ? 0 : range < 7.6 ? 1 : range < 14 ? 2 : range < 35 ? 3 : 4;
    const id = actor.id,
      { outfit: style, face } = appearance(actor);
    const hasBag = !actor.passing && (actor.bag !== undefined || id % 7 === 3);
    const sex = style % 2;
    const size = (sex ? 0.938 : 0.992) + 0.032 * Math.sin(id * 23.1);
    const build = 1 + 0.043 * Math.cos(id * 17.45) + (face === 2 ? 0.058 : 0);
    const idle = !!actor.idle;
    const effort = idle ? 0 : (actor.pace ?? 1);
    const phone = actor.coat === undefined && !actor.companion && id % 11 === 2;
    const looking = phone ? 0.5 + 0.5 * Math.sin(0.78 * time + id * 5) : 0;
    const length = 1.308 + 0.068 * Math.cos(id * 3.4) - sex * 0.046;
    const progress = actor.metres / (size * length) + id * 0.235 + 1,
      phase = progress - Math.floor(progress);
    const turn =
      (1 - effort) * Math.sin(id * 6.73) * 0.34 + effort * Math.cos((phase - 0.055) * tau);
    const weight = idle
      ? 0.72 * Math.sin(id * 5.7) + 0.17 * Math.sin(time * 0.83 + id)
      : Math.sin(phase * tau);
    const sway = Math.sin(id * 6.73 + time * (1.15 + 0.14 * Math.sin(id * 3.51)));
    const breathing = 0.0043 * sway;
    const footHeight = detail < 4 ? footLevel(actor) : floor + 0.049;
    g.offset =
      detail < 3 ? floor + Math.min(0.087, Math.max(-0.036, footHeight - floor)) : footHeight;
    const hip = 0.927 - effort * (0.005 + 0.017 * Math.cos((phase - 0.053) * tau * 2));
    const pelvis = 0.092 * turn;
    const twist = -0.118 * turn + 0.028 * sway;
    const lean = 0.018 * weight + 0.003 * sway;
    const posture =
      0.021 + 0.008 * Math.sin(id * 14.2) + (face === 2 ? 0.017 : 0) + (idle ? 0 : 0.017);
    const shoulder = hip + 0.506 + breathing;
    const angleX = Math.cos(actor.yaw),
      angleZ = Math.sin(actor.yaw);
    const point: Pose = (x, y, z) => [
      actor.x + size * (angleZ * x * build + angleX * z),
      size * y,
      actor.z + size * (angleZ * z - angleX * x * build),
    ];
    const light = illumination(actor);
    const shadeLevel = 0.908 + 0.172 * light.strength + 0.051 * Math.cos(id * 58);
    const ambient = actor.coat === undefined;
    const tint = ambient ? palettes[Math.floor(id / 6) % palettes.length] : fabric;
    const coat: P = style === 2 ? scale(tint, 1.12) : tint;
    const pants: P = ambient ? palettes[(id * 17 + 1) % palettes.length] : denim;
    const band = tailor(g, point, style, detail, actor.yaw - light.yaw, shadeLevel, !!actor.ghost);
    const bias = 0.003 + Math.min(0.026, dist * 0.00055);
    const level = Math.abs(footHeight - floor) < 0.075;
    decals.offset = g.offset;
    if (level) {
      decals.disc(actor.x, bias, actor.z, 0.42, 0.514, shade, 4);
      if (detail < 4) cast(decals, actor, light.yaw, bias, light.strength);
    }
    for (const dir of [-1, 1]) {
      const start = phase + (dir < 0 ? 0.5 : 0),
        x = dir * (sex ? 0.085 : 0.095);
      const stance = idle ? 0.021 * dir * (0.73 + weight) : -0.014 * dir;
      const ankle = idle
        ? {
            z: dir * 0.079 * Math.sin(id * 11.4 + 1),
            y: 0.086,
            kneeY: 0.512,
            kneeZ: 0.047,
            lift: 0,
          }
        : stride(start, length, hip);
      if (!idle && effort < 1) {
        ankle.z *= effort;
        ankle.y = 0.086 + (ankle.y - 0.086) * effort;
        ankle.kneeZ = 0.054 + (ankle.kneeZ - 0.054) * effort;
        ankle.kneeY = 0.512 + (ankle.kneeY - 0.512) * effort;
      }
      let step = ankle;
      if (detail < 3) {
        const [fx, , fz] = point(x + stance, 0, ankle.z + 0.052);
        const contact = footLevel({ x: fx, z: fz }) - g.offset;
        const delta = Math.abs(contact) < 0.42 ? contact : 0;
        if (Math.abs(delta) > 0.001)
          step = legPose(hip, ankle.z, ankle.y + delta / size, ankle.lift);
        // Each heel gets its own occlusion shadow at the surface, never a
        // horizontal plate across the ankle when the shoe leaves the ground.
        if (ankle.y < 0.129) {
          const shadow = (w: number, l: number): P => [
            fx + angleZ * w + angleX * l,
            delta + bias * 1.34,
            fz + angleZ * l - angleX * w,
          ];
          decals.quad(
            shadow(-0.158, -0.236),
            shadow(0.158, -0.236),
            shadow(0.158, 0.236),
            shadow(-0.158, 0.236),
            shade,
            4,
          );
        }
      }
      legs(band, style, detail, dir, x, hip, step, pants, pelvis, start, stance);
      if (detail < 4) {
        const armX = dir * (sex ? 0.186 : 0.207);
        const swing = idle
          ? 0.097 * dir + 0.07 * sway
          : -dir * turn * (0.82 + 0.113 * Math.sin(id * 16));
        const uy = shoulder + 0.012 * weight * dir;
        const uz = posture + armX * twist;
        const bend = idle ? Math.max(0, Math.sin(id * 11 + dir * 0.88)) : 0.22;
        const grip = hasBag && id % 3 !== 2 && dir === (id % 2 === 0 ? -1 : 1) && !phone;
        arm(
          g,
          point,
          phone && dir === 1,
          grip,
          skin[face],
          band,
          style,
          detail,
          dir,
          lean + armX,
          uy,
          uz,
          swing,
          twist,
          coat,
          bend,
        );
      }
    }
    body(band, skin[face], style, detail, hip, lean, shoulder, posture, twist, pelvis, coat);
    const headTurn =
      twist * 0.27 +
      0.073 * Math.sin(time * 0.92 + id * 7.43) +
      0.183 * Math.pow(Math.sin(time * 0.5 + id * 11), 5) +
      (actor.companion || 0) * (0.28 + 0.26 * Math.sin(time * 1.3 + id)) -
      0.176 * looking;
    const headTilt =
      (idle ? -0.029 : -0.058) -
      0.39 * looking +
      0.026 * sway +
      (idle ? 0 : 0.014 * Math.sin(tau * phase * 2));
    const ct = Math.cos(headTurn),
      st = Math.sin(headTurn),
      ca = Math.cos(headTilt),
      sa = Math.sin(headTilt);
    const base = hip + 0.574 + breathing * 0.49;
    if (detail < 2)
      neck(
        g,
        face,
        (x, y, z) => point(lean + x, base + y, posture + z),
        shadeLevel,
        (sex ? 0.918 : 1) * (face === 2 ? 1.08 : 1),
        !!actor.ghost,
      );
    const head: Pose = (x, y, z) => {
      const u = x * ct - z * st,
        v = x * st + z * ct;
      return point(lean + u, base + y * ca + v * sa, posture + 0.011 + v * ca - y * sa);
    };
    portrait(
      g,
      face,
      Math.min(3, detail),
      head,
      shadeLevel,
      !!actor.ghost,
      detail === 0 ? eyeClosure(id, time) : 0,
    );
    if (sex && detail < 3) {
      const hair =
        style === face
          ? band
          : tailor(g, point, face, detail, actor.yaw - light.yaw, shadeLevel, !!actor.ghost);
      hairstyle(hair, face, hip - 0.026, lean, posture + 0.011, headTurn, weight);
    }
    if (hasBag) backpack(band, g, point, hip, lean, posture, twist, actor.bag, detail);
  }
  g.offset = decals.offset = 0;
}
