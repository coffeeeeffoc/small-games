import * as T from 'three';
import { Ink, TAU, V, blend, shade } from './ink.mjs';
import { LENGTH, clamp, landscape, smooth } from '../content.mjs';
import { location } from './terrain.mjs';

const sides = [-1, 1];
const petals = [0xffca4a, 0xffe7a1, 0xf37a32, 0xff4559, 0xffffff];
function flags({ stone, glow, run }, d, side, span = 16) {
  const p = location(run, d, side * 7, 0.04),
    q = location(run, d + span, side * 8.5, 0.05);
  for (const pos of [p, q]) {
    const [x, y, z] = pos;
    stone.rod([x, y - 0.37, z], [x, y + 4.3, z], 0.116, 0.082, 0x8d512c);
    for (const height of [0.49, 0.59, 3.39, 3.55]) {
      stone.rod([x, y + height, z], [x, y + height + 0.056, z], 0.128, 0.128, 0xeead51);
    }
    stone.ball([x, y, z], [0.36, 0.226, 0.33], 0xfff5e6);
    stone.box([x, y + 4.08, z], [0.244, 0.244, 0.244], 0xb15824, [0, 0, 0.785]);
    stone.rod([x, y + 3.9, z], [x, y + 4.09, z], 0.119, 0.13, 0xf9c354);
    glow.rod([x, y + 4.3, z], [x, y + 4.62, z], 0.126, 0.012, 0xffcf76);
  }
  const u = V(...p),
    v = V(...q);
  function cable(t) {
    const a = u.clone().lerp(v, t);
    a.y += 3.81 - Math.sin(Math.PI * t) * 1.24;
    return a;
  }
  stone.tube(
    [cable(0).toArray(), cable(0.45).toArray(), cable(1).toArray()],
    0.034,
    0x402437,
    12,
    4,
  );
  for (let j = 0; j < 11; j++) {
    const a = cable((j + 0.11) / 11),
      b = cable((j + 0.93) / 11),
      c = a.clone().lerp(b, 0.6);
    c.y -= 0.89;
    c.x += Math.sin(j * 4) * 0.27;
    const col = [0xdd241d, 0xa82724, 0xe2a030, 0x185576][j % 4];
    const vertex = (u, t) => {
      const v = a.clone().lerp(b, u).lerp(c, t);
      v.x += 0.167 * Math.sin((t + 0.3 * u) * 5 + j) * t * (1 - t) * 3;
      v.z -= 0.18 * Math.sin(t * 2.8) * u;
      return v.toArray();
    };
    for (let k = 0; k < 4; k++) {
      const t = k * 0.25,
        next = t + 0.25;
      stone.face(
        [vertex(0, t), vertex(1, t), vertex(1, next), vertex(0, next)],
        [shade(col, 0.87), shade(col, 1.04), shade(col, 1.09), shade(col, 0.91)],
      );
      for (const u of [0.03, 0.97])
        stone.rod(vertex(u, t), vertex(u, next), 0.014, 0.014, 0xffd578, 4);
    }
    stone.rod(vertex(0.5, 0.09), vertex(0.5, 0.61), 0.025, 0.014, 0xffd490, 5);
    stone.rod(vertex(0.31, 0.29), vertex(0.69, 0.29), 0.019, 0.022, 0xffd490, 5);
  }
}
// Snow collects on the eaves. Keep lamps outside the playable corridor.
function lantern(stone, glow, x, y, z, drop) {
  const h = y - drop;
  stone.rod([x, y, z], [x, h, z], 0.039, 0.034, 0x5a2333, 5);
  glow.ball([x, h, z], [0.364, 0.54, 0.352], 0xff8f27);
  for (const s of sides) {
    stone.rod([x, h + s * 0.426, z], [x, h + s * 0.56, z], 0.314, 0.243, 0xa75518, 8);
    glow.ring([x, h + s * 0.21, z], 0.35, 0.024, 0xffed95, [1.57, 0, 0], 12);
  }
  stone.rod([x, h - 0.52, z], [x, h - 1.14, z], 0.042, 0.08, 0x962028, 6);
  glow.rod([x, h - 0.671, z], [x, h - 0.758, z], 0.08, 0.073, 0xffca5e, 6);
  for (const side of sides)
    glow.rod(
      [x, h, z + 0.364],
      [x + side * 0.175, h + 0.174, z + 0.315],
      0.035,
      0.018,
      0xffffb9,
      4,
    );
}
// Uneven clusters follow the arch and hang in front of the supporting stone.
// One indexed batch keeps the leaf highlights off the transparent water pass.
function trailingBlossoms(stone, x, y, z, length, seed) {
  const count = Math.ceil(length * 3.6);
  let last = [x, y, z];
  for (let i = 1; i <= count; i++) {
    const t = i / count,
      wave = Math.sin(t * 6 + seed);
    const p = [x + 0.29 * wave, y - t * length, z + 0.18 * Math.cos(seed - t * 4)];
    const scale = 1 - t * 0.69;
    const side = i % 2 ? 1 : -1;
    const width = scale * (0.46 + 0.18 * wave) * side;
    const flower = Math.sin(i * 21 + seed) > 0.46;
    const hue = flower ? [0xba5685, 0xffadd0, 0xffdaeb] : [0x244d40, 0x629440, 0xbdda5a];
    const mid = [p[0] - width * 0.45, p[1] - 0.33 * scale, p[2] + 0.31];
    stone.face([last, p, mid], [hue[0], hue[1], hue[0]]);
    stone.face(
      [p, last, [last[0] + width, last[1] - 0.33 * scale, last[2] + 0.24]],
      [hue[0], hue[1], hue[2]],
    );
    last = p;
  }
}
function gardenPier(stone, glow, x, y, z, radius) {
  const gold = 0xf7cd81;
  for (const side of sides) {
    const u = x + side * 1.31;
    stone.box([u, y - 10, z + 1.62], [0.22, 20, 0.19], 0x3c6065);
    stone.box([u, y + radius * 0.5, z + 1.63], [0.19, radius, 0.18], 0x447073);
    stone.box([u, y - 6, z + 1.74], [0.06, 12, 0.08], gold);
    trailingBlossoms(stone, u, y, z + 1.96, 5 + side * Math.sin(x) * 2, u);
    trailingBlossoms(stone, u, y + radius + 1.36, z + 1.87, 4 + side * Math.cos(x) * 2, x + side);
  }
  for (const offset of [-12.8, -11.9, -1.04, 0.13, radius + 0.33]) {
    stone.box([x, y + offset, z], [3.57, 0.23, 3.61], 0x446069);
    stone.box([x, y + offset + 0.114, z], [3.71, 0.067, 3.7], gold);
  }
  for (const offset of [-7.8, 4.91]) {
    const center = y + offset;
    for (const [r, c, depth] of [
      [1.72, 0x29455d, 1.77],
      [1.49, gold, 1.84],
      [1.36, 0x207780, 1.92],
    ])
      stone.box([x, center, z + depth], [r, r, 0.097], c, [0, 0, Math.PI / 4]);
    for (const side of sides) {
      glow.rod(
        [x, center, z + 2.03],
        [x, center + side * 1.83, z + 2.03],
        0.257,
        0.006,
        0x92f7f2,
        5,
      );
      glow.rod(
        [x, center, z + 2.03],
        [x + side * 0.73, center, z + 2.03],
        0.205,
        0.008,
        0xe0ffff,
        5,
      );
    }
  }
}

