import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  CONTROL_GAME_IDS,
  controlPublicationSchema,
  controlSnapshotDigest,
  normalizeControlSnapshot,
} from '../src/control-config.js';

const snapshot = () => ({
  apiOrigins: ['https://z.example', 'https://a.example'],
  games: Object.fromEntries(CONTROL_GAME_IDS.map((id) => [id, 'enabled'])),
});
it('has exactly twenty implemented IDs and the same canonical digest independent of JSON key order', () => {
  const normalized = normalizeControlSnapshot(snapshot());
  expect(CONTROL_GAME_IDS).toHaveLength(20);
  expect(CONTROL_GAME_IDS).not.toContain('tianxia-chalu');
  expect(normalized.apiOrigins).toEqual(['https://a.example', 'https://z.example']);
  const reversed = {
    ...normalized,
    games: Object.fromEntries(Object.entries(normalized.games).reverse()),
  };
  expect(controlSnapshotDigest(normalizeControlSnapshot(reversed))).toBe(
    controlSnapshotDigest(normalized),
  );
  expect(
    controlPublicationSchema.parse({
      version: 1,
      digest: controlSnapshotDigest(normalized),
      snapshot: reversed,
    }).version,
  ).toBe(1);
});
it('rejects missing/unknown game keys, origins, states, versions and digest drift', () => {
  const good = normalizeControlSnapshot(snapshot());
  for (const bad of [
    { ...good, apiOrigins: ['https://*.example'] },
    { ...good, apiOrigins: ['https://a.example', 'https://a.example'] },
    { ...good, games: { ...good.games, 'tianxia-chalu': 'enabled' } },
    { ...good, games: { ...good.games, 'carding-car': 'maintenance' } },
    { ...good, games: { 'carding-car': 'enabled' } },
    { ...good, members: [] },
  ])
    expect(() => normalizeControlSnapshot(bad)).toThrow();
  for (const version of [0, -1, 1.1, Number.MAX_SAFE_INTEGER + 1])
    expect(() =>
      controlPublicationSchema.parse({
        version,
        snapshot: good,
        digest: controlSnapshotDigest(good),
      }),
    ).toThrow();
  expect(() =>
    controlPublicationSchema.parse({ version: 1, snapshot: good, digest: 'a'.repeat(64) }),
  ).toThrow();
});

it('verifies the original eleven-game digest before adding disabled night in memory', () => {
  const games = Object.fromEntries(
    CONTROL_GAME_IDS.filter(
      (id) =>
        ![
          'night-overwatch',
          'tetracube',
          'skybound-odyssey',
          'my-orchard',
          'chase-thief',
          'travel-bund',
          'courtyard-chess',
          'ashfall-front',
          'vibeJam-myself-nullrange',
        ].includes(id),
    ).map((id) => [id, 'enabled']),
  );
  const legacy = { apiOrigins: ['https://a.example'], games };
  const digest = createHash('sha256').update(JSON.stringify(legacy)).digest('hex');
  expect(controlSnapshotDigest(legacy)).toBe(digest);
  expect(controlPublicationSchema.parse({ version: 9, digest, snapshot: legacy }).snapshot).toEqual(
    legacy,
  );
  const expanded = normalizeControlSnapshot(legacy);
  expect(expanded.games['night-overwatch']).toBe('disabled');
  expect(expanded.games.tetracube).toBe('disabled');
  expect(expanded.games['my-orchard']).toBe('enabled');
  expect(controlSnapshotDigest(expanded)).not.toBe(digest);
  expect(() =>
    controlPublicationSchema.parse({ version: 9, digest, snapshot: expanded }),
  ).toThrow();
  expect(Object.hasOwn(legacy.games, 'night-overwatch')).toBe(false);
});

it('preserves the twelve-game digest and rejects Tetracube without Night Overwatch', () => {
  const games = Object.fromEntries(
    CONTROL_GAME_IDS.filter(
      (id) =>
        id !== 'tetracube' &&
        id !== 'skybound-odyssey' &&
        id !== 'my-orchard' &&
        id !== 'chase-thief' &&
        id !== 'travel-bund' &&
        id !== 'courtyard-chess' &&
        id !== 'ashfall-front' &&
        id !== 'vibeJam-myself-nullrange',
    ).map((id) => [id, 'enabled']),
  );
  const legacy = { apiOrigins: [], games };
  const digest = createHash('sha256').update(JSON.stringify(legacy)).digest('hex');
  expect(controlSnapshotDigest(legacy)).toBe(digest);
  expect(
    controlPublicationSchema.parse({ version: 10, digest, snapshot: legacy }).snapshot,
  ).toEqual(legacy);
  const expanded = normalizeControlSnapshot(legacy);
  expect(expanded.games['night-overwatch']).toBe('enabled');
  expect(expanded.games.tetracube).toBe('disabled');
  expect(expanded.games['my-orchard']).toBe('enabled');
  const wrong = {
    ...snapshot(),
    games: Object.fromEntries(
      CONTROL_GAME_IDS.filter((id) => id !== 'night-overwatch').map((id) => [id, 'enabled']),
    ),
  };
  expect(() => normalizeControlSnapshot(wrong)).toThrow();
  expect(() => controlSnapshotDigest(wrong)).toThrow();
});

