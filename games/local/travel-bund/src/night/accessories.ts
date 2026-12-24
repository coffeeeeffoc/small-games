import type { Geometry, P } from './street.ts';
import { scale } from './street.ts';
import { tailor, type Band, type Pose, type Ring } from './attire.ts';
import type { Visitor } from './wardrobe.ts';

const trim: P = [0.101, 0.084, 0.072];
const piping: P = [0.61, 0.52, 0.36];

// These pieces move in the head frame so the peak and glasses follow both
// a nod and a turn. The hair below them is still the person's own portrait.
export function headwear(
  g: Geometry,
  head: Pose,
  look: Visitor,
  detail: number,
  yaw: number,
  light: number,
) {
  if (look.hat !== 'none' || look.face === 9) {
    const band = tailor(g, head, 0, detail, yaw, light, false);
    if (look.hat !== 'none') {
      const cap = look.hat === 'cap';
      const w = look.face === 7 || look.face === 1 || look.face === 3 ? 0.106 : 0.098;
      const top = cap ? 0.254 : 0.269;
      const rings: Ring[] = [
        [0, 0.142, 0.005, w, 0.115, 0, 0, 0, 0.71, 0, 0.016],
        [0, 0.179, 0.005, w + 0.002, 0.116, 0, 0, 0, 1, 0, 0.013],
        [0, 0.216, 0.001, w * 0.884, 0.099, 0, 0, 0, 1.04, 0, 0.007],
        [0, top - 0.014, -0.003, w * 0.5, 0.064, 0, 0, 0, 1.19],
        [0, top, -0.014, 0, 0, 0, 0, 0, 1],
      ];
      band(look.accent, rings, 'bag');
      if (cap) {
        const edge = scale(look.accent, 0.69);
        const brim = (s: number, f: number) =>
          head(
            s * 0.091,
            0.163 - 0.013 * s * s - 0.014 * f,
            0.082 + 0.111 * f - (0.042 + 0.019 * f) * s * s,
          );
        const steps = detail === 0 ? 8 : 4;
        for (let j = 0; j < steps; j++) {
          const a = (j * 2) / steps - 1,
            b = a + 2 / steps;
          g.quad(brim(a, 0), brim(b, 0), brim(b, 1), brim(a, 1), edge, 6);
        }
      } else if (detail < 2)
        band(
          scale(look.accent, 0.83),
          [
            [0, 0.138, 0.005, w + 0.003, 0.118, 0, 0, 0, 0.71, 0, 0.018],
            [0, 0.144, 0.005, w + 0.006, 0.122, 0, 0, 0, 1, 0, 0.018],
            [0, 0.176, 0.005, w + 0.006, 0.122, 0, 0, 0, 1.07, 0, 0.017],
            [0, 0.181, 0.005, w, 0.116, 0, 0, 0, 0.96, 0, 0.016],
          ],
          'bag',
        );
    }
    if (look.face === 9)
      band(
        [0.151, 0.103, 0.087],
        [
          [0, 0.026, -0.092, 0, 0],
          [0, 0.053, -0.109, 0.046, 0.045],
          [0, 0.097, -0.1, 0.045, 0.049],
          [0, 0.127, -0.081, 0, 0],
        ],
        'bag',
        true,
      );
  }
  if (!look.glasses || detail > 1) return;
  for (const sign of [-1, 1]) {
    const rim = (a: number, r: number) => {
      const x = 0.036 + Math.cos(a) * r;
      return head(sign * x, 0.106 + Math.sin(a) * r * 0.698, 0.114 - x * x * 3.15);
    };
    const n = detail === 0 ? 12 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        b = ((i + 1) * 2 * Math.PI) / n;
      g.quad(rim(a, 0.032), rim(b, 0.032), rim(b, 0.028), rim(a, 0.028), trim, 6);
    }
    g.beam(rim(0, 0.031), head(sign * 0.086, 0.104, -0.008), 0.0038, trim);
  }
  g.beam(head(-0.009, 0.112, 0.113), head(0.009, 0.112, 0.113), 0.0038, trim);
}

export function scarf(
  band: Band,
  look: Visitor,
  x: number,
  y: number,
  z: number,
  angle: number,
  sway: number,
  detail: number,
) {
  band(
    look.accent,
    [
      [x, y - 0.049, z + 0.019, 0.12, 0.121, 0, 0, 0, 0.77, angle, -0.038],
      [x, y + 0.031, z + 0.012, 0.128, 0.122, 0, 0, 0, 1.02, angle, -0.037],
      [x, y + 0.073, z, 0.097, 0.093, 0, 0, 0, 0.95, angle, -0.021],
      [x, y + 0.071, z, 0.068, 0.067, 0, 0, 0, 0.64, angle, -0.021],
    ],
    'bag',
  );
  if (detail > 2) return;
  const side = look.side;
  band(
    scale(look.accent, 0.92),
    [
      [x + 0.083 * side, y + 0.029, z + 0.078, 0.04, 0.029],
      [x + 0.054 * side, y - 0.088, z + 0.131, 0.051, 0.026],
      [x + 0.068 * side, y - 0.22, z + 0.127, 0.049, 0.019, 0, 0, 0, 0.96],
      [
        x + 0.079 * side + 0.019 * sway,
        y - 0.37,
        z + 0.132 + 0.019 * sway,
        0.052,
        0.012,
        0,
        0,
        0,
        0.79,
      ],
    ],
    'bag',
    true,
  );
}

