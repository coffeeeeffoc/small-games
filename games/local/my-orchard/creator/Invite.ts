import { validLayout } from './Collection';
import { Plot, columns, initialRows, maxRows, mature, phase, seedling, varieties } from './Crops';
import { Save, fresh, night, restore, valid, asVisitor } from './Orchard';

// Snapshot only public appearance. No timestamps, inventory, collection, identity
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
export function postcard(s: Save) {
  // The original form contains one cat and one dog. Keep that form when
  // possible. Otherwise store the entire roster and pack the two favourites
  // in the unused high bits of the appearance byte, without growing the code.
  const pair = (s.cat < 0 ? 0 : 1 << s.cat) | (s.dog < 0 ? 0 : 1 << s.dog);
  const many = pair !== s.pets;
  // Older saves can own pets without an active favourite.
  const favourite = (id: number, mask: number) =>
    id >= 0 ? id & 3 : ([0, 1, 2, 3].find((i) => mask & (1 << i)) ?? 0);
  const bytes = [
    s.plots.length,
    s.tree,
    many ? s.pets : (s.cat + 1) * 5 + (s.dog < 0 ? 0 : s.dog - 3),
    (s.outfit * 2 + Number(night(s))) |
      (many ? 128 | (favourite(s.cat, s.pets) << 3) | (favourite(s.dog, s.pets >> 4) << 5) : 0),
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
    if (state < 6) {
      // A perennial flowering canopy has a different scale from a first-year sapling.
      if (state >= 3 && t.cycle) state += 6600;
    } else {
      const wave = Math.floor((s.now - t.ripeAt) / varieties[t.kind].wave);
      state = (wave === 0 ? waveOne : wave === 1 ? waveTwo : 6) + t.picked;
    }
    bytes.push((t.kind << 5) | (state >> 8), state & 255);
  }
  // Plot counts are multiples of 12. A remainder of one marks 20 visible slots.
  if (s.collection.layout.some(Boolean)) {
    bytes[0]++;
    bytes.push(...s.collection.layout);
  }
  bytes.push(check(bytes));
  return encode(bytes);
}
export function readCard(code: unknown, now = Date.now()): Save | null {
  if (typeof code !== 'string') return null;
  if (/^v1[0-7][0-3][0-3][01][a-z0-9]{24}$/.test(code)) {
    const v = fresh(now);
    const fruit = v.basket.map((_, i) => parseInt(code.slice(6 + i * 3, 9 + i * 3), 36) - 1);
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
  if (!/^v2[A-Za-z0-9_-]{10,484}$/.test(code)) return null;
  const bytes = decode(code);
  if (encode(bytes) !== code) return null;
  const tail = bytes.pop();
  if (tail !== check(bytes) || bytes.length % 2) return null;
  const decorated = bytes[0] % columns === 1;
  if (decorated) bytes[0]--;
  const [size, index, animals, meta] = bytes;
  if (
    size < columns * initialRows ||
    size > columns * maxRows ||
    size % columns ||
    index >= size ||
    (meta < 128 && (animals >= 25 || meta >= 8))
  )
    return null;
  const s = fresh(now);
  if (decorated) {
    const layout = bytes.splice(-20);
    if (!validLayout(layout)) return null;
    s.collection = { layout, owned: Array.from(new Set(layout.filter(Boolean))) };
  }
  s.tree = index;
  if (meta & 128) {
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
  s.light = 1 + (meta & 1);
  const plots: Plot[] = [];
  for (let i = 4; i < bytes.length; i += 2) {
    if (plots.length >= size) return null;
    if (bytes[i] === 255) {
      if (!bytes[i + 1] || plots.length + bytes[i + 1] > size) return null;
      for (let n = 0; n < bytes[i + 1]; n++) plots.push(null);
      continue;
    }
    const kind = bytes[i] >> 5,
      raw = ((bytes[i] & 31) << 8) | bytes[i + 1],
      state = raw >= 6600 ? raw - 6600 : raw;
    const plot = plots.length;
    if (raw >= 6600 && (state < 3 || state > 5)) return null;
    if (state < 6) {
      const start = now - [0, 6, 25, 43, 62, 87][state] * 1000;
      const t = seedling(kind, start, plot);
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
  return plots.length === size && valid(s) ? asVisitor(s) : null;
}
// Each H5 public share field is capped at 256 characters. Native launch queries
// accept the same pair and pasting the concatenated code also works offline.
export function shareFields(code: string) {
  return code.length > 250
    ? { visit: code.slice(0, 250), grove: code.slice(250) }
    : { visit: code };
}
export function joinFields(first: unknown, rest?: unknown) {
  if (typeof first !== 'string') return '';
  if (rest == null) return first;
  return typeof rest === 'string' &&
    first.length === 250 &&
    first.startsWith('v2') &&
    rest.length > 0
    ? first + rest
    : 'invalid';
}
export function pasted(text: string) {
  const s = text.trim();
  if (!/[?&]visit=/.test(s)) return s;
  const parts = s.split(/[?&#]/);
  const fields = (name: string) =>
    parts.filter((x) => x.startsWith(name + '=')).map((x) => x.slice(name.length + 1));
  const visits = fields('visit'),
    rest = fields('grove');
  return visits.length === 1 && rest.length < 2 ? joinFields(visits[0], rest[0]) : 'invalid';
}
