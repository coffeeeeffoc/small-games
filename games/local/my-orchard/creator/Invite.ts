import { validLayout } from './Collection';
import { capacity, type Piece } from './Joinery';
import {
  earlyFruit,
  smallCrop,
  Plot,
  columns,
  initialRows,
  maxRows,
  mature,
  phase,
  seedling,
  varieties,
  species,
} from './Crops';
import { Save, fresh, night, restore, valid, asVisitor, catIds, dogIds } from './Orchard';

// Snapshot only public appearance. No planting times, inventory, collection, identity
// or currency. Keep all twelve fruit bits even in the last plot of a full yard.
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const waveOne = 6 + 4096,
  waveTwo = waveOne + 0x250;
function encode(bytes: number[]) {
  let text = 'v2',
    bits = 0,
    value = 0;
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 6) {
      bits -= 6;
      text += alphabet[(value >>> bits) & 63];
    }
  }
  if (bits) text += alphabet[(value << (6 - bits)) & 63];
  return text;
}
function decode(code: string) {
  let bits = 0,
    value = 0;
  const bytes: number[] = [];
  for (const c of code.slice(2)) {
    value = (value << 6) | alphabet.indexOf(c);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >>> bits) & 255);
    }
  }
  return bytes;
}
function check(bytes: number[]) {
  return bytes.reduce((c, b) => (c * 31 + b) & 255, 0);
}
// Completed pieces only. The yard has its own version and a check byte
// bound to this exact postcard. Stock, prices and work sites stay local.
function encodeYard(pieces: Piece[], base: string) {
  const data = [1, pieces.length];
  for (const p of pieces) {
    data.push(
      p.k * 2 + Number(!!p.off),
      p.r * 64 + p.c * 16 + ((p.x + 22) >> 2),
      ((p.x + 22) & 3) * 64 + p.z + 18,
    );
  }
  data.push(check([...Array.from(base, (c) => c.charCodeAt(0)), ...data]));
  return encode(data).slice(2);
}
function readYard(yard: string, base: string) {
  const data = decode('v2' + yard);
  if (data[0] !== 1 || data[1] < 1 || data[1] > capacity || data.length !== 3 + data[1] * 3)
    return null;
  if (data.pop() !== check([...Array.from(base, (c) => c.charCodeAt(0)), ...data])) return null;
  const pieces: Piece[] = [];
  for (let j = 2; j < data.length; j += 3) {
    const [a, b, c] = data.slice(j, j + 3);
    pieces.push({
      k: a >> 1,
      r: b >> 6,
      c: (b >> 4) & 3,
      x: ((b & 15) << 2) + (c >> 6) - 22,
      z: (c & 63) - 18,
      ...(a & 1 ? { off: true } : {}),
    });
  }
  return pieces;
}
export function postcard(s: Save, includeYard = true) {
  // The original form contains one cat and one dog. Keep that form when
  // possible. Otherwise store the entire roster and pack the two favourites
  // in the unused high bits of the appearance byte, without growing the code.
  const pair = (s.cat < 0 ? 0 : 1 << s.cat) | (s.dog < 0 ? 0 : 1 << s.dog);
  const many = pair !== s.pets;
  // Older saves can own pets without an active favourite.
  const favourite = (id: number, mask: number) =>
    id >= 0 ? id & 3 : ([0, 1, 2, 3].find((i) => mask & (1 << i)) ?? 0);
  const extra = s.pets >> 8;
  const favoriteIndex = (ids: number[], preferred: number) =>
    Math.max(
      0,
      ids.indexOf(preferred >= 0 ? preferred : (ids.find((i) => s.pets & (1 << i)) ?? -1)),
    );
  // Keep the v2 stream independently readable. Four plots share one extra
  // byte, with a checksum covering both streams. Original gardens stay byte-identical.
  const high = Array<number>(s.plots.length / 4).fill(0);
  const bytes = [
    s.plots.length,
    s.tree,
    extra ? s.pets & 255 : many ? s.pets : (s.cat + 1) * 5 + (s.dog < 0 ? 0 : s.dog - 3),
    (s.outfit * 2 + Number(night(s))) |
      (extra
        ? (favoriteIndex(catIds, s.cat) * 5 + favoriteIndex(dogIds, s.dog)) << 3
        : many
          ? 128 | (favourite(s.cat, s.pets) << 3) | (favourite(s.dog, s.pets >> 4) << 5)
          : 0),
  ];
  for (let i = 0; i < s.plots.length; i++) {
    const t = s.plots[i];
    if (!t) {
      let n = 1;
      while (!s.plots[i + 1] && i + 1 < s.plots.length) {
        i++;
        n++;
      }
      bytes.push(255, n);
      continue;
    }
    let state = phase(t, s.now);
    if (earlyFruit(t, s.now)) {
      state = 6620 + (t.picked & 1) + ((t.picked >> 2) & 2) + ((t.picked >> 4) & 4);
    } else if (state < 6) {
      // A perennial flowering canopy has a different scale from a first-year sapling.
      if (state >= 3 && t.cycle) state += 6600;
    } else {
      const wave = Math.floor((s.now - t.ripeAt) / varieties[t.kind].wave);
      state = (wave === 0 ? waveOne : wave === 1 ? waveTwo : 6) + t.picked;
    }
    high[i >> 2] |= (t.kind >> 3) << (2 * (i % 4));
    bytes.push(((t.kind & 7) << 5) | (state >> 8), state & 255);
  }
  // Plot counts are multiples of 12. A remainder of one marks 20 visible slots.
  // Remainder two packs the 20 layout values in 16 bytes. Keeping
  // the climate trailer at six bytes fits both 250+236 share fields.
  const c = s.climate;
  if (extra || c.city >= 0 || c.until || c.shift || c.frequency) {
    bytes[0] += 2 + extra;
    const slots = s.collection.layout;
    let word = 0,
      bits = 0;
    for (const n of slots.slice(0, 16)) {
      word = (word << 7) | n;
      bits += 7;
      if (bits >= 8) {
        bits -= 8;
        bytes.push((word >>> bits) & 255);
      }
    }
    const opt = (i: number, min: number) => (slots[i] ? slots[i] - min : 0);
    const expiry = c.until ? Math.max(1, Math.ceil((c.until - Date.UTC(2020, 0, 1)) / 120000)) : 0;
    bytes.push(
      (opt(16, 100) << 4) | opt(17, 112),
      (opt(18, 124) << 4) | opt(19, 138),
      (c.city < 0 ? 15 : c.city) | (c.frequency << 4) | (c.span << 6),
      c.shift >> 8,
      c.shift & 255,
      expiry >> 16,
      (expiry >> 8) & 255,
      expiry & 255,
    );
  } else if (s.collection.layout.some(Boolean)) {
    bytes[0]++;
    bytes.push(...s.collection.layout);
  }
  bytes.push(check(bytes));
  let card = encode(bytes);
  if (high.some(Boolean)) {
    high.push(check([...bytes, ...high]));
    card += '~' + encode(high).slice(2);
  }
  return includeYard && s.lot.pieces.length ? card + '.' + encodeYard(s.lot.pieces, card) : card;
}
export function readCard(code: unknown, now = Date.now()): Save | null {
  if (typeof code !== 'string') return null;
  if (/^v1[0-7][0-3][0-3][01][a-z0-9]{24}$/.test(code)) {
    const v = fresh(now);
    const fruit = v.basket
      .slice(0, 8)
      .map((_, i) => parseInt(code.slice(6 + i * 3, 9 + i * 3), 36) - 1);
    try {
      return asVisitor(
        restore(
          {
            ...v,
            version: 1,
            tree: +code[2],
            outfit: +code[3],
            clothes: 1 | (1 << +code[3]),
            pets: +code[4],
            light: 1 + Number(code[5]),
            fruit,
          },
          now,
        ),
      );
    } catch {
      return null;
    }
  }
  if (
    !/^v2[A-Za-z0-9_-]{10,484}(?:~[A-Za-z0-9_-]{42,58})?(?:\.(?:[A-Za-z0-9_-]{4}){2,241})?$/.test(
      code,
    )
  )
    return null;
  const [card, yard] = code.split('.');
  const [base, extension] = card.split('~');
  const bytes = decode(base);
  if (encode(bytes) !== base) return null;
  const high = extension ? decode('v2' + extension) : [];
  if (extension) {
    if (encode(high).slice(2) !== extension) return null;
    const sum = high.pop();
    if (!high.some(Boolean) || sum !== check([...bytes, ...high])) return null;
  }
  const upper = (plot: number) => (high[plot >> 2] >> (2 * (plot % 4))) & 3;
  const tail = bytes.pop();
  if (tail !== check(bytes) || bytes.length % 2) return null;
  const flag = bytes[0] % columns;
  if (flag > 9) return null;
  const extra = Math.max(0, flag - 2);
  const regional = flag >= 2;
  if (regional) bytes[0] -= flag;
  const decorated = bytes[0] % columns === 1;
  if (decorated) bytes[0]--;
  const [size, index, animals, meta] = bytes;
  if (
    (extension && high.length !== size / 4) ||
    size < columns * initialRows ||
    size > columns * maxRows ||
    size % columns ||
    index >= size ||
    (extra ? meta >= 240 : meta < 128 && (animals >= 25 || meta >= 8))
  )
    return null;
  const s = fresh(now);
  if (regional) {
    if (bytes.length < 28) return null;
    const ext = bytes.splice(-22),
      layout: number[] = [];
    let bits = 0,
      word = 0;
    for (const b of ext.slice(0, 14)) {
      word = (word << 8) | b;
      bits += 8;
      while (bits >= 7) {
        bits -= 7;
        layout.push((word >>> bits) & 127);
      }
    }
    const extra = [ext[14] >> 4, ext[14] & 15, ext[15] >> 4, ext[15] & 15];
    extra.forEach((n, i) => layout.push(n ? n + [100, 112, 124, 138][i] : 0));
    if (!validLayout(layout)) return null;
    const c = s.climate;
    c.city = (ext[16] & 15) === 15 ? -1 : ext[16] & 15;
    c.frequency = (ext[16] >> 4) & 3;
    c.span = ext[16] >> 6;
    c.shift = (ext[17] << 8) | ext[18];
    const stamp = (ext[19] << 16) | (ext[20] << 8) | ext[21];
    c.until = stamp ? Date.UTC(2020, 0, 1) + stamp * 120000 : 0;
    if (c.until && now >= c.until) {
      c.until = 0;
      layout[18] = 0;
    }
    s.collection = { layout, owned: Array.from(new Set(layout.filter(Boolean))) };
  } else if (decorated) {
    const layout = bytes.splice(-20);
    if (!validLayout(layout)) return null;
    s.collection = { layout, owned: Array.from(new Set(layout.filter(Boolean))) };
  }
  s.tree = index;
  if (extra) {
    s.pets = animals | (extra << 8);
    s.cat = s.pets & 783 ? catIds[Math.floor((meta >> 3) / 5)] : -1;
    s.dog = s.pets & 1264 ? dogIds[(meta >> 3) % 5] : -1;
  } else if (meta & 128) {
    s.pets = animals;
    s.cat = animals & 15 ? (meta >> 3) & 3 : -1;
    s.dog = animals & 240 ? 4 + ((meta >> 5) & 3) : -1;
  } else {
    s.cat = Math.floor(animals / 5) - 1;
    s.dog = animals % 5 ? (animals % 5) + 3 : -1;
    s.pets = (s.cat < 0 ? 0 : 1 << s.cat) | (s.dog < 0 ? 0 : 1 << s.dog);
  }
  s.outfit = (meta >> 1) & 3;
  s.clothes |= 1 << s.outfit;
  s.light = s.climate.city >= 0 ? 0 : 1 + (meta & 1);
  const plots: Plot[] = [];
  for (let i = 4; i < bytes.length; i += 2) {
    if (plots.length >= size) return null;
    if (bytes[i] === 255) {
      if (!bytes[i + 1] || plots.length + bytes[i + 1] > size) return null;
      for (let n = 0; n < bytes[i + 1]; n++) {
        if (upper(plots.length)) return null;
        plots.push(null);
      }
      continue;
    }
    const kind = (bytes[i] >> 5) | (upper(plots.length) << 3),
      raw = ((bytes[i] & 31) << 8) | bytes[i + 1],
      state = raw >= 6600 ? raw - 6600 : raw;
    if (kind >= species.length) return null;
    const plot = plots.length;
    if (raw >= 6620 && raw <= 6627) {
      const t = seedling(kind, now - 80000, plot);
      t.start = t.wateredAt = t.plantedAt;
      t.ripeAt = now + 20000;
      const mask = raw - 6620;
      t.picked = (mask & 1) | ((mask & 2) << 2) | ((mask & 4) << 4);
      if (!earlyFruit(t, now) || t.picked & ~smallCrop) return null;
      plots.push(t);
      continue;
    }
    if (raw >= 6600 && (state < 3 || state > 5)) return null;
    if (state < 6) {
      const start = now - [0, 6, 25, 43, 62, 87][state] * 1000;
      const t = seedling(kind, start, plot);
      t.nursery = undefined;
      if (state) {
        t.wateredAt = t.start = start;
        t.ripeAt = start + 100000;
        if (raw >= 6600) t.cycle = 1;
      }
      plots.push(t);
    } else {
      const t = mature(kind, now, plot);
      const offset = state >= waveTwo ? waveTwo : state >= waveOne ? waveOne : 6;
      if (offset !== 6) t.ripeAt = now - (offset === waveTwo ? varieties[kind].wave : 0);
      t.picked = state - offset;
      plots.push(t);
    }
  }
  s.plots = plots;
  if (yard) {
    const pieces = readYard(yard, card);
    if (!pieces) return null;
    s.lot.pieces = pieces;
  }
  s.lot.stock.fill(0);
  return plots.length === size && valid(s) ? asVisitor(s) : null;
}
// Each H5 public share field is capped at 256 characters. Older builds can
// still open the base garden, ignoring the cultivar and yard information.
export function publicCard(code: string) {
  const [base, yard] = code.split('.');
  const [card, cultivars] = base.split('~');
  return { card, ...(cultivars ? { cultivars } : {}), ...(yard ? { yard } : {}) };
}
export const yardKeys = ['yard', 'yard2', 'yard3', 'yard4'];
const chunk = 244;
export function shareFields(code: string) {
  const { card, cultivars, yard } = publicCard(code);
  const fields: Record<string, string> = {};
  if (yard)
    yardKeys.forEach((key, i) => {
      if (i * chunk < yard.length) fields[key] = yard.slice(i * chunk, (i + 1) * chunk);
    });
  return {
    visit: card.slice(0, 250),
    ...(card.length > 250 ? { grove: card.slice(250) } : {}),
    ...(cultivars ? { cultivars } : {}),
    ...fields,
  };
}
export function shareQuery(code: string) {
  return Object.entries(shareFields(code))
    .map(([key, value]) => key + '=' + value)
    .join('&');
}
// Old readers can still open the original garden and skip the extra fields.
export function clipboardCard(code: string) {
  return code.includes('.') ? '?' + shareQuery(code) : code;
}
export function joinFields(
  first: unknown,
  rest?: unknown,
  cultivars?: unknown,
  parts: unknown[] = [],
) {
  if (typeof first !== 'string') return '';
  if (!/^[A-Za-z0-9_-]{1,250}$/.test(first)) return 'invalid';
  if (
    rest != null &&
    (typeof rest !== 'string' ||
      !/^[A-Za-z0-9_-]{1,236}$/.test(rest) ||
      first.length !== 250 ||
      !first.startsWith('v2'))
  )
    return 'invalid';
  if (
    cultivars != null &&
    (typeof cultivars !== 'string' ||
      !/^[A-Za-z0-9_-]{42,58}$/.test(cultivars) ||
      !first.startsWith('v2'))
  )
    return 'invalid';
  let yard = '';
  for (const [i, part] of parts.entries()) {
    if (part == null) continue;
    if (
      typeof part !== 'string' ||
      !/^(?:[A-Za-z0-9_-]{4}){1,61}$/.test(part) ||
      !first.startsWith('v2') ||
      i >= yardKeys.length ||
      yard.length !== i * chunk
    )
      return 'invalid';
    yard += part;
  }
  if (yard && (yard.length < 8 || yard.length > 4 * (capacity + 1))) return 'invalid';
  return first + (rest || '') + (cultivars ? '~' + cultivars : '') + (yard ? '.' + yard : '');
}
export function fromQuery(fields: (key: string) => string[]) {
  const [first, rest, cultivars, ...pieces] = ['visit', 'grove', 'cultivars', ...yardKeys].map(
    fields,
  );
  if (first.length !== 1 || [rest, cultivars, ...pieces].some((group) => group.length > 1))
    return 'invalid';
  return joinFields(
    first[0],
    rest[0],
    cultivars[0],
    pieces.map((group) => group[0]),
  );
}
export function pasted(text: string) {
  const s = text.trim();
  if (!/[?&]visit=/.test(s)) return s;
  const parts = s.split(/[?&#]/);
  const fields = (name: string) =>
    parts.filter((x) => x.startsWith(name + '=')).map((x) => x.slice(name.length + 1));
  return fromQuery(fields);
}
