import * as T from 'three';
import { Ink, V, blend, shade, TAU } from './ink.mjs';
import { clamp, smooth, landscape, eagleSupport } from '../content.mjs';
import { location } from './terrain.mjs';

const sides = [-1, 1];
// Sweep elliptical sections along the spine, using the previous binormal to
// avoid abrupt twists in a curved neck, muzzle, or tail. Coordinates are local.
function form(a, rows, color, n = 18) {
  let lateral = V(1, 0, 0);
  for (let i = 0; i < rows.length; i++) {
    const [x, y, z, w, h] = rows[i];
    const earlier = rows[Math.max(i - 1, 0)],
      later = rows[Math.min(rows.length - 1, i + 1)];
    const axis = V(...later)
      .sub(V(...earlier))
      .normalize();
    const up = axis.clone().cross(lateral).normalize();
    lateral = up.clone().cross(axis).normalize();
    const slope = (later[3] - earlier[3]) / Math.max(0.01, V(...later).distanceTo(V(...earlier)));
    for (let j = 0; j < n; j++) {
      const t = (j * TAU) / n,
        c = Math.cos(t),
        s = Math.sin(t);
      const edge = V(x, y, z)
        .addScaledVector(lateral, c * w)
        .addScaledVector(up, s * h);
      const normal = lateral
        .clone()
        .multiplyScalar(c)
        .addScaledVector(up, s)
        .addScaledVector(axis, -slope)
        .normalize();
      const k = a.count;
      a.point(
        ...edge.toArray(),
        color(i, j, c, s),
        j / n,
        i / (rows.length - 1),
        ...normal.toArray(),
      );
      if (i) {
        const b = j === 0 ? k + n - 1 : k - 1;
        a.quad(b - n, k - n, k, b);
      }
    }
  }
}
function eyes(a, width, y, z, size, iris) {
  for (const side of sides) {
    a.ball([side * width, y, z], [size * 0.631, size, size * 1.08], 0x301b23);
    a.ball(
      [side * (width + size * 0.29), y, z - 0.01],
      [size * 0.634, size * 0.77, size * 0.85],
      iris,
    );
    a.ball(
      [side * (width + size * 0.57), y, z - size * 0.19],
      [size * 0.462, size * 0.655, size * 0.523],
      0x101129,
    );
    a.ball(
      [side * (width + size), y + size * 0.35, z - size * 0.27],
      [size * 0.12, size * 0.166, size * 0.166],
      0xfff7ee,
    );
  }
}

