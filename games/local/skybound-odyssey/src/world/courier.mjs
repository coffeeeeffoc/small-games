import * as T from 'three';
import { Ink, V, TAU, shade } from './ink.mjs';
import { clamp, mix } from '../content.mjs';

const navy = 0x293458,
  leather = 0x733e2b,
  brass = 0xffb14f,
  gold = 0xffda83,
  red = 0xea3321;
const pair = [-1, 1];
const colors = {
  fox: [0xec3221, 0xe92c19, 0xffcd44, 0x16848c],
  hare: [0xfffafa, 0x345dbc, 0x9fedff, 0xaddaff],
  deer: [0x11534b, 0x228668, 0xff8518, 0xffb538],
  cat: [0x512098, 0x7737c2, 0xff57b3, 0xa049eb],
};
function dye(ink, color) {
  for (let i = 0; i < ink.colors.length; i += 3) {
    const r = ink.colors[i],
      g = ink.colors[i + 1],
      b = ink.colors[i + 2];
    if (r < g * 2.8 || r < 100 || b > 100) continue;
    const c = shade(color, (r + g * 0.15) / 249);
    ink.colors[i] = c >> 16;
    ink.colors[i + 1] = (c >> 8) & 255;
    ink.colors[i + 2] = c & 255;
  }
}
function crown(a, hero, helmet) {
  if (helmet) {
    a.ring([0, 0.69, -0.01], 0.391, 0.037, gold, [1.57, 0, 0], 32);
    a.ball([0, 0.73, 0.379], [0.088, 0.109, 0.056], 0x7decff);
    for (const side of pair)
      for (let i = 0; i < 3; i++)
        a.ball(
          [side * (0.306 + i * 0.053), 0.76 - i * 0.027, 0.24 - i * 0.04],
          [0.045, 0.153 - i * 0.019, 0.049],
          i === 2 ? brass : 0xfff7dc,
          [0.31, 0, -side * 0.78],
        );
  }
  if (hero === 'hare') {
    for (const s of pair) {
      const angle = [0.64, 0, -s * 0.38];
      a.ball([s * 0.265, 1.019, 0.236], [0.113, 0.469, 0.098], 0xffffed, angle);
      a.ball([s * 0.26, 1.025, 0.296], [0.055, 0.328, 0.079], 0xffacc3, angle);
    }
  } else if (hero === 'deer') {
    for (const s of pair) {
      const points = [
        [0.154 * s, 0.82, 0.04],
        [0.298 * s, 1.033, 0],
        [0.502 * s, 1.16, 0.115],
        [0.531 * s, 1.32, 0.18],
      ];
      for (let i = 0; i < 3; i++) {
        a.rod(points[i], points[i + 1], 0.056 - i * 0.011, 0.047 - i * 0.015, gold, 9);
        if (i)
          a.rod(
            points[i],
            [points[i][0] - s * 0.099, points[i][1] + 0.168, points[i][2]],
            0.041,
            0.009,
            brass,
            9,
          );
      }
      a.ball([0.354 * s, 0.79, 0.06], [0.21, 0.083, 0.088], 0x109769, [0, 0, s * 0.4]);
    }
  } else if (hero === 'cat') {
    a.ring([0.053, 0.742, 0.317], 0.126, 0.025, brass, [-0.37, 0, 2.32], 24, 4.3);
    a.ball([0.074, 0.743, 0.35], [0.026, 0.045, 0.023], gold);
  }
}
function hood(a, hero) {
  // Hood gathered at the nape, with a stitched raised seam and two dark-tipped ears.
  a.loft(
    [
      [0, 0.39, 0.03, 0.21, 0.17, 0x922127],
      [0, 0.46, 0.025, 0.34, 0.33, 0xc52425],
      [0, 0.59, -0.01, 0.405, 0.38, 0xf34821],
      [0, 0.73, -0.03, 0.375, 0.34, 0xf73821],
      [0, 0.84, -0.02, 0.31, 0.31, 0xe42415],
      [0, 0.93, -0.02, 0.205, 0.21, 0xfc4221],
      [0, 0.971, -0.04, 0.002, 0.002, 0xff6d2b],
    ],
    36,
    0.045,
  );
  for (const side of pair) {
    if (hero === 'fox' || hero === 'cat')
      a.loft(
        [
          [0.2 * side, 0.754, -0.005, 0.17, 0.16, 0xb0191d],
          [0.244 * side, 0.859, 0.012, 0.142, 0.117, 0xf13b1d],
          [0.3 * side, 1.015, 0.035, 0.079, 0.064, 0xff5e22],
          [0.321 * side, 1.05, 0.046, 0.058, 0.047, 0x762129],
          [0.354 * side, 1.139, 0.062, 0.005, 0.005, 0x321732],
        ],
        16,
      );
    a.tube(
      [
        [side * 0.17, 0.87, 0.231],
        [side * 0.246, 0.835, 0.216],
        [side * 0.34, 0.735, 0.129],
        [side * 0.383, 0.585, 0.023],
      ],
      0.008,
      0xab151c,
    );
    if (hero === 'fox' || hero === 'cat')
      a.tube(
        [
          [side * 0.225, 0.882, 0.126],
          [side * 0.283, 0.993, 0.113],
          [side * 0.338, 1.096, 0.091],
        ],
        0.008,
        0xff9950,
      );
  }
  a.tube(
    [
      [0, 0.455, 0.353],
      [0, 0.63, 0.377],
      [0, 0.87, 0.26],
      [0, 0.958, 0.078],
      [0, 0.967, -0.063],
    ],
    0.008,
    0xb72120,
  );
  a.tube(
    [
      [0.015, 0.46, 0.348],
      [0.015, 0.636, 0.371],
      [0.015, 0.87, 0.265],
      [0.015, 0.964, 0.078],
    ],
    0.005,
    0xff8359,
  );
  // Two crescent seams gather the fabric above the scarf.
  for (const side of pair) {
    const lower = [
      [0.022 * side, 0.486, 0.362],
      [0.105 * side, 0.501, 0.349],
      [0.217 * side, 0.536, 0.289],
      [0.308 * side, 0.587, 0.239],
      [0.36 * side, 0.638, 0.139],
    ];
    a.tube(lower, 0.008, 0xa01720, 20, 5);
    for (let j = 0; j < 4; j++) {
      const start = V(...lower[j]),
        end = V(...lower[j + 1]);
      for (const f of [0.1, 0.63]) {
        const p = start.clone().lerp(end, f),
          q = start.clone().lerp(end, f + 0.21);
        p.y += 0.016;
        q.y += 0.016;
        p.z += 0.01;
        q.z += 0.01;
        a.rod(p.toArray(), q.toArray(), 0.005, 0.005, 0xff9e58, 4);
      }
    }
  }
  // Collar
  a.loft(
    [
      [0, 0.304, 0, 0.235, 0.228, 0xb04119],
      [0, 0.353, 0.02, 0.33, 0.29, 0xffac26],
      [0, 0.393, 0.016, 0.324, 0.279, gold],
      [0, 0.448, 0, 0.295, 0.257, 0xffb627],
      [0, 0.49, 0.01, 0.26, 0.26, 0xffe897],
    ],
    32,
    0.043,
  );
}
function backpack(a) {
  for (const side of pair) {
    a.tube(
      [
        [0.15 * side, 0.294, 0.01],
        [0.21 * side, 0.252, 0.123],
        [0.22 * side, 0.195, 0.206],
        [0.188 * side, 0.073, 0.216],
        [0.156 * side, -0.069, 0.188],
      ],
      0.032,
      leather,
    );
    a.box([side * 0.189, 0.1, 0.247], [0.059, 0.08, 0.02], gold);
  }
  a.loft(
    [
      [0, -0.131, 0.222, 0.132, 0.094, 0x412334],
      [0, -0.086, 0.23, 0.222, 0.127, 0x6f3d2a],
      [0, 0.142, 0.223, 0.204, 0.135, 0xad5d2a],
      [0, 0.196, 0.215, 0.183, 0.105, 0xe88f3e],
      [0, 0.227, 0.202, 0.01, 0.01, 0x704130],
    ],
    16,
  );
  a.box([0, 0.12, 0.342], [0.338, 0.134, 0.041], 0x8b4423, [0.11, 0, 0]);
  a.box([0, 0.052, 0.342], [0.333, 0.011, 0.049], gold);
  a.box([0, 0.085, 0.368], [0.046, 0.239, 0.015], leather);
  a.box([0, 0.074, 0.386], [0.061, 0.054, 0.018], brass);
  a.box([0, 0.074, 0.397], [0.033, 0.029, 0.015], leather);
  a.rod([0, -0.041, 0.352], [0, -0.041, 0.408], 0.13, 0.13, 0xae5d1b, 32);
  a.rod([0, -0.041, 0.409], [0, -0.041, 0.413], 0.11, 0.11, 0xffedc5, 32);
  a.ring([0, -0.041, 0.412], 0.119, 0.011, brass);
  for (let i = 0; i < 8; i++) {
    const angle = (i * TAU) / 8;
    a.box(
      [0.092 * Math.cos(angle), -0.041 + 0.092 * Math.sin(angle), 0.417],
      [0.021, 0.006, 0.004],
      leather,
      [0, 0, angle],
    );
  }
  for (const side of pair)
    a.rod(
      [0, -0.041, 0.419],
      [side * 0.036, side * 0.084 - 0.041, 0.419],
      0.027,
      0.001,
      side < 0 ? 0x2a335e : 0xf23c26,
      4,
    );
  a.ball([0, -0.041, 0.432], [0.018, 0.018, 0.018], gold);
  for (const s of pair) {
    const strap = [
      [s * 0.135, 0.18, 0.283],
      [s * 0.155, 0.162, 0.36],
      [s * 0.14, 0.034, 0.363],
      [s * 0.119, -0.083, 0.321],
    ];
    a.tube(strap, 0.02, 0x593338, 10, 6);
    a.rod(strap[1], [s * 0.128, 0.09, 0.371], 0.019, 0.016, 0xc46b31);
    a.ball([s * 0.143, 0.107, 0.379], [0.016, 0.017, 0.008], gold);
    a.tube(
      [
        [s * 0.023, 0.047, 0.369],
        [s * 0.096, 0.049, 0.38],
        [s * 0.168, 0.064, 0.367],
      ],
      0.007,
      brass,
      8,
      5,
    );
    for (let i = 0; i < 5; i++)
      a.rod(
        [s * 0.074, 0.152 - i * 0.019, 0.367],
        [s * 0.074, 0.14 - i * 0.019, 0.367],
        0.004,
        0.004,
        gold,
        4,
      );
    a.ball([s * 0.201, 0.042, 0.236], [0.052, 0.105, 0.074], 0x5d3040);
    a.box([s * 0.206, 0.069, 0.293], [0.072, 0.036, 0.044], 0xa9572c);
  }
}
function body(group, material, { hero, helmet, bracer }) {
  const a = new Ink();
  a.loft(
    [
      [0, -0.29, 0, 0.27, 0.217, 0x101936],
      [0, -0.264, 0, 0.301, 0.221, brass],
      [0, -0.247, 0, 0.316, 0.229, navy],
      [0, -0.117, 0, 0.227, 0.178, 0x273257],
      [0, -0.08, 0, 0.212, 0.184, leather],
      [0, -0.025, 0, 0.212, 0.17, 0x41263a],
      [0, 0.01, 0, 0.23, 0.176, 0xa71b26],
      [0, 0.245, 0, 0.32, 0.175, red],
      [0, 0.349, 0, 0.18, 0.16, 0xed381f],
    ],
    22,
    0.04,
  );
  hood(a, hero);
  if (hero !== 'fox') dye(a, colors[hero][0]);
  backpack(a);
  // The knot sits under the collar. Keep the gold hardware separate from
  // the coat dye: the four palettes must all read in cool morning shadows.
  const ribbon = colors[hero][2];
  a.ball([-0.207, 0.391, 0.204], [0.132, 0.097, 0.09], shade(ribbon, 0.87), [0.45, 0.27, 0.4]);
  for (const side of pair) {
    const points = Array.from({ length: 8 }, (_, j) => {
      const t = j / 7;
      return [
        side * (0.292 - t * 0.117),
        0.373 + t * 0.024 + 0.073 * Math.sin(t * Math.PI),
        0.142 + 0.146 * t,
      ];
    });
    a.tube(points, 0.022, ribbon);
  }
  crown(a, hero, helmet);
  const chest = a.attach(group, material);
  const arms = pair.map((side) => {
    const b = new Ink(),
      elbow = [0.26 * side, -0.177, 0.077],
      hand = [0.478 * side, -0.31, -0.066];
    b.ball([0, 0, 0], [0.125, 0.128, 0.125], red);
    b.rod([0, 0, 0], elbow, 0.12, 0.09, red, 14);
    b.ball(elbow, [0.093, 0.097, 0.094], 0xb52322);
    b.rod(elbow, hand, 0.078, 0.057, navy, 12);
    for (const t of [0.06, 0.12, 0.77, 0.84]) {
      const a = V(...elbow).lerp(V(...hand), t),
        d = V(...elbow).lerp(V(...hand), t + 0.045);
      const s = t > 0.65 ? 0.069 : 0.093;
      b.rod(a.toArray(), d.toArray(), s, s, brass);
    }
    b.ball(hand, [0.082, 0.065, 0.058], 0x391f2a);
    for (let j = 0; j < 4; j++) {
      const c = [hand[0] + 0.072 * side, hand[1] - 0.042, hand[2] + (j - 1.4) * 0.029];
      b.rod(c, [c[0] + (0.063 - 0.006 * j) * side, c[1] - 0.061, c[2]], 0.017, 0.011, leather);
    }
    b.rod(
      [hand[0], hand[1] - 0.015, hand[2] - 0.024],
      [hand[0] + 0.025 * side, hand[1] - 0.07, hand[2] - 0.087],
      0.032,
      0.017,
      leather,
    );
    if (hero !== 'fox') dye(b, colors[hero][1]);
    const origin = V(0, 0, 0),
      hem = V(...elbow);
    for (const f of [0.33, 0.52, 0.72, 0.89]) {
      b.rod(
        origin.clone().lerp(hem, f).toArray(),
        origin
          .clone()
          .lerp(hem, f + 0.066)
          .toArray(),
        0.132 - 0.028 * f,
        0.122 - 0.021 * f,
        f > 0.83 ? gold : shade(colors[hero][1], 1.064 - f * 0.23),
        12,
      );
    }
    b.rod(
      V(...elbow)
        .lerp(V(...hand), 0.88)
        .toArray(),
      hand,
      0.078,
      0.069,
      leather,
      11,
    );
    if (bracer) {
      b.rod(elbow, hand, 0.097, 0.067, 0x15858d, 12);
      b.rod(
        elbow,
        V(...elbow)
          .lerp(V(...hand), 0.22)
          .toArray(),
        0.103,
        0.105,
        gold,
        12,
      );
      b.ball(
        V(...elbow)
          .lerp(V(...hand), 0.47)
          .toArray(),
        [0.071, 0.092, 0.092],
        brass,
      );
    }
    const arm = b.attach(chest, material);
    arm.position.set(0.246 * side, 0.224, 0);
    return arm;
  });
  return { chest, arms };
}
function boots(group, material) {
  return pair.map((side) => {
    const a = new Ink(),
      shoe = [0.065, 0.106, side * 0.393];
    a.ball([0, 0.12, 0], [0.12, 0.093, 0.18], 0x3f232b);
    a.ball([-0.052, 0.068, 0], [0.203, 0.053, 0.116], 0x1a1930);
    a.ball([-0.066, 0.096, 0], [0.19, 0.031, 0.115], brass);
    a.ball([-0.096, 0.14, 0], [0.153, 0.079, 0.111], leather);
    a.rod([0, 0.112, 0], [0, 0.302, 0], 0.119, 0.129, leather, 12);
    a.rod([0, 0.242, 0], [0, 0.273, 0], 0.131, 0.134, gold, 12);
    a.box([-0.009, 0.254, 0.132], [0.068, 0.058, 0.023], 0xdc853c);
    const boot = a.attach(group, material);
    boot.position.set(shoe[0], 0.035, shoe[2]);
    boot.rotation.y = -side * 0.25;
    const parts = [0, 1].map((k) => {
      const b = new Ink();
      b.loft(
        [
          [0, 0, 0, 0.106, 0.107, navy],
          [0, 0.14, 0, 0.145, 0.129, 0x3b4565],
          [0, 0.34, 0, 0.126, 0.128, 0x1e2547],
          [0, 0.66, 0, 0.148, 0.142, 0x303654],
          [0, 0.85, 0, 0.145, 0.137, 0x3b4367],
          [0, 1, 0, k ? 0.118 : 0.15, 0.12, navy],
        ],
        14,
        0.04,
      );
      return b.attach(group, material);
    });
    const knee = new Ink();
    knee.ball([0, 0, 0], [0.143, 0.169, 0.153], navy);
    const joint = knee.attach(group, material);
    return (height, shift) => {
      const pivot = V(-0.18 - 0.26 * (0.75 - height), 0.494 + (height - 0.7) * 0.58, side * 0.391);
      joint.position.copy(pivot);
      const points = [V(0.069, 0.274, shoe[2]), pivot, V(shift, height, side * 0.113)];
      for (let i = 0; i < 2; i++) {
        const axis = points[i + 1].clone().sub(points[i]);
        parts[i].position.copy(points[i]);
        parts[i].scale.y = axis.length();
        parts[i].quaternion.setFromUnitVectors(V(0, 1, 0), axis.normalize());
      }
    };
  });
}

