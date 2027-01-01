// Game climate, not live observations. IDs are stable across catalogue releases.
// Increment version on seed, algorithm, region or climate changes.
export const orchardClimate = {
  version: 2,
  algorithm: 1,
  seed: 81357,
  regions: [
    { id: 0, name: '青竹湖畔', zone: 8, cold: 5, warm: 29, land: 0, wet: 65 },
    { id: 1, name: '雪杉岭', zone: 9, cold: -4, warm: 22, land: 1, wet: 54 },
    { id: 2, name: '紫香原', zone: 1, cold: 7, warm: 25, land: 2, wet: 31 },
    { id: 3, name: '暖沙绿洲', zone: 2, cold: 14, warm: 31, land: 3, wet: 7 },
    { id: 4, name: '松风湾', zone: -8, cold: 4, warm: 19, land: 4, wet: 71 },
    { id: 5, name: '蓝花屿', zone: 10, cold: 23, warm: 13, land: 5, wet: 49 },
    { id: 6, name: '翠雨林', zone: 8, cold: 27, warm: 29, land: 6, wet: 80 },
    { id: 7, name: '绯枫溪', zone: 9, cold: 5, warm: 28, land: 7, wet: 56 },
  ],
};
// Public appearance only. Match the bounded postcard wire format in my-orchard/creator/Invite.
// No owner-provided name, score, timestamp, player id, or wallet is accepted.
export function validPostcard(code: string, cultivars?: string, yard?: string) {
  if (!/^v2[A-Za-z0-9_-]{10,484}$/.test(code)) return false;
  const bytes = Buffer.from(code.slice(2), 'base64url');
  if (bytes.toString('base64url') !== code.slice(2) || bytes.length % 2 !== 1) return false;
  const data = Array.from(bytes);
  if (data.pop() !== data.reduce((v, b) => (v * 31 + b) & 255, 0)) return false;
  const [flag = 0, focus = 255, pets = 0, meta = 0] = data;
  const size = flag - (flag % 12);
  if (size < 120 || size > 168 || flag - size > 9 || focus >= size) return false;
  const high = Buffer.from(cultivars ?? '', 'base64url');
  if (cultivars !== undefined) {
    if (high.length !== size / 4 + 1 || high.toString('base64url') !== cultivars) return false;
    const fields = high.subarray(0, -1);
    if (
      !fields.some(Boolean) ||
      high.at(-1) !== [...bytes, ...fields].reduce((v, b) => (v * 31 + b) & 255, 0)
    )
      return false;
  }
  const upper = (plot: number) => ((high[plot >> 2] ?? 0) >> (2 * (plot % 4))) & 3;
  const extra = flag - size - 2;
  if (extra > 0) {
    const mask = pets | (extra << 8),
      cat = [0, 1, 2, 3, 8, 9][Math.floor((meta >> 3) / 5)],
      dog = [4, 5, 6, 7, 10][(meta >> 3) % 5];
    if (
      cat === undefined ||
      dog === undefined ||
      (mask & 783 && !(mask & (1 << cat))) ||
      (mask & 1264 && !(mask & (1 << dog)))
    )
      return false;
  } else if (
    meta < 128
      ? pets >= 25 || meta >= 8
      : (pets & 15 && !(pets & (1 << ((meta >> 3) & 3)))) ||
        (pets & 240 && !(pets & (16 << ((meta >> 5) & 3))))
  )
    return false;
  const decorations: number[] = [];
  if (flag - size >= 2) {
    // 16 seven-bit planting IDs, 4 four-bit options, 6 bytes of local climate.
    if (data.length < 28) return false;
    const ext = data.splice(-22);
    let bits = 0,
      word = 0;
    for (const n of ext.slice(0, 14)) {
      word = (word << 8) | n;
      bits += 8;
      while (bits >= 7) {
        bits -= 7;
        const id = (word >>> bits) & 127;
        if (id > 100) return false;
        decorations.push(id);
      }
    }
    const f = ext[14]!,
      w = ext[15]!,
      city = ext[16]!;
    if (
      f >> 4 > 12 ||
      (f & 15) > 12 ||
      w >> 4 > 14 ||
      (w & 15) > 4 ||
      ((city >> 4) & 3) === 3 ||
      city >> 6 === 3 ||
      ((city & 15) !== 15 && !orchardClimate.regions.some((r) => r.id === (city & 15)))
    )
      return false;
  } else if (flag !== size) {
    if (data.length < 26) return false;
    const slots = data.splice(-20);
    decorations.push(...slots.slice(0, 16));
    const ends = [100, 112, 124, 138, 142];
    if (
      slots.some((n, i) => {
        const k = Math.max(0, i - 15);
        return n > ends[k]! || (n > 0 && k > 0 && n <= ends[k - 1]!);
      })
    )
      return false;
  }
  const trees = new Set<number>();
  let plot = 0,
    selected = false;
  for (let i = 4; i < data.length; i += 2) {
    const a = data[i]!,
      b = data[i + 1]!;
    if (a === 255) {
      if (!b || plot + b > size) return false;
      for (let k = 0; k < b; k++) if (upper(plot + k)) return false;
      plot += b;
    } else {
      if ((a >> 5) + 8 * upper(plot) >= 30) return false;
      trees.add(plot);
      const state = (a & 31) * 256 + b;
      if (state >= 6620 && state <= 6627) {
        if (plot === focus) selected = true;
        plot++;
        continue;
      }
      if (state >= 6600 && (state < 6603 || state > 6605)) return false;
      if (state >= 4102 && state < 6600) {
        const second = state >= 4694;
        if ((state - (second ? 4694 : 4102)) & ~(second ? 0x6db : 0x249)) return false;
      }
      if (plot === focus) selected = true;
      plot++;
    }
  }
  return (
    plot === size &&
    selected &&
    (yard === undefined ||
      validYard(yard, code + (cultivars ? '~' + cultivars : ''), size, trees, decorations))
  );
}

