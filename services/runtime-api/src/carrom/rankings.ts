import { createHash } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import type { openDatabase, ClubGame } from '@coffeeeeffoc/service-kit';
import { assertResourceAuth, playerIdOf, type PlayerAuth } from '../competition/auth.js';
import { gamePolicy, assertGameControl, type CompetitionControl } from '../competition/control.js';
import { publicProfile } from '../competition/profile.js';
import { CompetitionError } from '../competition/types.js';
import type { RankedRun, Settlement } from '../competition/ranked-types.js';
import type { Room, Shot } from './types.js';
import { creditClubGame } from './wallet.js';

type Database = ReturnType<typeof openDatabase>['db'];
type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];
const levelId = z.string().min(1).max(50);
const startInput = z.object({ attemptId: z.uuid(), levelId }).strict();
const shotSchema = z
  .object({
    position: z.number().min(235).max(765),
    dx: z.number().min(-2000).max(2000),
    dy: z.number().min(-2000).max(2000),
    power: z.number().min(0.025).max(1),
  })
  .strict();
const finishInput = z
  .object({ attemptId: z.uuid(), shots: z.array(shotSchema).min(1).max(32) })
  .strict();
const boards = z.enum(['progress', 'level-score', 'level-time', 'points', 'win-rate']);
const query = z.object({ board: boards, levelId: levelId.optional() }).strict();
const game = 'carrom-club';
const day = 86_400_000;
type LessonRules = {
  lessonNumber(id: string): number;
  verifyLesson(id: string, shots: Shot[]): null | { score: number; physicsMs: number };
};
const rulesUrl = new URL('../../rules/carrom.mjs', import.meta.url).href;
const loadRules = async (): Promise<LessonRules> => import(rulesUrl);

// Caller owns the room row lock. The room's settledRound and these totals commit together.
export async function recordDuelRound(tx: Tx, room: Room, previousRound: number) {
  if (
    room.status !== 'finished' ||
    room.round === previousRound ||
    room.settledRound !== room.round
  )
    return;
  const ranking = [...(room.state?.ranking ?? [])].sort((a, b) =>
    a.playerId.localeCompare(b.playerId),
  );
  for (const result of ranking) {
    await tx.execute(sql`insert into runtime.carrom_duel_totals as t(player_id,points,wins,played)
      values (${result.playerId},${result.points},${result.rank === 1 ? 1 : 0},1)
      on conflict(player_id) do update set points=t.points+excluded.points, wins=t.wins+excluded.wins, played=t.played+1`);
    await creditClubGame(tx, result.playerId, 'room/' + room.code + '/' + room.round);
  }
}

// Map each verified campaign's result to the shared per-level boards.
// A glider's best time is the replay clock, which excludes time spent paused.
export async function recordRankedClear(
  tx: Tx,
  run: RankedRun,
  result: Settlement,
  now: () => number,
  match: string,
) {
  const { game, board, state, playerId } = run;
  let score: number;
  let elapsed: number;
  if (
    (game === 'ashfall-front' ||
      game === 'vibeJam-myself-nullrange' ||
      game === 'chase-thief' ||
      game === 'travel-bund') &&
    board === 'campaign'
  ) {
    score = (state as { run: { score: number } }).run.score;
    elapsed = result.secondary;
  } else if (game === 'skybound-odyssey' && board === 'campaign') {
    const { run: flight } = state as { run: { points: number; d: number } };
    score = flight.points + Math.floor(flight.d);
    elapsed = result.secondary;
  } else if (game === 'cage-rescue' && board === 'campaign') {
    score = (state as { game: { score: number } }).game.score;
    elapsed = result.secondary;
  } else if (game === 'tetracube' && board === 'campaign') {
    score = (state as { game: { score: number } }).game.score;
    elapsed = now() - run.createdAt;
  } else if (game === 'cops-robbers' || game === 'xiangqi-five' || game === 'courtyard-chess') {
    score = Math.max(1, 1000 - 10 * result.secondary);
    elapsed = now() - run.createdAt;
  } else return;
  // The city missions are free-choice. A campaign result is the actual
  // score, and its mission id is independent of completion order.
  const level =
    game === 'travel-bund' ? (state as { run: { level: number } }).run.level : result.score;
  const mode = game === 'travel-bund' ? 'city-v2' : board;
  await recordClubClear(tx, game, playerId, mode, level, score, elapsed, now(), match);
}

// Only call inside a verified finish transaction. New attempts may improve either
// record, but the first-clear reward is unique even across different run IDs.
export async function recordClubClear(
  tx: Tx,
  game: ClubGame,
  owner: string,
  mode: string,
  level: number,
  score: number,
  elapsed: number,
  now: number,
  matchId: string,
) {
  await tx.execute(sql`insert into runtime.club_clears as best (game,player_id,mode,level,score,elapsed_ms,completed_at)
    values(${game},${owner},${mode},${level},${score},${Math.max(1, elapsed)},${now})
    on conflict(game,player_id,mode,level) do update set score=greatest(best.score,excluded.score),
    elapsed_ms=least(best.elapsed_ms,excluded.elapsed_ms)`);
  if (game !== 'skybound-odyssey')
    await creditClubGame(tx, owner, `clear:${mode}:${level}`, game, matchId, now);
}

