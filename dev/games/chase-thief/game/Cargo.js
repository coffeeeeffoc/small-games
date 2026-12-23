import { Sculpt,        } from './Sculpt.js';
import { rgb } from './Geometry.js';
                                                              

// These opaque meshes carry a surface identifier in the unused alpha channel.
// All details are indexed once per type / district / finish, never per frame.
const brass = '#ffbb45',
  steel = '#668398',
  edge = '#c5dee5',
  enamel = '#173354',
  boot = '#19253a',
  ivory = '#fff7dc';
class Cargo extends Sculpt {
  finish(id        , draw            ) {
    const from = this.data.colors.length;
    draw();
    for (let i = from + 3; i < this.data.colors.length; i += 4) this.data.colors[i] = id;
  }
  stud(x        , y        , z        , r = 0.026, col = brass) {
    this.bulge(col, x, y, z, r, r, r * 0.56, 8);
  }
  lamp(x        , y        , z        , wide         ) {
    const w = wide ? 0.245 : 0.137;
    this.plate(boot, x, y, z, w + 0.058, 0.15, 0.082, 0.038);
    this.plate('#c95c14', x, y, z - 0.044, w, 0.116, 0.034, 0.03);
    this.plate('#ffb315', x, y, z - 0.065, w - 0.026, 0.084, 0.016, 0.024);
    for (const i of [-1, 0, 1]) this.stud(x + i * w * 0.23, y + 0.004, z - 0.074, 0.019, '#fff898');
  }
  rail(high         , variant        , trim        ) {
    const post = high ? 0.977 : 0.764,
      h = high ? 1.33 : 0.32;
    const w = high ? 2.27 : 1.91,
      center = high ? 1.716 : 0.516,
      panel = high ? 0.785 : 0.473;
    const face = high
      ? ['#1067ae', '#0664ab', '#074b94'][variant]
      : ['#ce3026', '#de3624', '#b62620'][variant];
    for (const sign of [-1, 1]) {
      const x = sign * post;
      this.plate(boot, x, 0.062, 0, 0.324, 0.124, 0.6, 0.044);
      this.plate(steel, x, 0.129, 0, 0.275, 0.048, 0.38, 0.02);
      this.plate(enamel, x, h / 2 + 0.084, 0, 0.139, h, 0.142, 0.032);
      this.plate(steel, x, h / 2 + 0.08, -0.072, 0.069, h - 0.04, 0.025, 0.012);
      for (const k of [-1, 1]) this.stud(x + k * 0.105, 0.081, -0.288, 0.016, edge);
      if (high) {
        for (const b of [0, 1, 2])
          this.plate(
            b === 0 ? trim : b === 1 ? ivory : face,
            x,
            0.25 + b * 0.14,
            0,
            0.156,
            0.14,
            0.169,
            0.025,
          );
        this.plate('#203652', x, 1.2, 0, 0.205, 0.14, 0.19, 0.03);
        this.plate(brass, x, 1.254, 0, 0.209, 0.035, 0.192, 0.014);
      }
    }
    this.plate(enamel, 0, center, 0, w, panel, 0.248, 0.059);
    this.plate(edge, 0, center, -0.122, w - 0.032, panel - 0.025, 0.034, 0.048);
    this.plate(face, 0, center, -0.15, w - 0.052, panel - 0.054, 0.037, 0.037);
    this.plate(
      high ? '#5edbff' : '#ff8550',
      0,
      center + panel * 0.5 - 0.041,
      -0.171,
      w - 0.113,
      0.019,
      0.008,
      0.008,
    );
    if (high) {
      for (const x of [-0.71, 0, 0.71]) {
        for (const side of [-1, 1]) {
          this.quad(
            [
              [x, 1.408, -0.174],
              [x + 0.261 * side, 1.67, -0.174],
              [x + 0.261 * side, 1.884, -0.174],
              [x, 1.64, -0.174],
            ],
            rgb('#062e64'),
            [0, 0, -1],
          );
          this.quad(
            [
              [x, 1.461, -0.179],
              [x + 0.261 * side, 1.723, -0.179],
              [x + 0.261 * side, 1.914, -0.179],
              [x, 1.659, -0.179],
            ],
            rgb(ivory),
            [0, 0.23, -1],
          );
        }
      }
      this.plate('#82e3ff', 0, 1.338, -0.11, w - 0.025, 0.052, 0.141, 0.02);
    } else {
      const dir = variant === 1 ? -1 : 1;
      for (let i = -1.5; i <= 1.5; i++) {
        const x = i * 0.418;
        const strip      = [
          [x - 0.203 * dir, 0.319, -0.174],
          [x - 0.004 * dir, 0.319, -0.174],
          [x + 0.205 * dir, 0.711, -0.174],
          [x + 0.006 * dir, 0.711, -0.174],
        ];
        this.quad(strip, rgb(ivory), [0, 0.12, -1]);
      }
    }
    for (const sign of [-1, 1]) {
      this.lamp(sign * post, high ? 2.054 : 0.302, -0.19, !high);
      const x = sign * (w / 2 - 0.082);
      for (const dy of high ? [-0.282, 0.21] : [0.15]) {
        this.stud(x, center + dy, -0.175, 0.031, boot);
        this.stud(x, center + dy, -0.189, 0.021, edge);
      }
    }
  }
  load(cart         , variant        , district          , trim        ) {
    const wood = ['#ae5830', '#be7235', '#814229'][variant],
      plank = ['#de803c', '#e19746', '#b35e31'][variant];
    const w = cart ? 1.57 : 1.3,
      z = cart ? 0.542 : 0.494,
      base = cart ? 0.46 : 0.036;
    if (cart) {
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          const x = side * 0.674,
            zz = end * 0.363;
          this.bulge(boot, x, 0.233, zz, 0.104, 0.228, 0.228, 12);
          this.bulge(steel, x + side * 0.048, 0.233, zz, 0.086, 0.16, 0.16, 10);
          this.bulge(brass, x + side * 0.105, 0.233, zz, 0.043, 0.066, 0.066, 9);
        }
        this.plate(enamel, 0.535 * side, 0.42, 0, 0.086, 0.135, 1.16, 0.025);
        this.stripe(
          steel,
          [
            [side * 0.58, 0.58, 0.43],
            [side * 0.61, 0.84, 0.609],
            [side * 0.61, 1.18, 0.681],
          ],
          0.037,
        );
      }
      this.plate(steel, 0, 0.482, 0, w + 0.19, 0.124, z * 2 + 0.155, 0.044);
    }
    const layers = cart ? 3 : 4;
    this.finish(0.55, () => {
      this.box(0, base + layers * 0.201, 0, w, 0.402 * layers, z * 2, rgb(wood));
      for (let i = 0; i < layers; i++) {
        const y = base + i * 0.403;
        for (const end of [-1, 1]) {
          for (let j = 0; j < 3; j++)
            this.plate(
              (j + i + variant) % 3 ? plank : wood,
              0,
              y + 0.081 + j * 0.121,
              end * (z + 0.01),
              w - 0.08,
              0.114,
              0.054,
              0.018,
            );
          this.plate('#efac65', 0, y + 0.383, end * (z + 0.023), w + 0.014, 0.061, 0.089, 0.018);
        }
        for (const side of [-1, 1])
          this.box((side * w) / 2, y + 0.216, 0, 0.06, 0.349, z * 2, rgb(i % 2 ? wood : plank));
      }
      for (const side of [-1, 1])
        this.plate(
          '#fec078',
          side * (w / 2 - 0.051),
          base + 0.2 * layers,
          0,
          0.112,
          0.4 * layers,
          z * 2 + 0.137,
          0.016,
        );
    });
    for (const side of [-1, 1]) {
      this.plate(
        trim,
        side * (w / 2 - 0.169),
        base + 0.201 * layers,
        0,
        0.068,
        0.408 * layers,
        z * 2 + 0.16,
        0.018,
      );
      for (const y of [base + 0.08, base + 0.401 * layers - 0.087]) {
        this.plate(enamel, side * (w / 2 - 0.071), y, 0, 0.206, 0.147, z * 2 + 0.17, 0.018);
        this.stud(side * (w / 2 - 0.071), y, -z - 0.093);
      }
    }
    const top = base + 0.402 * layers;
    if (district === 'market' || cart) {
      const colors = [
        ['#ff9826', '#ffc02d'],
        ['#ec5834', '#ff6c34'],
        ['#78b549', '#c6d542'],
      ][variant];
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < 5; k++) {
          const x = (k - 2) * w * 0.162,
            y = top + 0.073 + 0.031 * Math.cos(k * 7 + j),
            d = (j - 0.5) * 0.38;
          this.bulge(colors[(k + j) % 2], x, y, d, 0.13, 0.137, 0.134, 9);
          this.bulge('#599437', x + 0.042, y + 0.117, d, 0.072, 0.024, 0.039, 7);
        }
    } else {
      this.plate(
        district === 'alley' ? '#407f91' : '#f3c36e',
        0.03,
        top + 0.107,
        0,
        w * 0.71,
        0.224,
        0.76,
        0.055,
      );
      for (const i of [-1, 1])
        this.plate('#704e29', 0.03 + i * 0.219, top + 0.11, 0, 0.051, 0.24, 0.77, 0.012);
    }
    // The crossed straps always sit in front of the parcel itself.
    const mark = -z - 0.119,
      y = cart ? 1.198 : 1.055;
    this.plate('#612e1e', 0, y, mark, 0.827, 0.732, 0.073, 0.061);
    this.plate('#c63421', 0, y, mark - 0.042, 0.786, 0.681, 0.025, 0.046);
    for (const side of [-1, 1]) {
      this.plate(ivory, 0, y + side * 0.304, mark - 0.059, 0.722, 0.021, 0.012, 0.01);
      this.quad(
        [
          [-0.275 * side, y - 0.145, mark - 0.063],
          [-0.147 * side, y - 0.247, mark - 0.063],
          [0.272 * side, y + 0.145, mark - 0.063],
          [0.148 * side, y + 0.247, mark - 0.063],
        ],
        rgb('#fff4b9'),
        [0, 0.24, -1],
      );
      for (const sign of [-1, 1]) this.stud(side * 0.334, y + sign * 0.236, mark - 0.06, 0.018);
    }
  }
}

