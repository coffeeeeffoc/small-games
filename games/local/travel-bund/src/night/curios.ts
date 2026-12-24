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
  cloth,
  tau,
} from './workshop.ts';

export function timepiece(g: Geometry, near: boolean) {
  const count = near ? 14 : 7;
  const stem = (a: number, b: number, r: number, k: number, c = iron) =>
    turn(g, a, b, r, k, c, metal, count);
  stem(0, 0.071, 0.248, 0.244);
  stem(0.071, 0.112, 0.244, 0.205, brass);
  stem(0.112, 0.23, 0.205, 0.159);
  stem(0.23, 0.42, 0.159, 0.126);
  stem(0.42, 0.475, 0.147, 0.143, brass);
  stem(0.475, 1.236, 0.119, 0.083);
  stem(1.236, 1.277, 0.1, 0.096, brass);
  stem(1.277, 1.479, 0.089, 0.159);
  if (near)
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10;
      const at = (r: number, y: number): P => [Math.cos(a) * r, y, Math.sin(a) * r];
      g.beam(at(0.119, 0.471), at(0.084, 1.247), 0.014, scale(brass, 0.59), 0.012, metal);
    }
  bezel(g, 1.79, 0, 0.414, 0.1, near ? 36 : 16);
  stem(2.181, 2.24, 0.097, 0.065, iron);
  stem(2.24, 2.26, 0.079, 0.072, brass);
  stem(2.26, 2.321, 0.029, 0.052, brass);
  stem(2.321, 2.398, 0.052, 0.002, brass);
}

export function cone(g: Geometry, near: boolean) {
  const n = near ? 16 : 9;
  const vermilion: P = [0.893, 0.212, 0.064],
    ivory: P = [0.986, 0.931, 0.823];
  panel(g, 0, 0.035, 0, 0.628, 0.07, 0.628, iron, enamel, 0.068);
  const rim = (a: number, b: number, r: number, k: number, c = vermilion) =>
    turn(g, a, b, r, k, c, enamel, n);
  rim(0.067, 0.09, 0.302, 0.303, black);
  rim(0.09, 0.12, 0.285, 0.273);
  const section = [0.12, 0.298, 0.433, 0.538, 0.641, 0.766];
  const width = (h: number) => 0.273 - (h - 0.12) * 0.326;
  for (let i = 1; i < section.length; i++) {
    const a = section[i - 1],
      b = section[i];
    rim(a, b, width(a), width(b), i % 2 === 0 ? ivory : vermilion);
  }
  rim(0.766, 0.79, 0.063, 0.064);
  rim(0.79, 0.798, 0.064, 0.047);
  rim(0.798, 0.757, 0.047, 0.039, scale(vermilion, 0.51));
  rim(0.757, 0.755, 0.039, 0, black);
  if (near)
    for (const x of [-0.247, 0.247])
      for (const z of [-0.247, 0.247]) {
        panel(g, x, 0.071, z, 0.052, 0.006, 0.052, black, enamel, 0.015);
        panel(g, x, 0.076, z, 0.025, 0.008, 0.025, scale(iron, 1.73), metal, 0.009);
      }
}

const crimson: P = [0.76, 0.089, 0.046];
export function canopy(g: Geometry, near: boolean) {
  const n = near ? 4 : 2;
  turn(g, 0, 0.059, 0.179, 0.164, iron, metal, 10);
  turn(g, 0.059, 0.126, 0.164, 0.039, iron, metal, 10);
  turn(g, 0.126, 0.163, 0.039, 0.025, brass, metal, 8);
  turn(g, 0.163, 2.067, 0.022, 0.016, [0.352, 0.196, 0.097], leather, 8);
  turn(g, 2.04, 2.125, 0.028, 0.009, brass, metal, 8);
  const rings = [
    [0.008, 2.059, 0],
    [0.236, 2.014, 0.27],
    [0.516, 1.902, 0.665],
    [0.703, 1.724, 1],
  ];
  for (let j = 0; j < 8; j++) {
    const corner = (i: number, k: number): P => {
      const a = ((j + i / n) * tau) / 8;
      const [r, h] = rings[k];
      const arc = Math.sin((Math.PI * i) / n);
      const rad = r * (1 - 0.056 * arc);
      return [Math.cos(a) * rad, h + arc * (k === 3 ? 0.051 : k * 0.017), Math.sin(a) * rad];
    };
    const c = scale(crimson, 0.86 + 0.34 * Math.cos((j * tau) / 8 + 0.41) + (j % 2) * 0.099);
    for (let k = 1; k < rings.length; k++) {
      for (let i = 0; i < n; i++) {
        g.quad(
          corner(i, k - 1),
          corner(i + 1, k - 1),
          corner(i + 1, k),
          corner(i, k),
          scale(c, k === 1 ? 1.36 : k === 2 ? 1.16 : 1),
          cloth,
          i / n,
          (i + 1) / n,
          rings[k - 1][2],
          rings[k][2],
        );
      }
      if (near) g.beam(corner(0, k - 1), corner(0, k), 0.009, scale(crimson, 0.52), 0.012);
    }
    if (near) {
      const [x, y, z] = corner(0, 3);
      g.beam([0, 1.682, 0], corner(0, 2), 0.009, brass, 0.009, metal);
      g.beam(corner(0, 3), [x * 1.01, y - 0.038, z * 1.01], 0.017, brass, 0.018, metal);
    }
  }
}

export function pennant(g: Geometry, p: P, phase: number) {
  turn(g, 1.18, 2.62, 0.014, 0.011, brass, metal, 6);
  turn(g, 2.62, 2.677, 0.034, 0.002, brass, metal, 6);
  const at = (i: number, side: number): P => {
    const f = i / 7;
    return [
      0.072 * Math.sin(f * 6.65 - phase) * f,
      2.403 + side * (0.197 - 0.18 * f) + 0.036 * f * Math.sin(f * 5 - phase * 0.89),
      0.623 * f,
    ];
  };
  for (let i = 0; i < 7; i++)
    g.quad(
      at(i, 1),
      at(i + 1, 1),
      at(i + 1, -1),
      at(i, -1),
      scale(p, 0.97 + 0.133 * Math.cos(i - phase)),
      cloth,
      i / 7,
      (i + 1) / 7,
    );
}