const gameBoard = z
  .object({
    board: boards,
    mode: z.enum(['campaign', 'quick', 'relay', 'challenge', 'tactics']).optional(),
    level: z.coerce.number().int().min(1).max(120).optional(),
  })
  .strict();
export async function clubBoard(
  tx: Tx,
  game: ClubGame,
  version: string,
  owner: string,
  raw: unknown,
) {
  const { board, mode, level } = gameBoard.parse(raw);
  const sizes: Record<string, number> =
    game === 'ashfall-front'
      ? { campaign: 23 }
      : game === 'vibeJam-myself-nullrange'
        ? { campaign: 6 }
        : game === 'travel-bund'
          ? { campaign: 12 }
          : game === 'skybound-odyssey'
            ? { campaign: 4 }
            : game === 'cage-rescue'
              ? { campaign: 30 }
              : game === 'tetracube' || game === 'chase-thief'
                ? { campaign: 18 }
                : game === 'cops-robbers'
                  ? { campaign: 120, relay: 120, quick: 120 }
                  : game === 'xiangqi-five'
                    ? { tactics: 8 }
                    : game === 'courtyard-chess'
                      ? { tactics: 16 }
                      : { challenge: 100, quick: 3 };
  const duel = board === 'points' || board === 'win-rate';
  if (
    duel
      ? mode || level
      : !mode ||
        !Object.hasOwn(sizes, mode) ||
        (board === 'progress' ? level !== undefined : !level || level > sizes[mode]!)
  )
    throw new CompetitionError('INVALID_LEVEL', 422);
  const duelBoard = game + ':' + version;
  const city = game === 'travel-bund';
  const filter = sql`game=${game} and mode=${city ? 'city-v2' : (mode ?? '')}`;
  const sources = {
    progress: city
      ? sql`select player_id,count(*) as value from runtime.club_clears where ${filter} group by player_id`
      : sql`select player_id,max(level) as value from runtime.club_clears where ${filter} group by player_id`,
    'level-time': sql`select player_id,elapsed_ms as value from runtime.club_clears where ${filter} and level=${level ?? 0}`,
    'level-score': sql`select player_id,score as value from runtime.club_clears where ${filter} and level=${level ?? 0}`,
    points: sql`select player_id,score as value from runtime.competition_best where board=${duelBoard}`,
    'win-rate': sql`select (p->>'id')::uuid as player_id,100.0*count(*) filter(where p->'result'->>'score'='3')/count(*) as value,
        count(*) filter(where p->'result'->>'score'='3') as wins,count(*) as played
        from runtime.competition_matches m cross join lateral jsonb_array_elements(m.data->'players') p
        where m.board=${duelBoard} and m.data->>'rated'='true' group by p->>'id'`,
  };
  const scores = sources[board],
    direction = board === 'level-time' ? sql`asc` : sql`desc`;
  const rows = await tx.execute(sql`with scores as (${scores}), ranked as (
    select p.id,p.display_name,p.carrom_public_id,s.*,row_number() over (order by s.value ${direction},p.carrom_public_id) as rank
    from scores s join runtime.competition_players p on p.id=s.player_id)
    select * from ranked where rank<=200 or id=${owner} order by rank`);
  const entries = rows.map((row) => ({
    rank: Number(row.rank),
    id: String(row.id),
    publicId: String(row.carrom_public_id),
    name: publicProfile(row).nickname,
    value: Math.round(Number(row.value) * 100) / 100,
    wins: Number(row.wins ?? 0),
    played: Number(row.played ?? 0),
  }));
  return {
    board,
    mode,
    level,
    me: entries.find((r) => r.id === owner) ?? null,
    entries: entries.slice(0, 200),
  };
}

