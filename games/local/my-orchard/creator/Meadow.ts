import { ways } from './Walkways';
import type { Piece } from './Joinery';
import { paddock, bankRadius, gateZ, gateHalf, gateX, pond, hut } from './Paths';
import { district } from './District';
import { windbreak } from './Windbreak';
import { byId } from './Collection';
import { Plantings } from './Plantings';
import { columns, origin, position, spacing } from './Crops';
import {
  Geometry,
  Shape,
  Surface,
  V,
  View,
  add,
  along,
  clamp,
  far,
  frustum,
  gray,
  instance,
  lifeUV,
  mul,
  unit,
  pi,
  rad,
  random,
  rgb,
  tiles,
  turn,
  up,
  white,
  woodUV,
} from './Geometry';

export const bowl: V = [1.04, 0, 4.05];
export const waterLevel = 0.08;
export function bounds(size: number) {
  const last = position(size - 1),
    start = position(0),
    margin = spacing * 0.73;
  return {
    left: start.x - margin,
    right: last.x + margin,
    front: last.z + margin,
    back: start.z - margin,
  };
}
export function inside(p: V, size: number, pad = 0.52): V {
  const b = bounds(size);
  return [clamp(p[0], b.left + pad, b.right - pad), p[1], clamp(p[2], b.back + pad, b.front - pad)];
}
function sky() {
  const g = new Shape('horizonA'),
    radius = far - 2,
    segments = 128;
  // A mirrored cylinder at the horizon, fading to a single colour overhead.
  for (let j = 0; j <= 32; j++) {
    const angle = (j / 32 - 0.5) * pi,
      y = Math.sin(angle),
      r = radius * Math.cos(angle);
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * turn;
      const u = 0.25 + a / pi;
      const p: V = [r * Math.sin(a), y * radius, -r * Math.cos(a)];
      const k = g.vertex(p, up, white, Surface.Sky, u, clamp(0.761 - angle * 0.96, 0.001, 0.999));
      if (i && j) g.panel(k - segments - 2, k - segments - 1, k - 1, k);
    }
  }
  return g.finish();
}
function starField() {
  const mesh = new Shape('solid'),
    rng = random(17943);
  // Unit directions on a hemisphere, scaled so they stay inside the far plane.
  for (let j = 0; j < 1170; j++) {
    const azimuth = rng() * turn,
      alt = 0.133 + 0.865 * rng();
    const d = rad(azimuth, Math.sqrt(1 - alt * alt), alt);
    const center = d.map((x) => x * 86) as V;
    const r = 0.066 + 0.182 * rng() ** 6;
    const w = rad(azimuth + pi / 2, r),
      h = rad(azimuth, -alt * r, Math.sqrt(1 - alt * alt) * r);
    const tint = rgb(rng() < 0.25 ? 0xffdfab : 0xd0e3ff, 0.34 + 1.32 * rng());
    mesh.quad(
      along(along(center, w, -1), h, -1),
      w.map((x) => x * 2) as V,
      h.map((x) => x * 2) as V,
      [0, 0, 1, 1],
      tint,
      Surface.Star,
      d,
    );
  }
  return mesh.finish();
}
const tileMeters = 2.1;
// Roll the land up behind the rails and down again towards the skyline.
// Leave a full tile of level ground for footsteps, the shelter and shadows.
function ridge(x: number, z: number) {
  const d = Math.max(
    paddock.left - x,
    Math.min(gateX - x, Math.max(paddock.back - z, z - paddock.front)),
  );
  const f = clamp((d - tileMeters) / 9);
  return (
    f *
    f *
    (3 - 2 * f) *
    clamp((32 - d) / 12) *
    (1.72 +
      0.58 * Math.sin(x * 0.28 + z * 0.14) +
      0.43 * Math.cos(z * 0.61 - x * 0.12) +
      0.62 * Math.sin(0.17 * z - 0.11 * x))
  );
}
// Match both triangles of each terrain cell. A horizontal tree-shadow
// disk on a slope would protrude into the sky above the far bank.
function hillShadow(g: Shape, x: number, z: number, r: number) {
  const w = r * 1.68,
    h = r * 1.48;
  const gridX = (p: number) => Math.floor(p / tileMeters + 0.43);
  const gridZ = (p: number) => Math.floor(p / tileMeters - 0.17);
  for (let j = gridZ(z - h); j <= gridZ(z + h); j++) {
    for (let i = gridX(x - w); i <= gridX(x + w); i++) {
      for (let k = 0; k < 4; k++) {
        const px = (i + (k % 2) - 0.43) * tileMeters,
          pz = (j + (k >> 1) + 0.17) * tileMeters;
        g.vertex(
          [px, ridge(px, pz) + 0.006, pz],
          up,
          [0.26, 0, 0],
          Surface.Shadow,
          0.5 + (0.5 * (px - x)) / w,
          0.5 + (0.5 * (pz - z)) / h,
        );
      }
      g.panel(g.size - 4);
    }
  }
}
function earth() {
  const g = new Shape('terrain');
  const color = (x: number, z: number) => {
    const v =
      1 +
      0.08 * Math.cos(0.47 * x - 0.12 * z) +
      0.04 * Math.cos(1.5 * z + 0.7 * x) +
      0.035 * Math.sin(0.89 * x - z);
    return [v, v, v * 0.99] as V;
  };
  for (let j = -28; j <= 29; j++) {
    for (let i = -49; i <= 28; i++) {
      const uv = tiles(0, 4, 2, 0.006);
      for (let p = 0; p < 4; p++) {
        const u = p % 2,
          v = p >> 1,
          x = i + u,
          z = j + v,
          px = (x - 0.43) * tileMeters,
          pz = (z + 0.17) * tileMeters,
          y = ridge(px, pz);
        const normal = y
          ? unit([ridge(px - 1, pz) - ridge(px + 1, pz), 2, ridge(px, pz - 1) - ridge(px, pz + 1)])
          : up;
        g.vertex(
          [px, y - 0.002, pz],
          normal,
          mul(color(x, z), 1 - clamp(y * 0.154, 0, 0.42)),
          Surface.Ground,
          uv[0] + (i & 1 ? 1 - u : u) * uv[2],
          uv[1] + (j & 1 ? 1 - v : v) * uv[3],
        );
      }
      g.panel(g.size - 4);
    }
  }
  return g.finish();
}
function cottage(size: number, house: number, fence: number, land: number, indoors: boolean) {
  const wall = house ? rgb(byId(house).color, 1.25) : white;
  const tilesTint = house ? rgb([0xacd4ff, 0xfa9169, 0x889fdb, 0xb4ce9b][house % 4]) : gray(0.89);
  const board = fence ? rgb(byId(fence).color, 1.14) : rgb(0xefd7b6);
  const masonry = fence >= 117 && fence <= 120,
    wire = fence > 120;
  const b = bounds(size),
    g = new Shape('terrain'),
    shade = new Shape('shadow'),
    plants = new Shape('plants');
  const stone = tiles(24, 8, 4),
    roof = tiles(25, 8, 4),
    door = tiles(26, 8, 4),
    stucco = tiles(27, 8, 4);
  const timber = rgb(0x977257),
    wood = rgb(0xe5c6ac),
    rng = random(744);
  // Split the fence into low uneven rails, with upright weathered timber stakes.
  const rail = (x: number, z: number, dx: number, dz: number) => {
    const pieces = Math.ceil(Math.hypot(dx, dz) / 2.8);
    for (let j = 0; j < pieces; j++) {
      const xx = x + (dx * j) / pieces,
        zz = z + (dz * j) / pieces;
      g.block(
        [xx, -0.01, zz],
        0.167,
        1.08 + rng() * 0.15,
        0.167,
        woodUV,
        fence ? board : wood,
        Surface.Bark,
      );
      shade.disk([xx, 0.003, zz], 0.32, 0.29, 0.6);
      if (masonry) {
        for (const h of [0, 0.42, 0.84])
          g.block(
            [xx + dx / (2 * pieces), h, zz + dz / (2 * pieces)],
            Math.abs(dx / pieces) || (h === 0.84 ? 0.28 : 0.22),
            h === 0.84 ? 0.14 : 0.416,
            Math.abs(dz / pieces) || (h === 0.84 ? 0.28 : 0.22),
            stone,
            board,
            Surface.Rock,
          );
      } else if (wire) {
        for (let i = 0; i < 10; i++) {
          const a: V = [xx + (i * dx) / (10 * pieces), 0.08, zz + (i * dz) / (10 * pieces)];
          g.rod(a, along(a, up, 1), 0.006, 0.006, board, 3);
        }
        for (let i = 0; i < 6; i++) {
          const a: V = [xx, 0.08 + i * 0.2, zz];
          g.rod(a, add(a, [dx / pieces, 0, dz / pieces]), 0.009, 0.009, board, 3);
        }
      } else
        for (const h of [0.32, 0.83]) {
          const width = Math.abs(dx / pieces),
            depth = Math.abs(dz / pieces);
          g.block(
            [xx + dx / (2 * pieces), h, zz + dz / (2 * pieces)],
            width || 0.095,
            0.127,
            depth || 0.095,
            woodUV,
            board,
            Surface.Bark,
          );
        }
      const p: V = [xx + 0.37, 0.004, zz - 0.18];
      shade.disk(p, 0.65, 0.115, 0.62, 2.04);
    }
  };
  rail(b.left, b.front, b.right - b.left, 0);
  rail(b.right, b.front, 0, b.back - b.front);
  rail(b.right, b.back, hut[0] + 1.5 - b.right, 0);
  rail(hut[0] - 1.5, b.back, b.left - hut[0] + 1.5, 0);
  rail(b.left, b.back, 0, gateZ - gateHalf - b.back);
  rail(b.left, gateZ + gateHalf, 0, Math.max(paddock.front, b.front) - gateZ - gateHalf);
  if (!indoors) {
    // The house sits outside the planted rows. It can be approached from the lane.
    const x = 7.45,
      z = b.back - 6.2;
    g.block(
      [x, 0, z],
      8.2,
      3.35,
      5.9,
      house ? stone : stucco,
      house ? wall : rgb(0xffe5b6),
      Surface.Rock,
    );
    g.block([x, 0, z + 2.97], 1.45, 2.34, 0.1, door, white, Surface.Bark);
    const windowAt = (cx: number, cy: number, cz: number, w = 1.27, h = 1.52) => {
      g.block([cx, cy, cz], w + 0.22, h + 0.2, 0.14, woodUV, timber, Surface.Bark);
      g.block([cx, cy + 0.12, cz + 0.077], w, h, 0.03, door, white, Surface.Lamp);
      for (const d of [-0.26, 0.26])
        g.block([cx + w * d, cy, cz + 0.1], 0.073, h + 0.2, 0.06, woodUV, timber, Surface.Bark);
      for (const d of [0.35, 0.72])
        g.block([cx, cy + h * d, cz + 0.1], w, 0.07, 0.06, woodUV, timber, Surface.Bark);
      for (const d of [-1, 1])
        g.block(
          [cx + (w / 2 + 0.37) * d, cy, cz],
          0.43,
          h + 0.2,
          0.1,
          woodUV,
          rgb(0x63785b),
          Surface.Bark,
        );
      g.block([cx, cy - 0.09, cz + 0.08], w + 0.42, 0.15, 0.38, woodUV, wood, Surface.Bark);
      for (let k = 0; k < 4; k++)
        plants.quad(
          [cx - w * 0.53 + k * 0.3, cy, cz + 0.2],
          [0.6, 0, 0],
          [0, 0.38, 0],
          lifeUV((k % 3) + 11),
          white,
          Surface.Grass,
          up,
        );
    };
    for (const d of [-1, 1]) {
      windowAt(x + d * 2.55, 0.94, z + 2.96);
      g.block([x + 4 * d, 0, z + 2.94], 0.26, 3.55, 0.22, woodUV, wood, Surface.Bark);
      const w: V = [0, 0, 7.14],
        h: V = [4.73 * d, -2.82, 0];
      if (house)
        g.quad([x, 5.88, z - 3.57], w, h, roof, tilesTint, Surface.Rock, [0.5 * d, 0.86, 0]);
      else {
        // Overlap reed courses from the eaves to the ridge, with a rough hem
        // and a bound crest. Local roof UVs orient the straw down the slope.
        const normal: V = [0.52 * d, 0.854, 0];
        for (let course = 0; course < 6; course++) {
          const f = course / 6,
            shade = 1.14 - 0.06 * course;
          for (let i = 0; i < 62; i++) {
            const base: V = [x + 4.73 * d * f, 6.19 - 2.98 * f, z - 3.68 + i * 0.118];
            const h: V = [d * (0.89 + rng() * 0.18), -0.56 - rng() * 0.13, 0];
            g.quad(
              base,
              [0, 0, 0.124],
              h,
              [rng(), 0, 0.071, 1],
              rgb(0xd7a55c, shade * (0.84 + 0.24 * rng())),
              Surface.Thatch,
              normal,
            );
            g.quad(
              add(base, h),
              [0, 0, 0.124],
              [0, -0.11 - 0.08 * rng(), 0],
              [0, 0, 0.06, 0.3],
              rgb(0x765432),
              Surface.Thatch,
              [d, 0, 0],
            );
          }
        }
        g.rod([x, 6.14, z - 3.7], [x, 6.14, z + 3.7], 0.21, 0.21, rgb(0xb87936), 10, woodUV);
        for (let i = 0; i < 10; i++)
          g.rod(
            [x, 6.34, z - 3.4 + i * 0.75],
            [x + 0.57 * d, 5.93, z - 3.4 + i * 0.75],
            0.042,
            0.04,
            timber,
            6,
          );
      }
      g.block([x + 4.61 * d, 2.98, z], 0.26, 0.18, 7.15, woodUV, timber, Surface.Bark);
      g.rod([x, 5.86, z + 3.56], [x + 4.78 * d, 3, z + 3.56], 0.145, 0.145, wood, 6, woodUV);
      g.rod(
        [x + 0.9 * d, 0, z + 3.45],
        [x + 0.9 * d, 2.57, z + 3.45],
        0.088,
        0.084,
        wood,
        6,
        woodUV,
      );
    }
    const n: V = [0, 0, 1];
    for (const [px, py, u, v] of [
      [-4.1, 3.3, 0, 1],
      [4.1, 3.3, 1, 1],
      [0, 5.85, 0.5, 0],
    ])
      g.vertex(
        [x + px, py, z + 2.95],
        n,
        wall,
        Surface.Bark,
        stucco[0] + u * stucco[2],
        stucco[1] + v * stucco[3],
      );
    g.tri(g.size - 3, g.size - 2, g.size - 1);
    if (house) windowAt(x, 3.63, z + 2.956, 0.78, 0.84);
    else {
      // A thick front skirt over the porch. Each bundle follows the ridge line
      // down to a staggered end, leaving weathered straw visible from the path.
      const normal: V = [0, 0.55, 0.835];
      for (let i = -36; i < 36; i++) {
        const dx = i * 0.127,
          top = 6.21 - Math.abs(dx + 0.0635) * 0.63;
        for (let j = 0; j < 3; j++) {
          const f = j / 3,
            drop = top - 2.93;
          const base: V = [x + dx, top - f * drop, z + 3.72 + f * 0.61];
          const slope: V = [0, -drop / 3 - 0.086 - rng() * 0.124, 0.26];
          const color = rgb(j === 2 ? 0xcb9141 : 0xdfae62, 0.83 + rng() * 0.29);
          g.quad(base, [0.132, 0, 0], slope, [rng(), 0, 0.083, 1], color, Surface.Thatch, normal);
          g.quad(
            add(base, slope),
            [0.132, 0, 0],
            [0, -0.058, 0.009],
            [0, 0, 0.05, 0.27],
            rgb(0x734624),
            Surface.Thatch,
            normal,
          );
        }
      }
      for (const d of [-1, 1])
        g.rod(
          [x, 6.22, z + 3.74],
          [x + d * 4.62, 3.32, z + 3.74],
          0.112,
          0.092,
          rgb(0xa77535),
          7,
          woodUV,
        );
    }
    g.block([x, 3.19, z + 3], 8.4, 0.22, 0.22, woodUV, timber, Surface.Bark);
    if (house) {
      g.block([x - 2.43, 3.9, z - 0.8], 0.86, 2.35, 0.77, stone, white, Surface.Rock);
      g.block([x - 2.43, 6.21, z - 0.8], 1.08, 0.24, 0.99, stone, gray(0.62), Surface.Rock);
    }
    g.quad(
      [x - 1.37, 2.85, z + 2.94],
      [2.74, 0, 0],
      [0, -0.38, 1.24],
      house ? roof : [0, 0, 1.8, 1],
      house ? white : rgb(0xcda15d),
      house ? Surface.Rock : Surface.Thatch,
      up,
    );
  }
  return [g.finish(), plants.finish(), shade.finish(), ...windbreak(land, b, ridge, hillShadow)];
}
function basin() {
  const v = new Shape('solid'),
    shade = new Shape('shadow');
  // Lathe the glazed rim and the inside wall independently of the water.
  // A tube on a reversing centreline would twist the triangles across the bowl.
  const bands = [
    [0, 0.118, 0.05, -1, 0x283f41],
    [0.006, 0.125, 0.68, -0.7, 0x497075],
    [0.009, 0.13, 0.86, -0.34, 0x64908a],
    [0.015, 0.131, 1, 0, 0x8cc1bf],
    [0.021, 0.132, 1, 0, 0x396460],
    [0.025, 0.135, 1, 0, 0xf5e6bb],
    [0.029, 0.135, 1, 0, 0x57938d],
    [0.077, 0.126, 1, 0.18, 0x57938d],
    [0.083, 0.127, 1, 0.05, 0xf4dda4],
    [0.087, 0.128, 0.9, 0.28, 0xfaf1d9],
    [0.092, 0.126, 0.54, 0.85, 0xfaf3de],
    [0.094, 0.12, 0, 1, 0xfbf6ea],
    [0.091, 0.115, -0.8, 0.44, 0xede5cd],
    [0.078, 0.114, -1, 0, 0xb6c8b7],
    [0.015, 0.104, -0.77, 0.68, 0x82a59f],
  ];
  const n = 52;
  for (const [j, [y, r, a, b, color]] of bands.entries()) {
    for (let k = 0; k <= n; k++) {
      const theta = (k * turn) / n;
      const i = v.vertex(rad(theta, r, y), rad(theta, a, b), rgb(color), Surface.Glaze);
      if (j && k) v.panel(i - n - 2, i - n - 1, i - 1, i);
    }
  }
  // Four small paw prints on the enamel.
  for (let j = 0; j < 4; j++) {
    const q = (j * pi) / 2;
    const at = (t: number, h: number, w: number) =>
      v.globe(
        rad(q + t, 0.1315 - (h - 0.035) * 0.18, h),
        gray(w),
        rgb(0xffedc7),
        9,
        7,
        Surface.Glaze,
      );
    at(0, 0.045, 0.009);
    for (let k = 0; k < 4; k++) at((k - 1.5) * 0.071, 0.063 - 0.004 * Math.abs(k - 1.5), 0.0037);
  }
  const center = v.vertex([0, waterLevel, 0], up, rgb(0x6295a7), Surface.Water, 0.5, 0.5);
  for (let i = 0; i <= n; i++) {
    const p = rad((i * turn) / n, 0.115, waterLevel);
    const k = v.vertex(p, up, rgb(0x3c7978), Surface.Water, 0.5 + p[0] / 0.23, 0.5 + p[2] / 0.23);
    if (i) v.tri(center, k - 1, k);
  }
  shade.disk([0, 0.002, 0], 0.268, 0.22, 0.82);
  return [v.finish(), shade.finish()];
}
function meadow(
  plants: Shape,
  x: number,
  z: number,
  plots: unknown[],
  trim?: (x: number, z: number) => boolean,
) {
  const rng = random((x + 81) * 19937 + (z + 56) * 93167);
  for (let i = 0; i < 460; i++) {
    const px = x * 6 + 6 * rng(),
      pz = z * 6 + 6 * rng();
    const west = px < gateX && pz > paddock.back && pz < paddock.front;
    if (
      west &&
      (Math.hypot(px - pond[0], pz - pond[2]) < bankRadius + 0.25 || (px < -40 && pz < -13))
    )
      continue;
    if (Math.abs(px - hut[0]) < 4.4 && Math.abs(pz - hut[2]) < 3.2) continue;
    const path = Math.min(
      Math.abs(px - 2.4 + 0.5 * Math.sin(0.63 * pz) + 0.15 * Math.sin(1.73 * pz)),
      Math.abs(pz - 2.4 + 0.36 * Math.sin(px * 0.6)),
    );
    if (
      west &&
      ((pz < 2 && Math.abs(px + 31.9 + 0.43 * Math.sin(pz * 0.7)) < 0.58) ||
        Math.abs(Math.hypot(px - pond[0], pz - pond[2]) - (bankRadius + 0.83)) < 0.48)
    )
      continue;
    if (path < 0.425 || Math.hypot(px - bowl[0], pz - bowl[2]) < 0.75) continue;
    const a = rng() * turn,
      kind = rng(),
      slot = kind < 0.8 ? 10 : kind < 0.91 ? 11 : kind < 0.98 ? 12 : 13;
    const sparse = clamp(
      1 + 0.26 * Math.sin(px * 1.72) + 0.28 * Math.cos(pz * 1.96 + px * 2),
      0.35,
      1.2,
    );
    const clump =
      clamp((path - 0.394) * 3.7, 0.17, 1) *
      (0.18 + 0.19 * rng()) *
      (slot === 10 ? 0.86 : 1.14) *
      sparse *
      (west && Math.abs(px + 38) < 7.7 && pz > -12 && pz < 0.7 ? 0.35 : 1);
    // Reserve the planting hole even on an empty parcel. Patches are cached
    // across planting and must never stick through the topsoil afterwards.
    const hole = Math.hypot(
      px - Math.round(px / spacing) * spacing,
      pz - Math.round(pz / spacing) * spacing,
    );
    const height = west ? clump : Math.min(clump, Math.max(0, hole - 0.38) * 0.49);
    const width = height * (slot === 10 ? 1.38 : 1.08);
    const dx = Math.round((px - 0.93) / spacing),
      dz = Math.round((pz + 0.63) / spacing);
    const shadow = plots[origin + dz * columns + dx]
      ? clamp(1 - Math.hypot(px - 0.93 - dx * spacing, pz + 0.63 - dz * spacing) * 0.5)
      : 0;
    const c = (0.7 + rng() * 0.39) * (1 - 0.65 * shadow);
    if (height < 0.038 || trim?.(px, pz)) continue;
    for (let j = 0; j < (kind > 0.9 ? 2 : 1); j++) {
      const w = rad(a + j * pi * 0.5, width);
      plants.quad(
        along([px, -0.015, pz], w, -0.5),
        w,
        rad(a + pi * 0.5, 0.018, height),
        lifeUV(slot),
        gray(c * 0.57),
        Surface.Grass,
        up,
        gray(c * 1.22),
      );
    }
  }
}
// Batch four original 6 m seed cells per draw. Retain their exact plants
// and colours when the viewer approaches or turns back towards the field.
const patchSize = 12;
const patchHalf: V = [patchSize / 2 + 0.85, 0.4, patchSize / 2 + 0.85];
function grassPatch(
  x: number,
  z: number,
  plots: unknown[],
  trim?: (x: number, z: number) => boolean,
) {
  const plants = new Shape('plants');
  for (let i = 0; i < 4; i++) meadow(plants, x * 2 + (i % 2), z * 2 + (i >> 1), plots, trim);
  return plants.finish();
}
export class Meadow {
  private lawn = earth();
  private day = sky();
  private constellations = starField();
  private secondSky: Geometry = { ...this.day, texture: 'horizonB' };
  private bowl = basin();
  private boundary: Geometry[] = [];
  private scenery: ReturnType<typeof district> = [];
  private design = '';
  private plantings = new Plantings();
  private patches = new Map<string, Geometry>();
  draw(
    v: View,
    night: boolean,
    plots: unknown[],
    layout: number[] = [],
    land = 0,
    indoors = false,
    visible = frustum(v),
    pieces: Piece[] = [],
    construction = false,
  ) {
    const size = plots.length;
    const design = [size, layout[16], layout[17], land, indoors].join('/');
    if (this.design !== design) {
      this.boundary = cottage(size, layout[16], layout[17], land, indoors);
      this.scenery = district(land, bounds(size).back);
      this.design = design;
    }
    const models = [
      instance(land >= 4 ? this.secondSky : this.day, v.eye),
      instance(this.lawn),
      ...this.scenery,
      ...this.plantings.draw(layout, v.eye, visible),
      ...this.boundary.map((g) => instance(g)),
      ...this.bowl.map((g) => instance(g, bowl)),
    ];
    if (night) models.push(instance(this.constellations, v.eye));
    // Do not recut a patch of grass for every drag of a tentative floor.
    if (construction) return models;
    const paths = pieces.length ? ways(pieces) : undefined;
    const b = bounds(size);
    const pending: { x: number; z: number; key: string; distance: number }[] = [];
    const keep = new Set<string>();
    const back = Math.min(b.back, hut[2] - 3.2, paddock.back);
    const front = Math.max(b.front, paddock.front);
    for (let x = Math.floor(paddock.left / patchSize); x * patchSize < b.right; x++)
      for (let z = Math.floor(back / patchSize); z * patchSize < front; z++) {
        const cx = (x + 0.5) * patchSize,
          cz = (z + 0.5) * patchSize;
        if (!visible([cx, 0.25, cz], patchHalf)) continue;
        const cell = x + ':' + z,
          key = cell + (paths?.patches.get(cell) ?? '');
        keep.add(key);
        const patch = this.patches.get(key);
        if (!patch) pending.push({ x, z, key, distance: Math.hypot(cx - v.eye[0], cz - v.eye[2]) });
        else if (patch.indices16.length) models.push(instance(patch));
      }
    // Reconsider missing cells on every draw, including stationary and
    // reduced-motion frames. A turn never leaves a stale queue to drain.
    pending.sort((a, b) => a.distance - b.distance);
    for (const { x, z, key } of pending.slice(0, 3)) {
      const patch = grassPatch(
        x,
        z,
        plots,
        paths?.patches.has(x + ':' + z) ? paths.trimmed : undefined,
      );
      this.patches.set(key, patch);
      if (patch.indices16.length) models.push(instance(patch));
    }
    if (this.patches.size > keep.size + 8)
      for (const key of this.patches.keys()) if (!keep.has(key)) this.patches.delete(key);
    return models;
  }
}