function* eagle({ group, paint, base, run }) {
  const bird = new T.Group();
  group.add(bird);
  const body = new Ink();
  form(
    body,
    [
      [0, 1, -9, 0.03, 0.03],
      [0, 1.51, -8.52, 0.8, 0.92],
      [0, 1.54, -7.45, 1.27, 1.41],
      [0, 1.16, -6.7, 1.51, 1.6],
      [0, 0.67, -5.63, 1.91, 1.73],
      [0, 0.2, -4.28, 2.58, 2.1],
      [0, 0, -2.1, 3.2, 2.34],
      [0, 0, 0.2, 3.33, 2.44],
      [0, 0.04, 2.41, 2.6, 1.85],
      [0, 0.23, 4.64, 1.07, 0.95],
      [0, 0.3, 6, 0.21, 0.32],
    ],
    (i, j, c, s) =>
      i < 5 ? blend(0xc18a5e, 0xfff7d4, (s + 1) * 0.49) : blend(0x462138, 0x995529, (s + 1) * 0.5),
    26,
  );
  eyes(body, 1.22, 1.89, -7.84, 0.24, 0xffbc48);
  form(
    body,
    [
      [0, 1.04, -10.1, 0.018, 0.012],
      [0, 1.612, -9.92, 0.219, 0.32],
      [0, 1.685, -9.37, 0.51, 0.52],
      [0, 1.46, -8.34, 0.87, 0.69],
    ],
    () => 0xf2aa36,
  );
  for (let j = 0; j < 11; j++) {
    const t = (j - 5) / 5;
    body.ball(
      [t * 1.76, 0.37, 7.04 - Math.abs(t) * 0.62],
      [0.64, 0.19, 3.87],
      j % 2 ? 0xffe0a5 : 0xffefcc,
      [0.049, t * 0.397, 0],
    );
  }
  for (let j = 0; j < 9; j++) {
    if (j % 3 === 0) yield;
    const u = j / 9;
    for (let i = -5; i <= 5; i++) {
      const v = i / 5,
        z = -4.39 + u * 7.78;
      const w = 2.85 - 0.97 * Math.abs(u - 0.58),
        x = v * w;
      const y = 2.22 - 0.71 * Math.abs(u - 0.61) - 0.94 * v * v;
      const c = blend(0xb76526, 0x59232a, (j % 2 ? 0.25 : 0.35) + Math.abs(v) * 0.49);
      body.ball([x, y, z], [0.39, 0.22, 1.13], c, [0.05 + u * 0.199, 0.15 * v, -0.43 * v]);
    }
  }
  body.attach(bird, paint.porcelain);
  const wings = [];
  for (const side of sides) {
    yield;
    const a = new Ink();
    // Overlapping rows of flight feathers, secondary coverts and gilded shafts.
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 20; i++) {
        const t = i / 19;
        const x = (1.68 + t * (11.1 - j * 1.12)) * side;
        const edgeX = x + side * (0.78 + 5.41 * t * t) * (1 - 0.22 * j);
        const z = -3.1 + Math.pow(t - 0.48, 2) * 4;
        const endZ = z + (8.21 - 2.66 * j) * (1 - 0.22 * t * t) + 0.29 * Math.sin(i * 6.7);
        const y = 1.14 + 0.46 * j + 0.21 * Math.sin(t * 4);
        const endY = y + 0.7 * t * t - 0.56;
        const gold = j === 2 ? 0xdc8439 : j === 1 ? 0x8c4928 : 0x643243;
        const col = shade(gold, 0.86 + 0.19 * Math.cos(i * 3));
        const start = [x, y + 0.149, z - 0.22];
        const end = [edgeX, endY, endZ];
        const mid = [(x + edgeX) * 0.5 + side * 0.22, (y + endY) * 0.5 + 0.081, (z + endZ) * 0.5];
        for (const sign of sides) {
          const dx = side * sign * (0.58 + t * 0.29);
          const top = [x + dx, y, z],
            middle = [mid[0] + dx, mid[1] - 0.117, mid[2]],
            tip = [edgeX + dx * 0.67, endY - 0.17, endZ - 0.71];
          a.face([start, mid, middle, top], [col, col, shade(col, 0.64), col], sign * side > 0);
          a.face(
            [mid, end, tip, middle],
            [col, j === 0 ? 0x301a2e : 0xffb956, shade(col, 0.77), col],
            sign * side > 0,
          );
        }
        a.rod(mid, end, 0.041, 0.003, j === 0 ? 0x976151 : 0xffcc7b, 4);
      }
    a.ball([side * 6, 0.77, -1.18], [6.78, 0.912, 2.37], 0x8f4a25, [
      0,
      -side * 0.024,
      0.046 * side,
    ]);
    wings.push(a.attach(bird, paint.porcelain));
  }
  return (r, dt, reduced) => {
    const s = r.d - base;
    bird.visible = s > -70 && s < 308;
    if (!bird.visible) return;
    const near = eagleSupport(s);
    const lead = 32 * (1 - smooth(20, 131, s)) + smooth(198, 302, s) * 67;
    const frame = landscape(run, r.d + lead);
    const out = smooth(198, 302, s);
    const shift = (1 - smooth(11, 136, s)) * 21 - out * 32;
    const wave = Math.sin(r.time * 1.21);
    bird.position.set(
      frame.x + shift,
      frame.y - 2.52 + near * 0.02 + (1 - near) * (-4.23 + wave * 3 + out * 21),
      -r.d - lead,
    );
    bird.rotation.y = 0.18 + out * 0.58;
    bird.rotation.z = (1 - near) * (0.17 * wave + 0.27 * out);
    for (let i = 0; i < 2; i++)
      wings[i].rotation.z = sides[i] * (0.12 + wave * (reduced ? 0.05 : 0.16)) * (1 - near * 0.78);
  };
}