function deck(group, material, finish) {
  const a = new Ink(),
    edge = [];
  const N = 42;
  for (let i = 0; i <= N; i++) {
    const theta = (i * TAU) / N,
      x = 0.367 * Math.cos(theta),
      z = 1.238 * Math.sin(theta);
    const y = 0.151 * Math.pow(z / 1.24, 6);
    edge.push([x, y, z]);
    a.point(x, y, z, gold);
    a.point(0.945 * x, y + 0.008, 0.965 * z, 0xffecaa);
    a.point(0.89 * x, y + 0.011, 0.93 * z, finish);
    a.point(0, 0.013, 0, shade(finish, 0.62));
    a.point(x, y - 0.067, z, 0xb36119, 0, 0, x, 0, z / 3);
    a.point(x * 0.95, y - 0.111, z * 0.99, shade(finish, 0.8), 0, 0, 0, -1, 0);
    a.point(0, -0.09, 0, 0x44b9b6, 0, 0, 0, -1, 0);
    if (i)
      for (const [j, k] of [
        [0, 1],
        [1, 2],
        [2, 3],
        [0, 4],
        [4, 5],
        [5, 6],
      ]) {
        const v = (i - 1) * 7;
        a.quad(v + j, v + k, v + 7 + k, v + 7 + j);
      }
  }
  a.tube(edge, 0.015, gold, 58);
  for (const side of pair) {
    const swirl = Array.from({ length: 22 }, (_, i) => {
      const u = i / 21,
        angle = u * TAU * 1.25,
        r = (1 - u) * 0.16,
        z = (0.827 + Math.sin(angle) * r) * side;
      return [Math.cos(angle) * r, 0.041 + 0.161 * (z / 1.24) ** 6, z];
    });
    a.tube(swirl, 0.014, gold, 27);
    a.tube(
      [
        [0.28 * side, 0.042, 0.51],
        [0.18 * side, 0.065, 0.81],
        [0.07 * side, 0.129, 1.074],
      ],
      0.012,
      brass,
    );
  }
  a.attach(group, material);
}
function gullWing(group, material, side) {
  const a = new Ink();
  for (let i = 0; i < 7; i++) {
    const t = i / 7,
      root = [0.18 * side, 0.035, -0.62 + t * 0.84];
    const tip = [side * (2.5 - t * 1.32), 0.397 - t * 0.34, 0.58 + t * 0.82];
    const edge = [tip[0] - 0.38 * side, tip[1] - 0.06, tip[2] + 0.141];
    const rib = [root[0], root[1], root[2] + 0.49];
    const m = V(...root)
        .lerp(V(...tip), 0.63)
        .toArray(),
      n = V(...rib)
        .lerp(V(...edge), 0.63)
        .toArray();
    const mid = [m[0], m[1] + 0.05, m[2] + 0.04];
    a.face([root, mid, n, rib], [0x13758e, 0x32c2c4, 0xffebaf, 0x14506b], side < 0);
    a.face([mid, tip, edge, n], [0x2196ab, 0xfff1ba, 0xffc05d, 0x22c7c2], side < 0);
    a.rod(root, tip, 0.026, 0.011, brass, 6);
    a.rod(tip, edge, 0.027, 0.009, gold, 5);
  }
  a.tube(
    [
      [0.15 * side, 0.05, -0.81],
      [0.77 * side, 0.21, -0.57],
      [1.66 * side, 0.341, -0.06],
      [2.5 * side, 0.397, 0.58],
    ],
    0.039,
    gold,
  );
  a.face(
    [
      [0.15 * side, 0.05, -0.81],
      [0.77 * side, 0.21, -0.57],
      [1.66 * side, 0.341, -0.06],
      [2.5 * side, 0.397, 0.58],
      [0.18 * side, 0.035, -0.48],
    ],
    0xffda8e,
  );
  return a.attach(group, material);
}