// Yard v1. The game sends three bytes per finished piece. Recheck physical
// bounds and layer dependencies here so a visitor can always load the layout.
function validYard(
  yard: string,
  base: string,
  size: number,
  trees: Set<number>,
  decorations: number[],
) {
  if (!/^(?:[A-Za-z0-9_-]{4}){2,241}$/.test(yard)) return false;
  const data = Buffer.from(yard, 'base64url');
  if (data[0] !== 1 || data[1] !== yard.length / 4 - 1) return false;
  const sum = [...Buffer.from(base), ...data.subarray(0, -1)].reduce(
    (v, n) => (v * 31 + n) & 255,
    0,
  );
  if (sum !== data.at(-1)) return false;
  const clear = (x: number, z: number, ground: boolean, neighbour = false) => {
    if (x < -22 || x > 26 || z < -18 || z > size / 3 - 18) return neighbour;
    if (x % 4 === 0 && z % 4 === 0 && trees.has(53 + x / 4 + z * 3)) return false;
    if ((x === 1 && z === 3) || (x === 2 && z >= -6 && z <= 0)) return false;
    if (
      !ground &&
      ((x <= -20 && Math.abs(z - 2) <= 2) ||
        (Math.abs(x - 6) <= 1 && z <= -16) ||
        ((z === 6 || z === 7) && x >= -1 && x <= 3))
    )
      return false;
    return !decorations.some(
      (id, i) =>
        id &&
        Math.abs(1.2 * x - [-1.65, 1.45, 3.45, 6.45][i % 4]!) < 0.87 &&
        Math.abs(1.2 * z - [1.17, -1.35, -3.62, -6.12][i >> 2]!) < 0.87,
    );
  };
  const used = new Set<string>(),
    roofs: number[] = [],
    open: number[] = [];
  for (let j = 2; j < data.length - 1; j += 3) {
    const a = data[j]!,
      b = data[j + 1]!,
      c = data[j + 2]!;
    const kind = a >> 1,
      turn = b >> 6,
      x = ((b & 15) << 2) + (c >> 6) - 22,
      z = (c & 63) - 18;
    if (kind > 27 || (a & 1 && kind !== 19 && kind !== 27) || !clear(x, z, kind < 6)) return false;
    const cell = x + 64 * z;
    let key: string;
    if (kind >= 6 && kind < 12) {
      const dx = [0, 1, 0, -1][turn]!,
        dz = [1, 0, -1, 0][turn]!;
      if (!clear(x + dx, z + dz, false, true)) return false;
      key = 'edge' + (2 * x + dx + 128 * (2 * z + dz));
    } else {
      key = (kind < 6 ? 'floor' : kind === 12 ? 'frame' : kind < 17 ? 'roof' : 'item') + cell;
      if (kind > 12 && kind < 17) roofs.push(cell);
      if (kind === 25 || kind === 27) open.push(cell);
    }
    if (used.has(key)) return false;
    used.add(key);
  }
  return (
    roofs.every((cell) => used.has('frame' + cell)) &&
    open.every((cell) => !used.has('frame' + cell))
  );
}
