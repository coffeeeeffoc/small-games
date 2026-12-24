import { type Geometry, type P, scale } from './street.ts';
import {
  panel,
  turn,
  bezel,
  metal,
  leather,
  brass,
  black,
  iron,
  enamel,
  sole,
  tau,
} from './workshop.ts';

const cordovan: P = [0.326, 0.155, 0.091],
  umber: P = [0.168, 0.077, 0.056];

export function trunk(g: Geometry, near: boolean, lock: boolean) {
  panel(g, 0, 0.31, 0, 0.84, 0.556, 0.356, cordovan, leather, 0.043);
  panel(g, 0, 0.39, 0, 0.85, 0.031, 0.367, umber, leather, 0.013);
  for (const sign of [-1, 1]) {
    const x = sign * 0.279;
    panel(g, x, 0.309, 0, 0.058, 0.578, 0.376, umber, leather, 0.009);
    panel(g, x, 0.022, 0, 0.114, 0.044, 0.297, black, enamel, 0.01);
    if (!near) continue;
    for (const j of [-1, 1]) {
      const z = j * 0.192;
      panel(g, x, 0.396, z, 0.073, 0.116, 0.014, brass, metal, 0.005);
      panel(g, x, 0.396, z * 1.05, 0.053, 0.073, 0.009, black, enamel, 0.003);
      panel(g, x, 0.405, z * 1.09, 0.034, 0.068, 0.012, brass, metal, 0.004);
      for (const k of [-1, 1]) {
        const y = 0.31 + k * 0.231;
        panel(g, 0.388 * sign, y, 0.149 * j, 0.073, 0.081, 0.073, scale(brass, 0.89), metal, 0.019);
        g.box(0.386 * sign, y, 0.189 * j, 0.015, 0.015, 0.009, black);
      }
    }
  }
  const gleam = lock ? scale(brass, 1.34) : brass;
  for (const s of [-1, 1]) {
    panel(g, 0, 0.36, 0.185 * s, 0.128, 0.126, 0.016, gleam, metal, 0.006);
    if (!near) continue;
    panel(g, 0, 0.375, 0.195 * s, 0.094, 0.076, 0.012, scale(brass, 0.73), metal, 0.005);
    panel(g, 0, 0.377, 0.203 * s, 0.033, 0.033, 0.008, black, enamel, 0.003);
    g.box(0, 0.359, 0.205 * s, 0.015, 0.035, 0.009, black);
    panel(g, 0.12 * s, 0.599, 0, 0.064, 0.031, 0.06, brass, metal, 0.011);
  }
  const handle: P[] = [
    [-0.12, 0.6, 0],
    [-0.115, 0.641, 0],
    [-0.079, 0.67, 0],
    [0.079, 0.67, 0],
    [0.115, 0.641, 0],
    [0.12, 0.6, 0],
  ];
  for (let i = 1; i < handle.length; i++)
    g.beam(handle[i - 1], handle[i], 0.039, umber, 0.028, leather);
}

export function satchel(g: Geometry, color: P) {
  panel(g, 0, 0.151, 0, 0.397, 0.296, 0.196, color, leather, 0.047);
  const edge = scale(color, 0.64);
  panel(g, 0, 0.231, 0, 0.41, 0.143, 0.212, edge, leather, 0.04);
  for (const s of [-1, 1]) {
    panel(g, 0, 0.175, s * 0.11, 0.073, 0.109, 0.019, brass, metal, 0.008);
    panel(g, 0, 0.175, s * 0.124, 0.045, 0.044, 0.012, black, metal, 0.006);
    g.beam([s * 0.097, 0.3, 0], [s * 0.054, 0.374, 0], 0.023, edge, 0.018, leather);
  }
  g.beam([-0.057, 0.376, 0], [0.057, 0.376, 0], 0.025, edge, 0.021, leather);
}

export function exhibit(g: Geometry, near: boolean) {
  const mahogany: P = [0.211, 0.113, 0.081];
  panel(g, 0, 0.572, 0, 0.798, 1.13, 0.648, mahogany, leather, 0.047);
  for (const sign of [-1, 1]) {
    panel(g, 0, 0.586, sign * 0.323, 0.63, 0.804, 0.023, brass, metal, 0.009);
    panel(g, 0, 0.586, sign * 0.335, 0.584, 0.758, 0.02, iron, enamel, 0.008);
  }
  for (const y of [0.06, 1.14]) {
    panel(g, 0, y, 0, 0.92, 0.113, 0.812, black, leather, 0.032);
    panel(g, 0, y, 0, 0.94, 0.03, 0.821, brass, metal, 0.011);
  }
  panel(g, 0, 1.226, 0, 0.969, 0.066, 0.846, mahogany, leather, 0.021);
  panel(g, 0, 1.296, 0, 0.384, 0.087, 0.251, iron, leather, 0.024);
  bezel(g, 1.485, 0, 0.171, 0.034, near ? 22 : 12);
  turn(g, 1.65, 1.692, 0.019, 0.022, brass, metal, 8);
  turn(g, 1.692, 1.7, 0.023, 0.001, brass, metal, 8);
}

// An enamelled brass luggage tag and its chain. The colour impressions
// in a reconstruction are deliberately taken from the gameplay palette.
export function token(g: Geometry) {
  panel(g, 0, 0.031, 0, 0.341, 0.058, 0.247, umber, leather, 0.023);
  panel(g, 0, 0.061, 0, 0.294, 0.01, 0.209, brass, metal, 0.013);
  panel(g, 0, 0.07, 0, 0.229, 0.013, 0.159, iron, metal, 0.006);
  for (let j = 0; j < 3; j++)
    g.box(-0.048, 0.08, 0.03 * (j - 1), j === 2 ? 0.074 : 0.092, 0.004, 0.008, brass);
  for (let j = 0; j < 14; j++) {
    const pt = (i: number, x: number, r: number): P => [
      x + r * Math.cos((tau * i) / 14),
      0.091,
      r * Math.sin((tau * i) / 14),
    ];
    g.beam(pt(j, 0.191, 0.063), pt(j + 1, 0.191, 0.063), 0.011, brass, 0.01, metal);
    g.beam(pt(j, 0.061, 0.034), pt(j + 1, 0.061, 0.034), 0.012, brass, 0.005, metal);
  }
}

export function impression(g: Geometry, color: P) {
  const outline = [
    [-0.153, 0.031],
    [-0.133, 0.052],
    [-0.067, 0.053],
    [-0.061, 0.036],
    [-0.039, 0.033],
    [-0.036, 0.051],
    [0.062, 0.065],
    [0.118, 0.061],
    [0.149, 0.039],
    [0.16, 0.012],
  ];
  for (let i = 1; i < outline.length; i++) {
    const [z, w] = outline[i - 1],
      [v, k] = outline[i];
    g.quad(
      [-w, 0.012, z],
      [w, 0.012, z],
      [k, 0.012, v],
      [-k, 0.012, v],
      color,
      sole,
      0,
      1,
      (z + 0.153) * 3.19,
      (v + 0.153) * 3.19,
    );
  }
}
