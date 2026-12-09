export const SCHEMA_VERSION = 1;
const INTRO_LEVELS = [
  {
    id: 'first-touch',
    title: '轻轻一击',
    subtitle: '感受一杆的分量',
    shots: 2,
    legacyShots: 5,
    par: 1,
    coins: [['white', 145, 180]],
    tip: '让母球、白子和角袋排成直线，再向后拉。',
  },
  {
    id: 'diagonal',
    title: '斜线入袋',
    subtitle: '让角度替你说话',
    shots: 3,
    legacyShots: 6,
    par: 2,
    coins: [
      ['white', 710, 300],
      ['white', 330, 390],
    ],
    tip: '先拖底线滑轨换个位置，让母球、白子和袋口对齐。',
  },
  {
    id: 'two-wings',
    title: '左右开弓',
    subtitle: '换个位置，豁然开朗',
    shots: 4,
    legacyShots: 7,
    par: 3,
    coins: [
      ['white', 270, 300],
      ['white', 750, 330],
      ['white', 550, 480],
    ],
    tip: '每杆结束后，都可以重新摆位。',
  },
  {
    id: 'cushion',
    title: '借库一弹',
    subtitle: '沿着木边寻找机会',
    shots: 4,
    legacyShots: 9,
    par: 3,
    coins: [
      ['white', 310, 580],
      ['white', 760, 260],
    ],
    obstacles: [{ kind: 'bumper', x: 520, y: 700, r: 30 }],
    tip: '侧移击球子绕过中央弹柱，也可以借柱反弹。',
  },
  {
    id: 'queen',
    title: '红后之约',
    subtitle: '进红后，再补一子',
    shots: 5,
    legacyShots: 10,
    par: 3,
    queen: true,
    coins: [
      ['queen', 270, 280],
      ['white', 740, 300],
      ['white', 400, 450],
    ],
    tip: '红后入袋后，同杆或下一杆补进白子。',
  },
  {
    id: 'finish',
    title: '清台时刻',
    subtitle: '把每一杆串成一局',
    shots: 8,
    legacyShots: 14,
    par: 5,
    queen: true,
    coins: [
      ['queen', 500, 400],
      ['white', 240, 260],
      ['white', 760, 290],
      ['white', 320, 460],
      ['white', 680, 520],
      ['white', 480, 610],
    ],
    tip: '红后尚未补进时，最后一枚白子会返场。',
  },
];

// Keep lesson and disk IDs stable so existing progress and board positions restore.
export const CHAPTER_SIZE = 12;
const CHAPTER_PROFILES = [
  ['开局破阵', 1, 2, false, 0, '瞄准背向袋口的一侧，轻拉也能落袋。'],
  ['斜线进阶', 2, 3, false, 0, '移到另一侧摆位，让击球线正对袋口。'],
  ['长台分量', 3, 3, false, 0, '长距离需要更足的力度，先选好入袋角度。'],
  ['沿边寻路', 3, 4, false, 0, '靠边的白子也可以换袋口或借库处理。'],
  ['红后补进', 2, 3, true, 0, '先留下补进的白子，再规划红后的下一杆。'],
  ['让路取巧', 3, 4, false, 1, '黑子只作挡路子，不用清空；换摆位绕开它。'],
  ['散台连杆', 4, 5, true, 0, '红后和散落白子一起规划，逐杆调整摆位。'],
  ['密阵拆解', 5, 5, true, 1, '先清外侧白子，给中央红后留出路线。'],
  ['清台挑战', 5, 6, true, 2, '避开黑子，留一枚容易补进的白子。'],
  ['棋社终章', 6, 7, true, 2, '安排红后补进与收尾，让每一杆都有目标。'],
];
export const CHAPTERS = CHAPTER_PROFILES.map(([title], index) => ({
  id: `chapter-${index + 1}`,
  title,
  start: index * CHAPTER_SIZE,
  end: (index + 1) * CHAPTER_SIZE,
}));

