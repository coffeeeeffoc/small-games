import { createHash } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import type { openDatabase } from '@coffeeeeffoc/service-kit';
import { assertResourceAuth, playerIdOf, type PlayerAuth } from '../competition/auth.js';
import { gamePolicy, assertGameControl, type CompetitionControl } from '../competition/control.js';
import { publicProfile } from '../competition/profile.js';
import { CompetitionError } from '../competition/types.js';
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
        // The viewer is returned even when outside the first 100. Names resolve at read time.
        const rows = await tx.execute(sql`with scores as (${sources[input.board]}),
          named as (select p.id,p.display_name,p.carrom_public_id,s.value
            from scores s join runtime.competition_players p on p.id=s.player_id),
          top as (select * from named order by value ${direction}, carrom_public_id limit 100),
          visible as (select * from top union select * from named where id=${owner})
          select v.*,t.played,t.wins from visible v left join runtime.carrom_duel_totals t on t.player_id=v.id
          order by v.value ${direction},v.carrom_public_id`);
        const entries = rows.map((r) => ({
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
          entries: entries.slice(0, 100),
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
