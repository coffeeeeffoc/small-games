import { variant } from './catalog.mjs';

const cache = new Map();
const range = (n) => Array.from({ length: n }, (_, i) => i);
function construct({ family: f, key }) {
  const points = [],
    tracks = [],
    goals = [],
    formations = [],
    setup = [[], []];
  const point = (x, y) => points.push([x, y]) - 1;
  const track = (...line) => tracks.push(line);
  const put = (a, b) => {
    setup[0] = a;
    setup[1] = b;
  };
  let pitch = 0.25;
  if (f === 'well') {
    [
      [0, 0],
      [1, 0],
      [0.5, 0.5],
      [0, 1],
      [1, 1],
    ].forEach(([x, y]) => point(x, y));
    track(0, 1);
    track(0, 3);
    track(3, 4);
    track(0, 2, 4);
    track(1, 2, 3);
    if (key === 'rows') put([3, 4], [0, 1]);
    else put([0, 3], [1, 4]);
    pitch = 0.36;
  } else if (f === 'cat') {
    // Two rectangles meet at four junctions. Corners can be trapped in pairs.
    [
      [0, 0.33],
      [0.33, 0.33],
      [0.67, 0.33],
      [1, 0.33],
      [1, 0.67],
      [0.67, 0.67],
      [0.33, 0.67],
      [0, 0.67],
      [0.33, 0],
      [0.67, 0],
      [0.33, 1],
      [0.67, 1],
    ].forEach(([x, y]) => point(x, y));
    track(0, 1, 2, 3);
    track(4, 5, 6, 7);
    track(3, 4);
    track(7, 0);
    track(8, 1, 6, 10);
    track(9, 2, 5, 11);
    track(8, 9);
    track(10, 11);
    // Each turn has an even number of steps on this bipartite graph.
    // A pair must start on opposite colours to finish on adjacent corners.
    put([0, 3], [8, 10]);
    pitch = 0.32;
  } else if (f === 'mill') {
    const axis = [
      [0, 0],
      [0.5, 0],
      [1, 0],
      [1, 0.5],
      [1, 1],
      [0.5, 1],
      [0, 1],
      [0, 0.5],
    ];
    for (const k of [0, 1, 2]) {
      const pad = k / 6;
      for (const [x, y] of axis) point(pad + x * (1 - pad * 2), pad + y * (1 - pad * 2));
      for (const j of [0, 2, 4, 6]) track(8 * k + j, 8 * k + j + 1, 8 * k + ((j + 2) % 8));
    }
    for (const j of [1, 3, 5, 7]) track(j, 8 + j, 16 + j);
    formations.push(...tracks);
    pitch = 1 / 6;
  } else if (f === 'horn') {
    point(0.88, 0);
    for (let i = 1; i <= 5; i++) {
      const t = i / 5,
        x = 0.88 - 0.44 * Math.sin(t * 1.57);
      point(x - t * 0.37, t);
      point(x + t * 0.37, t);
      track(i * 2 - 1, i * 2);
      if (i > 1) track(i * 2 - 3, i * 2);
    }
    track(0, 1, 3, 5, 7, 9);
    track(0, 2, 4, 6, 8, 10);
    put([9, 10], [0]);
    pitch = 0.17;
  } else if (f === 'hill') {
    // Indices run from each home to a shared summit. Return progress mirrors the path.
    point(0.5, 0.025);
    for (let side = 0; side < 3; side++) {
      const path = [];
      for (let i = 0; i < 5; i++) {
        const x = 0.5 + (side - 1) * (0.48 - 0.052 * i);
        path.push(point(x, 1 - 0.19 * i));
      }
      path.push(0);
      goals.push(path);
      track(...path);
    }
    pitch = 0.19;
  } else if (f === 'kiln') {
    // Positive indices travel right across the bottom, then left across the top.
    for (let i = 0; i < 10; i++) point((i < 5 ? i : 9 - i) / 4, i < 5 ? 0.68 : 0.32);
    pitch = 0.24;
  } else {
    const n =
      f === 'nail'
        ? 4
        : (f === 'wolf' && key === 'pack') || (f === 'guns' && key === 'screen')
          ? 6
          : 5;
    pitch = 1 / (n - 1);
    const id = (x, y) => y * n + x;
    const diagonal =
      (f === 'wolf' && key !== 'plain') ||
      ['ant', 'gourd'].includes(f) ||
      (f === 'dragon' && key === 'cross');
    const gridX = f === 'gourd' ? 0.72 : 1;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) point(x * pitch * gridX, y * pitch);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        for (const [dx, dy] of diagonal
          ? [
              [1, 0],
              [0, 1],
              [1, 1],
              [1, -1],
            ]
          : [
              [1, 0],
              [0, 1],
            ]) {
          const inside = (a, b) => a >= 0 && a < n && b >= 0 && b < n;
          if (inside(x - dx, y - dy)) continue;
          const line = [];
          for (let a = x, b = y; inside(a, b); a += dx, b += dy) {
            const pos = id(a, b);
            if (f === 'ant' && pos === 12) {
              if (line.length > 1) track(...line);
              line.length = 0;
            } else line.push(pos);
          }
          if (line.length > 1) track(...line);
        }
      }
    if ((f === 'guns' || f === 'siege') && key === 'cross') {
      track(0, 6, 12, 18, 24);
      track(4, 8, 12, 16, 20);
    }
    if (f === 'wolf') {
      if (n === 6)
        put(
          [14, 21],
          range(36).filter((i) => i < 12 || i >= 24),
        );
      else put([20, 22, 24], range(15));
    }
    if (f === 'guns' || f === 'siege') {
      if (f === 'siege') put(key === 'grid' ? [20, 24] : [21, 23], range(10));
      else if (key === 'screen') put([31, 34], range(18));
      else if (['close', 'cross'].includes(key)) put([20, 24], [...range(10), 11, 13]);
      else put([20, 22, 24], range(15));
    }
    if (f === 'gourd') {
      pitch = 0.18;
      const a = point(0.865, 0.32),
        b = point(1, 0.5),
        c = point(0.865, 0.68);
      tracks.find((l) => l[0] === 10 && l[1] === 11).push(b);
      // The neck bends. Only the centre track is straight enough for a jump.
      track(14, a);
      track(a, b);
      track(14, c);
      track(c, b);
      put(
        range(10).map((i) => i + 15),
        range(10),
      );
    }
    if (f === 'nail') put([12, 13, 14, 15], [0, 1, 2, 3]);
    if (f === 'ant') {
      put([20, 21, 23, 24], [0, 1, 3, 4]);
      goals.push(setup[1], setup[0]);
    }
    if (f === 'dragon') {
      // Mirrored starting pairs prevent a two-move win on the home row.
      put([1, 9, 15, 23], [3, 5, 19, 21]);
      for (const line of tracks)
        for (let i = 0; i + 4 <= line.length; i++) formations.push(line.slice(i, i + 4));
    }
    if (f === 'square') {
      formations.push(...tracks);
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++)
          formations.push([id(x, y), id(x + 1, y), id(x, y + 1), id(x + 1, y + 1)]);
    }
  }
  const rays = points.map(() => []);
  for (const line of tracks)
    line.forEach((p, i) => {
      if (i > 0) rays[p].push(line.slice(0, i).reverse());
      if (i + 1 < line.length) rays[p].push(line.slice(i + 1));
    });
  const edges = tracks.flatMap((line) => line.slice(1).map((p, i) => [line[i], p]));
  return { points, edges, tracks, rays, goals, formations, setup, pitch };
}
export function boardFor(mode) {
  if (!cache.has(mode)) cache.set(mode, construct(variant(mode)));
  return cache.get(mode);
}
