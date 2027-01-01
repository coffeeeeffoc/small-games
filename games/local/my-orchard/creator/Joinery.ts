// Catalogue entries are persisted by number. Append within the reserved bands.
// One tile spans a quarter of the distance between two orchard trees.
export const tile = 1.2,
  capacity = 240,
  partBase = 10,
  productBase = 20;
export type Layer = 'ground' | 'edge' | 'frame' | 'roof' | 'furniture';
export type Piece = { k: number; x: number; z: number; r: number; c: number; off?: boolean };
export type Method = 0 | 1 | 2;
export type Bill = { take: number[]; buy: number[]; make: number[]; cost: number; ready: boolean };
type Formula = [number, number][];
type Supply = { name: string; price: number; recipe: Formula; note: string };
type Design = Supply & { layer: Layer; height: number; icon: string };
export const methods = ['自己做', '半成品', '买成品'];
export const paints = ['本色', '栗红', '湖绿', '月白'];
export const colours = [0xd69c62, 0xbd5542, 0x45988b, 0xffeed1];
export const materials: Supply[] = [
  ['木板', 3, '铺木地板、做木墙和桌椅'],
  ['立木', 4, '支撑屋梁、围栏和篱门'],
  ['稻草', 1, '编草苫、铺宠物窝'],
  ['水泥', 3, '拌砂浆、砌墙、铺地'],
  ['砂石', 2, '拌砂浆，铺碎石路'],
  ['红砖', 2, '砌墙、铺路、围井台'],
  ['麻绳', 2, '编草苫、绑扎花架'],
  ['铁钉', 1, '钉合木板、立柱和五金'],
  ['棉布', 3, '做篷布、椅垫、灯罩'],
  ['陶土', 2, '制瓦、陶盆和灯座'],
].map(([name, price, note]) => ({
  name: String(name),
  price: Number(price),
  recipe: [],
  note: String(note),
}));
const priceOf = (list: Supply[], formula: Formula, start = 0) =>
  formula.reduce((sum, [id, amount]) => sum + list[id - start].price * amount, 0);
