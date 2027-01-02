import { courtyardGame, courtyardVersion, courtyardPuzzle } from './courtyard-release.js';
import { gameBuildId } from './night-release.js';
import { flightVersion, nullrangeGame } from './nullrange-release.js';
/* eslint-disable max-lines -- Game routes share the same identity, input and version boundary. */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { nightAssetCommandSchema } from './night-assets.js';
import { CompetitionError } from './types.js';
import type { createCompetitionStore } from './store.js';
import type { createRankedRuns } from './ranked-runs.js';
import { assertGameScope, type PlayerAuth } from './auth.js';
import { basicServiceGames } from './service-games.js';

const gameId = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/);
const roomCode = z.string().regex(/^(?:[0-9]{6}|[A-F0-9]{12})$/);
const gameParams = (params: unknown) => z.object({ game: gameId }).parse(params);
const runParams = (params: unknown) => z.object({ game: gameId, id: z.uuid() }).parse(params);
const build = (game: string, headers: Record<string, unknown>) =>
  game === 'night-overwatch'
    ? gameBuildId.optional().parse(headers['x-game-build'])
    : (courtyardVersion(game, headers['x-game-build']) ??
      flightVersion(game, headers['x-game-build']));
const frame = z
  .object({ ticks: z.number().int().min(0).max(2400), input: z.record(z.string(), z.unknown()) })
  .strict();

