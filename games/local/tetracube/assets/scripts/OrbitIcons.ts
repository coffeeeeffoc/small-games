import type { TetracubeView } from './TetracubeView';

type XY = [number, number];
export function glyph(
  u: TetracubeView,
  name: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  layer: number,
) {
  const p = ([a, b]: XY) => ({ x: x + a * size, y: y + b * size });
  const lines = (a: XY[], width = 0.098, c = fill) => {
    u.path(a.map(p), c, width * size, layer);
  };
  const shape = (a: XY[], c = fill, edge = '') =>
    u.polygon(a.map(p), c, edge, Math.max(0.85, 0.05 * size), layer);
  const circle = (a: number, b: number, r: number, c = fill, edge = '', width = 0.06) =>
    u.dot(x + a * size, y + b * size, size * r, c, edge, size * width, layer);
  const ring = (a: number, b: number, r: number, width = 0.09, c = fill) =>
    circle(a, b, r, '#00000000', c, width);
  const block = (a: number, b: number, w: number, h: number, r = 0.06, c = fill) =>
    u.panel(x + a * size, y + b * size, w * size, h * size, c, '', r * size, layer);
  const arrow = (a: XY, b: XY, w = 0.1, c = fill) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const k = 0.21 / Math.hypot(dx, dy),
      s = dx * k,
      t = dy * k;
    lines([a, [b[0] - s * 0.65, b[1] - t * 0.65]], w, c);
    shape(
      [b, [b[0] - s + t * 0.78, b[1] - t - s * 0.78], [b[0] - s - t * 0.78, b[1] - t + s * 0.78]],
      c,
    );
  };
  if (name === 'play') {
    shape(
      [
        [-0.27, -0.4],
        [0.41, 0],
        [-0.27, 0.4],
      ],
      fill,
    );
  } else if (name === 'back' || name === 'forward' || name === 'up' || name === 'down') {
    const h = name === 'up' || name === 'down' ? 0 : name === 'back' ? -1 : 1;
    const v = h ? 0 : name === 'up' ? -1 : 1;
    lines(
      [
        [-0.4 * h, -0.4 * v],
        [0.36 * h, 0.36 * v],
      ],
      0.13,
    );
    lines(
      [
        [-0.02 * h + 0.36 * v, -0.02 * v - 0.36 * h],
        [0.36 * h, 0.36 * v],
        [-0.02 * h - 0.36 * v, -0.02 * v + 0.36 * h],
      ],
      0.13,
    );
  } else if (name === 'step') {
    // Each tile represents one step, distinct from the free-drag arrows.
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        if (i === 0 && j === 0) circle(0, 0, 0.132);
        else if (i && j) block(i * 0.344 - 0.091, j * 0.344 - 0.091, 0.182, 0.182, 0.035);
        else
          shape([
            [i * 0.478, j * 0.478],
            [i * 0.243 + j * 0.132, j * 0.243 - i * 0.132],
            [i * 0.243 - j * 0.132, j * 0.243 + i * 0.132],
          ]);
      }
  } else if (name === 'move') {
    for (const k of [-1, 1]) {
      arrow([0, 0], [0.5 * k, 0]);
      arrow([0, 0], [0, 0.5 * k]);
    }
  } else if (name === 'eye') {
    const eye = Array.from({ length: 24 }, (_, i): XY => {
      const a = (i * Math.PI) / 12;
      return [Math.cos(a) * 0.47, Math.sin(a) * 0.3 * (1 - Math.abs(Math.cos(a)) * 0.3)];
    });
    lines([...eye, eye[0]], 0.085);
    circle(0, 0, 0.18);
    circle(0.05, -0.065, 0.05, '#303674');
  } else if (name === 'drop') {
    for (const dy of [-0.18, 0.16])
      lines(
        [
          [-0.36, -0.1 + dy],
          [0, 0.2 + dy],
          [0.36, -0.1 + dy],
        ],
        0.14,
      );
  } else if (name === 'pause') {
    block(-0.3, -0.38, 0.22, 0.76);
    block(0.08, -0.38, 0.22, 0.76);
  } else if (name === 'plus' || name === 'minus') {
    block(-0.38, -0.06, 0.76, 0.12);
    if (name === 'plus') block(-0.06, -0.38, 0.12, 0.76);
  } else if (name === 'layers') {
    for (const d of [0.24, 0, -0.24])
      shape(
        [
          [-0.49, d],
          [0, d - 0.2],
          [0.49, d],
          [0, d + 0.2],
        ],
        fill,
        '#2f4d8f',
      );
  } else if (name === 'camera') {
    block(-0.46, -0.26, 0.92, 0.61, 0.1);
    block(-0.23, -0.39, 0.46, 0.24);
    circle(0, 0.04, 0.23, '#1b3568');
    ring(0, 0.04, 0.135, 0.046);
    circle(0.31, -0.12, 0.045, '#1b3568');
  } else if (name === 'gear') {
    ring(0, 0, 0.28, 0.16);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      lines(
        [
          [Math.cos(a) * 0.3, Math.sin(a) * 0.3],
          [Math.cos(a) * 0.47, Math.sin(a) * 0.47],
        ],
        0.13,
      );
    }
  } else if (name === 'reverse') {
    arrow([0.4, -0.18], [-0.47, -0.18], 0.1);
    arrow([-0.4, 0.18], [0.47, 0.18], 0.1);
  } else if (name === 'refresh' || name === 'flip-l' || name === 'flip-r') {
    const side = name === 'flip-l' ? -1 : 1;
    const pts = Array.from({ length: 23 }, (_, i): XY => {
      const a = 0.33 + (4.86 * i) / 22;
      return [Math.cos(a) * 0.34 * side, Math.sin(a) * 0.34];
    });
    lines(pts);
    arrow(pts[20], [0.39 * side, -0.22], 0.09);
  } else if (name === 'invert') {
    arrow([-0.16, 0.41], [-0.16, -0.45]);
    arrow([0.16, -0.41], [0.16, 0.45]);
  } else if (name === 'cross') {
    lines(
      [
        [-0.32, -0.32],
        [0.32, 0.32],
      ],
      0.13,
    );
    lines(
      [
        [-0.32, 0.32],
        [0.32, -0.32],
      ],
      0.13,
    );
  } else if (name === 'check') {
    lines(
      [
        [-0.4, 0],
        [-0.12, 0.28],
        [0.4, -0.31],
      ],
      0.14,
    );
  } else if (name === 'home') {
    shape([
      [-0.49, -0.03],
      [0, -0.44],
      [0.49, -0.03],
      [0.35, -0.03],
      [0.35, 0.38],
      [0.1, 0.38],
      [0.1, 0.09],
      [-0.1, 0.09],
      [-0.1, 0.38],
      [-0.35, 0.38],
      [-0.35, -0.03],
    ]);
  } else if (name === 'lock') {
    ring(0, -0.12, 0.21, 0.11);
    block(-0.34, -0.08, 0.68, 0.5, 0.09);
    circle(0, 0.13, 0.07, '#354878');
  } else if (name === 'star') {
    u.star(x, y, size * 0.5, fill, layer);
  } else if (name === 'signal') {
    for (let i = 0; i < 4; i++)
      block(-0.42 + i * 0.235, 0.23 - 0.17 * i, 0.15, 0.17 * (i + 1), 0.05);
  } else if (name === 'share') {
    lines(
      [
        [0.31, -0.32],
        [-0.32, 0],
        [0.31, 0.32],
      ],
      0.08,
    );
    circle(0.31, -0.32, 0.14);
    circle(-0.32, 0, 0.14);
    circle(0.31, 0.32, 0.14);
  } else if (name === 'copy') {
    block(-0.4, -0.43, 0.59, 0.67, 0.05);
    block(-0.24, -0.28, 0.68, 0.8, 0.1, '#26316b');
    block(-0.18, -0.22, 0.56, 0.67, 0.065);
  } else if (name === 'edit') {
    lines(
      [
        [-0.24, 0.25],
        [0.32, -0.31],
      ],
      0.22,
    );
    shape([
      [-0.24, 0.37],
      [-0.37, 0.24],
      [-0.43, 0.44],
    ]);
    lines(
      [
        [0.33, -0.32],
        [0.42, -0.41],
      ],
      0.22,
    );
  } else if (name === 'chat') {
    circle(0, -0.04, 0.41);
    shape([
      [-0.1, 0.31],
      [-0.4, 0.44],
      [-0.29, 0.12],
    ]);
    for (let i = -1; i <= 1; i++) circle(0.185 * i, -0.035, 0.052, '#363376');
  } else if (name === 'sound') {
    shape([
      [-0.43, -0.14],
      [-0.27, -0.14],
      [-0.04, -0.35],
      [-0.04, 0.35],
      [-0.27, 0.14],
      [-0.43, 0.14],
    ]);
    for (const r of [0.22, 0.39])
      lines(
        Array.from(
          { length: 12 },
          (_, i): XY => [r * Math.cos((i - 5.5) / 6), r * Math.sin((i - 5.5) / 6)],
        ),
        0.064,
      );
  } else if (name === 'music') {
    circle(-0.3, 0.26, 0.15);
    circle(0.25, 0.13, 0.15);
    lines(
      [
        [-0.2, 0.26],
        [-0.2, -0.27],
        [0.35, -0.39],
        [0.35, 0.14],
      ],
      0.1,
    );
  } else if (name === 'vibrate') {
    block(-0.22, -0.38, 0.44, 0.76);
    block(-0.15, -0.29, 0.3, 0.5, 0.025, '#1e2866');
    for (const a of [-1, 1])
      lines(
        [
          [a * 0.36, -0.2],
          [a * 0.45, -0.12],
          [a * 0.34, 0],
          [a * 0.45, 0.12],
          [a * 0.36, 0.2],
        ],
        0.06,
      );
  } else if (name === 'clock') {
    ring(0, 0, 0.39);
    lines(
      [
        [0, -0.24],
        [0, 0.02],
        [0.19, 0.12],
      ],
      0.075,
    );
  } else if (name === 'storm') {
    shape([
      [0.01, -0.46],
      [0.34, -0.46],
      [0.09, -0.11],
      [0.38, -0.11],
      [-0.23, 0.49],
      [-0.09, 0.07],
      [-0.4, 0.07],
    ]);
  } else if (name === 'cat') {
    shape([
      [-0.44, -0.05],
      [-0.41, -0.46],
      [-0.08, -0.26],
      [0.08, -0.26],
      [0.41, -0.46],
      [0.44, -0.05],
    ]);
    circle(0, 0.03, 0.42);
    circle(-0.16, 0.01, 0.052, '#252458');
    circle(0.16, 0.01, 0.052, '#252458');
    lines(
      [
        [-0.115, 0.15],
        [0, 0.22],
        [0.115, 0.15],
      ],
      0.041,
      '#252458',
    );
  } else if (name === 'bag') {
    block(-0.44, -0.2, 0.88, 0.58, 0.08);
    block(-0.19, -0.36, 0.38, 0.2, 0.06);
    lines(
      [
        [-0.45, 0.02],
        [0.45, 0.02],
      ],
      0.07,
      '#253575',
    );
    block(-0.08, -0.05, 0.16, 0.18, 0.02);
  } else if (name === 'search') {
    ring(-0.06, -0.06, 0.31);
    lines(
      [
        [0.14, 0.14],
        [0.41, 0.41],
      ],
      0.13,
    );
  } else if (name === 'help') {
    const a = Array.from(
      { length: 17 },
      (_, i): XY => [
        Math.cos(Math.PI + i * 0.278) * 0.21,
        Math.sin(Math.PI + i * 0.278) * 0.19 - 0.19,
      ],
    );
    lines([...a, [0, 0.06], [0, 0.15]], 0.118);
    circle(0, 0.34, 0.073);
  } else if (name === 'more') {
    for (let i = -1; i <= 1; i++) circle(i * 0.31, 0, 0.09);
  }
}
