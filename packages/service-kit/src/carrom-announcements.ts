import { z } from 'zod';
import { nightAnnouncementSchema } from './night-operations.js';

export const sharedClubGames = [
  'cops-robbers',
  'cops-robbers-realtime',
  'xiangqi-five',
  'tetracube',
  'skybound-odyssey',
  'cage-rescue',
  'chase-thief',
  'travel-bund',
  'courtyard-chess',
  'letters-words2',
  'ashfall-front',
  'vibeJam-myself-nullrange',
] as const;
export const clubGameSchema = z.enum(['carrom-club', ...sharedClubGames]);
export type ClubGame = z.infer<typeof clubGameSchema>;
export const bulletinGameSchema = z.enum(['carrom-club', ...sharedClubGames, 'my-orchard']);
export type BulletinGame = z.infer<typeof bulletinGameSchema>;

// An announcement may remain visible after its optional grant expires.
export const carromAnnouncementSchema = nightAnnouncementSchema
  .safeExtend({
    compensation: z
      .object({
        coins: z.number().int().min(1).max(1_000_000),
        claimUntil: z.number().int().positive().max(8640000000000000),
      })
      .strict()
      .optional(),
  })
  .refine(
    ({ compensation, startsAt, endsAt }) =>
      !compensation ||
      (compensation.claimUntil > startsAt && compensation.claimUntil <= (endsAt ?? Infinity)),
    'Invalid compensation deadline',
  );

export type CarromAnnouncement = z.infer<typeof carromAnnouncementSchema>;

export const carromAnnouncementsSchema = z
  .array(carromAnnouncementSchema)
  .max(50)
  .refine((items) => {
    if (new Set(items.map((item) => item.id)).size !== items.length) return false;
    const live = items.filter((a) => a.enabled).sort((a, b) => a.startsAt - b.startsAt);
    return live.every((a, i) => i === 0 || (live[i - 1]!.endsAt ?? Infinity) <= a.startsAt);
  }, 'Duplicate or overlapping Carrom announcements');
