import {
  Geometry,
  type Point,
  type P,
  white,
  scale,
  steel,
  copper,
  stone,
  xyz,
  shift,
} from './street.ts';
import {
  junctions,
  bank,
  zhongshan,
  atZ,
  streetGrade,
  height,
  lip,
  shore,
  lamps,
  paths,
  parkLights,
  nodes,
} from './trail.mjs';

// Geometry and foot planting must agree on each individual tread. The
// first-person camera follows the continuous slope to avoid head bob.
const flights = [-230, -210, -190, 137, -11, 72, 172].map((z) => {
  const half = z > -251 && z < -172 ? 10 : 3.3;
  return { z, half, start: lip(z - half) - 8, end: lip(z + half) - 8 };
});
const stepCount = 18,
  rise = 3.15 / stepCount;
export const treadDepth = 8 / stepCount;
const firstRiser = Math.min(...flights.map((f) => Math.min(f.start, f.end)));
const lastRiser = Math.max(...flights.map((f) => Math.max(f.start, f.end))) + 8;
// Signed distance on the axis of the steps. Include the approaches so a
// walker can shorten the last step before reaching the first riser.
export function onFlight(x: number, z: number) {
  if (x < firstRiser - 1.6 || x > lastRiser + 1.6) return -Infinity;
  for (const f of flights) {
    if (Math.abs(z - f.z) > f.half) continue;
    return x - (f.start + (f.end - f.start) * ((z - f.z + f.half) / (2 * f.half)));
  }
  return -Infinity;
}
export function walkingSurface(p: Point) {
  const step = Math.floor(onFlight(p.x, p.z) / treadDepth);
  return step >= 0 && step < stepCount ? (step + 1) * rise + 0.008 : height(p);
}

// Extra material on top of the route graph: the mall is paved above the
// base terrain, as are the zebra stripes, park lanes and steel bridge deck.
// Decals and shoe soles use the same height, the camera keeps a smooth grade.
const paving = (paths as import('./street.ts').Way[])
  .filter((w) => w.type === 'pedestrian' || w.type === 'crossing' || w.type === 'park')
  .map((w) => ({
    ...w,
    ux: w.dx / w.length,
    uz: w.dz / w.length,
    edge: w.radius + (w.type === 'pedestrian' ? 0.98 : 0),
  }));
export function footLevel(p: Point) {
  const surface = walkingSurface(p);
  if (p.z < -642 && p.z > -761) {
    const l = Math.hypot(30, 104),
      dx = p.x + 420.5,
      dz = p.z + 648;
    const across = Math.abs((104 * dx + 30 * dz) / l),
      along = (30 * dx - 104 * dz) / l;
    if (along >= 0 && along <= l && across >= 7 && across <= 10.6)
      return 0.733 + (Math.min(along, l - along) * 1.1) / l;
  }
  if (surface !== height(p) || (surface >= 3.15 && p.z >= -400)) return surface;
  let offset = 0;
  for (const w of paving) {
    const x = p.x - w.a.x,
      z = p.z - w.a.z;
    if (Math.abs(x * w.uz - z * w.ux) > w.edge) continue;
    const d = x * w.ux + z * w.uz;
    if (d < 0 || d > w.length) continue;
    if (w.type === 'pedestrian') return surface + 0.055;
    offset = Math.max(offset, w.type === 'park' ? 0.045 : d % 1.11 < 0.5 ? 0.048 : 0.016);
  }
  return surface + offset;
}

