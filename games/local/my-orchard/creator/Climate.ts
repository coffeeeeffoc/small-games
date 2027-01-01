import type { Save } from './Orchard';
import { uint } from './Crops';

// Offline copy of the fictional region catalogue. Region IDs are persistent.
export const defaults = {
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
export type Policy = typeof defaults;
export type Region = Policy['regions'][number];
// Names belong to the fictional game world. Older save slots and weather
// servers can still supply the previous catalogue without changing region IDs.
export function fictionalPolicy(policy: Policy): Policy {
  const extra = ['九', '十', '十一', '十二', '十三', '十四', '十五'];
  const regions = policy.regions.map((region) => {
    const name = defaults.regions[region.id]?.name ?? `第${extra[region.id - 8]}园区`;
    return name === region.name ? region : { ...region, name };
  });
  return regions.every((region, i) => region === policy.regions[i])
    ? policy
    : { ...policy, regions };
}
// Weather updates may retire a destination from the offer. Travel to a
// player's existing garden must survive that change and work offline.
export function gardenPolicy(s: Save, policy: Policy) {
  const regions = [...policy.regions];
  for (const { climate } of [s, ...s.estates]) {
    const id = climate.city;
    if (id < 0 || regions.some((r) => r.id === id)) continue;
    const previous =
      climate.policy.regions.find((r) => r.id === id) ??
      s.climate.policy.regions.find((r) => r.id === id) ??
      defaults.regions[id];
    if (previous) regions.push(previous);
  }
  return fictionalPolicy(
    regions.length === policy.regions.length ? policy : { ...policy, regions },
  );
}
export const hour = 3600000,
  day = hour * 24;
export const rhythmCost = 45;
export const landscapes = [
  '湖畔青竹',
  '雪岭冷杉',
  '薰衣草田',
  '沙丘棕榈',
  '海湾松林',
  '蓝花海岸',
  '热带花园',
  '枫林石灯',
];
export const rhythms = [0, 2, 4],
  spans = [1, 3, 5];
export function blankClimate() {
  return {
    viewTime: 0,
    city: -1,
    frequency: 0,
    span: 0,
    shift: 0,
    spent: 0,
    until: 0,
    tickets: Array<number>(14).fill(0),
    policy: defaults,
    skew: 0,
  };
}
export function validPolicy(p: Policy) {
  return (
    !!p &&
    p.algorithm === 1 &&
    uint(p.version) &&
    p.version > 0 &&
    uint(p.seed) &&
    Array.isArray(p.regions) &&
    p.regions.length >= 1 &&
    p.regions.length <= 15 &&
    p.regions.every(
      (r, i, all) =>
        !!r &&
        uint(r.id, 14) &&
        all.findIndex((x) => x.id === r.id) === i &&
        typeof r.name === 'string' &&
        /^[一-龥]{2,6}$/.test(r.name) &&
        uint(r.zone + 12, 26) &&
        uint(r.cold + 40, 85) &&
        uint(r.warm + 40, 85) &&
        uint(r.land, 7) &&
        uint(r.wet, 100),
    )
  );
}
export function validClimate(c: ReturnType<typeof blankClimate>) {
  return (
    !!c &&
    uint(c.viewTime, 253402300799999) &&
    validPolicy(c.policy) &&
    uint(c.city + 1, 15) &&
    uint(c.frequency, 2) &&
    uint(c.span, 2) &&
    uint(c.shift, 65535) &&
    uint(c.spent, 2) &&
    uint(c.until, 253402300799999) &&
    Number.isSafeInteger(c.skew) &&
    Math.abs(c.skew) <= day &&
    Array.isArray(c.tickets) &&
    c.tickets.length === 14 &&
    c.tickets.every((n) => uint(n))
  );
}
export const localRegion = (s: Save) =>
  s.climate.policy.regions.find((r) => r.id === s.climate.city) ?? s.climate.policy.regions[0];
export const localNow = (s: Save) => s.climate.viewTime || s.now;
export const clockAt = (s: Save) => localNow(s) + s.climate.skew + s.climate.shift * 12 * hour;
export function solarHour(s: Save) {
  const fixed = s.collection.layout[19];
  if (fixed) return [8, 12, 17.5, 22][fixed - 139];
  if (s.light) return s.light === 1 ? 12 : 22;
  return (((clockAt(s) / hour + localRegion(s).zone) % 24) + 24) % 24;
}
export function displayTime(s: Save) {
  const minutes = Math.floor(solarHour(s) * 60 + 0.000001) % 1440;
  return (
    String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
  );
}
export function timeOfDay(s: Save) {
  const h = new Date(clockAt(s) + localRegion(s).zone * hour).getUTCHours();
  return h < 6 || h >= 19 ? 4 : h < 10 ? 1 : h >= 16 ? 3 : 2;
}
function noise(x: number) {
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
// Alternating dry/cloudy and changing-sky palettes guarantee a different
// daily scene. Smooth temperature waves keep neighbours in a narrow band.
export function forecast(r: Region, at: number, seed: number) {
  const date = Math.floor((at + r.zone * hour) / day);
  const base = seed + 139 * r.id,
    k = base + date * 11;
  const season = 0.5 - 0.5 * Math.cos(((date - 19) * Math.PI * 2) / 365.2425);
  const temp = Math.round(
    r.cold + (r.warm - r.cold) * season + 2.2 * Math.sin(k * 0.047) + 1.2 * Math.sin(k * 0.101),
  );
  // Daily families are disjoint. Dry climates favour sun, damp ones
  // favour showers. Snow, sleet and sand require compatible regions.
  const wet = noise(k) < r.wet / 100;
  const n = noise(k + 31);
  let weather = 2;
  if ((date + base) % 2 === 0) {
    weather = !wet || n < 0.29 ? 1 : temp <= 1 ? 10 : temp < 5 ? 11 : 3;
  } else if (r.land === 3) weather = n < 0.08 ? 8 : 2;
  else if (!wet) weather = n < 0.83 ? 2 : 14;
  else if (n < 0.53) weather = 2;
  else if (n < 0.66) weather = 13;
  else if (temp < 5) weather = 2;
  else if (n < 0.8) weather = 9;
  else weather = 4;
  return { temp, weather, date };
}
export function conditions(s: Save) {
  const r = localRegion(s),
    c = s.climate,
    seed = c.policy.seed;
  const region = forecast(r, localNow(s) + c.skew, seed);
  const time = clockAt(s),
    garden = forecast(r, time, seed);
  let weather = garden.weather;
  const freq = rhythms[c.frequency];
  if (freq) {
    const interval = 24 / freq,
      local = time / hour + r.zone,
      slot = Math.floor(local / interval);
    const start = noise(seed + slot + r.id * 47) * (interval - spans[c.span]);
    const elapsed = local - slot * interval - start;
    if (elapsed >= 0 && elapsed < spans[c.span]) {
      const choices = (
        garden.temp <= 0
          ? [2, 10, 13]
          : garden.temp < 4
            ? [2, 11, 13]
            : r.wet < 15
              ? [1, 2, 14]
              : [1, 2, 3, 13, 14]
      ).filter((w) => w !== weather);
      weather = choices[Math.floor(noise(slot + seed + 11) * choices.length)];
    }
  }
  const manual = s.collection.layout[18];
  if (manual && (!c.until || localNow(s) < c.until)) weather = manual - 124;
  return { region, weather, temp: garden.temp, city: r };
}
export function relocate(s: Save, id: number) {
  const c = s.climate;
  if (c.city >= 0 || !c.policy.regions.some((r) => r.id === id)) return false;
  c.city = id;
  return true;
}
export function changeRhythm(s: Save, f: number, d: number, rewarded: boolean) {
  if (!uint(f, 2) || !uint(d, 2) || (!rewarded && s.coins < rhythmCost)) return false;
  const c = s.climate;
  if (c.frequency === f && (!f || c.span === d)) return false;
  if (!rewarded) s.coins -= rhythmCost;
  c.frequency = f;
  c.span = f ? d : 0;
  return true;
}
