import {
  Shape,
  Surface,
  V,
  add,
  all,
  along,
  gray,
  mix,
  mul,
  pi,
  rad,
  random,
  rgb,
  tiles,
  turn,
  up,
  woodUV,
} from './Geometry';
import { colours } from './Joinery';
import { floorHeight } from './Walkways';
import { peelColour } from './Cultivars';

// Local coordinates in metres. The front edge is +Z. Real boards, tenons,
// overlapping courses and nail heads keep the pieces readable from below.
export function carpentry(k: number, c: number, on = true, detail = true, loaded = false) {
  const g = new Shape('terrain'),
    shade = new Shape('shadow');
  const grain = random(1741 + k * 47 + c),
    accent = rgb(colours[c]),
    natural = rgb(0xeec89a);
  const tint = (v: V, f = 0.62) => (c ? mix(v, accent, f) : v);
  const timber = tint(natural),
    frame = tint(rgb(0xb6855c), 0.38),
    dark = rgb(0x765137),
    brass = rgb(0xc89546),
    iron = rgb(0x495054);
  const stone = tiles(24, 8, 4),
    fabric = Surface.Sleeve,
    sides = [-1, 1];
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: V,
    s = Surface.Matte,
  ) =>
    g.block(
      [x, y, z],
      w,
      h,
      d,
      s === Surface.Bark ? woodUV : s === Surface.Rock ? stone : all,
      color,
      s,
    );
  const board = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color = timber,
  ) => box(x, y, z, w, h, d, mul(color, 0.94 + 0.12 * grain()), Surface.Bark);
  const post = (x: number, z: number, h: number, w = 0.105) => {
    board(x, 0, z, w, h, w, frame);
    box(x, 0, z, w + 0.024, 0.14, w + 0.024, iron);
    if (detail) {
      box(x, 0.132, z, w + 0.03, 0.018, w + 0.03, brass);
      board(x, h - 0.072, z, w + 0.024, 0.058, w + 0.024);
    }
  };
  const rod = (a: V, b: V, w: number, color = frame, s = Surface.Bark) =>
    g.rod(a, b, w, w, color, detail ? 8 : 5, woodUV, s);
  const ball = (
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    color: V,
    s = Surface.Matte,
  ) =>
    g.globe(
      [x, y, z],
      [rx, ry, rz],
      color,
      detail ? 10 : 6,
      detail ? 6 : 4,
      s,
      s === Surface.Rock ? stone : all,
    );
  const pin = (x: number, y: number, z: number) => {
    if (detail) ball(x, y, z, 0.013, 0.013, 0.011, iron, Surface.Bronze);
  };
  const struts = (h: number, w: number, d: number) => {
    for (const i of sides)
      for (const j of sides) {
        board(i * w, 0, j * d, 0.07, h, 0.07, frame);
        if (detail) board(i * w, 0.032, j * d, 0.082, 0.03, 0.082, dark);
      }
  };
  const blossoms = (y: number, span: number, n: number) => {
    const petals = rgb([0xf3bc29, 0xdd3c59, 0x9f73f3, 0xfff5e0][c]);
    for (let i = 0; i < n; i++) {
      const x = (grain() - 0.5) * span,
        z = (grain() - 0.5) * 0.33;
      const top = y + 0.11 + grain() * 0.21;
      rod([x * 0.89, y - 0.03, z * 0.7], [x, top, z], 0.009, rgb(0x54732a), Surface.Matte);
      for (const s of sides) {
        const a = grain() * turn;
        const center: V = [x, y + 0.083, z],
          p = rad(a, 0.105, 0.062),
          q = rad(a + 1.57, 0.04);
        g.quad(
          along(center, q, -0.5),
          q,
          p,
          all,
          rgb(s > 0 ? 0x79ae36 : 0x407338),
          Surface.Matte,
          up,
        );
      }
      if (detail)
        for (let j = 0; j < 5; j++) {
          const p = rad((j * turn) / 5, 0.036);
          ball(x + p[0], top, z + p[2], 0.031, 0.023, 0.032, petals);
        }
      ball(x, top + 0.009, z, 0.027, 0.026, 0.027, detail ? rgb(0xdc7621) : petals);
    }
  };
  if (k <= 5) {
    const h = floorHeight;
    box(0, 0, 0, 1.196, h - 0.012, 1.196, k === 4 ? dark : rgb(0x6a5b50));
    if (k === 0 || k === 4) {
      const count = k === 0 ? 6 : 13;
      for (let i = 0; i < count; i++) {
        const z = -0.6 + (1.2 * (i + 0.5)) / count;
        if (k === 0) {
          board(0, h - 0.018, z, 1.194, 0.018, 1.2 / count - 0.007);
          for (const side of sides) pin(0.519 * side, h - 0.005, z);
        } else
          box(
            0,
            h - 0.016,
            z,
            1.196,
            0.016,
            0.091,
            tint(rgb(0xe7b75b, 0.85 + 0.24 * grain())),
            Surface.Thatch,
          );
      }
      if (k === 4)
        for (const i of [-0.51, -0.45, 0.45, 0.51]) box(i, h, 0, 0.025, 0.005, 1.19, tint(dark));
    } else if (k === 1) {
      box(0, h - 0.023, 0, 1.185, 0.023, 1.185, tint(rgb(0xb1a99b)), Surface.Rock);
    } else if (k === 5) {
      const n = detail ? 9 : 4;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = 1.15 * ((i + 0.5) / n - 0.5),
            z = 1.15 * ((j + 0.5) / n - 0.5);
          if (Math.abs(x) < 0.38) continue;
          ball(x, h - 0.009, z, 0.46 / n, 0.024, 0.51 / n, gray(0.39 + 0.38 * grain()));
        }
      for (const s of sides)
        box(0.077 * s, h - 0.024, 0.283 * s, 0.73, 0.029, 0.477, tint(rgb(0xafb1ab)), Surface.Rock);
    } else {
      const rows = k === 2 ? 6 : 3;
      for (let j = 0; j < rows; j++) {
        const step = 2.4 / rows;
        for (let x = -0.6 - ((j % 2) * step) / 2; x < 0.598; x += step) {
          const l = Math.max(-0.6, x),
            r = Math.min(0.6, x + step);
          box(
            (l + r) / 2,
            h - 0.02,
            -0.6 + ((j + 0.5) * 1.2) / rows,
            r - l - 0.009,
            0.02,
            1.2 / rows - 0.009,
            tint(rgb(k === 2 ? 0xd47b52 : 0x98a6a6, 0.78 + 0.3 * grain())),
            Surface.Rock,
          );
        }
      }
    }
  } else if (k <= 11) {
    const z = 0.598;
    shade.disk([0, 0.004, 0.5], 0.97, 0.31, 0.53);
    if (k === 9) {
      box(0, 0, z, 1.194, 2.12, 0.108, rgb(0xb1a68b));
      const rows = detail ? 14 : 7;
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < 3 + (i % 2); j++) {
          const x = j * 0.4 - (i % 2) * 0.2,
            l = Math.max(x, 0),
            r = Math.min(1.2, x + 0.4);
          box(
            (l + r) / 2 - 0.6,
            (i * 2.12) / rows,
            z,
            r - l - 0.008,
            2.12 / rows - 0.009,
            0.123,
            tint(rgb(0xc26948, 0.83 + 0.24 * grain())),
            Surface.Rock,
          );
        }
      box(0, 2.12, z, 1.198, 0.06, 0.17, gray(0.59), Surface.Rock);
    } else if (k === 11) {
      for (let j = 0; j < 7; j++) {
        const x = (j - 3) * 0.168,
          h = 0.28 + grain() * 0.066;
        rod([x, 0, z], [x, 0.235, z], 0.034);
        ball(x, 0.348, z, 0.16, h + 0.046, 0.162, rgb(0x57962c, 0.71 + 0.44 * grain()));
        if (detail)
          for (let i = 0; i < 5; i++)
            ball(
              x + grain() * 0.13 - 0.06,
              h + 0.337,
              z + grain() * 0.22 - 0.11,
              0.052,
              0.052,
              0.05,
              tint(rgb(0xf2bb55)),
            );
      }
    } else {
      const h = k === 6 ? 0.95 : 2.18;
      for (const s of sides) post(s * 0.546, z, h, 0.096);
      if (k === 6) {
        for (const y of [0.23, 0.66]) board(0, y, z, 1.08, 0.095, 0.064, frame);
        for (let j = -2; j <= 2; j++) {
          const x = j * 0.218;
          board(x, 0.073, z + 0.052, 0.142, 0.714, 0.043);
          for (const s of sides)
            rod([x + s * 0.052, 0.779, z + 0.052], [x, 0.857, z + 0.052], 0.029, timber);
          pin(x, 0.284, 0.677);
          pin(x, 0.703, 0.677);
        }
      } else {
        board(0, 2.063, z, 1.19, 0.108, 0.126);
        if (k === 10) {
          for (const s of sides) {
            rod([s * 0.52, 1.78, z], [s * 0.271, 2.087, z], 0.047);
            rod([s * 0.578, 2.14, z], [0, 2.3, z], 0.055, timber);
          }
          box(0, 1.992, z, 0.213, 0.107, 0.144, brass, Surface.Bronze);
        } else {
          for (let j = 0; j < 13; j++) {
            if (k === 8 && j > 4 && j < 11) continue;
            board(0, 0.023 + 0.157 * j, z, 1.044, 0.152, 0.072);
          }
          if (k === 8) {
            for (const i of [-2, -1, 0, 1, 2])
              board(i * 0.164, 0.781, z, 0.026, 0.973, 0.032, frame);
            for (const y of [0.805, 1.116, 1.497, 1.722])
              board(0, y, z, 1.039, 0.035, 0.042, frame);
            board(0, 0.73, z, 1.16, 0.075, 0.196);
          } else rod([-0.49, 0.12, 0.657], [0.49, 1.955, 0.657], 0.044);
        }
      }
    }
  } else if (k === 12) {
    for (const i of sides) {
      for (const j of sides) {
        post(i * 0.535, j * 0.535, 2.18, 0.103);
        rod([i * 0.535, 1.813, j * 0.535], [i * 0.243, 2.119, j * 0.535], 0.041);
        rod([i * 0.535, 1.813, j * 0.535], [i * 0.535, 2.119, j * 0.243], 0.041);
        shade.disk([i * 0.535, 0.004, j * 0.535], 0.236, 0.224, 0.72);
      }
      board(0, 2.105, i * 0.535, 1.194, 0.113, 0.116);
      board(i * 0.535, 2.105, 0, 0.116, 0.107, 1.032);
    }
  } else if (k <= 16) {
    if (k === 15) {
      for (let i = -3; i <= 3; i++) board(i * 0.179, 2.205, 0, 0.07, 0.064, 1.19);
      for (let i = 0; i < 26; i++) {
        const x = grain() * 1.124 - 0.562,
          z = grain() * 1.126 - 0.563;
        ball(
          x,
          2.29 + grain() * 0.041,
          z,
          0.126,
          0.061,
          0.129,
          tint(rgb(0x6d9731, 0.7 + grain() * 0.5), 0.24),
        );
        if (i % 5 === 1)
          for (let j = 0; j < 9; j++) {
            const p = rad(j * 2.4, 0.065 * (1 - j / 10));
            ball(x + p[0], 2.2 - j * 0.023, z + p[2], 0.038, 0.044, 0.038, tint(rgb(0x6e4189)));
          }
      }
    } else {
      const peak = k === 16 ? 2.44 : 2.59,
        drop = peak - 2.205;
      const colour = tint(rgb(k === 13 ? 0xeaba69 : k === 14 ? 0x627789 : 0x318370));
      for (const side of sides) {
        const roof = (x: number, t: number): V => [x, peak - drop * t, side * 0.598 * t];
        const n: V = [0, 0.83, 0.55 * side];
        g.quad(
          roof(-0.598, 0),
          [1.195, 0, 0],
          [0, -drop, 0.6 * side],
          all,
          mul(colour, 0.69),
          Surface.Matte,
          n,
        );
        for (const x of [-0.534, 0.534]) rod(roof(x, 0), roof(x, 1), 0.043);
        if (k === 13) {
          const strips = detail ? 26 : 10;
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < strips; i++) {
              const a = 1.2 / strips,
                x = i * a - 0.6;
              const p = add(roof(x, j / 3), [0, 0.046, 0]),
                v: V = [0, -drop * 0.36, 0.205 * side];
              const t = mul(colour, 0.82 + 0.24 * grain());
              g.quad(p, [a + 0.001, 0, 0], v, [grain(), 0, 0.068, 1], t, Surface.Thatch, n);
              g.quad(
                add(p, v),
                [a, 0, 0],
                [0, -0.048 - 0.044 * grain(), 0.009 * side],
                all,
                mul(t, 0.69),
                Surface.Thatch,
                n,
              );
            }
          for (const x of [-0.494, 0.494])
            rod(add(roof(x, 0), [0, 0.051, 0]), add(roof(x, 1), [0, 0.045, 0]), 0.017, dark);
        } else if (k === 14) {
          for (let i = 0; i <= 8; i++)
            rod(
              roof(-0.567 + 0.142 * i, 0),
              roof(-0.567 + 0.142 * i, 1),
              0.033,
              colour,
              Surface.Matte,
            );
          for (let i = 0; i < 5; i++)
            rod(
              roof(-0.592, i * 0.249),
              roof(0.592, i * 0.249),
              0.021,
              mul(colour, 0.84),
              Surface.Matte,
            );
        } else
          for (let i = 0; i < 8; i++) {
            const p = add(roof(-0.6 + 0.15 * i, 0), [0, 0.025, 0]),
              color = i % 2 ? colour : rgb(0xffeecb);
            g.quad(p, [0.15, 0, 0], [0, -drop, 0.598 * side], all, color, fabric, n);
            g.quad(
              add(p, [0, -drop, 0.598 * side]),
              [0.15, 0, 0],
              [0, -0.138, 0],
              all,
              color,
              fabric,
              [0, 0, side],
            );
          }
        board(0, 2.13, side * 0.55, 1.198, 0.089, 0.09, frame);
        if (k !== 16) {
          const x = side * 0.555,
            normal: V = [side, 0, 0],
            panelColor = mul(timber, 0.73);
          const start = g.vertex([x, 2.174, -0.545], normal, panelColor, Surface.Bark, 0.75, 0.17);
          g.vertex([x, 2.174, 0.545], normal, panelColor, Surface.Bark, 0.98, 0.17);
          g.vertex([x, peak, 0], normal, panelColor, Surface.Bark, 0.858, 0.05);
          g.tri(start, start + 1, start + 2);
        }
      }
      rod(
        [-0.594, peak + 0.06, 0],
        [0.594, peak + 0.06, 0],
        0.049,
        k === 14 ? colour : frame,
        k === 14 ? Surface.Matte : Surface.Bark,
      );
    }
    shade.disk([0.25, 0.005, -0.208], 1.42, 1.29, 0.43);
  } else {
    shade.disk([0.086, 0.004, -0.064], 0.89, 0.668, 0.54);
    if (k === 17) {
      struts(0.442, 0.411, 0.187);
      for (let j = -1; j <= 1; j++) board(0, 0.423, 0.151 * j, 1.025, 0.052, 0.142);
      for (const s of sides) {
        board(s * 0.412, 0.365, -0.224, 0.068, 0.56, 0.066, frame);
        board(s * 0.451, 0.468, 0.134, 0.04, 0.18, 0.052);
        board(s * 0.451, 0.632, 0, 0.088, 0.044, 0.52);
      }
      for (const y of [0.64, 0.793]) {
        board(0, y, -0.209, 0.996, 0.123, 0.052);
        for (const s of sides) pin(s * 0.412, y + 0.06, -0.176);
      }
      box(0, 0.475, 0, 0.812, 0.045, 0.39, tint(rgb(0x648f82)), fabric);
    }
    if (k === 18) {
      struts(0.681, 0.368, 0.259);
      for (const s of sides) board(0, 0.567, s * 0.26, 0.787, 0.099, 0.069, frame);
      for (let i = -2; i <= 2; i++) board(0, 0.672, i * 0.137, 0.978, 0.064, 0.131);
      ball(-0.042, 0.816, -0.104, 0.108, 0.101, 0.106, tint(rgb(0x8a4632)), Surface.Glaze);
      rod([-0.127, 0.831, -0.1], [-0.219, 0.901, -0.09], 0.023, dark, Surface.Matte);
      ball(-0.042, 0.921, -0.104, 0.069, 0.019, 0.07, brass);
      for (const s of sides) {
        ball(s * 0.243, 0.749, 0.086, 0.105, 0.017, 0.093, rgb(0xe2ecd9), Surface.Glaze);
        ball(s * 0.243, 0.781, 0.086, 0.06, 0.042, 0.06, rgb(0xf8ecd7), Surface.Glaze);
        ball(s * 0.243, 0.815, 0.086, 0.046, 0.008, 0.046, rgb(0xba7038));
      }
    }
    if (k === 19) {
      post(0, 0, 1.35, 0.108);
      board(0, 1.302, 0, 0.351, 0.06, 0.351, frame);
      box(
        0,
        1.364,
        0,
        0.235,
        0.294,
        0.235,
        on ? rgb(0xffdc84) : gray(0.33),
        on ? Surface.Shade : fabric,
      );
      for (const i of sides)
        for (const j of sides) board(i * 0.13, 1.357, j * 0.13, 0.027, 0.327, 0.027, dark);
      board(0, 1.648, 0, 0.369, 0.052, 0.369, frame);
      box(0, 1.699, 0, 0.298, 0.071, 0.298, iron);
      ball(0, 1.791, 0, 0.062, 0.057, 0.062, brass, Surface.Bronze);
    }
    if (k === 20 || k === 24) {
      struts(1.15, 0.45, 0.227);
      for (const y of k === 24 ? [0.365, 0.711, 1.057] : [0.701]) {
        if (k === 24) {
          // Inclined, slatted trays admit air underneath each slice.
          for (let t = -4; t <= 4; t++)
            board(0, y + 0.053 - t * 0.012, t * 0.061, 1.047, 0.031, 0.054);
          for (const side of sides)
            board(0, y + 0.063 - side * 0.05, side * 0.271, 1.052, 0.067, 0.033, frame);
          if (loaded)
            for (let i = -2; i <= 2; i++)
              ball(i * 0.179, y + 0.109, 0, 0.073, 0.025, 0.081, rgb(0xeab83d));
          continue;
        }
        board(0, y, 0, 1.047, 0.055, 0.572);
        for (const i of sides) board(0, y, i * 0.271, 1.052, 0.14, 0.035, frame);
        for (let j = 0; j < 7; j++)
          for (let t = -1; t <= 1; t++) {
            const color = rgb([0xcd3022, 0xf59022, 0x95b827][Math.floor(j / 2.4)]);
            ball(
              (j - 3) * 0.135,
              y + 0.117 + grain() * 0.028,
              t * 0.131,
              0.065,
              0.068,
              0.065,
              color,
            );
          }
      }
      if (k === 20) {
        for (let i = 0; i < 5; i++) board(0, i * 0.12 + 0.107, 0.238, 1.007, 0.11, 0.04);
        for (let i = 0; i < 7; i++)
          box(
            (i - 3) * 0.154,
            1.141,
            0,
            0.152,
            0.09,
            0.693,
            i % 2 ? rgb(0xffefce) : tint(rgb(0xb94629)),
            fabric,
          );
        box(0, 0.277, 0.26, 0.336, 0.247, 0.028, frame);
        ball(0, 0.39, 0.292, 0.065, 0.061, 0.03, rgb(0xd74423));
      }
    }
    if (k === 21 || k === 27) {
      const count = k === 21 ? 4 : 2;
      for (let j = 0; j < count; j++)
        for (let i = 0; i < 14; i++) {
          const a = ((i + 0.5 * (j % 2)) * turn) / 14,
            p = rad(a, 0.398, 0.078 + j * 0.133);
          ball(
            p[0],
            p[1],
            p[2],
            0.112,
            0.085,
            0.11,
            tint(rgb(0x9f978a, 0.76 + 0.31 * grain())),
            Surface.Rock,
          );
        }
      if (k === 21) {
        for (const s of sides) post(0.402 * s, 0, 1.54);
        board(0, 1.457, 0, 1.04, 0.099, 0.214);
        rod([-0.525, 1.11, 0], [0.522, 1.11, 0], 0.049, frame);
        rod([0.509, 1.11, 0], [0.509, 0.91, 0.08], 0.026, iron, Surface.Matte);
        rod([0, 1.11, 0.032], [0, 0.563, 0.032], 0.011, dark);
        g.rod([0, 0.45, 0], [0, 0.684, 0], 0.101, 0.143, timber, 14, woodUV);
        ball(0, 0.364, 0, 0.322, 0.008, 0.322, rgb(0x478984), Surface.Water);
      } else {
        for (let i = 0; i < 7; i++) {
          const p = rad(i * 2.4, 0.26, 0.122);
          rod(p, [0, 0.249, 0], 0.045, dark);
          if (on) {
            const base: V = [p[0] * 0.41, 0.229, p[2] * 0.41];
            const mid: V = [p[0] * 0.31, 0.359, p[2] * 0.31];
            const tip: V = [p[0] * 0.17, 0.471 + 0.25 * grain(), p[2] * 0.17];
            const colour = i % 2 ? rgb(0xffb82e) : rgb(0xff8120);
            g.branch([base, mid, tip], [0.055, 0.091, 0.004], 7, colour, all, Surface.Flame);
          }
        }
      }
    }
    if (k === 22 || k === 26) {
      if (k === 22) {
        for (let j = 0; j < 3; j++) board(0, j * 0.116, 0, 0.978, 0.11, 0.475);
        for (const s of sides) board(s * 0.378, 0.026, 0.251, 0.069, 0.314, 0.03, frame);
        box(0, 0.326, 0, 0.934, 0.026, 0.421, rgb(0x492a1c));
      } else {
        g.rod([0, 0, 0], [0, 0.343, 0], 0.171, 0.252, accent, 16, all, Surface.Glaze);
        g.rod([0, 0.308, 0], [0, 0.378, 0], 0.279, 0.279, accent, 16, all, Surface.Glaze);
        ball(0, 0.363, 0, 0.256, 0.024, 0.256, dark);
      }
      blossoms(0.361, k === 22 ? 0.855 : 0.313, detail ? 13 : 4);
    }
    if (k === 23) {
      for (const s of sides) {
        board(s * 0.366, 0, 0, 0.046, 0.435, 0.759);
        g.quad(
          [0, 0.777, -0.428],
          [s * 0.492, -0.336, 0],
          [0, 0, 0.856],
          all,
          tint(rgb(0xae512b)),
          Surface.Thatch,
          [0.56 * s, 0.84, 0],
        );
        rod([0, 0.772, 0.43], [s * 0.499, 0.436, 0.43], 0.03, frame);
      }
      board(0, 0, -0.354, 0.735, 0.612, 0.046);
      box(0, 0.01, 0, 0.716, 0.137, 0.77, rgb(0xffcd83), Surface.Thatch);
      ball(0, 0.137, 0.105, 0.298, 0.053, 0.276, tint(rgb(0xb74e37)), fabric);
    }
    if (k === 25) {
      for (const s of sides) {
        rod([s * 0.364, 0, 0.221], [0, 2, 0], 0.057);
        rod([s * 0.364, 0, -0.221], [0, 2, 0], 0.057);
        board(0, 0.774, 0.111 * s, 0.514, 0.082, 0.066);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i * pi) / 2,
          p: V = [0.107 * Math.cos(a), 1.99 + 0.107 * Math.sin(a), 0.174];
        const v: V = [Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0],
          q: V = [-0.171 * Math.sin(a), 0.171 * Math.cos(a), 0];
        g.quad(p, v, q, all, i % 2 ? tint(rgb(0xc73e2a)) : rgb(0xfff2cf), Surface.Sail, [0, 0, 1]);
        g.quad(add(p, [0, 0, 0.004]), v, mul(q, 0.163), all, dark, Surface.Sail, [0, 0, 1]);
      }
      ball(0, 1.99, 0.169, 0.119, 0.119, 0.114, brass, Surface.Bronze);
    }
    if (on && (k === 19 || k === 27)) {
      const r = k === 19 ? 1.51 : 1.24;
      shade.quad(
        [-r, 0.007, -r],
        [2 * r, 0, 0],
        [0, 0, 2 * r],
        all,
        [0.097, 1, 0],
        Surface.Shadow,
        up,
      );
    }
  }
  return [g.finish(), shade.finish()].filter((m) => m.indices16.length > 0);
}