const panels = [
  ...junctions.slice(0, 8).map((j: (string | number)[]) => [j[0], '中 山 东 一 路']),
  ['和平饭店', 'F A I R M O N T    P E A C E    H O T E L'],
  ['海 关 大 楼', '13    中  山  东  一  路'],
  ['上海浦东发展银行', '12    中  山  东  一  路'],
  ['黄 浦 公 园', 'H U A N G P U    P A R K'],
  ['外 白 渡 桥', 'W A I B A I D U    B R I D G E'],
  ['上海外滩', '黄浦江  ·  H U A N G P U    R I V E R'],
  ['外滩信号台', 'G U T Z L A F F    S I G N A L    T O W E R'],
  ['陈 毅', '一 九 〇 一  —  一 九 七 二'],
  ['金陵东路', '中 山 东 二 路'],
  ['金陵东路渡口', 'F E R R Y   T E R M I N A L'],
  ['浦 江 饭 店', 'A S T O R   H O U S E'],
  ['上 海 大 厦', 'B R O A D W A Y   M A N S I O N S'],
  ['北苏州路', '大 名 路'],
  ['黄浦路', '大 名 路'],
  ['四川中路', 'SICHUAN RD (M)'],
  ['江西中路', 'JIANGXI RD (M)'],
  ['河南中路', 'HENAN RD (M)'],
  ['南京东路', 'NANJING RD (E)'],
];
export function signage(canvas: HTMLCanvasElement) {
  canvas.width = 1024;
  const rows = Math.ceil(panels.length / 2);
  canvas.height = rows * 128;
  const c = canvas.getContext('2d')!;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  panels.forEach(([title, en], i) => {
    const x = (i % 2) * 512,
      y = (i >> 1) * 128;
    c.fillStyle = i < 8 || i === 16 || i >= 20 ? '#165591' : i === 15 ? '#423b32' : '#211c19';
    c.fillRect(x, y, 512, 128);
    c.lineWidth = 3;
    c.strokeStyle = i < 8 || i === 16 || i >= 20 ? '#ecf9ff' : '#cc9956';
    c.strokeRect(x + 6, y + 6, 500, 116);
    c.fillStyle = i < 8 || i === 16 || i >= 20 ? '#ffffff' : '#ffe29c';
    c.font = 'bold 52px "Songti SC", SimSun, serif';
    c.fillText(String(title), x + 256, y + 48, 472);
    c.font = 'bold 21px sans-serif';
    c.fillText(String(en), x + 256, y + 96, 470);
    if (i < 8 || i === 16 || i >= 20) {
      c.fillStyle = 'white';
      c.font = 'bold 37px sans-serif';
      c.fillText('←', x + 46, y + 49);
      c.fillText('→', x + 462, y + 49);
    }
  });
  return canvas;
}

