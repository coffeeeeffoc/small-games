import type { Geometry, Lens, P } from './street.ts';

// Sidewalk on the street side of the railing. The ends of the walking circuit
// are semicircles, keeping both the speed and the heading continuous.
const radius = 1.43,
  length = 314,
  half = length + Math.PI * radius;
export function sidewalk(distance: number) {
  const d = distance % (2 * half);
  const sign = d >= half ? -1 : 1;
  const p = d % half;
  const angle = Math.max(0, p - length) / radius;
  return {
    x: -59.4 + sign * radius * Math.cos(angle),
    z:
      -192 +
      (sign > 0 ? Math.min(length, p) : Math.max(0, length - p)) +
      sign * radius * Math.sin(angle),
    dx: -sign * Math.sin(angle),
    dz: sign * Math.cos(angle),
  };
}
const coats: P[] = [
  [0.26, 0.204, 0.154],
  [0.093, 0.122, 0.182],
  [0.363, 0.287, 0.227],
  [0.277, 0.098, 0.104],
  [0.111, 0.162, 0.156],
  [0.145, 0.142, 0.153],
];
const pants: P = [0.08, 0.081, 0.103],
  shoe: P = [0.049, 0.04, 0.044],
  skin: P = [0.38, 0.254, 0.205],
  hair: P = [0.054, 0.043, 0.044];