// Keep the gilding in cloth coordinates. The compass and seams move and
// foreshorten with the fabric, including on the far side of a fold.
function fabric(paints) {
  return paints.shader(`
    float stitch(float dist,float width) {
      float aa=max(fwidth(dist)*.68,.0015);
      return 1.-smoothstep(width-aa,width+aa,abs(dist));
    }
    void main() {
      bool scarf=tex.x>1.5;
      float u=tex.x-(scarf?2.:0.), v=tex.y;
      float edge=min(min(v,1.-v),1.-u);
      vec3 n=normalize(N);
      n*=dot(n,E)<0.?-1.:1.;
      float thread=grit(tex*vec2(2.3,2.1));
      float sheen=pow(max(0.,dot(n,normalize(vec3(.31,.81,.41)))),8.);
      float outline=stitch(edge-.029,.012)+.81*stitch(edge-.073,.005);
      vec3 baseInk=ink*(.82+thread*.32+sheen*.14);
      if(scarf){
        float wind=v-.5-.22*sin(u*10.-.82);
        float curl=stitch(wind,.024)+stitch(wind-.094,.012);
        outline+=curl*.7+.46*stitch(abs(v-.5)-.325,.017);
        float star=abs(fract(u*3.+.2)-.5)*4.4;
        outline+=stitch(min(star,abs(wind))+.39*max(star,abs(wind)),.107);
        baseInk*=.68+.33*pow(abs(sin(u*6.4+v*.81)),.62);
        baseInk=mix(baseInk,vec3(1.,.89,.46),.21*smoothstep(.32,.97,u));
      } else {
        vec2 p=vec2(abs(v-.5), (u-.664)*1.27);
        float radius=length(p);
        for(int i=0;i<2;i++){
          vec2 curl=p-vec2(.274,-.181+.333*float(i));
          float a=atan(curl.y,curl.x+.00001);
          float r=length(curl);
          float swirl=stitch(r-.071-.010*a,.008)*(1.-smoothstep(.12,.15,r));
          outline+=swirl+.71*stitch(r-.034,.008);
        }
        float border=stitch(radius-.17,.009)+stitch(radius-.202,.004);
        float star=min(p.x,abs(p.y))+.283*max(p.x,abs(p.y));
        float points=stitch(star,.058);
        vec2 side=p-vec2(.293,.006);
        float feather=stitch(side.y+.11*cos(side.x*11.+.58),.018)*smoothstep(.16,.265,p.x)*(1.-smoothstep(.33,.407,p.x));
        feather+=stitch(side.y+.11*cos(side.x*11.+.58)-.061,.01)*smoothstep(.17,.256,p.x)*(1.-smoothstep(.27,.39,p.x));
        outline+=max(border,points)+feather;
        float grain=stitch(abs(v-.5)-.396,.011)*smoothstep(.24,.50,sin(u*112.));
        outline+=grain;
        baseInk*=.86+.14*smoothstep(.12,.75,u);
      }
      vec3 metallic=mix(vec3(.99,.56,.16),vec3(1.,.945,.61),clamp(sheen+thread*.96,0.,1.));
      vec3 silk=lit(baseInk,n,.58);
      float edgeLight=pow(1.-min(1.,abs(dot(n,normalize(E)))),2.);
      silk+=vec3(.32,.124,.07)*edgeLight;
      if(scarf) silk+=vec3(.16,.105,.038)+vec3(.16,.121,.06)*smoothstep(.3,.95,u);
      vec3 c=mix(silk,metallic,clamp(outline,0.,1.));
      gl_FragColor=vec4(c,1.);
    }`);
}