// Three fruits, one per tray. The rings share a thin coloured rind and a
// lighter cut side. Citrus pith and star-fruit lobes remain visible up close.
export function driedSlices(kind: number, done: boolean, detail: boolean) {
  const g = new Shape('solid'),
    rng = random(716 + kind * 99);
  const peel = rgb(peelColour(kind));
  const citrus = [2, 8, 9, 10, 11].includes(kind);
  const small = [4, 9, 16, 17, 18, 26, 27, 28].includes(kind);
  const bright = rgb(
    [6, 16, 17, 28, 29].includes(kind)
      ? 0xfff9ed
      : kind === 24
        ? 0xc3dc75
        : [1, 12, 13, 14, 20].includes(kind)
          ? 0xffb745
          : [15, 21, 25].includes(kind)
            ? 0xf48c70
            : 0xffe8ae,
  );
  const flesh = citrus
    ? mix(peel, rgb(0xffe7a6), 0.48)
    : small
      ? mix(peel, bright, 0.18)
      : mix(peel, bright, 0.89);
  const crust = mix(peel, rgb(0x6e321f), done ? 0.44 : 0.04);
  const surface = mix(flesh, rgb(0xb5692e), done ? 0.42 : 0);
  const steps = detail ? 20 : 8;
  const normal: V = [0, 0.982, 0.191];
  for (const y of [0.365, 0.711, 1.057])
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.213 + (rng() - 0.5) * 0.018,
          z = side * 0.124 + (rng() - 0.5) * 0.013;
        const h = y + 0.085 - z * 0.196;
        const phase = turn * rng(),
          size = (done ? 0.079 : 0.096) * (0.91 + 0.12 * rng()),
          height = done ? 0.014 : 0.031;
        if (small && !citrus) {
          const r = size * 0.55;
          g.globe(
            [x, h + r * 0.7, z],
            [r, 0.72 * r, r * 0.96],
            crust,
            detail ? 8 : 5,
            detail ? 6 : 3,
          );
          continue;
        }
        const core = g.vertex([x, h + height, z], normal, mix(surface, crust, 0.49));
        for (let n = 0; n <= steps; n++) {
          const a = (n * turn) / steps + phase;
          const r =
            size * (kind === 22 ? 0.78 + 0.22 * Math.cos(5 * a) : 1 + 0.038 * Math.sin(3 * a));
          const p = rad(a, r);
          const at = (k: number, rise: number): V => [
            x + p[0] * k,
            h + rise - p[2] * k * 0.196,
            z + p[2] * k,
          ];
          const lift = height * (1 + 0.23 * Math.sin(3 * a + phase));
          const direction: V = [Math.sin(a), 0.14, Math.cos(a)];
          const k = g.vertex(at(0.22, height), normal, mix(surface, bright, 0.45));
          g.vertex(at(0.88, lift), normal, citrus && n % 2 ? bright : surface);
          g.vertex(at(0.97, lift), normal, crust);
          g.vertex(at(1, 0), direction, crust);
          if (n) {
            g.tri(core, k - 4, k);
            for (let j = 0; j < 3; j++) g.panel(k + j - 4, k + j - 3, k + j, k + j + 1);
          }
        }
      }
  return g.finish();
}
