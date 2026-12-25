import { expect, it } from 'vitest';
import { CONTROL_GAME_IDS } from '@coffeeeeffoc/service-kit';
import { guestSessionSchema } from '../src/competition/identity-store.js';
import { IDENTITY_GAME_IDS } from '../src/competition/service-games.js';

it('night, skybound, tetracube, orchard, chase, bund, courtyard, ashfall and nullrange are controlled while wulong remains identity-only', () => {
  expect(CONTROL_GAME_IDS).toHaveLength(20);
  expect(IDENTITY_GAME_IDS).toHaveLength(21);
  for (const game of [
    'ashfall-front',
    'vibeJam-myself-nullrange',
    'my-orchard',
    'chase-thief',
    'travel-bund',
    'courtyard-chess',
    'wulong-city',
    'night-overwatch',
    'tetracube',
    'skybound-odyssey',
  ]) {
    expect(guestSessionSchema.parse({ game })).toEqual({ game });
    expect(CONTROL_GAME_IDS.includes(game as never)).toBe(game !== 'wulong-city');
  }
  for (const game of ['unknown', '__proto__', 'wulong-city/../night-overwatch']) {
    expect(guestSessionSchema.safeParse({ game }).success).toBe(false);
  }
  expect(guestSessionSchema.safeParse({ game: 'wulong-city', score: 999999 }).success).toBe(false);
});
