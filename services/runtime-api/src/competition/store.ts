/* eslint-disable max-lines -- Room transactions and settlement share lock ordering; keep them visible in one store. */
import { syncTurnClock } from './turn-clock.js';
import { monotoneDuelTime } from './night-idle.js';
import {
  gameIdleMs,
  expireWaiting,
  waitingDeadline,
  expireRoom,
  touchRoom,
  roomExpiry,
  sweepIdleRooms,
} from './inactivity.js';
import { publishedNightRelease, retainedRule, type NightRelease } from './night-release.js';
import { courtyardGame } from './courtyard-release.js';
import { nullrangeGame } from './nullrange-release.js';
import {
  createHash,
  randomBytes,
  randomInt,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';
import { sql } from 'drizzle-orm';
import { sharedClubGames, type openDatabase } from '@coffeeeeffoc/service-kit';
import { CompetitionError, type Room, type Rule } from './types.js';
import {
  backfillNightClears,
  nightBoard,
  nightHistory,
  nightHistoryCounts,
  nightHistorySummary,
  nightLedgerLock,
  settleNightRoom,
  settledNightView,
} from './night-ledger.js';
import { recordClubClear } from '../carrom/rankings.js';
import { createClubStore } from '../carrom/community.js';
import { creditClubGame } from '../carrom/wallet.js';
import { createCompetitionIdentities } from './identity-store.js';
import { createDevelopmentAssets, type DevelopmentAssetAdapter } from './development-assets.js';
import { createOrchard } from './orchard.js';
import { createNightChat } from './night-chat.js';
import { createNightPresence } from './night-presence.js';
import { createNightSocial } from './night-social.js';
import { createNightPlayerReader } from './night-players.js';
import {
  nightAssets,
  reserveNightLoadout,
  consumeNightLoadout,
  refundNightLoadout,
  reconcileNightLoadouts,
  recordNightAdAudit,
  type AssetCommand,
} from './night-assets.js';
import { publicProfile, publicResult, publicRoomResults } from './profile.js';
import { assertGameControl, gamePolicy, type CompetitionControl } from './control.js';
import {
  assertGameScope,
  assertResourceAuth,
  assertStoredPlayerGame,
  playerIdOf,
  type PlayerAuth,
} from './auth.js';

type Database = ReturnType<typeof openDatabase>['db'];
type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];
const isClubDuel = (game: string): game is (typeof sharedClubGames)[number] =>
  sharedClubGames.some((id) => id === game);
type RoomOptions = {
  buildId?: string;
  mode?: string;
  role?: string;
  initiative?: string;
  visibility?: 'public' | 'private';
  password?: string;
};
type RankingRow = ReturnType<typeof publicProfile> & {
  playerId: string;
  score: number;
  secondary: number;
  rank: number;
  position: number;
  total: number;
} & Partial<ReturnType<typeof nightHistorySummary>>;
type Ranking = {
  board: string;
  top: RankingRow[];
  me: RankingRow | null;
  previous: RankingRow | null;
  threshold: RankingRow | null | undefined;
  gap: { score: number; secondary: number } | null;
  eligiblePlayers: number;
  reason: string | null;
};
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const passwordKey = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 32, (error, key) => (error ? reject(error) : resolve(key)));
  });
const spectatorLeaseMs = 30_000;
const offlineAfterMs = 6_000;
const json = (value: unknown) => JSON.stringify(value);
const boardOf = (rule: Rule) => `${rule.id}:${rule.version}`;
const ruleSeat = (rule: Rule, room: Room, seat: number) =>
  rule.roles ? rule.roles.indexOf(room.players[seat]!.role!) : seat;

