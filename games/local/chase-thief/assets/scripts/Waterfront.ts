import { Batch, rgb, type MeshData } from './Geometry.ts';
import { Sculpt, type V } from './Sculpt.ts';
import { harborProp, type Prop } from './HarborProps.ts';
import { hash, sampleRoute, type District, type Obstacle } from './core/route.ts';
import type { Run } from './core/simulation.ts';

type Point = (s: number, offset: number, dy?: number) => number[];
type Block = {
  run: Run;
  gaps: Obstacle[];
  solids: Batch;
  facades: Batch;
  harbor: Batch;
  water: Batch;
  shadows: Batch;
  point: Point;
  meshes: Record<string, MeshData>;
  theme: string;
  light?: { walls: number[]; awning: string; roof: string; sky: number[] };
};
const schemes = {
  'old-town': { height: 7.36, order: [7, 1, 6, 0, 9, 4, 10, 11, 3, 2, 8, 5] },
  alley: { height: 6.34, order: [8, 2, 10, 4, 7, 1, 6, 9, 0, 11, 3, 5] },
  market: { height: 6.98, order: [9, 5, 11, 3, 6, 7, 0, 1, 4, 10, 2, 8] },
};
const ivories = [
  '#ffeed7',
  '#fff6df',
  '#d9ece1',
  '#ffe0af',
  '#ffedcc',
  '#f79c75',
  '#ffbd86',
  '#fdecce',
  '#afe0bc',
  '#ffdb92',
  '#fff1d8',
  '#e67950',
];
const colors = [
  '#ea4930',
  '#1185a7',
  '#26a891',
  '#dc3629',
  '#458fd6',
  '#ff7440',
  '#cb4031',
  '#0e85ae',
  '#35a280',
  '#ef4d3e',
  '#568ede',
  '#169691',
];
const cream = '#ffeccb',
  oak = '#92522d',
  iron = '#14536c',
  orange = '#ea5131';
const mod = (n: number, len: number) => ((n % len) + len) % len;
const tau = Math.PI * 2;

function quay(slot: number, side: number, district: District) {
  const i = mod(slot, 24);
  if (district === 'alley') return side > 0 ? i >= 10 && i < 14 : i >= 19 && i < 22;
  if (district === 'market') return side > 0 ? i >= 14 && i <= 19 : i >= 3 && i <= 6;
  return side > 0 ? i >= 11 && i <= 16 : (i >= 1 && i <= 7) || (i >= 20 && i <= 22);
}

function facade(
  b: Batch,
  n: number,
  points: number[][],
  normal: number[],
  tint: number[],
  mirror: boolean,
) {
  const tile = n % 6;
  const y = Math.floor(tile / 3);
  const crop = n < 6 ? 0.008 : [0.01, 0.125, 0.149, 0.052, 0.01, 0.17][tile];
  const col = tile % 3;
  const u0 = (col + (mirror ? 0.988 : 0.012)) / 3,
    u1 = (col + (mirror ? 0.012 : 0.988)) / 3;
  const v0 = (y + 0.986) / 2,
    v1 = (y + crop) / 2;
  b.quad(points, tint, normal, [u0, v0, u1, v0, u1, v1, u0, v1]);
}

