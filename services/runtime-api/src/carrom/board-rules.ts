import { CompetitionError } from '../competition/types.js';
import type { RankedRun } from '../competition/ranked-types.js';
import type { openDatabase } from '@coffeeeeffoc/service-kit';
import type { ClubGame } from '@coffeeeeffoc/service-kit';
import { sql } from 'drizzle-orm';

const levels: Partial<Record<ClubGame, Record<string, number>>> = {
  'letters-words2': { campaign: 24 },
  'ashfall-front': { campaign: 23 },
  'vibeJam-myself-nullrange': { campaign: 6 },
  'travel-bund': { campaign: 12 },
  'skybound-odyssey': { campaign: 4 },
  'cage-rescue': { campaign: 30 },
  tetracube: { campaign: 18 },
  'chase-thief': { campaign: 18 },
  'cops-robbers': { campaign: 120, relay: 120, quick: 120 },
  'xiangqi-five': { tactics: 8 },
  'courtyard-chess': { tactics: 16 },
};
export function boardSizes(game: ClubGame): Record<string, number> {
  return levels[game] ?? { challenge: 100, quick: 3 };
}

export function duelWinRate(game: ClubGame, duelBoard: string) {
  // Letters uses clean words and accuracy packed into score, then lower elapsed time.
  // Only completed two-player rounds count. Ties are games but not wins.
  return game === 'letters-words2'
    ? sql`
      select player_id,100.0*sum(won)/count(*) as value,sum(won) as wins,count(*) as played
      from (
        select (p->>'id')::uuid as player_id, case when
          (p->'result'->>'eligible')::boolean and
          (not (o->'result'->>'eligible')::boolean or
           ((p->'result'->>'score')::int, -(p->'result'->>'secondary')::int) >
           ((o->'result'->>'score')::int, -(o->'result'->>'secondary')::int))
          then 1 else 0 end as won
        from runtime.competition_matches m
        cross join lateral jsonb_array_elements(m.data->'players') p
        cross join lateral jsonb_array_elements(m.data->'players') o
        where m.board=${duelBoard} and m.data->>'rated'='true' and p->>'id'<>o->>'id'
          and p->'result'->>'finished'='true' and o->'result'->>'finished'='true'
          and (p->'result'->>'eligible'='true' or o->'result'->>'eligible'='true')
      ) outcomes group by player_id`
    : sql`select (p->>'id')::uuid as player_id,100.0*count(*) filter(where p->'result'->>'score'='3')/count(*) as value,
        count(*) filter(where p->'result'->>'score'='3') as wins,count(*) as played
        from runtime.competition_matches m cross join lateral jsonb_array_elements(m.data->'players') p
        where m.board=${duelBoard} and m.data->>'rated'='true' group by p->>'id'`;
}

export async function assertClubLevel(
  tx: Pick<ReturnType<typeof openDatabase>['db'], 'execute'>,
  run: RankedRun,
) {
  const sortie = run.game === 'ashfall-front' || run.game === 'vibeJam-myself-nullrange';
  if (
    sortie ||
    run.game === 'chase-thief' ||
    run.game === 'courtyard-chess' ||
    run.game === 'letters-words2'
  ) {
    const puzzles = run.game === 'courtyard-chess';
    const level =
      run.game === 'letters-words2'
        ? (run.state as { level: number }).level
        : puzzles
          ? (run.state as { number: number }).number
          : (run.state as { run: { level: number } }).run.level;
    const required = sortie ? (run.state as { run: { required: number } }).run.required : level - 1;
    if (required > 0) {
      const unlocked = await tx.execute(
        sql`select 1 from runtime.club_clears where game=${run.game} and player_id=${run.playerId} and mode=${puzzles ? 'tactics' : 'campaign'} and level=${required}`,
      );
      if (!unlocked.length) throw new CompetitionError('LEVEL_LOCKED', 422);
    }
  }
}
