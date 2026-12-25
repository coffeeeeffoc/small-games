import { gameIdleMs } from './inactivity.js';
import { CompetitionError } from './types.js';
import type { createRankedRuns } from './ranked-runs.js';
import type { openDatabase } from '@coffeeeeffoc/service-kit';
import { sql } from 'drizzle-orm';
import type { RankedRule, RankedRun } from './ranked-types.js';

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
function idleCandidates(db: DB, at: number, rules: RankedRule[], after: string) {
  const cutoff = at - gameIdleMs;
  const keys = Object.fromEntries(
    rules.map((rule) => [
      `${rule.id}:${rule.version}`,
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
      where created_at between ${at - 86_400_000} and ${cutoff} and id like 'ranked-run:%' and id>${after}
    )
    select root.id as key,root.data->>'playerId' as owner,root.data->>'id' as id,root.data->>'game' as game from recent root
    where root.data->>'kind'='ranked-run-v1'
      and root.id='ranked-run:'||(root.data->>'id') and root.data->>'status'='active'
      and root.board=root.data->>'boardKey'
      and (${JSON.stringify(keys)}::jsonb->((root.data->>'game')||':'||(root.data->>'version'))->(root.data->>'board')) ? root.board
      and root.data->>'settlement' is null and coalesce(root.data->>'offline','false')='false'
      and (root.data->>'seq'='0' or exists (
        select 1 from runtime.competition_matches receipt
        where receipt.id='ranked-action:'||(root.data->>'id')||':'||(root.data->>'seq')
          and receipt.board=root.board and receipt.created_at<=${cutoff}))
    order by root.id limit 32`);
}

// Runs from earlier releases have the authoritative time in the same-board
// receipt. Never guess a later timestamp from a player's unrelated presence.
export async function loadLastAction(tx: Pick<DB, 'execute'>, run: RankedRun) {
  if (run.status !== 'active' || run.offline || run.seq === 0 || run.lastActionAt !== undefined)
    return;
  const rows = await tx.execute(sql`select created_at from runtime.competition_matches
    where id=${'ranked-action:' + run.id + ':' + run.seq} and board=${run.boardKey}`);
  const last = Number(rows[0]?.created_at);
  if (Number.isSafeInteger(last)) run.lastActionAt = Math.max(last, run.createdAt);
}

// Called only under the root lock. Recheck the authoritative receipt and
// serialize release of any reserved equipment against other player operations.
export async function idleUnderLock(tx: Pick<DB, 'execute'>, run: RankedRun, at: number) {
  const cutoff = at - gameIdleMs;
  if (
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
  if (run.seq === 0) return true;
  const receipt = await tx.execute(sql`select 1 from runtime.competition_matches
    where id=${'ranked-action:' + run.id + ':' + run.seq} and board=${run.boardKey}
      and created_at<=${cutoff}`);
  return receipt.length === 1;
}

export function withIdleSweep(
  db: DB,
  runs: ReturnType<typeof createRankedRuns>,
  now: () => number,
) {
  const { rules, release } = runs;
  const accepted = [...rules.values(), ...(release?.ranked.values() ?? [])];
  // Invalid, disabled or repeatedly locked roots must not starve later games.
  let cursor = '';
  return {
    ...runs,
    async sweepIdleRuns() {
      const rows = await idleCandidates(db, now(), accepted, cursor);
      cursor = rows.length === 32 ? String(rows[31]!.key) : '';
      let retired = 0;
      for (const { owner, id, game } of rows) {
        if (typeof owner !== 'string' || typeof id !== 'string' || typeof game !== 'string')
          continue;
        try {
          const result = await runs.retireExpired(owner, game, id, true);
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