// A paper bag hangs from the curled fingers, with a short delay on the
// swing of the arm. Its four faces fold in a little towards the handles.
export function shoppingBag(
  g: Geometry,
  point: Pose,
  color: P,
  x: number,
  y: number,
  z: number,
  swing: number,
  side: number,
) {
  const at = (u: number, h: number, d: number) =>
    point(x + side * (0.006 + 0.142 * h + u), y - 0.079 - h, z + d - 0.18 * h * swing);
  for (const k of [-1, 1]) {
    g.quad(
      at(k * 0.056, 0.113, -0.123),
      at(k * 0.056, 0.113, 0.123),
      at(k * 0.069, 0.415, 0.144),
      at(k * 0.069, 0.415, -0.144),
      color,
      6,
    );
    g.quad(
      at(-0.056, 0.113, 0.123 * k),
      at(0.056, 0.113, 0.123 * k),
      at(0.069, 0.415, 0.144 * k),
      at(-0.069, 0.415, 0.144 * k),
      scale(color, 0.73),
      6,
    );
    for (const sign of [-1, 1])
      g.beam(at(0, 0, 0.014 * sign), at(k * 0.054, 0.119, 0.057 * sign), 0.007, trim);
  }
  g.quad(
    at(-0.069, 0.415, 0.144),
    at(0.069, 0.415, 0.144),
    at(0.069, 0.415, -0.144),
    at(-0.069, 0.415, -0.144),
    scale(color, 0.46),
    6,
  );
}

// Trace the webbing from the back to the front. Sections share their
// edges around the shoulder, including when a coat twists under a scarf.
export function webbing(g: Geometry, point: Pose, path: P[], width: number, color: P) {
  let last: P[] | undefined;
  const edge = scale(color, 0.77);
  for (let i = 0; i < path.length; i++) {
    const [x, y, z] = path[i];
    const a = path[i - 1] ?? path[i],
      b = path[i + 1] ?? path[i];
    const dy = b[1] - a[1],
      dz = b[2] - a[2];
    const r = 0.004 / Math.max(0.001, Math.hypot(dy, dz));
    const section = [
      point(x - width, y, z),
      point(x, y + dz * r, z - dy * r),
      point(x + width, y, z),
    ];
    if (last) {
      g.quad(last[0], last[1], section[1], section[0], edge, 6);
      g.quad(last[1], last[2], section[2], section[1], color, 6);
    }
    last = section;
  }
}

export function satchel(
  g: Geometry,
  point: Pose,
  band: Band,
  look: Visitor,
  hip: number,
  x: number,
  z: number,
  twist: number,
  weight: number,
  detail: number,
) {
  const side = look.side;
  const u = 0.202 * side + 0.012 * weight,
    d = -0.129 - 0.013 * weight;
  const web = (across: number, h: number, depth: number): P => {
    const t = Math.min(1, h / 0.427);
    const shift = t * twist;
    const fill = (look.waist + (look.outer === 'quilted' ? 0.015 : 0)) * (1 - t);
    return [
      across * side + x * t - depth * shift,
      hip + h,
      z * t + across * side * shift + depth + fill,
    ];
  };
  const run = (back: number): P[] => [
    [u, hip + 0.088, d + back * 0.111],
    web(0.157, 0.176, back < 0 ? -0.085 : 0.103),
    web(0.073, 0.27, back < 0 ? -0.144 : 0.151),
    web(-0.014, 0.363, back < 0 ? -0.149 : 0.157),
    web(-0.087, 0.454, back * 0.136),
    web(-0.112, 0.51, back * 0.091),
    web(-0.114, 0.539, back * 0.05),
  ];
  webbing(g, point, [...run(-1), web(-0.116, 0.551, 0), ...run(1).reverse()], 0.016, trim);
  band(
    look.accent,
    [
      [u, hip - 0.126, d, 0.041, 0.106, 0, 0, 0, 0.44],
      [u, hip - 0.101, d, 0.069, 0.147, 0, 0, 0, 0.73],
      [u, hip + 0.097, d, 0.061, 0.147, 0, 0, 0, 1.02],
      [u, hip + 0.116, d, 0.038, 0.123, 0, 0, 0, 0.83],
      [u, hip + 0.118, d, 0, 0, 0, 0, 0, 0.62],
    ],
    'bag',
  );
  if (detail < 2) {
    g.beam(
      point(u + side * 0.061, hip + 0.026, d - 0.07),
      point(u + side * 0.061, hip + 0.026, d + 0.07),
      0.008,
      trim,
    );
    g.beam(
      point(u + side * 0.065, hip + 0.05, d),
      point(u + side * 0.065, hip + 0.013, d),
      0.021,
      piping,
    );
  }
}
