// Offline reduction of our OSM extracts (see docs/design/city/geography.md).
// The runtime never queries the map provider or reads the source extracts.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { paths, projection, zhongshan, atZ, distance } from '../src/night/trail.mjs';

const dir = process.argv[2];
if (!dir) throw Error('Pass a directory containing city.json and west.json');
async function load(file) {
  return JSON.parse(await readFile(join(dir, file + '.json'), 'utf8')).elements;
}
function segment(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    length = Math.hypot(dx, dz);
  return { a, b, dx, dz, length };
}
function reduce(raw, epsilon) {
  let ps = [];
  for (const { lat, lon } of raw) {
    const p = { x: Math.round((lon - 121.49) * 95264), z: Math.round((31.239 - lat) * 110882) };
    if (!ps.length || distance(p, ps.at(-1)) > 0) ps.push(p);
  }
  if (ps.length < 4 || distance(ps[0], ps.at(-1)) > 0.1) return [];
  ps.pop();
  let changed = true;
  while (changed && ps.length > 3) {
    changed = false;
    for (let i = 0; i < ps.length; i++) {
      const e = segment(ps.at(i - 1), ps[(i + 1) % ps.length]);
      if (e.length === 0 || projection(ps[i], e).d < epsilon) {
        ps.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return ps;
}
function occupied(ps) {
  for (const [i, a] of ps.entries()) {
    const b = ps.at(i - 1),
      e = segment(a, b);
    for (const path of paths) {
      if (
        Math.abs(a.x - path.a.x) > e.length + path.length + 12 ||
        Math.abs(a.z - path.a.z) > e.length + path.length + 12
      )
        continue;
      if (projection(a, path).d < path.radius + 1.2 || projection(path.a, e).d < path.radius + 1.2)
        return true;
    }
  }
  return false;
}
const pack = (ps) => ps.flatMap(({ x, z }) => [x, z]);
const buildings = [],
  greens = [];
// Exclude hand-modelled landmarks and shopfronts. The remaining blocks
// provide corner views and setbacks at the ends of playable streets.
const modelled = new Set([
  24476069, 488961017, 293504494, 293504479, 378107236, 380339993, 380339997, 1196709516,
  1156620261, 380339852, 378107150, 178564468,
]);
for (const w of await load('city')) {
  if (w.type !== 'way' || modelled.has(w.id) || !w.tags?.building || !w.geometry) continue;
  const ps = reduce(w.geometry, 1.34);
  if (!ps.length) continue;
  const x = ps.reduce((s, p) => s + p.x, 0) / ps.length,
    z = ps.reduce((s, p) => s + p.z, 0) / ps.length;
  if (x < -1093 || x > 106 || z < -1044 || z > 876) continue;
  if ((z > -724 && z < -565 && x > -594) || (z >= -565 && x > atZ(zhongshan, z) - 86)) continue;
  if (z > -295 && z < -31 && x > -661 && Math.abs(z + 161 + (x + 645) * 0.25) < 50) continue;
  if (z < -718 && x > -468 && x < -386 && z > -836) continue;
  if (z > -796 && z < -711 && x > -377 && x < -311) continue;
  const area =
    Math.abs(ps.reduce((n, p, i) => n + p.x * ps.at(i - 1).z - ps.at(i - 1).x * p.z, 0)) / 2;
  if (area < 103 || occupied(ps)) continue;
  const known = parseFloat(w.tags.height) || 3.53 * parseFloat(w.tags['building:levels']);
  const h = Math.round(known || (area > 1720 ? 19 + (w.id % 14) : 9 + (w.id % 13)));
  if (h < 4 || h > 255) continue;
  buildings.push([w.id, h, ...pack(ps)]);
}
for (const w of await load('west')) {
  if (
    ![293504500, 744512987, 744512988, 744512989, 744512990, 744512991, 1287049300].includes(w.id)
  )
    continue;
  const ps = reduce(w.geometry, 0.85);
  if (ps.length) greens.push([w.id, Number(w.tags.natural === 'wood'), ...pack(ps)]);
}
const data = JSON.stringify({
  source: '© OpenStreetMap contributors · ODbL 1.0',
  buildings,
  greens,
});
console.log(
  buildings.length,
  'buildings,',
  greens.length,
  'planted plots,',
  data.length,
  'characters',
);
await writeFile(new URL('../src/night/surroundings.json', import.meta.url), data + '\n');
