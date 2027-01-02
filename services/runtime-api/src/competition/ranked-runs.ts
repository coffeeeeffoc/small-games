/* eslint-disable max-lines -- Ranked lifecycle keeps owner, receipt, and rule gates together. */
import { gameIdleMs } from './inactivity.js';
import { retainedRule, type NightRelease } from './night-release.js';
import { courtyardGame, courtyardPuzzle } from './courtyard-release.js';
import { nullrangeGame } from './nullrange-release.js';
import { createHash, randomInt, randomUUID } from 'node:crypto';
import { CompetitionError } from './types.js';
import { assertGameScope, playerIdOf, type PlayerAuth } from './auth.js';
import type {
  Frame,
  RankedRule,
  RankedRun,
  RunRepository,
  RunView,
  Settlement,
} from './ranked-types.js';
const lifetime = 24 * 60 * 60 * 1000;
export function rankedRunDeadline(run: Pick<RankedRun, 'createdAt' | 'expiresAt'>) {
  return Number.isSafeInteger(run.createdAt) && Number.isSafeInteger(run.expiresAt)
    ? Math.min(run.expiresAt, run.createdAt + lifetime)
    : 0;
}
// Archival/replay limits stay independent of the much shorter online window.
function playDeadline(run: RankedRun) {
  const cap = rankedRunDeadline(run);
  if (run.offline || run.status !== 'active') return cap;
  const last = run.lastActionAt ?? run.createdAt;
  return Number.isSafeInteger(last) ? Math.min(cap, last + gameIdleMs) : 0;
}
const view = (run: RankedRun, at?: number): RunView => ({
  ...(run.loadout ? { loadout: run.loadout } : {}),
  // Retained terminal runs keep their settlement but no longer have a replay.
  ...(run.game === 'skybound-odyssey' && run.state != null
    ? { stats: (run.state as { run: { stats: Record<string, unknown> } }).run.stats }
    : {}),
  id: run.id,
  game: run.game,
  board: run.board,
  version: run.version,
  seed: run.seed,
  levelId: run.levelId,
  seq: run.seq,
  status: at !== undefined && playDeadline(run) <= at ? 'finished' : run.status,
  stepHz: 120,
  expiresAt: playDeadline(run),
});
// Canonical object key order makes retries independent of JSON property ordering.
const canonical = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(canonical)
    : value && typeof value === 'object'
      ? Object.fromEntries(
          Object.entries(value)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, item]) => [key, canonical(item)]),
        )
      : value;
