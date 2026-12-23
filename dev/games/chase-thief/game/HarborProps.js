import { Sculpt,        } from './Sculpt.js';
import { rgb,               } from './Geometry.js';
import { hash } from './core/route.js';

const tau = Math.PI * 2;
const bronze = '#ad671f',
  brass = '#ffc96a',
  cream = '#fff4cd',
  navy = '#134260',
  red = '#ed4433';

// All generated props are shared CPU-side templates. A street block merges them
// into its opaque mesh; there are no per-leaf nodes, material instances or ticks.
function palm(seed        , blossom         ) {
  const b = new Sculpt();
  const at = (t        )    => [0.43 * t * t, 5.53 * t, 0.08 * Math.sin(t * 5.2)];
  // A single uninterrupted trunk with tapered bark ridges. Overlapping
  // cylinders flicker where their surfaces meet, especially on a phone.
  const count = 18;
  for (let i = 0; i < count; i++) {
    const t = i / count,
      r = 0.204 - 0.081 * t,
      r2 = 0.204 - (0.081 * (i + 1)) / count;
    const [x, y, z] = at(t),
      [u, v, w] = at((i + 1) / count);
    b.form(
      i % 2 ? '#bd7844' : '#b56e3d',
      [
        [y, r, r, z, x],
        [y + 0.052, r + 0.015, r + 0.015, z, x],
        [v - 0.043, r2 + 0.01, r2 + 0.01, w, u],
        [v, r2, r2, w, u],
      ],
      10,
    );
    b.form(
      '#865130',
      [
        [y + 0.006, r + 0.004, r + 0.004, z, x],
        [y + 0.026, r + 0.014, r + 0.014, z, x],
      ],
      10,
    );
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + seed,
      co = Math.cos(a),
      si = Math.sin(a);
    const drop = [-1.48, -0.87, -0.18, 0.56][i % 4] + hash(i, seed) * 0.46;
    const reach = 2.43 + hash(i + 41, seed) * 0.66 - Math.max(0, drop) * 0.55;
    const p = (t        , k = 0)    => {
      const u = reach * t,
        v = 0.39 * k * Math.sin(Math.PI * Math.min(t, 1));
      return [
        0.43 + co * u - si * v,
        5.49 + drop * t + Math.sin(t * Math.PI) * 0.8 - 0.73 * Math.abs(v),
        si * u + co * v - 0.07,
      ];
    };
    const palette = blossom
      ? ['#fc8ca7', '#df5184', '#ffd1da', '#fc809e', '#ffb5cb']
      : ['#75b52e', '#208448', '#9cc933', '#479528', '#247a3c'];
    const spine = Array.from({ length: 7 }, (_, k) => p(k / 6));
    b.cord(
      blossom ? '#ef7299' : '#93ad35',
      spine,
      [0.047, 0.035, 0.031, 0.024, 0.019, 0.009, 0.001],
      5,
    );
    for (let j = 0; j < 10; j++) {
      const u = j / 10,
        v = (j + 1) / 10;
      for (const side of [-1, 1]) {
        // Separate tapered pinnae, folded away from their yellow-green rib.
        const shade = rgb(palette[(i + Math.floor((j + 1) / 4) + (side > 0 ? 1 : 0)) % 5]);
        const bias = side * 0.55;
        b.quad(
          [
            p(u, 0),
            p(v, 0),
            p(Math.min(1, v + 0.128), side * (0.84 + 0.16 * Math.cos(i * 3 + j * 6))),
            p(u + 0.15, side * 0.79),
          ],
          shade,
          [
            co * (0.35 + drop * 0.14 - u) + si * bias,
            0.79,
            si * (0.35 + drop * 0.14 - u) - co * bias,
          ],
        );
      }
    }
  }
  for (let i = 0; i < 6; i++)
    b.bulge(
      i % 2 ? '#ad792e' : '#e6a83c',
      0.43 + 0.18 * Math.cos(i * 1.04),
      5.36 - (i % 3) * 0.088,
      -0.07 + 0.21 * Math.sin(i * 1.04),
      0.127,
      0.185,
      0.132,
      7,
    );
  return b.data;
}