// Widely spaced slots allow several valid opening lines. Chapter-dependent
// depth/edge adjustments and seeded offsets make every layout reproducible.
const SLOTS = [
  [260, 260],
  [740, 285],
  [345, 400],
  [655, 440],
  [260, 550],
  [735, 585],
  [465, 605],
];
function advancedLesson(number) {
  const chapter = Math.floor((number - 1) / CHAPTER_SIZE),
    lesson = (number - 1) % CHAPTER_SIZE,
    [, minCoins, maxCoins, queen, blockers, tip] = CHAPTER_PROFILES[chapter];
  let seed = number * 7919 + 1;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const count = minCoins + (lesson % (maxCoins - minCoins + 1));
  const coins = [];
  const mirror = number % 2 === 0;
  const offset = lesson % SLOTS.length;
  for (let i = 0; i < count; i++) {
    const [sx, sy] = SLOTS[(i + offset) % SLOTS.length];
    let x = sx + Math.round((random() - 0.5) * 34),
      y = sy + Math.round((random() - 0.5) * 30);
    if (chapter === 2) y = Math.max(195, y - 65);
    if (chapter === 3) x = x < 500 ? x - 65 : x + 65;
    coins.push(['white', mirror ? 1000 - x : x, y]);
  }
  if (queen) {
    const x = 195 + Math.round(random() * 15);
    coins.unshift(['queen', mirror ? 1000 - x : x, 195 + lesson * 8]);
  }
  for (let i = 0; i < blockers; i++)
    coins.push(['black', i ? 565 + lesson * 3 : 430 - lesson * 3, i ? 650 : 510]);
  const par = count + (queen ? 2 : 1);
  const previous = count * 3 + (queen ? 5 : 3) + blockers;
  const obstacle =
    lesson % 6 === 5
      ? chapter % 2
        ? { kind: 'bumper', x: 520, y: 700, r: 30 }
        : { kind: 'sand', x: 390, y: 715, r: 95 }
      : null;
  return {
    id: `practice-${String(number).padStart(3, '0')}`,
    title: obstacle
      ? obstacle.kind === 'sand'
        ? '穿越沙带'
        : '绕柱清台'
      : ['借位入袋', '分线轻击', '转角寻袋', '稳杆收尾'][lesson % 4],
    subtitle: `${CHAPTERS[chapter].title} · 第 ${number} 关`,
    // Later chapters give progressively less margin for misses and queen returns.
    shots: par + (chapter < 3 && !obstacle ? 2 : chapter < 9 ? 1 : 0),
    editionTwoShots:
      chapter >= 6 ? count + (queen ? 2 : 1) + Math.max(1, 10 - chapter) : par + (obstacle ? 1 : 2),
    legacyShots: previous,
    obstacles: obstacle ? [obstacle] : [],
    par,
    ...(queen ? { queen: true } : {}),
    coins,
    tip: obstacle
      ? obstacle.kind === 'sand'
        ? '沙带会让棋子减速，试试侧面切入。'
        : '底线前有弹柱，移动击球子绕开或借它反弹。'
      : tip,
  };
}
export const LEVELS = [
  ...INTRO_LEVELS,
  ...Array.from({ length: 114 }, (_, index) => advancedLesson(index + 7)),
];

export function validateLevels(levels = LEVELS) {
  const ids = new Set();
  for (const level of levels) {
    if (
      typeof level.id !== 'string' ||
      !level.id ||
      ids.has(level.id) ||
      !level.title ||
      !Number.isInteger(level.shots) ||
      level.shots < 1 ||
      !Number.isInteger(level.par) ||
      level.par < 1 ||
      level.par > level.shots
    )
      throw new Error('Invalid carrom level');
    ids.add(level.id);
    if (
      !Array.isArray(level.coins) ||
      !level.coins.every((coin) => Array.isArray(coin) && coin.length === 3) ||
      !level.coins.some(([kind]) => kind === 'white')
    )
      throw new Error('Missing target coins');
    if (level.coins.filter(([kind]) => kind === 'queen').length !== (level.queen ? 1 : 0))
      throw new Error('Invalid queen count');
    level.coins.forEach(([kind, x, y], index) => {
      if (
        !['white', 'black', 'queen'].includes(kind) ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        x < 140 ||
        x > 860 ||
        y < 140 ||
        y > 740
      )
        throw new Error('Invalid coin');
      if (level.coins.slice(0, index).some(([, a, b]) => Math.hypot(a - x, b - y) < 36))
        throw new Error('Overlapping coins');
    });
  }
  return true;
}

