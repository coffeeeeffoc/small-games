import {
  Geometry,
  Shape,
  Surface,
  V,
  add,
  cross,
  mix,
  mul,
  rgb,
  sub,
  turn,
  unit,
  woodUV,
} from './Geometry';

// Local z runs bow to stern. The pivot is shared with the two cast-bronze
// rowlocks, so the handle, shaft and blade cannot slide through the rail.
export const lock = (side: number): V => [0.514 * side, 0.482, -0.318];
export const gripLength = 0.418;
const stations = 36;
const width = (t: number) => 0.555 - (t < 0 ? 0.514 : 0.405) * Math.abs(t) ** 2.27;
const lip = (t: number) => 0.392 + 0.083 * t * t - 0.023 * t;

// A U-shaped, closed manifold, including the inner planking, underside,
// both end grain faces and a floor above the water. Build every section
// before adding a single fitting, never infer a vertex index from a rib.
export function hull(g: Shape) {
  const rows: V[][] = [];
  const oak = rgb(0xffdbab),
    inside = rgb(0xf7c68c);
  for (let j = 0; j <= stations; j++) {
    const t = (j * 2) / stations - 1,
      w = width(t),
      y = lip(t),
      z = 1.336 * t;
    const row: V[] = [];
    for (const inner of [false, true]) {
      const a = inner ? w - 0.028 : w;
      const h = inner ? 0.131 + 0.046 * t * t : -0.105 + 0.138 * t ** 4;
      const side: V[] = [
        [a, y, z],
        [a * 0.973, y - 0.055, z],
        [a * 0.923, h + 0.542 * (y - h), z],
        [a * 0.825, h + 0.224 * (y - h), z],
        [a * 0.668, h + 0.037 * (y - h), z],
        [a * 0.35, h + (inner ? 0 : 0.008), z],
      ];
      const arc: V[] = [...side.map(([x, y, z]): V => [-x, y, z]), [0, h, z], ...side.reverse()];
      row.push(...(inner ? arc.reverse() : arc));
    }
    rows.push(row);
  }
  const count = rows[0].length,
    half = count / 2;
  const ids = rows.map((row, j) =>
    row.map((p, k) => {
      const inner = k >= half,
        a = inner ? k - half : k;
      const spine = sub(rows[Math.min(j + 1, stations)][k], rows[Math.max(0, j - 1)][k]);
      const across = sub(row[k + (a < half - 1 ? 1 : 0)], row[k - (a > 0 ? 1 : 0)]);
      const normal = unit(cross(across, spine));
      const coat = mul(
        inner ? inside : oak,
        inner ? 0.86 + (0.15 * Math.abs(a - 6)) / 6 : 0.78 + (0.21 * Math.abs(a - 6)) / 6,
      );
      return g.vertex(
        p,
        normal,
        coat,
        Surface.Bark,
        woodUV[0] + (woodUV[2] * j) / stations,
        woodUV[1] + (woodUV[3] * a) / (half - 1),
      );
    }),
  );
  for (let j = 1; j <= stations; j++) {
    const a = ids[j - 1],
      b = ids[j];
    for (let k = 0; k < count; k++) {
      const next = (k + 1) % count;
      g.panel(a[k], a[next], b[k], b[next]);
    }
  }
  for (const j of [0, stations]) {
    const row = ids[j];
    for (let i = 0; i < half - 1; i++)
      g.panel(row[i], row[i + 1], row[count - i - 1], row[count - i - 2]);
  }
  return rows;
}