it('verifies the full signed 13-game catalog before normalizing skybound to disabled', () => {
  const games = Object.fromEntries(
    CONTROL_GAME_IDS.filter(
      (id) =>
        id !== 'skybound-odyssey' &&
        id !== 'my-orchard' &&
        id !== 'chase-thief' &&
        id !== 'travel-bund' &&
        id !== 'courtyard-chess' &&
        id !== 'ashfall-front' &&
        id !== 'vibeJam-myself-nullrange',
    ).map((id) => [id, 'enabled']),
  );
  const old = { apiOrigins: [], games };
  const before = createHash('sha256').update(JSON.stringify(old)).digest('hex');
  expect(controlSnapshotDigest(old)).toBe(before);
  const expanded = normalizeControlSnapshot(old);
  expect(expanded.games['skybound-odyssey']).toBe('disabled');
  expect(controlSnapshotDigest(expanded)).not.toBe(before);
  const wrong = { ...games, 'skybound-odyssey': 'enabled' };
  Reflect.deleteProperty(wrong, 'tetracube');
  expect(() => controlSnapshotDigest({ ...old, games: wrong })).toThrow();
});

it('preserves schema6 digest and existing orchard service availability', () => {
  const games = Object.fromEntries(
    CONTROL_GAME_IDS.filter(
      (id) =>
        id !== 'my-orchard' &&
        id !== 'chase-thief' &&
        id !== 'travel-bund' &&
        id !== 'courtyard-chess' &&
        id !== 'ashfall-front' &&
        id !== 'vibeJam-myself-nullrange',
    ).map((id) => [id, 'enabled']),
  );
  const legacy = { apiOrigins: [], games };
  const digest = createHash('sha256').update(JSON.stringify(legacy)).digest('hex');
  expect(controlPublicationSchema.parse({ version: 1, digest, snapshot: legacy }).snapshot).toEqual(
    legacy,
  );
  expect(normalizeControlSnapshot(legacy).games['my-orchard']).toBe('enabled');
  const wrong = { ...games, 'my-orchard': 'enabled' };
  Reflect.deleteProperty(wrong, 'skybound-odyssey');
  expect(() => controlSnapshotDigest({ ...legacy, games: wrong })).toThrow();
});

it('retains signed schema8 availability and requires explicit activation of the Bund', () => {
  const games = Object.fromEntries(
    CONTROL_GAME_IDS.filter(
      (id) =>
        id !== 'travel-bund' &&
        id !== 'courtyard-chess' &&
        id !== 'ashfall-front' &&
        id !== 'vibeJam-myself-nullrange',
    ).map((id) => [id, 'enabled']),
  );
  const legacy = { apiOrigins: [], games };
  const digest = createHash('sha256').update(JSON.stringify(legacy)).digest('hex');
  expect(Object.keys(games)).toHaveLength(16);
  expect(controlPublicationSchema.parse({ version: 8, digest, snapshot: legacy }).snapshot).toEqual(
    legacy,
  );
  const expanded = normalizeControlSnapshot(legacy);
  expect(expanded.games['travel-bund']).toBe('disabled');
  expect(expanded.games['courtyard-chess']).toBe('disabled');
  expect(expanded.games['chase-thief']).toBe('enabled');
  expect(controlSnapshotDigest(expanded)).not.toBe(digest);
});

for (const id of ['chase-thief', 'travel-bund', 'courtyard-chess', 'ashfall-front'] as const) {
  it('accepts the snapshot before ' + id + ' and waits for explicit activation', () => {
    const index = CONTROL_GAME_IDS.indexOf(id);
    const games = Object.fromEntries(
      CONTROL_GAME_IDS.slice(0, index).map((key) => [key, 'enabled']),
    );
    const legacy = { apiOrigins: [], games };
    expect(controlSnapshotDigest(legacy)).toBe(
      createHash('sha256').update(JSON.stringify(legacy)).digest('hex'),
    );
    const expanded = normalizeControlSnapshot(legacy);
    expect(expanded.games[id]).toBe('disabled');
    expect(expanded.games[CONTROL_GAME_IDS[index - 1]!]).toBe('enabled');
    expect(controlSnapshotDigest(expanded)).not.toBe(controlSnapshotDigest(legacy));
    const bad = { ...games, [id]: 'enabled' };
    Reflect.deleteProperty(bad, CONTROL_GAME_IDS[index - 1]!);
    expect(() => controlSnapshotDigest({ ...legacy, games: bad })).toThrow();
  });
}

it('requires the sortie games together and disables both on legacy snapshots', () => {
  const games = Object.fromEntries(CONTROL_GAME_IDS.slice(0, 18).map((id) => [id, 'enabled']));
  const legacy = { apiOrigins: [], games };
  const expanded = normalizeControlSnapshot(legacy);
  for (const id of ['ashfall-front', 'vibeJam-myself-nullrange'] as const) {
    expect(expanded.games[id]).toBe('disabled');
    expect(() =>
      controlSnapshotDigest({ ...legacy, games: { ...games, [id]: 'enabled' } }),
    ).toThrow();
  }
});
