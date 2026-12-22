import { expect, it } from 'vitest';
import { gameShareUrl, publicGameQuery } from '../src/game-sharing.js';
import { gameRouteHash, parseGameRoute } from '../src/game-route.js';
import { standaloneGameEntry } from '../src/standalone-entry.js';

const id = 'courtyard-chess';
const entry = 'https://example.com/small-games/games/courtyard-chess/index.html';
const room = 'room=0051ABCDEF89';
it.each([room, ...Array.from({ length: 16 }, (_, i) => 'mode=tactics&level=' + (i + 1))])(
  'round-trips the public courtyard invite through both page routes (%s)',
  (query) => {
    const launch = 'game=' + id + '&' + query + '&dev=1&token=private&password=1234';
    expect(gameShareUrl(id, entry, entry + '?' + launch)).toBe(entry + '?' + query);
    const route = parseGameRoute(gameRouteHash(id, launch));
    expect(route).toEqual({ id, search: query });
    expect(new URL(standaloneGameEntry(id, route!.search), entry).search).toBe('?' + query);
    // Only a direct local launch may preserve the explicitly requested dev flag.
    expect(new URL(standaloneGameEntry(id, launch), entry).search).toBe('?' + query + '&dev=1');
  },
);
it.each([
  'mode=tactics&level=17',
  'mode=tactics&level=0',
  'mode=other&level=1',
  'mode=tactics&level=1&' + room,
  'mode=tactics&' + room,
  'game=tetracube&mode=tactics&level=1',
  'level=1',
  'mode=tactics&level=1&level=2',
  'mode=tactics&level=1&mode=tactics',
  room + '&game=another-game',
])('rejects conflicting courtyard invites and out-of-range problems (%s)', (query) => {
  expect(publicGameQuery(id, query)).toBe('');
});