function stoneBridge({ run, stone, glow }, d, height, span, green = false) {
  const { x, y } = landscape(run, d),
    z = -d;
  const base = y + height;
  const tint = green ? 0x6b8471 : 0x707193;
  const trim = green ? 0xc6d798 : 0xfcdbac;
  const r = span / 2;
  for (const row of [-1, 0, 1]) {
    let prev;
    const center = x + row * (span + 3);
    const curve = Array.from({ length: 33 }, (_, j) => {
      const angle = (j * Math.PI) / 32;
      return [center + (r + 0.71) * Math.cos(angle), base + (r + 0.71) * Math.sin(angle), z + 1.77];
    });
    if (green) {
      for (let j = 1; j < 32; j++) {
        const [u, v, t] = curve[j];
        trailingBlossoms(
          stone,
          u,
          v + 0.38,
          t + 0.26,
          1.3 + 1.02 * Math.sin(j * 2.43 + row),
          j + row,
        );
      }
      stone.tube(
        curve.map(([a, b, c]) => [a, b + 0.53, c]),
        0.21,
        0x4a7547,
        32,
        6,
      );
    }
    stone.tube(curve, 0.083, green ? 0xfcdda2 : 0x96533a, 32, 6);
    for (let j = 1; j < 32; j += 2) {
      const [px, py, pz] = curve[j];
      glow.ball([px, py, pz], [0.097, 0.097, 0.097], 0xffcd5e);
    }
    for (let j = 0; j <= 22; j++) {
      const f = j / 22,
        angle = f * Math.PI,
        dx = row * (span + 3) + r * Math.cos(angle);
      const a = x + dx,
        b = base + r * Math.sin(angle);
      const k = stone.count;
      const color = shade(tint, 1.06 - 0.2 * f);
      stone.point(a, b, z + 1.6, shade(color, 0.8));
      stone.point(a, base + r + 1.66, z + 1.6, color);
      stone.point(a, b, z - 1.6, 0x232740);
      if (j) {
        stone.quad(prev, prev + 1, k + 1, k);
        stone.quad(prev, k, k + 2, prev + 2);
      }
      prev = k;
      if (j !== 22) {
        const m = ((j + 0.5) * Math.PI) / 22;
        stone.box(
          [
            x + row * (span + 3) + (r + 0.302) * Math.cos(m),
            base + (r + 0.302) * Math.sin(m),
            z + 1.68,
          ],
          [0.69, r * 0.142, 0.18],
          shade(trim, 0.72 + 0.12 * Math.cos(j * 31)),
          [0, 0, m],
        );
      }
    }
  }
  for (const side of sides)
    for (const offset of [r, r * 3 + 3]) {
      const a = x + (offset + 1.5) * side;
      stone.box([a, base - 11, z], [3.06, 22, 3.13], shade(tint, 0.8));
      stone.box([a, base + r * 0.5 + 0.72, z], [3.1, r + 1.71, 3.16], tint);
      for (let j = 0; j < 5; j++)
        stone.box([a, base - j * 2.62, z + 1.57], [3.04, 0.098, 0.16], shade(trim, 0.78));
      stone.box([a, base - 0.38, z], [3.82, 0.76, 3.76], shade(trim, 0.76));
      if (green) gardenPier(stone, glow, a, base, z, r);
      else {
        const high = base + r + 1.52;
        const gold = 0xffd270;
        for (const dx of [-1.29, 1.29]) {
          stone.box([a + dx, base - 8, z + 1.654], [0.162, 14.71, 0.177], 0x3e3c62);
          stone.box([a + dx, base + 3.75, z + 1.689], [0.231, 7.037, 0.257], 0x936448);
        }
        for (const y of [base - 0.83, base - 0.67, base + 0.052, base + 0.25, base + 7.23])
          stone.box([a, y, z], [3.97, 0.119, 3.92], y === base + 0.25 ? 0xfffafa : gold);
        for (const y of [base + 1.74, base + 4.45, base + 7.16]) {
          stone.box([a, y, z + 1.73], [1.82, 1.82, 0.157], 0x3b3e63, [0, 0, 0.785]);
          stone.box([a, y, z + 1.83], [1.52, 1.52, 0.116], 0xa04431, [0, 0, 0.785]);
          glow.box([a, y, z + 1.941], [0.693, 0.693, 0.104], gold, [0, 0, 0.785]);
          for (const dir of sides)
            glow.rod([a, y, z + 2], [a, y + dir * 0.91, z + 2], 0.19, 0.015, 0xffefab, 5);
        }
        stone.box([a, high - 1.11, z], [3.64, 1.91, 3.6], 0x782e2c);
        stone.box([a, high + 0.68, z], [3.75, 2.79, 3.74], 0x973b24);
        glow.box([a, high + 0.68, z + 1.92], [2.84, 1.72, 0.082], 0xffb441);
        for (let i = -2; i <= 2; i++)
          stone.box([a + i * 0.534, high + 0.68, z + 1.97], [0.12, 1.75, 0.13], 0x742735);
        for (const level of [high - 1.1, high + 2.05]) {
          const eave = Array.from({ length: 13 }, (_, j) => [
            a + (j - 6) * 0.56,
            level + 0.88 * ((j - 6) / 6) ** 4,
            z + 2.44,
          ]);
          stone.tube(eave, 0.43, 0x243459, 17, 8);
          stone.tube(
            eave.map(([x, y, z]) => [x, y + 0.25, z]),
            0.31,
            0xe2eaff,
            17,
            7,
          );
          glow.tube(
            eave.map(([x, y, z]) => [x, y - 0.29, z + 0.29]),
            0.068,
            gold,
            17,
            5,
          );
        }
        for (const dx of [-2.21, 2.21]) {
          lantern(stone, glow, a + dx, high - 1.14, z + 2.33, 1.36);
          lantern(stone, glow, a + dx * 0.84, base - 1.02, z + 1.94, 1.54);
        }
      }
      stone.box([a, base + r + 2.19, z], [0.79, 1.34, 0.79], 0xa35730);
      glow.ball([a, base + r + 3, z], [0.48, 0.62, 0.48], 0xffbd4d);
    }
  for (let i = -16; i <= 16; i++) {
    const a = x + (i * (span * 3 + 12)) / 33;
    stone.box([a, base + r + 2.5, z], [0.34, 1.08, 0.38], trim);
    if (i % 4 === 0) {
      stone.rod([a, base + r + 2.24, z], [a, base + r + 3.86, z], 0.187, 0.132, 0x923b19);
      stone.face(
        [
          [a, base + r + 3.8, z],
          [a + 1.459, base + r + 3.67, z],
          [a, base + r + 3.019, z],
        ],
        0xe43617,
      );
    }
  }
  stone.box([x, base + r + 3.07, z], [span * 3 + 12, 0.173, 0.45], 0xa96134);
  stone.box([x, base + r + 1.6, z], [span * 3 + 12, 0.5, 3.7], trim);
  if (!green) {
    stone.box([x, base + r + 1.42, z], [span * 3 + 12, 0.46, 4.02], 0x914129);
    glow.box([x, base + r + 1.53, z + 2.07], [span * 3 + 12, 0.106, 0.11], 0xffcf7c);
    stone.box([x, base + r + 1.86, z], [span * 3 + 12, 0.37, 4.07], 0xfaf8ff);
    for (const dx of [-(r * 0.73), r * 0.73])
      lantern(stone, glow, x + dx, base + r * 0.81, z + 1.87, 2.7);
  }
  stone.box([x, base + r + 2, z], [span * 3 + 12, 0.38, 3.45], green ? 0x7e9d35 : tint);
}

