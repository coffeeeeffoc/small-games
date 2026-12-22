import { Geometry, type P } from './street';

// All shells launch over the river. Age comes from the freely pausable walk
// clock so a shutter readback can reproduce exactly the same sparks.
const gold: P = [1, 0.56, 0.17],
  pink: P = [1, 0.19, 0.41],
  teal: P = [0.25, 1, 0.85],
  ice: P = [0.55, 0.72, 1];
const schedule: [number, number, number, number, P][] = [
  [1.4, 266, 125, -124, gold],
  [2.55, 240, 100, 72, pink],
  [3.74, 312, 179, -24, teal],
  [5.4, 287, 132, -156, ice],
  [5.54, 249, 92, 116, gold],
  [6.72, 264, 144, 7, pink],
  [7.84, 264, 121, 44, teal],
  [8.17, 300, 115, -99, gold],
  [9.8, 270, 154, -161, pink],
  [10.1, 251, 127, 97, ice],
  [10.82, 277, 142, -37, gold],
  [11.3, 257, 90, 3, teal],
];
export function reportAt(t: number) {
  return schedule.filter(([delay]) => t >= delay + 0.41).length;
}
const scale = (color: P, k: number): P => [color[0] * k, color[1] * k, color[2] * k];

function spark(g: Geometry, x: number, y: number, z: number, size: number, color: P) {
  g.quad(
    [x, y - size, z - size],
    [x, y + size, z - size],
    [x, y + size, z + size],
    [x, y - size, z + size],
    color,
    7,
  );
}
const particles = Array.from({ length: 108 }, (_, i) => {
  const v = 1 - (i + 0.5) / 54;
  const radius = Math.sqrt(1 - v * v);
  const speed = 39 + 6 * Math.cos(i * 96) + 4 * Math.sin(i * 17);
  return {
    vx: speed * radius * Math.cos(i * 2.4),
    vy: speed * v,
    vz: speed * radius * Math.sin(i * 2.4),
    life: 2.33 + 0.39 * Math.cos(i * 7.41),
  };
});
export function fireworks(g: Geometry, t: number, steady: boolean): [P, P] {
  g.values.length = 0;
  let glow: P = [0, 0, 0],
    location: P = [1, 0, 0],
    bright = 0;
  for (const [delay, x, y, z, color] of schedule) {
    const age = t - delay;
    if (age < -1.28 || age > 2.82) continue;
    if (age < 0) {
      if (steady) continue;
      for (let j = 0; j < 14; j++) {
        const f = (age + 1.28 - j * 0.019) / 1.28;
        if (f < 0) break;
        spark(
          g,
          x,
          y * f * (1.39 - 0.39 * f),
          z + Math.sin(f * 5) * 0.9,
          1.91,
          scale(gold, 2 * (1 - j / 14)),
        );
      }
      continue;
    }
    const strength = steady
      ? 0.36 * Math.sin(Math.PI * Math.min(1, age / 2.5))
      : Math.exp(-2 * age);
    if (strength > bright) {
      location = [x, y, z];
      glow = scale(color, strength);
      bright = strength;
    }
    if (!steady) {
      spark(g, x, y, z, 86, scale(color, strength * 0.66));
      spark(g, x, y, z, 12, scale([1, 0.9, 0.55], Math.exp(-12 * age) * 1.6));
    }
    for (const [i, { vx, vy, vz, life }] of particles.entries()) {
      if (age > life) continue;
      const fade =
        (1 - age / life) * (steady ? Math.min(age * 2, 1) : 0.91 + 0.19 * Math.sin(28 * age + i));
      const c = scale(color, fade);
      for (let j = 0; j < (steady ? 1 : 5); j++) {
        const a = steady ? 1.08 : age - j * 0.026;
        if (a < 0) break;
        const dist = (1 - Math.exp(-0.66 * a)) / 0.66;
        const X = x + vx * dist,
          Y = y + vy * dist - 4.86 * a * a,
          Z = z + vz * dist + 1.44 * a * a;
        spark(
          g,
          X,
          Y,
          Z,
          (j === 0 ? 2.15 : 1.27) * (1.1 - 0.19 * a),
          scale(c, j === 0 ? 3.8 : 1.73 - 0.33 * j),
        );
        if (j === 0 && i % 3 === 0) spark(g, X, Y, Z, 6.2, scale(c, 0.51));
      }
    }
  }
  return [location, glow];
}