function villa(block: Block, s: number, side: number, front: number, local: Point3, rand: Rand) {
  const { solids, harbor, facades, run, light } = block;
  const p = sampleRoute(s, run.seed, run.departure),
    yaw = p.heading;
  const scheme = schemes[p.district];
  const slot = Math.floor(s / 10);
  const offset = Math.floor(3 * hash(Math.floor(slot / 24) + 59, run.seed));
  const n = scheme.order[mod(slot + (side === 1 ? 3 : 0) + offset, 12)];
  const corner = quay(slot - 1, side, p.district);
  const height = scheme.height - 0.66 + rand(8) * 2.63 + (corner ? 1.27 : 0);
  const len = 4.98 + rand(7) * 0.145,
    depth = 4.33 + rand(6) * 2.43;
  const wall = ivories[n],
    roof = light?.roof || ['#c64427', '#e16239', '#ac3e22', '#e78347'][Math.floor(rand(9) * 4)];
  const tint = light?.walls
    ? [...light.walls, 1]
    : p.district === 'market'
      ? [1, 0.966, 0.92, 1]
      : [1, 1, 1, 1];
  const material = n < 6 ? facades : harbor;
  const cornice = rand(23) < 0.67 ? cream : '#f7c486';
  const box = (u: number, d: number, y: number, w: number, h: number, l: number, color: string) => {
    const [x, v, z] = local(u, d, y);
    solids.box(x, v, z, w, h, l, rgb(color), yaw);
  };
  // Tangent-space shop fronts stay vertical along a grade. A deep stone plinth
  // and two painted return walls close the corners where the quay opens up.
  box(0, -depth / 2, height / 2 - 0.385, depth, height + 0.77, len * 2, wall);
  box(0, -depth / 2, -0.071, depth + 0.16, 0.62, len * 2 + 0.04, '#cfb28b');
  box(0, -depth / 2, height - 0.008, depth + 0.246, 0.22, 2 * len + 0.19, cornice);
  box(0, -depth / 2, height + 0.169, depth + 0.402, 0.187, 2 * len + 0.35, roof);
  box(0, -depth / 2, height + 0.242, depth + 0.243, 0.091, 2 * len + 0.23, orange);
  facade(
    material,
    n,
    [
      local(-len, 0.04, 0),
      local(len, 0.04, 0),
      local(len, 0.04, height),
      local(-len, 0.04, height),
    ],
    [-side * Math.cos(yaw), 0, side * Math.sin(yaw)],
    tint,
    rand(16) > 0.54,
  );
  for (const dir of [-1, 1]) {
    const u = dir * (len + 0.031);
    facade(
      material,
      n,
      [local(u, -depth, 0), local(u, 0, 0), local(u, 0, height), local(u, -depth, height)],
      [dir * Math.sin(yaw), 0, dir * Math.cos(yaw)],
      tint,
      dir > 0,
    );
    box(dir * (len - 0.165), 0.047, height * 0.485, 0.269, height, 0.346, cornice);
    for (const y of [0.25, height * 0.339, height * 0.9])
      box(dir * (len - 0.164), 0.072, y, 0.31, 0.173, 0.39, cream);
  }
  if (rand(33) > 0.55) {
    box(2.54, -2.66, height + 0.844, 1.33, 1.53, 1.16, wall);
    box(2.54, -2.66, height + 1.58, 1.49, 0.17, 1.36, cream);
    box(2.54, -2.66, height + 1.79, 1.58, 0.21, 1.42, roof);
  } else {
    for (let j = -4; j <= 4; j++) box(j * 1.08, -0.125, height + 0.427, 0.4, 0.61, 0.195, cornice);
    box(0, -0.117, height + 0.789, 0.386, 0.132, len * 1.87, cream);
  }
  // A recessed arcade, sunshades with curved valances, or open balconies.
  const canopy = light?.awning || colors[n];
  const high = height * 0.364;
  if (n === 6 || n === 0) {
    for (const u of [-4.384, -1.42, 1.42, 4.384]) {
      box(u, 0.231, high * 0.38, 0.342, high * 0.849, 0.295, '#eccfa3');
      box(u, 0.4, high * 0.38, 0.023, high * 0.849, 0.184, cream);
      for (const h of [0.276, high * 0.793]) {
        box(u, 0.214, h, 0.438, 0.206, 0.443, cornice);
        box(u, 0.223, h + 0.094, 0.486, 0.067, 0.492, cream);
      }
    }
    for (const u of [-2.9, 0, 2.9]) {
      const arch = (a: number, r: number) =>
        local(u + Math.cos(a) * r, 0.531, high * 0.567 + 0.817 * Math.sin(a) * r);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 12,
          z = ((i + 1) * Math.PI) / 12;
        solids.quad(
          [arch(a, 1.188), arch(a, 1.403), arch(z, 1.403), arch(z, 1.188)],
          rgb(i % 2 ? cream : cornice),
          [-side, 0.22, 0.17],
        );
        const soffit = (a: number) =>
          local(u + Math.cos(a) * 1.188, 0.067, high * 0.567 + 0.817 * Math.sin(a) * 1.188);
        solids.quad([arch(a, 1.188), arch(z, 1.188), soffit(z), soffit(a)], rgb('#ce9462'), [
          0,
          -Math.sin(a),
          -Math.cos(a),
        ]);
      }
    }
  }
  if (p.district === 'market' || n === 9 || (n < 6 && rand(21) > 0.33)) {
    const rows =
      n === 9
        ? [-3.39, 3.39]
        : p.district === 'market'
          ? [-3.175, 0, 3.175]
          : rand(54) < 0.5
            ? [-2.57, 2.57]
            : [0];
    const h = Math.max(2.94, high + 0.19);
    const depth = Math.min(front - 0.26, 1.44);
    for (const u of rows) {
      box(u, 0.114, h, 0.175, 0.168, 3.009, oak);
      for (let i = 0; i < 9; i++) {
        const a = u + (i - 4.5) * 0.322,
          b = a + 0.324;
        const col = rgb(i % 2 ? cream : canopy);
        const shade = (x: number, t: number) =>
          local(x, 0.128 + (depth - 0.128) * t, h - 0.114 * t - 0.372 * t * t);
        for (let k = 0; k < 3; k++)
          solids.quad(
            [shade(a, k / 3), shade(b, k / 3), shade(b, (k + 1) / 3), shade(a, (k + 1) / 3)],
            col,
            [-side * (0.19 + k * 0.3), 0.94, 0],
          );
        const valance = (x: number, dy: number) => local(x, depth, h - 0.483 - dy);
        solids.quad([valance(a, 0), valance(b, 0), valance(b, 0.182), valance(a, 0.182)], col, [
          -side,
          0.02,
          0,
        ]);
        for (let k = 0; k < 4; k++) {
          const v = (k: number) =>
            valance(
              a + 0.161 - 0.161 * Math.cos((k * Math.PI) / 4),
              0.18 + 0.129 * Math.sin((k * Math.PI) / 4),
            );
          solids.quad([valance(a + 0.161, 0.18), v(k), v(k + 1), valance(a + 0.161, 0.18)], col, [
            -side,
            -0.13,
            0,
          ]);
        }
      }
    }
    if (p.district === 'market' && rand(22) > 0.17) {
      const q = local(0.147, 0.805, 0.117);
      solids.add(block.meshes.stall, ...q, 0.748, yaw - (side * Math.PI) / 2);
    }
  }
  if ((n !== 7 && rand(12) > 0.21) || p.district === 'alley') {
    const u = (rand(13) - 0.5) * 3.79,
      dy = height * (n === 8 ? 0.402 : 0.366);
    const paint = rand(35) > 0.25 ? iron : '#8c553f';
    box(u, 0.345, dy, 0.876, 0.225, 4.519, cream);
    box(u, 0.757, dy + 0.841, 0.083, 0.092, 4.426, paint);
    box(u, 0.757, dy + 0.541, 0.048, 0.048, 4.376, paint);
    for (let i = -7; i <= 7; i++) box(u + i * 0.305, 0.752, dy + 0.447, 0.044, 0.719, 0.048, paint);
    for (const dir of [-1, 1]) box(u + dir * 2.148, 0.417, dy + 0.841, 0.76, 0.092, 0.077, paint);
    if (rand(14) > 0.4 || n === 8) {
      const q = local(u + rand(63) * 2.17 - 1.08, 0.87, dy + 0.541);
      solids.add(
        harborProp(n === 8 ? 'wisteria' : 'vine'),
        ...q,
        0.872,
        yaw - (side * Math.PI) / 2,
      );
    }
  }
  if (n === 7 || n === 11 || n === 5) {
    box(-3.69, 0.74, 3.49, 1.522, 0.104, 0.116, iron);
    box(-3.69, 1.192, 3.275, 0.057, 0.42, 0.067, oak);
    solids.add(harborProp('ring'), ...local(-3.69, 1.192, 2.79), 0.93, yaw);
  }
  if (block.theme === 'dusk') {
    for (const k of [-3.25, 0, 3.25]) box(k, 0.15, height * 0.55, 0.14, 0.54, 0.47, '#ffdd85');
  }
}
type Point3 = (along: number, towardRoad: number, height: number) => V;
type Rand = (i: number) => number;

