import type { Geometry, P } from './street.ts';

// Calibration in pixels for each 256px row of the front / profile / rear sheet.
// Landmarks keep the eyes, jaw and hairline level across the two projections.
const portraits = [
  // front centre, crown, eyes, chin, width, ear x, crown, eyes, chin, rear x
  [197, 11, 132, 237, 1, 537, 9, 129, 237, 843],
  [205, 10, 125, 227, 0.95, 540, 9, 121, 225, 847],
  [201, 10, 123, 234, 1.045, 539, 10, 121, 229, 840],
  [203, 10, 121, 222, 0.955, 539, 9, 117, 220, 845],
  [203, 8, 125, 237, 1.02, 536, 7, 120, 231, 842],
  [200, 7, 115, 219, 0.957, 542, 6, 112, 221, 846],
  [191, 7, 122, 238, 1, 535, 6, 121, 232, 853],
  [191, 6, 119, 236, 1.03, 532, 6, 119, 231, 856],
  [192, 7, 108, 231, 1.065, 537, 8, 108, 226, 857],
  [189, 5, 120, 235, 0.954, 534, 6, 119, 232, 866],
  [192, 6, 116, 236, 1.014, 538, 6, 115, 230, 854],
  [192, 7, 126, 240, 0.974, 536, 8, 120, 231, 856],
];
// The second, smaller sheet sits to the right of the pursuit cast. Keep
// calibration and eyelid positions in the artist's 1024 x 1536 coordinates.
const uAt = (face: number, x: number) => (face < 6 ? x : 1024 + x * 0.75) / 1792;
const vAt = (face: number, y: number) => (((face % 6) * 256 + y) * (face < 6 ? 1 : 0.75)) / 1536;

// A head at 32 m spans just a few pixels. Reuse the same calibrated
// brow and chin in two small spans; no extra image or vertex is needed.
export const distantFaces = portraits.map(
  ([front, top, eye, chin, width, ear, crown, level, lower, rear], face) => {
    const frame = (x: number, profile: boolean, sign = 1) => {
      const half = (profile ? 85 : 72 * width) * sign;
      return {
        right: uAt(face, x + half),
        left: uAt(face, x - half),
        top: vAt(face, (profile ? crown : top) + 11),
        middle: vAt(face, (profile ? level : eye) - 21),
        bottom: vAt(face, (profile ? lower : chin) - 10),
      };
    };
    return {
      front: frame(front, false),
      back: frame(rear, false),
      left: frame(ear - 25, true),
      right: frame(ear - 25, true, -1),
    };
  },
);

// Fraction from crown to chin, half-width, face and nape depth, nose relief.
// The row at eye height is recessed below the brow. Below the ears the
// surface folds under the jaw, rather than continuing vertically to the coat.
const contours = [
  [0, 0, 0.008, 0.008, 0],
  [0.04, 0.044, 0.064, -0.044, 0],
  [0.12, 0.069, 0.091, -0.071, 0],
  [0.245, 0.084, 0.108, -0.087, 0],
  [0.367, 0.084, 0.103, -0.094, 0],
  [0.462, 0.08, 0.099, -0.095, 0.003],
  [0.523, 0.08, 0.095, -0.093, 0.011],
  [0.602, 0.081, 0.096, -0.087, 0.016],
  [0.686, 0.078, 0.094, -0.076, 0.028],
  [0.718, 0.076, 0.096, -0.062, 0.012],
  [0.767, 0.072, 0.1, -0.049, 0.002],
  [0.826, 0.069, 0.102, -0.038, 0.003],
  [0.895, 0.061, 0.098, -0.013, 0.001],
  [0.956, 0.046, 0.096, 0.009, 0.001],
  [0.994, 0.025, 0.085, 0.033, 0],
  [1, 0, 0.061, 0.061, 0],
];
const levels = [
  {
    rows: contours.map((_, i) => i),
    angles: [0, 0.147, 0.36, 0.56, 0.82, 1.13, 1.4, 1.64, 1.83, 2.16, 2.62, Math.PI],
  },
  {
    rows: [0, 2, 3, 5, 6, 8, 9, 11, 13, 15],
    angles: [0, 0.24, 0.63, 1.07, 1.54, 2.06, 2.61, Math.PI],
  },
  { rows: [0, 3, 6, 8, 11, 15], angles: [0, 0.68, 1.48, 2.25, Math.PI] },
  { rows: [0, 3, 7, 15], angles: [0, 1.55, Math.PI] },
];