function planter(kind        ) {
  const b = new Sculpt();
  const glaze = ['#ce6236', '#216c9d', '#3aa890', '#efb251'][kind];
  const bush = kind !== 1 && kind !== 3;
  const h = bush ? 0.63 : 0.82;
  const lip = bush ? 0.415 : 0.363;
  b.form(
    glaze,
    [
      [0, 0.227, 0.227],
      [0.06, 0.259, 0.259],
      [0.18, 0.28, 0.28],
      [h * 0.65, 0.4, 0.4],
      [h * 0.9, lip, lip],
      [h, lip - 0.032, lip - 0.032],
    ],
    12,
  );
  b.form(
    cream,
    [
      [h * 0.55, 0.381, 0.381],
      [h * 0.6, 0.4, 0.4],
    ],
    12,
  );
  b.form(
    bush ? '#efa361' : cream,
    [
      [h - 0.098, lip, lip],
      [h - 0.081, lip + 0.035, lip + 0.035],
      [h - 0.031, lip + 0.038, lip + 0.038],
      [h, lip + 0.016, lip + 0.016],
      [h, 0.296, 0.296],
    ],
    12,
  );
  b.bulge('#663f2a', 0, h - 0.033, 0, 0.35, 0.056, 0.35, 8);
  if (!bush) {
    b.cord(
      '#6b482a',
      [
        [0, h, 0],
        [-0.054, 1.22, 0],
        [0.053, 1.62, 0],
        [-0.015, 2.13, 0],
      ],
      [0.063, 0.046, 0.036, 0.024],
      7,
    );
    for (const s of [-1, 1])
      b.cord(
        '#754b2b',
        [
          [0, 1.36, 0],
          [s * 0.238, 1.55, 0],
          [s * 0.351, 1.94, 0.13],
        ],
        [0.032, 0.022, 0.013],
        6,
      );
  }
  const base = bush ? h + 0.175 : 1.955;
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      rad = 0.31 - i * 0.024;
    b.bulge(
      ['#155d40', '#267943', '#49932d', '#76a82e'][Math.floor(i * 0.4)],
      Math.cos(a) * rad,
      base + i * 0.057 - 0.15,
      Math.sin(a) * rad,
      0.273,
      0.263,
      0.28,
      7,
    );
  }
  for (let i = 0; i < 57; i++) {
    const a = i * 2.4,
      u = Math.cos(a),
      v = Math.sin(a),
      e = hash(i, kind);
    const y = base + e * 0.87 - 0.28,
      r = (0.45 + 0.11 * hash(i + 93, kind)) * Math.sqrt(1 - (e - 0.44) ** 2 * 2.95);
    const leaf = (x        , h        , d        ) => [
      u * (r + x) - v * d,
      y + h,
      v * (r + x) + u * d,
    ];
    b.quad(
      [
        leaf(-0.14, -0.069, 0),
        leaf(0.021, -0.015, 0.071),
        leaf(0.154, 0.1, 0.036),
        leaf(0.026, 0.031, -0.073),
      ],
      rgb(['#28773c', '#448d29', '#7cbb35', '#9ccf43'][i % 4]),
      [u, 0.87, v],
    );
    if (i % 3) continue;
    if (bush) {
      for (let j = 0; j < 5; j++) {
        const a = (j * tau) / 5,
          dy = Math.cos(a) * 0.111,
          dz = Math.sin(a) * 0.111;
        b.quad(
          [
            leaf(0.014, 0, 0),
            leaf(0.043, dy * 0.6 - dz * 0.46, dz * 0.6 + dy * 0.46),
            leaf(0.072, dy, dz),
            leaf(0.05, dy * 0.69 + dz * 0.45, dz * 0.69 - dy * 0.45),
          ],
          rgb(
            (kind === 0 ? ['#ec2457', '#fc5487', '#ef3078'] : ['#957bf5', '#f0cbfe', '#655ee4'])[
              (i + j) % 3
            ],
          ),
          [u, 0.58, v],
        );
      }
      b.bulge('#ffe578', u * (r + 0.055), y, v * (r + 0.055), 0.035, 0.035, 0.035, 5);
    } else b.bulge(kind === 1 ? '#ffbb1e' : '#ff7920', u * r, y, v * r, 0.086, 0.091, 0.083, 7);
  }
  return b.data;
}

