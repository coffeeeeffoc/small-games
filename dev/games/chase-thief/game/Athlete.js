import * as cc from '../vendor/cocos/cc.js';
import { Batch, rgb, disposeMeshNode } from './Geometry.js';
// The figures face +Z. Each joint owns one indexed mesh: clothing, hems,
// stitching and accessories are batched with the underlying limb.
                                  
                                                        // y, half-width, half-depth, z, x
const tau = Math.PI * 2;
const length = (a   ) => Math.hypot(...a) || 1;
function unit(a   )    {
  const n = length(a);
  return [a[0] / n, a[1] / n, a[2] / n];
}
function diff(a   , b   )    {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function cross(a   , b   )    {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
const blend = (a        , b        , f        ) => a + (b - a) * f;
const clamp = (v        ) => Math.max(0, Math.min(1, v));
const ease = (x        ) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const white = '#fffaf3',
  sky = '#9fd4ff',
  navy = '#1b2752',
  sole = '#c5d6e3',
  honey = '#ffbf13',
  skin = '#ffb17c';
const suits = {
  frost: ['#f5fbff', '#72b9fc', '#247fe4'],
  jade: ['#16ba87', '#027567', '#eefff3'],
  berry: ['#fa3953', '#b21543', '#ffe9da'],
  violet: ['#8f57f8', '#5432b8', '#dfccff'],
  orange: ['#ff680f', '#d33610', '#ffb72c'],
  blue: ['#146bf4', '#153dbe', '#f5faff'],
};

class Sculpt extends Batch {
  surface(rows        , n        , hex        , point                                 ) {
    const mesh = this.data,
      base = mesh.positions.length / 3,
      col = rgb(hex);
    const grid        = [];
    for (let j = 0; j < rows; j++) {
      const row      = [];
      for (let k = 0; k < n; k++) row.push(point(j, (k * tau) / n));
      grid.push(row);
    }
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < n; i++) {
        const prev = grid[Math.max(0, j - 1)][i],
          next = grid[Math.min(rows - 1, j + 1)][i];
        const tangent = diff(grid[j][(i + 1) % n], grid[j][(i + n - 1) % n]);
        const normal = unit(cross(diff(next, prev), tangent));
        mesh.positions.push(...grid[j][i]);
        mesh.normals.push(...normal);
        mesh.uvs.push(i / n, j / rows);
        mesh.colors.push(...col);
        if (j === 0) continue;
        const a = base + (j - 1) * n + i,
          b = base + (j - 1) * n + ((i + 1) % n);
        mesh.indices.push(a, a + n, b, b, a + n, b + n);
      }
    }
  }
  form(color        , profile        , n = 14, roundness = 1) {
    const pow = (v        ) => Math.sign(v) * Math.pow(Math.abs(v), roundness);
    this.surface(profile.length, n, color, (i, a) => {
      const [y, w, d, z = 0, x = 0] = profile[i];
      return [
        x + Math.max(0.0003, w) * pow(Math.cos(a)),
        y,
        z + Math.max(0.0003, d) * pow(Math.sin(a)),
      ];
    });
  }
  bulge(color        , x        , y        , z        , w        , h        , d        , n = 12) {
    const steps = Math.max(5, Math.floor(n * 0.58));
    this.surface(steps + 1, n, color, (j, a) => {
      const b = (j / steps - 0.5) * 3.138;
      return [
        x + w * Math.cos(a) * Math.cos(b),
        y + h * Math.sin(b),
        z + d * Math.sin(a) * Math.cos(b),
      ];
    });
  }
  cord(color        , path     , sizes          , n = 7) {
    const f = diff(path[1], path[0]);
    let sideways = unit(cross(f, Math.abs(f[2]) < length(f) * 0.87 ? [0, 0, 1] : [0, 1, 0]));
    const frame = path.map((v, i) => {
      const along = unit(diff(path[Math.min(i + 1, path.length - 1)], path[Math.max(0, i - 1)]));
      const outward = unit(cross(sideways, along));
      sideways = unit(cross(along, outward));
      return { x: sideways, z: outward };
    });
    this.surface(path.length, n, color, (i, a) => {
      const radius = sizes[i] ?? sizes[0];
      const { x, z } = frame[i];
      return path[i].map((v, k) => v + radius * (x[k] * Math.cos(a) + z[k] * Math.sin(a)))     ;
    });
  }
  stripe(color        , path     , r        ) {
    this.cord(color, path, [r], 6);
  }
}