const tau = Math.PI * 2;
const circle = Array.from({ length: 8 }, (_, i) => [
  Math.sin((tau * i) / 8),
  Math.cos((tau * i) / 8),
]);
type Node = [number, number, number, number, number];
// Scaled stance time and stride length give planted feet zero ground velocity.
// Bend the knees towards the direction of travel using a two-link leg.
export function stride(phase: number, length: number, hip: number) {
  const f = phase % 1,
    lift = Math.max(0, (f - 0.6) / 0.4);
  const z =
    f < 0.6 ? length * (0.3 - f) : length * 0.3 * (6 * lift * lift - 4 * lift * lift * lift - 1);
  const y = 0.086 + Math.sin(lift * Math.PI) ** 2 * (0.151 - 0.07 * lift);
  const height = hip - y;
  const distance = Math.hypot(height, z);
  const bend = Math.sqrt(Math.max(0, 0.452 ** 2 - distance * distance * 0.25)) / distance;
  return { z, y, kneeZ: z * 0.5 + height * bend, kneeY: y + 0.5 * height + z * bend, lift };
}
export function pedestrians(g: Geometry, camera: Lens, t: number, span: number[]) {
  const cos = Math.cos(camera.yaw),
    sin = Math.sin(camera.yaw);
  const c = Math.cos(camera.pitch),
    s = Math.sin(camera.pitch);
  for (let i = 0; i < 24; i++) {
    const size = 0.923 + 0.067 * Math.sin(i * 23.1);
    const speed = 1.26,
      group = i - Math.floor((i + 1) / 4);
    const pos = sidewalk(((group + 0.22 * Math.sin(group * 9.3)) * half) / 9 + speed * t + 11);
    if (i % 4 === 3) {
      pos.x -= pos.dz * 0.84;
      pos.z += pos.dx * 0.84;
    }
    // Cull the whole body only when its enclosing sphere misses a side of
    // the current frustum. Stride and placement never depend on visibility.
    const dx = pos.x - camera.x,
      dz = pos.z - camera.z,
      dy = 0.88 - 1.68;
    const forward = dx * cos + dz * sin,
      depth = c * forward + dy * s;
    const outside = (offset: number, slope: number) =>
      Math.abs(offset) > depth * slope + 1.42 * Math.hypot(1, slope);
    if (
      depth < -1.42 ||
      outside(-dx * sin + dz * cos, span[0]) ||
      outside(dy * c - forward * s, span[1])
    )
      continue;
    const dist = Math.hypot(pos.x - camera.x, pos.z - camera.z);
    const lod = dist > 88 ? 2 : 1;
    const coat = coats[i % coats.length];
    const length = 1.34 + 0.08 * Math.cos(i * 3.4);
    const phase = ((t * speed) / (size * length) + i * 0.235) % 1;
    const hip = 0.922 - 0.022 * Math.cos(phase * tau * 2 - 0.54);
    const lean = 0.025 * Math.sin(phase * tau);
    const point = (x: number, y: number, z: number): P => [
      pos.x + size * (pos.dz * x + pos.dx * z),
      size * y,
      pos.z + size * (pos.dz * z - pos.dx * x),
    ];
    function band(color: P, ...nodes: Node[]) {
      let last: P[] = [];
      for (const [x, y, z, rx, rz] of nodes) {
        const next: P[] = [];
        for (let j = 0; j < 8; j += lod)
          next[j] = point(x + circle[j][0] * rx, y, z + circle[j][1] * rz);
        if (last.length)
          for (let j = 0; j < 8; j += lod) {
            const n = (j + lod) % 8;
            const k =
              0.63 +
              0.39 * Math.abs(circle[j][0]) +
              0.38 * Math.max(0, circle[j][1] * pos.dz) +
              0.23 * y;
            g.quad(
              last[j],
              last[n],
              next[n],
              next[j],
              [color[0] * k, color[1] * k, color[2] * (k + 0.1)],
              6,
            );
          }
        last = next;
      }
    }
    g.shade(pos.x, pos.z, 0.56, 0.65);
    for (const side of [-1, 1]) {
      const foot = stride(phase + (side < 0 ? 0.5 : 0), length, hip);
      const x = 0.096 * side;
      band(
        pants,
        [x, hip, 0, 0.102, 0.113],
        [x, foot.kneeY, foot.kneeZ, 0.081, 0.079],
        [x, foot.y, foot.z, 0.061, 0.067],
      );
      band(
        shoe,
        [x, foot.y + 0.026, foot.z + 0.024, 0.062, 0.105],
        [x, foot.y - 0.028, foot.z + 0.054, 0.069, 0.138],
        [x, foot.y - 0.078, foot.z + 0.054, 0.07, 0.143],
      );
      const swing = -side * Math.cos((phase - 0.067) * tau);
      const elbow = 0.122 * swing,
        hand = 0.236 * swing + 0.076,
        ax = side * 0.213 + lean;
      band(
        coat,
        [ax * 0.85, hip + 0.531, 0.049, 0.069, 0.092],
        [ax, hip + 0.213, elbow, 0.061, 0.074],
        [ax, hip - 0.045, hand, 0.046, 0.058],
      );
      band(
        skin,
        [ax, hip - 0.039, hand, 0.044, 0.048],
        [ax, hip - 0.135, hand + 0.013, 0.036, 0.041],
        [ax, hip - 0.155, hand + 0.015, 0, 0],
      );
    }
    const hem = i % 3 === 0 ? -0.235 : -0.086;
    band(
      coat,
      [0, hip + hem, -0.03, 0.217, 0.186],
      [0, hip + 0.131, 0, 0.164, 0.128],
      [lean, hip + 0.463, 0.026, 0.213, 0.131],
      [lean, hip + 0.552, 0.034, 0.198, 0.089],
      [lean, hip + 0.594, 0.043, 0.086, 0.079],
    );
    const neck = hip + 0.574;
    band(
      skin,
      [lean, neck, 0.04, 0.057, 0.06],
      [lean, neck + 0.052, 0.092, 0.068, 0.082],
      [lean, neck + 0.16, 0.097, 0.095, 0.113],
      [lean, neck + 0.21, 0.08, 0.085, 0.082],
    );
    band(
      hair,
      [lean, neck + 0.084, 0.019, 0.084, 0.059],
      [lean, neck + 0.168, 0.048, 0.111, 0.135],
      [lean, neck + 0.231, 0.05, 0.096, 0.103],
      [lean, neck + 0.255, 0.065, 0.017, 0.024],
    );
    if (i % 3 === 0)
      band(
        hair,
        [lean, neck + 0.153, -0.048, 0.086, 0.092],
        [lean, neck - 0.013, -0.053, 0.108, 0.071],
        [lean, neck - 0.103, -0.041, 0.086, 0.052],
      );
    if (i % 4 === 3) {
      band(
        shoe,
        [-0.14, hip + 0.541, -0.096, 0.034, 0.083],
        [-0.182, hip + 0.25, -0.133, 0.079, 0.1],
      );
      band(
        [0.207, 0.119, 0.056],
        [0, hip + 0.068, -0.163, 0.134, 0.093],
        [0, hip + 0.413, -0.165, 0.136, 0.097],
        [0, hip + 0.497, -0.122, 0.103, 0.057],
      );
    }
  }
}
