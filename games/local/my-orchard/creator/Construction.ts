import type { Save } from './Orchard';
import {
  columns,
  origin,
  occupiedPlots,
  seedRoom,
  uint,
  species,
  fruitValues,
  water,
} from './Crops';
import {
  capacity,
  designs,
  dirs,
  lighting,
  openSky,
  partBase,
  productBase,
  quote,
  stages,
  stockItems,
  tile,
  type Lot,
  type Method,
  type Piece,
} from './Joinery';

export const visiting = new WeakSet<Save>();

export const limits = (size: number) => ({
  left: -22,
  right: 26,
  back: -18,
  front: (size / columns - 5) * 4 + 2,
});
export const spotPosition = (i: number) => ({
  x: [-1.65, 1.45, 3.45, 6.45][i % 4],
  z: [1.17, -1.35, -3.62, -6.12][i >> 2],
});
export function coveredSpot(lot: Lot, i: number) {
  const { x, z } = spotPosition(i);
  const near = (i: number, j: number) =>
    Math.abs(tile * i - x) < 0.87 && Math.abs(tile * j - z) < 0.87;
  const test = (p: Piece) =>
    near(p.x, p.z) ||
    (designs[p.k].layer === 'edge' && near(p.x + dirs[p.r][0], p.z + dirs[p.r][1]));
  return lot.pieces.some(test) || !!lot.job?.pieces.some(test);
}
export const square = (p: Piece) => p.x + 64 * p.z;
// Trees are spaced four building cells apart. Route even a courtyard
// between trees to a map tile without reserving a single extra tree slot.
export function yardMarkers(s: Save) {
  const markers = new Map<number, { piece: number; work: boolean }>();
  const priorities = new Map<number, number>();
  function mark(p: Piece, index: number) {
    const [dx, dz] = designs[p.k].layer === 'edge' ? dirs[p.r] : [0, 0];
    const col = Math.max(
      0,
      Math.min(columns - 1, (origin % columns) + Math.round((p.x + dx / 2) / 4)),
    );
    const row = Math.max(
      0,
      Math.min(
        s.plots.length / columns - 1,
        Math.floor(origin / columns) + Math.round((p.z + dz / 2) / 4),
      ),
    );
    const key = row * columns + col,
      old = markers.get(key) ?? { piece: -1, work: false };
    if (index === -1) old.work = true;
    else {
      const onTree =
        (p.x % 4 === 0 && p.z % 4 === 0) || ((p.x + dx) % 4 === 0 && (p.z + dz) % 4 === 0);
      const rank = (onTree ? 3 : 0) + (p.k === 10 ? 2 : designs[p.k].layer === 'roof' ? 1 : 0);
      if (rank > (priorities.get(key) ?? -1)) {
        old.piece = index;
        priorities.set(key, rank);
      }
    }
    markers.set(key, old);
  }
  s.lot.pieces.forEach(mark);
  s.lot.job?.pieces.forEach((p) => mark(p, -1));
  return markers;
}
export function layerKey(p: Piece) {
  const layer = designs[p.k].layer;
  if (layer !== 'edge') return layer + square(p);
  // Both faces of a shared boundary have a single identity.
  const [dx, dz] = dirs[p.r];
  return 'edge' + (2 * p.x + dx + 128 * (2 * p.z + dz));
}
function validPiece(p: Piece) {
  return (
    !!p &&
    uint(p.k, designs.length - 1) &&
    Number.isInteger(p.x) &&
    Number.isInteger(p.z) &&
    uint(p.r, 3) &&
    uint(p.c, 3) &&
    (p.off === undefined || (lighting(p.k) && typeof p.off === 'boolean'))
  );
}
function cellError(s: Save, p: Piece, x: number, z: number, neighbour = false) {
  const b = limits(s.plots.length);
  if (x < b.left || x > b.right || z < b.back || z > b.front)
    return neighbour ? '' : '超出院子边界';
  if (x % 4 === 0 && z % 4 === 0 && s.plots[origin + x / 4 + (z / 4) * columns])
    return '这里种着果树';
  if (x === 1 && z === 3) return '给伙伴的水碗留点地方';
  if (x === 2 && z >= -6 && z <= 0) return '这里是花径';
  for (let i = 0; i < 16; i++)
    if (s.collection.layout[i]) {
      const at = spotPosition(i);
      if (Math.abs(tile * x - at.x) < 0.87 && Math.abs(tile * z - at.z) < 0.87)
        return '先在花园图鉴收起庭饰';
    }
  if (designs[p.k].layer !== 'ground') {
    if (x <= -20 && Math.abs(z - 2) <= 2) return '给牧场西门留出通道';
    if (Math.abs(x - 6) <= 1 && z <= -16) return '别堵住小屋门口';
    if ((z === 6 || z === 7) && x >= -1 && x <= 3) return '请留出入园小径';
  }
  return '';
}
// Used for a complete layout, including a possible reserved work site. No
// transient cursor or ordering assumption is needed to restore an old save.
export function layoutError(s: Save | null, pieces: Piece[]) {
  if (pieces.length > capacity) return '每园最多 ' + capacity + ' 件，先收起几件';
  const seen = new Set<string>();
  for (const p of pieces) {
    if (!validPiece(p)) return '构件数据有误';
    const [dx, dz] = dirs[p.r];
    if (s) {
      const reason =
        cellError(s, p, p.x, p.z) ||
        (designs[p.k].layer === 'edge' && cellError(s, p, p.x + dx, p.z + dz, true));
      if (reason) return reason;
    }
    const key = layerKey(p);
    if (seen.has(key)) return '这一层已占用，换个位置';
    seen.add(key);
  }
  for (const p of pieces) {
    if (designs[p.k].layer === 'roof' && !seen.has('frame' + square(p)))
      return '屋顶下要先立木屋架';
    if (openSky(p.k) && seen.has('frame' + square(p))) return '火塘和风车需要露天空间';
  }
  return '';
}
export function placementError(s: Save, add: Piece[], remove: readonly number[] = []) {
  if (visiting.has(s)) return '串门时只能参观';
  if (s.lot.job) return '先完成本园工地';
  if (!add.length) return '先挑选图纸';
  const pieces = s.lot.pieces.filter((_, i) => !remove.includes(i)).concat(add);
  const error = layoutError(s, pieces);
  if (error) return error;
  const covered = occupiedPlots({ plots: s.plots, lot: { ...s.lot, pieces } }).size;
  if (covered > occupiedPlots(s).size + seedRoom(s)) return '空地已留给背包里的树种';
  return '';
}
const limit = 9999;
const validList = (items: number[]) =>
  Array.isArray(items) && items.length === stockItems.length && items.every((v) => uint(v, limit));
