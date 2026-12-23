import type { P } from './street.ts';

// Colours are fabric midtones, before the folds and the local street light.
// A dark jacket can be paired with stone trousers, or vice versa.
const coats: P[] = [
  [0.13, 0.16, 0.21],
  [0.18, 0.22, 0.27],
  [0.12, 0.12, 0.14],
  [0.31, 0.32, 0.34],
  [0.74, 0.7, 0.63],
  [0.87, 0.83, 0.76],
  [0.65, 0.54, 0.42],
  [0.53, 0.34, 0.22],
  [0.37, 0.16, 0.19],
  [0.67, 0.21, 0.17],
  [0.85, 0.48, 0.21],
  [0.48, 0.52, 0.39],
  [0.19, 0.29, 0.26],
  [0.18, 0.36, 0.4],
  [0.21, 0.33, 0.49],
  [0.46, 0.59, 0.7],
  [0.75, 0.52, 0.5],
  [0.42, 0.34, 0.45],
  [0.7, 0.64, 0.73],
  [0.69, 0.72, 0.74],
];
const trousers: P[] = [
  [0.105, 0.105, 0.12],
  [0.15, 0.17, 0.21],
  [0.21, 0.23, 0.27],
  [0.22, 0.27, 0.35],
  [0.33, 0.4, 0.48],
  [0.29, 0.245, 0.21],
  [0.39, 0.385, 0.32],
  [0.57, 0.51, 0.43],
  [0.75, 0.71, 0.63],
];

// Generate each look once. Its identity must survive culling, zooming,
// restarts and a change in the order in which the streets are visited.
export function randomFor(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x9e3779b9) | 0;
    let n = Math.imul(state ^ (state >>> 16), 0x21f0aaad);
    n = Math.imul(n ^ (n >>> 15), 0x735a2d97);
    return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
  };
}
function dress(id: number) {
  const r = randomFor(Math.imul(0x6e624eb7, id));
  const choose = (n: number) => Math.floor(r() * n);
  const female = choose(2);
  const face = choose(6) * 2 + female;
  const older = face === 2 || face === 7;
  const outfit = 2 * choose(3) + female;
  const tailored = outfit === 2;
  const long = r() < (tailored ? 0.36 : 0.17);
  const outer = long ? 'overcoat' : !tailored && r() < 0.22 ? 'quilted' : 'jacket';
  const hat = r() < 0.82 ? 'none' : r() < 0.54 ? 'cap' : 'knit';
  const bag = r();
  const carry = bag < 0.14 ? 'pack' : bag < 0.28 ? 'shopping' : bag < 0.42 ? 'sling' : 'none';
  const phone = carry !== 'shopping' && r() < 0.16;
  const fullness = r() * 0.75 + (face === 8 || older ? 0.25 : 0);
  const pace = (older ? 0.85 : 0.98) + r() * (phone ? 0.28 : older ? 0.47 : 0.71);
  const size = (female ? 0.942 : 1.006) + (r() + r() - 1) * 0.105 - (older ? 0.021 : 0);
  // Draw the stride separately from speed so companions do not march in step.
  const strides = (pace - 1.25) * 0.34 + (r() - 0.5) * 0.343;
  const colour = tailored ? choose(8) : choose(coats.length);
  const coat = coats[colour];
  const pants = trousers[choose(colour < 4 ? trousers.length : 7)];
  return {
    outfit,
    face,
    size,
    coat,
    pants,
    outer,
    hat,
    carry,
    phone,
    pace,
    legStyle: 2 * choose(3) + female,
    cuff: r() * 0.18 + 0.91,
    build: 0.875 + 0.32 * fullness + r() * 0.053,
    waist: fullness * 0.048 - 0.009,
    jaw: 0.91 + 0.14 * r() + 0.068 * fullness,
    shoulders: 0.944 + r() * 0.118,
    legRatio: (r() - 0.5) * 0.103,
    length: Math.min(1.537, Math.max(0.985, (female ? 1.229 : 1.299) + strides)),
    armSwing: 0.57 + 0.49 * r() + (pace - 1.25) * 0.29,
    armBend: 0.066 + 0.247 * r(),
    tilt: (older ? 0.032 : 0.002) + 0.022 * r(),
    roll: 0.7 + 0.55 * r(),
    phase: r(),
    side: r() < 0.5 ? -1 : 1,
    accent: coats[(colour + 3 + choose(16)) % coats.length],
    scarf: r() < 0.22,
    glasses: r() < (older ? 0.48 : 0.17),
    skirt: !!female && !long && r() < 0.27,
    hem: long ? 0.158 + r() * 0.072 : undefined,
  };
}
export type Visitor = ReturnType<typeof dress>;
const visitors = new Map<number, Visitor>();
export function visitor(id: number) {
  let look = visitors.get(id);
  if (!look) {
    look = dress(id);
    visitors.set(id, look);
  }
  return look;
}

// Ease into a look, hold the gaze, then return. Separate rhythms for a
// companion's reaction, a glance around the street and a phone check.
function glance(t: number, period: number, hold: number, ease: number) {
  const clock = t % period;
  const u = Math.max(0, Math.min(1, clock / ease, (hold + 2 * ease - clock) / ease));
  return u * u * (3 - 2 * u);
}
export function attention(person: Visitor, time: number, companion: number, overlook: boolean) {
  const t = time + person.phase * 49;
  const checking = person.phone ? glance(t, 8.1 + person.roll, 2.1, 0.74) : 0;
  const talking = companion ? glance(t, 5.1 + 2.23 * person.phase, 1.25, 0.57) * (1 - checking) : 0;
  const looking =
    glance(t + 2, 8.6 + person.phase * 4, 1.63, 0.71) * (1 - talking) * (1 - checking);
  const point =
    overlook && !person.phone && person.carry !== 'shopping' ? glance(t, 12.7, 1.47, 0.85) : 0;
  const gesture =
    !person.phone && person.carry !== 'shopping'
      ? Math.min(1, point + talking * (0.61 + 0.23 * Math.sin(t * 5.1)))
      : 0;
  const nod = talking * (0.023 + 0.065 * Math.sin(t * 5.7));
  return {
    checking,
    gesture,
    point,
    turn: companion * talking * 0.79 + person.side * 0.52 * looking - 0.23 * checking,
    tilt: (overlook ? 0.124 : 0.059 * looking) + nod - 0.443 * checking + 0.1 * point,
  };
}