function skyIsles({ art, run, key, rng, base }) {
  const islandId = { snow: 0, bough: 1, falls: 2, cloud: 3, meadow: 3 };
  for (let s = 7; s < LENGTH; s += 22) {
    const d = base + s,
      { x, y } = landscape(run, d);
    const side = rng() < 0.5 ? -1 : 1;
    if (key in islandId && s % 3 !== 0) {
      const w = 16 + 29 * rng(),
        h = w * (0.95 + 0.49 * rng());
      art.put(
        'islands',
        islandId[key],
        x + side * (26 + w * 0.48 + 25 * rng()),
        y + h * (rng() - 0.64),
        d,
        w,
        h,
        side * 0.25,
        rng() < 0.5,
      );
    }
    if (key !== 'orbit' && key !== 'rift') {
      const size = 38 + 46 * rng(),
        level = key === 'cloud' ? 3 : 0;
      art.put(
        'silk',
        key === 'falls' ? 2 : Math.floor(rng() * 2),
        x - side * (size * 0.45 + 11),
        y - 9 - 18 * rng() + level,
        d,
        size,
        size * (0.4 + rng() * 0.34),
        -side * 0.32,
      );
    }
  }
}

// Each outcrop has a continuous crown, ledges and distinct facets along
// the vertical fracture lines. Vary the cap thickness with exposure.
function crag(ink, rng, x, y, d, width, height, kind) {
  const alpine = kind === 'snow',
    lava = kind === 'rift',
    columns = 12;
  const profile = alpine
    ? [
        [-1, 1.18],
        [-0.16, 1],
        [0.32, 0.94],
        [0.42, 0.98],
        [0.6, 0.83],
        [0.76, 0.42],
        [0.82, 0.012],
      ]
    : [
        [-1, 1.63],
        [-0.51, 1.13],
        [-0.29, 0.77],
        [-0.18, 0.85],
        [-0.043, 0.71],
        [0.016, 0.636],
        [0.089, 0.48],
        [0.178, 0.09],
      ];
  const rough = Array.from({ length: columns }, () => rng() * 0.42 + 0.78);
  const palette = alpine
    ? [0x304773, 0x475784, 0x6a7b99, 0xcedefc, 0xe1e4ff, 0xfff3f5, 0xfff4e5]
    : [0xffae04, 0xe44b05, 0x631130, 0x391034, 0x271735, 0x482645, 0x652239, 0x9f3636];
  for (let i = 0; i < profile.length; i++) {
    const [v, r] = profile[i];
    for (let j = 0; j < columns; j++) {
      const k = ink.count,
        theta = (j * TAU) / columns;
      const a = theta + 0.05 * (rng() - 0.5);
      const noise = rough[j] * (0.93 + rng() * 0.139);
      const nx = Math.cos(a),
        nz = Math.sin(a),
        ny = i >= profile.length - 3 ? 0.83 : 0.19;
      ink.point(
        x + width * (nx * r * noise + (lava ? (v + 0.24) * Math.sin(d) * 1.47 : 0)),
        y + height * (v + (noise - 1) * (lava ? 0.39 : 0.132)),
        -d + width * r * nz * noise,
        shade(palette[i], 0.69 + noise * 0.32 + rng() * 0.135),
        0,
        0,
        nx,
        ny,
        nz,
      );
      if (i) {
        const b = j === 0 ? k + columns - 1 : k - 1;
        ink.quad(b - columns, k - columns, k, b);
      }
    }
  }
}
function snow(scene) {
  const { run, base, rng, art, stone } = scene;
  for (const side of sides) {
    for (let s = -4; s < LENGTH; s += 4 + rng() * 5) {
      const d = base + s,
        w = 3.71 + rng() * 7.6;
      const offset = side * (7 + w * 0.31 + rng() * 10);
      const [x, y] = location(run, d, offset);
      art.put(
        'foliage',
        rng() < 0.3 ? 1 : 0,
        x,
        y + w * 0.47 - 0.74,
        d,
        w,
        w * 1.21,
        side * (rng() * 0.7 + 0.06),
        rng() < 0.5,
        side < 0 ? 0xd4e4ff : 0xfff7f0,
      );
      if (side < 0 || rng() < 0.27) {
        const size = 0.48 + rng() * 1.83;
        crag(stone, rng, x, y - 0.32, d, size * 1.51, size, 'snow');
      }
      if (s % 17 < 6) {
        const [bx, by] = location(run, d, side * 6.92);
        art.put('foliage', 0, bx, by + 1.944, d, 3.75, 5.2, 0.25 * side);
      }
    }
  }
  for (const [s, side] of [
    [12, -1],
    [54, 1],
    [116, -1],
    [202, 1],
    [277, -1],
  ])
    flags(scene, base + s, side);
  stoneBridge(scene, base + 94, 3.1, 20);
  stoneBridge(scene, base + 298, 8.6, 21);
}