function pier(block: Block, s: number, side: number, slot: number, rand: Rand) {
  const { solids, point, run } = block;
  const at = (along: number, y: number, lateral = 1.84): V => {
    const p = sampleRoute(s + along, run.seed, run.departure);
    return point(s + along, side * (p.width * 0.5 + lateral), y) as V;
  };
  // Drape the rail ropes between capped bollards following the actual path.
  for (const u of [-5, 0]) {
    const post = new Sculpt();
    const rail = new Sculpt();
    const [x, y, z] = at(u, 0);
    post.form(
      '#946039',
      [
        [0.056, 0.204, 0.204],
        [0.138, 0.231, 0.231],
        [0.296, 0.159, 0.159],
        [1.124, 0.141, 0.141],
        [1.214, 0.139, 0.139],
      ],
      9,
    );
    for (const h of [0.25, 0.87, 1.19])
      post.form(
        h > 1 ? '#ffcf7c' : iron,
        [
          [h - 0.063, 0.164, 0.164],
          [h, 0.172, 0.172],
          [h + 0.048, 0.149, 0.149],
          [h + 0.06, 0.003, 0.003],
        ],
        10,
      );
    solids.add(post.data, x, y, z);
    const a = at(u, 1.03),
      b = at(u + 5, 1.03);
    for (const [h, col] of [
      [0, '#f3bc6e'],
      [-0.343, '#ae7039'],
    ] as const) {
      const path = Array.from({ length: 8 }, (_, j): V => {
        const t = j / 7;
        return [
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t + h - 0.255 * Math.sin(t * Math.PI),
          a[2] + (b[2] - a[2]) * t,
        ];
      });
      rail.cord(col, path, [0.039], 6);
    }
    solids.add(rail.data);
  }
  const p = sampleRoute(s, run.seed, run.departure);
  if (mod(slot, 3) === 1) {
    const q = at(0, 0.781, 1.594);
    solids.add(harborProp('ring'), ...q, 0.906, p.heading - side * Math.PI * 0.5);
  }
  if (mod(slot, 24) === 6 || (mod(slot, 24) === 16 && p.district !== 'old-town')) {
    const loc = at(-1, -1.624, 16.7);
    solids.add(harborProp('beacon'), ...loc, 1.063, p.heading + 0.27);
  } else if (mod(slot, 3) === 1 || mod(slot, 24) === 2) {
    const q = at(0, -1.499, 6.8 + rand(31) * 9.3);
    solids.add(
      harborProp('sailboat'),
      ...q,
      1.17 + rand(10) * 0.568,
      p.heading + side * (0.679 + rand(20) * 0.739),
    );
  }
}

