import type { Save } from './Orchard';
import { uint } from './Crops';
import { layoutError, visiting } from './Construction';
import { designs, dirs, type Piece } from './Joinery';

// A sketch is a bill of shapes, never a second inventory. The source city,
// light switches, sales and in-progress work stay with the original garden.
export const slotCount = 6,
  extent = 8,
  partLimit = 64;
// An outside wall belongs to the selected edge, but its original front
// must still face the same way after rotation, stamping or a group move.
export type SketchPiece = Piece & { outside?: true };
export type Book = (SketchPiece[] | null)[];
export type Point = { x: number; z: number };
export function blankBook(): Book {
  return Array(slotCount).fill(null);
}
export function copyBook(book: Book): Book {
  return book.map((plan) => (plan ? plan.map((p) => ({ ...p })) : null));
}
export function sizeOf(pieces: Point[]) {
  const x = pieces.map((p) => p.x),
    z = pieces.map((p) => p.z);
  const left = Math.min(...x),
    back = Math.min(...z);
  return { left, back, w: Math.max(...x) - left + 1, d: Math.max(...z) - back + 1 };
}
export function validBlueprint(list: SketchPiece[]) {
  return (
    Array.isArray(list) &&
    list.length > 0 &&
    list.length <= partLimit &&
    list.every(
      (p) =>
        p &&
        uint(p.x, extent - 1) &&
        uint(p.z, extent - 1) &&
        (p.outside === undefined || (p.outside === true && designs[p.k]?.layer === 'edge')) &&
        Object.keys(p).every((k) => ['k', 'x', 'z', 'r', 'c', 'outside'].includes(k)),
    ) &&
    !layoutError(null, list) &&
    list.some((p) => !p.x) &&
    list.some((p) => !p.z)
  );
}
export function validBook(book: Book) {
  return (
    Array.isArray(book) &&
    book.length === slotCount &&
    book.every((p) => p === null || validBlueprint(p))
  );
}
export function drawBox(all: Piece[], a: Point, b: Point) {
  const bounds = sizeOf([a, b]);
  const { left, back, w, d } = bounds;
  const inside = (x: number, z: number) => x >= left && z >= back && x < left + w && z < back + d;
  const items: SketchPiece[] = [],
    ids: number[] = [];
  all.forEach((piece, i) => {
    let { x, z, r } = piece;
    const { k, c } = piece;
    if (!inside(x, z)) {
      // A boundary wall may have been built while standing on the far side.
      if (designs[k].layer !== 'edge') return;
      const [dx, dz] = dirs[r];
      x += dx;
      z += dz;
      if (!inside(x, z)) return;
      r = (r + 2) % 4;
    }
    items.push({ k, x, z, r, c, ...(r === piece.r ? {} : { outside: true as const }) });
    ids.push(i);
  });
  const error =
    w > extent || d > extent
      ? '最大 8 × 8 格，请缩小选区'
      : !ids.length
        ? '这里没有已完工的构件'
        : ids.length > partLimit
          ? '最多选 64 件，请缩小选区'
          : '';
  const origin = items.length ? sizeOf(items) : bounds;
  const sketch = items.map((p) => ({ ...p, x: p.x - origin.left, z: p.z - origin.back }));
  return { a, b, bounds, origin, items, sketch, ids, error };
}
export type Selection = ReturnType<typeof drawBox>;
export function storeSketch(s: Save, slot: number, sketch: SketchPiece[] | null) {
  if (
    visiting.has(s) ||
    !uint(slot, slotCount - 1) ||
    (sketch === null ? !s.blueprints[slot] : !validBlueprint(sketch))
  )
    return false;
  s.blueprints[slot] = sketch?.map((p) => ({ ...p })) ?? null;
  s.version = 3;
  return true;
}
export function stamp(
  sketch: SketchPiece[],
  x: number,
  z: number,
  turn: number,
  paint = -1,
): Piece[] {
  const [dx, dz] = dirs[turn];
  return sketch.map((p) => {
    const r = (turn + p.r) % 4,
      [u, v] = dirs[r];
    return {
      x: x + p.x * dz + p.z * dx + (p.outside ? u : 0),
      z: z + p.z * dz - p.x * dx + (p.outside ? v : 0),
      k: p.k,
      r: p.outside ? (r + 2) % 4 : r,
      c: paint < 0 ? p.c : paint,
    };
  });
}