export function createCompetitionStore(
  db: Database,
  rules: Map<string, Rule>,
  now = Date.now,
  control?: CompetitionControl,
  development = false,
  developmentAdapters: ReadonlyMap<string, DevelopmentAssetAdapter> = new Map(),
  release?: NightRelease,
) {
  function ruleFor(game: string, version?: string) {
    const rule = retainedRule(
      rules,
      game,
      version ?? rules.get(game)?.version,
      release?.multiplayer,
    );
    if (!rule && version !== undefined) throw new CompetitionError('RULE_VERSION_CHANGED');
    if (!rule) throw new CompetitionError('GAME_UNAVAILABLE', 404);
    return rule;
  }
  function clientRule(game: string, buildId?: string, currentRelease = release) {
    if (game === nullrangeGame || game === courtyardGame) return ruleFor(game, buildId);
    if (game !== 'night-overwatch' || !currentRelease) return ruleFor(game);
    const version = currentRelease.client(buildId)?.multiplayer;
    if (!version) throw new CompetitionError('RULE_VERSION_CHANGED');
    return ruleFor(game, version);
  }
  const canStart = (
    room: Pick<Room, 'game' | 'version'>,
    currentRelease = release,
    buildId?: string,
  ) =>
    room.game !== 'night-overwatch' ||
    !currentRelease ||
    currentRelease.canStartClient('multiplayer', room.version, buildId);
  function assertStart(
    room: Pick<Room, 'game' | 'version'>,
    currentRelease = release,
    buildId?: string,
  ) {
    if (room.game === 'night-overwatch')
      currentRelease?.assertStart('multiplayer', room.version, buildId);
  }
  async function ranking(
    board: string,
    auth: PlayerAuth | null,
    executor: Database | Tx = db,
    game?: string,
  ): Promise<Ranking> {
    if (auth && typeof auth !== 'string')
      return db.transaction(async (tx) => {
        await assertResourceAuth(
          tx,
          auth,
          game ?? (board === 'carding-car-seaside-v1' ? 'carding-car' : board.split(':')[0]!),
          now(),
        );
        return ranking(board, auth.playerId, tx);
      });
    const playerId = auth;
    const night = board.startsWith('night-overwatch:');
    const clears = board === nightBoard('clears');
    const winRate = board === nightBoard('win-rate');
    const secondaryOrder = winRate ? sql`coalesce(duels.games,0) desc` : sql`b.secondary asc`;
    const order = sql`b.score desc,${secondaryOrder}${clears ? sql`,coalesce(points.score,0) desc` : sql``}${night ? sql`,b.updated_at asc` : sql``},b.player_id`;
    const rankedRows = await executor.execute(sql`with ranked as (
      select b.player_id as "playerId", p.display_name,p.profile, b.score, b.secondary,
      ${winRate ? sql`duels.games,duels.wins,duels.losses,duels.draws,` : sql``}
      ${night ? sql`row_number() over(order by ${order})` : sql`rank() over(order by b.score desc,b.secondary asc)`}::int as rank,
      row_number() over(order by ${order})::int as position,
      count(*) over()::int as total from runtime.competition_best b join runtime.competition_players p on p.id=b.player_id
      ${clears ? sql`left join runtime.competition_best points on points.player_id=b.player_id and points.board=${nightBoard('points')}` : sql``}
      ${
        winRate
          ? sql`left join (
        select data->>'playerId' as player_id, ${nightHistoryCounts}
        from runtime.competition_matches where board=${nightBoard('history')} group by 1
      ) duels on duels.player_id=b.player_id::text`
          : sql``
      }
      where b.board=${board}
    ) select * from ranked where position<=100 or "playerId"=${playerId}
      or position=(select max(position) from ranked where rank<(select rank from ranked where "playerId"=${playerId})) order by position`);
    const rows = rankedRows.map((row) => ({
      ...publicProfile(row),
      playerId: String(row.playerId),
      score: Number(row.score),
      secondary: Number(row.secondary),
      rank: Number(row.rank),
      position: Number(row.position),
      total: Number(row.total),
      ...(winRate ? nightHistorySummary(row) : {}),
    }));
    const top = rows.filter((row) => Number(row.position) <= 100);
    const me = rows.find((row) => row.playerId === playerId) ?? null;
    const previous = me
      ? (rows.filter((row) => Number(row.rank) < Number(me.rank)).at(-1) ?? null)
      : null;
    const threshold = top.length === 100 ? top[99] : null;
    const target =
      previous ?? (me && Number(me.rank) > 1 && Number(me.position) > 100 ? threshold : null);
    const gap =
      me && target
        ? {
            score: Number(target.score) - Number(me.score),
            secondary: Number(me.secondary) - Number(target.secondary),
          }
        : null;
    return {
      board,
      top,
      me,
      previous,
      threshold,
      gap,
      eligiblePlayers: Number(rows[0]?.total ?? 0),
      reason: me ? null : '尚无有效成绩',
    };
  }
  async function record(
    tx: Tx,
    matchId: string,
    board: string,
    playerId: string,
    score: number,
    secondary: number,
  ) {
    if (!Number.isFinite(score) || !Number.isFinite(secondary) || secondary < 0)
      throw new CompetitionError('INVALID_RESULT');
    const inserted =
      await tx.execute(sql`insert into runtime.competition_results values(${matchId},${board},${playerId},${score},${secondary},${now()})
      on conflict do nothing returning player_id`);
    if (!inserted.length) return;
    await tx.execute(sql`insert into runtime.competition_best values(${board},${playerId},${score},${secondary},${matchId},${now()})
      on conflict(board,player_id) do update set score=excluded.score,secondary=excluded.secondary,match_id=excluded.match_id,updated_at=excluded.updated_at
      where (excluded.score > runtime.competition_best.score) or
        (excluded.score=runtime.competition_best.score and excluded.secondary<runtime.competition_best.secondary)`);
  }
  async function create(
    auth: PlayerAuth,
    game: string,
    options: RoomOptions = {},
    executor: Database | Tx = db,
  ) {
    const playerId = playerIdOf(auth);
    const policy = await gamePolicy(control, executor, game);
    const currentRelease =
      game === 'night-overwatch'
        ? publishedNightRelease(release, policy?.nightOperations)
        : release;
    const rule = clientRule(game, options.buildId, currentRelease);
    assertGameControl(policy, policy?.killEpoch, true);
    if (rule.lobby || rule.turnClock) await lockMatch(executor, game);
    await assertResourceAuth(executor, auth, game, now());
    if (options.mode && !rule.modes?.some((mode) => mode.id === options.mode))
      throw new CompetitionError('INVALID_MODE', 422);
    if (options.role && !rule.roles?.includes(options.role))
      throw new CompetitionError('INVALID_ROLE', 422);
    if (
      options.initiative &&
      (!rule.roles || ![...rule.roles, 'random'].includes(options.initiative))
    )
      throw new CompetitionError('INVALID_ROLE', 422);
    if (rule.turnClock && (await activeRoom(executor, game, playerId, policy?.killEpoch ?? 0)))
      throw new CompetitionError('ACTIVE_ROOM');
    if (rule.lobby) {
      await lockMatch(executor, game);
      const own = await activeRoom(executor, game, playerId);
      if (own) {
        if (own.version !== rule.version) throw new CompetitionError('ACTIVE_ROOM');
        const member = own.players.find((p) => p.id === playerId)!;
        delete member.previousLeaseId;
        await executor.execute(
          sql`update runtime.competition_rooms set data=${json(own)}::jsonb where code=${own.code}`,
        );
        return own;
      }
    }
    assertStart({ game, version: rule.version }, currentRelease, options.buildId);
    if (
      options.visibility === 'private' &&
      (!options.password || options.password.length < 4 || options.password.length > 64)
    )
      throw new CompetitionError('PASSWORD_REQUIRED', 422);
    if (options.password && options.visibility !== 'private')
      throw new CompetitionError('INVALID_PASSWORD', 422);
    const salt = options.visibility === 'private' ? randomBytes(16).toString('hex') : undefined;
    const room: Room = {
      id: randomUUID(),
      visibility: options.visibility ?? (rule.lobby ? 'public' : 'private'),
      ...(salt
        ? {
            passwordSalt: salt,
            passwordHash: (await passwordKey(options.password!, salt)).toString('hex'),
          }
        : {}),
      spectators: [],
      spectatorSeenAt: {},
      killEpoch: policy?.killEpoch ?? 0,
      code: rule.lobby
        ? String(randomInt(100000, 1000000))
        : randomBytes(6).toString('hex').toUpperCase(),
      game,
      version: rule.version,
      status: 'waiting',
      seed: randomInt(0x7fffffff),
      mode: options.mode ?? rule.modes?.[0]?.id,
      initiative: rule.roles ? (options.initiative ?? 'random') : undefined,
      players: [
        {
          id: playerId,
          ...(game === 'night-overwatch' && options.buildId ? { buildId: options.buildId } : {}),
          role: options.role ?? rule.roles?.[0],
          ready: false,
          seq: 0,
          state: null,
          ...(rule.lobby ? { leaseId: randomUUID(), seenAt: now() } : {}),
        },
      ],
      createdAt: now(),
      ...(!rule.lobby ? { lastActivityAt: now() } : {}),
      deadline: now() + gameIdleMs,
    };
    for (let attempt = 0; attempt < 20; attempt++) {
      const inserted = await executor.execute(
        sql`insert into runtime.competition_rooms values(${room.code},${json(room)}::jsonb,${room.deadline}) on conflict do nothing returning code`,
      );
      if (inserted.length) return room;
      room.code = rule.lobby
        ? String(randomInt(100000, 1000000))
        : randomBytes(6).toString('hex').toUpperCase();
    }
    throw new CompetitionError('ROOM_CODES_BUSY', 503);
  }
  async function view(
    room: Room,
    playerId: string,
    executor: Database | Tx = db,
    leaseId?: string,
    receiptOnly = false,
  ) {
    const rule = retainedRule(rules, room.game, room.version, release?.multiplayer);
    if (
      !rule &&
      !(
        room.game === 'night-overwatch' &&
        (receiptOnly || ['finished', 'abandoned', 'expired'].includes(room.status))
      )
    )
      throw new CompetitionError('RULE_VERSION_CHANGED');
    const seat = room.players.findIndex((p) => p.id === playerId);
    if (seat < 0 && !room.spectators?.includes(playerId))
      throw new CompetitionError('NOT_A_MEMBER', 403);
    const member = room.players[seat];
    const names = await executor.execute(
      sql`select id,display_name,profile${isClubDuel(room.game) ? sql`,carrom_public_id` : sql``} from runtime.competition_players where id in (${sql.join(
        room.players.map((p) => sql`${p.id}::uuid`),
        sql`,`,
      )})`,
    );
    const profileOf = (id: string) => {
      const p = names.find((row) => row.id === id);
      return {
        ...publicProfile(p ?? { id }),
        ...(p?.carrom_public_id ? { publicId: String(p.carrom_public_id) } : {}),
      };
    };
    const resultOf = (member?: Pick<Room['players'][number], 'result' | 'settlement'>) => {
      const { result, settlement } = member ?? {};
      return publicResult(
        room.game === 'night-overwatch' && settlement && result
          ? {
              ...result,
              finished: true,
              outcome: settlement.outcome,
              score: settlement.outcome === 'win' ? 1 : 0,
              secondary:
                settlement.durationMs ??
                Math.min(result.secondary, room.settledAt! - room.startedAt!),
            }
          : (result ?? null),
      );
    };
    return {
      id: room.id ?? room.code,
      code: room.code,
      game: room.game,
      version: room.version,
      status: room.status,
      mode:
        room.quickMatch && room.status === 'waiting' && rule?.pickMatchMode ? undefined : room.mode,
      ...(rule?.turnClock && room.startedAt
        ? { tutorialAt: room.startedAt - rule.turnClock.tutorialMs }
        : {}),
      ...(room.quickMatch ? { quickMatch: true } : {}),
      ...(room.passwordHash ? { locked: true } : {}),
      capacity: rule?.roomSize?.(room.mode) ?? 2,
      roles: rule?.roles,
      initiative: room.initiative,
      firstRole: room.firstRole,
      you: seat,
      spectator: seat < 0,
      visibility: room.visibility ?? 'private',
      leaseId: member?.leaseId === leaseId ? leaseId : undefined,
      settlement: member?.settlement ?? null,
      players: room.players.map(
        ({
          id,
          role,
          ready,
          result,
          disconnected,
          reconnectUntil,
          takenOver,
          settlement,
          left,
        }) => ({
          id,
          ...profileOf(id),
          role,
          ready,
          disconnected: !!disconnected,
          reconnectUntil,
          takenOver: !!takenOver,
          ...(room.game === 'night-overwatch' ? { left: !!left } : {}),
          settlement: settlement
            ? {
                points: settlement.points,
                totalPoints: settlement.totalPoints,
                wins: settlement.wins,
                games: settlement.games,
                outcome: settlement.outcome,
                reason: settlement.reason,
              }
            : undefined,
          result: resultOf({ result, settlement }),
        }),
      ),
      seq: member?.seq ?? 0,
      startedAt: room.startedAt,
      startsAt: room.startedAt,
      deadline: room.deadline,
      serverNow: now(),
      pollMs: rule?.pollMs ?? 1200,
      state:
        !rule || room.players[0]!.state === null
          ? null
          : settledNightView(
              room,
              rule.view(
                rule.duel ? room.players[0]!.state : (member ?? room.players[0]!).state,
                ruleSeat(rule, room, Math.max(0, seat)),
              ),
              seat,
            ),
      opponent: seat >= 0 && room.players.length === 2 ? resultOf(room.players[1 - seat]) : null,
      results: publicRoomResults(room.results),
      rematch: room.rematch,
    };
  }
  async function finish(room: Room, tx: Tx, timedOut = false) {
    if (room.status !== 'playing') return;
    const rule = ruleFor(room.game, room.version);
    for (const [seat, member] of room.players.entries()) {
      member.result = rule.result(
        rule.duel ? room.players[0]!.state : member.state,
        ruleSeat(rule, room, seat),
      );
    }
    if (!timedOut && !room.players.every((p) => p.result?.finished)) return;
    room.status = 'finished';
    if (room.game === 'night-overwatch') {
      await settleNightRoom(
        tx,
        room,
        now(),
        'elimination',
        rule.progression,
        rules.get(room.game)?.progression,
      );
      return;
    }
    if (rule.unrated) {
      // Casual multiplayer series settle once in the room, never in the two-player ladder.
      room.results = room.players.map((player) => ({
        userId: player.id,
        playerId: player.id,
        result: player.result,
        rated: false,
        reason: '好友擂台积分仅用于本场比赛',
      }));
      await tx.execute(
        sql`insert into runtime.competition_matches values(${room.code},${boardOf(rule)},${json({ players: room.players.map((p) => ({ id: p.id, result: p.result })), rated: false, timedOut })}::jsonb,${now()}) on conflict do nothing`,
      );
      return;
    }
    // ponytail: serialize settlements per board; use narrower rating locks if measured contention grows.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${boardOf(rule)}))`);
    const settledAt = now();
    let rated = true;
    if (rule.duel) {
      const ids = room.players.map((p) => p.id).sort();
      if (room.players.every((p) => p.result?.eligible)) {
        // These games use the same Shanghai day for both opponents' rewards
        // and their daily tasks. Other ladders keep their existing UTC reset.
        const day = Math.floor(
          (settledAt +
            ([
              'tetracube',
              'skybound-odyssey',
              'cage-rescue',
              'chase-thief',
              'travel-bund',
              'courtyard-chess',
              'ashfall-front',
              'vibeJam-myself-nullrange',
            ].includes(room.game)
              ? 8 * 3600000
              : 0)) /
            86400000,
        );
        const recorded = await tx.execute(
          sql`insert into runtime.competition_duels values(${boardOf(rule)},${day},${ids[0]},${ids[1]},${room.code}) on conflict do nothing returning match_id`,
        );
        rated = recorded.length > 0;
      } else rated = false;
    }
    for (const player of room.players) {
      const result = player.result!;
      if (result.finished && result.eligible && rated) {
        if (isClubDuel(room.game)) {
          // Word races retain the player's best individual result. Limit the
          // wallet only, without converting that board to cumulative points.
          const receipt =
            room.game === 'letters-words2'
              ? 'duel-day:' +
                Math.floor((settledAt + 8 * 3600000) / 86400000) +
                ':' +
                room.players.find((opponent) => opponent.id !== player.id)!.id
              : 'duel:' + room.code;
          await creditClubGame(tx, player.id, receipt, room.game, undefined, settledAt);
        }
        const previous = rule.duel ? (await ranking(boardOf(rule), player.id, tx)).me : null;
        await record(
          tx,
          room.code,
          boardOf(rule),
          player.id,
          result.score + Number(previous?.score ?? 0),
          rule.duel ? 0 : result.secondary,
        );
      }
    }
    await tx.execute(
      sql`insert into runtime.competition_matches values(${room.code},${boardOf(rule)},${json({ players: room.players.map((p) => ({ id: p.id, result: p.result })), rated, timedOut })}::jsonb,${now()}) on conflict do nothing`,
    );
    room.results = await Promise.all(
      room.players.map(async (player) => ({
        userId: player.id,
        playerId: player.id,
        result: player.result,
        before: player.before ?? null,
        rated,
        reason: rated
          ? null
          : room.players.every((p) => p.result?.eligible)
            ? '同一对玩家今天已计分，本局仅好友对战'
            : '本局未满足有效成绩条件',
        after: await ranking(boardOf(rule), player.id, tx),
      })),
    );
  }
  async function start(room: Room, tx: Tx, currentRelease = release) {
    const rule = ruleFor(room.game, room.version);
    if (
      room.status !== 'waiting' ||
      room.players.length !== (rule.roomSize?.(room.mode) ?? 2) ||
      !room.players.every((p) => p.ready)
    )
      return;
    if (room.game === 'night-overwatch')
      for (const member of room.players) assertStart(room, currentRelease, member.buildId);
    room.status = 'playing';
    room.startedAt =
      now() +
      (rule.turnClock
        ? rule.turnClock.tutorialMs + (room.quickMatch ? rule.turnClock.revealMs : 0)
        : rule.lobby
          ? 1200
          : 0);
    if (rule.turnClock || rule.lobby) delete room.lastActivityAt;
    else room.lastActivityAt = room.startedAt;
    room.deadline = rule.noTimeLimit ? Number.MAX_SAFE_INTEGER : room.startedAt + rule.durationMs;
    room.firstRole =
      room.initiative === 'random' ? rule.roles?.[randomInt(rule.roles.length)] : room.initiative;
    if (room.game === 'night-overwatch' && rule.progression) {
      room.loadoutBattle = `duel:${room.id ?? room.code}:${room.startedAt}`;
      const snapshots = new Map<string, Awaited<ReturnType<typeof reserveNightLoadout>>>();
      for (const player of [...room.players].sort((a, b) => a.id.localeCompare(b.id)))
        snapshots.set(
          player.id,
          await reserveNightLoadout(
            tx,
            player.id,
            now(),
            room.loadoutBattle,
            'duel',
            rule.progression,
            rules.get(room.game)?.progression,
          ),
        );
      room.loadouts = room.players.map((p) => snapshots.get(p.id)!);
    }
    for (const player of room.players) {
      if (rule.lobby || rule.turnClock) {
        player.seenAt = room.startedAt;
        player.disconnected = false;
        delete player.reconnectUntil;
      }
      player.state = rule.initial(room.seed, room.mode, room.firstRole);
      if (room.loadouts && rule.configure)
        player.state = rule.configure(player.state, room.loadouts);
      player.before = rule.unrated ? null : (await ranking(boardOf(rule), player.id, tx)).me;
    }
    if (rule.turnClock) syncTurnClock(room, rule.turnClock, now());
  }
  async function updateClock(tx: Tx, room: Room, rule: Rule, heartbeat?: string) {
    if (!rule.turnClock || room.status !== 'playing') return false;
    const expired = syncTurnClock(room, rule.turnClock, now(), heartbeat);
    if (expired) await finish(room, tx, true);
    if (expired || heartbeat === undefined)
      await tx.execute(
        sql`update runtime.competition_rooms set data=${json(room)}::jsonb where code=${room.code}`,
      );
    return expired;
  }
  async function lockMatch(tx: Database | Tx, game: string) {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended('competition-match:' || ${game},0))`,
    );
  }
  async function activeRoom(tx: Database | Tx, game: string, playerId: string, epoch?: number) {
    const rows = await tx.execute(sql`select data from runtime.competition_rooms
      where data->>'game'=${game} and data->>'status' in ('waiting','playing') and expires_at>${now()}
      ${game === 'night-overwatch' || game === courtyardGame ? sql`` : sql`and data->>'version'=${ruleFor(game).version}`}
      ${epoch === undefined ? sql`` : sql`and coalesce((data->>'killEpoch')::bigint,0)=${epoch}`}
      and exists(select 1 from jsonb_array_elements(data->'players') p where p->>'id'=${playerId} and coalesce((p->>'takenOver')::boolean,false)=false)
      order by data->>'createdAt' desc limit 1 for update`);
    const room = rows[0]?.data as Room | undefined;
    // Only lobby/turn-clock rules use this occupancy check. An unknown build
    // must continue to occupy its active seat until its own lease ends.
    return room && !expireWaiting(room, now()) ? room : undefined;
  }
  async function password(room: Room, supplied?: string) {
    if (
      room.passwordHash &&
      (!supplied ||
        !timingSafeEqual(
          Buffer.from(room.passwordHash, 'hex'),
          await passwordKey(supplied, room.passwordSalt!),
        ))
    )
      throw new CompetitionError('INVALID_PASSWORD', 403);
  }
  function pruneSpectators(room: Room) {
    room.spectators = (room.spectators ?? []).filter(
      (id) => now() - (room.spectatorSeenAt?.[id] ?? room.createdAt) < spectatorLeaseMs,
    );
    room.spectatorSeenAt = Object.fromEntries(
      room.spectators.map((id) => [id, room.spectatorSeenAt?.[id] ?? room.createdAt]),
    );
  }
  async function advanceLobby(room: Room, tx: Tx) {
    if (expireWaiting(room, now())) return;
    pruneSpectators(room);
    if (room.status !== 'playing') return;
    if (room.game === 'night-overwatch' && room.settledAt !== undefined) {
      room.status = room.players.every((p) => p.settlement?.outcome === 'loss')
        ? 'abandoned'
        : 'finished';
      return;
    }
    const rule = ruleFor(room.game, room.version);
    if (room.game === 'night-overwatch') await nightLedgerLock(tx);
    const elapsed = Math.max(0, now() - room.startedAt!);
    if (now() >= room.startedAt! && room.loadoutBattle && rule.progression)
      for (const player of [...room.players].sort((a, b) => a.id.localeCompare(b.id)))
        await consumeNightLoadout(
          tx,
          player.id,
          now(),
          room.loadoutBattle,
          rule.progression,
          false,
          rules.get(room.game)?.progression,
        );
    const expired = room.players.filter(
      (member) => !member.takenOver && now() >= (member.reconnectUntil ?? member.seenAt! + 30000),
    );
    for (const member of room.players) {
      // 移动网络单次请求偶尔超过数秒；过短会让对手的“已下线”提示反复闪烁。
      if (!member.takenOver && now() - member.seenAt! >= offlineAfterMs) {
        member.disconnected = true;
        member.reconnectUntil ??= member.seenAt! + 30000;
      }
    }
    if (expired.length) {
      const cutoff = Math.max(
        0,
        Math.min(...expired.map((member) => member.reconnectUntil ?? member.seenAt! + 30000)) -
          room.startedAt!,
      );
      const state = room.players[0]!.state;
      room.players[0]!.state = rule.advance!(
        state,
        room.game === 'night-overwatch' ? monotoneDuelTime(state, cutoff) : cutoff,
      );
      await finish(room, tx);
      if (room.status !== 'playing') return;
      for (const member of expired) {
        member.takenOver = true;
        member.disconnected = true;
        room.players[0]!.state = rule.takeover!(
          room.players[0]!.state,
          room.players.indexOf(member),
        );
      }
      const abandoned = room.players.every((member) => member.takenOver);
      if (abandoned)
        for (const member of room.players) {
          member.takenOver = true;
          member.disconnected = true;
        }
      if (abandoned) {
        await settleNightRoom(
          tx,
          room,
          now(),
          'abandoned',
          rule.progression,
          rules.get(room.game)?.progression,
        );
        room.status = 'abandoned';
        return;
      }
    }
    const state = room.players[0]!.state;
    room.players[0]!.state = rule.advance!(
      state,
      room.game === 'night-overwatch' ? monotoneDuelTime(state, elapsed) : elapsed,
    );
    await finish(room, tx);
    room.deadline = Number.MAX_SAFE_INTEGER;
  }
  async function match(
    auth: PlayerAuth,
    game: string,
    buildId?: string,
    queue?: { mode: string; version: string; recover?: true },
  ) {
    const playerId = playerIdOf(auth);
    return db.transaction(async (tx) => {
      const policy = await gamePolicy(control, tx, game);
      const currentRelease =
        game === 'night-overwatch'
          ? publishedNightRelease(release, policy?.nightOperations)
          : release;
      const rule = clientRule(game, buildId, currentRelease);
      if (
        game === 'skybound-odyssey' ||
        game === 'ashfall-front' ||
        game === 'vibeJam-myself-nullrange' ||
        game === 'chase-thief' ||
        game === 'travel-bund'
      ) {
        if (queue?.version !== rule.version) throw new CompetitionError('RULE_VERSION_CHANGED');
        if (!rule.modes?.some((m) => m.id === queue.mode))
          throw new CompetitionError('INVALID_MODE', 422);
      }
      // Preserve the actual ruleset mode. A queue ticket is never a joinable friend room.
      if (isClubDuel(game) || game === 'tower-brake') {
        await lockMatch(tx, game);
        await assertResourceAuth(tx, auth, game, now());
        assertGameControl(policy, policy?.killEpoch, true);
        const [hit] = await tx.execute(sql`select data from runtime.competition_rooms
          where data->>'game'=${game} and data->>'version'=${rule.version}
          and data->>'quickMatch'='true' and expires_at>${now()}
          ${queue ? sql`and not (data->'players' @> ${json([{ id: playerId, left: true }])}::jsonb)` : sql``}
          ${queue ? sql`and (data->>'mode'=${queue.mode} or data->'players' @> ${json([{ id: playerId }])}::jsonb)` : sql``}
          and coalesce((data->>'killEpoch')::bigint,0)=${policy?.killEpoch ?? 0}
          and (data->>'status'='waiting' or (data->>'status'='playing' and data->'players' @> ${json([{ id: playerId }])}::jsonb))
          order by (data->'players' @> ${json([{ id: playerId }])}::jsonb) desc,
            (data->>'createdAt')::bigint,code limit 1 for update`);
        let ticket = hit?.data as Room | undefined;
        if (ticket && (await expireRoom(tx, ticket, rule, now()))) ticket = undefined;
        if (ticket?.players.some((p) => p.id === playerId)) {
          if (rule.turnClock && ticket.status === 'playing') {
            await updateClock(tx, ticket, rule, playerId);
            await tx.execute(
              sql`update runtime.competition_rooms set data=${json(ticket)}::jsonb where code=${ticket.code}`,
            );
          }
          return view(ticket, playerId, tx);
        }
        if (rule.turnClock && (await activeRoom(tx, game, playerId, policy?.killEpoch ?? 0)))
          throw new CompetitionError('ACTIVE_ROOM');
        // A dropped response may only reclaim the caller's existing ticket.
        // Never create a queue or pair them with another player on recovery.
        if (queue?.recover) throw new CompetitionError('ROOM_NOT_FOUND', 404);
        if (ticket) {
          ticket.players.push({
            id: playerId,
            role: rule.roles?.find((role) => ticket!.players[0]!.role !== role),
            ready: true,
            state: null,
            seq: 0,
          });
          if (rule.pickMatchMode) {
            ticket.mode = rule.pickMatchMode();
            if (!rule.modes?.some((m) => m.id === ticket!.mode))
              throw new CompetitionError('INVALID_MODE', 422);
            if (randomInt(2)) ticket.players.reverse();
          }
          await start(ticket, tx);
        } else {
          ticket = await create(
            auth,
            game,
            { role: rule.roles?.[randomInt(rule.roles.length)], mode: queue?.mode, buildId },
            tx,
          );
          ticket.quickMatch = true;
          ticket.deadline = now() + 90_000;
          ticket.players[0]!.ready = true;
        }
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(ticket)}::jsonb,expires_at=${roomExpiry(ticket)} where code=${ticket.code}`,
        );
        return view(ticket, playerId, tx);
      }
      if (!rule.modes?.some((mode) => mode.id === 'match'))
        throw new CompetitionError('MATCH_UNAVAILABLE', 404);
      await lockMatch(tx, game);
      await assertResourceAuth(tx, auth, game, now());
      const compatibleHosts = [
        '',
        ...(currentRelease?.config?.builds.map((b) => b.buildId) ?? []),
      ].filter((id) =>
        currentRelease?.canStartClient('multiplayer', rule.version, id || undefined),
      );
      if (rule.lobby) {
        assertGameControl(policy, policy?.killEpoch, true);
        let room = await activeRoom(tx, game, playerId);
        if (room) {
          if (room.version !== rule.version) throw new CompetitionError('ACTIVE_ROOM');
          assertGameControl(policy, room.killEpoch ?? 0);
          await advanceLobby(room, tx);
          await tx.execute(
            sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
          );
        }
        if (
          room &&
          (!['waiting', 'playing'].includes(room.status) ||
            room.players.find((p) => p.id === playerId)?.takenOver)
        )
          room = undefined;
        if (!room) {
          assertStart({ game, version: rule.version }, currentRelease, buildId);
          const waiting =
            await tx.execute(sql`select data from runtime.competition_rooms where data->>'game'=${game}
            and data->>'version'=${rule.version} and data->>'visibility'='public' and data->>'mode'<>'bot'
            and data->>'status'='waiting' and expires_at>${now()} and jsonb_array_length(data->'players')=1
            and (not (data ? 'rematchMembers') or data->'rematchMembers' ? ${playerId})
            and coalesce((data->>'killEpoch')::bigint,0)=${policy?.killEpoch ?? 0}
            and (${game !== 'night-overwatch' || !currentRelease?.config} or ${json(compatibleHosts)}::jsonb ? coalesce(data->'players'->0->>'buildId',''))
            order by data->>'createdAt',code limit 1 for update`);
          room = waiting[0]?.data as Room | undefined;
          if (room && expireWaiting(room, now())) room = undefined;
          if (room)
            room.players.push({
              id: playerId,
              ...(buildId ? { buildId } : {}),
              ready: false,
              seq: 0,
              state: null,
              leaseId: randomUUID(),
              seenAt: now(),
            });
          else
            room = await create(auth, game, { mode: 'match', visibility: 'public', buildId }, tx);
        }
        delete room.players.find((p) => p.id === playerId)!.previousLeaseId;
        room.deadline = waitingDeadline(room);
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
        );
        return view(room, playerId, tx, room.players.find((p) => p.id === playerId)?.leaseId);
      }
      const own = await tx.execute(sql`select data from runtime.competition_rooms
        where data->>'game'=${game} and data->>'mode' in ('match','bot')
        and data->>'status' in ('waiting','playing') and expires_at>${now()}
        and data->'players' @> ${json([{ id: playerId }])}::jsonb
        order by data->>'createdAt' desc limit 1 for update`);
      let room = own[0]?.data as Room | undefined;
      if (room && (await expireRoom(tx, room, rule, now()))) room = undefined;
      if (room && room.version !== rule.version) throw new CompetitionError('RULE_VERSION_CHANGED');
      assertGameControl(
        policy,
        room?.killEpoch ?? policy?.killEpoch ?? 0,
        room?.status !== 'playing',
      );
      if (room?.status === 'playing') {
        if (rule.advance)
          room.players[0]!.state =
            rule.advance(
              room.players[0]!.state,
              Math.min(rule.durationMs, Math.max(0, now() - room.startedAt!)),
            ) ?? room.players[0]!.state;
        await finish(room, tx, now() >= room.deadline);
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
        );
        return view(room, playerId, tx);
      }
      if (room && now() - room.createdAt >= 8000) {
        room.mode = 'bot';
        room.players[0]!.ready = true;
        await start(room, tx, currentRelease);
      } else if (!room) {
        const waiting = await tx.execute(sql`select data from runtime.competition_rooms
          where data->>'game'=${game} and data->>'version'=${rule.version}
          and data->>'mode'='match' and data->>'status'='waiting' and expires_at>${now()}
          and (data->>'createdAt')::bigint>${now() - 8000}
          and coalesce((data->>'killEpoch')::bigint,0)=${policy?.killEpoch ?? 0}
          and jsonb_array_length(data->'players')=1
          and (${game !== 'night-overwatch' || !currentRelease?.config} or ${json(compatibleHosts)}::jsonb ? coalesce(data->'players'->0->>'buildId',''))
          and not (data->'players' @> ${json([{ id: playerId }])}::jsonb)
          order by data->>'createdAt',code limit 1 for update`);
        room = waiting[0]?.data as Room | undefined;
        if (room) {
          assertGameControl(policy, room.killEpoch ?? 0, true);
          room.players.push({
            id: playerId,
            ...(buildId ? { buildId } : {}),
            ready: true,
            seq: 0,
            state: null,
          });
          room.players[0]!.ready = true;
          await start(room, tx, currentRelease);
        } else room = await create(auth, game, { mode: 'match', buildId }, tx);
      }
      await tx.execute(
        sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
      );
      return view(room, playerId, tx);
    });
  }
  async function resetNightRoom(room: Room, tx: Tx) {
    const occupants = [];
    for (const player of room.players) {
      if (player.left || player.takenOver) continue;
      const active = await activeRoom(tx, room.game, player.id);
      if (active && active.code !== room.code) continue;
      occupants.push({
        id: player.id,
        buildId: player.buildId,
        ready: false,
        seq: 0,
        state: null,
        leaseId: randomUUID(),
        previousLeaseId: player.leaseId,
        seenAt: now(),
      });
    }
    room.players = occupants;
    room.id = randomUUID();
    room.seed = randomInt(1, 2147483647);
    room.status = 'waiting';
    room.deadline = now() + gameIdleMs;
    delete room.startedAt;
    delete room.settledAt;
    delete room.results;
    delete room.loadoutBattle;
    delete room.loadouts;
    delete room.rematch;
    delete room.previousRoom;
    delete room.rematchMembers;
    // A new round rotates leases before reusing sequence numbers; history keeps its immutable match ID.
    await tx.execute(sql`delete from runtime.competition_actions where room_code=${room.code}`);
  }
  async function lobbyAction(
    room: Room,
    playerId: string,
    operation: string,
    input: {
      seq?: number;
      action?: unknown;
      password?: string;
      leaseId?: string;
      ready?: boolean;
      buildId?: string;
      switchFrom?: { code: string; leaseId: string };
    },
    tx: Tx,
    policy: Awaited<ReturnType<typeof gamePolicy>>,
  ) {
    const rule = ruleFor(room.game, room.version);
    let member = room.players.find((p) => p.id === playerId);
    const wasSpectator = room.spectators?.includes(playerId);
    pruneSpectators(room);
    if (!member && wasSpectator && operation === 'leave') {
      room.spectators = room.spectators!.filter((id) => id !== playerId);
      delete room.spectatorSeenAt![playerId];
      await tx.execute(
        sql`update runtime.competition_rooms set data=${json(room)}::jsonb where code=${room.code}`,
      );
      return { code: room.code, spectator: true, left: true };
    }
    const spectator = room.spectators?.includes(playerId);
    if (!member && !spectator && !['join', 'spectate'].includes(operation))
      throw new CompetitionError('NOT_A_MEMBER', 403);
    if (!member && !['get', 'spectate', 'join'].includes(operation))
      throw new CompetitionError('SPECTATOR_READ_ONLY', 403);
    const returningToRoom =
      room.game === 'night-overwatch' &&
      operation === 'rematch' &&
      room.status === 'waiting' &&
      !!input.leaseId &&
      input.leaseId === member?.previousLeaseId;
    if (
      member &&
      input.leaseId &&
      input.leaseId !== member.leaseId &&
      operation !== 'get' &&
      !returningToRoom
    )
      throw new CompetitionError('STALE_LEASE');
    if (
      member &&
      !['get', 'join', 'connect', 'spectate'].includes(operation) &&
      input.leaseId !== member.leaseId &&
      !returningToRoom
    )
      throw new CompetitionError('STALE_LEASE');
    if (!member && ['join', 'spectate'].includes(operation)) await password(room, input.password);
    if (
      operation === 'leave' &&
      policy &&
      (policy.state === 'disabled' || policy.killEpoch !== (room.killEpoch ?? 0))
    ) {
      room.status = 'abandoned';
      await tx.execute(
        sql`update runtime.competition_rooms set data=${json(room)}::jsonb where code=${room.code}`,
      );
      return view(room, playerId, tx);
    }
    assertGameControl(
      policy,
      room.killEpoch ?? 0,
      ['join', 'ready', 'rematch'].includes(operation),
    );
    if ((operation === 'join' && !member) || (operation === 'ready' && room.status === 'waiting'))
      assertStart(
        room,
        publishedNightRelease(release, policy?.nightOperations),
        input.buildId ?? member?.buildId,
      );
    await advanceLobby(room, tx);
    if (room.status === 'waiting' && now() >= room.deadline) room.status = 'expired';
    if (
      room.game === 'night-overwatch' &&
      operation === 'join' &&
      ['finished', 'abandoned'].includes(room.status) &&
      room.players.some((p) => !p.left && !p.takenOver) &&
      room.players.filter((p) => !p.left && !p.takenOver).length < (rule.roomSize?.(room.mode) ?? 2)
    ) {
      await resetNightRoom(room, tx);
      member = room.players.find((p) => p.id === playerId);
    }
    let exposeLease: string | undefined;
    if (operation === 'spectate' && !member) {
      if (!['waiting', 'playing'].includes(room.status)) throw new CompetitionError('MATCH_CLOSED');
      room.spectators ??= [];
      if (!spectator) {
        if (room.spectators.length >= 256) throw new CompetitionError('ROOM_FULL');
        room.spectators.push(playerId);
      }
    }
    if (!member && (operation === 'spectate' || (operation === 'get' && spectator)))
      room.spectatorSeenAt![playerId] = now();
    if (operation === 'join' && !member) {
      if (
        room.game === 'night-overwatch' &&
        room.rematchMembers &&
        !room.rematchMembers.includes(playerId)
      )
        throw new CompetitionError('ROOM_RESERVED');
      if (room.status !== 'waiting') throw new CompetitionError('INVITATION_EXPIRED');
      if (room.players.length >= (rule.roomSize?.(room.mode) ?? 2))
        throw new CompetitionError('ROOM_FULL');
      const active = await activeRoom(tx, room.game, playerId);
      if (active && active.code !== room.code) {
        const previous = input.switchFrom;
        if (
          room.game !== 'night-overwatch' ||
          room.visibility === 'private' ||
          !previous ||
          active.code !== previous.code ||
          active.status !== 'waiting'
        )
          throw new CompetitionError('ACTIVE_ROOM');
        // Validate the target first, then leave and join under the same match lock and transaction.
        await lobbyAction(active, playerId, 'leave', { leaseId: previous.leaseId }, tx, policy);
      }
      member = {
        id: playerId,
        ...(input.buildId ? { buildId: input.buildId } : {}),
        ready: false,
        seq: 0,
        state: null,
        leaseId: randomUUID(),
        seenAt: now(),
      };
      room.players.push(member);
      room.spectators = room.spectators?.filter((id) => id !== playerId);
      delete room.spectatorSeenAt![playerId];
      exposeLease = member.leaseId;
    }
    if (
      member &&
      operation === 'join' &&
      input.switchFrom &&
      room.game === 'night-overwatch' &&
      room.status === 'waiting' &&
      !member.left &&
      !exposeLease
    ) {
      // A retry after a lost switch response can reclaim the target like a regular connect.
      member.leaseId = randomUUID();
      exposeLease = member.leaseId;
    }
    if (member && operation === 'connect') {
      if (member.takenOver) throw new CompetitionError('PLAYER_DISCONNECTED');
      member.leaseId = randomUUID();
      delete member.previousLeaseId;
      exposeLease = member.leaseId;
    }
    if (
      member &&
      !member.takenOver &&
      operation !== 'leave' &&
      (operation === 'connect' || (!member.left && input.leaseId === member.leaseId))
    ) {
      member.seenAt = now();
      member.disconnected = false;
      member.left = false;
      delete member.reconnectUntil;
      // Keep the old lease only until the new lease is used, so a lost rematch reply can be retried.
      if (operation !== 'rematch') delete member.previousLeaseId;
    }
    if (operation === 'leave' && member) {
      if (
        room.game === 'night-overwatch' &&
        (room.status !== 'playing' || now() < room.startedAt!) &&
        !member.left
      ) {
        member.left = true;
        if (room.previousRoom) {
          const previousRows = await tx.execute(
            sql`select data from runtime.competition_rooms where code=${room.previousRoom} for update`,
          );
          const previous = previousRows[0]?.data as Room | undefined;
          if (previous?.rematch === room.code) {
            const departed = previous.players.find((p) => p.id === playerId);
            if (departed) departed.left = true;
            if (room.players.length === 1) delete previous.rematch;
            await tx.execute(
              sql`update runtime.competition_rooms set data=${json(previous)}::jsonb where code=${previous.code}`,
            );
          }
        }
        if (room.rematchMembers)
          room.rematchMembers = room.rematchMembers.filter((id) => id !== playerId);
        if (room.rematchMembers && room.rematchMembers.length < 2) delete room.rematchMembers;
        if (room.rematch) {
          const nextRows = await tx.execute(
            sql`select data from runtime.competition_rooms where code=${room.rematch} for update`,
          );
          const next = nextRows[0]?.data as Room | undefined;
          if (next?.status === 'waiting' && next.previousRoom === room.code) {
            next.rematchMembers = next.rematchMembers?.filter((id) => id !== playerId);
            if (next.rematchMembers && next.rematchMembers.length < 2) delete next.rematchMembers;
            next.players = next.players.filter((p) => p.id !== playerId);
            for (const player of next.players) {
              player.ready = false;
              player.state = null;
              player.seq = 0;
            }
            if (next.players.length)
              await tx.execute(
                sql`update runtime.competition_rooms set data=${json(next)}::jsonb where code=${next.code}`,
              );
            else {
              await tx.execute(sql`delete from runtime.competition_rooms where code=${next.code}`);
              delete room.rematch;
            }
          }
        }
      }
      if (room.status === 'waiting' || (room.status === 'playing' && now() < room.startedAt!)) {
        if (room.loadoutBattle && rule.progression) {
          for (const player of [...room.players].sort((a, b) => a.id.localeCompare(b.id)))
            await consumeNightLoadout(
              tx,
              player.id,
              now(),
              room.loadoutBattle,
              rule.progression,
              true,
              rules.get(room.game)?.progression,
            );
          delete room.loadoutBattle;
          delete room.loadouts;
        }
        room.players = room.players.filter((player) => player.id !== playerId);
        room.status = 'waiting';
        delete room.startedAt;
        room.deadline = now() + gameIdleMs;
        for (const player of room.players) {
          player.ready = false;
          player.state = null;
          player.seq = 0;
        }
        if (room.players.length) {
          await tx.execute(
            sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
          );
        } else await tx.execute(sql`delete from runtime.competition_rooms where code=${room.code}`);
        return { code: room.code, left: true };
      }
      if (room.status === 'playing' && room.mode === 'bot') {
        room.status = 'abandoned';
        await settleNightRoom(
          tx,
          room,
          now(),
          'abandoned',
          rule.progression,
          rules.get(room.game)?.progression,
        );
      } else if (room.status === 'playing' && !member.takenOver) {
        member.left = true;
        member.disconnected = true;
        member.reconnectUntil ??= now() + 30000;
        if (room.players.every((p) => p.left || p.takenOver)) {
          await settleNightRoom(
            tx,
            room,
            now(),
            'abandoned',
            rule.progression,
            rules.get(room.game)?.progression,
          );
          room.status = 'abandoned';
        }
      }
      if (
        room.game === 'night-overwatch' &&
        room.status !== 'playing' &&
        room.players.every((p) => p.left || p.takenOver)
      ) {
        await tx.execute(sql`delete from runtime.competition_actions where room_code=${room.code}`);
        await tx.execute(sql`delete from runtime.competition_rooms where code=${room.code}`);
        return { code: room.code, left: true };
      }
    } else if (operation === 'ready' && member) {
      if (room.status === 'waiting') {
        member.ready = input.ready ?? true;
        if (input.buildId) member.buildId = input.buildId;
        await start(room, tx, publishedNightRelease(release, policy?.nightOperations));
      } else if (room.status !== 'playing') throw new CompetitionError('MATCH_CLOSED');
      else if (input.ready === false) throw new CompetitionError('MATCH_STARTED');
    } else if (operation === 'actions' && member) {
      if (member.takenOver) throw new CompetitionError('PLAYER_DISCONNECTED');
      const actionHash = hash(json(input.action));
      const existing = await tx.execute(
        sql`select action_hash from runtime.competition_actions where room_code=${room.code} and player_id=${playerId} and seq=${input.seq}`,
      );
      if (existing.length) {
        if (existing[0]!.action_hash !== actionHash)
          throw new CompetitionError('SEQUENCE_CONFLICT');
      } else {
        if (room.status !== 'playing') throw new CompetitionError('MATCH_CLOSED');
        if (now() < room.startedAt!) throw new CompetitionError('MATCH_STARTING');
        if (input.seq !== member.seq + 1) throw new CompetitionError('SEQUENCE_CONFLICT');
        try {
          room.players[0]!.state = rule.action(
            room.players[0]!.state,
            input.action,
            now() - room.startedAt!,
            room.players.indexOf(member),
          );
        } catch {
          throw new CompetitionError('ILLEGAL_ACTION', 422);
        }
        member.seq = input.seq!;
        await tx.execute(
          sql`insert into runtime.competition_actions values(${room.code},${playerId},${input.seq},${actionHash},${now()})`,
        );
        await finish(room, tx);
      }
    } else if (operation === 'rematch' && member) {
      if (room.game === 'night-overwatch') {
        if (member.left || member.takenOver) throw new CompetitionError('NOT_A_MEMBER', 403);
        const active = await activeRoom(tx, room.game, playerId);
        if (active && active.code !== room.code) throw new CompetitionError('ACTIVE_ROOM');
        if (['finished', 'abandoned', 'expired'].includes(room.status))
          await resetNightRoom(room, tx);
        else if (room.status !== 'waiting') throw new CompetitionError('MATCH_NOT_FINISHED');
        member = room.players.find((p) => p.id === playerId)!;
        assertStart(
          room,
          publishedNightRelease(release, policy?.nightOperations),
          input.buildId ?? member.buildId,
        );
        if (input.buildId) member.buildId = input.buildId;
        member.seenAt = now();
        room.deadline = waitingDeadline(room);
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
        );
        return { ...(await view(room, playerId, tx, member.leaseId)), rematch: room.code };
      }
      if (!['finished', 'abandoned', 'expired'].includes(room.status))
        throw new CompetitionError('MATCH_NOT_FINISHED');
      if (!room.rematch) {
        if (room.game === 'night-overwatch' && (member.left || member.takenOver))
          throw new CompetitionError('NOT_A_MEMBER', 403);
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(room)}::jsonb where code=${room.code}`,
        );
        if (room.game === 'night-overwatch' && (await activeRoom(tx, room.game, playerId)))
          throw new CompetitionError('ACTIVE_ROOM');
        const next = await create(
          playerId,
          room.game,
          { mode: room.mode === 'bot' ? 'bot' : 'friend', buildId: input.buildId },
          tx,
        );
        next.visibility = room.visibility;
        next.passwordHash = room.passwordHash;
        next.passwordSalt = room.passwordSalt;
        if (room.game === 'night-overwatch') {
          next.previousRoom = room.code;
          next.rematchMembers = room.players
            .filter((p) => !p.left && !p.takenOver)
            .map((p) => p.id);
          if (next.rematchMembers.length < 2) delete next.rematchMembers;
        }
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(next)}::jsonb where code=${next.code}`,
        );
        room.rematch = next.code;
      }
      if (room.game === 'night-overwatch') {
        if (member.left || member.takenOver) throw new CompetitionError('NOT_A_MEMBER', 403);
        const rows = await tx.execute(
          sql`select data from runtime.competition_rooms where code=${room.rematch} for update`,
        );
        const next = rows[0]?.data as Room | undefined;
        if (
          !next ||
          next.previousRoom !== room.code ||
          next.deadline <= now() ||
          next.status !== 'waiting'
        )
          throw new CompetitionError('INVITATION_EXPIRED');
        const active = await activeRoom(tx, room.game, playerId);
        if (active && active.code !== next.code) throw new CompetitionError('ACTIVE_ROOM');
        assertStart(
          next,
          publishedNightRelease(release, policy?.nightOperations),
          input.buildId ?? member.buildId,
        );
        if (!next.players.some((p) => p.id === playerId)) {
          if (next.players.length >= 2) throw new CompetitionError('ROOM_FULL');
          next.players.push({
            id: playerId,
            buildId: input.buildId ?? member.buildId,
            ready: false,
            seq: 0,
            state: null,
            leaseId: randomUUID(),
            seenAt: now(),
          });
          await tx.execute(
            sql`update runtime.competition_rooms set data=${json(next)}::jsonb where code=${next.code}`,
          );
        }
      }
    }
    room.deadline = waitingDeadline(room);
    await tx.execute(
      sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
    );
    return view(room, playerId, tx, exposeLease);
  }
  async function roomAction(
    auth: PlayerAuth,
    code: string,
    operation: string,
    input: {
      seq?: number;
      action?: unknown;
      game?: string;
      role?: string;
      initiative?: string;
      password?: string;
      leaseId?: string;
      ready?: boolean;
      createdAt?: number;
      buildId?: string;
      switchFrom?: { code: string; leaseId: string };
    } = {},
  ) {
    const playerId = playerIdOf(auth);
    const outcome = await db.transaction(async (tx) => {
      const preview = await tx.execute(
        sql`select data from runtime.competition_rooms where code=${code}`,
      );
      if (!preview[0]) throw new CompetitionError('INVITATION_NOT_FOUND', 404);
      const previewRoom = preview[0].data as Room;
      const lobby =
        previewRoom.game === 'night-overwatch' ||
        ruleFor(previewRoom.game, previewRoom.version).lobby;
      const policy =
        operation !== 'leave' ||
        lobby ||
        ruleFor(previewRoom.game, previewRoom.version).turnClock ||
        [
          'skybound-odyssey',
          'cage-rescue',
          'chase-thief',
          'ashfall-front',
          'vibeJam-myself-nullrange',
          'travel-bund',
        ].includes(previewRoom.game)
          ? await gamePolicy(control, tx, previewRoom.game)
          : undefined;
      if (
        lobby ||
        rules.get(previewRoom.game)?.turnClock ||
        previewRoom.quickMatch ||
        previewRoom.mode === 'match' ||
        previewRoom.mode === 'bot'
      )
        await lockMatch(tx, previewRoom.game);
      // Community invitations, emotes and the room list lock the player before
      // reading a room. Use the same order for polling and commands.
      const lockPlayerFirst = isClubDuel(previewRoom.game) || previewRoom.game === 'tower-brake';
      if (lockPlayerFirst) await assertResourceAuth(tx, auth, previewRoom.game, now());
      const rows = await tx.execute(
        sql`select data from runtime.competition_rooms where code=${code} for update`,
      );
      if (!rows[0]) throw new CompetitionError('INVITATION_NOT_FOUND', 404);
      const room = rows[0].data as Room;
      if (!lockPlayerFirst || previewRoom.game !== room.game)
        await assertResourceAuth(tx, auth, room.game, now());
      if (policy && policy.gameId !== room.game) throw new CompetitionError('WRONG_GAME');
      if (input.game && room.game !== input.game) throw new CompetitionError('WRONG_GAME', 409);
      if (
        (room.game === courtyardGame || (room.game === nullrangeGame && input.buildId)) &&
        input.buildId !== room.version
      )
        throw new CompetitionError('RULE_VERSION_CHANGED');
      if (input.createdAt !== undefined && room.createdAt !== input.createdAt)
        throw new CompetitionError('INVITATION_NOT_FOUND', 404);
      if (room.game === 'night-overwatch') {
        if (room.status === 'expired' || expireWaiting(room, now()))
          throw new CompetitionError('INVITATION_NOT_FOUND', 404);
        const member = room.players.find((p) => p.id === playerId);
        if (operation === 'get' && ['finished', 'abandoned'].includes(room.status)) {
          if (!member && room.spectators?.includes(playerId)) {
            pruneSpectators(room);
            if (room.spectators.includes(playerId)) {
              room.spectatorSeenAt![playerId] = now();
              await tx.execute(
                sql`update runtime.competition_rooms set data=${json(room)}::jsonb where code=${code}`,
              );
            }
          }
          return view(room, playerId, tx);
        }
        if (operation === 'actions' && member) {
          if (input.leaseId !== member.leaseId) throw new CompetitionError('STALE_LEASE');
          const receipts = await tx.execute(
            sql`select action_hash from runtime.competition_actions where room_code=${code} and player_id=${playerId} and seq=${input.seq}`,
          );
          if (receipts[0]) {
            if (receipts[0].action_hash !== hash(json(input.action)))
              throw new CompetitionError('SEQUENCE_CONFLICT');
            return view(room, playerId, tx, undefined, true);
          }
        }
        if (
          ((!member && ['join', 'spectate'].includes(operation)) || operation === 'connect') &&
          clientRule(
            room.game,
            input.buildId,
            publishedNightRelease(release, policy?.nightOperations),
          ).version !== room.version
        )
          throw new CompetitionError('RULE_VERSION_CHANGED');
      }
      const rule = ruleFor(room.game, room.version);
      const invalid =
        room.version !== rule.version
          ? 'RULE_VERSION_CHANGED'
          : policy?.state === 'disabled'
            ? 'GAME_DISABLED'
            : policy && policy.killEpoch !== (room.killEpoch ?? 0)
              ? 'GAME_CANCELLED'
              : undefined;
      if (
        room.game === 'night-overwatch' &&
        room.loadoutBattle &&
        rule.progression &&
        room.status === 'playing' &&
        !room.settledAt &&
        invalid
      ) {
        if (!room.players.some((p) => p.id === playerId))
          throw new CompetitionError('NOT_A_MEMBER', 403);
        for (const member of [...room.players].sort((a, b) => a.id.localeCompare(b.id)))
          await refundNightLoadout(tx, member.id, now(), room.loadoutBattle, rule.progression);
        room.status = 'abandoned';
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(room)}::jsonb where code=${room.code}`,
        );
        return new CompetitionError(invalid);
      }
      if (room.version !== rule.version) throw new CompetitionError('RULE_VERSION_CHANGED');
      if (rule.lobby) return lobbyAction(room, playerId, operation, input, tx, policy);
      if (await expireRoom(tx, room, rule, now())) {
        if (operation !== 'get' || !room.players.some((p) => p.id === playerId))
          throw new CompetitionError('INVITATION_NOT_FOUND', 404);
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${code}`,
        );
        return view(room, playerId, tx);
      }
      const heartbeat =
        !!rule.turnClock &&
        !invalid &&
        room.status === 'playing' &&
        room.players.some((p) => p.id === playerId);
      if (heartbeat && (await updateClock(tx, room, rule, playerId)))
        return view(room, playerId, tx);
      if (operation === 'leave') {
        const seat = room.players.findIndex((p) => p.id === playerId);
        if (seat < 0) throw new CompetitionError('NOT_A_MEMBER', 403);
        if (
          room.status === 'playing' &&
          !invalid &&
          rule.duel &&
          rule.withdraw &&
          rule.withdraw(room.players[0]!.state, now() - room.startedAt!, seat)
        ) {
          room.players[seat]!.left = true;
          await finish(room, tx);
        } else if (room.status === 'waiting' || room.status === 'playing')
          room.status = 'abandoned';
        await tx.execute(
          sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${code}`,
        );
        return view(room, playerId, tx);
      }
      if (control && operation === 'actions') {
        const receipts = await tx.execute(
          sql`select action_hash from runtime.competition_actions where room_code=${code} and player_id=${playerId} and seq=${input.seq}`,
        );
        if (receipts[0]) {
          if (receipts[0].action_hash !== hash(json(input.action)))
            throw new CompetitionError('SEQUENCE_CONFLICT');
          // A retry acknowledges the old move but still renews the live seat.
          if (heartbeat)
            await tx.execute(
              sql`update runtime.competition_rooms set data=${json(room)}::jsonb where code=${code}`,
            );
          return view(room, playerId, tx);
        }
      }
      if (room.status === 'finished' && operation === 'get') return view(room, playerId, tx);
      assertGameControl(
        policy,
        room.killEpoch ?? 0,
        ['join', 'ready', 'rematch'].includes(operation),
      );
      if (policy?.state === 'draining' && room.status !== 'playing' && operation === 'get')
        return view(room, playerId, tx);
      if (room.status === 'playing' && rule.advance) {
        for (const player of rule.duel ? room.players.slice(0, 1) : room.players)
          player.state =
            rule.advance(player.state, Math.min(rule.durationMs, now() - room.startedAt!)) ??
            player.state;
        await finish(room, tx);
      }
      if (room.status === 'playing' && now() >= room.deadline) {
        if (!rule.duel)
          for (const player of room.players) {
            if (rule.result(player.state).finished) continue;
            try {
              player.state =
                rule.action(player.state, { type: 'finish' }, rule.durationMs) ?? player.state;
            } catch {
              /* This ruleset treats unfinished attempts as ineligible. */
            }
          }
        await finish(room, tx, true);
      }
      let member = room.players.find((p) => p.id === playerId);
      if (room.quickMatch && !['leave', 'get', 'actions'].includes(operation))
        throw new CompetitionError('MATCH_QUEUE_ONLY');
      if (operation === 'join' && !member) {
        if (rule.turnClock && (await activeRoom(tx, room.game, playerId, policy?.killEpoch ?? 0)))
          throw new CompetitionError('ACTIVE_ROOM');
        await password(room, input.password);
        if (room.rematchMembers && !room.rematchMembers.includes(playerId))
          throw new CompetitionError('NOT_A_MEMBER', 403);
        if (room.mode === 'match') throw new CompetitionError('MATCH_QUEUE_ONLY');
        if (room.status !== 'waiting') throw new CompetitionError('INVITATION_EXPIRED');
        if (room.players.length >= (rule.roomSize?.(room.mode) ?? 2))
          throw new CompetitionError('ROOM_FULL');
        member = {
          id: playerId,
          role: rule.roles?.find((role) => !room.players.some((player) => player.role === role)),
          ready: false,
          seq: 0,
          state: null,
        };
        room.players.push(member);
      }
      if (!member) throw new CompetitionError('NOT_A_MEMBER', 403);
      if (operation === 'ready') {
        if (room.status !== 'waiting' && room.status !== 'playing')
          throw new CompetitionError('MATCH_CLOSED');
        if (room.status === 'waiting') {
          if (room.mode === 'match') throw new CompetitionError('MATCH_QUEUE_ONLY');
          member.ready = input.ready ?? true;
          await start(room, tx);
        }
      } else if (operation === 'initiative') {
        if (room.status !== 'waiting') throw new CompetitionError('MATCH_CLOSED');
        if (room.players[0] !== member) throw new CompetitionError('HOST_ONLY', 403);
        if (
          !rule.roles ||
          !input.initiative ||
          ![...rule.roles, 'random'].includes(input.initiative)
        )
          throw new CompetitionError('INVALID_ROLE', 422);
        room.initiative = input.initiative;
        for (const player of room.players) player.ready = false;
      } else if (operation === 'role') {
        if (room.status !== 'waiting') throw new CompetitionError('MATCH_CLOSED');
        if (!input.role || !rule.roles?.includes(input.role))
          throw new CompetitionError('INVALID_ROLE', 422);
        if (member.role !== input.role) {
          const previous = member.role;
          for (const player of room.players) {
            if (player.role === input.role) player.role = previous;
            player.ready = false;
          }
          member.role = input.role;
        }
      } else if (operation === 'actions') {
        const existing = await tx.execute(
          sql`select action_hash from runtime.competition_actions where room_code=${code} and player_id=${playerId} and seq=${input.seq}`,
        );
        const actionHash = hash(json(input.action));
        if (existing.length) {
          if (existing[0]!.action_hash !== actionHash)
            throw new CompetitionError('SEQUENCE_CONFLICT');
        } else if (
          (room.game === 'ashfall-front' || room.game === 'vibeJam-myself-nullrange') &&
          room.status === 'finished' &&
          input.seq === member.seq + 1
        ) {
          // A live input can be in flight as the other seat withdraws, or the
          // authoritative clock finishes the match above. Return the final
          // view without consuming that input or rolling back settlement.
        } else {
          if (room.status !== 'playing') throw new CompetitionError('MATCH_CLOSED');
          if (input.seq !== member.seq + 1) throw new CompetitionError('SEQUENCE_CONFLICT');
          const seat = ruleSeat(rule, room, room.players.indexOf(member));
          const owner = rule.duel ? room.players[0]! : member;
          if (rule.result(owner.state, seat).finished)
            throw new CompetitionError('PLAYER_FINISHED');
          try {
            owner.state =
              rule.action(owner.state, input.action, now() - room.startedAt!, seat) ?? owner.state;
          } catch {
            throw new CompetitionError('ILLEGAL_ACTION', 422);
          }
          member.seq = input.seq;
          touchRoom(room, rule, now());
          if (rule.turnClock && !rule.result(owner.state, seat).finished)
            syncTurnClock(room, rule.turnClock, now(), playerId);
          await tx.execute(
            sql`insert into runtime.competition_actions values(${code},${playerId},${input.seq},${actionHash},${now()})`,
          );
          await finish(room, tx);
        }
      } else if (operation === 'leave') {
        if (room.status === 'waiting' || room.status === 'playing') room.status = 'abandoned';
      } else if (operation === 'rematch') {
        if (room.mode === 'match') throw new CompetitionError('MATCH_QUEUE_ONLY');
        if (!['finished', 'abandoned', 'expired'].includes(room.status))
          throw new CompetitionError('MATCH_NOT_FINISHED');
        if (!room.rematch) {
          const next = await create(
            auth,
            room.game,
            {
              mode: room.mode,
              role: member.role,
              initiative: room.initiative,
              ...(room.game === nullrangeGame || room.game === courtyardGame
                ? { buildId: room.version }
                : {}),
            },
            tx,
          );
          if (room.passwordHash) {
            next.passwordHash = room.passwordHash;
            next.passwordSalt = room.passwordSalt;
            next.visibility = 'private';
            next.rematchMembers = room.players.map((p) => p.id);
            await tx.execute(
              sql`update runtime.competition_rooms set data=${json(next)}::jsonb where code=${next.code}`,
            );
          }
          room.rematch = next.code;
        }
      }
      if (operation !== 'actions') touchRoom(room, rule, now());
      await tx.execute(
        sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${code}`,
      );
      return view(room, playerId, tx);
    });
    if (outcome instanceof CompetitionError) throw outcome;
    return outcome;
  }
  async function nightAssetsFor(auth: PlayerAuth, command?: AssetCommand) {
    let authorized = false;
    try {
      return await db.transaction(async (tx) => {
        const policy = await gamePolicy(control, tx, 'night-overwatch');
        await assertResourceAuth(tx, auth, 'night-overwatch', now());
        authorized = true;
        const rule = ruleFor('night-overwatch'),
          progression = rule.progression;
        if (!progression) throw new CompetitionError('GAME_UNAVAILABLE', 404);
        if (command) assertGameControl(policy, policy?.killEpoch, true);
        else if (rule.rankedVersion)
          await reconcileNightLoadouts(
            tx,
            playerIdOf(auth),
            now(),
            progression,
            {
              solo: [...(release?.ranked.keys() ?? [rule.rankedVersion])],
              duel: [...(release?.multiplayer.keys() ?? [rule.version])],
            },
            policy,
            release
              ? (kind, version) =>
                  (kind === 'solo'
                    ? release?.ranked.get(version)
                    : release?.multiplayer.get(version)
                  )?.progression
              : undefined,
          );
        return nightAssets(
          tx,
          playerIdOf(auth),
          now(),
          progression,
          command,
          development,
          (version) =>
            [...(release?.ranked.values() ?? []), ...(release?.multiplayer.values() ?? [])].find(
              (r) => r.progression?.version === version,
            )?.progression,
          policy?.nightOperations,
        );
      });
    } catch (error) {
      if (authorized && command && error instanceof CompetitionError)
        await db.transaction((tx) =>
          recordNightAdAudit(tx, playerIdOf(auth), now(), command.kind, error.code),
        );
      throw error;
    }
  }
  const adapters = new Map<string, DevelopmentAssetAdapter>();
  if (rules.get('night-overwatch')?.progression)
    adapters.set('night-overwatch', {
      assets: ['coins', 'xp'],
      adjust: (auth, command) =>
        nightAssetsFor(auth, {
          kind: 'dev-adjust',
          requestId: command.requestId,
          coinsDelta: command.deltas.coins ?? 0,
          xpDelta: command.deltas.xp ?? 0,
        }),
    });
  for (const [game, adapter] of developmentAdapters) {
    if (adapters.has(game)) throw new Error('Duplicate development asset adapter');
    adapters.set(game, adapter);
  }
  return {
    ...createDevelopmentAssets(development, adapters),
    release,
    async nightReleaseMetadata(auth: PlayerAuth, buildId?: string) {
      return db.transaction(async (tx) => {
        const policy = await gamePolicy(control, tx, 'night-overwatch');
        await assertResourceAuth(tx, auth, 'night-overwatch', now());
        return publishedNightRelease(release, policy?.nightOperations)?.metadata(buildId);
      });
    },
    nightAssets: nightAssetsFor,
    orchard: createOrchard(db, now, control),
    nightChat: createNightChat(db, now, control, rules.get('night-overwatch')?.version, release),
    nightPresence: createNightPresence(db, now, control),
    nightSocial: createNightSocial(db, now, control),
    nightPlayers: createNightPlayerReader(db, now),
    ...createCompetitionIdentities(db, now),
    clubs: sharedClubGames
      .filter((id) => rules.has(id))
      .map((id) => ({
        id,
        store: createClubStore(
          db,
          now,
          control,
          id,
          rules.get(id)?.version,
          rules.get(id)?.roomSize,
        ),
      })),
    gameDefinitions: () => [...rules.values()],
    ranking,
    ruleFor,
    roomAction,
    match,
    async sweepRooms() {
      await sweepIdleRooms(db, rules, now());
      if (rules.has('night-overwatch'))
        await db.execute(sql`delete from runtime.night_presence where player_id in
          (select player_id from runtime.night_presence where seen_at<=${now() - gameIdleMs}
           order by seen_at limit 500 for update skip locked)`);
      const sweepRules = new Map(
        [...rules.values(), ...(release?.multiplayer.values() ?? [])].map((rule) => [
          `${rule.id}:${rule.version}`,
          rule,
        ]),
      );
      // Old clients still play timed games while the new build is in review.
      for (const { previous } of rules.values()) {
        if (previous?.turnClock) sweepRules.set(`${previous.id}:${previous.version}`, previous);
      }
      for (const rule of sweepRules.values()) {
        if (rule.turnClock) {
          await db.transaction(async (tx) => {
            const policy = await gamePolicy(control, tx, rule.id);
            if (policy?.state === 'disabled') return;
            await lockMatch(tx, rule.id);
            const due = await tx.execute(sql`select data from runtime.competition_rooms
              where data->>'game'=${rule.id} and data->>'version'=${rule.version}
              and data->>'status'='playing'
              and coalesce((data->>'killEpoch')::bigint,0)=${policy?.killEpoch ?? 0}
              and (data->>'wakeAt')::bigint<=${now()}
              order by (data->>'wakeAt')::bigint,code limit 32 for update skip locked`);
            for (const row of due) await updateClock(tx, row.data as Room, rule);
          });
        }
        if (!rule.lobby) continue;
        await db.transaction(async (tx) => {
          const policy = await gamePolicy(control, tx, rule.id);
          if (policy?.state === 'disabled') return;
          await lockMatch(tx, rule.id);
          const rows = await tx.execute(sql`select data from runtime.competition_rooms
            where data->>'game'=${rule.id} and data->>'version'=${rule.version}
            and coalesce((data->>'killEpoch')::bigint,0)=${policy?.killEpoch ?? 0}
            and ((data->>'game'='night-overwatch' and data->>'status'='waiting'
              and (expires_at<=${now()} or expires_at=${Number.MAX_SAFE_INTEGER}))
              or (data->>'status'='playing' and exists(select 1 from jsonb_array_elements(data->'players') p
              where coalesce((p->>'takenOver')::boolean,false)=false
              and coalesce((p->>'reconnectUntil')::bigint,(p->>'seenAt')::bigint+30000)<=${now()}))
              or exists(select 1 from jsonb_array_elements_text(coalesce(data->'spectators','[]'::jsonb)) s(id)
                where coalesce((data->'spectatorSeenAt'->>s.id)::bigint,(data->>'createdAt')::bigint)<=${now() - spectatorLeaseMs}))
            order by data->>'startedAt',code limit 10 for update`);
          for (const row of rows) {
            const room = row.data as Room;
            expireWaiting(room, now());
            pruneSpectators(room);
            if (
              room.status === 'playing' &&
              room.players.some(
                (member) =>
                  !member.takenOver && now() >= (member.reconnectUntil ?? member.seenAt! + 30000),
              )
            )
              await advanceLobby(room, tx);
            await tx.execute(
              sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
            );
          }
        });
      }
    },
    async listRooms(auth: PlayerAuth, game: string, buildId?: string) {
      return db.transaction(async (tx) => {
        const policy = await gamePolicy(control, tx, game);
        const currentRelease =
          game === 'night-overwatch'
            ? publishedNightRelease(release, policy?.nightOperations)
            : release;
        const rule = clientRule(game, buildId, currentRelease);
        assertGameControl(policy, policy?.killEpoch, true);
        await lockMatch(tx, game);
        await assertResourceAuth(tx, auth, game, now());
        const rows =
          await tx.execute(sql`select data from runtime.competition_rooms where data->>'game'=${game}
          and data->>'version'=${rule.version} and data->>'visibility'='public'
          and data->>'status' in ('waiting','playing') and expires_at>${now()}
          and coalesce((data->>'killEpoch')::bigint,0)=${policy?.killEpoch ?? 0}
          order by data->>'createdAt' desc,code desc limit 50 for update`);
        const rooms = [];
        for (const row of rows) {
          const room = row.data as Room;
          if (await expireRoom(tx, room, rule, now())) continue;
          if (rule.lobby) {
            await advanceLobby(room, tx);
            await tx.execute(
              sql`update runtime.competition_rooms set data=${json(room)}::jsonb,expires_at=${roomExpiry(room)} where code=${room.code}`,
            );
          }
          if (!['waiting', 'playing'].includes(room.status)) continue;
          const profiles = await tx.execute(
            sql`select id,display_name,profile${isClubDuel(game) ? sql`,carrom_public_id` : sql``} from runtime.competition_players where id in (${sql.join(
              room.players.map((p) => sql`${p.id}::uuid`),
              sql`,`,
            )})`,
          );
          const capacity = rule.roomSize?.(room.mode) ?? 2;
          rooms.push({
            code: room.code,
            game,
            status: room.status,
            mode: room.mode,
            capacity,
            playerCount: room.players.length,
            version: room.version,
            canJoin:
              canStart(room, currentRelease, buildId) &&
              room.players.every((p) => canStart(room, currentRelease, p.buildId)) &&
              room.status === 'waiting' &&
              (!room.rematchMembers || room.rematchMembers.includes(playerIdOf(auth))) &&
              room.players.length < capacity,
            canSpectate: !!rule.lobby,
            players: room.players.map((p) => {
              const profile = profiles.find((row) => row.id === p.id);
              return {
                id: p.id,
                ...publicProfile(profile ?? { id: p.id }),
                ...(profile?.carrom_public_id
                  ? { publicId: String(profile.carrom_public_id) }
                  : {}),
                ready: p.ready,
                disconnected: !!p.disconnected,
                reconnectUntil: p.reconnectUntil,
                takenOver: !!p.takenOver,
              };
            }),
          });
        }
        return { rooms, serverNow: now() };
      });
    },
    async history(auth: PlayerAuth, game: string, cursor?: string) {
      if (game === 'ashfall-front' || game === 'vibeJam-myself-nullrange') {
        const owner = playerIdOf(auth),
          board = boardOf(ruleFor(game));
        return db.transaction(async (tx) => {
          await gamePolicy(control, tx, game);
          await assertResourceAuth(tx, auth, game, now());
          const rows =
            await tx.execute(sql`select m.created_at as played, m.data->>'rated' as rated,
            seat->'result'->>'score' as verdict, seat->'result'->>'secondary' as duration
            from runtime.competition_matches m cross join lateral jsonb_array_elements(m.data->'players') seat
            where m.board=${board} and seat->>'id'=${owner} order by m.created_at desc,m.id desc limit 30`);
          return {
            entries: rows.map((row) => ({
              when: Number(row.played),
              rated: row.rated === 'true',
              verdict: Number(row.verdict),
              time: Number(row.duration),
            })),
          };
        });
      }
      if (game !== 'night-overwatch') throw new CompetitionError('HISTORY_UNAVAILABLE', 404);
      return db.transaction(async (tx) => {
        const policy = await gamePolicy(control, tx, game);
        await lockMatch(tx, game);
        await assertResourceAuth(tx, auth, game, now());
        const own = await activeRoom(tx, game, playerIdOf(auth));
        if (own && retainedRule(rules, game, own.version, release?.multiplayer)) {
          assertGameControl(policy, own.killEpoch ?? 0);
          await advanceLobby(own, tx);
          await tx.execute(
            sql`update runtime.competition_rooms set data=${json(own)}::jsonb,expires_at=${own.deadline} where code=${own.code}`,
          );
        }
        return nightHistory(tx, playerIdOf(auth), cursor);
      });
    },
    async prepareNightBoards(auth: PlayerAuth) {
      await db.transaction(async (tx) => {
        await assertResourceAuth(tx, auth, 'night-overwatch', now());
        await backfillNightClears(tx, now());
      });
    },
    async startStreetRun(auth: PlayerAuth, config: Record<string, unknown>) {
      const playerId = playerIdOf(auth);
      return db.transaction(async (tx) => {
        const policy = await gamePolicy(control, tx, 'cops-robbers-realtime');
        assertGameControl(policy, policy?.killEpoch, true);
        await assertResourceAuth(tx, auth, 'cops-robbers-realtime', now());
        const admissionId = randomUUID();
        const data = {
          kind: 'street-admission-v1',
          playerId,
          game: 'cops-robbers-realtime',
          killEpoch: policy?.killEpoch ?? 0,
          configHash: hash(json(config)),
          expiresAt: now() + 86400_000,
        };
        await tx.execute(sql`insert into runtime.competition_matches(id,board,data,created_at)
          values(${`street-admission:${admissionId}`},${'street-admission'},${json(data)}::jsonb,${now()})`);
        return { admissionId, expiresAt: data.expiresAt };
      });
    },
    async streetRuns(
      auth: PlayerAuth,
      config: Record<string, unknown>,
      input?: unknown,
      admissionId?: string,
    ) {
      const playerId = playerIdOf(auth);
      assertGameScope(auth, 'cops-robbers-realtime');
      const rule = ruleFor('cops-robbers-realtime');
      let board: string;
      let result: { board: string; elapsedMs: number } | undefined;
      try {
        if (!rule.runBoard || !rule.verifyRun) throw new Error('unsupported');
        board = rule.runBoard(config);
      } catch {
        throw new CompetitionError('INVALID_RUN', 422);
      }
      if (input !== undefined) {
        const matchId = 'street-run:' + hash(json([playerId, config, input]));
        result = await db.transaction(async (tx) => {
          const policy = await gamePolicy(control, tx, 'cops-robbers-realtime');
          await assertResourceAuth(tx, auth, 'cops-robbers-realtime', now());
          await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${matchId}))`);
          const prior = await tx.execute(sql`select score from runtime.competition_results
            where match_id=${matchId} and player_id=${playerId}`);
          // A retry of an existing result stays read-only. A distinct, unused
          // admission for the same deterministic solution can advance tasks
          // without creating a second competitive score.
          const clubMode = config.mode;
          const clubRun =
            !!admissionId &&
            (clubMode === 'challenge' || clubMode === 'quick') &&
            config.rule === 'standard' &&
            config.role === 'cop';
          if (prior[0] && !clubRun) return { board, elapsedMs: -Number(prior[0].score) };
          let admission:
            | {
                playerId: string;
                game: string;
                killEpoch?: number;
                configHash: string;
                expiresAt: number;
                resultHash?: string;
              }
            | undefined;
          if (admissionId) {
            const rows = await tx.execute(sql`select data from runtime.competition_matches
              where id=${`street-admission:${admissionId}`} for update`);
            admission = rows[0]?.data as typeof admission;
            if (prior[0] && admission?.playerId === playerId && admission.resultHash === matchId)
              return { board, elapsedMs: -Number(prior[0].score) };
            if (
              !admission ||
              admission.playerId !== playerId ||
              admission.game !== 'cops-robbers-realtime' ||
              admission.configHash !== hash(json(config)) ||
              admission.expiresAt <= now()
            )
              throw new CompetitionError('RUN_ADMISSION_REQUIRED', 403);
            if (admission.resultHash && admission.resultHash !== matchId)
              throw new CompetitionError('SEQUENCE_CONFLICT');
          }
          // No trusted legacy start exists: after the first kill, a fresh server ticket is mandatory.
          assertGameControl(policy, admission?.killEpoch ?? 0, !admission);
          let verified: { board: string; elapsedMs: number };
          try {
            verified = rule.verifyRun!(config, input);
          } catch {
            throw new CompetitionError('INVALID_RUN', 422);
          }
          const elapsedMs = verified.elapsedMs;
          if (!prior[0]) await record(tx, matchId, board, playerId, -elapsedMs, 0);
          if (admission && clubRun) {
            await recordClubClear(
              tx,
              'cops-robbers-realtime',
              playerId,
              clubMode,
              Number(config.level),
              Math.max(1, 36000 - Math.round(elapsedMs / 10)),
              elapsedMs,
              now(),
              'street:' + admissionId,
            );
          }
          if (admission) {
            admission.resultHash = matchId;
            await tx.execute(
              sql`update runtime.competition_matches set data=${json(admission)}::jsonb where id=${`street-admission:${admissionId}`}`,
            );
          }
          return verified;
        });
      }
      const rankingResult = await ranking(board, auth, db, 'cops-robbers-realtime');
      const top = rankingResult.top.map((row) => ({
        playerId: row.playerId,
        userId: row.userId,
        name: row.name,
        nickname: row.nickname,
        avatarId: row.avatarId,
        avatarUrl: row.avatarUrl,
        region: row.region,
        profileSource: row.profileSource,
        profileUpdatedAt: row.profileUpdatedAt,
        elapsedMs: -Number(row.score),
        rank: row.rank,
      }));
      return {
        accepted: !!result,
        board,
        fastestMs: top[0]?.elapsedMs ?? null,
        top,
        personalMs: rankingResult.me ? -Number(rankingResult.me.score) : null,
      };
    },
    async create(auth: PlayerAuth, game: string, options: RoomOptions = {}) {
      if (options.mode === 'match') {
        if (options.password || options.visibility === 'private')
          throw new CompetitionError('INVALID_MODE', 422);
        return match(auth, game, options.buildId);
      }
      return db.transaction(async (tx) => {
        const room = await create(auth, game, options, tx);
        return view(
          room,
          playerIdOf(auth),
          tx,
          room.players.find((p) => p.id === playerIdOf(auth))?.leaseId,
        );
      });
    },
    async board(game: string, auth: PlayerAuth | null, version?: string) {
      assertGameScope(auth, game);
      const rule =
        game === 'carding-car'
          ? {
              id: game,
              title: '浪湾卡丁车',
              version: 'seaside-v1',
              description: '海湾三圈，双人、固定车辆及种子；合法完赛用时越短越好。',
              modes: undefined,
              roles: undefined,
            }
          : ruleFor(game, version);
      const board =
        game === 'carding-car' ? 'carding-car-seaside-v1' : `${rule.id}:${rule.version}`;
      return {
        game,
        title: rule.title,
        version: rule.version,
        description: rule.description,
        rules: rule.description,
        modes: rule.modes,
        roles: rule.roles,
        ...(await ranking(board, auth, db, game)),
      };
    },
    async kartResults(input: {
      matchId: string;
      board: string;
      entries: { playerId: string; elapsedMs: number }[];
      startedAt: number;
      finishedAt: number;
      killEpoch?: number;
    }) {
      if (
        input.board !== 'carding-car-seaside-v1' ||
        input.finishedAt < input.startedAt ||
        input.finishedAt > now() + 10_000
      )
        throw new CompetitionError('INVALID_RESULT', 422);
      return db.transaction(async (tx) => {
        const policy = await gamePolicy(control, tx, 'carding-car');
        for (const id of input.entries.map((e) => e.playerId).sort())
          await assertStoredPlayerGame(tx, id, 'carding-car', now());
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.matchId}))`);
        const existing = await tx.execute(
          sql`select data from runtime.competition_matches where id=${input.matchId}`,
        );
        if (existing.length && json(existing[0]!.data) !== json(input)) {
          // JSONB key order differs; compare canonical payload fields rather than serialization order.
          const prior = existing[0]!.data as typeof input;
          if (
            prior.board !== input.board ||
            prior.startedAt !== input.startedAt ||
            prior.finishedAt !== input.finishedAt ||
            (prior.killEpoch ?? 0) !== (input.killEpoch ?? 0) ||
            json(prior.entries.map((e) => [e.playerId, e.elapsedMs]).sort()) !==
              json(input.entries.map((e) => [e.playerId, e.elapsedMs]).sort())
          )
            throw new CompetitionError('SETTLEMENT_CONFLICT');
        }
        if (existing.length)
          return {
            accepted: true,
            rankings: await Promise.all(
              input.entries.map((e) => ranking(input.board, e.playerId, tx)),
            ),
          };
        assertGameControl(policy, input.killEpoch ?? 0);
        await tx.execute(
          sql`insert into runtime.competition_matches values(${input.matchId},${input.board},${json(input)}::jsonb,${now()}) on conflict do nothing`,
        );
        for (const entry of input.entries) {
          if (entry.elapsedMs < 1000 || entry.elapsedMs > input.finishedAt - input.startedAt + 1000)
            throw new CompetitionError('INVALID_RESULT', 422);
          await record(tx, input.matchId, input.board, entry.playerId, -entry.elapsedMs, 0);
        }
        return {
          accepted: true,
          rankings: await Promise.all(
            input.entries.map((e) => ranking(input.board, e.playerId, tx)),
          ),
        };
      });
    },
  };
}