// Practice layouts use the same coordinates and shot replay as local matches.
export const LAB_MODES = {
  training: {
    title: '自由练习',
    tip: '不限杆数。移动底线滑轨，试试正碰和薄切入袋。',
    coins: [
      [270, 290],
      [610, 430],
      [725, 305],
    ],
  },
  magnet: {
    title: '双极引力',
    tip: '运动中的棋子靠近 S 会被吸引，靠近 N 会被推开。六杆进三子。',
    shots: 6,
    coins: [
      [310, 285],
      [710, 350],
      [480, 480],
    ],
    obstacles: [
      { kind: 'magnet', x: 350, y: 410, r: 150, pole: 'N' },
      { kind: 'magnet', x: 680, y: 455, r: 145, pole: 'S' },
    ],
  },
  orbit: {
    title: '巡航磁极',
    tip: '磁极会沿亮环公转；N 推、S 吸，只改变滑行中的棋子。八杆清三子。',
    shots: 8,
    coins: [
      [305, 285],
      [712, 330],
      [490, 460],
    ],
    obstacles: [
      {
        kind: 'magnet',
        pole: 'N',
        x: 392,
        y: 401,
        r: 150,
        orbit: { cx: 340, cy: 401, r: 52, speed: 0.9, phase: 0 },
      },
      {
        kind: 'magnet',
        pole: 'S',
        x: 605,
        y: 460,
        r: 160,
        orbit: { cx: 665, cy: 460, r: 60, speed: -0.72, phase: Math.PI },
      },
    ],
  },
  glacier: {
    title: '破冰港',
    tip: '带冰纹的棋子要被有效撞击两次才解冻。八杆清台。',
    shots: 8,
    coins: [
      [330, 305],
      [690, 350],
      [470, 455],
    ],
    ice: [2, 2, 0],
  },
  rebound: {
    title: '弹射回廊',
    tip: '圆柱与弹库保留更多速度，可用折线绕过障碍。七杆清三子。',
    shots: 7,
    coins: [
      [325, 310],
      [690, 330],
      [515, 515],
    ],
    wall: 0.98,
    obstacles: [
      { kind: 'bumper', x: 360, y: 485, r: 42 },
      { kind: 'bumper', x: 650, y: 460, r: 36 },
    ],
  },
  marsh: {
    title: '流沙慢场',
    tip: '沙区强烈减速，右侧软库会吸收弹力。七杆内清台。',
    shots: 7,
    coins: [
      [280, 320],
      [695, 350],
      [480, 470],
    ],
    softRail: 'right',
    obstacles: [
      { kind: 'sand', x: 330, y: 465, r: 110 },
      { kind: 'sand', x: 685, y: 525, r: 100 },
    ],
  },
  longboard: {
    title: '卡拉奇远台',
    tip: '扩台后棋子与袋口相对更小，低阻长滑；八杆清四子。',
    shots: 8,
    coins: [
      [240, 220],
      [780, 260],
      [330, 400],
      [655, 490],
    ],
    scale: 0.72,
    drag: 310,
  },
  endless: {
    title: '无尽续台',
    tip: '每进一子随机补回一子，连续有进球的杆数越多，每子分值越高。',
    coins: [
      [260, 260],
      [735, 305],
      [390, 395],
      [650, 525],
    ],
  },
};

export const defaultEndlessRules = {
  missLimit: 2,
  tiers: [
    { through: 2, points: 1 },
    { through: 5, points: 2 },
    { through: 10, points: 3 },
  ],
  extraEvery: 5,
  extraPoints: 1,
};

export function endlessRules(value = defaultEndlessRules) {
  const positive = (n) => Number.isSafeInteger(n) && n > 0 && n <= 10000;
  if (
    !value ||
    !positive(value.missLimit) ||
    !positive(value.extraEvery) ||
    !positive(value.extraPoints) ||
    !Array.isArray(value.tiers) ||
    !value.tiers.length ||
    !value.tiers.every(
      (tier, i, tiers) =>
        tier &&
        positive(tier.through) &&
        positive(tier.points) &&
        (!i || (tier.through > tiers[i - 1].through && tier.points >= tiers[i - 1].points)),
    )
  )
    throw Error('无尽规则的空杆上限、计分阶梯或延伸步长无效');
  return {
    missLimit: value.missLimit,
    tiers: value.tiers.map(({ through, points }) => ({ through, points })),
    extraEvery: value.extraEvery,
    extraPoints: value.extraPoints,
  };
}

export function pointsPerCoin(rules, combo) {
  const tier = rules.tiers.find((entry) => combo <= entry.through);
  if (tier) return tier.points;
  const last = rules.tiers[rules.tiers.length - 1];
  return last.points + Math.ceil((combo - last.through) / rules.extraEvery) * rules.extraPoints;
}