export function furniture(g: Geometry) {
  const panel = (p: Point, q: Point, y: number, h: number, k: number) => {
    const u = (k % 2) * 0.5,
      v = (k >> 1) / Math.ceil(panels.length / 2);
    g.quad(
      xyz(p, y + h),
      xyz(q, y + h),
      xyz(q, y),
      xyz(p, y),
      white,
      14,
      u + 0.002,
      u + 0.498,
      v + 0.002,
      v + 1 / Math.ceil(panels.length / 2) - 0.002,
    );
  };
  // Build the two printed faces from the same tangent. East is +x, south
  // is +z, so the observer reading p to q stands on the (-dz, dx) side.
  const sign = (p: Point, q: Point, y: number, h: number, k: number) => {
    const dx = q.x - p.x,
      dz = q.z - p.z,
      r = 0.024 / Math.hypot(dx, dz);
    panel(shift(p, -dz * r, dx * r), shift(q, -dz * r, dx * r), y, h, k);
    panel(shift(q, dz * r, -dx * r), shift(p, dz * r, -dx * r), y, h, k);
  };
  for (const [i, line] of junctions.entries()) {
    const [, x, z] = line;
    const k = i === 2 ? -16 : 13,
      n = atZ(zhongshan, z + k);
    const p = { x: n + 12.57, z: z + k },
      q = { x: p.x + 0.17, z: p.z + 3.66 };
    g.beam(xyz(p, 0), xyz(p, 4.86), 0.11, steel);
    sign(q, p, 3.8, 0.92, i === 8 ? 16 : i);

    // Short pedestrian light posts guard both sides of a crossing.
    for (const j of [-1, 1]) {
      const xx = n + 11.65 * j;
      g.box(xx, 1.79, p.z - 1, 0.108, 3.59, 0.108, steel);
      g.box(xx, 3.05, p.z - 1, 0.329, 0.95, 0.33, steel);
      for (const c of [-1, 1])
        g.box(xx - c * 0.176, 3.21, p.z - 1, 0.029, 0.182, 0.18, [1.47, 0.196, 0.053]);
      g.box(xx, 2.83, p.z - 0.83, 0.174, 0.187, 0.025, [0.134, 0.785, 0.39]);
    }
  }
  sign({ x: -124.23, z: 489.95 }, { x: -117.57, z: 497.26 }, 5.24, 1.42, 17);
  sign({ x: -351, z: -783.25 }, { x: -342, z: -781.64 }, 6.6, 1.5, 18);
  sign({ x: -434, z: -792.01 }, { x: -425, z: -790.51 }, 4.81, 1.79, 19);
  for (const [x, z, id] of [
    [-401, -769, 20],
    [-380.4, -769.5, 21],
  ]) {
    g.beam([x, 0.65, z], [x, 4.465, z], 0.112, steel);
    const a = { x: x - 1.8, z: z - 0.29 },
      b = { x: x + 1.8, z: z + 0.29 };
    sign(a, b, 4.46, 0.93, id);

    g.box(x, 3.76, z, 0.37, 0.99, 0.36, steel);
    g.box(x, 3.99, z + 0.186, 0.186, 0.186, 0.06, [1.42, 0.19, 0.08]);
    g.box(x, 3.47, z - 0.186, 0.173, 0.193, 0.06, [0.122, 0.89, 0.445]);
  }
  // Faces run across the pavement; both front and rear are legible.
  for (const [id, index] of [
    ['sichuanEast', 22],
    ['jiangxiEast', 23],
    ['henan', 24],
  ] as const) {
    const p = nodes[id],
      angle = id === 'sichuanEast' ? -0.321 : id === 'henan' ? -0.399 : -0.332;
    const at = (u: number, v: number) =>
      shift(
        p,
        Math.cos(angle) * u - Math.sin(angle) * v,
        Math.sin(angle) * u + Math.cos(angle) * v,
      );
    for (const k of [-1, 1]) {
      const pole = at(1.02, k * 7.14);
      g.beam(xyz(pole, 0.03), xyz(pole, 4.665), 0.12, steel);
      g.box(pole.x, 0.52, pole.z, 0.24, 1.04, 0.24, steel);
      g.box(pole.x, 2.89, pole.z, 0.47, 0.99, 0.46, steel);
      g.box(pole.x + 0.229, 2.68, pole.z - 0.078, 0.04, 0.205, 0.195, [0.15, 1.41, 0.582]);
      g.box(pole.x - 0.229, 2.68, pole.z + 0.078, 0.04, 0.205, 0.195, [0.15, 1.41, 0.582]);
      const face = at(1.03, k * 7.14 - 1.79),
        end = at(1.03, k * 7.14 + 1.79);
      sign(face, end, 4.66, 0.896, index);

      for (let j = 0; j < 3; j++) {
        const q = at(3.1 + 1.8 * j, k * 6.95);
        g.ring(q.x, q.z, 0.036, 0.79, 0.126, 0.113, steel, 7);
        g.ring(q.x, q.z, 0.654, 0.72, 0.121, 0.121, [1.18, 0.893, 0.47], 7);
      }
    }
  }
  for (const [x, z] of [
    [-563, -177.4],
    [-690, -153.84],
    [-819, -110.35],
  ]) {
    const a = { x: x - 0.51, z: z - 1.43 },
      b = { x: x + 0.51, z: z + 1.43 };
    g.beam([x, 0, z], [x, 4.78, z], 0.133, steel);
    g.beam(xyz(a, 4.7), xyz(b, 4.7), 0.14, steel);
    sign(a, b, 4.777, 0.79, 25);
  }
  sign({ x: -446.45, z: -230 }, { x: -445.9, z: -238 }, 5.63, 1.42, 8);
  sign({ x: -423, z: 46 }, { x: -424, z: 36 }, 6.47, 1.31, 9);
  sign({ x: -410.6, z: 118 }, { x: -412.7, z: 103 }, 6.48, 1.4, 10);
  sign({ x: -206.2, z: 429 }, { x: -206.2, z: 423 }, 4.76, 1.6, 14);
  sign({ x: -383.64, z: -224.1 }, { x: -383.64, z: -225.9 }, 1.93, 0.84, 15);
  for (const [id, index] of [
    ['parkGate', 11],
    ['south', 12],
    ['gateS', 13],
  ] as const) {
    const { x, z } = nodes[id],
      y = height(nodes[id]);
    for (const k of [-1, 1])
      g.beam([x + k * 1.72, y, z - 2.54], [x + k * 1.72, y + 1.92, z - 2.54], 0.134, steel);
    sign({ x: x - 1.83, z: z - 2.54 }, { x: x + 1.83, z: z - 2.54 }, y + 0.91, 1.15, index);
  }
  // Continuous kerb lights, planter strips and handrails frame the different
  // levels. The openings and ramps are derived from the same walkable edges.
  const gaps: number[][] = [[220, 300]];
  for (const { type, a, b, radius } of paths) {
    if (type !== 'plaza' && type !== 'stairs') continue;
    gaps.push([Math.min(a.z, b.z) - radius - 1, Math.max(a.z, b.z) + radius + 1]);
  }
  // A continuous straight stretch only needs one rail between successive
  // bends or access points, independent of its length.
  const cuts = [
    ...new Set<number>([-395, 130, 635, ...bank.map((p: Point) => p.z), ...gaps.flat()]),
  ]
    .filter((z) => z >= -395 && z <= 635)
    .sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const z = cuts[i - 1],
      end = cuts[i];
    if (gaps.some(([a, b]) => end > a && z < b)) continue;
    const v = (d: number, y: number, t: number): P => {
      const at = d ? end : z;
      return [lip(at) + t, 3.15 + y, at];
    };
    g.beam(v(0, 0.17, 0.22), v(1, 0.17, 0.22), 0.68, [0.282, 0.263, 0.28], 0.35);
    g.beam(v(0, 0.29, 0.56), v(1, 0.29, 0.56), 0.048, [1.2, 0.69, 0.289], 0.057);
    g.beam(v(0, 0.61, 0.12), v(1, 0.61, 0.12), 0.74, [0.074, 0.161, 0.094], 0.53);
    g.beam(v(0, 0.13, -4), v(1, 0.13, -4), 0.12, steel, 0.09);
    g.beam(v(0, -2.83, -8), v(1, -2.83, -8), 0.79, [0.27, 0.239, 0.213], 0.631);
    g.beam(v(0, -2.54, -8), v(1, -2.54, -8), 0.92, [0.062, 0.139, 0.08], 0.46);
  }
  for (const z of [-235, -217, -199, -186]) {
    const x = lip(z);
    g.beam([x - 8, 1, z], [x, 4.15, z], 0.08, steel, 0.07);
    for (let i = 0; i <= 4; i++)
      g.beam([x - i * 2, 3.15 - i * 0.7875, z], [x - i * 2, 4.16 - i * 0.7875, z], 0.064, steel);
  }
  for (const { z, half, start, end } of flights) {
    for (let i = 0; i < stepCount; i++) {
      const x0 = start + ((i + 0.5) * 8) / stepCount,
        x1 = end + ((i + 0.5) * 8) / stepCount;
      g.beam(
        [x0, i * rise + 0.093, z - half],
        [x1, i * rise + 0.093, z + half],
        0.47,
        [0.324, 0.293, 0.26],
        0.18,
      );
    }
  }
  const curb = (a: Point, b: Point, depth = 0) => {
    const y = height(a),
      h = height(b),
      middle = { x: (a.x + b.x) * 0.5, z: (a.z + b.z) * 0.5 };
    if (depth < 8 && Math.abs(height(middle) - (y + h) * 0.5) > 0.035) {
      curb(a, middle, depth + 1);
      curb(middle, b, depth + 1);
    } else g.beam(xyz(a, y + 0.085), xyz(b, h + 0.085), 0.17, stone, 0.158);
  };
  for (let i = 0; i < paths.length; i++) {
    const edge = paths[i];
    if (edge.type !== 'park' && edge.type !== 'pedestrian') continue;
    const dx = (edge.dz * edge.radius) / edge.length,
      dz = (-edge.dx * edge.radius) / edge.length;
    for (const k of [-1, 1]) {
      const a = shift(edge.a, k * dx, k * dz),
        b = shift(edge.b, k * dx, k * dz);
      if (edge.type === 'pedestrian' && k === 1) continue;
      curb(a, b);
    }
  }
  for (const p of parkLights) {
    g.offset = height(p);
    g.lamp(p.x, p.z, false);
  }
  g.offset = 0;
}
