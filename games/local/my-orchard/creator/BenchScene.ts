import {
  type V,
  type View,
  type Geometry,
  Shape,
  Surface,
  add,
  all,
  clamp,
  instance,
  mix,
  mul,
  pi,
  project,
  rad,
  random,
  rgb,
  woodUV,
} from './Geometry';
import type { Workbench } from './Workbench';

// A removable bench on the reserved entry path. Quantities and completion
// still belong to the paid job. Each tool follows the same stroke as the
// small control at the bottom of the screen.
const origin: V = [0, 0.014, 7.2];
const top = 0.8;
export function benchLens(width: number, height: number): View {
  const pitch = -0.716,
    yaw = -0.125,
    fov = 1.02;
  const distance = Math.max(2.79, (1.96 * height) / width);
  const eye = add(
    origin,
    rad(-yaw, (Math.cos(pitch) + 0.126) * distance, 0.741 - Math.sin(pitch) * distance),
  );
  return { eye, yaw, pitch, fov, width, height };
}
export function onBench(view: View) {
  const o = project(view, add(origin, [0, top + 0.06, 0]));
  const right = project(view, add(origin, [0.62, top + 0.06, 0]));
  return { y: o.y, x: o.x - view.width / 2, span: right.x - o.x };
}

const iron = rgb(0x526066),
  brass = rgb(0xde9846),
  oak = rgb(0xbd8553),
  dark = rgb(0x67412a);