function* branch(scene) {
  const { run, base, rng, art, stone, glow } = scene;
  let branches = 0;
  for (let s = 2; s < LENGTH; s += 9 + rng() * 9) {
    if (++branches % 4 === 0) yield;
    const d = base + s;
    const side = rng() < 0.5 ? -1 : 1;
    const { x, y } = landscape(run, d);
    const w = 19 + 22 * rng();
    art.put(
      'foliage',
      2,
      x - side * (w * 0.44 + 6),
      y + w * (rng() * 0.5 - 0.23),
      d,
      w,
      w,
      0.27 * side,
      rng() < 0.5,
    );
    const root = [x + side * 2, y - 4, -d];
    const mid = [x + side * 10, y - 1.8, -d - 3];
    const tip = [x + side * (14 + rng() * 6), y + 7, -d - 7];
    stone.rod(root, mid, 2.72, 1.22, 0x85502d, 12);
    stone.rod(mid, tip, 1.38, 0.39, 0x794126, 12);
    art.put('foliage', 2, tip[0], tip[1] + 2, d + 7, w * 0.63, w * 0.54, -side * 0.43);
    if (rng() > 0.37) {
      const trunk = x + side * 15;
      stone.rod([trunk, y - 38, -d], [trunk + side * 2, y + 33, -d], 4.5, 2.71, 0x73422e, 15);
      for (let k = 0; k < 6; k++) {
        const t = k * 1.047;
        stone.tube(
          [
            [trunk + 4.5 * Math.cos(t), y - 26, -d + 4.71 * Math.sin(t)],
            [trunk + 3.62 * Math.cos(t + 0.37), y - 3, -d + 3.62 * Math.sin(t + 0.37)],
            [trunk + 2.81 * Math.cos(t + 0.54), y + 21, -d + 2.81 * Math.sin(t + 0.54)],
          ],
          0.302,
          k % 2 ? 0x85532f : 0x503131,
          9,
          5,
        );
      }
      const endX = x + side * 6;
      stone.rod([trunk, y + 12, -d], [endX, y + 16, -d + 2], 1.88, 0.53, 0x74452c);
      art.put('foliage', 2, endX, y + 22, d - 2, 24, 17, 0.12);
      const drop = y + 5 + rng() * 3;
      stone.rod([endX, y + 16, -d + 2], [endX, drop, -d + 2], 0.036, 0.036, 0xef9331, 4);
      glow.ball([endX, drop, -d + 2], [0.53, 0.667, 0.53], 0xff9b27);
      for (const length of [-0.61, 0.61])
        stone.rod(
          [endX, drop + length - 0.08, -d + 2],
          [endX, drop + length + 0.08, -d + 2],
          0.28,
          0.28,
          0x8f2611,
          8,
        );
      stone.rod(
        [endX, drop - 0.64, -d + 2],
        [endX, drop - 1.518, -d + 2],
        0.11,
        0.062,
        0xf02c16,
        5,
      );
    }
  }
  for (let i = 0; i < 448; i++) {
    const d = base + rng() * LENGTH,
      t = rng(),
      x = (t < 0.5 ? -1 : 1) * (4 + rng() * 2.6),
      p = location(run, d, x, 0.14);
    const c = petals[i % 4];
    stone.face([p, [p[0] + 0.22, p[1] + 0.11, p[2] - 0.08], [p[0] + 0.122, p[1], p[2] + 0.27]], c);
  }
}

