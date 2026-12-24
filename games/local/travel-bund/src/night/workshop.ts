import { Geometry, type P, scale } from './street.ts';

// Small objects share the existing movable geometry pass. Build in local
// space once, where +Z is the front and +X points right on the clock face.
export const brass: P = [0.74, 0.478, 0.238],
  iron: P = [0.116, 0.132, 0.147],
  black: P = [0.056, 0.042, 0.045];
export const tau = Math.PI * 2;
export const metal = 59,
  leather = 60,
  dial = 61,
  cloth = 62,
  sole = 63,
  enamel = 64;

// A mitred rim with rolled top and bottom edges. Dimensions are full
// widths. Each side has its own local UVs for leather tooling and piping.
export function panel(
  g: Geometry,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: P,
  kind: number,
  r: number,
) {
  // Thin buckles and studs do not need three bevel courses. Keep a
  // solid section (including the underside of a floating suitcase).
  if (r <= 0.011 || Math.min(w, h, d) < 0.018) {
    const ax = w * 0.5,
      ay = h * 0.5,
      az = d * 0.5;
    const p = (i: number, j: number, k: number): P => [x + i * ax, y + j * ay, z + k * az];
    for (const s of [-1, 1]) {
      g.quad(
        p(-1, -1, s),
        p(1, -1, s),
        p(1, 1, s),
        p(-1, 1, s),
        scale(color, s === 1 ? 1 : 0.86),
        kind,
      );
      g.quad(
        p(-1, s, -1),
        p(1, s, -1),
        p(1, s, 1),
        p(-1, s, 1),
        scale(color, s === 1 ? 1.28 : 0.45),
        kind,
      );
      g.quad(
        p(s, -1, -1),
        p(s, 1, -1),
        p(s, 1, 1),
        p(s, -1, 1),
        scale(color, s === 1 ? 0.83 : 1.08),
        kind,
      );
    }
    return;
  }
  const row = (y: number, inset: number): P[] => {
    const a = w * 0.5 - inset,
      b = d * 0.5 - inset,
      k = Math.max(0.0005, r - inset);
    return [
      [x - a + k, y, z + b],
      [x + a - k, y, z + b],
      [x + a, y, z + b - k],
      [x + a, y, z - b + k],
      [x + a - k, y, z - b],
      [x - a + k, y, z - b],
      [x - a, y, z - b + k],
      [x - a, y, z + b - k],
    ];
  };
  const round = Math.min(h * 0.26, r * 0.49);
  const a = y - h * 0.5,
    b = y + h * 0.5;
  const rings =
    round > 0.002
      ? [row(a, round), row(a + round, 0), row(b - round, 0), row(b, round)]
      : [row(a, 0), row(b, 0)];
  for (let j = 0; j < rings.length - 1; j++) {
    const lo = rings[j],
      hi = rings[j + 1],
      factor = rings.length === 2 ? 1 : j === 0 ? 0.5 : j === 1 ? 1 : 1.37;
    for (let i = 0; i < 8; i++) {
      const k = (i + 1) % 8;
      const c = scale(color, factor * [1, 0.8, 0.68, 0.71, 0.84, 0.91, 1.084, 1.17][i]);
      g.quad(lo[i], lo[k], hi[k], hi[i], c, kind);
    }
  }
  for (const side of [0, 1]) {
    const p = rings[side * (rings.length - 1)],
      c = scale(color, side ? 1.28 : 0.48);
    g.quad(p[0], p[1], p[4], p[5], c, kind);
    g.quad(p[1], p[2], p[3], p[4], c, kind);
    g.quad(p[5], p[6], p[7], p[0], c, kind);
  }
}

export function turn(
  g: Geometry,
  lo: number,
  hi: number,
  foot: number,
  top: number,
  color: P,
  kind: number,
  n: number,
) {
  const at = (i: number, y: number, r: number): P => [
    Math.sin((tau * i) / n) * r,
    y,
    Math.cos((tau * i) / n) * r,
  ];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * tau) / n;
    const light =
      0.78 + 0.27 * Math.cos(a + 0.66) + 0.24 * Math.pow(Math.max(0, Math.cos(a + 0.71)), 14);
    g.quad(
      at(i, lo, foot),
      at(i + 1, lo, foot),
      at(i + 1, hi, top),
      at(i, hi, top),
      scale(color, light * (top < foot ? 1.09 : 0.94)),
      kind,
      i / n,
      (i + 1) / n,
    );
  }
}

// Closed bezels face both sides of the street. The v coordinate on the
// enamel is vertical, and identical from either direction.
export function bezel(g: Geometry, y: number, z: number, r: number, d: number, n: number) {
  const at = (a: number, k: number, h: number): P => [
    Math.sin(a) * k * r,
    y + Math.cos(a) * k * r,
    z + h * d,
  ];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const glow =
      0.77 + 0.23 * Math.cos(a + 0.4) + 0.34 * Math.pow(Math.max(0, Math.cos(2 * a + 1.1)), 4);
    const strip = (ra: number, rb: number, da: number, db: number, col: P) =>
      g.quad(
        at(a, ra, da),
        at(b, ra, da),
        at(b, rb, db),
        at(a, rb, db),
        scale(col, glow),
        metal,
        i / n,
        (i + 1) / n,
      );
    strip(1, 1, -0.88, 0.88, iron);
    for (const s of [-1, 1]) {
      strip(1, 0.948, s * 0.88, s * 1.19, brass);
      strip(0.948, 0.837, s * 1.19, s * 1.19, iron);
      strip(0.837, 0.782, s * 1.19, s * 1.38, brass);
      strip(0.782, 0.756, s * 1.38, s * 1.13, scale(brass, 0.68));
      const corner = (angle: number) => {
        const p = at(angle, 0.756, s * 1.13);
        return [...p, 1, 1, 1, 0.5 + 0.5 * Math.sin(angle) * s, 0.5 + 0.5 * Math.cos(angle), dial];
      };
      g.vertices(corner(a), corner(b), [0, y, z + s * d * 1.13, 1, 1, 1, 0.5, 0.5, dial]);
    }
  }
}