export function createRankings(db: Database, now: () => number, control?: CompetitionControl) {
  async function access(tx: Tx, auth: PlayerAuth, admission: boolean) {
    const policy = await gamePolicy(control, tx, game);
    assertGameControl(policy, policy?.killEpoch, admission);
    await assertResourceAuth(tx, auth, game, now());
    return policy;
  }
  return {
    async start(auth: PlayerAuth, body: unknown) {
      const input = startInput.parse(body),
        owner = playerIdOf(auth),
        rules = await loadRules();
      if (!rules.lessonNumber(input.levelId)) throw new CompetitionError('INVALID_LEVEL', 422);
      return db.transaction(async (tx) => {
        const policy = await access(tx, auth, true);
        const at = now();
        await tx.execute(
          sql`delete from runtime.carrom_lesson_attempts where player_id=${owner} and started_at<${at - 2 * day}`,
        );
        await tx.execute(sql`insert into runtime.carrom_lesson_attempts(player_id,attempt_id,level_id,started_at,kill_epoch)
          values(${owner},${input.attemptId},${input.levelId},${at},${policy?.killEpoch ?? 0}) on conflict do nothing`);
        const [row] = await tx.execute(sql`select level_id from runtime.carrom_lesson_attempts
          where player_id=${owner} and attempt_id=${input.attemptId}`);
        if (row?.level_id !== input.levelId) throw new CompetitionError('SEQUENCE_CONFLICT');
        return { attemptId: input.attemptId };
      });
    },
    async finish(auth: PlayerAuth, body: unknown) {
      const input = finishInput.parse(body),
        owner = playerIdOf(auth),
        rules = await loadRules();
      const hash = createHash('sha256').update(JSON.stringify(input.shots)).digest('hex');
      return db.transaction(async (tx) => {
        const policy = await access(tx, auth, false);
        const [row] = await tx.execute(sql`select * from runtime.carrom_lesson_attempts
          where player_id=${owner} and attempt_id=${input.attemptId} for update`);
        if (!row) throw new CompetitionError('LESSON_EXPIRED', 410);
        if (row.proof_hash) {
          if (hash !== row.proof_hash) throw new CompetitionError('SEQUENCE_CONFLICT');
          return { ok: true };
        }
        assertGameControl(policy, Number(row.kill_epoch));
        const elapsed = now() - Number(row.started_at);
        if (elapsed < 0 || elapsed > day) throw new CompetitionError('LESSON_EXPIRED', 410);
        const id = String(row.level_id),
          result = rules.verifyLesson(id, input.shots);
        if (!result) throw new CompetitionError('INVALID_LESSON_REPLAY', 422);
        await tx.execute(sql`insert into runtime.carrom_lesson_bests as b(player_id,level_id,level_number,best_score,best_ms)
          values(${owner},${id},${rules.lessonNumber(id)},${result.score},${Math.max(1, elapsed, result.physicsMs)})
          on conflict(player_id,level_id) do update set best_score=greatest(b.best_score,excluded.best_score),best_ms=least(b.best_ms,excluded.best_ms)`);
        await tx.execute(sql`update runtime.carrom_lesson_attempts set proof_hash=${hash}
          where player_id=${owner} and attempt_id=${input.attemptId}`);
        await creditClubGame(tx, owner, 'lesson/' + input.attemptId);
        return { ok: true };
      });
    },
    async board(auth: PlayerAuth, raw: unknown) {
      const input = query.parse(raw),
        owner = playerIdOf(auth),
        level = input.levelId ?? null;
      if (
        input.board.startsWith('level-')
          ? !level || !(await loadRules()).lessonNumber(level)
          : level
      )
        throw new CompetitionError('INVALID_LEVEL', 422);
      const sources = {
        progress: sql`select player_id,max(level_number) as value from runtime.carrom_lesson_bests group by player_id`,
        'level-score': sql`select player_id,best_score as value from runtime.carrom_lesson_bests where level_id=${level}`,
        'level-time': sql`select player_id,best_ms as value from runtime.carrom_lesson_bests where level_id=${level}`,
        points: sql`select player_id,points as value from runtime.carrom_duel_totals`,
        'win-rate': sql`select player_id,100.0*wins/played as value from runtime.carrom_duel_totals`,
      };
      const direction = input.board === 'level-time' ? sql`asc` : sql`desc`;
      return db.transaction(async (tx) => {
        await access(tx, auth, true);
        // Rank the full field before limiting the list, including for a viewer below 200.
        const rows = await tx.execute(sql`with scores as (${sources[input.board]}),
          ranked as (select p.id,p.display_name,p.carrom_public_id,s.value,
            row_number() over (order by s.value ${direction},p.carrom_public_id) as rank
            from scores s join runtime.competition_players p on p.id=s.player_id)
          select v.*,t.played,t.wins from ranked v left join runtime.carrom_duel_totals t on t.player_id=v.id
          where v.rank<=200 or v.id=${owner} order by v.rank`);
        const entries = rows.map((r) => ({
          rank: Number(r.rank),
          id: String(r.id),
          publicId: String(r.carrom_public_id),
          name: publicProfile(r).nickname,
          value: Math.round(Number(r.value) * 100) / 100,
          played: Number(r.played ?? 0),
          wins: Number(r.wins ?? 0),
        }));
        return {
          board: input.board,
          levelId: level,
          me: entries.find((r) => r.id === owner) ?? null,
          entries: entries.slice(0, 200),
        };
      });
    },
  };
}

export function registerRankings(
  routes: FastifyInstance,
  store: ReturnType<typeof createRankings>,
  player: (authorization: string | undefined) => Promise<PlayerAuth>,
) {
  const options = { bodyLimit: 8192, config: { rateLimit: { max: 15, timeWindow: '1 minute' } } };
  routes.get('/carrom/club/rankings', async (req) =>
    store.board(await player(req.headers.authorization), req.query),
  );
  routes.post('/carrom/club/lessons/start', options, async (req) =>
    store.start(await player(req.headers.authorization), req.body),
  );
  routes.post('/carrom/club/lessons/finish', options, async (req) =>
    store.finish(await player(req.headers.authorization), req.body),
  );
}