function cascade({ run, group, stone, glow, art, base, rng }, waterfall) {
  const sheets = new Ink();
  for (const side of sides)
    for (let i = 0; i < 7; i++) {
      const d = base + 13 + i * 48 + (side === 1 ? 18 : 0);
      const { x, y } = landscape(run, d);
      const w = 10 + rng() * 16;
      const cx = x + side * (16 + w * 0.41 + rng() * 8);
      const level = y + (rng() - 0.64) * 23;
      // Offset two layers of painted cliffs, with the spray spilling over
      // the near lip. Both remain visible as the camera passes the island.
      const front = d - w * 0.32;
      const ruins = (i + side) % 3 === 0;
      art.put(
        'islands',
        ruins ? 3 : 2,
        cx,
        level + 1,
        d,
        w + 9,
        w * 1.35,
        0.12 * side,
        i % 2 === 0,
      );
      art.put(
        'foliage',
        3,
        cx + side * 3,
        level + 5,
        d - 3,
        w * 0.64,
        w * 0.71,
        side * 0.57,
        i % 2 === 0,
      );
      art.put(
        'islands',
        2,
        cx + side * w * 0.085,
        level - w * 0.32,
        front,
        w * 1.19,
        w * 1.81,
        side * 0.61,
        i % 2 === 0,
      );
      art.put('silk', 2, cx - side * 0.14 * w, level - 28, d - 12, w * 2.46, w * 1.61, side * 0.36);
      const k = sheets.count;
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const out = (1 - v) * 2.38;
        sheets.point(
          cx + (u - 0.5) * (w * 0.42 + out) - side * (0.176 * w + out),
          level + 3 - (1 - v) * 42,
          -front + w * 0.092 + out,
          0xffffff,
          u,
          v,
        );
      }
      sheets.quad(k, k + 1, k + 2, k + 3);
      art.put('silk', 2, cx - side * 0.28 * w, level - 19, d - 9, w * 1.71, w * 0.83, side * 0.5);
    }
  sheets.attach(group, waterfall);
  stoneBridge({ run, stone, glow }, base + 197, 6.7, 22, true);
}

