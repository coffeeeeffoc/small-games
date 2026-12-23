import { type Geometry, type Lens, type P, type Walker } from './street.ts';
import { walkingSurface } from './furniture.ts';
import { height } from './trail.mjs';
const coats: P[] = [
  [0.26, 0.204, 0.154],
  [0.093, 0.122, 0.182],
  [0.363, 0.287, 0.227],
  [0.277, 0.098, 0.104],
  [0.111, 0.162, 0.156],
  [0.145, 0.142, 0.153],
];
export const bags: P[] = [
  [0.91, 0.218, 0.095],
  [0.12, 0.78, 0.78],
  [1, 0.73, 0.13],
  [0.72, 0.39, 0.78],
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
  return legPose(hip, z, y, lift);
}
function legPose(hip: number, z: number, y: number, lift: number) {
  const height = hip - y;
  const distance = Math.hypot(height, z);
  const bend = Math.sqrt(Math.max(0, 0.452 ** 2 - distance * distance * 0.25)) / distance;
  return { z, y, kneeZ: z * 0.5 + height * bend, kneeY: y + 0.5 * height + z * bend, lift };
}
// The portrait and nape share one closed surface. Separate overlapping hair
// and face meshes would put fragments of a second face on the temples.
const portraitX = [180, 416, 650, 886, 1120, 1355];
const headAngles = [
  0,
  0.16,
  0.38,
  0.71,
  1.07,
  Math.PI / 2,
  2.09,
  2.62,
  Math.PI,
  3.66,
  4.19,
  (3 * Math.PI) / 2,
  tau - 1.07,
  tau - 0.71,
  tau - 0.38,
  tau - 0.16,
].map((t) => [Math.sin(t), Math.cos(t)]);
// Crown height, radius, centre forward, depth, texture height, nose profile.
const profile = [
  [0.601, 0.03, 0.07, 0.031, 1, 0],
  [0.614, 0.052, 0.098, 0.058, 0.95, 0],
  [0.634, 0.071, 0.087, 0.075, 0.83, 0.004],
  [0.668, 0.079, 0.071, 0.088, 0.691, 0.003],
  [0.682, 0.083, 0.068, 0.091, 0.65, 0.021],
  [0.712, 0.084, 0.061, 0.098, 0.51, 0.008],
  [0.743, 0.086, 0.058, 0.104, 0.39, 0.004],
  [0.772, 0.088, 0.054, 0.105, 0.278, 0],
  [0.807, 0.071, 0.046, 0.087, 0.153, 0],
  [0.823, 0.047, 0.043, 0.053, 0.074, 0],
  [0.834, 0.001, 0.044, 0.001, 0.047, 0],
];
function portrait(
  g: Geometry,
  point: (x: number, y: number, z: number) => P,
  hip: number,
  lean: number,
  outfit: number,
  ghost = false,
) {
  const wide = outfit % 2 ? 1.005 : 1.01;
  const centre = portraitX[outfit];
  const start = [13, 18, 14, 24, 12, 26][outfit],
    end = [76, 82, 76, 87, 74, 87][outfit];
  const rearTop = [514, 526, 518, 531, 517, 532][outfit];
  const frontUV = (v: number) => start + (end - start) * v;
  const napeUV = (v: number) => rearTop + 52 * v;
  const mul = ghost ? 1.44 : 1;
  const rings = profile.map(([height, radius, z, depth, frac, nose]) =>
    headAngles.map(([u, v], j) => {
      const outer = height < 0.682 ? Math.max(0, 0.682 - height) : 0;
      const hair = outfit === 1 || outfit === 3;
      const rear = Math.max(0, -v);
      const side = Math.abs(u);
      const y = height + outer * rear * 0.51;
      const k =
        mul * (0.707 + 0.24 * Math.max(0, v) + (0.226 * (height - 0.584)) / 0.25 + 0.073 * u);
      const width = wide * radius * (hair ? 1 + 0.151 * side : 1);
      const p = point(
        lean + u * width,
        hip + y,
        z + v * depth + (j === 0 ? nose : 0) - rear * outer * (hair ? 1.5 : 0.45),
      );
      const uvRadius = Math.min(1, radius / 0.078);
      const fx =
        (outfit === 1 || outfit === 3 ? 24 : 21.5) * uvRadius * Math.sign(u) * Math.pow(side, 0.88);
      const fp = [(centre + fx) / 1536, frontUV(frac) / 1024];
      const bp = [(centre - fx * 0.944) / 1536, napeUV(frac) / 1024];
      return { p, k, fp, bp };
    }),
  );
  for (let j = 0; j < headAngles.length; j++) {
    const n = (j + 1) % headAngles.length;
    const back = headAngles[j][1] + headAngles[n][1] < 0;
    const add = (vert: (typeof rings)[number][number]) => {
      const { p, k } = vert,
        uv = back ? vert.bp : vert.fp;
      g.values.push(
        p[0],
        p[1] + g.offset,
        p[2],
        k * (ghost ? 0.62 : 1),
        k * (ghost ? 0.93 : 0.966),
        k,
        uv[0],
        uv[1],
        1,
      );
    };
    for (let i = 1; i < rings.length; i++) {
      const r = rings[i - 1],
        s = rings[i];
      add(r[j]);
      add(r[n]);
      add(s[n]);
      add(r[j]);
      add(s[n]);
      add(s[j]);
    }
  }
}

