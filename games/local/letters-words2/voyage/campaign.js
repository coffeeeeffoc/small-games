// A season is deliberately independent of textbook revisions and custom decks.
import { collections, seededRandom } from '../challenge.js';
import { parseWordList } from '../engine.js';

export const campaignVersion = 'island-route-v1';
export const stations = collections.flatMap(({ name, text }, i) =>
  ['en', 'zh', 'spell'].map((mode, j) => ({
    id: 3 * i + j + 1,
    name,
    mode,
    entries: parseWordList(text),
  })),
);

export function itinerary(level, seed) {
  const station = stations[level - 1];
  if (station?.id !== level || !Number.isSafeInteger(seed)) throw new Error('航线参数无效');
  const rand = seededRandom(campaignVersion + ':' + level + ':' + seed);
  const order = station.entries.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