function create(action: string) {
  const base = new Shape('terrain'),
    tool = new Shape('terrain'),
    finished = new Shape('terrain');
  const contact = new Shape('shadow');
  const rng = random(14260);
  const wood = (p: V, w: number, h: number, d: number, c: V) =>
    base.block(p, w, h, d, woodUV, c, Surface.Bark);
  const rod = (g: Shape, a: V, b: V, r: number, c: V, r2 = r) =>
    g.rod(a, b, r, r2, c, 7, all, Surface.Matte);
  const edge = (x: number, z: number) => [x, top, z] as V;
  // Trestles, cross braces, mortised rails, bolts and individual boards.
  contact.disk([0, 0.002, 0], 1.19, 0.77, 0.62);
  for (const s of [-1, 1]) {
    wood([0, 0.58, 0.41 * s], 1.53, 0.116, 0.059, dark);
    wood([0, 0.237, 0.352 * s], 1.31, 0.067, 0.061, oak);
    wood([s * 0.651, 0.659, 0], 0.133, 0.071, 1.07, oak);
    for (const t of [-1, 1]) {
      const x = 0.654 * s,
        z = 0.354 * t;
      wood([x, 0, z], 0.119, 0.672, 0.127, oak);
      wood([x, 0.032, z], 0.128, 0.056, 0.135, iron);
      contact.disk([x, 0.004, z], 0.177, 0.145, 0.78);
      rod(base, [x, 0.62, t * 0.42], [x, 0.62, t * 0.452], 0.029, iron);
      base.globe([x, 0.62, t * 0.453], [0.026, 0.026, 0.008], brass, 7, 5);
      rod(base, [x, 0.31, z], [x * 0.52, 0.647, z], 0.038, oak);
    }
  }
  for (let i = 0; i < 6; i++) {
    const z = (i - 2.5) * 0.178;
    wood([0, 0.719, z], 1.66, 0.081, 0.174, mul(rgb(0xecbd84), 0.9 + rng() * 0.137));
    for (const s of [-1, 1]) base.globe(edge(s * 0.676, z), [0.013, 0.004, 0.013], iron, 7, 4);
  }
  // Brass rule along the near edge and an enamelled maker's plate.
  base.block([0, top, 0.467], 1.48, 0.008, 0.071, all, brass);
  for (let i = -28; i <= 28; i++) {
    const width = i % 4 === 0 ? 0.044 : 0.022;
    base.block([i * 0.025, top + 0.009, 0.435 + width / 2], 0.004, 0.003, width, all, dark);
  }
  base.block([0, 0.598, 0.438], 0.21, 0.071, 0.016, all, iron);
  for (const s of [-1, 1])
    base.globe([0.079 * s, 0.637, 0.454], [0.009, 0.009, 0.004], brass, 6, 4);
  if (action === '锯木下料') {
    // The blade slides across the grain of the board, teeth down.
    for (const side of [-1, 1]) {
      wood([0, top, side * 0.205], 0.345, 0.077, 0.39, rgb(0xffdc95));
      wood([side * 0.46, top, -0.346], 0.487, 0.055, 0.129, oak);
      base.block([side * 0.46, top + 0.055, -0.346], 0.37, 0.014, 0.046, all, iron);
      for (let i = 0; i < 5; i++)
        base.block([side * 0.46, top + 0.069, -0.364 + 0.009 * i], 0.19, 0.009, 0.006, all, brass);
    }
    base.block([0.237, top, 0.206], 0.093, 0.138, 0.076, all, iron);
    rod(base, [0.239, top + 0.127, 0.206], [0.061, top + 0.127, 0.206], 0.02, iron);
    rod(base, [0.063, top + 0.094, 0.206], [0.063, top + 0.147, 0.206], 0.031, brass);
    for (let i = 0; i < 65; i++) {
      const x = (rng() - 0.5) * 1.32,
        z = (rng() - 0.44) * 0.402;
      if (Math.abs(x) > 0.19)
        base.globe([x, top + 0.003, z], [0.009 + rng() * 0.016, 0.004, 0.007], rgb(0xffd688), 5, 3);
    }
    tool.block([-0.021, 0, 0], 0.862, 0.132, 0.017, all, rgb(0xbac7ce));
    tool.block([-0.018, 0.115, 0], 0.877, 0.022, 0.025, all, iron);
    for (let i = 0; i < 22; i++)
      rod(tool, [i * 0.038 - 0.423, 0.005, 0], [i * 0.038 - 0.407, -0.032, 0], 0.018, iron, 0.001);
    tool.block([0.379, -0.015, 0], 0.105, 0.174, 0.073, all, rgb(0x9d4023));
    for (const z of [-0.043, 0.043])
      tool.globe([0.374, 0.074, z], [0.023, 0.023, 0.008], brass, 8, 4);
    tool.branch(
      [
        [0.409, 0.131, 0],
        [0.546, 0.143, 0],
        [0.541, 0.014, 0],
        [0.403, 0.013, 0],
      ],
      [0.031, 0.029, 0.024, 0.034],
      9,
      rgb(0xa84522),
      all,
      Surface.Matte,
    );
  } else if (action === '扎束编草') {
    for (let i = 0; i < 107; i++) {
      const x = rng() * 1.38 - 0.69,
        y = top + 0.021 + rng() * 0.066;
      const straw = mix(rgb(0xb37524), rgb(0xffdd74), rng());
      rod(
        base,
        [x, y, -0.41 - rng() * 0.077],
        [x + (rng() - 0.5) * 0.076, y, 0.341 + rng() * 0.089],
        0.016,
        straw,
        0.009,
      );
    }
    for (const z of [-0.222, 0.18])
      rod(base, [-0.73, top + 0.102, z], [0.73, top + 0.102, z], 0.018, dark);
    for (const x of [-0.018, 0.018])
      rod(finished, [x, 0.108, -0.37], [x, 0.114, 0.33], 0.012, rgb(0x986231));
    for (const z of [-0.222, 0.18])
      finished.globe([0, 0.129, z], [0.047, 0.032, 0.046], rgb(0xf5bf69), 9, 5);
    for (let i = 0; i < 10; i++)
      rod(
        tool,
        [0, 0.035 * i, 0],
        [0, 0.035 * i + 0.039, 0],
        0.116 - 0.009 * (i % 2),
        rgb(0xd09338),
      );
    tool.globe([0, 0.358, 0], [0.111, 0.022, 0.111], rgb(0xffcb63));
    rod(tool, [0, 0.372, 0], [0, 0.383, 0], 0.051, dark, 0.001);
  } else if (action === '制坯烧瓦') {
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.155;
      wood([x, top, -0.044], 0.151, 0.045, 0.668, dark);
      base.block([x, top + 0.045, -0.044], 0.128, 0.033, 0.607, all, rgb(0xbf6641));
      for (const z of [-0.37, 0.286])
        base.block([x, top + 0.044, z], 0.145, 0.031, 0.054, all, iron);
    }
    for (let i = 0; i < 7; i++) {
      const f = i / 3 - 1;
      finished.block(
        [f * 0.055, 0.077, -0.045],
        0.019,
        0.014 + 0.031 * (1 - f * f),
        0.58,
        all,
        mul(rgb(0xdb8554), 1 - 0.24 * Math.abs(f)),
      );
    }
    tool.block([0, 0.006, 0], 0.173, 0.076, 0.362, woodUV, oak, Surface.Bark);
    rod(tool, [0, 0.073, 0], [0, 0.201, 0], 0.052, dark);
    tool.globe([0, 0.202, 0], [0.111, 0.071, 0.107], rgb(0xba7137));
  } else if (action === '缝制篷布') {
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * 0.099;
      const band = i % 2 ? rgb(0xf9edc7) : rgb(0x418b91);
      base.block([x, top, -0.06], 0.0991, 0.026, 0.67, all, band, Surface.Sleeve);
      rod(base, [x - 0.0495, top + 0.104, -0.356], [x + 0.0495, top + 0.104, -0.356], 0.103, band);
    }
    for (const s of [-1, 1]) {
      base.block([0, top + 0.027, 0.235 + 0.029 * s], 1.39, 0.009, 0.018, all, dark);
      rod(
        base,
        [s * 0.654, top + 0.104, -0.356],
        [s * 0.766, top + 0.104, -0.356],
        0.049,
        oak,
        0.031,
      );
    }
    for (let i = 0; i < 19; i++)
      base.globe([(i - 9) * 0.069, top + 0.028, 0.235], [0.012, 0.004, 0.008], dark, 6, 4);
    rod(finished, [-0.031, 0.034, 0.238], [0.03, 0.034, 0.238], 0.009, rgb(0xffb534));
    rod(tool, [0, 0, 0], [0.128, 0.217, 0.062], 0.003, rgb(0xd8e3f1), 0.015);
    tool.branch(
      [
        [0.121, 0.196, 0.057],
        [0.198, 0.236, 0.069],
        [0.245, 0.166, 0.046],
        [0.325, 0.072, 0.015],
      ],
      [0.006, 0.006, 0.006, 0.003],
      5,
      rgb(0xefae32),
      all,
      Surface.Matte,
    );
  } else {
    // Low mortar tray with a worn iron rim and sand along the back.
    base.block([0, top, -0.025], 1.381, 0.102, 0.778, all, iron);
    for (const s of [-1, 1]) {
      base.block([s * 0.67, top + 0.102, -0.025], 0.05, 0.093, 0.78, all, iron);
      base.block([0, top + 0.102, s * 0.371 - 0.025], 1.348, 0.093, 0.039, all, iron);
    }
    for (let i = 0; i < 82; i++) {
      const x = rng() * 1.09 - 0.545,
        z = rng() * 0.49 - 0.258;
      base.globe(
        [x, top + 0.101, z],
        [0.108, 0.045 + rng() * 0.048, 0.087],
        mix(rgb(0x958c79), rgb(0xbdb5a1), rng()),
        7,
        4,
      );
    }
    tool.block([0, 0, 0], 0.254, 0.022, 0.185, all, rgb(0xb6bcc0));
    rod(tool, [0, 0.015, 0], [0.063, 0.134, 0.049], 0.017, iron);
    rod(tool, [-0.025, 0.122, 0.034], [0.229, 0.16, 0.096], 0.033, rgb(0xb4512a));
    finished.globe([0, 0.169, -0.025], [0.62, 0.043, 0.34], rgb(0x857f76), 17, 6);
  }
  return {
    base: base.finish(),
    tool: tool.finish(),
    finished: finished.size ? finished.finish() : undefined,
    shadow: contact.finish(),
  };
}

