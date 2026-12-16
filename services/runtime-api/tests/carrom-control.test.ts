import { randomUUID } from 'node:crypto';
import { createCarromWallet } from '../src/carrom/wallet.js';
import { expect, it, vi } from 'vitest';
import { createCarromStore } from '../src/carrom/store.js';
import type { Engine, Room } from '../src/carrom/types.js';
import { controlDatabase, gateFixture } from './control-fixture.js';

function fixture() {
  const gate = gateFixture();
  let persisted: Room = {
    game: 'carrom-club',
    code: 'AABBCCDDEEFF',
    version: 1,
    hostId: 'a',
    status: 'playing',
    killEpoch: 0,
    players: ['a', 'b'].map((id) => ({ id, name: id, ready: true, lastSeen: 1000, seq: 0 })),
    settings: { mode: 'colors', board: 'ordinary', levelId: null, maxPlayers: 2 },
    revision: 1,
    readyRevision: 1,
    round: 1,
    deadline: 100000,
    turnDeadline: 999,
    state: {
      turn: 0,
      turnNumber: 1,
      phase: 'playing',
      players: [{ id: 'a' }, { id: 'b' }],
    } as Room['state'],
    series: [
      { playerId: 'a', points: 0, wins: 0 },
      { playerId: 'b', points: 0, wins: 0 },
    ],
    settledRound: 0,
    lastShot: null,
  };
  const skip = vi.fn((state) => ({
    ...state,
    phase: 'over',
    ranking: [{ playerId: 'a', rank: 1, points: 10 }],
  }));
  const engine = { multiplayerVersion: 1, skipMultiplayerTurn: skip } as unknown as Engine;
  const memory = controlDatabase((text, params) => {
    if (text.includes('select wallet from runtime.carrom_wallets'))
      return [{ wallet: { balance: 0, games: 0 } }];
    if (text.startsWith('insert into runtime.carrom_wallet_receipts'))
      return [{ receipt: params[1] }];
    if (text.includes('from runtime.competition_rooms')) {
      gate.events.push('room-lock');
      return [{ data: structuredClone(persisted) }];
    }
    if (text.startsWith('update runtime.competition_rooms')) {
      persisted = JSON.parse(String(params[0])) as Room;
      return [];
    }
    return [];
  });
  return {
    ...memory,
    gate,
    skip,
    store: createCarromStore(memory.db, engine, [], () => 1000, gate.control),
    room: () => persisted,
  };
}
it('saves GET timeout transition to finished once, then reads the durable series without repeating points', async () => {
  const f = fixture();
  await f.store.action('a', 'AABBCCDDEEFF', 'get');
  expect(f.room().status).toBe('finished');
  expect(f.room().series[0]).toMatchObject({ points: 10, wins: 1 });
  expect(
    f.queries.filter((q) => q.sql.startsWith('update runtime.competition_rooms')),
  ).toHaveLength(1);
  await f.store.action('a', 'AABBCCDDEEFF', 'get');
  expect(f.skip).toHaveBeenCalledTimes(1);
  expect(f.room().series[0]).toMatchObject({ points: 10, wins: 1 });
  expect(
    f.queries.filter((q) => q.sql.startsWith('update runtime.competition_rooms')),
  ).toHaveLength(1);
});
it('refuses disabled/recovered old rounds before timeout scoring, while leave never advances', async () => {
  const f = fixture();
  f.gate.set('disabled', 1);
  await expect(f.store.action('a', 'AABBCCDDEEFF', 'get')).rejects.toMatchObject({
    code: 'GAME_DISABLED',
  });
  f.gate.set('enabled', 1);
  await expect(f.store.action('a', 'AABBCCDDEEFF', 'shoot', { seq: 1 })).rejects.toMatchObject({
    code: 'GAME_CANCELLED',
  });
  await f.store.action('a', 'AABBCCDDEEFF', 'leave');
  expect(f.skip).not.toHaveBeenCalled();
  expect(f.room().status).toBe('abandoned');
  expect(f.room().series[0]!.points).toBe(0);
  expect(f.gate.events.indexOf('control')).toBeLessThan(f.gate.events.indexOf('room-lock'));
});

