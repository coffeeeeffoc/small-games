import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { sql } from 'drizzle-orm';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { expect, it } from 'vitest';
import { registerCompetition } from '../src/competition/routes.js';
import { createCompetitionStore } from '../src/competition/store.js';
import { createCarromStore } from '../src/carrom/store.js';
import type { Engine } from '../src/carrom/types.js';

const url = process.env.CARROM_TEST_DATABASE_URL;
(url ? it : it.skip)(
  '棋社隔离游戏身份、私信、好友申请与重试，并可用留言中的房号入座',
  async () => {
    if (!url || new URL(url).pathname !== '/competition_test')
      throw Error('isolated test database required');
    const db = openDatabase(url, 'runtime'),
      app = Fastify(),
      people: string[] = [],
      rooms: string[] = [];
    let clock = Date.now();
    const engine = (await import(
      new URL('../../../games/local/carrom-club/src/friends-core.mjs', import.meta.url).href
    )) as Engine;
    const social = createCarromStore(db.db, engine, [], () => clock);
    const send = async (
      path: string,
      token?: string,
      data?: Record<string, unknown>,
      status = 200,
    ) => {
      const res = await app.inject({
        method: data ? 'POST' : 'GET',
        url: '/api/competition/v1' + path,
        headers: token ? { authorization: 'Bearer ' + token } : {},
        ...(data ? { payload: data } : {}),
      });
      expect(res.statusCode, res.body).toBe(status);
      return res.json();
    };
    const guest = async (game = 'carrom-club') => {
      const auth = await send('/sessions/guest', undefined, { game });
      people.push(auth.playerId);
      return auth;
    };
    try {
      await registerCompetition(
        app,
        createCompetitionStore(db.db, new Map()),
        {},
        undefined,
        social,
      );
      const a = await guest(),
        b = await guest(),
        spectator = await guest(),
        other = await guest('night-overwatch');
      await send('/carrom/club', other.token, undefined, 403);
      const room = await send('/carrom/rooms', a.token, { mode: 'singles' });
      rooms.push(room.code);
      const message = { text: '排上一桌 ' + room.code, requestId: randomUUID() };
      const [first, retry] = await Promise.all([
        send('/carrom/club/messages', a.token, message),
        send('/carrom/club/messages', a.token, message),
      ]);
      expect(first.id).toBe(retry.id);
      const wall = await send('/carrom/club', b.token);
      expect(wall.messages.filter((m: { id: string }) => m.id === first.id)).toHaveLength(1);
      expect(wall.messages.find((m: { id: string }) => m.id === first.id).playerId).toBe(
        a.playerId,
      );
      expect((await send('/carrom/rooms/join', b.token, { code: room.code })).code).toBe(room.code);
      await send('/carrom/club/messages', a.token, { ...message, text: '改写' }, 409);
      await send('/carrom/club/messages', a.token, { ...message, requestId: randomUUID() }, 429);
      clock += 3500;
      const direct = { requestId: randomUUID(), text: '好友桌', recipientId: b.playerId };
      await send('/carrom/club/messages', a.token, direct, 422);
      await send(
        '/carrom/club/friends',
        a.token,
        { playerId: other.playerId, action: 'request' },
        422,
      );
      await send('/carrom/club/friends', a.token, { playerId: b.playerId, action: 'request' });
      expect((await send('/carrom/club', b.token)).incoming[0].id).toBe(a.playerId);
      await send('/carrom/club/friends', a.token, { playerId: b.playerId, action: 'accept' }, 404);
      await send('/carrom/club/friends', b.token, { playerId: a.playerId, action: 'accept' });
      expect((await send('/carrom/club', a.token)).friends[0].id).toBe(b.playerId);
      const posted = await send('/carrom/club/messages', a.token, direct);
      expect(
        (await send('/carrom/club', b.token)).messages.some(
          (m: { id: string }) => m.id === posted.id,
        ),
      ).toBe(true);
      expect(
        (await send('/carrom/club', spectator.token)).messages.some(
          (m: { id: string }) => m.id === posted.id,
        ),
      ).toBe(false);
    } finally {
      await app.close();
      for (const code of rooms)
        await db.db.execute(sql`delete from runtime.competition_rooms where code=${code}`);
      for (const id of people) {
        await db.db.execute(sql`delete from runtime.competition_sessions where player_id=${id}`);
        await db.db.execute(sql`delete from runtime.competition_players where id=${id}`);
      }
      await db.close();
    }
  },
  30000,
);
