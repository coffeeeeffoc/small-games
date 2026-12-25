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
export function validPostcard(code: string, cultivars?: string) {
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
        if (((word >>> bits) & 127) > 100) return false;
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
    const ends = [100, 112, 124, 138, 142];
    if (
      slots.some((n, i) => {
        const k = Math.max(0, i - 15);
        return n > ends[k]! || (n > 0 && k > 0 && n <= ends[k - 1]!);
      })
    )
      return false;
  }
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
  return plot === size && selected;
}