function flock({ group, paint, base, run, rng, key }) {
  const batch = new Ink();
  const white = key === 'tide' || key === 'falls';
  const col = white ? 0xfff8ef : 0x33344e;
  batch.ball([0, 0, 0], [0.131, 0.136, 0.514], col);
  batch.rod([0, 0.066, -0.36], [0, 0.02, -0.737], 0.1, 0.002, 0xffce4b, 5);
  batch.face(
    [
      [0, 0, 0.123],
      [-0.22, 0.092, 0.71],
      [0.22, 0.092, 0.71],
    ],
    col,
  );
  const wing = new Ink();
  wing.face(
    [
      [0, 0, -0.24],
      [0.38, 0.22, -0.34],
      [1.31, 0.14, 0.231],
      [0.54, 0.189, 0.152],
      [0, 0, 0.177],
    ],
    [col, col, 0x504058, col, col],
  );
  const single = new T.Group();
  batch.attach(single, paint.porcelain);
  const left = wing.attach(single, paint.porcelain),
    right = left.clone();
  right.scale.x = -1;
  single.add(right);
  const count = key === 'cloud' ? 21 : 10;
  const birds = [];
  for (let i = 0; i < count; i++) {
    const bird = single.clone();
    bird.scale.setScalar(0.48 + rng() * 0.826);
    const line = i % 2 === 0 ? -1 : 1;
    birds.push({ bird, offset: (i + 2) * 1.637 * line, phase: rng() * TAU, level: rng() * 3.5 });
    group.add(bird);
  }
  return (r) => {
    const s = r.d - base;
    const d = base + (key === 'tide' ? 112 : key === 'cloud' ? 51 : 68) + s * 0.657;
    const frame = landscape(run, d);
    for (let i = 0; i < count; i++) {
      const { bird, phase, offset, level } = birds[i],
        dist = d - Math.abs(offset) * 0.57;
      bird.visible = dist - r.d > -4 && dist - r.d < 152;
      if (!bird.visible) continue;
      const time = r.time + phase;
      bird.position.set(
        frame.x + offset + Math.sin(s * 0.017) * 3.3,
        frame.y + level + Math.cos(time * 0.841) * 1.13 + 3.24,
        -dist,
      );
      bird.rotation.set(0.064, Math.sin(s * 0.021 + phase * 0.31) * 0.42, 0.203 * Math.sin(time));
      const flap = 0.217 + 0.51 * Math.cos(time * 4.66);
      bird.children[1].rotation.z = flap;
      bird.children[2].rotation.z = -flap;
    }
  };
}

function dinosaur({ group, run, base, paint }, s, side, scale) {
  const animal = new T.Group();
  group.add(animal);
  const torso = new Ink(),
    neck = new Ink();
  const skin = (i, j, c, h) =>
    h < -0.56
      ? 0xd3bb6f
      : blend(0x235855, 0x5e996d, (h + 1) * 0.42 + Math.sin(i * 4 + j * 3.25) * 0.118);
  form(
    torso,
    [
      [0, 3.2, -3.11, 0.24, 0.29],
      [0, 3.31, -2.44, 1.41, 1.66],
      [0, 3.16, -0.51, 1.88, 2.074],
      [0, 3.24, 1.1, 1.91, 1.95],
      [0, 3.24, 2.45, 1.51, 1.4],
      [0, 3.38, 3.98, 0.92, 0.85],
      [0, 3.29, 6.14, 0.45, 0.41],
      [0, 3.01, 9, 0.204, 0.192],
      [0, 3.72, 11.3, 0.031, 0.032],
    ],
    skin,
  );
  for (const i of sides)
    for (const j of sides) {
      const z = i * 1.844;
      const s = i === j ? 0.49 : -0.24;
      torso.ball([j * 1.11, 2.85, z], [0.83, 1.33, 0.888], 0x42775a);
      torso.rod([j * 1.11, 3.01, z], [j * 1.125, 1.06, z + s], 0.77, 0.441, 0x456f53, 12);
      torso.rod(
        [j * 1.125, 1.16, z + s],
        [j * 1.15, 0.17, z + s * 0.71],
        0.443,
        0.491,
        0x3d5b4a,
        12,
      );
      torso.ball([j * 1.15, 0.219, z + s * 0.71], [0.513, 0.23, 0.556], 0x3c6151);
      for (let k = -1; k <= 1; k++)
        torso.ball(
          [j * 1.15 + k * 0.19, 0.181, z + s * 0.71 - 0.45],
          [0.112, 0.154, 0.212],
          0xecc574,
        );
    }
  torso.attach(animal, paint.stone);
  form(
    neck,
    [
      [0, 8.26, -4.36, 0.017, 0.041],
      [0, 8.37, -4.12, 0.349, 0.231],
      [0, 8.41, -3.72, 0.377, 0.271],
      [0, 8.59, -3.23, 0.546, 0.567],
      [0, 8.53, -2.78, 0.484, 0.494],
      [0, 8.14, -2.58, 0.358, 0.38],
      [0, 7.53, -2.52, 0.37, 0.385],
      [0, 5.76, -2.1, 0.432, 0.494],
      [0, 3.94, -1.82, 0.513, 0.56],
      [0, 2.43, -1.43, 0.626, 0.63],
      [0, 1.06, -0.69, 0.924, 0.906],
      [0, 0, 0, 1, 1.15],
    ],
    skin,
  );
  eyes(neck, 0.542, 8.66, -3.29, 0.118, 0xffc444);
  for (const j of sides) {
    neck.ball([0.24 * j, 8.462, -4.1], [0.056, 0.05, 0.062], 0x273540);
    neck.tube(
      [
        [0.25 * j, 8.277, -4.28],
        [0.384 * j, 8.285, -3.85],
        [0.45 * j, 8.319, -3.51],
      ],
      0.018,
      0x2f4048,
      8,
    );
  }
  const joint = neck.attach(animal, paint.porcelain);
  joint.position.set(0, 3.11, -2.22);
  const pos = location(run, base + s, side * 12.5, -0.61);
  animal.position.fromArray(pos);
  animal.rotation.y = side * 1.164;
  animal.scale.setScalar(scale);
  return (r) => {
    const u = r.time * 0.67 + side;
    joint.rotation.x = Math.sin(u) * 0.187 - 0.18;
    joint.rotation.z = Math.sin(u * 0.72) * 0.09;
  };
}