type Vertex = {
  x: number;
  y: number;
  z: number;
  u: number;
  v: number;
  sideU: number;
  sideV: number;
  weight: number;
  light: number;
  rim: number;
  nx: number;
  nz: number;
  jaw: number;
  visor: number;
};
function headMesh(index: number, detail: number) {
  const [cx, crown, eye, chin, w, ear, top, profileEye, base, bx] = portraits[index];
  const long = index === 1 || index === 3 || index === 7,
    grey = index === 2;
  const { rows, angles } = levels[detail];
  const circle = angles.concat(
    angles
      .slice(1, -1)
      .reverse()
      .map((a) => -a),
  );
  const height = (chin - crown) * 0.00102;
  const vertices: Vertex[] = [];
  const triangles: number[] = [];
  for (const [r, row] of rows.entries()) {
    const [t, radius, fore, aft, tip] = contours[row];
    const y = t <= 0.523 ? t / 0.523 : (t - 0.523) / 0.477;
    const fy = t <= 0.523 ? crown + (eye - crown) * y : eye + (chin - eye) * y;
    const py = t <= 0.523 ? top + (profileEye - top) * y : profileEye + (base - profileEye) * y;
    for (const [j, a] of circle.entries()) {
      const c = Math.cos(a),
        s = Math.sin(a);
      const front = Math.max(0, c),
        side = Math.abs(s),
        rear = Math.max(0, -c);
      const central = (fore + aft) / 2;
      const hair = long ? Math.min(1, t * 3) * Math.min(1, (1.05 - t) * 6) : 0;
      const earRidge = !long && t > 0.49 && t < 0.79 && Math.abs(c) < 0.16 ? 0.006 : 0;
      const x = (radius * w * (1 + hair * 0.17 * side) + earRidge) * s;
      const isFace = t > 0.35 && t < 0.91;
      const outer = side * (1 - front);
      const z =
        central +
        (fore - aft) * 0.5 * (c < 0 ? c : Math.pow(c, isFace ? 0.79 : 1)) +
        tip * front * Math.max(0, 1 - side * 4.2) -
        hair * 0.011 * rear;
      const jaw = Math.max(0, t - 0.697);
      const rise = jaw * (rear * 0.058 + outer * 0.029);
      // Hair, cheeks and ear do not share an outline. Keep all three
      // samples just inside their silhouettes, including the crown and jaw.
      // Transition to the profile before reaching the ears in the front
      // photograph. At the jaw the front silhouette narrows even further.
      const edge = c > 0 ? 0.819 + Math.min(0.056, jaw * 0.46) : 0.643;
      const sideWeight = Math.min(1, Math.max(0, (edge - Math.abs(c)) / 0.246));
      const frontX = cx + x * (isFace && !long ? 956 : 919) * (1 - 0.115 * side * side);
      const backX = bx - x * 884;
      const u = c < 0 ? backX : frontX;
      const v = c < 0 ? crown + (grey ? 187 : long ? 208 : 192) * t : fy;
      const sideX = ear - (z - 0.006) * 967;
      const light = 0.658 + 0.074 * front + 0.152 * (1 - t) - 0.36 * jaw;
      const temple = Math.max(0, 1 - Math.abs(t - 0.51) * 7.2);
      vertices.push({
        x,
        y: (1 - t) * height + rise,
        z,
        u: uAt(index, u),
        v: vAt(index, v),
        sideU: uAt(index, sideX),
        sideV: vAt(index, py - rise * 930),
        weight: sideWeight,
        light,
        rim: Math.max(0, outer * 0.57 + rear * 0.4),
        nx: s * (1 - 0.53 * Math.max(0, 1 - 5 * t)),
        nz: c * (1 - 0.74 * jaw),
        jaw: Math.max(0, t - 0.771) * front,
        visor: temple * front,
      });
      if (!r) continue;
      const n = circle.length,
        a0 = (r - 1) * n + j,
        b0 = (r - 1) * n + ((j + 1) % n);
      if (r !== 1) triangles.push(a0, b0, b0 + n);
      if (r !== rows.length - 1) triangles.push(a0, b0 + n, a0 + n);
    }
  }
  return {
    vertices,
    triangles,
    lids: detail === 0 ? eyelids(vertices, triangles, index) : [],
    posed: vertices.map((): P => [0, 0, 0]),
    lit: new Float32Array(vertices.length),
  };
}
type LidPoint = { top: Vertex; bottom: Vertex };
// Sample the triangle that actually carries this part of the eye. The animated
// lid travels over the same recessed surface even on a three-quarter view.
function eyelids(vertices: Vertex[], triangles: number[], index: number) {
  const [center, , eye] = portraits[index];
  const skin = (px: number, py: number): Vertex => {
    const u = uAt(index, px),
      v = vAt(index, py);
    for (let i = 0; i < triangles.length; i += 3) {
      const a = vertices[triangles[i]],
        b = vertices[triangles[i + 1]],
        c = vertices[triangles[i + 2]];
      if (a.z < 0.043 || b.z < 0.043 || c.z < 0.043) continue;
      const det = (b.v - c.v) * (a.u - c.u) + (c.u - b.u) * (a.v - c.v);
      if (Math.abs(det) < 1e-12) continue;
      const l = ((b.v - c.v) * (u - c.u) + (c.u - b.u) * (v - c.v)) / det;
      const m = ((c.v - a.v) * (u - c.u) + (a.u - c.u) * (v - c.v)) / det;
      const n = 1 - l - m;
      if (Math.min(l, m, n) < -1e-5) continue;
      const mix = (key: keyof Vertex) => l * a[key] + m * b[key] + n * c[key];
      return {
        x: mix('x'),
        y: mix('y'),
        z: mix('z') + 0.0019,
        u,
        v,
        sideU: u,
        sideV: v,
        weight: 0,
        nx: mix('nx'),
        nz: mix('nz'),
        jaw: 0,
        visor: mix('visor'),
        light: mix('light'),
        rim: 0,
      };
    }
    throw new Error('Eye outside the face surface');
  };
  const eyes = [
    [-28, 32],
    [-30, 26],
    [-27, 31],
    [-26, 29],
    [-28, 30],
    [-28, 29],
    [-31, 31],
    [-29, 30],
    [-31, 30],
    [-29, 32],
    [-30, 31],
    [-31, 32],
  ][index];
  return eyes.map((dx) =>
    [-1, -0.76, -0.48, 0, 0.48, 0.76, 1].map((s) => {
      const h = Math.sqrt(1 - s * s),
        x = center + dx + 15 * s;
      return { top: skin(x, eye - 6.1 * h), bottom: skin(x, eye + 6.3 * h) };
    }),
  );
}
function blink(
  g: Geometry,
  strip: LidPoint[],
  pose: (x: number, y: number, z: number) => P,
  shade: number,
  amount: number,
) {
  const sample = (i: number, t: number, alpha: number) => {
    const { top: a, bottom: b } = strip[i];
    const r = amount * t;
    const p = pose(
      a.x + (b.x - a.x) * r,
      a.y + (b.y - a.y) * r,
      a.z + (b.z - a.z) * r + 0.0018 * Math.sin(r * Math.PI),
    );
    g.vertex(
      p[0],
      p[1] + g.offset,
      p[2],
      shade * alpha * a.light,
      a.u,
      a.v,
      a.u,
      a.v - (3 - 2 * t) / 1536,
      21,
    );
  };
  for (let i = 1; i < strip.length; i++) {
    const band = (a: number, b: number, ka: number, kb: number) => {
      sample(i - 1, a, ka);
      sample(i, a, ka);
      sample(i, b, kb);
      sample(i - 1, a, ka);
      sample(i, b, kb);
      sample(i - 1, b, kb);
    };
    band(0, 0.86, 1, 0.98);
    band(0.86, 1, 0.84, 0.35);
  }
}
export function eyeClosure(id: number, time: number) {
  const period = 3.43 + 0.82 * Math.sin(id * 3.72);
  const elapsed = (time + 0.49 + id * 0.675) % period;
  if (elapsed > 0.173) return 0;
  const t = elapsed < 0.067 ? elapsed / 0.067 : (0.173 - elapsed) / 0.106;
  return t * t * (3 - 2 * t);
}
// The neck bridges the collar and the moving head. It uses skin just below
// the ears in the same profile, so a turn never exposes a flat coloured seam.
const neckSamples = [
  [536, 201, 229, 46],
  [511, 201, 240, 34],
  [521, 188, 221, 39],
  [505, 202, 237, 26],
  [523, 201, 231, 42],
  [519, 190, 229, 35],
  [531, 200, 234, 39],
  [506, 209, 236, 31],
  [523, 198, 232, 41],
  [518, 197, 231, 36],
  [538, 203, 234, 29],
  [511, 202, 237, 31],
];
export function neck(
  g: Geometry,
  index: number,
  pose: (x: number, y: number, z: number) => P,
  shade: number,
  fat: number,
  ghost: boolean,
  lightAngle = 0,
) {
  const [cx, top, bottom, w] = neckSamples[index];
  const line = [
    [-0.081, 0.079, 0.069, 0, 1, 0.63],
    [-0.044, 0.065, 0.058, 0.001, 0.88, 0.78],
    [-0.01, 0.057, 0.053, 0.003, 0.7, 0.72],
    [0.018, 0.056, 0.055, 0.004, 0.4, 0.62],
    [0.057, 0.06, 0.068, 0.01, 0.1, 0.53],
    [0.082, 0.047, 0.054, 0.01, 0, 0.49],
  ];
  const right = Math.sin(lightAngle),
    front = Math.cos(lightAngle);
  const count = 12;
  let last: number[][] = [];
  for (const [y, rx, rz, d, portion, light] of line) {
    const ring: number[][] = [];
    for (let j = 0; j < count; j++) {
      const a = (Math.PI * 2 * j) / count,
        s = Math.sin(a),
        c = Math.cos(a);
      const p = pose(s * rx * fat, y, c * rz + d);
      const u = uAt(index, cx - c * w),
        v = vAt(index, top + portion * (bottom - top));
      const value =
        shade *
        light *
        (1.01 +
          0.216 * (right * s + front * c) -
          0.122 * Math.max(0, c) * Math.max(0, 1 - portion));
      ring.push([p[0], p[1] + g.offset, p[2], value, u, v, u, v, ghost ? 23 : 21]);
    }
    if (last.length)
      for (let j = 0; j < count; j++) {
        const k = (j + 1) % count;
        g.vertices(last[j], last[k], ring[k], last[j], ring[k], ring[j]);
      }
    last = ring;
  }
}
const heads = portraits.map((_, i) => levels.map((_, d) => headMesh(i, d)));
export function portrait(
  g: Geometry,
  index: number,
  detail: number,
  transform: (x: number, y: number, z: number, out?: P) => P,
  shade: number,
  ghost: boolean,
  closed = 0,
  lightAngle = 0,
  cap = false,
  talking = 0,
) {
  const mesh = heads[index][detail];
  const { posed, lit, vertices } = mesh;
  const left = Math.sin(lightAngle),
    front = Math.cos(lightAngle);
  // A shared key washes across the temple and nose during a turn. Store
  // illumination per unique vertex instead of redoing it per triangle.
  for (let i = 0; i < vertices.length; i++) {
    const v = vertices[i];
    const jaw = v.jaw * talking;
    posed[i] = transform(v.x, v.y - 0.024 * jaw, v.z - 0.01 * jaw, posed[i]);
    const key = v.nx * left + v.nz * front;
    lit[i] =
      shade *
      (v.light +
        0.088 * key +
        0.28 * Math.max(0, key) +
        0.099 * v.rim -
        (cap ? 0.132 * v.visor : 0));
  }
  // Under WebGL1 the three tint components carry illumination and the
  // profile UV. Fractional material id interpolates the projection weight.
  for (const i of mesh.triangles) {
    const { u, v, sideU, sideV, weight } = mesh.vertices[i];
    const p = posed[i];
    g.vertex(p[0], p[1] + g.offset, p[2], lit[i], sideU, sideV, u, v, (ghost ? 23 : 21) + weight);
  }
  if (closed > 0.01 && !ghost)
    for (const lid of mesh.lids)
      blink(
        g,
        lid,
        transform,
        shade * (0.95 + 0.41 * Math.max(0, front) - (cap ? 0.158 : 0)),
        closed,
      );
}
