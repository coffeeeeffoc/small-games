import { Geometry, type P, scale, stone } from './street.ts';

// Cross sections run along the long axis of a casting. Varying the radii
// and centres lets the highlights follow the muscles, without a mesh file.
// A row holds longitudinal, vertical and lateral position, then two radii.
type Ring = [number, number, number, number, number?];
type Axis = 0 | 1 | 2;
export function financialBull(g: Geometry, x: number, z: number) {
  const bronze: P = [0.56, 0.262, 0.126],
    russet: P = [0.41, 0.164, 0.076],
    high: P = [0.77, 0.427, 0.18];
  const axis = (a: number, y: number, b: number): P => [
    x + 0.78 * a + 0.626 * b,
    0.09 + y,
    z + 0.626 * a - 0.78 * b,
  ];
  function loft(ax: Axis, rows: Ring[], color = bronze, n = 9) {
    const ring = (row: Ring, i: number): P => {
      const [u, y, v, r, s = r] = row,
        t = ((i + 0.5) * Math.PI * 2) / n;
      const a = Math.sin(t) * r,
        b = Math.cos(t) * s;
      return ax === 0
        ? axis(u, y + a, v + b)
        : ax === 1
          ? axis(u + a, y, v + b)
          : axis(u + a, y + b, v);
    };
    const vertices = rows.map((row, j) =>
      Array.from({ length: n }, (_, i) => {
        const r = ring(row, i);
        const next = ring(row, i + 1),
          prev = ring(row, i - 1);
        const start = ring(rows[Math.max(j - 1, 0)], i),
          end = ring(rows[Math.min(j + 1, rows.length - 1)], i);
        const [a, b, c] = next.map((v, k) => v - prev[k]),
          [d, e, f] = end.map((v, k) => v - start[k]);
        const normal: P = [b * f - c * e, c * d - a * f, a * e - b * d];
        const centre = axis(row[0], row[1], row[2]);
        const side = normal.reduce((s, n, k) => s + n * (r[k] - centre[k]), 0) < 0 ? -1 : 1;
        const weight = side / Math.max(0.00001, Math.hypot(...normal));
        // This material uses the tint field as normals. Interpolate on the
        // GPU so highlights move with the observer even on small geometry.
        return [r[0], r[1] + g.offset, r[2], ...scale(normal, weight), color[0], color[1], 19];
      }),
    );
    for (let j = 1; j < vertices.length; j++) {
      const a = vertices[j - 1],
        b = vertices[j];
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        g.values.push(...a[i], ...a[k], ...b[k], ...b[k], ...b[i], ...a[i]);
      }
    }
  }
  const edge: P = [0.2, 0.16, 0.139];
  g.ring(x, z, 0, 0.089, 2.87, 2.85, edge, 28);
  g.ring(x, z, 0.083, 0.095, 2.862, 2.848, [0.47, 0.31, 0.19], 28);
  const edgeAt = (i: number): P => [
    x + 2.85 * Math.cos(((i + 0.5) * Math.PI) / 14),
    0.094,
    z + 2.85 * Math.sin(((i + 0.5) * Math.PI) / 14),
  ];
  for (let i = 0; i < 28; i++)
    g.quad(edgeAt(i), edgeAt(i + 1), [x, 0.094, z], [x, 0.094, z], scale(stone, 0.73), 6);
  g.quad(
    axis(-2.36, 0.011, -1.19),
    axis(2.016, 0.011, -1.19),
    axis(2.016, 0.011, 1.19),
    axis(-2.36, 0.011, 1.19),
    [0.04, 0.024, 0.02],
    4,
  );
  // Hindquarters, ribs, withers and the lowered neck.
  loft(
    0,
    [
      [-2.02, 1.59, 0, 0.04],
      [-1.96, 1.62, 0, 0.43, 0.35],
      [-1.69, 1.62, 0, 0.697, 0.59],
      [-1.4, 1.64, 0, 0.724, 0.625],
      [-0.94, 1.61, 0, 0.633, 0.55],
      [-0.53, 1.53, 0, 0.652, 0.596],
      [-0.02, 1.53, 0, 0.71, 0.693],
      [0.48, 1.615, 0, 0.864, 0.754],
      [0.89, 1.64, 0, 0.87, 0.744],
      [1.235, 1.61, 0, 0.68, 0.593],
      [1.49, 1.55, -0.028, 0.526, 0.49],
      [1.81, 1.42, -0.107, 0.38, 0.316],
      [1.98, 1.39, -0.152, 0.077],
    ],
    bronze,
    15,
  );
  for (const k of [-1, 1]) {
    const l = 0.51 * k,
      back = k < 0 ? -0.23 : 0.25,
      f = k > 0 ? -0.27 : 0.23;
    // A bent hock and a planted hoof on the supporting leg.
    loft(
      1,
      [
        [-2.07 + back, 0.105, l, 0.061],
        [-2.1 + back, 0.38, l, 0.12],
        [-2.08 + back, 0.61, l, 0.167],
        [-1.86 + back, 0.78, l, 0.136],
        [-1.48 + back, 1.1, l, 0.247, 0.184],
        [-1.43, 1.4, l * 0.93, 0.42, 0.26],
        [-1.56, 1.79, l * 0.76, 0.47, 0.321],
        [-1.5, 2.136, l * 0.7, 0.31, 0.21],
        [-1.48, 2.28, l * 0.46, 0.025],
      ],
      bronze,
    );
    loft(
      1,
      [
        [-2.01 + back, 0, l, 0.19, 0.128],
        [-2.03 + back, 0.074, l, 0.187, 0.122],
        [-2.06 + back, 0.194, l, 0.08],
      ],
      russet,
      7,
    );
    // The forelegs brace at different angles.
    loft(1, [
      [1.02 + f * 2, 0.092, l, 0.087],
      [0.935 + f * 1.95, 0.315, l, 0.102],
      [0.802 + f * 1.9, 0.57, l, 0.123],
      [0.796 + f * 1.72, 0.722, l, 0.165],
      [0.678 + f * 1.1, 0.934, l, 0.166],
      [0.688 + f, 1.189, l, 0.28, 0.229],
      [0.81, 1.45, l, 0.418, 0.299],
      [0.969, 1.83, l, 0.42, 0.296],
      [0.958, 2.219, l * 0.8, 0.266, 0.158],
      [0.976, 2.301, l * 0.71, 0.02],
    ]);
    loft(
      1,
      [
        [1.092 + f * 2, 0, l, 0.19, 0.138],
        [1.08 + f * 2, 0.096, l, 0.177, 0.138],
        [1.02 + f * 2, 0.182, l, 0.084],
      ],
      russet,
      7,
    );
  }
  // The turned muzzle, dark nostrils, upswept horns and alert ears.
  loft(
    0,
    [
      [1.51, 1.49, -0.074, 0.23],
      [1.78, 1.49, -0.168, 0.438, 0.491],
      [1.979, 1.444, -0.219, 0.428, 0.401],
      [2.143, 1.348, -0.283, 0.399, 0.362],
      [2.31, 1.208, -0.363, 0.31, 0.3],
      [2.492, 1.159, -0.431, 0.219, 0.31],
      [2.579, 1.19, -0.465, 0.14, 0.188],
      [2.593, 1.19, -0.465, 0.001],
    ],
    bronze,
    12,
  );
  for (const k of [-1, 1]) {
    const dv = -0.173;
    loft(
      2,
      [
        [1.78, 1.647, dv + 0.246 * k, 0.101],
        [1.842, 1.655, dv + 0.42 * k, 0.162],
        [1.973, 1.648, dv + 0.69 * k, 0.119],
        [2.062, 1.711, dv + 0.888 * k, 0.085],
        [2.092, 1.89, dv + 1.042 * k, 0.061],
        [2.06, 2.149, dv + 1.155 * k, 0.009],
      ],
      high,
      8,
    );
    loft(
      2,
      [
        [1.678, 1.48, dv + 0.372 * k, 0.064],
        [1.6, 1.516, dv + 0.559 * k, 0.153, 0.092],
        [1.459, 1.559, dv + 0.677 * k, 0.01],
      ],
      russet,
      6,
    );
    loft(
      2,
      [
        [2.047, 1.555, -0.234 + 0.305 * k, 0.075],
        [2.041, 1.549, -0.234 + 0.389 * k, 0.05, 0.03],
        [2.043, 1.552, -0.234 + 0.405 * k, 0.008],
      ],
      edge,
      6,
    );
    loft(
      0,
      [
        [2.466, 1.235, -0.439 + 0.151 * k, 0.072],
        [2.561, 1.218, -0.446 + 0.157 * k, 0.041],
        [2.573, 1.208, -0.447 + 0.158 * k, 0.02],
      ],
      edge,
      5,
    );
  }
  // A continuous spiral tail follows the silhouette above the rump.
  loft(
    1,
    [
      [-1.749, 1.936, 0, 0.12],
      [-2, 2.172, 0.061, 0.084],
      [-2.232, 2.29, 0.131, 0.066],
      [-2.36, 2.486, 0.239, 0.064],
      [-2.298, 2.652, 0.34, 0.058],
      [-2.042, 2.71, 0.367, 0.056],
      [-1.82, 2.729, 0.225, 0.05],
      [-1.806, 2.797, -0.016, 0.059],
      [-2.019, 2.846, -0.138, 0.074],
      [-2.224, 2.882, -0.063, 0.119],
      [-2.417, 3.057, 0.083, 0.081],
      [-2.493, 3.187, 0.211, 0.003],
    ],
    bronze,
    8,
  );
}