function face(b        , thief         ) {
  b.form(
    skin,
    [
      [-0.114, 0.047, 0.074, 0.062],
      [-0.09, 0.111, 0.101, 0.045],
      [-0.047, 0.151, 0.139, 0.025],
      [0.041, 0.17, 0.168],
      [0.131, 0.175, 0.155],
      [0.18, 0.143, 0.123],
      [0.206, 0.001, 0.001],
    ],
    18,
  );
  for (const s of [-1, 1]) {
    b.bulge(skin, s * 0.163, 0.004, -0.004, 0.037, 0.061, 0.032);
    b.bulge('#dc724c', s * 0.178, 0.004, 0.019, 0.018, 0.031, 0.011, 8);
    if (thief) b.bulge('#19233c', s * 0.07, 0.04, 0.141, 0.1, 0.075, 0.035);
    const z = thief ? 0.181 : 0.159;
    b.bulge(white, 0.068 * s, 0.027, z, 0.045, 0.037, 0.009);
    b.bulge('#552e21', 0.065 * s, 0.025, z + 0.007, 0.024, 0.031, 0.009, 10);
    b.bulge('#1a1521', 0.063 * s, 0.025, z + 0.011, 0.016, 0.024, 0.007, 9);
    b.bulge(white, 0.06 * s, 0.037, z + 0.018, 0.006, 0.006, 0.004, 7);
    b.cord(
      '#211929',
      [
        [0.021 * s, 0.068, z + 0.012],
        [0.086 * s, 0.085, z],
        [0.126 * s, 0.078, z - 0.017],
      ],
      [0.008, 0.014, 0.005],
    );
  }
  b.bulge('#ffac70', 0, -0.013, 0.155, 0.024, 0.018, 0.022, 8);
  b.cord(
    '#8a412e',
    [
      [-0.054, -0.054, 0.151],
      [0.002, -0.067, 0.155],
      [0.041, thief ? -0.039 : -0.055, 0.154],
    ],
    [0.003, 0.009, 0.004],
  );
  if (thief) {
    b.form(
      '#ff7212',
      [
        [-0.138, 0.127, 0.094, -0.095],
        [-0.092, 0.206, 0.161, -0.053],
        [0.035, 0.227, 0.196, -0.039],
        [0.157, 0.203, 0.186, -0.046],
        [0.231, 0.144, 0.132, -0.042],
        [0.257, 0, 0, -0.046],
      ],
      17,
    );
    b.bulge('#e8410e', 0, -0.068, -0.167, 0.153, 0.067, 0.062);
    b.stripe(
      '#eb5312',
      [
        [0, 0.25, -0.051],
        [0, 0.23, -0.173],
        [0, 0.102, -0.236],
        [0, 0.018, -0.239],
        [0, -0.067, -0.219],
      ],
      0.005,
    );
    const rim      = [];
    for (let i = 0; i <= 18; i++) {
      const a = (i * Math.PI) / 18;
      rim.push([0.19 * Math.cos(a), 0.233 * Math.sin(a) - 0.038, 0.086 + 0.017 * Math.sin(a)]);
    }
    b.stripe('#ff942a', rim, 0.022);
    return;
  }
  // Swept clumps, root shadow, temple curls and tapered loose tips.
  b.form(
    '#231e2a',
    [
      [-0.083, 0.079, 0.038, -0.1],
      [-0.054, 0.136, 0.072, -0.093],
      [0.025, 0.172, 0.119, -0.067],
      [0.094, 0.191, 0.177, -0.015],
      [0.168, 0.185, 0.169, -0.008],
      [0.229, 0.12, 0.096],
      [0.24, 0.001, 0.001],
    ],
    17,
  );
  const shades = ['#241e2c', '#352733', '#2d2331', '#47323b', '#261e29'];
  for (let row = 0; row < 3; row++) {
    const count = [12, 15, 11][row];
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count + 0.25 * row,
        co = Math.cos(a),
        si = Math.sin(a);
      const start = 0.163 + row * 0.032;
      const d = 0.165 - 0.04 * row;
      const height = 0.035 * Math.cos(i * 17 + row * 29);
      const end = 0.004 + 0.082 * row + height + Math.max(0, si) * 0.104;
      const path      = [
        [d * co * 0.5, start, -0.02 + d * si * 0.45],
        [d * co, start + 0.005, -0.011 + d * si],
        [
          (0.18 - row * 0.007) * co + 0.021,
          (end + start) * 0.53,
          -0.023 + (0.175 - row * 0.015) * si,
        ],
        [(0.18 + height * 0.45) * co + 0.057, end, -0.03 + 0.19 * si],
        [(0.196 + height * 0.45) * co + 0.072, end + 0.022, -0.035 + 0.212 * si],
      ];
      // Keep the eyes clear, and let only a few strands fall over the temples.
      if (row === 0 && si > 0.38) continue;
      b.cord(shades[(i + row) % 5], path, [0.046, 0.064, 0.052, 0.021, 0.0004], 7);
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = -0.15 + i * 0.039;
    const h = 0.23 + Math.cos(i * 14) * 0.033;
    b.cord(
      i % 2 ? '#332537' : '#40313e',
      [
        [x * 0.79, 0.189, -0.055],
        [x, 0.218, -0.018],
        [x + 0.045, h + 0.012, 0.046],
        [x + 0.088, h + 0.05, 0.046],
      ],
      [0.034, 0.06, 0.025, 0.0006],
      7,
    );
  }
}
function jacket(b        , suit          , thief         ) {
  const [main, dark, edge] = suit;
  b.form(white, [
    [-0.084, 0.17, 0.109],
    [-0.07, 0.202, 0.137],
    [0.087, 0.182, 0.126],
  ]);
  b.form(
    main,
    [
      [-0.05, 0.175, 0.106],
      [-0.031, 0.204, 0.141],
      [-0.002, 0.206, 0.144],
      [0.034, 0.215, 0.151],
      [0.096, 0.204, 0.136],
      [0.134, 0.217, 0.149],
      [0.169, 0.199, 0.133],
      [0.252, 0.213, 0.145],
      [0.344, 0.246, 0.155],
      [0.424, 0.267, 0.136],
      [0.472, 0.226, 0.108],
      [0.504, 0.13, 0.083],
      [0.51, 0.001, 0.001],
    ],
    18,
  );
  b.form(dark, [
    [-0.043, 0.202, 0.144],
    [-0.013, 0.21, 0.148],
    [0.016, 0.213, 0.149],
  ]);
  b.form(edge, [
    [-0.028, 0.21, 0.149],
    [-0.014, 0.212, 0.15],
  ]);
  b.form(
    skin,
    [
      [0.458, 0.091, 0.092],
      [0.535, 0.088, 0.089],
      [0.609, 0.086, 0.079],
    ],
    12,
  );
  b.form(
    dark,
    [
      [0.408, 0.148, 0.126],
      [0.45, 0.199, 0.145],
      [0.515, 0.148, 0.118],
      [0.52, 0.114, 0.098],
    ],
    16,
  );
  b.form(
    main,
    [
      [0.434, 0.192, 0.138],
      [0.462, 0.194, 0.147],
      [0.522, 0.144, 0.124],
    ],
    16,
  );
  b.stripe(
    edge,
    [
      [0, 0.002, 0.151],
      [0, 0.279, 0.155],
      [0, 0.425, 0.142],
      [0, 0.496, 0.121],
    ],
    0.008,
  );
  for (const side of [-1, 1]) {
    b.cord(
      edge,
      [
        [0.09 * side, 0.493, 0],
        [0.15 * side, 0.51, 0],
        [0.229 * side, 0.462, 0],
        [0.251 * side, 0.417, 0],
      ],
      [0.023, 0.027, 0.029, 0.019],
      8,
    );
    b.cord(
      dark,
      [
        [0.183 * side, 0.039, -0.07],
        [0.092 * side, 0.06, -0.129],
        [0.016 * side, 0.047, -0.14],
      ],
      [0.003, 0.012, 0.001],
      6,
    );
    b.cord(
      dark,
      [
        [0.185 * side, 0.189, -0.051],
        [0.12 * side, 0.164, -0.106],
        [0.076 * side, 0.161, -0.124],
      ],
      [0.002, 0.011, 0.001],
      6,
    );
  }
  if (thief) return;
  const line      = [
    [-0.188, 0.46, 0.102],
    [-0.192, 0.496, 0.025],
    [-0.186, 0.484, -0.081],
    [-0.158, 0.403, -0.14],
    [-0.093, 0.325, -0.165],
    [0, 0.221, -0.164],
    [0.096, 0.126, -0.158],
    [0.187, 0.054, -0.114],
  ];
  b.stripe('#172142', line, 0.039);
  b.stripe(
    honey,
    line.map(([x, y, z]) => [x, y + 0.005, z - 0.009]),
    0.033,
  );
  b.box(-0.097, 0.323, -0.197, 0.096, 0.052, 0.019, rgb(navy));
  b.stripe(
    '#18316e',
    [
      [-0.188, 0.451, 0.103],
      [-0.113, 0.362, 0.149],
      [0.081, 0.136, 0.143],
      [0.181, 0.044, 0.097],
    ],
    0.028,
  );
}
function pouch(b        , thief         ) {
  if (thief) {
    b.form(
      '#d78d42',
      [
        [-0.215, 0.02, 0.022],
        [-0.181, 0.164, 0.114],
        [-0.119, 0.195, 0.159],
        [0.021, 0.185, 0.148],
        [0.126, 0.113, 0.095],
        [0.172, 0.048, 0.044],
        [0.225, 0.102, 0.073],
        [0.25, 0.027, 0.027],
      ],
      14,
    );
    b.form('#ac3c17', [
      [0.144, 0.066, 0.062],
      [0.179, 0.061, 0.063],
    ]);
    b.bulge('#ffe59b', 0, -0.024, -0.141, 0.113, 0.095, 0.022);
    b.stripe(
      '#975230',
      [
        [-0.11, -0.186, -0.093],
        [-0.171, -0.08, -0.092],
        [-0.157, 0.05, -0.077],
        [-0.094, 0.142, -0.039],
      ],
      0.009,
    );
    b.stripe(
      '#ffbb51',
      [
        [0, 0.15, 0],
        [-0.119, 0.185, -0.043],
        [-0.135, 0.153, -0.073],
        [-0.051, 0.111, -0.092],
      ],
      0.012,
    );
  } else {
    b.form(
      '#d37510',
      [
        [-0.098, 0.102, 0.064],
        [-0.081, 0.131, 0.071],
        [0.052, 0.144, 0.079],
        [0.074, 0.122, 0.069],
      ],
      12,
      0.54,
    );
    b.form(
      honey,
      [
        [-0.081, 0.11, 0.063, -0.015],
        [-0.061, 0.137, 0.077, -0.016],
        [0.069, 0.141, 0.076, -0.012],
        [0.093, 0.113, 0.053, -0.01],
        [0.097, 0, 0],
      ],
      14,
      0.49,
    );
    b.form(
      '#ff9c0d',
      [
        [-0.057, 0.081, 0.018, -0.089],
        [-0.037, 0.121, 0.022, -0.094],
        [0.024, 0.12, 0.019, -0.089],
        [0.035, 0.109, 0.012, -0.086],
      ],
      12,
      0.48,
    );
    b.stripe(
      navy,
      [
        [-0.132, 0.06, -0.076],
        [-0.092, 0.055, -0.096],
        [0.079, 0.055, -0.096],
        [0.138, 0.07, -0.057],
      ],
      0.008,
    );
    b.box(0.069, 0.03, -0.109, 0.018, 0.047, 0.012, rgb(navy));
    b.box(-0.046, -0.013, -0.117, 0.074, 0.035, 0.007, rgb('#ffdf69'));
  }
}
function arm(b        , s        , suit          ) {
  const [main, dark, edge] = suit;
  b.form(main, [
    [-0.325, 0.065, 0.062],
    [-0.29, 0.083, 0.079],
    [-0.244, 0.08, 0.081],
    [-0.222, 0.092, 0.092],
    [-0.193, 0.078, 0.086],
    [-0.105, 0.094, 0.098],
    [-0.026, 0.106, 0.108],
    [0.043, 0.097, 0.092],
    [0.082, 0.065, 0.056],
    [0.1, 0, 0],
  ]);
  b.form(dark, [
    [-0.306, 0.072, 0.074],
    [-0.279, 0.089, 0.085],
    [-0.258, 0.082, 0.084],
  ]);
  b.form(edge, [
    [-0.302, 0.079, 0.077],
    [-0.289, 0.087, 0.084],
  ]);
  for (const dz of [-0.035, 0.02])
    b.cord(
      edge,
      [
        [0, 0.077, dz],
        [s * 0.063, 0.069, dz],
        [s * 0.098, 0.013, dz],
        [s * 0.102, -0.061, dz],
        [s * 0.083, -0.19, dz],
      ],
      [0.018, 0.019, 0.018, 0.016, 0.013],
      7,
    );
}
function hand(b        , s        , suit          ) {
  b.form(skin, [
    [-0.323, 0.035, 0.039],
    [-0.272, 0.043, 0.045],
    [-0.113, 0.063, 0.065],
    [-0.05, 0.065, 0.071],
    [0.015, 0.049, 0.051],
  ]);
  b.form(suit[0], [
    [-0.135, 0.068, 0.07],
    [-0.099, 0.084, 0.086],
    [-0.063, 0.089, 0.084],
    [0, 0.086, 0.085],
    [0.047, 0.062, 0.058],
    [0.069, 0, 0],
  ]);
  b.form(suit[2], [
    [-0.132, 0.073, 0.078],
    [-0.109, 0.081, 0.085],
  ]);
  b.form(suit[1], [
    [-0.146, 0.068, 0.072],
    [-0.133, 0.072, 0.079],
  ]);
  b.bulge(skin, 0, -0.317, 0.015, 0.053, 0.081, 0.063);
  for (let j = 0; j < 4; j++)
    b.bulge('#ffa573', -0.031 * s, -0.306 - j * 0.021, 0.01, 0.029, 0.02, 0.05, 7);
  b.bulge(skin, -0.053 * s, -0.303, 0.031, 0.027, 0.042, 0.025, 7);
}
function thigh(b        , s        ) {
  b.form(
    '#243762',
    [
      [-0.475, 0.049, 0.056],
      [-0.443, 0.074, 0.079],
      [-0.384, 0.086, 0.086],
      [-0.35, 0.084, 0.083],
      [-0.297, 0.087, 0.093],
      [-0.176, 0.106, 0.118],
      [-0.041, 0.113, 0.127],
      [0.035, 0.095, 0.108],
      [0.062, 0, 0],
    ],
    13,
  );
  b.stripe(
    '#46547c',
    [
      [s * 0.107, -0.07, -0.035],
      [s * 0.094, -0.224, -0.038],
      [s * 0.075, -0.36, -0.031],
    ],
    0.006,
  );
  b.cord(
    '#152549',
    [
      [0.056, -0.36, -0.05],
      [0.009, -0.362, -0.087],
      [-0.078, -0.395, -0.026],
    ],
    [0.004, 0.012, 0.002],
  );
}
function shin(b        ) {
  b.form(white, [
    [-0.429, 0.049, 0.055],
    [-0.26, 0.055, 0.057],
  ]);
  b.form(
    '#1f2d4e',
    [
      [-0.353, 0.055, 0.054],
      [-0.321, 0.065, 0.069],
      [-0.259, 0.065, 0.073, -0.011],
      [-0.177, 0.079, 0.085, -0.014],
      [-0.115, 0.076, 0.087, -0.011],
      [-0.046, 0.071, 0.077],
      [0.016, 0.076, 0.083],
      [0.056, 0.049, 0.045],
      [0.068, 0, 0],
    ],
    12,
  );
  b.form('#182442', [
    [-0.343, 0.066, 0.066],
    [-0.313, 0.071, 0.07],
    [-0.296, 0.059, 0.054],
  ]);
  b.form('#4594ec', [
    [-0.381, 0.053, 0.056],
    [-0.368, 0.054, 0.057],
  ]);
}
function shoe(b        , s        , suit          ) {
  b.form(
    sole,
    [
      [-0.111, 0.074, 0.141, 0.079],
      [-0.1, 0.084, 0.154, 0.078],
      [-0.076, 0.087, 0.163, 0.081],
      [-0.053, 0.087, 0.162, 0.084],
    ],
    14,
    0.55,
  );
  b.form(
    white,
    [
      [-0.068, 0.088, 0.162, 0.08],
      [-0.032, 0.086, 0.158, 0.08],
      [0.001, 0.08, 0.141, 0.067],
      [0.046, 0.072, 0.078, 0.006],
      [0.056, 0.045, 0.068, 0],
    ],
    14,
    0.67,
  );
  b.bulge(suit[1], 0, -0.015, -0.067, 0.058, 0.034, 0.015, 9);
  b.stripe(
    suit[0],
    [
      [s * 0.068, 0, -0.04],
      [s * 0.086, -0.045, 0.011],
      [s * 0.081, -0.013, 0.104],
    ],
    0.011,
  );
  for (let j = 0; j < 4; j++)
    b.stripe(
      sky,
      [
        [-0.049, 0.041 - 0.012 * j, 0.067 + j * 0.026],
        [0, 0.054 - 0.012 * j, 0.067 + j * 0.026],
        [0.05, 0.041 - 0.012 * j, 0.067 + j * 0.026],
      ],
      0.006,
    );
  b.form(
    '#4675cc',
    [
      [-0.116, 0.063, 0.14, 0.08],
      [-0.109, 0.065, 0.142, 0.08],
    ],
    12,
    0.55,
  );
  for (let j = 0; j < 6; j++) {
    b.box(0, -0.116, -0.035 + 0.044 * j, 0.12, 0.011, 0.028, rgb(j === 2 ? suit[0] : white));
  }
}
export class Runner {
  root         ;
  joints                          = {};
  thief         ;
  outfit        ;
  constructor(parent         , mat             , outfit = 'blue') {
    this.outfit = outfit;
    this.thief = outfit === 'orange';
    this.root = new cc.Node(this.thief ? '橙衣飞客' : '晴港追风手');
    parent.addChild(this.root);
    const suit = suits[outfit] || suits.blue;
    const part = (parent         , name        , at   , sculpt                     ) => {
      const n = new cc.Node(name);
      parent.addChild(n);
      n.setPosition(...at);
      this.joints[name] = n;
      const b = new Sculpt();
      sculpt(b);
      b.node(name + ' · 造型', n, mat);
      return n;
    };
    const hips = part(this.root, 'hips', [0, 0.92, 0], (b) =>
      b.bulge('#243459', 0, 0, 0, 0.205, 0.118, 0.142),
    );
    const spine = part(hips, 'spine', [0, 0.042, 0], (b) => jacket(b, suit, this.thief));
    part(spine, 'head', [0, 0.64, 0.039], (b) => face(b, this.thief));
    part(spine, 'bag', this.thief ? [0.067, 0.234, -0.227] : [0.134, 0.1, -0.185], (b) =>
      pouch(b, this.thief),
    );
    for (const s of [-1, 1]) {
      const upper = part(spine, 'arm' + s, [s * 0.253, 0.407, 0], (b) => arm(b, s, suit));
      part(upper, 'fore' + s, [0, -0.288, 0], (b) => hand(b, s, suit));
      const leg = part(hips, 'thigh' + s, [s * 0.105, -0.012, 0], (b) => thigh(b, s));
      const lower = part(leg, 'shin' + s, [0, -0.415, 0], shin);
      part(lower, 'foot' + s, [0, -0.408, 0], (b) => shoe(b, s, suit));
    }
  }
  destroy() {
    disposeMeshNode(this.root);
  }