function part(name: string, recipe: Formula, note: string): Supply {
  return { name, price: Math.ceil(priceOf(materials, recipe) * 1.4), recipe, note };
}
export const parts = [
  part(
    '木地板',
    [
      [0, 2],
      [7, 1],
    ],
    '刨平木板，企口对缝',
  ),
  part(
    '榫卯柱组',
    [
      [1, 2],
      [7, 1],
    ],
    '锯出榫头，配好柱脚',
  ),
  part(
    '草苫',
    [
      [2, 4],
      [6, 1],
    ],
    '一束束理齐，用绳缝牢',
  ),
  part(
    '水泥砂浆',
    [
      [3, 1],
      [4, 2],
    ],
    '拌匀砂石，添水和浆',
  ),
  part(
    '红砖组',
    [
      [5, 3],
      [3, 1],
    ],
    '挑齐砖角，预拌接缝料',
  ),
  part(
    '木栅片',
    [
      [0, 1],
      [7, 1],
    ],
    '开槽，钉牢横档',
  ),
  part(
    '五金件',
    [
      [7, 2],
      [1, 1],
    ],
    '配好铰链、吊钩与木柄',
  ),
  part(
    '防雨布',
    [
      [8, 2],
      [6, 1],
    ],
    '叠边缝制，穿入拉绳',
  ),
  part(
    '青瓦',
    [
      [9, 3],
      [2, 1],
    ],
    '压模、晾坯、入窑烧制',
  ),
  part(
    '石板',
    [
      [4, 2],
      [3, 1],
    ],
    '浇模压实，磨平边角',
  ),
];
function design(
  name: string,
  layer: Layer,
  height: number,
  icon: string,
  recipe: Formula,
  note: string,
): Design {
  return {
    name,
    layer,
    height,
    icon,
    recipe,
    note,
    price: Math.ceil(priceOf(parts, recipe, partBase) * 1.35),
  };
}
export const designs = [
  design('松木地台', 'ground', 0.045, 'plank', [[10, 1]], '顺着木纹拼接，能摆桌椅'),
  design('水泥地坪', 'ground', 0.045, 'spade', [[13, 1]], '平整耐用的硬地'),
  design('红砖小径', 'ground', 0.045, 'map', [[14, 1]], '交错铺砖，适合林间小路'),
  design('青石板路', 'ground', 0.045, 'watercan', [[19, 1]], '错落的磨面青石'),
  design('稻草席', 'ground', 0.045, 'satchel', [[12, 1]], '编织草席，铺在树荫下'),
  design('碎石汀步', 'ground', 0.045, 'koi', [[19, 1]], '细石铺底，嵌上踏石'),
  design('木围栏', 'edge', 0.93, 'sign', [[15, 1]], '沿格边拼接，转向围成院子'),
  design('杉木墙', 'edge', 2.18, 'plank', [[10, 2]], '封住一面，留一面迎风'),
  design(
    '格窗墙',
    'edge',
    2.18,
    'hut',
    [
      [10, 1],
      [15, 1],
    ],
    '透过窗格看向果树',
  ),
  design(
    '砖石墙',
    'edge',
    2.18,
    'barn',
    [
      [14, 2],
      [13, 1],
    ],
    '交错砌筑，灰缝收边',
  ),
  design(
    '拱门',
    'edge',
    2.3,
    'hut',
    [
      [11, 1],
      [15, 1],
    ],
    '可以穿行，给围墙留入口',
  ),
  design(
    '花篱',
    'edge',
    0.82,
    'art4',
    [
      [15, 1],
      [12, 1],
    ],
    '用开花的绿篱分隔小院',
  ),
  design('木屋架', 'frame', 2.22, 'barn', [[11, 1]], '四角立柱，支撑一格屋顶'),
  design('茅草顶', 'roof', 2.62, 'hut', [[12, 1]], '架在木屋架上，层层压草'),
  design(
    '青瓦顶',
    'roof',
    2.63,
    'barn',
    [
      [18, 1],
      [15, 1],
    ],
    '架在木屋架上，瓦片压缝',
  ),
  design(
    '葡萄藤顶',
    'roof',
    2.36,
    'art3',
    [
      [15, 1],
      [12, 1],
    ],
    '沿木屋架攀生，留出斑驳树影',
  ),
  design('条纹凉篷', 'roof', 2.44, 'market', [[17, 1]], '把防雨布绷在木屋架上'),
  design(
    '靠背椅',
    'furniture',
    0.92,
    'sign',
    [
      [10, 1],
      [15, 1],
    ],
    '走近坐下，看看自己搭的院子',
  ),
  design(
    '茶桌',
    'furniture',
    0.91,
    'cup',
    [
      [10, 1],
      [15, 1],
    ],
    '茶壶与两只杯子，放在椅子旁',
  ),
  design(
    '小院灯',
    'furniture',
    1.83,
    'sun',
    [
      [16, 1],
      [17, 1],
    ],
    '走近开关，夜里照亮脚下',
  ),
  design(
    '水果摊',
    'furniture',
    1.35,
    'market',
    [
      [10, 2],
      [15, 1],
    ],
    '在摊前卖出果篮里的水果',
  ),
  design(
    '手摇井',
    'furniture',
    1.71,
    'watercan',
    [
      [14, 1],
      [16, 1],
      [11, 1],
    ],
    '打水浇灌最近一排待浇的种子',
  ),
  design(
    '花箱',
    'furniture',
    0.91,
    'spade',
    [
      [15, 1],
      [12, 1],
    ],
    '换一种花色，沿路排成花带',
  ),
  design(
    '伙伴窝',
    'furniture',
    0.86,
    'paw',
    [
      [10, 1],
      [12, 1],
    ],
    '到窝边招呼猫狗过来',
  ),
  design(
    '晾果架',
    'furniture',
    1.39,
    'art8',
    [
      [15, 2],
      [11, 1],
    ],
    '晒三颗同种水果，收取果干货款',
  ),
  design(
    '田园风车',
    'furniture',
    2.82,
    'barn',
    [
      [16, 1],
      [11, 1],
      [17, 1],
    ],
    '迎着风缓缓转动，需留出上空',
  ),
  design('陶罐花丛', 'furniture', 0.77, 'art4', [[18, 1]], '不同釉色搭配不同的花'),
  design(
    '石砌火塘',
    'furniture',
    0.48,
    'sun',
    [
      [19, 1],
      [14, 1],
    ],
    '露天点火，夜里围坐取暖',
  ),
];
export const stockItems = [...materials, ...parts, ...designs];
export const lighting = (k: number) => k === 19 || k === 27;
export const openSky = (k: number) => k === 25 || k === 27;
export const dirs = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
type Cell = [number, number, number, number?];
export type Plan = { name: string; icon: string; cells: Cell[] };
const shelter = (x: number, z: number, roof = 13, ground = 0): Cell[] => [
  [x, z, ground],
  [x, z, 12],
  [x, z, roof],
];
export const sets: Plan[] = [
  { name: '草顶凉棚', icon: 'hut', cells: [...shelter(0, 0), ...shelter(1, 0)] },
  {
    name: '果市小摊',
    icon: 'market',
    cells: [...shelter(0, 0, 16, 2), [0, 0, 20], [1, 0, 24], [1, 1, 2]],
  },
  {
    name: '围篱花园',
    icon: 'spade',
    cells: [
      [0, 0, 11, 2],
      [1, 0, 11, 2],
      [0, 0, 6, 3],
      [1, 0, 6, 1],
      [0, 0, 22],
      [1, 0, 26],
      [0, 1, 3],
      [0, 1, 10],
      [1, 1, 21],
    ],
  },
  {
    name: '林间小屋',
    icon: 'barn',
    cells: [
      ...shelter(0, 0, 14),
      ...shelter(1, 0, 14),
      ...shelter(0, 1, 14),
      ...shelter(1, 1, 14),
      [0, 0, 8, 2],
      [1, 0, 7, 2],
      [0, 0, 7, 3],
      [0, 1, 8, 3],
      [1, 0, 8, 1],
      [1, 1, 7, 1],
      [0, 1, 10],
      [1, 1, 8],
      [1, 0, 17],
      [0, 0, 18],
    ],
  },
  {
    name: '葡萄茶座',
    icon: 'art3',
    cells: [
      ...shelter(0, 0, 15, 3),
      ...shelter(1, 0, 15, 3),
      [0, 0, 17],
      [1, 0, 18],
      [1, 1, 17, 2],
      [0, 1, 3],
    ],
  },
  {
    name: '伙伴角',
    icon: 'paw',
    cells: [
      [0, 0, 4],
      [0, 0, 23],
      [1, 0, 19],
      [0, 0, 6, 2],
      [1, 0, 6, 2],
    ],
  },
  {
    name: '溪畔营火',
    icon: 'sun',
    cells: [
      [0, 0, 27],
      [0, -1, 17],
      [1, 0, 17, 3],
      [-1, 0, 17, 1],
      [0, 1, 5],
    ],
  },
  {
    name: '风车小径',
    icon: 'map',
    cells: [
      [0, 0, 5],
      [0, 1, 5],
      [0, 2, 5],
      [1, 0, 25],
      [-1, 2, 22],
      [1, 2, 19],
    ],
  },
];
export function draft(cells: Cell[], x: number, z: number, r = 0, c = 0): Piece[] {
  const [dx, dz] = dirs[r];
  return cells.map(([a, b, k, turn = 0]) => ({
    k,
    x: x + a * dz + b * dx,
    z: z + b * dz - a * dx,
    r: (turn + r) % 4,
    c,
  }));
}
export const inventory = () => stockItems.map(() => 0);
export function quote(items: number[], stock: number[], method: Method): Bill {
  const take = inventory(),
    buy = inventory(),
    make = inventory();
  let cost = 0,
    ready = true;
  function order(id: number, n: number) {
    const use = Math.min(n, stock[id] - take[id]);
    take[id] += use;
    n -= use;
    if (!n) return;
    const item = stockItems[id];
    if (id >= productBase && method !== 2) ready = false;
    if (!item.recipe.length || method === 2 || (method === 1 && id < productBase)) {
      cost += n * item.price;
      buy[id] += n;
    } else {
      make[id] += n;
      for (const [ingredient, count] of item.recipe) order(ingredient, n * count);
    }
  }
  for (const k of items) order(productBase + k, 1);
  return { take, buy, make, cost, ready };
}
export const listPrice = (cells: Cell[], m: Method) =>
  quote(
    cells.map((cell) => cell[2]),
    inventory(),
    m,
  ).cost;