function vine(kind        ) {
  const b = new Sculpt();
  for (let k = 0; k < 6; k++) {
    const x = (k - 2.5) * 0.32;
    const len = 3 + Math.floor(hash(29 + k, kind) * 6);
    for (let i = 0; i < len; i++) {
      const u = x + 0.135 * Math.cos(i * 3 + k),
        y = 0.16 - i * 0.142 + 0.11 * Math.cos(k * 2),
        z = 0.17 * Math.sin(k * 4 + i);
      b.bulge(i % 3 ? '#317834' : '#76aa38', u, y, z, 0.214, 0.17, 0.209, 6);
      for (const s of [-1, 1]) {
        const face =
          kind === 0 ? ['#eb2268', '#ff4d78', '#ff8eb0'] : ['#8f67d3', '#c687fa', '#e6b4ff'];
        const color = rgb(face[(i + k + 1 + s) % 3]);
        const v = u + s * 0.094;
        for (const sign of [-1, 1])
          b.quad(
            [
              [v - 0.127, y + 0.04, z + 0.157],
              [v, y + 0.128, z + 0.198],
              [v + 0.117, y + 0.045, z + 0.152],
              [v, y - 0.104, z + 0.245 * sign],
            ],
            color,
            [0.42 * s, 0.73, 1],
          );
      }
    }
  }
  return b.data;
}

function lamp() {
  const b = new Sculpt();
  b.form(
    navy,
    [
      [0, 0.178, 0.178],
      [0.106, 0.178, 0.178],
      [0.172, 0.135, 0.135],
      [0.461, 0.097, 0.097],
      [0.56, 0.069, 0.069],
      [2.72, 0.047, 0.047],
      [2.78, 0.123, 0.123],
      [2.86, 0.181, 0.181],
    ],
    9,
  );
  for (const [y, r] of [
    [0.13, 0.16],
    [0.56, 0.083],
    [2.626, 0.078],
    [2.78, 0.122],
    [3.35, 0.243],
  ])
    b.form(
      brass,
      [
        [y - 0.043, r, r],
        [y, r + 0.014, r + 0.014],
        [y + 0.033, r - 0.013, r - 0.013],
      ],
      10,
    );
  b.form(
    '#ffed98',
    [
      [2.85, 0.132, 0.132],
      [3.32, 0.19, 0.19],
    ],
    6,
  );
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    b.cord(
      navy,
      [
        [0.135 * Math.cos(a), 2.82, 0.135 * Math.sin(a)],
        [0.206 * Math.cos(a), 3.34, 0.206 * Math.sin(a)],
      ],
      [0.019],
      5,
    );
  }
  b.form(
    navy,
    [
      [3.34, 0.254, 0.254],
      [3.4, 0.265, 0.265],
      [3.51, 0.123, 0.123],
      [3.64, 0.044, 0.044],
    ],
    10,
  );
  b.bulge(brass, 0, 3.65, 0, 0.067, 0.075, 0.067, 7);
  return b.data;
}

function ring() {
  const b = new Sculpt();
  for (let j = 0; j < 8; j++) {
    const arc = Array.from({ length: 6 }, (_, k)    => {
      const a = ((j + k / 5) * Math.PI) / 4 + 0.39;
      return [0.377 * Math.cos(a), 0.377 * Math.sin(a), 0];
    });
    b.cord(j % 2 ? cream : red, arc, [j % 2 ? 0.102 : 0.113], 8);
    if (j % 2) b.cord(bronze, arc.slice(0, 2), [0.108], 8);
  }
  return b.data;
}

