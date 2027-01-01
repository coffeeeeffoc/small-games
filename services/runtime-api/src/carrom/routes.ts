import { emoteSchema, roomCodeSchema as code } from './club-input.js';
import { carromModes } from './types.js';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { createCarromStore } from './store.js';
import type { PlayerAuth } from '../competition/auth.js';

const password = z.string().trim().min(4).max(16).optional();
const join = z.union([
  z.object({ code, password }).strict(),
  z.object({ random: z.literal(true) }).strict(),
]);
const clientRules = (query: unknown) =>
  (query as { rules?: string } | null)?.rules === '2' ? 2 : 1;
const revision = z.number().int().positive();
const settings = z
  .object({
    mode: z.enum(carromModes).optional(),
    board: z.enum(['ordinary', 'level', 'random']).optional(),
    levelId: z.string().max(50).nullable().optional(),
    maxPlayers: z.number().int().min(2).max(4).optional(),
  })
  .strict();
const creation = settings.extend({ password, inviteOnly: z.boolean().optional() });
const shot = z
  .object({
    position: z.number().min(235).max(765),
    dx: z.number().min(-2000).max(2000),
    dy: z.number().min(-2000).max(2000),
    power: z.number().min(0.025).max(1),
  })
  .strict()
  .refine((value) => Math.hypot(value.dx, value.dy) >= 0.001);
const operations = {
  settings: z.object({ revision, settings }).strict(),
  ready: z.object({ revision, ready: z.boolean() }).strict(),
  start: z.object({ revision }).strict(),
  rematch: z.object({ revision }).strict(),
  leave: z.object({}).strict(),
  shoot: z
    .object({
      round: z.number().int().positive(),
      expectedTurnNumber: z.number().int().positive(),
      seq: z.number().int().positive().max(1_000_000),
      shot,
    })
    .strict(),
};
export function registerCarromRoutes(
  routes: FastifyInstance,
  store: Pick<ReturnType<typeof createCarromStore>, 'action' | 'create'>,
  player: (authorization: string | undefined) => Promise<PlayerAuth>,
) {
  routes.post(
    '/carrom/rooms',
    { bodyLimit: 2048, config: { rateLimit: { max: 12, timeWindow: '1 minute' } } },
    async (request) =>
      store.create(
        await player(request.headers.authorization),
        creation.parse(request.body),
        clientRules(request.query),
      ),
  );
  routes.post(
    '/carrom/rooms/join',
    { bodyLimit: 1024, config: { rateLimit: { max: 30, timeWindow: '1 minute' } } },
    async (request) => {
      const input = join.parse(request.body);
      return store.action(
        await player(request.headers.authorization),
        'code' in input ? input.code : null,
        'join',
        {
          password: 'password' in input ? input.password : undefined,
          rulesRevision: clientRules(request.query),
        },
      );
    },
  );
  routes.get('/carrom/rooms/:code', async (request) =>
    store.action(
      await player(request.headers.authorization),
      code.parse((request.params as { code: string }).code),
      'get',
      { rulesRevision: clientRules(request.query) },
    ),
  );
  for (const [operation, schema] of Object.entries(operations)) {
    routes.post(`/carrom/rooms/:code/${operation}`, { bodyLimit: 2048 }, async (request) =>
      store.action(
        await player(request.headers.authorization),
        code.parse((request.params as { code: string }).code),
        operation,
        { ...schema.parse(request.body), rulesRevision: clientRules(request.query) },
      ),
    );
  }
}

export function registerClubRoutes(
  routes: FastifyInstance,
  store: ReturnType<typeof createCarromStore>['club'],
  player: (authorization: string | undefined) => Promise<PlayerAuth>,
  prefix = '/carrom/club',
) {
  if (prefix !== '/carrom/club')
    routes.get(`${prefix}/rankings`, async (request) =>
      store.board(
        await player(request.headers.authorization),
        request.query,
        request.headers['x-game-build'],
      ),
    );
  routes.get(`${prefix}`, async (request) =>
    store.lobby(await player(request.headers.authorization), request.headers['x-game-build']),
  );
  const options = { bodyLimit: 2048, config: { rateLimit: { max: 30, timeWindow: '1 minute' } } };
  routes.post(`${prefix}/presence`, options, async (request) =>
    store.presence(await player(request.headers.authorization)),
  );
  const params = z.object({ code });
  routes.get(`${prefix}/rooms/:code/emotes`, async (request) =>
    store.emotes(await player(request.headers.authorization), params.parse(request.params).code),
  );
  routes.post(`${prefix}/rooms/:code/emotes`, options, async (request) =>
    store.emotes(
      await player(request.headers.authorization),
      params.parse(request.params).code,
      emoteSchema.parse(request.body),
    ),
  );
  routes.get(`${prefix}/wallet`, async (request) =>
    store.wallet(await player(request.headers.authorization)),
  );
  routes.post(`${prefix}/wallet`, options, async (request) =>
    store.wallet(await player(request.headers.authorization), request.body),
  );
  routes.post(`${prefix}/messages`, options, async (request) =>
    store.post(await player(request.headers.authorization), request.body),
  );
  routes.post(`${prefix}/friends`, options, async (request) =>
    store.friend(await player(request.headers.authorization), request.body),
  );
}