// Stencil-free shadows on the road follow its longitudinal grade. Keep them
// clear of cut-outs so a palm never paints a false surface across a jump.
function pavementShadow(block: Block, s: number, side: number, palm: number, closed: boolean) {
  const { gaps, shadows, point, run } = block;
  if (gaps.some((g) => Math.abs(g.at - s) < 8.51)) return;
  const q = (u: number, d: number, h = 0.019) => {
    const p = sampleRoute(s + u, run.seed, run.departure);
    return point(s + u, side * (p.width / 2 - d), h);
  };
  if (closed && side < 0) {
    const len = hash(Math.floor(s / 10) + 43, run.seed) * 1.519 + 0.71;
    shadows.quad(
      [q(-4.69, 0), q(4.96, 0), q(4.62, len), q(-4.91, len)],
      [0.069, 0.166, 0.331, 0.144],
      [0, 1, 0],
    );
    shadows.quad(
      [q(-3.55, 0, 0.132), q(3.55, 0, 0.132), q(3.44, -1.545, 0.132), q(-3.27, -1.545, 0.132)],
      [0.05, 0.123, 0.315, 0.282],
      [0, 1, 0],
    );
  }
  if (!palm || side > 0) return;
  const d = 3.725 * palm - 0.61,
    u = -1.643 - 1.976 * palm;
  const shade = [0.045, 0.106, 0.225, 0.257];
  shadows.quad([q(-1.65, 0), q(-1.42, 0), q(u + 0.12, d), q(u - 0.12, d)], shade, [0, 1, 0]);
  const p = sampleRoute(s + u, run.seed, run.departure);
  // Use the tangent frame for each crown so dense foliage stays inexpensive.
  const leaf = (a: number, t: number, w: number) => {
    const r = (1.867 + 0.436 * Math.sin(a * 13)) * t * palm;
    const x = Math.cos(a) * r + 0.297 * Math.sin(a) * w;
    const z = Math.sin(a) * r - 0.297 * Math.cos(a) * w;
    const v = d + x - p.width / 2;
    return [
      p.x + Math.cos(p.heading) * v + Math.sin(p.heading) * z,
      p.y + 0.023 + z * p.slope,
      p.z - Math.sin(p.heading) * v + Math.cos(p.heading) * z,
    ];
  };
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4 + palm;
    for (let j = 0; j < 9; j++) {
      const start = j / 9,
        end = (j + 1) / 9;
      const width = (t: number) => Math.sin(t * Math.PI) * 0.914;
      for (const sign of [-1, 1]) {
        const l = Math.min(1, start + 0.109),
          r = Math.min(1, end + 0.086);
        shadows.quad(
          [
            leaf(a, start, 0),
            leaf(a, end, 0),
            leaf(a, r, sign * width(end)),
            leaf(a, l, sign * width(start)),
          ],
          [0.04, 0.133, 0.28, 0.209],
          [0, 1, 0],
        );
      }
    }
  }
}

