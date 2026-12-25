import { createHash } from 'node:crypto';
import { z } from 'zod';
import { nightOperationsSchema, normalizeNightOperations } from './night-operations.js';

/** Public control contract only; membership, permissions and drafts never cross this boundary. */
export const CONTROL_GAME_IDS = [
  'cops-robbers',
  'cops-robbers-realtime',
  'letters-words2',
  'vibeJam-myself-history-guess',
  'xiangqi-five',
  'flick-arena',
  'carrom-club',
  'cage-rescue',
  'tower-brake',
  'three-choose-two',
  'carding-car',
  'night-overwatch',
  'tetracube',
  'skybound-odyssey',
  'my-orchard',
  'chase-thief',
  'travel-bund',
  'courtyard-chess',
  'ashfall-front',
  'vibeJam-myself-nullrange',
] as const;
export type ControlGameId = (typeof CONTROL_GAME_IDS)[number];
export const controlStateSchema = z.enum(['enabled', 'draining', 'disabled']);
export const controlVersionSchema = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const originSchema = z
  .string()
  .max(255)
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        !value.includes('*') &&
        ['http:', 'https:'].includes(url.protocol) &&
        url.origin === value &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  });
const gameShape = Object.fromEntries(
  CONTROL_GAME_IDS.map((id) => [id, controlStateSchema]),
) as Record<ControlGameId, typeof controlStateSchema>;
export const controlSnapshotSchema = z
  .object({
    apiOrigins: z
      .array(originSchema)
      .max(32)
      .refine((values) => new Set(values).size === values.length),
    games: z.object(gameShape).strict(),
    nightOperations: nightOperationsSchema.optional(),
  })
  .strict();
export type ControlSnapshot = z.infer<typeof controlSnapshotSchema>;
// Catalogs are append-only. Accept only complete historical prefixes and
// preserve the exact keys used to calculate each published snapshot's digest.
const firstCatalogSize = CONTROL_GAME_IDS.indexOf('night-overwatch');
export const storedControlSnapshotSchema = controlSnapshotSchema.extend({
  games: z
    .object(gameShape)
    .partial()
    .strict()
    .refine((games) => {
      const size = Object.keys(games).length;
      return (
        // Schema 11 appends the two action games together. No one-game intermediate catalog exists.
        size !== CONTROL_GAME_IDS.indexOf('vibeJam-myself-nullrange') &&
        size >= firstCatalogSize &&
        CONTROL_GAME_IDS.every((id, index) =>
          index < size ? games[id] !== undefined : !Object.hasOwn(games, id),
        )
      );
    }, 'Incomplete historical game catalog'),
});
export type StoredControlSnapshot = z.infer<typeof storedControlSnapshotSchema>;
export function normalizeControlSnapshot(value: unknown): ControlSnapshot {
  const parsed = storedControlSnapshotSchema.parse(value);
  const games = {
    'night-overwatch': 'disabled' as const,
    tetracube: 'disabled' as const,
    'skybound-odyssey': 'disabled' as const,
    'my-orchard': 'enabled' as const,
    'chase-thief': 'disabled' as const,
    'travel-bund': 'disabled' as const,
    'courtyard-chess': 'disabled' as const,
    'ashfall-front': 'disabled' as const,
    'vibeJam-myself-nullrange': 'disabled' as const,
    ...parsed.games,
  };
  return {
    apiOrigins: [...parsed.apiOrigins].sort(),
    ...(parsed.nightOperations
      ? { nightOperations: normalizeNightOperations(parsed.nightOperations) }
      : {}),
    games: Object.fromEntries(
      CONTROL_GAME_IDS.map((id) => [id, games[id]]),
    ) as ControlSnapshot['games'],
  };
}
export function controlSnapshotDigest(snapshot: unknown) {
  const parsed = storedControlSnapshotSchema.parse(snapshot);
  const canonical = {
    apiOrigins: [...parsed.apiOrigins].sort(),
    ...(parsed.nightOperations
      ? { nightOperations: normalizeNightOperations(parsed.nightOperations) }
      : {}),
    games: Object.fromEntries(
      CONTROL_GAME_IDS.filter((id) => Object.hasOwn(parsed.games, id)).map((id) => [
        id,
        (parsed.games as Record<string, string>)[id],
      ]),
    ),
  };
  return createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
}
export const gameControlPolicySchema = z
  .object({
    gameId: z.enum(CONTROL_GAME_IDS),
    state: controlStateSchema,
    killEpoch: controlVersionSchema,
    revision: controlVersionSchema,
  })
  .strict();
export type GameControlPolicy = z.infer<typeof gameControlPolicySchema>;
export const controlPublicationSchema = z
  .object({
    version: controlVersionSchema.refine((value) => value > 0),
    digest: z.string().regex(/^[a-f0-9]{64}$/),
    snapshot: storedControlSnapshotSchema,
  })
  .strict()
  .superRefine((value, context) => {
    if (value.digest !== controlSnapshotDigest(value.snapshot))
      context.addIssue({ code: 'custom', message: 'Control snapshot digest mismatch' });
  });