it('keeps bulletin grants and retries separate when Tetracube and a second game reuse the same IDs', async () => {
  const gift = {
    id: 'opening',
    title: '星环试飞',
    body: '感谢参与',
    enabled: true,
    startsAt: 10,
    compensation: { coins: 12, claimUntil: 20 },
  };
  const saved = new Map<string, string>(),
    receipts = new Map();
  const { db } = controlDatabase((sql, p) => {
    const key = JSON.stringify(p.slice(0, 2));
    if (sql.includes('select wallet from')) return [{ wallet: JSON.parse(saved.get(key)!) }];
    if (sql.includes('insert into runtime.carrom_wallets') && !saved.has(key))
      saved.set(key, String(p[2]));
    if (sql.includes('update runtime.carrom_wallets'))
      saved.set(JSON.stringify(p.slice(1)), String(p[0]));
    if (sql.includes('select operation,result')) {
      const receipt = receipts.get(JSON.stringify(p));
      return receipt ? [receipt] : [];
    }
    if (sql.includes('insert into runtime.carrom_wallet_receipts'))
      receipts.set(JSON.stringify(p.slice(0, 3)), { operation: p[3], result: p[4] });
    if (sql.includes('carrom_operations.game_published'))
      return [
        {
          announcements:
            p[0] === 'tetracube'
              ? [gift]
              : [{ ...gift, compensation: { ...gift.compensation, coins: 27 } }],
        },
      ];
    return [];
  });
  let at = 11;
  const wallet = (game: 'tetracube' | 'xiangqi-five' | 'skybound-odyssey') =>
    createCarromWallet(db, () => at, undefined, game);
  const command = { action: 'claim', id: gift.id, requestId: randomUUID() };
  const orbit = wallet('tetracube');
  expect((await orbit('a', command)).wallet.balance).toBe(12);
  expect((await orbit('a', command)).wallet.balance).toBe(12);
  expect((await wallet('xiangqi-five')('a', command)).wallet.balance).toBe(27);
  const cloud = wallet('skybound-odyssey');
  expect((await cloud('a', command)).wallet.balance).toBe(60 + 27);
  expect((await cloud('a', { ...command, requestId: randomUUID() })).wallet.balance).toBe(87);
  expect((await cloud('a')).wallet.receipts).toEqual(['bulletin:opening']);
  gift.compensation.coins = 35;
  const reopened = wallet('tetracube');
  expect((await reopened('a', { ...command, requestId: randomUUID() })).wallet.balance).toBe(12);
  expect((await reopened('a')).wallet.receipts).toEqual(['bulletin:opening']);
  at = 20;
  expect((await reopened('b', command)).wallet.balance).toBe(0);
  expect((await cloud('b', command)).wallet.balance).toBe(60);
});

it('credits only active published compensation once, independent of request id', async () => {
  let at = 100;
  const gift = {
    id: randomUUID(),
    title: '维护完成',
    body: '感谢等待。',
    compensation: { coins: 47, claimUntil: 104 } as
      | { coins: number; claimUntil: number }
      | undefined,
    enabled: true,
    startsAt: 101,
    endsAt: 105,
  };
  const wallet = { balance: 0, receipts: [] };
  const { db } = controlDatabase((text) => {
    if (text.includes('select wallet from')) return [{ wallet }];
    if (text.includes('carrom_operations.game_published')) return [{ announcements: [gift] }];
    return [];
  });
  const store = createCarromWallet(db, () => at);
  const claim = (id: string = gift.id) =>
    store('a', { action: 'claim', id, requestId: randomUUID() });
  await claim();
  at = 101;
  await claim('unknown');
  gift.enabled = false;
  await claim();
  gift.enabled = true;
  gift.title = '【补偿30金币】仅仅是标题';
  gift.compensation = undefined;
  await claim();
  expect(wallet.balance).toBe(0);
  gift.title = '维护完成';
  gift.compensation = { coins: 47, claimUntil: 104 };
  await claim();
  gift.compensation.coins = 99;
  await claim();
  expect(wallet.balance).toBe(47);
  gift.id = randomUUID();
  at = 104;
  await claim();
  expect(wallet.balance).toBe(47);
  gift.compensation.claimUntil = 106;
  await claim();
  expect(wallet.balance).toBe(47);
});
