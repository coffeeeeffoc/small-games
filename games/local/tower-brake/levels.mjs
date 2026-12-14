/** Tower Brake content schema, version 1. All angles are clockwise radians. */
export const LEVEL_SCHEMA_VERSION = 1;
export const LEVEL_HEIGHT = 115;
export const FIRST_LAYER_Y = 120;
export const floorsFor = (stage) => 24 + 6 * Math.floor((stage - 1) / 5) + (stage === 30 ? 6 : 0);
export const LAYER_COUNT = floorsFor(30);

export const CHAPTERS = [
  { name: '星际空间', from: 1, to: 8, radius: 12, speed: 1, color: '#172947' },
  { name: '稀薄大气', from: 9, to: 15, radius: 9.6, speed: 1.16, color: '#397cba' },
  { name: '中层大气', from: 16, to: 22, radius: 11, speed: 0.96, color: '#7cbbd1' },
  { name: '表层大气', from: 23, to: 30, radius: 13.8, speed: 0.82, color: '#e7c498' },
];
export const ENVIRONMENT = { span: 72, transition: 24, windStart: 9, windMax: 0.055 };
const SKY_ROUTE = [0, 1, 2, 3, 2, 1];
export const PICKUPS = [
  { kind: 'shield', start: 5, ring: 2, label: '护盾', duration: 0 },
  { kind: 'brake', start: 13, ring: 5, label: '刹车补给', duration: 0 },
  { kind: 'slow', start: 17, ring: 8, label: '缓降', duration: 4 },
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const biomeForStage = (stage) => CHAPTERS.findIndex((chapter) => stage <= chapter.to);

/** Short routes keep one climate; endless returns through adjacent skies without a hard cut. */
export function environmentAt(level, y = FIRST_LAYER_Y) {
  const depth = Math.max(0, (y - FIRST_LAYER_Y) / LEVEL_HEIGHT);
  const stage = level.order || Math.min(30, Math.floor(depth / 12) + 1);
  const endless = level.id === 'endless';
  const segment = Math.floor(depth / ENVIRONMENT.span);
  const from = endless ? SKY_ROUTE[segment % SKY_ROUTE.length] : biomeForStage(stage);
  const to = endless ? SKY_ROUTE[(segment + 1) % SKY_ROUTE.length] : from;
  const blend = endless
    ? clamp(
        ((depth % ENVIRONMENT.span) - (ENVIRONMENT.span - ENVIRONMENT.transition)) /
          ENVIRONMENT.transition,
        0,
        1,
      )
    : 0;
  const mix = blend * blend * (3 - 2 * blend);
  const a = CHAPTERS[from],
    b = CHAPTERS[to];
  const weather =
    from < 2
      ? 'clear'
      : (level.order || Math.floor(depth / 60)) % 4 === 0
        ? 'snow'
        : (level.order || Math.floor(depth / 60)) % 3 === 0
          ? 'rain'
          : 'cloud';
  return {
    from,
    to,
    blend: mix,
    depth,
    stage,
    name: mix > 0.5 ? b.name : a.name,
    radius: a.radius + (b.radius - a.radius) * mix,
    speed: a.speed + (b.speed - a.speed) * mix,
    wind:
      stage >= ENVIRONMENT.windStart
        ? Math.min(1, from + (to - from) * mix) *
          Math.min(ENVIRONMENT.windMax, 0.018 + (stage - 9) * 0.002)
        : 0,
    weather,
  };
}

const TAU = Math.PI * 2;
const radians = (degrees) => (degrees * Math.PI) / 180;
const norm = (angle) => ((angle % TAU) + TAU) % TAU;
const arc = (center, width) => ({
  start: norm(radians(center - width / 2)),
  end: norm(radians(center + width / 2)),
});

// Each row is [gap center°, gap width°, danger center°, danger width°].
// Adjacent runs deliberately share a gap; the next run places danger at the
// previous gap and a new opening nearby, giving the brake a visible purpose.
const designs = [
  {
    id: 'first-brake',
    name: '留一脚刹车',
    subtitle: '三层连落，第一次救回',
    difficulty: 1,
    rows: [
      [0, 100, 210, 48],
      [0, 100, 205, 60],
      [0, 100, 215, 66],
      [74, 94, 0, 48],
      [74, 94, 250, 72],
      [74, 94, 255, 72],
      [148, 88, 74, 52],
      [148, 88, 310, 76],
      [148, 88, 320, 76],
      [215, 86, 148, 44],
      [215, 86, 20, 76],
    ],
  },
  {
    id: 'blue-current',
    name: '顺流而下',
    subtitle: '先连落六层，再转身',
    difficulty: 1,
    rows: [
      [0, 102, 225, 58],
      [0, 100, 215, 64],
      [0, 98, 220, 70],
      [0, 94, 230, 74],
      [0, 92, 220, 80],
      [0, 90, 215, 84],
      [78, 92, 0, 56],
      [78, 92, 250, 82],
      [78, 88, 265, 82],
      [150, 90, 78, 50],
      [150, 90, 325, 90],
    ],
  },
  {
    id: 'left-right',
    name: '左右逢源',
    subtitle: '左右切换，抓住空档',
    difficulty: 2,
    rows: [
      [0, 92, 225, 72],
      [0, 88, 215, 78],
      [0, 88, 210, 84],
      [70, 84, 0, 52],
      [70, 84, 265, 90],
      [70, 84, 255, 92],
      [355, 84, 70, 56],
      [355, 84, 180, 96],
      [355, 84, 195, 94],
      [70, 88, 355, 56],
      [70, 88, 255, 100],
    ],
  },
  {
    id: 'stepping-stones',
    name: '借力一跳',
    subtitle: '平台也是调整的机会',
    difficulty: 2,
    rows: [
      [0, 88, 225, 76],
      [18, 88, 220, 82],
      [36, 86, 215, 86],
      [108, 84, 36, 52],
      [124, 82, 300, 94],
      [140, 82, 305, 96],
      [210, 80, 140, 56],
      [226, 80, 35, 100],
      [242, 80, 50, 100],
      [310, 82, 242, 52],
      [325, 84, 150, 104],
    ],
  },
  {
    id: 'return-arc',
    name: '回旋余地',
    subtitle: '越过缺口，反向修正',
    difficulty: 3,
    rows: [
      [0, 86, 225, 80],
      [0, 84, 220, 88],
      [0, 82, 210, 96],
      [80, 80, 0, 64],
      [95, 80, 270, 100],
      [110, 78, 285, 102],
      [30, 78, 110, 66],
      [15, 78, 210, 104],
      [0, 76, 195, 106],
      [280, 80, 0, 64],
      [265, 80, 90, 108],
    ],
  },
  {
    id: 'narrow-margins',
    name: '窄门之间',
    subtitle: '放慢手势，对准落点',
    difficulty: 3,
    rows: [
      [0, 80, 225, 84],
      [0, 78, 215, 92],
      [0, 76, 210, 98],
      [68, 74, 0, 52],
      [68, 72, 250, 106],
      [68, 70, 255, 110],
      [136, 72, 68, 54],
      [136, 70, 310, 112],
      [136, 68, 315, 112],
      [204, 72, 136, 52],
      [204, 74, 25, 112],
    ],
  },
  {
    id: 'double-rescue',
    name: '两次救回',
    subtitle: '刹车用完，再攒一次',
    difficulty: 4,
    rows: [
      [0, 82, 225, 90],
      [0, 78, 215, 98],
      [0, 76, 210, 104],
      [82, 74, 0, 68],
      [82, 72, 265, 112],
      [82, 70, 260, 114],
      [164, 72, 82, 68],
      [164, 70, 345, 114],
      [164, 68, 340, 116],
      [246, 74, 164, 68],
      [246, 76, 65, 116],
    ],
  },
  {
    id: 'last-descent',
    name: '最后一跃',
    subtitle: '穿过星门，把节奏握在手里',
    difficulty: 4,
    rows: [
      [0, 78, 225, 94],
      [12, 76, 215, 102],
      [24, 74, 210, 110],
      [102, 70, 24, 66],
      [114, 68, 295, 116],
      [126, 66, 305, 120],
      [48, 68, 126, 66],
      [36, 66, 220, 122],
      [24, 64, 205, 124],
      [306, 70, 24, 66],
      [294, 72, 110, 122],
    ],
  },
];

function ringMechanics(stage, index) {
  const pickup = PICKUPS.find((item) => stage >= item.start && index % 15 === item.ring)?.kind;
  if (stage < 9) return pickup ? { pickup } : {};
  const active = index > 0;
  const spin = active && stage !== 13 && stage !== 19 && index >= 3;
  const accelerated = active && stage >= 13 && stage !== 19 && index % 3 !== 0;
  return {
    ...(pickup ? { pickup } : {}),
    spinSpeed: spin
      ? (Math.floor(index / 3) % 2 ? 1 : -1) * (0.075 + Math.min(0.055, (stage - 9) * 0.003))
      : 0,
    gravityScale: accelerated ? 1.08 + Math.min(0.1, (stage - 13) * 0.006) : 1,
    fog: stage >= 19,
  };
}

function mechanicHint(stage) {
  return stage < 9
    ? ''
    : stage < 13
      ? '机关环会缓慢自转，看准移动的缺口。'
      : stage < 19
        ? '带箭头的环会加速下落，提前对准，留好刹车。'
        : stage < 25
          ? '薄雾遮住远处，近处两层与雷达始终清楚。'
          : '自转、加速和薄雾同时出现；普通平台也能用来调整。';
}

const routeNames = ['节奏回廊', '薄隙盘旋', '逆流高塔', '极限回转'];
for (let order = 8; order < 30; order++) {
  const tier = (order - 8) / 21;
  const turn = 76 + (order % 5) * 4;
  const direction = order % 2 ? -1 : 1;
  const centers = [
    0,
    direction * turn,
    direction * (order % 3 ? turn * 2 : 8),
    direction * turn * 3,
  ];
  const width = 72 - tier * 18;
  designs.push({
    id: `tower-${String(order + 1).padStart(2, '0')}`,
    name: `${routeNames[Math.floor((order - 8) / 6)]} ${(order % 6) + 1}`,
    subtitle: mechanicHint(order + 1),
    difficulty: 5 + Math.floor(tier * 4),
    rows: Array.from({ length: 11 }, (_, index) => {
      const group = Math.floor(index / 3);
      const center = centers[group];
      const transition = index % 3 === 0 && group > 0;
      return [
        center,
        width + (index % 3 === 0 ? 3 : 0),
        transition ? centers[group - 1] : center + 210,
        transition ? 58 : 112 + tier * 22,
      ];
    }),
  });
}

/** Generate by absolute floor, so pruned rings need no retained random state. */
export function createEndlessLayer(index, seed = 0) {
  if (!Number.isSafeInteger(index) || index < 0) throw new RangeError('Invalid endless floor.');
  const group = Math.floor(index / 3);
  const turn = 78 + ((seed >>> 0) % 7);
  const centerFor = (value) => value * turn + Math.floor(value / 4) * 12;
  const center = centerFor(group);
  const difficulty = Math.min(1, index / 360);
  const transition = index % 3 === 0 && group > 0;
  return {
    ...ringMechanics(Math.min(30, Math.floor(index / 12) + 1), (index % 11) + 1),
    index,
    y: FIRST_LAYER_Y + index * LEVEL_HEIGHT,
    gap: arc(center, 92 - difficulty * 34),
    danger: [
      arc(transition ? centerFor(group - 1) : center + 210, transition ? 54 : 84 + difficulty * 44),
    ],
    finish: false,
  };
}

export function createEndlessLevel(seed = 0) {
  return {
    id: 'endless',
    name: '无尽下落',
    schemaVersion: LEVEL_SCHEMA_VERSION,
    seed: seed >>> 0,
    layers: Array.from({ length: 24 }, (_, index) => createEndlessLayer(index, seed)),
  };
}

// Keep the authored opening, then alternate short flights with turning landings.
// The first roof of each flight covers the previous opening with thorns.
function extend(rows, stage) {
  const route = rows.slice();
  let center = rows.at(-1)[0];
  for (let flight = 0; route.length < floorsFor(stage) - 1; flight++) {
    const direction = (flight + Math.floor(flight / 3) + stage) % 2 ? 1 : -1;
    const turn = 78 + ((stage * 7 + flight * 5) % 15);
    const width = 88 - stage - (flight % 3) * 3;
    const span = 3 + ((flight + stage) % 2);
    const previous = center;
    center += direction * turn;
    for (let j = 0; j < span && route.length < floorsFor(stage) - 1; j++) {
      if (j) center += direction * ((flight + stage) % 4) * 3;
      route.push([center, width + (j ? 0 : 4), j ? center + 180 : previous, j ? 92 + stage : 50]);
    }
  }
  return route;
}

export const LEVELS = designs.map(({ rows, ...description }, order) => ({
  ...description,
  schemaVersion: LEVEL_SCHEMA_VERSION,
  order: order + 1,
  biome: biomeForStage(order + 1),
  mechanicHint: mechanicHint(order + 1),
  unlockAfter: order === 0 ? null : designs[order - 1].id,
  layers: [
    ...extend(rows, order + 1).map(([gapCenter, gapWidth, dangerCenter, dangerWidth], index) => ({
      ...ringMechanics(order + 1, index),
      index,
      y: FIRST_LAYER_Y + index * LEVEL_HEIGHT,
      gap: arc(gapCenter, gapWidth),
      danger: [arc(dangerCenter, dangerWidth)],
      finish: false,
    })),
    {
      index: floorsFor(order + 1) - 1,
      y: FIRST_LAYER_Y + (floorsFor(order + 1) - 1) * LEVEL_HEIGHT,
      gap: null,
      danger: [],
      finish: true,
    },
  ],
}));

/** Fail early on malformed content rather than hiding a broken route in play. */
export function validateLevel(level) {
  const contains = (part, angle) => norm(angle - part.start) < norm(part.end - part.start);
  if (!level?.id) throw new Error('A level ID is required.');
  if (level.schemaVersion !== LEVEL_SCHEMA_VERSION)
    throw new Error(`Unsupported schema: ${level.id}`);
  if (!Array.isArray(level.layers) || level.layers.length !== floorsFor(level.order))
    throw new Error(`Expected ${floorsFor(level.order)} layers: ${level.id}`);
  for (const [index, layer] of level.layers.entries()) {
    if (
      layer.index !== index ||
      !Number.isFinite(layer.y) ||
      (index && layer.y <= level.layers[index - 1].y)
    ) {
      throw new Error(`Invalid layer order: ${level.id}/${index}`);
    }
    if (
      layer.spinSpeed !== undefined &&
      (!Number.isFinite(layer.spinSpeed) || Math.abs(layer.spinSpeed) > 0.2)
    )
      throw new Error(`Invalid rotation: ${level.id}/${index}`);
    if (
      layer.gravityScale !== undefined &&
      (!Number.isFinite(layer.gravityScale) || layer.gravityScale < 1 || layer.gravityScale > 1.25)
    )
      throw new Error(`Invalid acceleration: ${level.id}/${index}`);
    if (layer.fog !== undefined && typeof layer.fog !== 'boolean')
      throw new Error(`Invalid fog: ${level.id}/${index}`);
    if (layer.pickup !== undefined && !PICKUPS.some((item) => item.kind === layer.pickup))
      throw new Error(`Invalid pickup: ${level.id}/${index}`);
    if (index === 0 && layer.spinSpeed)
      throw new Error(`Initial platform must stay still: ${level.id}`);
    if (index === level.layers.length - 1) {
      if (!layer.finish || layer.gap || layer.danger.length)
        throw new Error(`Finish must be safe: ${level.id}`);
      continue;
    }
    if (layer.finish || !layer.gap || !Array.isArray(layer.danger))
      throw new Error(`Invalid ring: ${level.id}/${index}`);
    for (const part of [layer.gap, ...layer.danger]) {
      if (
        ![part.start, part.end].every(
          (value) => Number.isFinite(value) && value >= 0 && value < TAU,
        ) ||
        norm(part.end - part.start) < 0.2
      ) {
        throw new Error(`Invalid arc: ${level.id}/${index}`);
      }
    }
    for (const part of layer.danger) {
      if (
        contains(layer.gap, part.start) ||
        contains(layer.gap, part.end) ||
        contains(part, layer.gap.start)
      ) {
        throw new Error(`Gap overlaps danger: ${level.id}/${index}`);
      }
    }
  }
  const first = level.layers[0];
  if (
    contains(first.gap, Math.PI / 2) ||
    first.danger.some((part) => contains(part, Math.PI / 2))
  ) {
    throw new Error(`Initial landing must be ordinary: ${level.id}`);
  }
  return true;
}

export function validateLevels(levels = LEVELS) {
  const ids = new Set();
  for (const [position, level] of levels.entries()) {
    validateLevel(level);
    if (ids.has(level.id)) throw new Error('Level IDs must be unique.');
    if (level.unlockAfter !== (position ? levels[position - 1].id : null))
      throw new Error(`Invalid unlock: ${level.id}`);
    ids.add(level.id);
  }
  return true;
}

validateLevels();