export function pedestrians(g: Geometry, camera: Lens, walkers: Walker[], span: number[]) {
  const cos = Math.cos(camera.yaw),
    sin = Math.sin(camera.yaw);
  const c = Math.cos(camera.pitch),
    s = Math.sin(camera.pitch);

  for (const actor of walkers) {
    const i = actor.id,
      size = (i % 2 === 0 ? 0.99 : 0.93) + 0.027 * Math.sin(i * 23.1);
    const pos = { x: actor.x, z: actor.z, dx: Math.cos(actor.yaw), dz: Math.sin(actor.yaw) };
    const floor = height(pos);
    // Cull the whole body only when its enclosing sphere misses a side of
    // the current frustum. Stride and placement never depend on visibility.
    const dx = pos.x - camera.x,
      dz = pos.z - camera.z,
      dy = 0.88 - 1.68 + floor - height(camera);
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
    if (dist < 0.36) continue;
    g.offset = floor;
    const lod = dist > 18 ? 2 : 1;
    const outfit = actor.coat ?? i % coats.length;
    const coat: P = coats[outfit];
    const length = 1.34 + 0.08 * Math.cos(i * 3.4);
    const phase = (actor.metres / (size * length) + i * 0.235 + 1) % 1;
    const hip = 0.922 - 0.022 * Math.cos(phase * tau * 2 - 0.54);
    const lean = 0.025 * Math.sin(phase * tau);
    const point = (x: number, y: number, z: number): P => [
      pos.x + size * (pos.dz * x + pos.dx * z),
      size * y,
      pos.z + size * (pos.dz * z - pos.dx * x),
    ];
    function band(color: P, ...nodes: Node[]) {
      let previous: Node | undefined;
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

            // Cylindrical front/back UVs follow the skinned rings. The pose
            // of each foot, arm and head stays independent of the clothing.
            const back = color === hair || circle[j][1] + circle[n][1] < 0;
            const head = color === skin && y > 1.42;
            const shirt = color === coat;
            const leg = color === pants;
            const arm = shirt && Math.abs(x) > 0.128;
            if (previous && (shirt || head || leg || color === hair)) {
              const center = portraitX[outfit],
                c0 = back ? -1 : 1;
              const px = (idx: number) => {
                const f = circle[idx][0] * c0;
                const wide = outfit === 1 || outfit === 3 || outfit === 5 ? 0.91 : 1;
                if (head || color === hair) return center + f * (y > hip + 0.76 ? 16 : 21);
                if (leg) return center + Math.sign(x) * c0 * 25 + f * 15;
                if (arm)
                  return (
                    center +
                    Math.sign(x) * c0 * ((previous?.[1] ?? y) > hip + 0.43 ? 40 : 54) * wide +
                    f * 5.2
                  );
                return center + f * (y > hip + 0.565 ? 22 : y > hip + 0.5 ? 36 : 42) * wide;
              };
              const py = (v: number) => {
                if (head || color === hair) {
                  const hairline = [14, 18, 14, 24, 12, 26][outfit];
                  if (color === hair && v < hip + 0.71 && outfit % 2 === 1)
                    return 536 + Math.min(119, (hip + 0.79 - v) * 251);
                  return (
                    (back ? 505 : 0) + hairline + Math.min(75, Math.max(7, (hip + 0.806 - v) * 277))
                  );
                }
                if (leg) return (back ? 751 : 244) + (hip - v) * 245;
                return (back ? 743 : 233) + (hip - v) * (back ? 223 : 236);
              };
              const lit = actor.ghost ? 1.56 : (0.83 + 0.12 * Math.cos(i * 58)) * (0.79 + 0.21 * k);
              const hue = actor.ghost ? [0.62, 0.93, 1] : [1, 0.97, 1.03];
              g.quad(
                last[j],
                last[n],
                next[n],
                next[j],
                [lit * hue[0], lit * hue[1], lit * hue[2]],
                1,
                px(j) / 1536,
                px(n) / 1536,
                py(previous[1]) / 1024,
                py(y) / 1024,
              );
            } else {
              g.quad(
                last[j],
                last[n],
                next[n],
                next[j],
                [color[0] * k, color[1] * k, color[2] * (k + 0.1)],
                6,
              );
            }
          }
        previous = [x, y, z, rx, rz];
        last = next;
      }
    }
    const ground = walkingSurface(pos);
    if (ground === floor) g.disc(pos.x, 0.091, pos.z, 0.59, 0.89, [0.018, 0.018, 0.027], 4);
    // Below roughly 16 pixels tall on a phone, keep the same moving
    // skeleton and UVs. Omit the shoes, fingers and secondary cloth rings.
    // All distances keep their characters, including across the water.
    if (dist > 58 * camera.zoom && actor.coat === undefined) {
      for (const k of [-1, 1]) {
        const foot = stride(phase + (k < 0 ? 0.5 : 0), length, hip);
        band(
          pants,
          [k * 0.096, hip, 0, 0.103, 0.118],
          [k * 0.096, foot.kneeY, foot.kneeZ, 0.087, 0.08],
          [k * 0.094, 0.034 + foot.y * 0.35, foot.z, 0.073, 0.101],
        );
      }
      band(
        coat,
        [0, hip - 0.06, -0.006, 0.24, 0.213],
        [lean, hip + 0.478, 0.029, 0.262, 0.166],
        [lean, hip + 0.59, 0.04, 0.112, 0.103],
      );
      band(skin, [lean, hip + 0.548, 0.068, 0.105, 0.136], [lean, hip + 0.792, 0.076, 0.117, 0.13]);
      band(hair, [lean, hip + 0.723, 0.029, 0.124, 0.122], [lean, hip + 0.83, 0.041, 0.07, 0.074]);
      continue;
    }
    for (const side of [-1, 1]) {
      let foot = actor.idle
        ? { z: 0.02, y: 0.09, kneeY: 0.51, kneeZ: 0.045, lift: 0 }
        : stride(phase + (side < 0 ? 0.5 : 0), length, hip);
      const x = 0.096 * side;
      const [fx, , fz] = point(x, 0, foot.z + 0.054);
      const contact = walkingSurface({ x: fx, z: fz }) - floor;
      if (Math.abs(contact) > 0.001 && Math.abs(contact) < 0.5) {
        foot = legPose(hip, foot.z, foot.y + contact / size, foot.lift);
      }
      if (ground !== floor) g.disc(fx, contact + 0.009, fz, 0.13, 0.14, [0.018, 0.018, 0.027], 4);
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
      const swing = actor.idle ? 0 : -side * Math.cos((phase - 0.067) * tau);
      const elbow = 0.122 * swing,
        hand = 0.236 * swing + 0.076,
        ax = side * 0.213 + lean;
      band(
        coat,
        [ax * 0.77, hip + 0.52, 0.031, 0.052, 0.074],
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
    const hem = outfit === 2 ? -0.113 : -0.035;
    band(
      coat,
      [0, hip + hem, -0.03, 0.217, 0.186],
      [0, hip + 0.131, 0, 0.164, 0.128],
      [lean, hip + 0.463, 0.026, 0.213, 0.131],
      [lean, hip + 0.552, 0.034, 0.174, 0.103],
      [lean, hip + 0.594, 0.043, 0.086, 0.079],
    );
    if (dist < 11 * camera.zoom) {
      // Neck and collar sit below the jaw. Long hair only uses the rear
      // texture, so the silhouette is continuous even when a person turns.
      const neckColor: P = [0.51, 0.329, 0.227];
      band(
        neckColor,
        [lean, hip + 0.52, 0.039, 0.068, 0.059],
        [lean, hip + 0.555, 0.042, 0.056, 0.055],
        [lean, hip + 0.674, 0.063, 0.055, 0.065],
      );
      portrait(g, point, hip, lean, outfit, actor.ghost);
      if (outfit === 1 || outfit === 3 || outfit === 5) {
        const pony = outfit === 5,
          w = pony ? 0.042 : outfit === 3 ? 0.092 : 0.099;
        const drop = outfit === 1 ? 0.34 : pony ? 0.394 : 0.566;
        band(
          hair,
          [lean, hip + 0.725, -0.026, w * 0.71, 0.041],
          [lean, hip + 0.625, -0.038, w, 0.054],
          [lean, hip + drop, -0.074, w * 0.92, 0.046],
          [lean, hip + drop - 0.026, -0.079, w * 0.44, 0.024],
        );
      }
    } else {
      const neck = hip + 0.574;
      band(
        skin,
        [lean, neck, 0.04, 0.057, 0.06],
        [lean, neck + 0.035, 0.083, 0.074, 0.088],
        [lean, neck + 0.143, 0.088, 0.102, 0.111],
        [lean, neck + 0.218, 0.08, 0.085, 0.076],
      );
      band(
        hair,
        [lean, neck + 0.084, 0.019, 0.084, 0.059],
        [lean, neck + 0.168, 0.032, 0.112, 0.117],
        [lean, neck + 0.231, 0.05, 0.096, 0.103],
        [lean, neck + 0.255, 0.065, 0.017, 0.024],
      );
      if (outfit === 1 || outfit === 3 || outfit === 5)
        band(
          hair,
          [lean, neck + 0.153, -0.048, 0.086, 0.092],
          [lean, neck - 0.013, -0.053, 0.108, 0.071],
          [lean, neck - 0.103, -0.041, 0.086, 0.052],
        );
    }
    if (!actor.passing && (actor.bag !== undefined || i % 4 === 3)) {
      band(
        shoe,
        [-0.14, hip + 0.541, -0.096, 0.034, 0.083],
        [-0.182, hip + 0.25, -0.133, 0.079, 0.1],
      );
      band(
        actor.bag !== undefined ? bags[actor.bag] : [0.207, 0.119, 0.056],
        [0, hip + 0.068, -0.163, 0.164, 0.12],
        [0, hip + 0.413, -0.165, 0.17, 0.14],
        [0, hip + 0.497, -0.122, 0.103, 0.057],
      );
    }

    if (!actor.passing && actor.bag !== undefined) {
      g.beam(
        point(-0.129, hip + 0.22, -0.278),
        point(0.129, hip + 0.22, -0.278),
        0.021,
        [0.97, 0.9, 0.66],
      );
      g.beam(
        point(0.14, hip + 0.523, -0.13),
        point(0.17, hip + 0.21, -0.18),
        0.049,
        bags[actor.bag],
      );
    }
  }
  g.offset = 0;
}