function barrel(b       , variant        ) {
  const timber = ['#db722d', '#f38b29', '#a6542d'][variant];
  const along = (x        , r        , a        )    => [x, r * Math.cos(a), r * Math.sin(a)];
  const ns = 16;
  for (let i = 0; i < ns; i++) {
    const a = (i * Math.PI * 2) / ns,
      end = a + (Math.PI * 2) / ns - 0.009;
    const color = rgb(i % 3 === 0 ? '#c16127' : timber);
    for (const s of [-1, 1]) {
      b.quad(
        [
          along(0, 0.373, a),
          along(0.48 * s, 0.314, a),
          along(0.48 * s, 0.314, end),
          along(0, 0.373, end),
        ],
        color,
        [s * 0.12, Math.cos(a + 0.19), Math.sin(a + 0.19)],
      );
      b.quad(
        [
          along(0.48 * s, 0.314, a),
          along(0.48 * s, 0.314, end),
          [0.48 * s, 0, 0],
          [0.48 * s, 0, 0],
        ],
        rgb('#bf752d'),
        [s, 0, 0],
      );
    }
  }
  for (const x of [-0.43, -0.23, 0.23, 0.43]) {
    const r = 0.382 - Math.abs(x) * 0.122;
    const path = Array.from({ length: ns + 1 }, (_, i) => along(x, r, (i * Math.PI * 2) / ns));
    b.stripe(Math.abs(x) > 0.3 ? enamel : brass, path, 0.032);
    for (let i = 0; i < ns; i += 4) {
      const [u, v, w] = along(x, r + 0.033, (i * Math.PI * 2) / ns);
      b.bulge(ivory, u, v, w, 0.018, 0.018, 0.018, 7);
    }
  }
}
function coin(b       ) {
  // Serrated edge, inset gold field and a raised star with five tapered ridges.
  const polar = (t        , r        , z        )    => [Math.sin(t) * r, Math.cos(t) * r, z];
  const step = Math.PI / 12;
  for (let i = 0; i < 24; i++) {
    const a = i * step;
    const normal = polar(a + step * 0.5, 1, 0);
    b.quad(
      [
        polar(a, 0.232, -0.042),
        polar(a, 0.232, 0.042),
        polar(a + step, 0.232, 0.042),
        polar(a + step, 0.232, -0.042),
      ],
      rgb(i % 2 ? '#ffb00b' : '#e38605'),
      normal,
    );
    for (const s of [-1, 1]) {
      const ring = (lo        , hi        , z        , depth        , tint        , tilt        ) =>
        b.quad(
          [
            polar(a, lo, z * s),
            polar(a, hi, depth * s),
            polar(a + step, hi, depth * s),
            polar(a + step, lo, z * s),
          ],
          rgb(tint),
          polar(a + step * 0.5, tilt, s),
        );
      ring(0.232, 0.212, 0.042, 0.062, '#fff06b', 1.2);
      ring(0.212, 0.193, 0.062, 0.062, '#ffee6a', 0);
      ring(0.193, 0.178, 0.062, 0.046, '#e28709', -1.6);
      ring(0.178, 0, 0.046, 0.046, '#ffad0e', 0);
    }
  }
  for (const s of [-1, 1])
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5;
      for (const dir of [-1, 1]) {
        const inner = polar(a + (dir * Math.PI) / 5, 0.081, 0.05 * s);
        const mid = polar(a, 0.068, 0.093 * s);
        b.quad(
          [[0, 0, 0.102 * s], mid, polar(a, 0.163, 0.054 * s), inner],
          rgb(dir > 0 ? '#fff790' : '#ffde35'),
          polar(a + dir * 1.05, 0.83, s),
        );
      }
    }
}
// Keep the meshes and their cast shadows inside the established prop bounds.
// Each scale is applied once, before the immutable geometry goes into the cache.
function fitted(b        , type                                       , shadow = false) {
  const size                    = {
    beam: [1, 1, 0.639],
    crate: [0.684, 1, 0.711],
    cart: [1, 1, 0.81],
    barrel: [0.74, 0.861, 0.861],
  };
  const factor = size[type];
  if (!factor) return b.data;
  const { positions, normals } = b.data;
  for (let i = 0; i < positions.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      if (shadow && j === 1) continue;
      positions[i + j] *= factor[j];
      normals[i + j] /= factor[j];
    }
    if (type === 'cart' && !shadow) positions[i + 1] += 0.032;
  }
  return b.data;
}
export function cargoMesh(
  type                                       ,
  district           = 'old-town',
  variant = 0,
) {
  const b = new Cargo();
  const trim = (
    district === 'alley'
      ? ['#237184', '#58989b', '#365799']
      : district === 'market'
        ? ['#ed7737', '#96b936', '#d64335']
        : ['#2f97bf', '#e55e3d', '#18ada4']
  )[variant];
  if (type === 'coin') b.finish(0.15, () => coin(b));
  else if (type === 'barrel') barrel(b, variant);
  else if (type === 'barrier' || type === 'beam') b.rail(type === 'beam', variant, trim);
  else b.load(type === 'cart', variant, district, trim);
  return fitted(b, type);
}