function silk(group, material, scarf, dyeColor) {
  const a = new Ink(),
    steps = 28,
    strips = 14;
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= strips; j++) {
      const k = i * (strips + 1) + j;
      const c = shade(dyeColor, j < 4 ? 0.8 : 1);
      a.point(
        0,
        0,
        0,
        shade(c, 0.94 + 0.08 * Math.cos(j * 1.1 + i * 0.23)),
        i / steps + (scarf ? 2 : 0),
        j / strips,
      );
      if (i && j) a.quad(k - strips - 2, k - 1, k, k - strips - 1);
    }
  }
  const mesh = a.attach(group, material);
  mesh.frustumCulled = false;
  const p = mesh.geometry.attributes.position;
  p.setUsage(T.DynamicDrawUsage);
  return (t, lean, distance, air, thrust) => {
    for (let i = 0; i <= steps; i++) {
      const w = i / steps,
        amplitude = Math.min(1, w * 4);
      // Distance integrates speed, so braking never resets the wave phase.
      const phase = w * (scarf ? 7 : 5.4) - t * 3.7 - distance * 0.079;
      const gust = Math.sin(phase * 0.41 + t * 0.84) + 0.48 * Math.cos(t * 2.31 - distance * 0.017);
      const sideWind = (0.083 * Math.sin(phase) + 0.11 * gust) * amplitude;
      const x = (scarf ? -0.203 : 0.02) + w * ((scarf ? -1.82 : 0.315) - lean * 0.65) + sideWind;
      const y =
        (scarf ? 0.401 : -0.135) +
        w * (scarf ? 0.144 + air * 0.34 : -0.261 + air * 0.14) +
        (Math.sin(phase - 1.6) * (scarf ? 0.187 : 0.078) + gust * 0.065) * amplitude;
      const z = (scarf ? 0.204 : 0.13) + w * ((scarf ? 0.924 : 1.12) + thrust * 0.29);
      const width =
        (scarf ? 0.212 + 0.037 * Math.sin(phase) : 0.463 + w * 0.453) * (1 - 0.12 * w ** 10);
      const twist = (scarf ? 0.78 : 0.25) + 0.52 * Math.sin(phase * 0.81) * w + lean * 0.2;
      for (let j = 0; j <= strips; j++) {
        const v = j / strips - 0.5;
        const fold = Math.sin(v * 6 + phase) * 0.037 + 0.013 * Math.sin(v * 13 + phase * 1.6);
        const notch = w ** 7 * (1 - Math.abs(v) * 2);
        p.setXYZ(
          i * (strips + 1) + j,
          x + v * width * Math.cos(twist) + (scarf ? 0.16 * notch : 0),
          y + fold + v * width * Math.sin(twist) + 0.04 * notch,
          z + v * width * (scarf ? 0.39 : 0.09) - (scarf ? 0.045 : 0.14) * notch,
        );
      }
    }
    p.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  };
}