/** Shared gateway boundary: only the registered game adapter owns rules or simulation. */
export function registerGameRoutes(
  routes: FastifyInstance,
  store: ReturnType<typeof createCompetitionStore>,
  ranked: ReturnType<typeof createRankedRuns>,
  player: (authorization: string | undefined) => Promise<PlayerAuth>,
) {
  routes.post(
    '/games/:game/development/assets',
    { bodyLimit: 4096, config: { rateLimit: { max: 120, timeWindow: '1 minute' } } },
    async (request) => {
      const { game } = gameParams(request.params);
      return store.adjustDevelopmentAssets(
        await player(request.headers.authorization),
        game,
        request.body,
      );
    },
  );
  routes.get('/games/night-overwatch/assets', async (request) =>
    store.nightAssets(await player(request.headers.authorization)),
  );
  routes.post('/games/night-overwatch/presence', { bodyLimit: 128 }, async (request) => {
    const input = z
      .object({
        cursor: z.uuid().optional(),
        activity: z.enum(['available', 'playing']).optional(),
      })
      .strict()
      .parse(request.body);
    definition('night-overwatch');
    return store.nightPresence(
      await player(request.headers.authorization),
      input.cursor,
      input.activity,
    );
  });
  routes.get('/games/night-overwatch/social', async (request) =>
    store.nightSocial.list(await player(request.headers.authorization)),
  );
  routes.post('/games/night-overwatch/social', { bodyLimit: 512 }, async (request) =>
    store.nightSocial.act(await player(request.headers.authorization), request.body),
  );
  routes.get('/games/night-overwatch/chat', async (request, reply) => {
    const input = z
      .object({
        cursor: z
          .string()
          .regex(/^[a-f0-9]{64}$/)
          .optional(),
        waitMs: z.coerce.number().int().min(0).max(5000).default(0),
        direct: z.literal('1').optional(),
        peer: z.uuid().optional(),
        before: z
          .string()
          .regex(/^[1-9][0-9]{0,18}$/)
          .refine((v) => BigInt(v) <= 9223372036854775807n)
          .optional(),
      })
      .strict()
      .parse(request.query);
    if (input.peer) {
      if (!input.direct || input.cursor || input.waitMs)
        throw new CompetitionError('INVALID_INPUT', 422);
      return store.nightChat.history(
        await player(request.headers.authorization),
        input.peer,
        input.before,
        build('night-overwatch', request.headers),
      );
    }
    if (input.before) throw new CompetitionError('INVALID_INPUT', 422);
    return store.nightChat.list(
      await player(request.headers.authorization),
      input.cursor,
      input.waitMs,
      () => reply.raw.destroyed,
      build('night-overwatch', request.headers),
      input.direct === '1',
    );
  });
  routes.post('/games/night-overwatch/chat', { bodyLimit: 2048 }, async (request) =>
    store.nightChat.send(
      await player(request.headers.authorization),
      request.body,
      build('night-overwatch', request.headers),
      z
        .object({ direct: z.literal('1').optional() })
        .strict()
        .parse(request.query).direct === '1',
    ),
  );
  routes.post('/games/night-overwatch/chat/report', { bodyLimit: 1024 }, async (request) =>
    store.nightChat.report(await player(request.headers.authorization), request.body),
  );
  routes.post(
    '/games/night-overwatch/assets',
    { bodyLimit: 4096, config: { rateLimit: { max: 120, timeWindow: '1 minute' } } },
    async (request) =>
      store.nightAssets(
        await player(request.headers.authorization),
        nightAssetCommandSchema.parse(request.body),
      ),
  );
  function definition(game: string) {
    const solo = ranked.rules.get(game);
    const multiplayer = store.gameDefinitions().find((rule) => rule.id === game);
    const basic = Object.hasOwn(basicServiceGames, game) ? basicServiceGames[game] : undefined;
    if (!solo && !multiplayer && !basic) throw new CompetitionError('GAME_UNAVAILABLE', 404);
    const boards = [
      ...(solo?.boards ?? []),
      ...(multiplayer && !multiplayer.unrated
        ? [
            {
              id: 'versus',
              title: '好友对战榜',
              guestAllowed: true,
              description: multiplayer.description,
              scoreUnit: '分',
              secondaryUnit: 'rule-defined',
            },
          ]
        : []),
    ];
    if (new Set(boards.map((board) => board.id)).size !== boards.length)
      throw new CompetitionError('BOARD_CONFIGURATION_CONFLICT', 500);
    return {
      game,
      title: solo?.title ?? multiplayer?.title ?? basic,
      version: solo?.version ?? multiplayer?.version ?? 'identity-v1',
      versions: { ranked: solo?.version ?? null, multiplayer: multiplayer?.version ?? null },
      capabilities: {
        ...(multiplayer?.progression ? { progression: true } : {}),
        identity: true,
        ...(store.clubs?.some((club) => club.id === game)
          ? { chat: true, presence: true, social: true, wallet: true, lobby: true, match: true }
          : {}),
        leaderboards: boards.length > 0,
        multiplayer: !!multiplayer,
        ...(multiplayer?.lobby ? { lobby: true, history: true } : {}),
        ...(game === 'night-overwatch' && multiplayer
          ? { chat: true, presence: true, social: true }
          : {}),
      },
      boards,
      developmentAssets: store.developmentAssetCapabilities?.(game) ?? {
        enabled: false,
        assets: [],
      },
    };
  }
  routes.get('/games/:game', async (request) => {
    const { game } = gameParams(request.params);
    const auth = await player(request.headers.authorization);
    assertGameScope(auth, game);
    const flight = flightVersion(game, request.headers['x-game-build']);
    const yard = courtyardVersion(game, request.headers['x-game-build']);
    return {
      ...definition(game),
      ...(yard
        ? {
            version: courtyardPuzzle(yard),
            versions: { ranked: courtyardPuzzle(yard), multiplayer: yard },
          }
        : {}),
      ...(flight
        ? {
            version: flight,
            versions: {
              ranked: ranked.boardFor(game, 'campaign', flight).rule.version,
              multiplayer: store.ruleFor(game, flight).version,
            },
          }
        : {}),
      ...(game === 'night-overwatch'
        ? await store.nightReleaseMetadata(auth, build(game, request.headers))
        : {}),
      identity: await store.identityDetails(auth),
    };
  });
  routes.get('/games/:game/leaderboards/:board', async (request) => {
    const { game, board } = z.object({ game: gameId, board: gameId }).parse(request.params);
    const playerId = await player(request.headers.authorization);
    assertGameScope(playerId, game);
    definition(game);
    const flight = flightVersion(game, request.headers['x-game-build']);
    const yard = courtyardVersion(game, request.headers['x-game-build']);
    if (ranked.rules.get(game)?.boards.some((item) => item.id === board)) {
      if (game === 'night-overwatch') await store.prepareNightBoards(playerId);
      const {
        key,
        rule,
        definition: boardDefinition,
      } = ranked.boardFor(game, board, yard ? courtyardPuzzle(yard) : flight);
      const query = z
        .object({
          ruleVersion: z
            .enum([
              'night-records-v1',
              'night-growth-v1',
              'night-campaign-v2',
              'night-campaign-v3',
              'night-campaign-v4',
            ])
            .optional(),
        })
        .strict()
        .parse(request.query);
      const boardKey =
        game === 'night-overwatch' && board.startsWith('level-') && query.ruleVersion
          ? `night-overwatch:${board}:${query.ruleVersion}`
          : key;
      return {
        game,
        boardType: board,
        version: rule.version,
        ...(game === 'night-overwatch' && board.startsWith('level-')
          ? {
              ruleVersion: boardKey.split(':').at(-1),
              historyVersions: ['night-records-v1', 'night-growth-v1', 'night-campaign-v2'],
            }
          : {}),
        ...boardDefinition,
        ...(await store.ranking(boardKey, playerId)),
      };
    }
    if (!definition(game).boards.some((item) => item.id === board))
      throw new CompetitionError('BOARD_UNAVAILABLE', 404);
    const versus = await store.board(game, playerId, yard ?? flight);
    return { ...versus, boardType: board };
  });
  routes.post(
    '/games/:game/runs',
    { bodyLimit: 2048, config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    async (request) => {
      const { game } = gameParams(request.params);
      const { board, levelId, version, requestId, offline } = z
        .object({
          board: gameId,
          levelId: z.string().max(100).optional(),
          version: z.string().max(100).optional(),
          requestId: z.uuid().optional(),
          offline: z
            .object({
              loadout: z
                .object({
                  version: z.string().max(100),
                  level: z.number().int().min(1).max(50),
                  effects: z.array(z.string().max(40)).max(4),
                  skipped: z.array(z.string().max(100)).max(8),
                })
                .strict(),
            })
            .strict()
            .optional(),
        })
        .strict()
        .parse(request.body);
      return ranked.create(
        await player(request.headers.authorization),
        game,
        board,
        levelId,
        version,
        requestId,
        offline,
        build(game, request.headers),
      );
    },
  );
  routes.get('/games/:game/runs/:id', async (request) => {
    const { game, id } = runParams(request.params);
    return ranked.get(await player(request.headers.authorization), game, id);
  });
  routes.post('/games/:game/runs/:id/resume', { bodyLimit: 1024 }, async (request) => {
    const { game, id } = runParams(request.params);
    z.object({}).strict().parse(request.body);
    return ranked.resume(await player(request.headers.authorization), game, id);
  });
  routes.post('/games/:game/runs/:id/cancel', { bodyLimit: 1024 }, async (request) => {
    const { game, id } = runParams(request.params);
    z.object({}).strict().parse(request.body);
    if (
      game !== 'night-overwatch' &&
      game !== 'skybound-odyssey' &&
      game !== 'chase-thief' &&
      game !== 'ashfall-front' &&
      game !== 'vibeJam-myself-nullrange' &&
      game !== 'travel-bund'
    )
      throw new CompetitionError('INVALID_INPUT', 422);
    return ranked.cancel(await player(request.headers.authorization), game, id);
  });
  routes.post('/games/:game/runs/:id/actions', { bodyLimit: 160000 }, async (request) => {
    const { game, id } = runParams(request.params);
    const input = z
      .object({
        seq: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
        frames: z.array(frame).min(1).max(1200),
      })
      .strict()
      .parse(request.body);
    return ranked.actions(await player(request.headers.authorization), game, id, input);
  });
  routes.post('/games/:game/runs/:id/finish', { bodyLimit: 1024 }, async (request) => {
    const { game, id } = runParams(request.params);
    const { seq } = z
      .object({ seq: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER) })
      .strict()
      .parse(request.body);
    return ranked.finish(await player(request.headers.authorization), game, id, seq);
  });
  const multiplayerGame = (params: unknown) => {
    const { game } = gameParams(params);
    if (!definition(game).capabilities.multiplayer)
      throw new CompetitionError('MULTIPLAYER_UNAVAILABLE', 404);
    return game;
  };
  routes.get('/games/:game/rooms', async (request) => {
    const game = multiplayerGame(request.params);
    return store.listRooms(
      await player(request.headers.authorization),
      game,
      build(game, request.headers),
    );
  });
  routes.get('/games/:game/history', async (request) => {
    const game = multiplayerGame(request.params);
    const { cursor } = z
      .object({ cursor: z.string().max(200).optional() })
      .strict()
      .parse(request.query);
    return store.history(await player(request.headers.authorization), game, cursor);
  });
  routes.post('/games/:game/match', { bodyLimit: 1024 }, async (request) => {
    const game = multiplayerGame(request.params);
    if (
      [
        'skybound-odyssey',
        'chase-thief',
        'ashfall-front',
        'vibeJam-myself-nullrange',
        'travel-bund',
      ].includes(game)
    ) {
      const queue = z
        .object({
          mode: z.string().min(1).max(40),
          version: z.string().min(1).max(100),
          recover: z.literal(true).optional(),
        })
        .strict()
        .parse(request.body);
      return store.match(
        await player(request.headers.authorization),
        game,
        build(game, request.headers),
        queue,
      );
    }
    z.object({})
      .strict()
      .parse(request.body ?? {});
    return store.match(
      await player(request.headers.authorization),
      game,
      build(game, request.headers),
    );
  });
  routes.post(
    '/games/:game/rooms',
    { bodyLimit: 2048, config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    async (request) => {
      const game = multiplayerGame(request.params);
      const input = z
        .object({
          mode: z.string().max(40).optional(),
          role: z.string().max(40).optional(),
          initiative: z.string().max(40).optional(),
          visibility: z.enum(['public', 'private']).optional(),
          password: z.string().min(4).max(64).optional(),
        })
        .strict()
        .parse(request.body ?? {});
      if (
        [
          'skybound-odyssey',
          'chase-thief',
          'ashfall-front',
          'vibeJam-myself-nullrange',
          'travel-bund',
        ].includes(game) &&
        input.mode === 'match'
      )
        throw new CompetitionError('INVALID_MODE', 422);
      return store.create(await player(request.headers.authorization), game, {
        ...input,
        buildId: build(game, request.headers),
      });
    },
  );
  routes.post(
    '/games/:game/rooms/join',
    { bodyLimit: 1024, config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    async (request) => {
      const game = multiplayerGame(request.params);
      const { code, password, createdAt, switchFrom } = z
        .object({
          code: roomCode,
          password: z.string().max(64).optional(),
          createdAt: z.number().int().positive().optional(),
          switchFrom: z.object({ code: roomCode, leaseId: z.uuid() }).strict().optional(),
        })
        .strict()
        .refine(
          (input) => !input.switchFrom || (input.createdAt && input.switchFrom.code !== input.code),
        )
        .parse(request.body);
      return store.roomAction(await player(request.headers.authorization), code, 'join', {
        game,
        password,
        createdAt,
        switchFrom,
        buildId: build(game, request.headers),
      });
    },
  );
  routes.get('/games/:game/rooms/:code', async (request) => {
    const game = multiplayerGame(request.params);
    const { code } = z.object({ code: roomCode }).parse(request.params);
    const { leaseId } = z.object({ leaseId: z.uuid().optional() }).strict().parse(request.query);
    return store.roomAction(await player(request.headers.authorization), code, 'get', {
      game,
      leaseId,
      buildId:
        courtyardVersion(game, request.headers['x-game-build']) ??
        flightVersion(game, request.headers['x-game-build']),
    });
  });
  for (const operation of [
    'ready',
    'leave',
    'rematch',
    'actions',
    'role',
    'initiative',
    'spectate',
    'connect',
  ]) {
    routes.post(
      `/games/:game/rooms/:code/${operation}`,
      {
        bodyLimit: 8192,
        ...(operation === 'spectate'
          ? { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }
          : {}),
      },
      async (request) => {
        const game = multiplayerGame(request.params);
        const { code } = z.object({ code: roomCode }).parse(request.params);
        const input =
          operation === 'actions'
            ? z
                .object({
                  seq: z.number().int().positive().max(100000),
                  action: z.record(z.string(), z.unknown()),
                  leaseId: z.uuid().optional(),
                })
                .strict()
                .parse(request.body)
            : operation === 'ready'
              ? z
                  .object({ leaseId: z.uuid().optional(), ready: z.boolean().optional() })
                  .strict()
                  .parse(request.body ?? {})
              : operation === 'role'
                ? z
                    .object({ role: z.string().max(40) })
                    .strict()
                    .parse(request.body)
                : operation === 'initiative'
                  ? z
                      .object({ initiative: z.string().max(40) })
                      .strict()
                      .parse(request.body)
                  : operation === 'spectate'
                    ? z
                        .object({ password: z.string().max(64).optional() })
                        .strict()
                        .parse(request.body ?? {})
                    : z
                        .object({ leaseId: z.uuid().optional() })
                        .strict()
                        .parse(request.body ?? {});
        if (
          'action' in input &&
          input.action &&
          typeof input.action === 'object' &&
          Object.keys(input.action).some((key) =>
            ['score', 'elapsed', 'elapsedMs', 'moves', 'playerId'].includes(key),
          )
        )
          throw new CompetitionError('ILLEGAL_ACTION', 422);
        return store.roomAction(await player(request.headers.authorization), code, operation, {
          ...input,
          game,
          ...(game === nullrangeGame ||
          game === courtyardGame ||
          operation === 'spectate' ||
          operation === 'rematch' ||
          operation === 'connect' ||
          operation === 'ready'
            ? { buildId: build(game, request.headers) }
            : {}),
        });
      },
    );
  }
}