// Project each prop onto the quay using the same sun direction as the runners.
// Model the space under a rail explicitly so its shadow also cues the action.
export function cargoShadow(type                              ) {
  const mesh = new Sculpt();
  const shade = [0.058, 0.133, 0.283, 0.315];
  const quad = (x        , z        , u        , v        , w        , d        ) =>
    mesh.quad(
      [
        [x - w, 0.019, z - d],
        [x + w, 0.019, z + d],
        [u + w, 0.019, v + d],
        [u - w, 0.019, v - d],
      ],
      shade,
      [0, 1, 0],
    );
  if (type === 'beam' || type === 'barrier') {
    const high = type === 'beam',
      post = high ? 0.977 : 0.764;
    const base = high ? 1.32 : 0.28,
      top = high ? 2.14 : 0.787;
    for (const side of [-1, 1]) {
      const x = post * side;
      quad(x, -0.309, x, 0.306, 0.164, 0);
      quad(x, 0, x + 0.76 * base, -0.45 * base, 0.091, 0.044);
    }
    const w = high ? 1.13 : 0.96;
    quad(0.76 * base - 0.08, -0.45 * base + 0.104, 0.76 * top + 0.08, -0.45 * top - 0.159, w, 0);
  } else if (type === 'barrel') {
    for (let i = 0; i < 14; i++) {
      const p = (k        ) => [
        0.28 + 0.755 * Math.cos((k * Math.PI) / 7),
        0.019,
        -0.17 + 0.441 * Math.sin((k * Math.PI) / 7),
      ];
      mesh.quad([[0.28, 0.019, -0.17], p(i), p(i + 1), [0.28, 0.019, -0.17]], shade, [0, 1, 0]);
    }
  } else {
    const w = type === 'cart' ? 0.852 : 0.742,
      d = type === 'cart' ? 0.611 : 0.578;
    quad(0, d, 0, -d, w, 0);
    quad(0, -d, 1.12, -d - 0.665, w, 0);
    quad(w, 0, w + 1.12, -0.665, 0, d);
  }
  return fitted(mesh, type, true);
}