export function courier(paints, stats = { hero: 'fox' }, style = {}) {
  const root = new T.Group(),
    board = new T.Group();
  root.add(board);
  const mat = (paints.garment ??= paints.shader(`
    void main(){
      vec3 n=normalize(N);
      float fleck=grit(tex*vec2(3.1,2.1));
      float brush=grit(tex*vec2(9.4,3.8));
      vec3 color=lit(ink,n,.61)*(.79+.31*fleck+.126*brush);
      float gloss=pow(max(0.,dot(reflect(normalize(-E),n),normalize(vec3(.7,.74,.22)))),18.);
      float rim=pow(max(0.,1.-abs(dot(normalize(E),n))),2.7);
      color+=vec3(1.,.74,.4)*gloss*(.177+.26*ink.g);
      color+=vec3(.65,.29,.094)*rim*smoothstep(-.65,.69,dot(n,vec3(.73,.68,-.24)));
      color*=.948+.11*smoothstep(-.4,.55,n.y);
      gl_FragColor=vec4(haze(color),1.);
    }`));
  const palette = colors[stats.hero];
  deck(board, mat, style.皮肤 ? 0xf7f6dd : palette[3]);
  const legs = boots(board, mat);
  const { chest, arms } = body(board, mat, stats);
  const cloth = (paints.cloth ??= fabric(paints));
  const tail = silk(chest, cloth, false, style.皮肤 ? 0x90bced : palette[1]),
    scarf = silk(chest, cloth, true, palette[2]);
  const wings = pair.map((side) => gullWing(root, mat, side));
  const halo = new Ink();
  halo.ring([0, 0, 0], 1.03, 0.017, 0xffe882, [0.45, 0, 0], 48, TAU * 0.83);
  halo.ring([0, 0, 0], 0.92, 0.009, 0xb9fff3, [0.42, 0, 0], 44, TAU * 0.68);
  for (let i = 0; i < 10; i++) {
    const t = i * TAU * 0.099;
    halo.ball([Math.cos(t), Math.sin(t) * 0.92, Math.sin(t) * 0.42], [0.043, 0.073, 0.024], gold);
  }
  const guard = halo.attach(root, paints.clear);
  guard.position.set(0, 0.78, 0);
  function pose(
    { time, d, vx, braking, hit, phase, ward, air: jumping },
    wing,
    jump,
    landing,
    reduced,
  ) {
    guard.visible = !!phase || !!ward;
    guard.rotation.z = reduced ? 0 : time * 2;
    if (jumping || phase) wing = Math.max(wing, clamp(jump * 0.25, 0, phase ? 1 : 0.42));
    const lean = clamp(vx / 10, -1, 1),
      air = clamp(jump / 3, 0, 1);
    const bounce = reduced ? 0 : Math.sin(time * 5.2) * 0.018;
    const height =
      0.69 +
      bounce +
      wing * 0.045 -
      air * 0.108 -
      landing * 0.164 +
      (braking ? 0.079 : 0) -
      Math.abs(lean) * 0.088;
    const shift = 0.1 + lean * 0.118;
    board.rotation.set(
      0.022 + air * 0.076,
      mix(-0.412, -0.09, wing) - lean * 0.19,
      -lean * 0.206 + air * 0.108,
    );
    chest.position.set(shift, height + 0.135, 0.023);
    chest.rotation.set(
      -0.298 - air * 0.147,
      0.659 - 0.28 * wing,
      0.216 - lean * 0.293 + hit * 0.18,
    );
    for (let i = 0; i < 2; i++) {
      legs[i](height, shift);
      const side = pair[i];
      arms[i].rotation.set(
        -0.174 * side + lean * 0.3,
        0.17 + side * 0.21 + air * 0.187,
        side * (0.075 + 0.28 * wing + 0.41 * air) + lean * 0.369,
      );
      const joint = wings[i];
      joint.visible = wing > 0.005;
      joint.scale.set(wing, wing, wing);
      joint.rotation.z = side * (0.05 + bounce * 2) - lean * 0.26;
      joint.rotation.x = braking ? 0.24 : 0;
    }
    scarf(time, lean, d, air, phase ? 1 : wing);
    tail(time, lean, d, air, phase ? 1 : wing);
  }
  return { root, pose };
}