export class BenchScene {
  private props = new Map<string, ReturnType<typeof create>>();
  draw(bench: Workbench) {
    const { action, hand, effort, lift, pressed } = bench;
    let props = this.props.get(action);
    if (!props) this.props.set(action, (props = create(action)));
    const { base, tool, finished, shadow } = props;
    const models = [instance(shadow, origin), instance(base, origin)];
    const x = clamp((hand - 195) / 120, -1, 1);
    const put = (mesh: Geometry, p: V, yaw = 0) => models.push(instance(mesh, add(origin, p), yaw));
    if (action === '锯木下料') put(tool, [x * 0.25 - 0.065, top + 0.085 - 0.042 * effort, 0]);
    else if (action === '拌砂浆') {
      if (finished && effort > 0.02)
        models.push(
          instance(finished, add(origin, [0, top, 0]), 0, [
            0.32 + 0.68 * effort,
            1,
            0.48 + 0.52 * effort,
          ]),
        );
      put(tool, [0.469 * x, top + 0.185, 0.009 * lift], 0.57 * Math.sin(effort * 17));
    } else {
      const straw = action === '扎束编草',
        clay = action === '制坯烧瓦';
      const spacing = straw ? 0.25 : clay ? 0.155 : 0.069;
      const half = straw ? 2.5 : clay ? 4 : 9;
      if (finished) for (const i of pressed) put(finished, [(i - half) * spacing, top, 0]);
      const pos = clay ? Math.round(x * 4) * spacing : 0.622 * x;
      const push = clay ? 0.014 * (1 - Math.cos((pressed.size * pi) / 2)) : 0;
      put(
        tool,
        [
          pos,
          top + (straw ? 0.14 : clay ? 0.113 + push : 0.042),
          straw ? -0.025 : clay ? -0.041 : 0.235,
        ],
        straw ? x * 6 : 0,
      );
    }
    return models;
  }
}
