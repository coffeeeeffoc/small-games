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
      const message = {
        text: '排上一桌 ' + room.code,
        roomCode: room.code,
        requestId: randomUUID(),
      };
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
      expect(wall.publicMessages.find((m: { id: string }) => m.id === first.id).roomCode).toBe(
        room.code,
      );
      expect(wall.me.publicId).toMatch(/^\d+$/);
      expect(wall.me.publicId).not.toBe(room.players[0].publicId);
      await send(
        '/carrom/club/messages',
        spectator.token,
        { ...message, requestId: randomUUID() },
        403,
      );
      expect((await send('/carrom/rooms/join', b.token, { code: room.code })).code).toBe(room.code);
      await send('/carrom/club/messages', a.token, { ...message, text: '改写' }, 409);
      await send(
        '/carrom/club/messages',
        a.token,
        { text: '另一桌', requestId: randomUUID() },
        429,
      );
      clock += 3500;
      const direct = { requestId: randomUUID(), text: '好友桌', recipientId: b.playerId };
      const onlineNote = await send('/carrom/club/messages', a.token, {
        ...direct,
        requestId: randomUUID(),
      });
      const recipient = await send('/carrom/club', b.token);
      expect(recipient.inbox.some((m: { id: string }) => m.id === onlineNote.id)).toBe(true);
      expect(recipient.publicMessages.some((m: { id: string }) => m.id === onlineNote.id)).toBe(
        false,
      );
      clock += 91000;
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
      const walletPath = '/carrom/club/wallet';
      const sign = { requestId: randomUUID(), action: 'sign' };
      await Promise.all([send(walletPath, a.token, sign), send(walletPath, a.token, sign)]);
      expect((await send(walletPath, a.token)).wallet.balance).toBe(30);
      const free = { requestId: randomUUID(), action: 'draw' };
      const paid = { requestId: randomUUID(), action: 'drawPaid' };
      await send(walletPath, spectator.token, sign);
      const previous = (await send(walletPath, spectator.token, free)).wallet;
      const spins = await Promise.all([
        send(walletPath, spectator.token, paid),
        send(walletPath, spectator.token, paid),
      ]);
      expect(spins[0].wallet.paidSpins).toBe(1);
      expect((await send(walletPath, spectator.token)).wallet.recentDraws).toMatchObject([
        { paid: true, coins: spins[0].wallet.lastPrize.coins, id: spins[0].wallet.lastPrize.id },
        { paid: false, coins: previous.lastPrize.coins, id: previous.lastPrize.id },
      ]);
      expect(spins[0].wallet.balance).toBe(previous.balance - 30 + spins[0].wallet.lastPrize.coins);
      expect(spins[0]).toEqual(spins[1]);
      const replay = await send(walletPath, spectator.token, free);
      expect(replay.prize).toEqual(previous.lastPrize);
      expect(replay.wallet).toEqual(spins[0].wallet);
      expect(spins[0].prize).toEqual(spins[0].wallet.lastPrize);
      await send(walletPath, b.token, sign);
      for (const action of ['purchase', 'equip'])
        await send(walletPath, b.token, { action, id: 'sea-glass', requestId: randomUUID() });
      expect((await send(walletPath, b.token)).wallet).toMatchObject({
        balance: 0,
        equipped: { 主题色: 'sea-glass' },
      });
      await send(walletPath, spectator.token, { ...paid, id: '100' }, 422);
      const buy = { action: 'buy', id: 'tea-stickers', requestId: randomUUID() };
      await Promise.all([send(walletPath, a.token, buy), send(walletPath, a.token, buy)]);
      expect((await send(walletPath, a.token)).wallet.balance).toBe(5);
      clock += 3100;
      const sticker = {
        text: '好球！',
        sticker: 'praise',
        recipientId: b.playerId,
        requestId: randomUUID(),
      };
      await send('/carrom/club/messages', b.token, { ...sticker, recipientId: a.playerId }, 403);
      await send('/carrom/club/messages', a.token, sticker);
      expect((await send('/carrom/club', b.token)).inbox[0].sticker).toBe('praise');
      const path = '/carrom/club/rooms/' + room.code + '/emotes';
      await send(path, spectator.token, undefined, 403);
      const roomPath = '/carrom/rooms/' + room.code;
      const r = await send(roomPath, a.token);
      const readyA = await send(roomPath + '/ready', a.token, {
        ready: true,
        revision: r.revision,
      });
      const readyB = await send(roomPath + '/ready', b.token, {
        ready: true,
        revision: readyA.revision,
      });
      const playing = await send(roomPath + '/start', a.token, { revision: readyB.revision });
      const emote = { emote: 'hello', round: playing.round, requestId: randomUUID() };
      const receipt = await send(path, a.token, emote);
      expect((await send(path, a.token, emote)).id).toBe(receipt.id);
      expect((await send(path, b.token)).emotes[0]).toMatchObject({
        id: receipt.id,
        playerId: a.playerId,
        emote: 'hello',
      });
      await send(path, spectator.token, { ...emote, requestId: randomUUID() }, 403);
      await send(path, a.token, { ...emote, round: playing.round + 1 }, 409);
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
