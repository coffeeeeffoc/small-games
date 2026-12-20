import {
  V,
  Surface,
  along,
  mul,
  unit,
  cross,
  dot,
  mix,
  rgb,
  smooth,
  random,
  turn,
} from './Geometry';

type BindMesh = {
  vertices: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  joints: Uint16Array;
  weights: Float32Array;
  indices16: Uint16Array;
};
function triple(a: Float32Array, i: number): V {
  return [a[i], a[i + 1], a[i + 2]];
}
const packed = (c: V) =>
  c.reduce((s, x) => s * 256 + Math.round(Math.max(0, Math.min(1, x)) * 255), 0);

// Retain coordinates on the resting body for the fur and barb shader. In
// particular, a feather's colour travels with its own wing and neck bones.
export function coat(kind: number, eye: V, nose: V, base: BindMesh) {
  const rng = random(679546 + kind);
  const count = base.vertices.length / 3;
  const chick = kind >= 5,
    bird = kind < 2 || chick,
    wool = kind === 2,
    horse = kind === 4;
  const budget = wool ? 7550 : chick ? 1350 : bird ? 3900 : horse ? 6030 : 0;
  const max = count + budget;
  const vertices = new Float32Array(max * 3),
    normals = new Float32Array(max * 3),
    colors = new Float32Array(max * 4),
    uvs = new Float32Array(max * 2),
    joints = new Uint16Array(max * 4),
    weights = new Float32Array(max * 4);
  const triangles: number[] = [];
  vertices.set(base.vertices);
  normals.set(base.normals);
  colors.set(base.colors);
  weights.set(base.weights);
  joints.set(base.joints);
  const write = (i: number, p: V, c: V) => {
    colors[i * 4] = p[0];
    colors[i * 4 + 1] = p[1];
    colors[i * 4 + 2] = packed(c);
    colors[i * 4 + 3] = Surface.Livestock;
    uvs[i * 2] = p[2];
    uvs[i * 2 + 1] = kind;
  };
  // Eye coordinates are measured on the actual skinned eye sphere. This
  // preserves the corneal highlight, pupil and iris when the lid closes.
  let radius = 0.0001;
  for (let i = 0; i < count; i++)
    if (colors[i * 4 + 3] === Surface.Iris)
      radius = Math.max(radius, Math.abs(vertices[3 * i + 1] - eye[1]));
  for (let i = 0; i < count; i++) {
    const material = colors[i * 4 + 3];
    if (material === Surface.Iris) {
      let x = Math.abs(vertices[3 * i]) - eye[0],
        z = vertices[3 * i + 2] - eye[2];
      if (chick) {
        x -= radius * 0.85;
        z -= radius * 0.25;
        vertices[i * 3] -= Math.sign(vertices[i * 3]) * (radius * 0.4 + x * 0.13);
        vertices[i * 3 + 1] -= (vertices[i * 3 + 1] - eye[1]) * 0.117;
        vertices[i * 3 + 2] -= z * 0.105;
      }
      uvs[2 * i] = (0.8 * z - 0.6 * x) / radius;
      uvs[2 * i + 1] = (vertices[i * 3 + 1] - eye[1]) / radius + 0.067;
      colors[4 * i + 2] = kind;
      continue;
    }
    if (material !== Surface.Livestock) {
      if (kind < 2 && material === Surface.Matte) {
        const p = triple(vertices, i * 3),
          c = triple(colors, i * 4);
        if (kind === 0 && c[0] > 0.41 && c[1] < 0.25 && p[1] > 0.379) {
          p[1] +=
            (0.009 + 0.004 * Math.sin(412 * p[2])) * smooth((p[1] - 0.447) / 0.024) -
            0.005 * smooth((0.409 - p[1]) / 0.021);
          p[0] *= 1.19;
          vertices.set(p, i * 3);
          colors.set(mix(c, rgb(0xdc3420), 0.33), i * 4);
        }
        if (kind === 1 && p[2] > 0.253 && p[1] > 0.413) {
          const f = smooth((p[2] - 0.253) / 0.032);
          p[1] += 0.185 * (p[1] - 0.444) * f;
          p[0] *= 1 + 0.157 * f;
          vertices.set(p, i * 3);
        }
      }
      continue;
    }
    const p = triple(vertices, i * 3);
    const [x, y, z] = p,
      width = Math.abs(x),
      baseColor = triple(colors, i * 4);
    // Slightly fuller ears with a warm inner surface. Keep the base fixed
    // at the poll so the ear flick still comes from the original joint.
    if (wool && width > 0.043 && y > 0.803 && z > 0.436 && z < 0.487) {
      const ear = smooth((width - 0.043) / 0.045);
      p[0] *= 1 + 0.618 * ear;
      p[1] -= 0.022 * ear;
      p[2] += 0.033 * ear;
      vertices.set(p, 3 * i);
    }
    let c = baseColor;
    const eyeR = chick ? 0.007 : bird ? 0.012 : wool ? 0.036 : 0.08;
    const socket = Math.hypot(width - eye[0], (y - eye[1]) * 1.26, z - eye[2]) / eyeR;
    c = mul(c, 0.64 + 0.36 * smooth(socket));
    if (kind === 0) {
      const collar = smooth((y - 0.255) / 0.12) * smooth((z - 0.069) / 0.095);
      c = mix(
        c,
        mul(rgb(0xe6a550), 0.63 + Math.max(0, base.normals[i * 3 + 1]) * 0.38),
        collar * 0.45 * (1 - smooth((y - 0.378) / 0.046)),
      );
      const face = smooth((y - 0.387) / 0.029) * smooth((z - 0.16) / 0.032);
      c = mix(c, mul(rgb(0xb0321a), 0.83 + 0.21 * baseColor[0]), face * 0.83);
      const rim = Math.hypot(y - 0.429, z - 0.1876);
      c = mix(c, rgb(0xe06631), 0.67 * (1 - smooth((rim - 0.006) / 0.004)));
      if (z < -0.085) c = mix(c, rgb(0x25282b), 0.76 * smooth((-z - 0.085) / 0.128));
    } else if (kind === 1 || wool) {
      const high = base.normals[i * 3 + 1];
      const shade = smooth((high + 0.61) / 1.36);
      c = [
        c[0] * (0.82 + 0.123 * shade),
        c[1] * (0.85 + 0.091 * shade),
        c[2] * (0.9 + 0.025 * shade),
      ];
      if (wool) {
        const muzzle = smooth((z - 0.533) / 0.065) * smooth((0.709 - y) / 0.044);
        c = mix(c, mul(rgb(0xac7566), 0.77 + 0.24 * shade), muzzle * 0.78);
        const lip = smooth((z - 0.582) / 0.012) * (1 - smooth(Math.abs(y - 0.644) / 0.0039));
        c = mul(c, 1 - 0.32 * lip);
      }
    } else if (horse && baseColor[0] > 0.196) {
      // Gentle variation across the shoulder, gaskins and barrel.
      const m = smooth((y - 0.38) / 0.92);
      c = [1.23 * c[0], 1.19 * c[1], 1.26 * c[2]];
      c = mul(c, 0.77 + 0.251 * m);
      const soft = smooth((z - 1.387) / 0.157) * smooth((1.84 - y) / 0.2);
      c = mix(c, mul(rgb(0x493531), 0.78 + 0.24 * base.normals[i * 3 + 1]), soft * 0.87);
      const star = Math.hypot(x * 1.48, (y - 1.994) * 0.91, z - 1.333);
      c = mix(c, rgb(0xe1d2b6), 0.89 * smooth((0.112 - star) / 0.049));
    }
    write(i, p, c);
  }
  let added = count;
  // Each raised lock or vane uses the four influences of its root vertex.
  // Allocate this limited extra geometry only once per species.
  function point(root: number, p: V, n: V, c: V) {
    const i = added++;
    vertices.set(p, 3 * i);
    normals.set(n, 3 * i);
    for (let k = 0; k < 4; k++) {
      weights[4 * i + k] = base.weights[4 * root + k];
      joints[4 * i + k] = base.joints[4 * root + k];
    }
    write(i, p, c);
    return i;
  }
  if (horse) {
    // Follow the poll-to-withers profile of this rig. Closely spaced
    // curved locks drape across the crest then taper down the near side.
    // Bind each to an existing mane root so neck rotations carry the hair.
    const crest = [1.711, 1.764, 1.864, 1.923, 2.012, 2.071, 2.119, 2.145, 2.184];
    const roots: number[] = [];
    for (let i = 0; i < count; i++) {
      if (
        base.colors[4 * i + 3] === Surface.Livestock &&
        base.colors[4 * i] < 0.222 &&
        Math.abs(vertices[3 * i]) < 0.092 &&
        vertices[3 * i + 1] > 1.59 &&
        vertices[3 * i + 2] < 1.158
      )
        roots.push(i);
    }
    for (let k = 0; roots.length && k < 136; k++) {
      const u = ((k + rng() * 0.64) * 8) / 136,
        j = Math.floor(u),
        z = 0.278 + u * 0.101;
      const height = crest[j] + (crest[j + 1] - crest[j]) * (u - j);
      let root = roots[0],
        min = Infinity;
      for (const i of roots) {
        const d = (vertices[i * 3 + 1] - height) ** 2 + 1.89 * (vertices[i * 3 + 2] - z) ** 2;
        if (d < min) {
          root = i;
          min = d;
        }
      }
      const rx = 0.258 - 0.035 * smooth((z - 0.71) / 0.39) + 0.023 * rng();
      const reach = 0.243 + 0.122 * rng() + 0.061 * Math.sin(u * 1.78);
      const phase = rng() * turn,
        twist = 0.014 * rng();
      const c = mul(rgb(k % 3 === 0 ? 0x382720 : 0x2c201d), 0.64 + 0.4 * rng());
      const span = 0.014 + 0.009 * rng();
      const raised = 0.026 + 0.028 * Math.cos(u * 8.47) + 0.012 * rng();
      for (let j = 0; j <= 12; j++) {
        const t = j / 12,
          theta = t * 1.796;
        const offset = Math.sin(Math.PI * t);
        const p: V = [
          -0.019 + rx * Math.sin(theta) + 0.007 * offset * Math.sin(phase + t * 5),
          height - 0.065 * (1 - smooth(t * 4.8)) + raised * offset - reach * t ** 2.71,
          z + offset * (0.015 * Math.sin(u * 5 + t * 3) + 0.5 * twist) - 0.084 * t * t,
        ];
        const n = unit([0.12 + 1.76 * t * t, 1 - t, -0.47 + 0.2 * t]);
        const width = span * (1 - 0.995 * t ** 3);
        for (let a = -1; a <= 1; a++) {
          const q = along(p, n, a === 0 ? 0.003 : -0.002);
          q[2] += a * width;
          const id = point(
            root,
            q,
            unit(along(n, [0, -0.11, 1], 0.36 * a)),
            mul(c, 1.03 - 0.19 * Math.abs(a) + 0.22 * t),
          );
          // Strand coordinates stay constant through the gait.
          colors[id * 4] = a;
          colors[id * 4 + 1] = t;
          uvs[id * 2] = phase;
          uvs[id * 2 + 1] = 4.25;
          if (j && a > -1) triangles.push(id - 4, id - 3, id - 1, id - 3, id, id - 1);
        }
      }
    }
  }
  const occupied = new Set<number>();
  for (let attempt = 0; attempt < count * 2 && added + 16 <= max; attempt++) {
    const i = Math.floor(rng() * count);
    if (base.colors[4 * i + 3] !== Surface.Livestock) continue;
    const root = triple(vertices, i * 3),
      n = unit(triple(normals, i * 3)),
      [x, y, z] = root;
    const ink = triple(base.colors, i * 4);
    if (bird && (y > eye[1] - (chick ? 0.012 : 0.042) || z > nose[2] * 0.799)) continue;
    if (wool && (z > 0.42 || y < 0.337 || (y < 0.42 && Math.abs(x) > 0.124))) continue;
    if (horse && (ink[0] > 0.231 || z > -0.805)) continue;
    const step = wool ? 0.039 : horse ? 0.032 : chick ? 0.005 : 0.016;
    const cell =
      Math.floor(x / step) * 1000000 + Math.floor(y / step) * 1000 + Math.floor(z / step);
    if (occupied.has(cell)) continue;
    occupied.add(cell);
    const axis = unit(cross(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      side = cross(n, axis);
    if (wool) {
      const r = 0.019 + 0.017 * rng(),
        h = r * (0.216 + 0.155 * rng());
      const c = mul(ink, 0.923 + 0.069 * rng());
      const mid = point(i, along(root, n, h), n, c);
      const start = added;
      for (let k = 0; k < 7; k++) {
        const a = (k * turn) / 7;
        const v = along(mul(axis, Math.cos(a)), side, Math.sin(a));
        const p = along(root, v, r * (0.83 + 0.32 * rng()));
        point(i, along(mix(root, p, 0.66), n, h * 0.684), unit(along(n, v, 0.303)), mul(c, 0.982));
        point(i, along(p, n, -0.006), unit(along(n, v, 0.581)), mul(c, 0.867));
      }
      for (let k = 0; k < 7; k++) {
        const j = start + 2 * k,
          q = start + 2 * ((k + 1) % 7);
        triangles.push(mid, j, q, j, j + 1, q, q, j + 1, q + 1);
      }
    } else {
      const wing = bird && Math.abs(x) > (chick ? 0.026 : 0.142);
      const neck = z > (chick ? 0.016 : 0.099);
      const aim: V = horse
        ? [0.13 * Math.sign(x), -1, -0.24]
        : wing
          ? [Math.sign(x) * 0.63, -0.185, -1]
          : neck
            ? [x * 0.7, -1, -0.42]
            : [x, -0.226, -1];
      const dir = unit(along(aim, n, -dot(aim, n))),
        across = unit(cross(dir, n));
      const size = horse
        ? 0.053 + rng() * 0.09
        : chick
          ? 0.006 + rng() * 0.006
          : 0.017 + rng() * 0.021;
      const h = horse ? 0.004 : size * 0.166,
        span = horse ? 0.0022 : size * (wing ? 0.234 : 0.273);
      let c = mul(ink, 0.893 + 0.11 * rng());
      if (kind === 0 && z < -0.115) c = mix(c, rgb(0x242d2e), 0.71);
      const first = point(i, along(along(root, dir, -size * 0.25), n, -h * 0.63), n, mul(c, 0.826));
      const high = along(along(root, dir, size * 0.27), n, h);
      point(i, high, n, mul(c, 1.081));
      for (const sign of [-1, 1]) {
        const normal = unit(along(n, across, 0.229 * sign));
        point(i, along(along(high, across, sign * span), n, -h * 0.68), normal, mul(c, 0.94));
        point(
          i,
          along(along(high, across, sign * span * 0.62), dir, size * 0.47),
          normal,
          mul(c, 0.963),
        );
      }
      point(i, along(along(high, dir, size * 0.71), n, -h * 0.49), n, mul(c, 1.045));
      for (const id of [first + 2, first + 4])
        triangles.push(first, id, first + 1, id, id + 1, first + 1, first + 1, id + 1, first + 6);
    }
  }
  const indices16 = new Uint16Array(base.indices16.length + triangles.length);
  indices16.set(base.indices16);
  indices16.set(triangles, base.indices16.length);
  return {
    vertices: vertices.subarray(0, added * 3),
    normals: normals.subarray(0, added * 3),
    colors: colors.subarray(0, added * 4),
    uvs: uvs.subarray(0, added * 2),
    joints: joints.subarray(0, added * 4),
    weights: weights.subarray(0, added * 4),
    indices16,
  };
}
