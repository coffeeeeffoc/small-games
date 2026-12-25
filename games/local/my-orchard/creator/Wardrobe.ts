import { V, Shape, Surface, along, cross, unit, rgb, turn, all, add, mul } from './Geometry';

// Overalls, piping, leather, sole and laces echo the four shop portraits.
export const wardrobe = [
  {
    cloth: 0x436145,
    cuff: 0x6d8a5b,
    boot: 0x995329,
    toe: 0x673722,
    trim: 0xedb851,
    lace: 0xffe8b7,
  },
  {
    cloth: 0xd87e8f,
    cuff: 0xf5b4ae,
    boot: 0xc34853,
    toe: 0x9a3449,
    trim: 0xffdfc5,
    lace: 0xffedd4,
  },
  {
    cloth: 0xd77c37,
    cuff: 0xf1ab64,
    boot: 0xa94e22,
    toe: 0x773415,
    trim: 0xffce88,
    lace: 0xffefd5,
  },
  {
    cloth: 0x302f78,
    cuff: 0x5258ab,
    boot: 0x383477,
    toe: 0x241f4c,
    trim: 0xf1b84d,
    lace: 0xf4cb73,
  },
];

export function cord(g: Shape, points: V[], radius: number, tint: number) {
  g.branch(
    points,
    points.map(() => radius),
    5,
    rgb(tint),
    all,
    Surface.Matte,
  );
}

// Stitched daisy, strawberry, paw and star in the tangent plane of the fabric.
export function embroidery(g: Shape, outfit: number, center: V, normal: V, size: number) {
  const u = unit(cross([0, 1, 0], normal));
  const right: V = Math.abs(normal[1]) > 0.97 ? [1, 0, 0] : u;
  const up = unit(cross(normal, right));
  function oval(x: number, y: number, w: number, h: number, tint: number, rotation = 0, depth = 0) {
    if (normal[2] === -1 || normal[2] < -0.97) {
      y = -y;
      rotation = -rotation;
    }
    const c = along(along(along(center, right, x * size), up, y * size), normal, depth * size);
    const long = along(mul(up, Math.cos(rotation)), right, Math.sin(rotation));
    const wide = unit(cross(long, normal));
    for (let j = 0; j <= 4; j++) {
      const phi = (Math.PI * j) / 8,
        r = Math.sin(phi);
      for (let k = 0; k <= 10; k++) {
        const a = (k * turn) / 10;
        const delta = add(mul(wide, r * Math.cos(a) * w), mul(long, r * Math.sin(a) * h));
        const n = unit(along(mul(normal, Math.cos(phi) + 0.2), delta, 0.8));
        const p = along(
          along(c, delta, size),
          normal,
          (0.115 * Math.cos(phi) - 0.065 * r * r) * size,
        );
        const i = g.vertex(p, n, rgb(tint));
        if (k && j) g.panel(i - 12, i - 11, i - 1, i);
      }
    }
  }
  if (outfit === 0) {
    for (let i = 0; i < 8; i++) {
      const a = (i * turn) / 8;
      oval(0.54 * Math.sin(a), 0.54 * Math.cos(a), 0.21, 0.43, 0xfff5d3, a);
    }
    oval(0, 0, 0.32, 0.32, 0xffb529, 0, 0.08);
  } else if (outfit === 1) {
    oval(0, -0.07, 0.66, 0.76, 0xbb253b);
    for (const side of [-1, 0, 1]) {
      oval(0.31 * side, 0.61, 0.18, 0.38, 0x577339, side * 1.14, 0.07);
      oval(0.32 * side, 0.04, 0.066, 0.086, 0xffcf90, 0, 0.095);
    }
    for (const side of [-1, 1]) oval(0.16 * side, -0.36, 0.058, 0.082, 0xffcf90, 0, 0.09);
  } else if (outfit === 2) {
    oval(0, -0.27, 0.63, 0.47, 0xffe3b3);
    for (const s of [-1.5, -0.5, 0.5, 1.5])
      oval(0.43 * s, 0.73 - 0.23 * Math.abs(s), 0.182, 0.25, 0xffe3b3, s * 0.34);
  } else {
    for (let i = 0; i < 5; i++) {
      const a = (i * turn) / 5;
      oval(0.41 * Math.sin(a), 0.41 * Math.cos(a), 0.214, 0.59, 0xffcf56, a);
    }
    oval(0, 0, 0.24, 0.24, 0x70ccff, 0, 0.11);
  }
}

export function laces(g: Shape, outfit: number, sign: number) {
  const { lace, trim, toe } = wardrobe[outfit];
  // Toe-cap welt and the lace stays run over the curved vamp.
  cord(
    g,
    Array.from({ length: 17 }, (_, i) => {
      const a = (i - 8) * 0.174;
      return [Math.sin(a) * 0.059, 0.048 + 0.047 * Math.cos(a), -0.158 + 0.014 * Math.cos(a)] as V;
    }),
    0.0022,
    trim,
  );
  const eye = (d: number, j: number): V => [
    d * (0.029 + j * 0.002),
    0.098 + 0.013 * j,
    -0.126 + 0.019 * j,
  ];
  for (const d of [-1, 1]) {
    cord(g, [eye(d, 0), eye(d, 2), eye(d, 4)], 0.008, toe);
    for (let j = 0; j <= 4; j++) {
      const p = eye(d, j);
      g.globe(p, [0.0074, 0.0075, 0.0087], rgb(trim), 8, 5, Surface.Glaze);
      if (j < 4) {
        const next = eye(-d, j + 1);
        cord(
          g,
          [
            add(p, [0, 0.006, -0.005]),
            [0, p[1] + 0.02 + 0.002 * d, p[2] + 0.002],
            add(next, [0, 0.006, -0.005]),
          ],
          0.0036,
          lace,
        );
      }
    }
    const knot: V = [0, 0.159, -0.061];
    cord(
      g,
      [
        knot,
        [d * 0.037, 0.18, -0.055],
        [d * 0.047, 0.165, -0.061],
        [d * 0.03, 0.158, -0.073],
        knot,
      ],
      0.004,
      lace,
    );
    cord(g, [knot, [0.024 * d, 0.157, -0.086], [0.033 * d, 0.137, -0.1]], 0.003, lace);
  }
  g.globe([0, 0.163, -0.065], [0.011, 0.008, 0.009], rgb(trim), 9, 5, Surface.Glaze);
  // Small matching charm on the outer side of the ankle.
  g.globe([sign * 0.059, 0.107, -0.019], [0.008, 0.012, 0.012], rgb(trim), 8, 5, Surface.Glaze);
}