  pose(phase        , action        , options      = {}) {
    const {
      jump = 0,
      slide = 0,
      lean = 0,
      dash = 0,
      impact = 0,
      end = -1,
      win = false,
      time = 0,
    } = options;
    const thief = this.thief,
      j = this.joints;
    const q = phase / tau;
    const sway = Math.cos(phase + 0.67);
    const wave = 2 * phase;
    const idle = action === 'idle';
    const vault = action === 'jump' ? ease(Math.sqrt(Math.max(0, jump)) * 1.37) : 0;
    const skidding = action === 'slide' ? ease((0.7 - slide) / 0.096) * ease(slide / 0.084) : 0;
    const over = end < 0 ? 0 : ease(end * 3.6);
    const slump = win ? 0 : over,
      cheer = win ? over : 0;
    const caught = thief ? cheer : 0;
    const speed = clamp(dash * 5);
    const turn = thief ? ease((Math.cos(time * 2.6) - 0.41) * 1.8) : 0;
    const bob = idle ? 0.009 * Math.sin(time * 3) : 0.047 * Math.sin(wave - 2);
    const y = blend(0.922 + bob + 0.024 * vault, 0.296, skidding) - 0.31 * slump - 0.41 * caught;
    j.hips.setPosition(0.026 * Math.sin(phase + 0.5), y, -0.058 * skidding);
    j.hips.setRotationFromEuler(0, -6 * sway - 5 * lean, 2.5 * sway);
    const pitch = (idle ? 3 : 15) + speed * 16 + impact * -24 + vault * 9;
    j.spine.setRotationFromEuler(
      blend(pitch, -69, skidding) + slump * 23 - cheer * 22 + caught * 44,
      (idle ? 0 : 19 * sway) - 17 * turn + 18 * lean + 12 * vault,
      -sway * 4 - lean * 15 + 8 * skidding + slump * 12,
    );
    j.head.setRotationFromEuler(
      -6 + 1.7 * Math.sin(wave) - 7 * speed + 44 * skidding + 31 * slump,
      -6 * sway - 78 * turn,
      -4 * turn,
    );
    j.bag.setPosition(
      thief ? 0.07 : 0.14,
      (thief ? 0.214 : 0.091) - 0.38 * bob,
      thief ? -0.236 : -0.18,
    );
    j.bag.setRotationFromEuler(
      5 + 4 * Math.cos(wave),
      thief ? 0 : -17,
      thief ? -12 + sway * 3 : 19 - sway * 3,
    );
    for (const s of [-1, 1]) {
      // One stride runs from heel strike through toe-off, recovery and extension.
      // The opposite side is exactly half a period behind.
      const u = ((((q + (s === 1 ? 0 : 0.5)) % 1) + 1) % 1) * 8;
      const i = Math.floor(u),
        t = u - i;
      const sample = (v          ) => {
        const a = v[(i + 7) % 8],
          b = v[i],
          c = v[(i + 1) % 8],
          d = v[(i + 2) % 8];
        return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
      };
      let thigh = idle ? s * 6 : sample([-34, -12, 20, 28, 6, -42, -65, -55]);
      let knee = idle ? 8 : sample([31, 31, 15, 39, 99, 120, 99, 53]);
      let foot = idle ? 0 : sample([0, 4, 36, 72, 110, 101, 54, 12]);
      let arm = idle ? 2 : sample([23, -12, -51, -62, -43, -9, 27, 40]);
      let elbow = idle ? -18 : sample([-75, -93, -105, -84, -82, -91, -78, -65]);
      thigh = blend(blend(thigh, s === 1 ? -94 : 16, vault), s === 1 ? -87 : -119, skidding);
      knee = blend(blend(knee, s === 1 ? 84 : 99, vault), s === 1 ? 7 : 53, skidding);
      foot = blend(blend(foot, s === 1 ? 18 : 102, vault), -65, skidding);
      arm = blend(blend(arm, s === 1 ? -71 : 41, vault), s === 1 ? 115 : 35, skidding);
      elbow = blend(blend(elbow, s === 1 ? -41 : -23, vault), -19, skidding);
      if (slump || caught) {
        const f = Math.max(slump, caught);
        thigh = blend(thigh, s === 1 ? -87 : 26, f);
        knee = blend(knee, s === 1 ? 66 : 88, f);
        arm = blend(arm, -38, f);
        elbow = blend(elbow, -18, f);
      }
      if (cheer && !thief) {
        const lunge = ease(end / 0.16) - ease((end - 0.23) / 0.22);
        arm = blend(arm, -106 - 48 * cheer, cheer * 0.8 + lunge * 0.2);
        elbow = blend(elbow, -24, cheer);
        thigh = blend(thigh, s * 18 - 6, cheer);
        knee = blend(knee, 21, cheer);
        foot = blend(foot, 0, cheer);
      }
      j['thigh' + s].setRotationFromEuler(thigh, -s * 3, s * (3 + skidding * 8 + vault * 6));
      j['shin' + s].setRotationFromEuler(knee, 0, 0);
      j['foot' + s].setRotationFromEuler(foot - thigh - knee, 4 * s, 0);
      j['arm' + s].setRotationFromEuler(
        arm + impact * 33,
        s * (-9 - 8 * turn),
        s * (10 + vault * 26 + skidding * 25 + cheer * 25 + impact * 18),
      );
      j['fore' + s].setRotationFromEuler(elbow, s * 6, -s * 10);
    }
  }
}