export type Job = { pieces: Piece[]; held: number[]; step: number; method: 0 | 1; built: number[] };
export type Batch = { rack: number; kind: number; until: number };
export type Lot = { stock: number[]; pieces: Piece[]; job: Job | null; drying: Batch[] };
export function newLot(): Lot {
  const stock = inventory();
  stock[0] = 2;
  stock[7] = 1;
  return { stock, pieces: [], job: null, drying: [] };
}
export function copyLot(a: Lot): Lot {
  return {
    stock: [...a.stock],
    pieces: a.pieces.map((p) => ({ ...p })),
    job: a.job && {
      ...a.job,
      held: [...a.job.held],
      built: [...a.job.built],
      pieces: a.job.pieces.map((p) => ({ ...p })),
    },
    drying: a.drying.map((d) => ({ ...d })),
  };
}
// Use only the missing parts, not their raw ingredients. Straw consumed in
// tile firing does not create a weaving step. Never look at later purchases.
export function stages(job: Job) {
  const pieces = job.pieces;
  const groups: { label: string; items: Piece[]; batch?: { id: number; count: number }[] }[] = [];
  if (job.method === 0 && job.held.slice(0, partBase).some(Boolean)) {
    const { make } = quote(
      pieces.map((p) => p.k),
      job.held,
      0,
    );
    function prepare(label: string, ids: number[]) {
      const batch = ids.filter((i) => make[i]).map((id) => ({ id, count: make[id] }));
      if (batch.length) groups.push({ label, items: [], batch });
    }
    prepare('锯木下料', [10, 11, 15, 16]);
    prepare('扎束编草', [12]);
    prepare('缝制篷布', [17]);
    prepare('制坯烧瓦', [18]);
    prepare('拌砂浆', [13, 14, 19]);
  }
  const add = (layer: Layer, label: string) => {
    const items = pieces.filter((p) => designs[p.k].layer === layer);
    if (items.length) groups.push({ label, items });
  };
  add('ground', pieces.some((p) => p.k === 1) ? '浇筑找平' : '铺平地面');
  add('frame', '立柱上梁');
  add('edge', pieces.some((p) => p.k === 9) ? '砌墙勾缝' : '装墙立栏');
  add('roof', pieces.some((p) => p.k === 13) ? '铺草压脊' : '扣合顶面');
  add('furniture', '组装安放');
  return groups;
}
export function erected(job: Job) {
  const seq = stages(job);
  return seq
    .slice(0, job.step)
    .flatMap((group) => group.items)
    .concat(job.built.map((i) => seq[job.step].items[i]));
}