export function validLot(s: Save) {
  const a = s.lot;
  if (!a || !validList(a.stock) || !Array.isArray(a.pieces) || a.pieces.length > capacity)
    return false;
  const d = a.drying;
  if (
    !Array.isArray(d) ||
    d.length > a.pieces.length ||
    d.some(
      (b) =>
        !b ||
        !uint(b.rack, a.pieces.length - 1) ||
        a.pieces[b.rack]?.k !== 24 ||
        !uint(b.kind, species.length - 1) ||
        !uint(b.until, s.now + dryTime) ||
        b.until <= 0,
    ) ||
    new Set(d.map((b) => b.rack)).size !== d.length
  )
    return false;
  if (a.job === null) return !layoutError(s, a.pieces);
  const j = a.job;
  if (
    !j ||
    !Array.isArray(j.pieces) ||
    !j.pieces.length ||
    !validList(j.held) ||
    !uint(j.method, 1) ||
    layoutError(s, a.pieces) ||
    layoutError(s, a.pieces.concat(j.pieces))
  )
    return false;
  const bill = quote(
    j.pieces.map((p) => p.k),
    j.held,
    j.method,
  );
  const steps = stages(j);
  if (!uint(j.step, steps.length - 1) || !Array.isArray(j.built)) return false;
  const count = steps[j.step].items.length;
  return (
    bill.cost === 0 &&
    !bill.ready &&
    bill.take.every((n, i) => n === j.held[i] && n + a.stock[i] <= limit) &&
    j.built.length < Math.max(1, count) &&
    new Set(j.built).size === j.built.length &&
    j.built.every((i) => uint(i, count - 1))
  );
}
export function purchaseSupply(s: Save, id: number, qty: number, craft = false) {
  if (visiting.has(s)) return false;
  const { stock, job } = s.lot;
  if (
    !uint(id, stockItems.length - 1) ||
    !uint(qty, 99) ||
    !qty ||
    stock[id] + qty + (job?.held[id] ?? 0) > limit
  )
    return false;
  const { price, recipe } = stockItems[id];
  if (craft) {
    if (id < partBase || id >= productBase || recipe.some(([i, n]) => stock[i] < n * qty))
      return false;
    for (const [i, n] of recipe) stock[i] -= n * qty;
  } else {
    if (s.coins < price * qty) return false;
    s.coins -= price * qty;
  }
  s.version = 3;
  stock[id] += qty;
  return true;
}
export function startWork(s: Save, items: Piece[], method: Method, price: number) {
  if (!uint(method, 2) || placementError(s, items)) return false;
  const { stock } = s.lot;
  const bill = quote(
    items.map((p) => p.k),
    stock,
    method,
  );
  const held = bill.take.map((v, i) => v + bill.buy[i]);
  if (price !== bill.cost || price > s.coins || stock.some((n, i) => n + bill.buy[i] > limit))
    return false;
  s.version = 3;
  s.coins -= price;
  bill.take.forEach((n, i) => (stock[i] -= n));
  const pieces = items.map((p) => ({ ...p }));
  if (bill.ready || method === 2) s.lot.pieces = s.lot.pieces.concat(pieces);
  else s.lot.job = { pieces, held, step: 0, method, built: [] };
  return true;
}
export function workStep(s: Save, expected: number, part?: number) {
  const j = s.lot.job;
  if (visiting.has(s) || !j || expected !== j.step) return false;
  const seq = stages(j);
  if (part !== undefined) {
    const n = seq[j.step].items.length;
    if (!n || !uint(part, n - 1) || j.built.includes(part)) return false;
    j.built.push(part);
    if (j.built.length < n) return true;
  }
  j.built = [];
  if (++j.step === seq.length) {
    s.lot.pieces = s.lot.pieces.concat(j.pieces);
    s.lot.job = null;
  }
  return true;
}
export function cancelWork(s: Save) {
  const j = s.lot.job;
  if (!j || visiting.has(s)) return false;
  j.held.forEach((n, i) => (s.lot.stock[i] += n));
  s.lot.job = null;
  return true;
}
export function relocatePiece(s: Save, index: number, p: Piece) {
  return relocateGroup(s, [index], [p]);
}
export function relocateGroup(s: Save, indices: number[], to: Piece[]) {
  if (
    indices.length !== to.length ||
    new Set(indices).size !== indices.length ||
    indices.some(
      (i, j) => !uint(i, s.lot.pieces.length - 1) || !to[j] || s.lot.pieces[i].k !== to[j].k,
    ) ||
    placementError(s, to, indices)
  )
    return false;
  const moved = [...s.lot.pieces];
  indices.forEach((i, j) => {
    const { x, z, k, r, c } = to[j],
      { off } = moved[i];
    moved[i] = { x, z, k, r, c, ...(off === undefined ? {} : { off }) };
  });
  s.lot.pieces = moved;
  return true;
}
export function removalError(s: Save, index: number) {
  const a = s.lot,
    p = a.pieces[index];
  if (!p || a.job || visiting.has(s)) return '暂不能收起';
  if (p.k === 12 && a.pieces.some((q) => square(p) === square(q) && designs[q.k].layer === 'roof'))
    return '先收起上面的屋顶';
  if (p.k === 24 && a.drying.some((d) => d.rack === index)) return '先收好晾晒的果干';
  if (a.stock[productBase + p.k] >= limit) return '仓库已满';
  return '';
}
export function packPiece(s: Save, index: number) {
  if (removalError(s, index)) return false;
  const p = s.lot.pieces[index];
  s.lot.pieces = s.lot.pieces.filter((_, i) => i !== index);
  for (const d of s.lot.drying) if (d.rack > index) d.rack--;
  s.lot.stock[productBase + p.k]++;
  return true;
}
// The drying time follows real time, never the purchased plant clock.
export const dryTime = 90000;
export const driedValue = (kind: number) => fruitValues[kind] * 5;
export function dryFruit(s: Save, kind: number, rack = s.lot.pieces.findIndex((p) => p.k === 24)) {
  if (visiting.has(s)) return false;
  if (
    !uint(rack, s.lot.pieces.length - 1) ||
    s.lot.pieces[rack]?.k !== 24 ||
    s.lot.drying.some((d) => d.rack === rack) ||
    !uint(kind, species.length - 1) ||
    s.basket[kind] < 3
  )
    return false;
  s.basket[kind] -= 3;
  s.lot.drying.push({ rack, kind, until: s.now + dryTime });
  return true;
}
export function collectDried(s: Save, rack = s.lot.drying[0]?.rack) {
  if (visiting.has(s)) return false;
  const d = s.lot.drying.find((b) => b.rack === rack);
  if (!d || d.until > s.now || !uint(s.coins + driedValue(d.kind))) return false;
  s.coins += driedValue(d.kind);
  s.lot.drying = s.lot.drying.filter((b) => b !== d);
  return true;
}
export function wellRow(s: Save, well: Piece) {
  let best = Infinity,
    chosen = -1;
  s.plots.forEach((tree, i) => {
    if (!tree || tree.wateredAt) return;
    const dx = ((i % columns) - (origin % columns)) * 4 - well.x,
      dz = (Math.floor(i / columns) - Math.floor(origin / columns)) * 4 - well.z;
    if (dx * dx + dz * dz < best) {
      best = dx * dx + dz * dz;
      chosen = Math.floor(i / columns);
    }
  });
  return s.plots
    .map((t, i) => (t && !t.wateredAt && Math.floor(i / columns) === chosen ? i : -1))
    .filter((i) => i >= 0);
}
export function drawWell(s: Save, index: number) {
  const p = s.lot.pieces[index];
  if (p?.k !== 21 || visiting.has(s)) return false;
  const row = wellRow(s, p);
  if (!row.length || !row.every((i) => water(s.plots[i]!, s.now))) return false;
  s.rewards.watered += row.length;
  return true;
}
