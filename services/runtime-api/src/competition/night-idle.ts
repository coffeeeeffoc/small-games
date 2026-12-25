import { CompetitionError } from './types.js';
import type { createRankedRuns } from './ranked-runs.js';
import type { Room } from './types.js';
import type { openDatabase } from '@coffeeeeffoc/service-kit';
import { sql } from 'drizzle-orm';
import type { RankedRule, RankedRun } from './ranked-types.js';

// Waiting rooms and solo checkpoints get a short offline grace period. This is
// independent of the duel's 30 s reconnect lease and the roster's 20 s TTL.
export const nightIdleMs = 5 * 60_000;

export function waitingDeadline(room: Room) {
  if (room.game !== 'night-overwatch' || room.status !== 'waiting') return room.deadline;
  // Older builds stored MAX_SAFE_INTEGER. Only a valid seat or spectator
  // heartbeat counts. Reading the lobby or a stale tab must not renew a room.
  let last = room.createdAt;
  for (const member of room.players)
    if (!member.takenOver && !member.left && member.seenAt !== undefined)
      last = Math.max(last, member.seenAt);
  for (const id of room.spectators ?? [])
    last = Math.max(last, room.spectatorSeenAt?.[id] ?? room.createdAt);
  const previous = room.deadline === Number.MAX_SAFE_INTEGER ? 0 : room.deadline;
  return Math.max(previous, last + nightIdleMs);
}

export function expireWaiting(room: Room, at: number) {
  if (room.game !== 'night-overwatch' || room.status !== 'waiting') return false;
  room.deadline = waitingDeadline(room);
  if (room.deadline > at) return false;
  room.status = 'expired';
  return true;
}

/** A command can commit just past a peer's cutoff during a DB round trip.
 * The night simulation advances at 60 Hz and cannot replay a negative delta. */
export function monotoneDuelTime(state: unknown, elapsed: number) {
  const ticks = (state as { ticks?: number } | null)?.ticks;
  return typeof ticks === 'number' && Number.isSafeInteger(ticks) && ticks > 0
    ? Math.max(elapsed, Math.ceil((ticks * 1000) / 60))
    : elapsed;
}

type DB = ReturnType<typeof openDatabase>['db'];

// Narrow the time range before touching JSON in the shared results table.
// The hourly retention task owns older rows. Offline replay uploads are not
// occupied game seats and keep the existing delivery window.
function nightIdleCandidates(db: DB, at: number, rules: RankedRule[]) {
  const cutoff = at - nightIdleMs;
  const keys = Object.fromEntries(
    rules.map((rule) => [
      rule.version,
      Object.fromEntries(
        rule.boards.map(({ id }) => [
          id,
          [
            ...new Set([
              rule.boardKey?.(id) ?? `${rule.id}:${id}:${rule.version}`,
              `${rule.id}:${id}:${rule.boardVersion ?? rule.version}`,
              `${rule.id}:${id}:${rule.version}`,
            ]),
          ],
        ]),
      ),
    ]),
  );
  return db.execute(sql`with recent as materialized (
      select id,board,data from runtime.competition_matches
      where created_at between ${at - 86_400_000} and ${cutoff} and id like 'ranked-run:%'
    )
    select root.data->>'playerId' as owner,root.data->>'id' as id from recent root
    where root.data->>'kind'='ranked-run-v1' and root.data->>'game'='night-overwatch'
      and root.id='ranked-run:'||(root.data->>'id') and root.data->>'status'='active'
      and root.board=root.data->>'boardKey'
      and (${JSON.stringify(keys)}::jsonb->(root.data->>'version')->(root.data->>'board')) ? root.board
      and not (root.data ? 'settlement' or root.data ? 'offline')
      and not exists (select 1 from runtime.night_presence p
        where p.player_id::text=root.data->>'playerId' and p.seen_at>${cutoff})
      and (root.data->>'seq'='0' or exists (
        select 1 from runtime.competition_matches receipt
        where receipt.id='ranked-action:'||(root.data->>'id')||':'||(root.data->>'seq')
          and receipt.board=root.board and receipt.created_at<=${cutoff}))
    order by root.id limit 32`);
}

// The root is already locked. Serialize against presence's player lock, then
// re-read both timestamps so a late action or a fresh heartbeat wins the race.
export async function idleUnderLock(tx: Pick<DB, 'execute'>, run: RankedRun, at: number) {
  const cutoff = at - nightIdleMs;
  if (
    run.game !== 'night-overwatch' ||
    run.offline ||
    run.settlement ||
    !Number.isSafeInteger(run.createdAt) ||
    run.createdAt > cutoff ||
    !Number.isSafeInteger(run.seq) ||
    run.seq < 0
  )
    return false;
  const owner = await tx.execute(sql`select 1 from runtime.competition_players
    where id=${run.playerId} for no key update skip locked`);
  if (!owner.length) return false;
  const eligible = await tx.execute(sql`select 1 where not exists (
      select 1 from runtime.night_presence where player_id=${run.playerId} and seen_at>${cutoff}
    ) and (${run.seq === 0} or exists (
      select 1 from runtime.competition_matches
      where id=${'ranked-action:' + run.id + ':' + run.seq}
        and board=${run.boardKey} and created_at<=${cutoff}
    ))`);
  return eligible.length === 1;
}

export function withNightIdleSweep(
  db: DB,
  runs: ReturnType<typeof createRankedRuns>,
  now: () => number,
) {
  const { rules, release } = runs;
  // On upgrade older servers may already have discarded a 20-second heartbeat.
  // Observe one full grace period before deciding that those players are idle.
  const observeUntil = now() + nightIdleMs;
  return {
    ...runs,
    async sweepNightRuns() {
      const night = rules.get('night-overwatch');
      if (!night || now() < observeUntil) return 0;
      const rows = await nightIdleCandidates(
        db,
        now(),
        release ? [...release.ranked.values()] : [night],
      );
      let retired = 0;
      for (const { owner, id } of rows) {
        if (typeof owner !== 'string' || typeof id !== 'string') continue;
        try {
          const result = await runs.retireExpired(owner, night.id, id, true);
          if (result.status === 'finished' && !result.settlement) retired++;
        } catch (error) {
          // The maintenance path already reconciles disabled or cancelled games.
          if (
            !(error instanceof CompetitionError) ||
            ![
              'GAME_DISABLED',
              'GAME_CANCELLED',
              'RULE_VERSION_CHANGED',
              'WRONG_GAME',
              'RUN_NOT_FOUND',
            ].includes(error.code)
          )
            throw error;
        }
      }
      return retired;
    },
  };
}