export function wetPaint(paint) {
  return paint.shader(
    `
    void main(){
      float strand=grit(tex*vec2(1.9,2.62)+vec2(.0,-clock*.69));
      float speed=grit(tex*vec2(6.82,.721)+vec2(.0,clock*.5));
      float alpha=smoothstep(.04,.27,tex.y)*(1.-smoothstep(.79,1.,tex.y));
      alpha*=smoothstep(.0,.11,min(tex.x,1.-tex.x));
      vec3 c=mix(vec3(.12,.69,.79),vec3(1.,1.,1.),smoothstep(.22,.93,strand+.46*speed));
      gl_FragColor=vec4(haze(c),alpha*(.61+speed*.31));
    }
  `,
    { transparent: true, depthWrite: false },
  );
}

function meadow({ run, base, rng, art, stone, group, paint, mat }) {
  // Expose the cliffs and tree roots below the airborne river bank.
  if (base > 0) {
    const terrace = new Ink();
    for (let x = -65; x <= 65; x += 2) {
      const [a, b, c] = location(run, base, x);
      const k = terrace.count;
      terrace.point(a, b - 0.051, c - 0.25, Math.abs(x + 1) < 3 ? 0x5ed3de : 0x639936);
      terrace.point(a, b - 0.41 - rng() * 0.64, c + 0.47, 0x47783f);
      terrace.point(a, b - 4 - rng() * 4, c + 0.3 + rng(), 0x657682);
      terrace.point(a, b - 16 - rng() * 2, c - 8, 0xbab3cf);
      if (k) for (let j = k; j < k + 3; j++) terrace.quad(j - 4, j, j + 1, j - 3);
      if (Math.abs(x) > 4) {
        trailingBlossoms(stone, a, b + 0.13, c + 1.49, 3.8 + Math.sin(x) * 1.8, x);
        if (Math.abs(x) % 8 === 1) {
          const w = 15 + 3 * Math.sin(x * 0.7);
          const high = Math.abs(x) > 12 && Math.cos(x * 0.4) > 0;
          art.put(
            'islands',
            high ? 3 : 2,
            a,
            b - w * (high ? 0.29 : 0.491),
            base - 1.62,
            w,
            w * 1.14,
            x * 0.004,
            x > 0,
          );
        }
      }
      if (Math.abs(x) % 8 === 1)
        art.put('silk', 1, a, b - 11 - 2 * Math.sin(x), base - 6, 31, 16, 0.12);
    }
    terrace.attach(group, paint.stone);
    const river = new Ink();
    for (let j = 0; j <= 18; j++) {
      const t = j / 18;
      for (let i = 0; i <= 12; i++) {
        const f = i / 12 - 0.5;
        const p = river.count;
        const x = -0.94 + f * (5.23 + t * 2.64);
        river.point(
          x,
          -t * t * 15 + 0.043,
          -base + 0.11 + 3.91 * t,
          blend(0x45cdff, 0x114273, t),
          x,
          j * 0.56,
        );
        if (j && i) river.quad(p - 14, p - 13, p, p - 1);
      }
    }
    river.attach(group, mat('falls'));
    art.put('silk', 2, -1.32, -12, base - 5.63, 28, 19);
  }
  for (let i = 0; i < 44; i++) {
    const d = base + rng() * LENGTH,
      side = i % 2 ? 1 : -1;
    // Clear the sightline from the stream to the grazing creatures and the old airfield.
    const close =
      side < 0
        ? (d - base > 22 && d - base < 123) || d - base > 238
        : d - base > 142 && d - base < 248;
    const dx = (close ? 24 + rng() * 12 : 11 + rng() * 20) * side;
    const [x, y] = location(run, d, dx),
      w = 4 + rng() * 12;
    art.put(
      'foliage',
      3,
      x,
      y + w * 0.372,
      d,
      w,
      w * (0.93 + rng() * 0.35),
      rng() * 0.5 - 0.25,
      rng() < 0.5,
    );
  }
  for (let i = 0; i < 2400; i++) {
    const d = base + rng() * LENGTH,
      dx = (5.53 + rng() * 10) * (i % 2 ? 1 : -1);
    // Follow the bank of the same stream painted by terrain.mjs. Allow
    // for the two metres of texture-driven variation at the water's edge.
    const river = 6 * Math.sin((d - base) * 0.032) - 1;
    if (Math.abs(dx - river) < 4.35 || d - base > LENGTH - 25) continue;
    const [x, y, z] = location(run, d, dx, -0.088);
    const h = 0.21 + rng() * 0.47;
    const col = blend(0x276033, 0xffe957, rng());
    stone.face(
      [
        [x - 0.18, y, z],
        [x + 0.092, y, z - 0.22],
        [x - 0.15, y + h, z - 0.08],
      ],
      [0x306938, 0x6f9926, col],
    );
    if (i % 2 === 0) {
      const c = petals[i % 5];
      stone.face(
        [
          [x - 0.18, y + h * 0.76, z],
          [x + 0.046, y + h, z + 0.03],
          [x - 0.12, y + h + 0.15, z],
          [x - 0.29, y + h + 0.12, z - 0.062],
        ],
        c,
      );
    }
  }
}

