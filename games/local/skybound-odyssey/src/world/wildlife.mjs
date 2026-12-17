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
  // The camera comes down just behind the nape. Turn the collar from
  // ivory to chestnut in overlapping, swept-back rows of coverts.
  for (let row = 0; row < 3; row++) {
    for (let j = -7; j <= 7; j++) {
      const a = (j + row * 0.38) * 0.188;
      const k = Math.cos(a),
        side = Math.sin(a);
      const x = side * (1.84 + row * 0.28),
        y = 0.79 - row * 0.195 + k * (1.72 + row * 0.23);
      const hue = shade(
        [0xfff4d7, 0xffdc8d, 0xc1783b][row],
        0.85 + 0.108 * k + 0.065 * Math.cos(j * 13.1),
      );
      const z = -5.91 + row * 0.51;
      const tip = [x * 1.23, y - 0.25 + 0.141 * k, z + 1.47 + 0.15 * Math.cos(j * 3)];
      const root = [x * 0.83, y - 0.138, z - 0.39];
      const mid = [x, y + 0.062, z + 0.32];
      for (const sign of sides) {
        const p = [x + sign * 0.42 * k, y - sign * 0.432 * side, z + 0.37];
        body.face([root, p, mid], [hue, shade(hue, 0.83), shade(hue, 1.1)], sign > 0);
        body.face([mid, p, tip], [shade(hue, 1.1), shade(hue, 0.83), hue], sign > 0);
      }
    }
  }
  const plumage = (paint.plumage ??= paint.shader(`
    void main(){
      float strands=grit(vec2(tex.x*1.7+tex.y*.38,tex.y*.44));
      float barbs=grit(vec2(tex.x*11.6+tex.y*4.1,tex.y*1.74));
      vec3 c=lit(ink,normalize(N),.43)*(.76+.28*strands+.23*barbs);
      gl_FragColor=vec4(haze(c),1.);
    }`));
  body.attach(bird, plumage);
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
        const col = shade(gold, 0.79 + 0.13 * Math.cos(i * 3) + 0.14 * Math.sin(i * 0.83));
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
        a.rod(start, mid, 0.026, 0.031, j === 2 ? 0xc88749 : 0xa0714b, 4);
        a.rod(mid, end, 0.041, 0.003, j === 0 ? 0x976151 : 0xffcc7b, 4);
      }
    a.ball([side * 6, 0.77, -1.18], [6.78, 0.912, 2.37], 0x8f4a25, [
      0,
      -side * 0.024,
      0.046 * side,
    ]);
    wings.push(a.attach(bird, plumage));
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
// The courier meets this constellation over the aqueduct. Its ribbons and
// flukes share the spine's phase, so the light follows each tail stroke.
function starWhale({ group, base, paint }) {
  const whale = new T.Group(),
    shell = new Ink(),
    dust = new Ink();
  group.add(whale);
  const knots = [
    [-9.2, 0.13, 0.02, 0.04],
    [-8.91, 0.31, 1.06, 0.95],
    [-8.29, 0.43, 1.73, 1.47],
    [-7, 0.42, 2.15, 1.87],
    [-5, 0.34, 2.28, 2.12],
    [-3, 0.22, 2.18, 2.05],
    [-1, 0.04, 1.93, 1.74],
    [1, -0.07, 1.44, 1.36],
    [3, 0.13, 0.98, 0.82],
    [5, 0.56, 0.58, 0.49],
    [6.8, 0.94, 0.35, 0.27],
    [7.86, 1.16, 0.04, 0.04],
  ];
  const spine = new T.CatmullRomCurve3(knots.map(([z, y]) => V(0, y, z)));
  const sizes = new T.CatmullRomCurve3(knots.map(([z, , width, height]) => V(width, height, z)));
  const rows = Array.from({ length: 45 }, (_, i) => {
    const p = spine.getPoint(i / 44),
      r = sizes.getPoint(i / 44);
    return [0, p.y, p.z, r.x, r.y];
  });
  form(shell, rows, (i, j, c, s) => blend(0x674c97, 0xffbaa1, smooth(0.22, -0.58, s)), 36);
  const gold = 0xffeba5,
    light = 0xfffbd9;
  for (const side of sides) {
    const cheek = (i, u) => {
      const [, y, z, w, h] = rows[i];
      return [side * Math.cos(u) * (w + 0.025), y + Math.sin(u) * (h + 0.025), z];
    };
    for (let i = 0; i < 6; i++) {
      const line = rows
        .slice(2, 28)
        .map((_, k) =>
          cheek(k + 2, -0.15 - i * 0.175 * Math.sin(0.105 * k + 0.25) - 0.19 * Math.sin(0.102 * k)),
        );
      shell.tube(line, i === 0 ? 0.033 : 0.021, i === 0 ? light : gold, 34, 4);
    }
    for (let i = 0; i < 3; i++) {
      const line = rows
        .slice(10, 42)
        .map((_, k) => cheek(k + 10, 0.46 + 0.26 * i + 0.26 * Math.sin(k * 0.21 + i * 0.85)));
      shell.tube(line, 0.022, gold, 37, 4);
      for (let k = 1; k < 32; k += 5) shell.ball(line[k], [0.07, 0.09, 0.083], light);
    }
    const eye = cheek(15, -0.025);
    shell.ball(eye, [0.12, 0.181, 0.27], gold);
    shell.ball([eye[0] + side * 0.054, eye[1], eye[2]], [0.12, 0.136, 0.21], 0x131634);
    shell.ball(
      [eye[0] + side * 0.166, eye[1] + 0.034, eye[2] - 0.072],
      [0.04, 0.055, 0.066],
      light,
    );
    // Fins bend out of the frame. The near flipper and the fork in the
    // tail stay distinguishable even as the camera looks up from below.
    for (const fluke of [false, true]) {
      const ray = (t, v) => {
        const bell = Math.sin(t * Math.PI),
          sweep = t * (1 - t);
        const breadth = (fluke ? 0.36 : 0.24) * (1 - t) + bell * (fluke ? 1.28 : 1.05);
        const x = fluke ? t * 4.74 : 1.75 + 3.15 * t + bell * 0.68;
        const y = fluke
          ? 0.99 + 0.62 * t + 0.42 * t * t - 0.31 * bell
          : -0.36 - 2.94 * t - 0.53 * bell;
        const z = fluke ? 7.18 + t * 2.18 - 2.07 * sweep : -3.35 + 5.34 * t - 2.1 * sweep;
        return [
          side * (x - 0.26 * v * breadth),
          y + 0.34 * v * breadth + 0.21 * bell * (1 - v * v),
          z + v * breadth,
        ];
      };
      for (let k = 0; k < 18; k++) {
        const p = k / 18,
          q = (k + 1) / 18;
        for (let j = 0; j < 6; j++) {
          const a = j / 3 - 1,
            b = (j + 1) / 3 - 1;
          shell.face(
            [ray(p, a), ray(q, a), ray(q, b), ray(p, b)],
            [0x7c74bc, 0x936fa4, 0xe8a7a9, 0x978ccc],
            side < 0,
          );
        }
      }
      for (const v of [-1, -0.35, 0.45, 1]) {
        shell.tube(
          Array.from({ length: 18 }, (_, j) => ray(j / 17, v)),
          Math.abs(v) === 1 ? 0.047 : 0.019,
          gold,
          23,
          5,
        );
      }
    }
    // Scatter the trailing starlight in depth; these points also disappear
    // behind an arch or a fir, unlike a screen-space sparkle layer.
    for (let i = 0; i < 4; i++) {
      const thread = Array.from({ length: 25 }, (_, j) => {
        const t = j / 24;
        return [
          side * (0.23 + (1.2 + i * 0.65) * t + 0.62 * Math.sin(t * 6 + i) * t),
          1.12 + t * (1 + i * 0.55) * Math.sin(t * 5 + i * 0.72),
          6.9 + t * (9 + i * 1.79),
        ];
      });
      shell.tube(thread, 0.018 + i * 0.004, gold, 36, 4);
      for (let k = 1; k < 25; k += 3) {
        shell.ball(thread[k], [0.061, 0.08, 0.082], light);
        dust.point(...thread[k], gold, 0.51, k);
      }
    }
  }
  for (let i = 0; i < 160; i++) {
    const t = i / 160;
    dust.point(
      Math.sin(i * 14.2) * 2.7,
      Math.cos(3.739 * i) * (2.1 + t * 1.99) + 0.48,
      27 * t - 8,
      i % 4 ? 0xffddb4 : 0xfff7f1,
      i % 11 === 0 ? 1.78 : 0.39 + 0.26 * Math.sin(i),
      i * 0.94,
    );
  }
  const motion = `
    uniform float clock;
    vec3 stroke(vec3 p){
      float t=smoothstep(-5.,10.,p.z);
      p.y+=sin(p.z*.34-clock*2.1)*t*1.65+sin(clock*1.32+p.z*.27)*.38;
      p.x+=sin(p.z*.42-clock*1.8)*t*.43;
      return p;
    }`;
  const pearl = (paint.skyWhale ??= paint.shader(`
    varying vec3 surface;
    void main(){
      float edge=pow(1.-min(1.,abs(dot(normalize(N),normalize(E)))),1.38);
      float vein=sin(surface.z*.73+surface.x)*.54;
      vec2 flow=vec2(surface.z*.104,surface.y*.33+vein);
      float brush=grit(flow*.59+clock*.017)*.28+grit(flow*2.4)*.26;
      vec3 pastel=mix(vec3(.17,.21,.53),vec3(.86,.55,.73),ink.r*.68+brush*.48);
      vec3 sky=distant();
      vec3 color=mix(sky,pastel,.54)+vec3(.98,.69,.43)*(edge*.86+.24*brush);
      if(ink.g>.89)color=vec3(1.,.74,.4)+vec3(.21,.26,.42)*ink.b;
      else if(ink.r<.13)color=vec3(.13,.075,.25);
      gl_FragColor=vec4(color,1.);
    }`));
  if (!pearl.userData.swims) {
    pearl.userData.swims = true;
    pearl.vertexShader = pearl.vertexShader
      .replace(
        'void main(){',
        motion +
          ' varying vec3 surface; void main(){surface=position;vec3 localPoint=stroke(position);',
      )
      .replaceAll('vec4(position,1.)', 'vec4(localPoint,1.)');
  }
  shell.attach(whale, pearl);
  const sparks = (paint.whaleTrail ??= paint.shader(
    `
    varying vec4 ray;
    void main(){
      vec2 p=abs(gl_PointCoord-.5)*2.;
      float a=max(0.,1.-length(p));
      float crosshair=pow(max(0.,1.-min(p.x,p.y)*10.),2.)*a;
      gl_FragColor=vec4(ray.rgb,(a*a+crosshair)*ray.a);
    }`,
    {
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader:
        motion +
        `
      uniform vec2 viewport;
      attribute vec3 color;
      varying vec4 ray;
      void main(){
        vec4 p=modelViewMatrix*vec4(stroke(position),1.);
        gl_Position=projectionMatrix*p;
        float glow=.72+.28*sin(uv.y+clock*3.);
        gl_PointSize=clamp(uv.x*glow*viewport.y*2.34/max(-p.z,.01),1.,54.);
        ray=vec4(color,glow);
      }`,
    },
  ));
  const cloud = new T.BufferGeometry();
  cloud.setAttribute('position', new T.Float32BufferAttribute(dust.positions, 3));
  cloud.setAttribute('color', new T.Uint8BufferAttribute(dust.colors, 3, true));
  cloud.setAttribute('uv', new T.Float32BufferAttribute(dust.uvs, 2));
  whale.add(new T.Points(cloud, sparks));
  whale.scale.setScalar(2.68);
  return (r, dt, reduced) => {
    const s = r.d - base;
    whale.visible = s > -65 && s < 195;
    if (!whale.visible) return;
    const dive = smooth(93, 137, s);
    whale.position.set(
      92 - 0.51 * s - 0.0028 * s * s,
      -3.8 + 4.1 * Math.cos(s * 0.056) - 0.036 * s - dive * 5,
      -base - 134 - s * 0.52,
    );
    whale.rotation.set(
      0.105 + 0.12 * Math.cos(s * 0.071),
      1.23 + 0.16 * dive,
      (reduced ? 0.12 : 0.27) * Math.sin(s * 0.043),
    );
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
  if (scene.key === 'snow') actions.push(starWhale(scene));
  return actions;
}
