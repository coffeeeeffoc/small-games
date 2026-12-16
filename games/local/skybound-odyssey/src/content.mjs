// A route is a sequence of continuous 336 m landscapes. All distances are metres,
// including the positions used by the camera, collision tests and scenery builders.
export const LENGTH = 336;
export const WIDTH = 5.1;
export const GATE_LIMIT = 25;
export const RULES_VERSION = 3;
export const STEP = 1 / 120;

export const VEHICLES = {
  board: { name: '滑板', response: 10, lateral: 9.5, wind: 0 },
  glider: { name: '滑翔翼', response: 6.2, lateral: 9, wind: 0.76 },
  surf: { name: '冲浪板', response: 5.5, lateral: 9.9, wind: 0.45 },
};
export const SCENES = {
  snow: {
    name: '雪岭晨曦',
    vehicle: 'board',
    fog: '#ffebdc',
    ambient: '#b8c9ff',
    sun: '#ffdfaf',
    dust: '#ffffff',
    x: [0, 10, 0, -15, -2, 7, 0],
    y: [0, -8, -13, -19, -11, -10, 0],
    leaps: [
      [110, 148, 3.4],
      [242, 299, 7.8],
      [322, 347, 1.68],
    ],
  },
  bough: {
    name: '万年之枝',
    vehicle: 'board',
    fog: '#ffe4b2',
    ambient: '#bfbeec',
    sun: '#ffce81',
    dust: '#ffb641',
    x: [0, -8, -18, 0, 13, 1, 0],
    y: [0, 7, 0, -10, -3, 6, 0],
    leaps: [
      [88, 125, 3],
      [178, 232, 5.3],
      [295, 348, 8],
    ],
  },
  falls: {
    name: '悬瀑千重',
    vehicle: 'glider',
    fog: '#bcfff2',
    ambient: '#99e6f2',
    sun: '#fff5c3',
    dust: '#bdffff',
    x: [0, 8, 14, -5, -17, -6, 0],
    y: [0, -12, -26, -28, -20, -6, 0],
    leaps: [],
  },
  cloud: {
    name: '风暴之眼',
    vehicle: 'glider',
    fog: '#ffeedf',
    ambient: '#becbff',
    sun: '#fff2cc',
    dust: '#ffffed',
    x: [0, -8, -20, 1, 19, 6, 0],
    y: [0, 6, 15, 2, -11, -6, 0],
    leaps: [],
  },
  meadow: {
    name: '原野来信',
    vehicle: 'board',
    fog: '#ffefc4',
    ambient: '#c3d6ee',
    sun: '#fff0b5',
    dust: '#fff996',
    x: [0, 9, 0, -16, -15, 2, 0],
    y: [0, 3, -5, -8, -2, 3, 0],
    leaps: [
      [39, 81, 3.5],
      [151, 195, 5.3],
      [262, 309, 6.1],
      [314, 351, 3.77],
    ],
  },
  rail: {
    name: '日落列车',
    vehicle: 'board',
    fog: '#ffe0bf',
    ambient: '#acbfe2',
    sun: '#ffd38f',
    dust: '#ffdc8c',
    x: [0, -4, -13, -8, 6, 7, 0],
    y: [0, -3, 0, 4, -1, -1, 0],
    leaps: [
      [48, 89, 3.1],
      [153, 190, 4.7],
      [245, 287, 4],
      [315, 350, 2.71],
    ],
  },
  city: {
    name: '霓虹天际',
    vehicle: 'board',
    fog: '#d3bef2',
    ambient: '#a1b8ff',
    sun: '#ffbd97',
    dust: '#ff92db',
    x: [0, 2, 15, 8, -10, -7, 0],
    y: [0, 2, 10, 2, -6, -8, 0],
    leaps: [
      [39, 87, 5.7],
      [132, 191, 8.2],
      [198, 215, 1.63],
      [225, 241, 1.52],
      [248, 305, 8.6],
      [319, 351, 3.8],
    ],
  },
  tide: {
    name: '潮汐之巅',
    vehicle: 'surf',
    fog: '#ffe6cd',
    ambient: '#88cbff',
    sun: '#ffd695',
    dust: '#abffff',
    x: [0, -12, -6, 11, 19, 2, 0],
    y: [0, -5, 1, 6, -1, 6, 0],
    leaps: [
      [63, 97, 3.4],
      [174, 229, 6.2],
      [272, 313, 4.7],
    ],
  },
  rift: {
    name: '熔心裂谷',
    vehicle: 'glider',
    fog: '#ff8968',
    ambient: '#da95cd',
    sun: '#ffb278',
    dust: '#ff9b39',
    x: [0, 7, 22, 9, -13, -4, 0],
    y: [0, -10, -16, -10, -16, -9, 0],
    leaps: [],
  },
  orbit: {
    name: '星海彼岸',
    vehicle: 'glider',
    fog: '#41498d',
    ambient: '#8d99ef',
    sun: '#ffd2a4',
    dust: '#b4e6ff',
    x: [0, -9, -19, -9, 9, 5, 0],
    y: [0, 9, 18, 11, 8, 4, 0],
    leaps: [],
  },
};
export const JOURNEY = Object.keys(SCENES);
export const ROUTES = [
  { id: 'dream', name: '无界之旅', scenes: JOURNEY, cover: 'snow', unlock: null, difficulty: 0 },
  {
    id: 'snowline',
    name: '雪岭天路',
    scenes: ['snow', 'bough', 'falls'],
    cover: 'snow',
    unlock: null,
    difficulty: 1,
  },
  {
    id: 'cloudpass',
    name: '翠瀑云谷',
    scenes: ['falls', 'cloud', 'meadow', 'rail'],
    cover: 'falls',
    unlock: 'snowline',
    difficulty: 2,
  },
  {
    id: 'wavecrest',
    name: '金潮海城',
    scenes: ['rail', 'city', 'tide', 'rift', 'orbit'],
    cover: 'rail',
    unlock: 'cloudpass',
    difficulty: 3,
  },
  { id: 'endless', name: '无尽星海', scenes: JOURNEY, cover: 'orbit', unlock: null, difficulty: 1 },
];
// Distances are on the same 2 m course grid as the terrain strips. A thermal
// breaks on flying sections, a piece of the trail breaks on the others.
export const BREAKS = {
  snow: [92, 198],
  bough: [66, 152],
  falls: [94, 194],
  cloud: [78, 184],
  meadow: [102, 212],
  rail: [104, 214],
  city: [100, 216],
  tide: [106, 148],
  rift: [74, 198],
  orbit: [98, 178],
};
export const routeById = (id) => ROUTES.find((r) => r.id === id);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
export function randomFor(seed) {
  let n = seed | 0;
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
export function validate(routes = ROUTES, scenes = SCENES) {
  const known = new Set();
  for (const [key, s] of Object.entries(scenes)) {
    if (!Object.hasOwn(VEHICLES, s.vehicle) || !s.name || !s.leaps)
      throw Error('Invalid landscape: ' + key);
    const gaps = BREAKS[key];
    if (
      !gaps ||
      gaps.some(
        (d, i) => !Number.isInteger(d / 2) || d < 54 || d > 245 || (i && d - gaps[i - 1] < 42),
      )
    )
      throw Error('Unsafe gap: ' + key);
    for (const curve of [s.x, s.y]) {
      if (curve.length !== 7 || curve[0] !== 0 || curve[6] !== 0 || !curve.every(Number.isFinite))
        throw Error('Bad spline: ' + key);
    }
    for (const [start, end, height] of s.leaps) {
      if (!(0 <= start && start < end && end < LENGTH + 20 && height > 0 && height < 12))
        throw Error('Bad jump: ' + key);
    }
  }
  for (const r of routes) {
    if (!r.id || known.has(r.id) || (r.unlock !== null && !known.has(r.unlock)))
      throw Error('Bad unlock: ' + r.id);
    if (!r.scenes.length || ![r.cover, ...r.scenes].every((k) => Object.hasOwn(scenes, k)))
      throw Error('Bad route: ' + r.id);
    if (!Number.isInteger(r.difficulty) || r.difficulty < 0 || r.difficulty > 3)
      throw Error('Bad difficulty');
    known.add(r.id);
  }
}
validate();

// Catmull-Rom with zero slope at a landscape seam, so any pair can meet.
function sample(knots, t) {
  const i = clamp(Math.floor(t), 0, 5),
    u = t - i;
  const a = knots[i],
    b = knots[i + 1];
  const m = i === 0 ? 0 : (b - knots[i - 1]) / 2,
    n = i === 5 ? 0 : (knots[i + 2] - a) / 2;
  return ((2 * (a - b) + m + n) * u + 3 * (b - a) - 2 * m - n) * u * u + m * u + a;
}
export function sceneAt(run, n) {
  const list = run.route.scenes;
  if (n <= 0) return list[0];
  if (n < list.length) return list[n];
  if (run.route.id !== 'endless') return list[list.length - 1];
  // Mirror a few of the bends, not the order of dawn to orbit.
  return list[n % list.length];
}
export function landscape(run, distance) {
  const n = Math.floor(distance / LENGTH),
    s = distance - n * LENGTH,
    key = sceneAt(run, n);
  const scene = SCENES[key],
    t = (6 * s) / LENGTH;
  const sign = run.route.id === 'endless' && Math.floor(n / JOURNEY.length) % 2 ? -1 : 1;
  const x = sample(scene.x, t) * sign,
    y = sample(scene.y, t);
  const bank =
    clamp(
      (sample(scene.x, Math.min(6, t + 0.37)) +
        sample(scene.x, Math.max(0, t - 0.37)) -
        2 * sample(scene.x, t)) *
        sign *
        0.014,
      -0.125,
      0.125,
    ) *
    smooth(0, 24, s) *
    smooth(LENGTH, LENGTH - 24, s);
  return { x, y, bank, n, s, key };
}
export function jumpHeight(run, d) {
  const n = Math.floor(d / LENGTH);
  for (let j = Math.max(n - 1, 0); j <= n; j++) {
    for (const [a, b, height] of SCENES[sceneAt(run, j)].leaps) {
      const t = (d - j * LENGTH - a) / (b - a);
      if (t >= 0 && t <= 1) return 4 * height * t * (1 - t);
    }
  }
  return 0;
}
export const eagleSupport = (s) => smooth(92, 134, s) * smooth(237, 197, s);

export function wingAt(run, d) {
  const n = Math.max(0, Math.floor(d / LENGTH)),
    s = d - n * LENGTH;
  const wing = (i) => Number(SCENES[sceneAt(run, i)].vehicle === 'glider');
  const edge = s < LENGTH / 2 ? n : n + 1;
  const open = mix(wing(edge - 1), wing(edge), smooth(-25, 18, d - edge * LENGTH));
  return sceneAt(run, n) === 'cloud' ? open * (1 - eagleSupport(s)) : open;
}