function* buildings({ base, run, key, art, stone, glow, rng }) {
  const city = key === 'city';
  for (const side of sides)
    for (let i = 0; i < 23; i++) {
      if (i % 8 === 0) yield;
      const s = i * 15,
        d = base + s,
        { x, y } = landscape(run, d);
      const w = 7 + rng() * 14,
        h = (city ? 24 : 12) + rng() * (city ? 39 : 25);
      const close = x + side * ((city ? 20 : 17) + w * 0.44 + rng() * 10);
      const top = y + h * (rng() - 0.57);
      if (city && i === 0) {
        const k = stone.count;
        for (const n of [6, 16]) {
          stone.point(x + side * n, y + 0.043, -d, 0xbc8997);
          stone.point(x + side * n, y - 2.77, -d, 0x382351);
        }
        stone.quad(k, k + 2, k + 3, k + 1);
        stone.box([x + side * 11, y - 13, -d - 1], [3.74, 22, 3.8], 0x211945);
        glow.box([x + side * 11, y - 0.19, -d + 0.06], [10, 0.126, 0.128], 0x8de1fc);
      }
      if (city || i % 4 === 1) {
        const mid = close + side * w * 0.32;
        const tint = city ? blend(0x151f43, 0x544569, rng()) : 0xffbc82;
        stone.box([mid, top - 29, -d], [w, 58, 10], tint);
        stone.box([mid, top - 1.16, -d], [w + 1, 1, 11], city ? 0x6c76ad : 0xdc7347);
        for (const a of [-1, 1]) {
          glow.box(
            [mid + w * 0.48 * a, top - 14, -d + 5.052],
            [0.123, 27, 0.148],
            city ? 0x98fcff : 0xffd982,
          );
        }
        const windows = city ? [0xff973e, 0xffe6b1, 0x1fa5e6, 0x544f9c] : [0x652f32, 0xffed91];
        for (let j = 0; j < 11; j++)
          for (let k = 1; k < 6; k++) {
            const cx = mid + (k / 6 - 0.5) * w;
            // Only the lit front of each recessed window faces the course.
            const y = top - 3.5 - j * 2.2,
              z = -d + 5.052,
              r = w * 0.044;
            const color = windows[Math.floor(rng() * windows.length)];
            const at = glow.count;
            glow.point(cx - r, y - 0.63, z, color);
            glow.point(cx + r, y - 0.63, z, color);
            glow.point(cx + r, y + 0.63, z, color);
            glow.point(cx - r, y + 0.63, z, color);
            glow.quad(at, at + 1, at + 2, at + 3);
          }
      }
      art.put(
        'port',
        city ? 3 : i % 5 === 1 ? 0 : 1,
        close - side * (city ? 1 : 1.4),
        top - (city ? 8 : 5),
        d - 6,
        w * (city ? 1.57 : 1.38),
        h,
        0.37 * side,
        i % 2 === 0,
      );
      if (city) {
        const a = close - side;
        const t = top - 8 - h * 0.481;
        // Continue the cutout down to the base of the tower and break up the
        // silhouette with ledges and vertical illuminated ribs.
        stone.box([a, t - 27, -d + 5.31], [w * 1.43, 54, 7.2], 0x1d2346);
        stone.box([a, t, -d + 5.31], [w * 1.51, 1.17, 7.88], 0x6f6985);
        glow.box([a, t + 0.521, -d + 9.27], [w * 1.52, 0.134, 0.11], 0xffcc9c);
        for (let k = -3; k <= 3; k++)
          glow.box(
            [a + k * w * 0.214, t - 16, -d + 8.99],
            [0.11, 31, 0.081],
            k % 2 ? 0x434792 : 0xe5ab70,
          );
      }
      if (i % 9 === (side > 0 ? 4 : 0))
        art.put('port', 2, x - side * 24, y + 11, d + 5, 19, 12, -0.42 * side, side === 1);
      if (!city) {
        const [px, py] = location(run, d, side * 5.88);
        stone.box([px, py + 0.09, -d], [0.24, 0.26, 0.73], 0xffb648);
      }
    }
}