function sailboat() {
  const b = new Sculpt();
  b.form(
    navy,
    [
      [-0.29, 1.61, 0.48],
      [0.14, 2.42, 0.73],
      [0.36, 2.69, 0.84],
    ],
    14,
  );
  b.form(
    cream,
    [
      [0.23, 2.58, 0.831],
      [0.41, 2.72, 0.85],
      [0.49, 2.67, 0.827],
      [0.493, 0.001, 0.001],
    ],
    14,
  );
  b.form(
    red,
    [
      [0.116, 2.418, 0.751],
      [0.19, 2.545, 0.794],
    ],
    14,
  );
  b.plate('#d68e50', 0.52, 0.57, 0, 1.43, 0.35, 0.94, 0.137);
  b.plate(cream, 0.52, 0.735, 0, 1.56, 0.06, 1.01, 0.017);
  b.cord(
    bronze,
    [
      [0, 0.39, 0],
      [0, 6.73, 0],
    ],
    [0.069, 0.034],
    8,
  );
  b.cord(
    '#c18453',
    [
      [-0.15, 0.92, 0],
      [2.08, 0.96, -0.12],
    ],
    [0.042],
    6,
  );
  b.quad(
    [
      [0, 6.69, 0],
      [0.78, 6.52, 0.163],
      [0.51, 6.423, 0.139],
      [0, 6.4, 0],
    ],
    rgb(red),
    [0.4, 0.4, -1],
  );
  for (const s of [-1, 1]) {
    const p = (t        , d        ) => [
      s * (0.088 + d * (1 - t) * 2.173),
      1 + (s > 0 ? 5.4 : 4.32) * t,
      -0.42 * Math.sin(d * Math.PI) * (1 - t) - 0.153 * d,
    ];
    for (let i = 0; i < 7; i++) {
      const a = i / 7,
        c = (i + 1) / 7;
      for (const [j, k] of [
        [0, 0.13],
        [0.13, 0.187],
        [0.187, 1],
      ])
        b.quad(
          [p(j, a), p(j, c), p(k, c), p(k, a)],
          rgb(j === 0.13 ? (s > 0 ? '#e55727' : '#17a7c5') : '#fffdf3'),
          [s * (a - 0.5), 0.56, -0.89],
        );
    }
    b.cord(
      cream,
      [
        [0, 6.38, 0],
        [2.48 * s, 0.41, 0],
      ],
      [0.02],
      5,
    );
  }
  return b.data;
}

function beacon() {
  const b = new Sculpt();
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    b.bulge(
      i % 2 ? '#90725d' : '#d2ad7f',
      Math.cos(a) * 2.9,
      -0.32,
      Math.sin(a) * 2.25,
      1.63,
      0.87 + i * 0.173,
      1.56,
      7,
    );
  }
  b.form(
    '#ecd7ab',
    [
      [-0.37, 3, 3],
      [1.77, 2.48, 2.48],
      [1.94, 2.34, 2.34],
      [1.95, 0.02, 0.02],
    ],
    13,
  );
  for (let i = 0; i < 5; i++) {
    const y = 1.87 + i * 2.52,
      r = 1.83 - 0.157 * i;
    b.form(
      i % 2 ? red : cream,
      [
        [y, r, r],
        [y + 2.52, r - 0.157, r - 0.157],
      ],
      16,
    );
    for (let k = 0; k < 6; k++) {
      const a = (tau * k) / 6;
      b.box(
        (r - 0.08) * Math.sin(a),
        y + 1.27,
        (r - 0.08) * Math.cos(a),
        0.401,
        0.787,
        0.144,
        rgb(navy),
        a,
      );
    }
  }
  b.form(
    navy,
    [
      [14.46, 1.08, 1.08],
      [14.94, 1.856, 1.856],
      [15.18, 1.91, 1.91],
      [15.2, 0.003, 0.003],
    ],
    16,
  );
  b.form(
    cream,
    [
      [15.18, 0.932, 0.932],
      [16.42, 0.942, 0.942],
    ],
    12,
  );
  b.form(
    '#ffdd62',
    [
      [16.42, 0.932, 0.932],
      [17.84, 0.946, 0.946],
    ],
    12,
  );
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    b.box(0.929 * Math.cos(a), 17.1, 0.929 * Math.sin(a), 0.126, 1.57, 0.126, rgb(navy));
    b.box(1.763 * Math.cos(a), 15.63, 1.763 * Math.sin(a), 0.074, 1.124, 0.074, rgb(navy));
  }
  b.form(
    navy,
    [
      [16.12, 1.81, 1.81],
      [16.22, 1.81, 1.81],
    ],
    16,
  );
  b.form(
    red,
    [
      [17.75, 1.356, 1.356],
      [18, 1.329, 1.329],
      [18.83, 0.223, 0.223],
      [18.96, 0.01, 0.01],
    ],
    15,
  );
  b.cord(
    brass,
    [
      [0, 18.75, 0],
      [0, 19.91, 0],
    ],
    [0.102, 0.045],
    7,
  );
  return b.data;
}

const builders = {
  palm: () => palm(19, false),
  palmTall: () => palm(77, false),
  blossom: () => palm(33, true),
  rose: () => planter(0),
  lemon: () => planter(1),
  violet: () => planter(2),
  orange: () => planter(3),
  vine: () => vine(0),
  wisteria: () => vine(1),
  lamp,
  ring,
  sailboat,
  beacon,
};
                                         
const models = new Map                ();
export function harborProp(name      ) {
  if (!models.has(name)) models.set(name, builders[name]());
  return models.get(name) ;
}
