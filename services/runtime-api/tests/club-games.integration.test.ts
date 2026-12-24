import { checkCiyuCampaign } from './letters-club.fixture.js';
import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { expect, it } from 'vitest';
import { checkOrbitRooms } from './tetracube-room.fixture.js';
import { registerCompetition } from '../src/competition/routes.js';
import { createCompetitionStore } from '../src/competition/store.js';
import { createRankedStore } from '../src/competition/ranked-store.js';
import type { RankedRule } from '../src/competition/ranked-types.js';
import type { Rule } from '../src/competition/types.js';

const url = process.env.COMPETITION_TEST_DATABASE_URL;
const integration = url ? it : it.skip;
integration(
  'five games share HTTP contracts but isolate friends, receipts, rooms and verified scores',
  async () => {
    if (!url || new URL(url).pathname !== '/competition_test')
      throw new Error('Use only the isolated competition_test database');
    const moduleAt = (file: string) =>
      import(new URL('../rules/' + file + '.mjs', import.meta.url).href);
    const rules: Rule[] = await Promise.all(
      ['cops', 'realtime', 'chess', 'tetracube', 'letters'].map(
        async (name) => (await moduleAt(name)).default,
      ),
    );
    const { rankedRules }: { rankedRules: RankedRule[] } = await moduleAt('ranked-games');
    const database = openDatabase(url, 'runtime');
    const clock: { now: number | undefined } = { now: undefined };
    const store = createCompetitionStore(
      database.db,
      new Map(rules.map((rule) => [rule.id, rule])),
      () => clock.now ?? Date.now(),
    );
    const ranked = createRankedStore(
      database.db,
      new Map(rankedRules.map((rule) => [rule.id, rule])),
      async () => ({ authenticated: true }),
    );
    const app = Fastify();
    await registerCompetition(app, store, {}, undefined, undefined, ranked);
    async function request(
      path: string,
      token?: string,
      body?: Record<string, unknown>,
      status = 200,
    ) {
      const response = await app.inject({
        method: body ? 'POST' : 'GET',
        url: '/api/competition/v1' + path,
        headers: token ? { authorization: 'Bearer ' + token } : {},
        ...(body ? { payload: body } : {}),
      });
      expect(response.statusCode, path + ' ' + response.body.slice(0, 300)).toBe(status);
      return response.json();
    }
    try {
      // Receipts and match audits are intentionally durable. Never reuse a fixture player.
      for (const rule of rules) {
        const game = rule.id,
          base = '/games/' + game;
        const words = game === 'letters-words2';
        const guest = () =>
          words ? store.guestSession({ game }) : request('/sessions/guest', undefined, { game });
        const a = await guest(),
          b = await guest(),
          other = await guest();
        const get = (path: string, auth = a) => request(base + path, auth.token);
        const post = (path: string, body: Record<string, unknown>, auth = a, status = 200) =>
          request(base + path, auth.token, body, status);
        const cross = rules.find((r) => r.id !== game)!.id;
        await request('/games/' + cross + '/club', a.token, undefined, 403);
        await request('/games/' + cross + '/match', a.token, {}, 403);
        await request('/me', a.token, { nickname: '松风棋友' });
        await request('/me', b.token, { nickname: '松风棋友' });
        await post('/club/presence', {}, b);
        const lobby = await get('/club');
        expect(lobby.me.name).toBe('松风棋友');
        expect(lobby.online).toContainEqual(
          expect.objectContaining({ id: b.playerId, name: lobby.me.name }),
        );
        expect((await get('/club', b)).me.publicId).not.toBe(lobby.me.publicId);
        await post('/club/friends', { action: 'request', playerId: b.playerId });
        await post('/club/friends', { action: 'withdraw', playerId: a.playerId }, b, 404);
        await post('/club/friends', { action: 'withdraw', playerId: b.playerId });
        expect((await get('/club', b)).incoming).toHaveLength(0);
        await post('/club/friends', { action: 'request', playerId: b.playerId });
        expect((await get('/club', b)).incoming[0].id).toBe(a.playerId);
        await post('/club/friends', { action: 'accept', playerId: a.playerId }, b);
        await post('/club/friends', { action: 'withdraw', playerId: b.playerId }, a, 404);
        expect((await get('/club')).friends[0].id).toBe(b.playerId);
        const sign = { requestId: randomUUID(), action: 'sign' };
        const credit = await post('/club/wallet', sign);
        expect(credit.wallet.balance).toBe(30);
        expect((await post('/club/wallet', sign)).wallet.balance).toBe(30);
        // A trusted domain call simulates the same platform identity in another game.
        const isolated = store.clubs.find((c) => c.id === cross)!.store;
        expect((await isolated.wallet(a.playerId)).wallet.balance).toBe(0);
        expect((await isolated.wallet(a.playerId, sign)).wallet.balance).toBe(30);
        expect((await isolated.lobby(a.playerId)).friends).toHaveLength(0);
        const spin = { requestId: randomUUID(), action: 'draw' };
        const draw = await post('/club/wallet', spin);
        expect(draw.prize).toBeTruthy();
        expect((await post('/club/wallet', spin)).prize).toEqual(draw.prize);
        const item = words ? 'jade' : 'sea-glass';
        const buy = await post('/club/wallet', {
          requestId: randomUUID(),
          action: 'purchase',
          id: item,
        });
        expect(buy.wallet.owned).toContain(item);
        await post('/club/wallet', { requestId: randomUUID(), action: 'equip', id: item });
        expect((await get('/club/wallet')).wallet.equipped['主题色']).toBe(item);
        const room = await post('/rooms', { visibility: 'private', password: '4444' });
        const { code } = room;
        expect(room.locked).toBe(true);
        expect(JSON.stringify(room)).not.toContain('password');
        expect(
          (await get('/rooms', other)).rooms.some((r: { code: string }) => r.code === code),
        ).toBe(false);
        await post('/rooms/join', { code }, b, 403);
        await post('/rooms/join', { code, password: '5555' }, b, 403);
        await request('/rooms/join', b.token, { game, code }, game === 'tetracube' ? 422 : 403);
        const invitation = {
          requestId: randomUUID(),
          text: '来对战吧',
          roomCode: code,
          recipientId: b.playerId,
        };
        await post(
          '/club/messages',
          { requestId: randomUUID(), text: '来对战吧', roomCode: code },
          a,
          422,
        );
        await post('/club/messages', invitation);
        expect((await get('/club', b)).inbox[0].roomCode).toBe(code);
        expect((await get('/club', other)).inbox).toHaveLength(0);
        expect((await post('/rooms/join', { code, password: '4444' }, b)).players).toHaveLength(2);
        expect(room.players[0].publicId).toBe(lobby.me.publicId);
        const path = '/rooms/' + code;
        await post(path + '/ready', { ready: true });
        await post(path + '/ready', { ready: false });
        expect((await post(path + '/ready', { ready: true }, b)).status).toBe('waiting');
        expect((await post(path + '/ready', { ready: true })).status).toBe('playing');
        await post('/club/rooms/' + code + '/emotes', {
          requestId: randomUUID(),
          round: 1,
          emote: 'hello',
        });
        expect((await get('/club/rooms/' + code + '/emotes', b)).emotes).toHaveLength(1);
        for (let round = 0; round < 3; round++) {
          await Promise.all([
            get(path),
            get('/club/rooms/' + code + '/emotes'),
            get('/rooms'),
            get(path, b),
          ]);
        }
        await post(path + '/leave', {});
        const publicRoom = await post('/rooms', { visibility: 'public' });
        expect(publicRoom.locked).toBeUndefined();
        expect(
          (await get('/rooms', b)).rooms.some((r: { code: string }) => r.code === publicRoom.code),
        ).toBe(true);
        await post('/rooms/' + publicRoom.code + '/leave', {});
        const open = await post('/rooms', { visibility: 'public' }, other);
        await post(
          '/club/messages',
          { requestId: randomUUID(), text: '来对战吧', roomCode: open.code },
          other,
        );
        expect((await get('/club', b)).publicMessages).toContainEqual(
          expect.objectContaining({ roomCode: open.code }),
        );
        await post('/rooms/' + open.code + '/leave', {}, other);
        await post('/club/friends', { action: 'remove', playerId: b.playerId });
        expect((await get('/club', b)).friends).toHaveLength(0);
        const ticket = await post('/match', {});
        expect(ticket.status).toBe('waiting');
        expect((await post('/match', {})).code).toBe(ticket.code);
        expect((await post('/match', {}, b)).code).toBe(ticket.code);
        const active = await get('/rooms/' + ticket.code);
        expect(active.status).toBe('playing');
        if (rule.roles) expect(active.players[0].role).not.toBe(active.players[1].role);
        expect((await post('/match', {})).code).toBe(ticket.code);
        await post('/rooms/' + ticket.code + '/leave', {}, b);
        for (const board of ['points', 'win-rate'])
          expect((await get('/club/rankings?board=' + board)).board).toBe(board);
        if (game === 'cops-robbers-realtime') {
          const query =
            '?version=street-solo-v2&mode=quick&level=1&rule=standard&role=cop&first=simultaneous';
          const endpoint = '/runs/cops-robbers-realtime';
          const proof = {
            ticks: 172,
            orders: [0, 1].map((actor) => ({ type: 'move', tick: 0, actor, x: 500, y: 300 })),
          };
          const initial = await get('/club/wallet');
          for (const n of [1, 2]) {
            const ticket = await request(endpoint + '/start' + query, a.token, {});
            const path = endpoint + query + '&admissionId=' + ticket.admissionId;
            for (let i = 0; i < 2; i++)
              expect((await request(path, a.token, proof)).accepted).toBe(true);
            const wallet = (await get('/club/wallet')).wallet;
            expect(wallet.games).toBe(initial.wallet.games + n);
            expect(wallet.balance).toBe(initial.wallet.balance + 10);
          }
          const board = await get('/club/rankings?board=level-time&mode=quick&level=1');
          expect(board.me.value).toBe(2867);
          continue;
        }
        if (words) {
          await checkCiyuCampaign(get, post, a);
          continue;
        }
        const chess = game === 'xiangqi-five';
        const orbit = game === 'tetracube',
          levelId = orbit ? 'space-01' : '1';
        const board = orbit ? 'campaign' : chess ? 'tactics' : 'quick',
          version = orbit
            ? 'tetracube-20261031-1'
            : chess
              ? 'five-puzzles-v1'
              : 'patrol-puzzles-v1';
        const run = await post('/runs', { board, version, levelId });
        const runPath = '/runs/' + run.id;
        const inputs = orbit
          ? [{ action: 'drop' }]
          : chess
            ? [{ from: 14, to: 41 }]
            : [
                { actor: 0, target: 1 },
                { actor: 1, target: 3 },
              ];
        await post(
          runPath + '/actions',
          { seq: 1, frames: [{ ticks: 0, input: { score: 999999 } }] },
          a,
          422,
        );
        await post(runPath + '/actions', {
          seq: 1,
          frames: inputs.map((input) => ({ ticks: 0, input })),
        });
        await post(runPath + '/finish', { seq: 1 });
        await post(runPath + '/finish', { seq: 1 });
        if (orbit) {
          const before = await get('/club/wallet');
          for (let retry = 0; retry < 2; retry++)
            expect(
              (await post('/club/wallet', { requestId: randomUUID(), action: 'daily' })).wallet
                .balance,
            ).toBe(before.wallet.balance + 15);
        }
        const completed = await get('/club/wallet');
        expect(completed.wallet.games).toBe(1);
        const again = await post('/runs', { board, version, levelId });
        await post('/runs/' + again.id + '/actions', {
          seq: 1,
          frames: inputs.map((input) => ({ ticks: 0, input })),
        });
        for (let retry = 0; retry < 2; retry++)
          expect((await post('/runs/' + again.id + '/finish', { seq: 1 })).accepted).toBe(true);
        const replayed = await get('/club/wallet');
        expect(replayed.wallet.games).toBe(2);
        expect(replayed.wallet.balance).toBe(completed.wallet.balance);
        for (const name of ['progress', 'level-time', 'level-score']) {
          const result = await get(
            '/club/rankings?board=' +
              name +
              '&mode=' +
              board +
              (name === 'progress' ? '' : '&level=1'),
          );
          expect(result.me.id).toBe(a.playerId);
          expect(result.me.value).toBeGreaterThan(0);
        }
        for (let retry = 0; retry < 2; retry++) {
          const claim = await post('/club/wallet', {
            requestId: randomUUID(),
            action: 'task',
            id: 'first',
          });
          expect(claim.wallet.balance).toBe(completed.wallet.balance + 20);
        }
        if (orbit) await checkOrbitRooms({ a, b, other, guest, get, post, clock });
      }
    } finally {
      await app.close();
      await database.close();
    }
  },
  60000,
);