function ocean({ run, base, art, stone, rng }) {
  for (let j = 0; j < 12; j++) {
    const d = base + j * 27,
      { x, y } = landscape(run, d);
    const w = 12 + rng() * 20;
    art.put('silk', 3, x - 15 - w * 0.58, y + 0.81, d, w, w * 0.81, 0.35);
    if (j % 3 === 0) {
      const cx = x - (17 + rng() * 13);
      stone.rock([cx, y - 1, -d], [3, 3.52, 3], 0x243654);
      stone.rod([cx, y + 1, -d], [cx, y + 12, -d], 0.127, 0.1, 0x552536);
      stone.face(
        [
          [cx, y + 12, -d],
          [cx - 4, y + 3.5, -d],
          [cx + 0.43, y + 3, -d],
        ],
        0xffe9bd,
      );
    }
  }
}

function chasm({ run, base, stone, glow, rng, art }) {
  for (let j = 0; j < 16; j++) {
    const x = (j - 7.5) * 5.1,
      d = base + 1.3 + Math.cos(j * 3.1) * 4;
    art.put(
      'silk',
      2,
      x,
      -6.18 + 0.59 * Math.abs(x % 3.7),
      d,
      23,
      14,
      0.22 * Math.sin(j),
      j % 2 === 0,
      0xffd4b3,
    );
  }
  for (let i = 0; i < 142; i++) {
    const d = base + rng() * LENGTH,
      { x, y } = landscape(run, d);
    const side = i % 2 ? 1 : -1;
    const r = 2.4 + rng() * 6,
      level = y - 6 + Math.pow(rng(), 2) * 24;
    const cx = x + side * (11 + r + rng() * 22);

    crag(stone, rng, cx, level, d, r, 39, 'rift');
    if (i % 3 === 0) {
      const edge = cx - side * r * 0.821;
      const points = [
        [edge + side * 1.42, level, -d],
        [edge, level - 1.84, -d - 1.7],
        [edge + side * 0.37, level - 4, -d],
        [edge - side * 1.42, y - 13.7, -d - 0.54],
      ];
      glow.tube(points, 0.091, 0xff7a12, 9, 4);
      for (let j = 0; j < 8; j++) {
        const scale = 1.17 + j * 0.193;
        const xp = cx - side * (r + Math.sin(j * 4) * 1.1);
        const yp = y - 11 + j * 0.7;
        stone.rock(
          [xp, yp, -d + 0.56 * j],
          [scale, scale * 2.3, scale * 1.2],
          shade(0x582139, 0.73 + j * 0.08),
          [j * 0.143, j, j * 0.093],
        );
      }
      art.put('silk', 2, cx, y - 7, d - 2, 15, 7, 0.16, side < 0, 0xff5520);
    }
  }
}

// All visible landmarks have real depth relative to the centreline. Geometry
// beyond the next bend is recycled at each landscape boundary.
export function* landmarks(scene, waterfall) {
  skyIsles(scene);
  switch (scene.key) {
    case 'snow':
      snow(scene);
      break;
    case 'bough':
      yield* branch(scene);
      break;
    case 'falls':
      cascade(scene, waterfall);
      break;
    case 'meadow':
      meadow(scene);
      break;
    case 'rail':
    case 'city':
      yield* buildings(scene);
      break;
    case 'tide':
      ocean(scene);
      break;
    case 'rift':
      chasm(scene);
      break;
  }
}
