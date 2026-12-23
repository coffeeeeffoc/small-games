import {
  type Geometry,
  type Lens,
  type P,
  type Walker,
  type Point,
  scale,
  benchTop,
} from './street.ts';
import { distant } from './distance.ts';
import { visitor, attention, type Visitor } from './wardrobe.ts';
import { headwear, scarf, satchel, shoppingBag, webbing } from './accessories.ts';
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
  // Smooth the fully extended pose; snapping a straight knee to a square
  // root at the next frame used to create a kick just before landing.
  const slack = 0.436 ** 2 - d * d * 0.25;
  const bend = Math.sqrt(0.00045 + (slack + Math.hypot(slack, 0.0036)) * 0.5) / d;
  return { z, y, kneeZ: z * 0.5 + h * bend, kneeY: y + 0.5 * h + z * bend, lift };
}
type Step = ReturnType<typeof legPose>;
function soleRoll(phase: number, lift: number, effort: number) {
  const t = phase - Math.floor(phase);
  return (
    effort *
    (lift > 0
      ? 0.017 + 0.038 * Math.cos(lift * Math.PI)
      : 0.055 * Math.max(0, (t - 0.477) / 0.123) ** 2 - 0.021 * Math.max(0, 1 - t / 0.095) ** 2)
  );
}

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
  cut: number,
  coatHem: number,
  covered: boolean,
  effort: number,
  seated: boolean,
) {
  const [, , , , , , knee, ankle, hem] = styles[style];
  const { kneeY, kneeZ, z, y, lift } = step;
  const loose = style === 1 || style === 5;
  const fit = style === 2 ? 1.07 : style % 2 === 1 ? 0.914 : 1;
  const thigh = fit * 0.096,
    calf = fit * (loose ? 0.088 : 0.074) * cut,
    cuff = fit * (loose ? 0.085 : 0.063) * cut;
  const kneeX = x * (0.966 + Math.sin(phase * tau) * 0.023);
  const footX = x + stance;
  const seat = style === 2 ? 246 : style === 0 ? 240 : 230;
  const kneeV = style === 3 ? 330 : 339;
  const hemY = y + (style === 3 ? 0.041 : loose ? -0.009 : 0.012);
  // Tuck the thigh inside the hem. A full thigh running up to the hip
  // would break through a long blazer on the forward half of a step.
  const start = hip - coatHem + 0.017,
    drop = hip - start;
  const tuck = Math.max(-0.041, Math.min(0.073, (kneeZ * drop) / (hip - kneeY)));
  const top: Ring = [
    x * 0.84,
    start,
    tuck * 0.74,
    thigh * 0.833,
    0.074,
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
  if (seated) {
    // Rotate the thigh section through a right angle into the shin. A
    // standing leg with its hip simply lowered would flatten into the seat.
    if (detail === 3) end[1] = y - 0.069;
    const seatRing: Ring = [x, hip, -0.075, thigh, 0, side * 20, seat, 17, 0.7, 0, 0.091];
    const bend: Ring = [kneeX, kneeY, kneeZ, calf, 0.075, knee * side, kneeV, 11, 1.02, 0, 0.041];
    const lap: Ring = [x, hip - 0.006, 0.168, thigh, 0.015, side * 20, 284, 16, 0.97, 0, 0.093];
    const fold: Ring = [
      kneeX,
      kneeY + 0.025,
      kneeZ - 0.068,
      calf * 1.07,
      0.034,
      knee * side,
      324,
      13,
      1.06,
      0,
      0.079,
    ];
    const shin: Ring = [
      kneeX,
      kneeY - 0.109,
      kneeZ + 0.018,
      calf,
      0.069,
      knee * side,
      363,
      9,
      0.83,
    ];
    band(
      pants,
      detail < 3 ? [seatRing, lap, fold, bend, shin, end] : [seatRing, bend, end],
      'trousers',
    );
  } else if (covered) {
    // Only the shin below the moving skirt can be visible. Finish it inside
    // the lining instead of drawing knees through the fabric on a long step.
    const level = Math.max(hemY + 0.09, hip - 0.458);
    const f = (kneeY - level) / Math.max(0.08, kneeY - hemY);
    const depth = kneeZ + (z - kneeZ) * f;
    const start: Ring = [kneeX * 0.82, level, depth * 0.824, 0.045, 0.053, 0, 0, 0, 0.62];
    if (detail === 3) end[1] = y - 0.069;
    band(pants, [
      start,
      [kneeX * 0.96, level - 0.056, depth + (z - depth) * 0.16, 0.054, 0.057],
      end,
    ]);
  } else if (detail <= 1) {
    const dip = kneeZ * 0.69 + tuck * 0.31;
    band(
      pants,
      [
        top,
        [
          x,
          start * 0.69 + kneeY * 0.31,
          kneeZ * 0.31 + tuck * 0.69,
          thigh * 0.986,
          0.098 * fit,
          side * 22,
          274,
          17,
          0.93,
        ],
        [
          kneeX,
          kneeY * 0.69 + start * 0.31,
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
      'trousers',
    );
  } else {
    if (detail >= 3) end[1] = y - 0.069;
    band(pants, [top, joint, end], 'trousers');
  }
  if (detail >= 3) return;
  const ox = footX + side * 0.005,
    l = style % 2 === 1 ? 0.94 : 1;
  const angle = 0.09 * side;
  // Roll from the heel onto the toe, with the opposite edge staying at
  // sole level. Fade the cycle out when stopping, including mid-stride.
  const roll = soleRoll(phase, lift, effort);
  const tilt = -roll;
  const sole: Ring = [
    ox,
    y - 0.085 + Math.abs(roll),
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
    y - 0.056 + Math.abs(roll),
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
    y - 0.034 + Math.abs(roll) * 0.91,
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
    y + 0.019 + Math.max(0, roll) * 0.85,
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
    y + 0.04 + Math.max(0, roll) * 0.97,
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
      [
        ox,
        y - 0.049 + Math.abs(roll) * 0.94,
        z + 0.059,
        0.061 * l,
        0.14 * l,
        0,
        0,
        0,
        1.07,
        -angle,
        tilt,
      ],
      toe,
    ]);
    band(white ? fabric : [0.674, 0.674, 0.701], [toe, high, heel], 'shoe');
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
  bend: number,
  gesture: number,
  checking: number,
  seat: 'lap' | 'bench' | 'knee' | undefined,
  shopper?: P,
) {
  const [, , , , sleeve, cuff] = styles[style];
  const sex = style % 2,
    fit = sex ? 0.886 : 1;
  const shoulder = y - 0.057;
  // Every sleeve starts *inside* the coat. Keep the crown and the socket
  // even when the forearm is simplified or a hand is holding something.
  const bu = sleeve * side,
    tu = (sleeve - 11) * side;
  const seam: Ring = [
    x - 0.093 * side,
    y + 0.002,
    z - 0.093 * side * angle,
    0,
    0,
    tu - side * 9,
    105,
    0,
    0.98,
    angle,
  ];
  const crown: Ring = [
    x - 0.041 * side,
    y - 0.011,
    z - 0.041 * side * angle,
    0.064 * fit,
    0.081 * fit,
    tu,
    113,
    7,
    1.06,
    angle,
  ];
  const upper: Ring = [
    x - 0.005 * side,
    shoulder,
    z,
    0.073 * fit,
    0.09 * fit,
    tu,
    125,
    6,
    1.02,
    angle,
  ];
  if (grip && detail < 3) {
    const u = x + side * 0.054,
      elbow = shoulder - 0.282;
    const wx = x - side * 0.057,
      wy = y - 0.201 + swing * 0.009;
    const du = sleeve * side;
    band(
      jacket,
      [
        seam,
        crown,
        upper,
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
  const read = phone ? checking : 0;
  // Rest a hand on the slat, over the lap or above a knee. The elbow
  // rises from that resting pose when answering a companion.
  const rest =
    seat === 'bench'
      ? -0.211
      : seat === 'lap'
        ? 0.031
        : seat
          ? 0.171
          : swing * (phone ? 0.22 : 0.378) - 0.059;
  const free = 1 - gesture - read;
  const a = rest * free + gesture * 1.337 + read * 0.478;
  const restingFore = seat === 'bench' ? 0.481 : seat === 'lap' ? 1.167 : 1.163;
  const fore = seat
    ? restingFore * free + gesture * 2.064 + read * 2.13
    : (a + 0.109 + bend + 0.118 * Math.max(0, swing) + gesture * 0.365) * (1 - read) + 2.13 * read;
  const ex = x + (0.027 + gesture * 0.06 + (shopper ? 0.043 : 0)) * side,
    ey = shoulder - 0.292 * Math.cos(a),
    ez = z + 0.292 * Math.sin(a);
  const tuck = seat === 'bench' ? -0.059 : seat === 'lap' ? 0.184 : seat ? 0.132 : 0.024;
  const hx = ex - (tuck * free + 0.095 * (gesture + read)) * side,
    hy = ey - 0.269 * Math.cos(fore),
    hz = ez + 0.269 * Math.sin(fore);
  const joint = (a + fore) * 0.5;
  const elbow: Ring = [
    ex,
    ey,
    ez,
    0.058 * fit,
    0.069 * fit * Math.cos(joint),
    bu,
    177,
    5,
    0.91,
    angle,
    0.069 * fit * Math.sin(joint),
  ];
  const sinFore = Math.sin(fore),
    cosFore = Math.cos(fore);
  const wrist: Ring = [
    hx,
    hy,
    hz,
    0.043 * fit,
    0.047 * fit * cosFore,
    bu,
    cuff - 4,
    4,
    0.84,
    angle,
    0.047 * fit * sinFore,
  ];
  if (detail <= 1)
    band(
      jacket,
      [
        seam,
        crown,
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
        [
          ex,
          ey - 0.037 * cosFore,
          ez + (hz - ez) * 0.142,
          0.062 * fit,
          0.063 * fit * cosFore,
          bu,
          190,
          5,
          1.04,
          angle,
          0.063 * fit * sinFore,
        ],
        [
          hx * 0.62 + ex * 0.38,
          hy * 0.62 + ey * 0.38,
          hz * 0.62 + ez * 0.38,
          0.057 * fit,
          0.061 * fit * cosFore,
          bu,
          219,
          5,
          0.96,
          angle,
          0.061 * fit * sinFore,
        ],
        [
          hx,
          hy + 0.031 * cosFore,
          hz - 0.031 * sinFore,
          0.052 * fit,
          0.056 * fit * cosFore,
          bu,
          cuff - 12,
          5,
          1.08,
          angle,
          0.056 * fit * sinFore,
        ],
        wrist,
      ],
      'coat',
    );
  else band(jacket, [seam, crown, upper, elbow, wrist], 'coat');
  if (detail > 2) {
    band(hand, [
      [hx, hy, hz, 0.034, 0.036],
      [hx, hy - 0.118 * cosFore, hz + 0.118 * sinFore, 0.018, 0.019],
    ]);
    if (shopper)
      band(shopper, [
        [hx, hy - 0.108, hz, 0, 0],
        [hx + 0.033 * side, hy - 0.19, hz, 0.085, 0.137],
        [hx + 0.068 * side, hy - 0.476, hz, 0.085, 0.153],
      ]);
    return;
  }
  if (shopper) shoppingBag(g, point, shopper, hx, hy, hz, swing, side);
  // Rotate palm and fingertips with the forearm, including when pointing.
  const handAngle = shopper
    ? 0
    : seat
      ? 1.423 * free + 1.89 * (read + gesture)
      : fore * (phone ? 0.926 : 0.82);
  const hc = Math.cos(handAngle),
    hs = Math.sin(handAngle);
  if (phone) {
    // The handset rotates with the wrist. At rest the glass is turned in
    // towards the hip; during a check the raised screen faces the reader.
    const yaw = (1 - read) * 1.432;
    const pitch = handAngle + 0.614 * read;
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      v = Math.cos(pitch),
      h = Math.sin(pitch);
    const mobile = (u: number, y: number, d: number) => {
      const across = u * s + d * c;
      return point(
        hx - 0.025 * side + u * c - d * s,
        hy - 0.062 * hc - y * v + across * h,
        hz + 0.062 * hs + y * h + across * v,
      );
    };
    g.beam(mobile(0, -0.042, 0), mobile(0, 0.102, 0), 0.073, [0.094, 0.102, 0.117], 0.011);
    g.quad(
      mobile(-0.032, 0.097, 0.007),
      mobile(0.032, 0.097, 0.007),
      mobile(0.032, -0.037, 0.007),
      mobile(-0.032, -0.037, 0.007),
      scale([0.48, 0.68, 0.86], 0.17 + 0.82 * read),
      6,
    );
    g.beam(
      mobile(-0.021, 0.076, -0.007),
      mobile(-0.021, 0.093, -0.007),
      0.013,
      [0.191, 0.216, 0.237],
    );
  }
  const fingers = (rings: Ring[]) => {
    for (const r of rings) {
      const v = r[1] - hy,
        d = r[2] - hz;
      r[1] = hy + v * hc + d * hs;
      r[2] = hz + d * hc - v * hs;
      r[10] = r[4] * hs;
      r[4] *= hc;
    }
    band(hand, rings, 'solid', true);
  };
  const fz = hz;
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
      const length =
        [0.041, 0.057, 0.064, 0.056][k] *
        fit *
        (shopper || phone ? 0.47 : k === 3 ? 1 + gesture * 0.34 : 1 - gesture * 0.48);
      fingers([
        [a, hy - 0.072, z0, 0.012, 0.011, 0, 0, 0, 0.81],
        [a - 0.004 * side, hy - 0.092, z0, 0.01, 0.009, 0, 0, 0, 0.89],
        [a - 0.015 * side, hy - 0.068 - length, z0 + 0.002, 0.008, 0.008, 0, 0, 0, 0.827],
        [a - 0.022 * side, hy - 0.079 - length, z0 + 0.003, 0.004, 0.005, 0, 0, 0, 0.669],
      ]);
    }
  } else
    palm.push(
      [hx - 0.012 * side, hy - 0.132, fz - 0.004, 0.014 * fit, 0.027 * fit, 0, 0, 0, 0.74],
      [hx - 0.021 * side, hy - 0.142, fz, 0.002, 0.005, 0, 0, 0, 0.65],
    );
  fingers(palm);
  if (detail === 0)
    fingers([
      [hx, hy - 0.034, fz + 0.024, 0.016, 0.013],
      [hx - side * 0.012, hy - 0.064, fz + 0.041, 0.013, 0.012],
      [hx - side * 0.018, hy - 0.085, fz + 0.046, 0.004, 0.004],
    ]);
}
// Let the hem follow both knees. Each section spans the two thighs at
// that height, so the skirt can open in the stride and settle at a stop.
function hemline(band: Band, color: P, hip: number, steps: Step[], weight: number, detail: number) {
  const ring = (drop: number, spread: number, light: number): Ring => {
    const level = hip - drop;
    const position = (p: Step) =>
      level >= p.kneeY
        ? (p.kneeZ * drop) / (hip - p.kneeY)
        : p.kneeZ + ((p.z - p.kneeZ) * (p.kneeY - level)) / (p.kneeY - p.y);
    const a = position(steps[0]),
      b = position(steps[1]);
    const depth = (b - a) * 0.5;
    return [
      weight * drop * 0.03,
      level,
      (a + b) * 0.5,
      spread + 0.52 * Math.abs(depth),
      spread * 0.773 + 0.082 * Math.abs(depth),
      0,
      0,
      0,
      light,
      Math.atan2(depth, 0.128) * 0.82,
      -0.008 * weight,
    ];
  };
  const top = ring(0, 0.161, 0.62),
    mid = ring(0.223, 0.198, 0.94);
  const bottom = ring(0.486, 0.239, 0.73);
  band(
    color,
    detail >= 2
      ? [top, mid, bottom]
      : [
          top,
          ring(0.092, 0.193, 0.89),
          mid,
          ring(0.363, 0.22, 0.97),
          ring(0.471, 0.241, 0.91),
          bottom,
        ],
    'bag',
  );
}

function coatDrop(style: number, look?: Visitor) {
  return look?.hem ?? [0.047, 0.023, 0.129, 0.031, 0.048, 0.028][style];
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
  look?: Visitor,
) {
  const [, , collar, hem] = styles[style];
  const fine = style % 2 === 1;
  const bulky = style === 4 || style === 0;
  const w = fine ? 0.906 : 1;
  const long = look?.outer === 'overcoat',
    padded = look?.outer === 'quilted';
  const bottom = hip - coatDrop(style, look);
  const lapel = shoulder + 0.031;
  const waist = (fine ? 0.145 : 0.164) + (look?.waist ?? 0) * 0.57 + (padded ? 0.017 : 0);
  const fullness = (look?.waist ?? 0) + (padded ? 0.015 : 0);
  const drape = long ? 0.035 + 0.019 * Math.abs(pelvis * 10) : 0;
  const fall = long ? pelvis * 2.94 : pelvis;
  const seat: Ring = [
    0,
    bottom,
    long ? 0.04 : 0.004,
    w * (long ? 0.233 : bulky || padded ? 0.215 : 0.203),
    (style === 2 ? 0.16 : 0.143) + drape,
    0,
    hem - 1,
    fine ? 36 : 43,
    0.84,
    fall,
  ];
  const middle: Ring = [
    lean * 0.386,
    hip + 0.152,
    forward * 0.26 + fullness * 0.52,
    waist + 0.006,
    0.116 + fullness * 0.61,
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
    0.123 + fullness * 0.32,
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
    opening[1] += 0.058;
    chest[3] *= 1.05;
    chest[4] *= 1.17;
    band(cloth, [seat, chest, line, opening], 'coat');
    return;
  }
  if (d === 2) {
    band(cloth, [seat, middle, chest, line, opening], 'coat');
  } else {
    const trim = long ? 0.233 : bulky || padded ? 0.216 : 0.204;
    const puff = style === 2 ? 0 : 0.014;
    band(
      cloth,
      [
        [0, bottom - 0.009, seat[2], trim * w * 0.957, seat[4] * 0.967, 0, hem, 36, 0.5, fall],
        seat,
        [
          0,
          bottom + 0.028,
          seat[2] * 0.94,
          trim * w,
          seat[4] * 0.982,
          0,
          hem - 6,
          fine ? 37 : 43,
          1.04,
          fall,
        ],
        [
          lean * 0.18,
          bottom + 0.072,
          seat[2] * 0.86,
          (trim + puff) * w,
          0.141 + drape * 0.83,
          0,
          hem - 15,
          fine ? 36 : 42,
          0.99,
          fall * 0.78,
        ],
        ...(long
          ? [[0, hip - 0.023, 0.007, w * 0.217, 0.167, 0, hem - 24, 39, 0.954, pelvis] as Ring]
          : []),
        middle,
        [
          lean * 0.66,
          hip + 0.265,
          forward * 0.71 + fullness * 0.41,
          (0.178 + puff) * w + fullness * 0.3,
          0.116 + fullness * 0.54,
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
  accent?: P,
) {
  const c: P = bag === undefined ? (accent ?? [0.238, 0.137, 0.082]) : bags[bag];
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
  band(c, detail < 2 ? full : [full[1], full[3], full[4], full[6]], 'bag');
  if (detail > 2) return;
  if (detail === 2) {
    band(
      scale(c, 0.74),
      [row(0.058, 0.09, 0.021, 0.265, 0.68), row(0.183, 0.116, 0.027, 0.265, 1)],
      'bag',
    );
    for (const side of [-1, 1])
      g.beam(
        point(x + side * 0.091, base + 0.352, z - 0.147),
        point(lean + side * 0.13, hip + 0.526, z - 0.031),
        0.027,
        leather,
      );
    return;
  }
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
    const u = side * 0.122 + lean;
    const rear = z + turn * side * 0.122;
    const harness = bag === undefined ? leather : scale(c, 0.57);
    webbing(
      g,
      point,
      [
        [x + side * 0.1, base + 0.352, rear - 0.146],
        [u, hip + 0.497, rear - 0.095],
        [u, hip + 0.533, rear - 0.049],
        [u, hip + 0.544, rear + 0.014],
        [u, hip + 0.519, rear + 0.077],
        [u + side * 0.01, hip + 0.435, rear + 0.109],
        [u + side * 0.023, hip + 0.354, rear + 0.113],
        [u + side * 0.04, hip + 0.24, rear * 0.7 + 0.09],
        [u + side * 0.048, hip + 0.159, rear * 0.5],
      ],
      0.019,
      harness,
    );
  }
}
// Clothing is a clue, facial identity is not. Each group of three in a
// pursuit uses distinct faces even when the requested coats are identical.
export function appearance(actor: Walker) {
  if (actor.coat === undefined) {
    const { outfit, face } = visitor(actor.id);
    return { outfit, face };
  }
  return { outfit: actor.coat, face: 2 * (actor.id % 3) + (actor.coat % 2) };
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
  const ground = height(camera) + (camera.lift || 0);
  // A vertical body with room for a raised arm. Do not spend the closest
  // two detail levels on somebody entirely behind the player.
  const sideMargin = 0.79 * Math.hypot(1, c * span[0]) + 1.11 * Math.abs(s) * span[0];
  const heightMargin = 1.36 * Math.hypot(1, span[1]);
  const near: { actor: Walker; dist: number; range: number; floor: number }[] = [];
  for (const actor of walkers) {
    const dx = actor.x - camera.x,
      dz = actor.z - camera.z;
    const forward = dx * cos + dz * sin;
    const side = dz * cos - dx * sin;
    if (forward < -2 || Math.abs(side) > span[0] * (forward + 7) + 4) continue;
    const floor = height(actor);
    const dy = 0.87 - 1.68 + floor - ground;
    const depth = c * forward + dy * s;
    if (
      depth < -1.35 ||
      Math.abs(side) > depth * span[0] + sideMargin ||
      Math.abs(dy * c - forward * s) > depth * span[1] + heightMargin
    )
      continue;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.34) continue;
    const range = dist / camera.zoom;
    if (actor.coat === undefined && range >= 32)
      distant(g, camera, actor, visitor(actor.id), dist, floor);
    else near.push({ actor, dist, range, floor });
  }
  // Limit the cost of fingers, eyelids and garment folds when several
  // parties meet. Nobody is removed; pursuit actors keep their detail.
  near.sort((a, b) => a.range - b.range);
  for (let i = 0; i < near.length; i++) {
    const { actor, range, dist, floor } = near[i];
    const priority = actor.coat === undefined ? i : 0;
    const detail =
      range < 3.45 && priority < 3
        ? 0
        : range < 7.6 && priority < 8
          ? 1
          : range < 14 && priority < 18
            ? 2
            : 3;
    const id = actor.id,
      { outfit: style, face } = appearance(actor);
    const look = actor.coat === undefined ? visitor(id) : undefined;
    const hasBag = !actor.passing && (actor.bag !== undefined || look?.carry === 'pack');
    const sex = style % 2;
    const size = look?.size ?? (sex ? 0.938 : 0.992) + 0.032 * Math.sin(id * 23.1);
    const build = look?.build ?? 1 + 0.043 * Math.cos(id * 17.45) + (face === 2 ? 0.058 : 0);
    const idle = !!actor.idle,
      seated = !!actor.seated;
    const effort = idle ? 0 : (actor.pace ?? 1);
    const phone = !!look?.phone;
    const gesture = look
      ? attention(look, time, actor.companion || 0, !!actor.overlook)
      : undefined;
    const length = look?.length ?? 1.308 + 0.068 * Math.cos(id * 3.4) - sex * 0.046;
    const progress = actor.metres / (size * length) + (look?.phase ?? id * 0.235) + 1,
      phase = progress - Math.floor(progress);
    const turn =
      (1 - effort) * Math.sin(id * 6.73) * 0.26 + effort * Math.cos((phase - 0.055) * tau);
    const sway = Math.sin(id * 6.73 + time * (1.15 + 0.14 * Math.sin(id * 3.51)));
    const resting = 0.7 * Math.sin(id * 5.7 + time * 0.38) + 0.19 * sway;
    const weight = resting * (1 - effort) + Math.sin((phase - 0.049) * tau) * effort;
    const breathing = 0.0043 * sway;
    const footHeight = footLevel(actor);
    g.offset =
      detail < 3 ? floor + Math.min(0.087, Math.max(-0.036, footHeight - floor)) : footHeight;
    const hip = seated
      ? benchTop / size + 0.088
      : 0.927 - effort * (0.005 + 0.017 * Math.cos((phase - 0.053) * tau * 2));
    const pelvis = 0.092 * turn;
    const roll = look?.roll ?? 1;
    const twist = -0.121 * turn * roll + 0.019 * sway + (gesture?.turn ?? 0) * 0.139;
    const lean = (seated ? 0.024 : 0.022 + 0.021 * (1 - effort)) * weight * roll + 0.004 * sway;
    const seatLean = id % 3 === 0 ? -0.076 : id % 3 === 1 ? 0.104 : 0.023;
    const posture =
      (seated ? seatLean + 0.012 * sway : 0.019) +
      (look?.tilt ?? (face === 2 ? 0.024 : 0.003)) +
      0.017 * effort +
      0.007 * weight * weight +
      0.031 * (gesture?.checking ?? 0);
    const shoulder = hip + 0.506 + breathing;
    const angleX = Math.cos(actor.yaw),
      angleZ = Math.sin(actor.yaw);
    const legsScale = seated ? 0 : (look?.legRatio ?? 0);
    const hipShift = seated ? 0 : weight * (0.021 + 0.017 * (1 - effort));
    const point: Pose = (x, y, z) => {
      const shift = hipShift * Math.max(0, 1 - Math.abs(hip - y) / 0.803);
      const shoulderLine = weight * x * 0.044 * Math.max(0, 1 - Math.abs(y - shoulder) / 0.32);
      x += shift;
      return [
        actor.x + size * (angleZ * x * build + angleX * z),
        size *
          (y +
            shoulderLine +
            legsScale * (y < hip ? y : hip - Math.min(1, (y - hip) / 0.51) * hip)),
        actor.z + size * (angleZ * z - angleX * x * build),
      ];
    };
    const light = illumination(actor);
    const shadeLevel = 0.938 + 0.17 * light.strength + 0.045 * Math.cos(id * 58);
    const coat: P = look?.coat ?? (style === 2 ? scale(fabric, 1.12) : fabric);
    const pants: P = look?.pants ?? denim;
    const legStyle = look?.legStyle ?? style;
    const yaw = actor.yaw - light.yaw;
    const band = tailor(
      g,
      point,
      style,
      detail,
      yaw,
      shadeLevel,
      !!actor.ghost,
      !!look,
      look?.outer === 'quilted',
    );
    const pantsBand =
      legStyle === style ? band : tailor(g, point, legStyle, detail, yaw, shadeLevel, false, true);
    const bias = 0.003 + Math.min(0.026, dist * 0.00055);
    const level = Math.abs(footHeight - floor) < 0.075;
    decals.offset = g.offset;
    if (level) {
      decals.disc(actor.x, bias, actor.z, 0.42, 0.514, shade, 4);
      cast(decals, actor, light.yaw, bias, light.strength);
    }
    const skirt = look?.skirt ? ([] as Step[]) : undefined;
    for (const dir of [-1, 1]) {
      const start = phase + (dir < 0 ? 0.5 : 0),
        x = dir * ((sex ? 0.085 : 0.095) + (seated ? 0.018 * Math.cos(id * 3.78) + 0.013 : 0));
      const stance = dir * ((1 - effort) * 0.023 * (0.81 + Math.sin(id * 2.59)) - 0.009 * effort);
      const ankle = seated
        ? {
            z: 0.454 + dir * 0.107 * Math.sin(id * 6.79) + (id % 3 === 0 ? 0.085 : 0.013),
            y: 0.086,
            kneeY: 0.539,
            kneeZ: 0.391 + 0.007 * dir,
            lift: 0,
          }
        : idle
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
      const rollUp = soleRoll(start, step.lift, effort);
      if (rollUp !== 0) {
        const joint = legPose(
          hip,
          step.z,
          step.y + Math.max(1.18 * rollUp, -0.63 * rollUp),
          step.lift,
        );
        step.kneeY = joint.kneeY;
        step.kneeZ = joint.kneeZ;
      }
      if (skirt) skirt.push(step);
      legs(
        pantsBand,
        legStyle,
        detail,
        dir,
        x,
        hip,
        step,
        skirt ? [0.124, 0.114, 0.119] : pants,
        pelvis,
        start,
        stance,
        skirt ? 0.77 : (look?.cuff ?? 1),
        coatDrop(style, look),
        !!skirt,
        effort,
        seated,
      );
      {
        const activeSide = look?.side ?? (id % 2 === 0 ? -1 : 1);
        const shopper = look?.carry === 'shopping' && dir === activeSide;
        const sling = look?.carry === 'sling' && dir === activeSide;
        const armX = dir * (sex ? 0.186 : 0.207) * (look?.shoulders ?? 1);
        // The upper arm trails the opposite knee. Its load changes its arc.
        const swing =
          -dir *
            effort *
            Math.cos((phase - 0.089) * tau) *
            (look?.armSwing ?? 0.81) *
            (shopper ? 0.34 : sling ? 0.68 : 1) +
          (1 - effort) * (0.076 * dir + 0.113 * sway);
        const uy = shoulder + 0.0036 * weight * dir * roll;
        const uz = posture + armX * twist;
        const bend =
          (look?.armBend ?? 0.136) +
          (1 - effort) * 0.128 * (1 + sway) +
          0.054 * Math.sin((phase - 0.156) * tau) * dir * effort;
        const grip = hasBag && id % 3 !== 2 && dir === activeSide && !phone;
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
          shopper ? 0.042 : bend,
          activeSide === dir ? (gesture?.gesture ?? 0) : 0,
          gesture?.checking ?? 0,
          seated
            ? id % 3 === 0 && dir === -1
              ? 'bench'
              : id % 3 === 1
                ? 'lap'
                : 'knee'
            : undefined,
          shopper ? look.accent : undefined,
        );
      }
    }
    if (skirt) hemline(band, pants, hip, skirt, weight, detail);
    body(band, skin[face], style, detail, hip, lean, shoulder, posture, twist, pelvis, coat, look);
    const headTurn =
      twist * 0.29 + 0.063 * Math.sin(time * 0.92 + id * 7.43) + (gesture?.turn ?? 0);
    const headTilt =
      -0.025 -
      0.025 * effort +
      (gesture?.tilt ?? 0) +
      0.023 * sway +
      0.013 * Math.sin(tau * phase * 2) * effort;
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
      return point(
        lean + (u * (look?.jaw ?? 1)) / build,
        base + y * ca + v * sa,
        posture + 0.011 + v * ca - y * sa,
      );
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
    if (sex && face < 6 && detail < 3) {
      const hair =
        style === face ? band : tailor(g, point, face, detail, yaw, shadeLevel, !!actor.ghost);
      hairstyle(hair, face, hip - 0.026, lean, posture + 0.011, headTurn, weight);
    }
    if (look && detail === 3) {
      if (look.hat !== 'none')
        tailor(
          g,
          head,
          style,
          detail,
          yaw,
          shadeLevel,
          false,
        )(look.accent, [
          [0, 0.134, 0.011, 0.108, 0.126],
          [0, 0.219, 0.009, 0.097, 0.111],
          [0, 0.265, 0, 0, 0],
        ]);
      if (look.scarf)
        band(look.accent, [
          [lean, shoulder - 0.05, posture + 0.021, 0.141, 0.139],
          [lean, shoulder + 0.078, posture, 0.111, 0.118],
        ]);
    }
    if (look && detail <= 2) {
      headwear(g, head, look, detail, yaw, shadeLevel);
      if (look.scarf) scarf(band, look, lean, shoulder, posture, twist, weight, detail);
      if (look.carry === 'sling')
        satchel(g, point, band, look, hip, lean, posture, twist, weight, detail);
    }
    if (hasBag)
      backpack(band, g, point, hip, lean, posture, twist, actor.bag, detail, look?.accent);
  }
  g.offset = decals.offset = 0;
}