function tiger({ group, run, base, paint }) {
  const root = new T.Group(),
    a = new Ink();
  group.add(root);
  const coat = 0xf7871b,
    cream = 0xffedc5,
    black = 0x331a29;
  form(
    a,
    [
      [0, 0.891, -1.32, 0.13, 0.18],
      [0, 0.98, -1.05, 0.386, 0.46],
      [0, 0.926, -0.646, 0.38, 0.487],
      [0, 0.88, 0.097, 0.277, 0.327],
      [0, 0.89, 0.63, 0.371, 0.416],
      [0, 0.91, 0.88, 0.167, 0.246],
    ],
    (i, j, c, s) => (s < -0.52 ? cream : coat),
  );
  a.ball([0, 1.156, -1.28], [0.38, 0.363, 0.369], coat);
  for (const side of sides) {
    a.ball([side * 0.23, 1.437, -1.187], [0.134, 0.128, 0.086], black);
    a.ball([side * 0.101, 1.107, -1.56], [0.156, 0.141, 0.161], cream);
    a.ball([side * 0.22, 1.253, -1.53], [0.041, 0.047, 0.042], black);
    for (let j = 0; j < 10; j++) {
      const z = -0.931 + j * 0.172,
        w = 0.32 + 0.07 * Math.sin(j * 1.053);
      const strip = [
        [side * 0.064, 1.33, z],
        [side * w * 0.82, 1.228, z + 0.021],
        [side * (w + 0.049), 0.95, z - 0.021],
        [side * (w + 0.038), 0.751, z + 0.12],
      ];
      a.tube(strip, 0.042, black, 6, 4);
    }
    for (let j = 0; j < 3; j++)
      a.rod(
        [side * 0.338, 1.27 - j * 0.078, -1.44],
        [side * 0.399, 1.39 - j * 0.098, -1.269],
        0.018,
        0.034,
        black,
        4,
      );
  }
  a.ball([0, 1.19, -1.68], [0.086, 0.051, 0.074], black);
  a.tube(
    [
      [0, 1, 0.73],
      [0.163, 1.34, 1.1],
      [0.38, 1.26, 1.65],
      [0.501, 1.49, 1.92],
    ],
    0.078,
    coat,
  );
  a.ball([0.501, 1.49, 1.92], [0.096, 0.112, 0.107], black);
  const body = a.attach(root, paint.porcelain);
  const legs = [];
  for (const side of sides)
    for (const pair of sides) {
      const leg = new Ink();
      leg.ball([0, -0.101, 0], [0.137, 0.344, 0.223], coat);
      leg.rod([0, -0.319, 0], [0, -0.86, 0.18 * pair], 0.123, 0.083, coat);
      leg.ball([0, -0.872, 0.18 * pair - 0.061], [0.116, 0.09, 0.178], cream);
      const limb = leg.attach(body, paint.porcelain);
      limb.position.set(side * 0.234, 1.061, pair * 0.67 - 0.131);
      legs.push(limb);
    }
  root.scale.setScalar(2.11);
  return (r) => {
    const s = r.d - base;
    root.visible = s > 12 && s < 272;
    if (!root.visible) return;
    const d = base + 45 + s * 0.8,
      t = r.time * 10;
    const pos = location(run, d, 7.8 + 0.91 * Math.sin(s * 0.039), -0.24);
    root.position.fromArray(pos);
    body.position.y = 0.17 * Math.sin(2 * t);
    body.rotation.x = 0.113 * Math.sin(t);
    for (let i = 0; i < legs.length; i++) legs[i].rotation.x = 0.72 * Math.cos(t + i * 1.756);
  };
}
function whale({ group, run, base, paint }) {
  const whale = new T.Group(),
    a = new Ink();
  group.add(whale);
  form(
    a,
    [
      [0, 0.1, -8.6, 0.4, 0.52],
      [0, 0.18, -8.26, 1.632, 1.41],
      [0, 0, -7.3, 2.11, 2.02],
      [0, 0, -5.1, 2.43, 2.396],
      [0, 0, -2.12, 2.07, 2.22],
      [0, 0, 1.628, 1.42, 1.398],
      [0, 0.412, 4.084, 0.778, 0.72],
      [0, 0.913, 6.69, 0.496, 0.331],
      [0, 1.037, 7.24, 0.251, 0.072],
    ],
    (i, j, c, s) => (s < -0.18 ? 0xa3d9d6 : blend(0x087a86, 0x124168, s)),
    28,
  );
  eyes(a, 2.35, 0.018, -5.116, 0.174, 0x37afe7);
  for (const side of sides) {
    a.ball([side * 2.169, 1.031, 7.51], [2.73, 0.226, 1.21], 0x0c505f, [
      0.16,
      -side * 0.5,
      0.211 * side,
    ]);
    a.ball([side * 3.25, -0.43, -1.13], [0.845, 0.295, 3.6], 0x378690, [0.12, 0.62 * side, 0]);
    for (let i = 0; i < 7; i++)
      a.tube(
        [
          [side * 0.39, -1, -8.4],
          [side * (0.42 + i * 0.233), -(1.95 - i * 0.13), -7.25],
          [side * (0.58 + i * 0.285), -(2.47 - i * 0.19), -5.01],
          [side * (0.44 + i * 0.27), -(2.21 - i * 0.122), -2.05],
        ],
        0.041,
        0x598d99,
      );
    for (let i = 0; i < 21; i++) {
      const z = -5.8 + i * 0.411;
      a.ball(
        [side * (2 - 0.091 * z), 0.67 + 0.322 * Math.sin(i * 3.4), z],
        [0.087, 0.106, 0.133],
        0xc3eff1,
      );
    }
  }
  a.attach(whale, paint.porcelain);
  whale.scale.setScalar(1.26);
  return (r) => {
    const s = r.d - base;
    const d = base + 106 + s * 0.642;
    const { x, y } = landscape(run, d);
    const t = clamp((s - 102) / 201, 0, 1);
    whale.position.set(x - 20 + 8 * t, y - 10 + 20 * Math.sin(t * Math.PI), -d);
    whale.rotation.set(1.01 * Math.cos(t * Math.PI), 0.36, -0.38 - t * 0.86);
  };
}

export function* wildlife(scene) {
  const actions = [];
  if (['snow', 'falls', 'cloud', 'tide'].includes(scene.key)) actions.push(flock(scene));
  if (scene.key === 'cloud') actions.push(yield* eagle(scene));
  if (scene.key === 'meadow') {
    actions.push(dinosaur(scene, 99, -1, 1.22));
    yield;
    actions.push(dinosaur(scene, 214, 1, 1.18));
    yield;
    actions.push(tiger(scene));
  }
  if (scene.key === 'tide') actions.push(whale(scene));
  return actions;
}