export function createRankedRuns(
  repository: RunRepository,
  rules: Map<string, RankedRule>,
  identity: (playerId: string) => Promise<{ authenticated: boolean }>,
  now = Date.now,
  release?: NightRelease,
) {
  const ruleFor = (game: string, version?: string) => {
    const rule = retainedRule(rules, game, version, release?.ranked);
    if (!rules.has(game)) throw new CompetitionError('GAME_UNAVAILABLE', 404);
    if (!rule && version !== undefined) throw new CompetitionError('RULE_VERSION_CHANGED');
    if (!rule) throw new CompetitionError('GAME_UNAVAILABLE', 404);
    return rule;
  };
  const boardFor = (game: string, board: string, version?: string) => {
    const rule = ruleFor(game, version);
    const definition = rule.boards.find((item) => item.id === board);
    if (!definition) throw new CompetitionError('BOARD_UNAVAILABLE', 404);
    return {
      rule,
      definition,
      key: rule.boardKey?.(board) ?? `${game}:${board}:${rule.boardVersion ?? rule.version}`,
    };
  };
  function assertOwner(run: RankedRun, playerId: string, game: string) {
    if (run.playerId !== playerId) throw new CompetitionError('NOT_A_MEMBER', 403);
    if (run.game !== game) throw new CompetitionError('WRONG_GAME', 409);
  }
  function assertActive(run: RankedRun) {
    if (run.status !== 'active') throw new CompetitionError('RUN_FINISHED');
    if (playDeadline(run) <= now()) throw new CompetitionError('RUN_EXPIRED');
    ruleFor(run.game, run.version);
  }
  return {
    rules,
    release,
    boardFor,
    async create(
      auth: PlayerAuth,
      game: string,
      board: string,
      levelId?: string,
      version?: string,
      requestId?: string,
      offline?: { loadout: unknown },
      buildId?: string,
    ) {
      assertGameScope(auth, game);
      if (offline && (game !== 'night-overwatch' || !requestId))
        throw new CompetitionError('INVALID_INPUT', 422);
      const playerId = playerIdOf(auth);
      if (
        requestId !== undefined &&
        (game !== 'night-overwatch' ||
          !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(requestId))
      )
        throw new CompetitionError('INVALID_INPUT', 422);
      const seed = randomInt(0x7fffffff);
      let id: string = randomUUID();
      if (requestId) {
        const bytes = createHash('sha256')
          .update(JSON.stringify([playerId, game, requestId.toLowerCase()]))
          .digest()
          .subarray(0, 16);
        bytes[6] = (bytes[6]! & 15) | 64;
        bytes[8] = (bytes[8]! & 63) | 128;
        const hex = bytes.toString('hex');
        id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      }
      const createdAt = now();
      const run: RankedRun = {
        kind: 'ranked-run-v1',
        id,
        playerId,
        game,
        board,
        boardKey: '',
        levelId,
        seed,
        version: version ?? '',
        seq: 0,
        ticks: 0,
        state: null,
        createdAt,
        expiresAt: createdAt + lifetime,
        status: 'active',
        // The repository replaces this claim with a snapshot verified against owned permanent gear.
        ...(offline
          ? {
              offline: true,
              loadoutStarted: true,
              loadout: offline.loadout as RankedRun['loadout'],
            }
          : {}),
      };
      const stored = await repository.create(run, auth, async (currentRelease = release) => {
        if (!rules.has(game)) throw new CompetitionError('GAME_UNAVAILABLE', 404);
        if (
          !version ||
          (game === nullrangeGame && buildId && version !== buildId) ||
          (game === courtyardGame && buildId && version !== courtyardPuzzle(buildId))
        )
          throw new CompetitionError('RULE_VERSION_CHANGED');
        const { rule, definition, key } = boardFor(game, board, version);
        if (game === 'night-overwatch') currentRelease?.assertStart('ranked', version, buildId);
        if (!definition.guestAllowed && !(await identity(playerId)).authenticated)
          throw new CompetitionError('LOGIN_REQUIRED', 403);
        try {
          run.state = rule.create(board, seed, levelId);
        } catch {
          throw new CompetitionError('INVALID_LEVEL', 422);
        }
        run.boardKey = key;
      });
      if (
        stored.kind !== run.kind ||
        stored.id !== run.id ||
        stored.playerId !== playerId ||
        stored.game !== game ||
        stored.board !== board ||
        stored.levelId !== levelId ||
        stored.version !== version ||
        !!stored.offline !== !!offline
      )
        throw new CompetitionError('REQUEST_ID_CONFLICT');
      return view(stored, now());
    },
    get(auth: PlayerAuth, game: string, id: string) {
      const playerId = playerIdOf(auth);
      assertGameScope(auth, game);
      return repository.mutate(
        id,
        async ({ run, assertControl }) => {
          assertOwner(run, playerId, game);
          if (!run.settlement && run.status === 'active') await assertControl?.();
          return { ...view(run, now()), settlement: run.settlement ?? null };
        },
        auth,
      );
    },
    async resume(auth: PlayerAuth, game: string, id: string) {
      assertGameScope(auth, game);
      if (game !== 'night-overwatch') throw new CompetitionError('INVALID_INPUT', 422);
      const playerId = playerIdOf(auth);
      return repository.mutate(
        id,
        async ({ run, assertControl }) => {
          assertOwner(run, playerId, game);
          if (!run.settlement && run.status === 'active') {
            await assertControl?.();
            assertActive(run);
          }
          return { ...view(run, now()), settlement: run.settlement ?? null };
        },
        auth,
      );
    },
    actions(auth: PlayerAuth, game: string, id: string, input: { seq: number; frames: Frame[] }) {
      const playerId = playerIdOf(auth);
      assertGameScope(auth, game);
      return repository.mutate(
        id,
        async (tx) => {
          const run = tx.run;
          assertOwner(run, playerId, game);
          // A replay of a receipt must not appear to reopen an expired attempt.
          if (!run.settlement && playDeadline(run) <= now())
            throw new CompetitionError('RUN_EXPIRED');
          if (!run.settlement && run.status === 'finished')
            throw new CompetitionError('RUN_FINISHED');
          const hash = createHash('sha256')
            .update(JSON.stringify(canonical(input)))
            .digest('hex');
          const existing = await tx.receipt(input.seq);
          if (existing) {
            if (existing.hash !== hash) throw new CompetitionError('SEQUENCE_CONFLICT');
            return existing.response;
          }
          await tx.assertControl?.();
          assertActive(run);
          if (input.seq !== run.seq + 1) throw new CompetitionError('SEQUENCE_CONFLICT');
          const ticks = input.frames.reduce((sum, frame) => sum + frame.ticks, 0);
          if (
            !input.frames.length ||
            input.frames.length > 1200 ||
            ticks > 2400 ||
            input.frames.some((frame) => !Number.isSafeInteger(frame.ticks) || frame.ticks < 0)
          )
            throw new CompetitionError('INVALID_INPUT', 422);
          // Offline input arrives after play; it is replay-verified but never a fastest time.
          if (!run.offline && ((run.ticks + ticks) * 1000) / 120 > now() - run.createdAt + 2000)
            throw new CompetitionError('RUN_AHEAD_OF_TIME', 422);
          try {
            run.state = ruleFor(game, run.version).apply(run.state, input.frames);
          } catch {
            throw new CompetitionError('ILLEGAL_ACTION', 422);
          }
          run.seq = input.seq;
          if (ticks > 0) await tx.consumeLoadout?.();
          run.ticks += ticks;
          if (!run.offline) run.lastActionAt = now();
          const response = view(run);
          await tx.saveReceipt(input.seq, { hash, response });
          return response;
        },
        auth,
      );
    },
    finish(auth: PlayerAuth, game: string, id: string, seq: number) {
      const playerId = playerIdOf(auth);
      assertGameScope(auth, game);
      return repository.mutate(
        id,
        async (tx) => {
          const run = tx.run;
          assertOwner(run, playerId, game);
          if (seq !== run.seq) throw new CompetitionError('SEQUENCE_CONFLICT');
          if (run.settlement) return run.settlement;
          await tx.assertControl?.();
          assertActive(run);
          const result = ruleFor(game, run.version).result(run.state);
          if (run.offline) result.fastestEligible = false;
          if (
            !Number.isSafeInteger(result.score) ||
            result.score < 0 ||
            !Number.isSafeInteger(result.secondary) ||
            result.secondary < 0
          )
            throw new CompetitionError('INVALID_RESULT', 422);
          const accepted = result.eligible && result.complete && result.score > 0;
          const settlement: Settlement = {
            ...result,
            accepted,
            runId: id,
            reason: accepted ? null : 'INCOMPLETE_OR_PRACTICE',
            ...(run.offline ? { offline: true } : {}),
          };
          if (accepted) await tx.record(settlement);
          await tx.reward?.(settlement);
          if (!run.loadoutStarted) await tx.releaseLoadout?.();
          run.status = 'finished';
          run.settlement = settlement;
          return settlement;
        },
        auth,
      );
    },
    cancel(auth: PlayerAuth, game: string, id: string) {
      assertGameScope(auth, game);
      return repository.mutate(
        id,
        async (tx) => {
          assertOwner(tx.run, playerIdOf(auth), game);
          if (tx.run.settlement) return tx.run.settlement;
          if (game === 'night-overwatch') ruleFor(game, tx.run.version);
          await tx.releaseLoadout?.();
          tx.run.status = 'finished';
          return view(tx.run);
        },
        auth,
      );
    },
    /** Trusted maintenance only: no HTTP route; recheck inside the repository row lock. */
    retireExpired(owner: string, game: string, id: string, sweepIdle = false) {
      return repository.mutate(
        id,
        async (tx) => {
          assertOwner(tx.run, owner, game);
          if (tx.run.status !== 'active' || tx.run.settlement)
            return { ...view(tx.run), settlement: tx.run.settlement ?? null };
          await tx.assertControl?.();
          const current = rules.get(game);
          if (!current) throw new CompetitionError('WRONG_GAME');
          if (
            game === 'night-overwatch' &&
            !retainedRule(rules, game, tx.run.version, release?.ranked)
          )
            throw new CompetitionError('RULE_VERSION_CHANGED');
          const expired = playDeadline(tx.run) <= now();
          if (sweepIdle && (!expired || !(await tx.idle?.())))
            return { ...view(tx.run), settlement: null };
          if (expired || !retainedRule(rules, game, tx.run.version, release?.ranked)) {
            if (!tx.run.loadoutStarted) await tx.releaseLoadout?.();
            tx.run.expiresAt = playDeadline(tx.run);
            tx.run.status = 'finished';
          }
          return { ...view(tx.run), settlement: tx.run.settlement ?? null };
        },
        owner,
        sweepIdle ? 'idle' : undefined,
      );
    },
  };
}