export function skiff(): Geometry {
  const g = new Shape('terrain'),
    rows = hull(g);
  const dark = rgb(0x88532f),
    edge = rgb(0xb57642),
    oak = rgb(0xf5c993);
  const strip = (points: V[], radius: number, tint: V, n = 6) =>
    g.branch(
      points,
      points.map(() => radius),
      n,
      tint,
      woodUV,
    );
  const peg = (p: V, size = 0.009) => g.globe(p, [size, size * 0.45, size], rgb(0x4a3425), 7, 4);
  for (const side of [-1, 1]) {
    const left = side < 0;
    const line = (k: number) => rows.map((r) => r[left ? k : 12 - k]);
    strip(line(0), 0.029, dark, 10);
    strip(
      line(0).map((p) => add(p, [side * 0.012, 0.017, 0])),
      0.011,
      oak,
    );
    for (const k of [1, 2, 3]) strip(line(k), k === 1 ? 0.012 : 0.005, k === 1 ? edge : dark);
    for (let j = 4; j < stations; j += 4) {
      const row = rows[j],
        foot = row[left ? 20 : 18],
        tip = row[left ? 25 : 13];
      strip(
        [foot, row[left ? 21 : 17], row[left ? 22 : 16], row[left ? 23 : 15], tip],
        0.017,
        edge,
      );
      peg(add(tip, [-side * 0.01, 0.027, 0]));
    }
    // End transom, fitted breast hook, and an inset triangular bow deck.
    const end = rows[left ? 0 : stations];
    g.rod(end[0], end[12], 0.031, 0.031, dark, 9, woodUV);
    g.rod(end[6], mix(end[0], end[12], 0.5), 0.036, 0.044, edge, 9, woodUV);
    for (let j = 0; j <= 7; j++) {
      const t = side * (1 - (j * 2) / stations);
      for (let k = 0; k <= 6; k++) {
        const x = k / 3 - 1;
        const p: V = [x * width(t), lip(t) + 0.005 - 0.012 * Math.abs(x), 1.336 * t];
        const i = g.vertex(
          p,
          unit([0.065 * x, 1, -0.139 * t]),
          mul(oak, k % 3 === 1 ? 0.86 : 1),
          Surface.Bark,
          woodUV[0] + woodUV[2] * (p[0] + 0.5),
          woodUV[1] + (woodUV[3] * j) / 15,
        );
        if (k && j) g.panel(i - 8, i - 7, i - 1, i);
      }
    }
    const z = side * 1.085,
      y = lip(z / 1.336);
    g.rod([0, y, z], [0, y + 0.066, z], 0.021, 0.02, dark, 8, woodUV);
    g.rod([-0.073, y + 0.064, z], [0.073, y + 0.064, z], 0.018, 0.018, dark, 8, woodUV);
    // Brass rowlocks with a timber mounting block.
    const o = lock(side);
    g.block(add(o, [0, -0.097, 0]), 0.091, 0.047, 0.109, woodUV, edge, Surface.Bark);
    const loop: V[] = [];
    for (let i = 0; i <= 16; i++) {
      const a = (turn * i) / 16;
      loop.push(add(o, [0, 0.045 * Math.cos(a), 0.045 * Math.sin(a)]));
    }
    strip(loop, 0.01, rgb(0xd19952), 7);
    g.rod(add(o, [0, -0.05, 0]), add(o, [0, -0.078, 0]), 0.013, 0.018, dark, 8, woodUV);
  }
  // Foot boards are continuous underneath the thwarts.
  for (let k = -2; k <= 2; k++) {
    const x = 0.112 * k;
    g.block(
      [x, 0.148, 0],
      0.108,
      0.017,
      1.466,
      woodUV,
      mul(oak, 0.91 - (k % 2) * 0.055),
      Surface.Bark,
    );
    for (const d of [-1, 1]) peg([x, 0.166, 0.61 * d]);
  }
  for (const z of [-0.633, 0.345]) {
    const w = width(z / 1.336) * 1.77;
    for (const d of [-1, 1])
      g.block([0, 0.302, z + 0.06 * d], w, 0.047, 0.117, woodUV, oak, Surface.Bark);
    for (const d of [-1, 1]) {
      const x = d * (w / 2 - 0.051);
      g.block([x, 0.23, z], 0.041, 0.093, 0.18, woodUV, edge, Surface.Bark);
      for (const dz of [-0.078, 0.078]) peg([x, 0.349, z + dz], 0.011);
    }
  }
  // A mooring line in the plane of the foredeck, hitched around the
  // cleat below its horns, with the last end lying loose on the boards.
  const line: V[] = [];
  const hemp = (x: number, z: number, h = 0) =>
    line.push([x, lip(z / 1.336) + 0.013 + h - 0.012 * Math.abs(x / width(z / 1.336)), z]);
  for (let i = 0; i <= 44; i++) {
    const a = (i * turn) / 24;
    hemp(0.032 * Math.cos(a), -1.085 + 0.032 * Math.sin(a), i * 0.00068);
  }
  for (let i = 0; i <= 143; i++) {
    const a = ((i - 4) * turn) / 28;
    const radius = 0.044 + i * 0.000559 + 0.0025 * Math.sin(3 * a);
    hemp(
      radius * Math.cos(a) + 0.004 * Math.sin(2 * a),
      -1.085 + radius * Math.sin(a) + i * 0.000352,
      0.028 * Math.max(0, 1 - i / 15) + 0.0014 * Math.cos(2 * a),
    );
  }
  for (let i = 0; i <= 10; i++) {
    const a = i / 10;
    hemp(0.118 - 0.018 * a + 0.038 * Math.sin(a * 3.8), -1.039 + 0.187 * a);
  }
  strip(line, 0.0076, rgb(0xf3cea1), 7);
  return g.finish();
}

export function paddle() {
  const g = new Shape('terrain'),
    ash = rgb(0xffce90),
    dark = rgb(0x85532b);
  g.rod([-0.482, 0, 0], [1.212, 0, 0], 0.017, 0.019, ash, 12, woodUV);
  g.rod([-0.49, 0, 0], [-0.345, 0, 0], 0.019, 0.019, rgb(0xbe854e), 12, woodUV);
  g.globe([-0.49, 0, 0], [0.017, 0.021, 0.021], ash, 12, 7, Surface.Bark, woodUV);
  g.rod([-0.11, 0, 0], [0.105, 0, 0], 0.032, 0.032, dark, 10, woodUV);
  for (const x of [-0.071, 0.071])
    g.rod([x - 0.01, 0, 0], [x + 0.01, 0, 0], 0.036, 0.036, rgb(0xe5b775), 10, woodUV);
  const blade = [
    [0.886, 0.018, 0.018],
    [0.982, 0.048, 0.017],
    [1.117, 0.075, 0.015],
    [1.336, 0.085, 0.011],
    [1.413, 0.076, 0.009],
    [1.446, 0.051, 0.008],
    [1.464, 0, 0],
  ];
  for (let j = 0; j < blade.length; j++) {
    const [x, w, d] = blade[j];
    for (let k = 0; k <= 16; k++) {
      const a = (k * turn) / 16;
      const i = g.vertex(
        [x, Math.sin(a) * w, Math.cos(a) * d],
        unit([j === 6 ? 1 : 0.04, Math.sin(a) * 0.28, Math.cos(a)]),
        j > 4 ? dark : ash,
        Surface.Bark,
        woodUV[0] + (woodUV[2] * j) / 6,
        woodUV[1] + (woodUV[3] * k) / 16,
      );
      if (j && k) g.panel(i - 18, i - 17, i - 1, i);
    }
  }
  return g.finish();
}