export function waterfront(block: Block, s: number) {
  const { solids, point, run } = block;
  const slot = Math.floor(s / 10);
  const p = sampleRoute(s, run.seed, run.departure);
  const yaw = p.heading,
    co = Math.cos(yaw),
    si = Math.sin(yaw);
  for (const side of [-1, 1]) {
    const rand = (i: number) => hash(slot * 167 + 1259 + i * 3 + side, run.seed);
    const open = quay(slot, side, p.district);
    const front = 1.81 + rand(1) * 0.55;
    const local: Point3 = (u, d, h) => [
      p.x + co * side * (p.width / 2 + front - d) + si * u,
      p.y + h,
      p.z - si * side * (p.width / 2 + front - d) + co * u,
    ];
    if (open) pier(block, s, side, slot, rand);
    else villa(block, s, side, front, local, rand);
    const plant = (name: Prop, u: number, d: number, k: number, rot: number) => {
      const x = sampleRoute(s + u, run.seed, run.departure),
        q = point(s + u, side * (x.width / 2 + d), 0.115);
      solids.add(harborProp(name), q[0], q[1], q[2], k, rot);
      const r = k * (name === 'lamp' ? 0.26 : 0.394);
      const footprint = (a: number) => [
        q[0] + r * Math.cos(a) + 0.079,
        q[1] + 0.016 + x.slope * r * 0.83 * Math.sin(a),
        q[2] + r * 0.83 * Math.sin(a) - 0.05,
      ];
      for (let j = 0; j < 10; j++) {
        const center = [q[0] + 0.079, q[1] + 0.016, q[2] - 0.05];
        block.shadows.quad(
          [center, footprint((j * tau) / 10), footprint(((j + 1) * tau) / 10), center],
          [0.08, 0.121, 0.23, 0.422],
          [0, 1, 0],
        );
        const colors = block.shadows.data.colors;
        colors[colors.length - 9] = colors[colors.length - 5] = 0;
      }
    };
    const lush = rand(15);
    const palms =
      p.district !== 'alley' && (mod(slot + side, 4) === 0 || (open && lush > 0.58) || lush > 0.84);
    const scale = palms ? 0.747 + 0.381 * rand(30) : 0;
    if (palms) {
      plant(
        block.theme === 'blossom' ? 'blossom' : rand(28) > 0.5 ? 'palmTall' : 'palm',
        -1.646,
        0.647,
        scale,
        rand(17) * tau,
      );
      if (rand(25) > 0.44)
        plant(rand(26) > 0.46 ? 'rose' : 'violet', -2.44, 0.805, 0.643, rand(29) * tau);
    }
    if (mod(slot + side, 3) === 0 || (!palms && rand(4) > 0.64))
      plant('lamp', 3.69, 0.624, 1 + rand(5) * 0.137, yaw);
    if (!open || rand(34) > 0.47) {
      const set: Prop[] =
        p.district === 'market'
          ? ['lemon', 'orange', 'rose']
          : p.district === 'alley'
            ? ['violet', 'lemon', 'rose']
            : ['rose', 'lemon', 'violet', 'orange'];
      const name = set[Math.floor(rand(3) * set.length)];
      plant(name, rand(11) > 0.46 ? 2.371 : -3.828, 0.911, 0.76 + rand(17) * 0.304, rand(7) * tau);
    }
    if (open && mod(slot, 4) === 0) {
      const q = point(s + 1.156, side * (p.width / 2 + 1.163), 0.117);
      solids.add(block.meshes.bench, q[0], q[1], q[2], 0.89, yaw - (side * Math.PI) / 2);
    }
    pavementShadow(block, s, side, scale, !open);
  }
  if (p.split > 0.65)
    solids.add(harborProp(slot % 2 ? 'rose' : 'violet'), p.x, p.y + 0.38, p.z, 0.826, yaw);
  if (mod(slot, 4) === 2) {
    const h = 5.44 + hash(slot + 239, run.seed) * 0.94;
    const cord = (t: number, y = 0) =>
      point(s, (t - 0.5) * (p.width + 3.66), h - Math.sin(t * Math.PI) * 0.77 + y);
    for (const side of [-1, 1]) {
      const q = point(s, side * (p.width / 2 + 1.8));
      solids.box(q[0], q[1] + h * 0.5, q[2], 0.092, h + 0.29, 0.092, rgb(iron), yaw);
      solids.box(q[0], q[1] + h + 0.17, q[2], 0.172, 0.161, 0.172, rgb('#ffcd62'), yaw);
    }
    for (let j = 0; j < 15; j++) {
      const a = j / 15,
        z = (j + 1) / 15;
      solids.quad(
        [cord(a, 0.013), cord(z, 0.013), cord(z, -0.02), cord(a, -0.02)],
        rgb('#825439'),
        [0, 0.39, -1],
      );
      const tip = cord((a + z) / 2, -0.381 - 0.118 * Math.cos(j * 1.8));
      tip[2] += 0.237;
      solids.quad(
        [cord(a + 0.006), cord(z - 0.006), tip, tip],
        rgb(['#ffac17', '#1db6da', '#fa4d39', '#ffeb9f'][j % 4]),
        [0, 0.49, -1],
      );
    }
  }
}
