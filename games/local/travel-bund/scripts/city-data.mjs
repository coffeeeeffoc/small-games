// Public, editable street data under ODbL. No player, artwork or game state.
import { writeFile, readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import {
  nodes,
  paths,
  places,
  southQuay,
  northQuay,
  bank,
  zhongshan,
  streets,
  fixtures,
  towers,
  top,
} from '../src/night/trail.mjs';
import { blocks, broadwayFootprint } from '../src/night/facades.ts';
import neighbourhood from '../src/night/surroundings.json' with { type: 'json' };
import { eastBank } from '../src/night/quays.ts';

const pair = ({ x, z }) => [x, z];
export const cityData = {
  title: '外滩漫游 · 可步行路网和地标示意',
  attribution: '© OpenStreetMap contributors',
  source: 'https://www.openstreetmap.org/copyright',
  license: 'ODbL 1.0',
  terms: 'https://opendatacommons.org/licenses/odbl/1-0/',
  note: 'Simplified and adapted for play. Includes approximations and additional links. Not for navigation.',
  coordinates: {
    originWGS84: [121.49, 31.239],
    units: 'metres',
    x: 'east',
    z: 'south',
    metresPerDegree: [95264, 110882],
    terraceHeight: top,
  },
  fields: {
    neighbourhood: {
      buildings: ['OSM way', 'height', 'x1', 'z1', '...'],
      greens: ['OSM way', 'wood', 'x1', 'z1', '...'],
    },
    path: ['from', 'to', 'type', 'radius'],
    street: ['name', 'x1', 'z1', 'x2', 'z2', 'width'],
    footprint: ['x1', 'z1', 'x2', 'z2', 'depth', 'height'],
    tower: ['x', 'z', 'height'],
  },
  nodes: Object.fromEntries(Object.entries(nodes).map(([id, p]) => [id, pair(p)])),
  paths: paths.map(({ a, b, type, radius }) => [a.id, b.id, type, radius]),
  places: Object.fromEntries(Object.entries(places).map(([key, [name]]) => [key, name])),
  streets,
  zhongshan: zhongshan.map(pair),
  banks: [southQuay, bank, northQuay, eastBank].map((points) => points.map(pair)),
  neighbourhood,
  broadwayFootprint,
  footprints: blocks.map((row) => row.slice(0, 6)),
  towers,
  fixtures,
};
const destination = new URL('../public/city-data.json', import.meta.url);
export async function verifyData() {
  if (!isDeepStrictEqual(cityData, JSON.parse(await readFile(destination, 'utf8'))))
    throw Error('Street map changed. Refresh with pnpm city:data');
}
if (import.meta.main) {
  if (process.argv.includes('--check')) await verifyData();
  else await writeFile(destination, JSON.stringify(cityData) + '\n');
}
