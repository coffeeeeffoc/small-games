import { describe, expect, it } from 'vitest';
import { rule, setup } from './ranked-fixture.js';

const night = 'night-overwatch';

describe('Night ranked run lifecycle', () => {
  it('caps legacy renewals and retires under the same root lock without replaying or rewarding', async () => {
    const f = setup(night),
      requestId = 'aaaaaaaa-0000-4000-8000-000000000002';
    const run = await f.service.create('member', night, 'endless', undefined, 'v1', requestId);
    const stored = f.runs.get(run.id)!;
    stored.expiresAt += 7 * 86400000;
    expect((await f.service.get('member', night, run.id)).expiresAt).toBe(run.expiresAt);
    expect((await f.service.retireExpired('member', night, run.id)).status).toBe('active');
    const mutate = f.repository.mutate;
    let released = 0;
    f.repository.mutate = (id, change, auth) =>
      mutate(
        id,
        (tx) =>
          change({
            ...tx,
            releaseLoadout: async () => {
              released++;
            },
          }),
        auth,
      );
    f.advance(86400000);
    await expect(f.service.resume('member', night, run.id)).rejects.toMatchObject({
      code: 'RUN_EXPIRED',
    });
    await expect(
      f.service.actions('member', night, run.id, { seq: 1, frames: [{ input: {}, ticks: 1 }] }),
    ).rejects.toMatchObject({ code: 'RUN_EXPIRED' });
    await Promise.all([
      f.service.retireExpired('member', night, run.id),
      f.service.retireExpired('member', night, run.id),
    ]);
    expect(released).toBe(1);
    expect(f.runs.get(run.id)).toMatchObject({
      status: 'finished',
      expiresAt: run.expiresAt,
      seq: 0,
    });
    expect(
      (await f.service.create('member', night, 'endless', undefined, 'v1', requestId)).id,
    ).toBe(run.id);
    expect(f.runs.size).toBe(1);
    expect(f.results.size).toBe(0);
    await expect(f.service.retireExpired('outsider', night, run.id)).rejects.toMatchObject({
      code: 'NOT_A_MEMBER',
    });
  });

  it('only Night accepts request IDs and concurrent retries keep the original checkpoint', async () => {
    const fixture = setup(night),
      requestId = 'aaaaaaaa-0000-4000-8000-000000000001';
    const create = (owner = 'member', board = 'endless', levelId = 'first', version = 'v1') =>
      fixture.service.create(owner, night, board, levelId, version, requestId);
    const [first, concurrent] = await Promise.all([create(), create()]);
    expect(first).toEqual(concurrent);
    expect(first.id).toMatch(
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
    );
    await fixture.service.actions('member', night, first.id, {
      seq: 1,
      frames: [{ ticks: 120, input: {} }],
    });
    const stored = structuredClone(fixture.runs.get(first.id));
    fixture.advance(5000);
    const retried = await create();
    expect(retried).toMatchObject({ id: first.id, seed: first.seed, seq: 1 });
    expect(fixture.runs.get(first.id)).toEqual(stored);
    expect(fixture.runs.size).toBe(1);
    await expect(create('member', 'members')).rejects.toMatchObject({
      code: 'REQUEST_ID_CONFLICT',
    });
    await expect(create('member', 'endless', 'other')).rejects.toMatchObject({
      code: 'REQUEST_ID_CONFLICT',
    });
    const other = await create('outsider');
    expect(other.id).not.toBe(first.id);
    await expect(fixture.service.get('outsider', night, first.id)).rejects.toMatchObject({
      code: 'NOT_A_MEMBER',
    });
    fixture.rules.set(night, { ...rule, id: night, version: 'v2' });
    await expect(create('member', 'endless', 'first', 'v2')).rejects.toMatchObject({
      code: 'REQUEST_ID_CONFLICT',
    });
    await expect(
      setup().service.create('member', 'sample', 'endless', undefined, 'v1', requestId),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    await expect(
      fixture.service.create('member', night, 'endless', undefined, 'v2', 'not-a-uuid'),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
  });
  it('offline Night runs replay late input once and never claim a fastest time', async () => {
    const fixture = setup(night);
    const requestId = '7b6a1e5e-0f44-4b8e-9a51-6b0d2f1f8c11';
    const loadout = { version: 'g', level: 1, effects: [], skipped: [] };
    const create = (offline?: { loadout: unknown }) =>
      fixture.service.create('member', night, 'endless', undefined, 'v1', requestId, offline);
    const run = await create({ loadout });
    expect(run.loadout).toEqual(loadout);
    expect(fixture.runs.get(run.id)).toMatchObject({ offline: true, loadoutStarted: true });
    // Ten minutes of recorded play uploaded immediately after creation.
    for (let seq = 1; seq <= 30; seq++)
      await fixture.service.actions('member', night, run.id, {
        seq,
        frames: [{ ticks: 2400, input: {} }],
      });
    const settlement = await fixture.service.finish('member', night, run.id, 30);
    expect(settlement).toMatchObject({ accepted: true, offline: true, fastestEligible: false });
    expect((await create({ loadout })).id).toBe(run.id);
    await expect(create()).rejects.toMatchObject({ code: 'REQUEST_ID_CONFLICT' });
    await expect(
      fixture.service.create('member', night, 'endless', undefined, 'v1', undefined, { loadout }),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    const online = await fixture.service.create('member', night, 'endless', undefined, 'v1');
    await expect(
      fixture.service.actions('member', night, online.id, {
        seq: 1,
        frames: [{ ticks: 2400, input: {} }],
      }),
    ).rejects.toMatchObject({ code: 'RUN_AHEAD_OF_TIME' });
  });
  it('Night resume keeps the creation deadline and settled results remain readable', async () => {
    const fixture = setup(night);
    const run = await fixture.service.create('member', night, 'endless', undefined, 'v1');
    await fixture.service.actions('member', night, run.id, {
      seq: 1,
      frames: [{ ticks: 120, input: {} }],
    });
    const before = structuredClone(fixture.runs.get(run.id)!);
    fixture.advance(23 * 3600000);
    expect((await fixture.service.resume('member', night, run.id)).expiresAt).toBe(run.expiresAt);
    expect(fixture.runs.get(run.id)).toEqual(before);
    fixture.advance(3600000);
    const next = { seq: 2, frames: [{ ticks: 120, input: {} }] };
    await expect(fixture.service.actions('member', night, run.id, next)).rejects.toMatchObject({
      code: 'RUN_EXPIRED',
    });
    await fixture.service.get('member', night, run.id);
    expect(fixture.runs.get(run.id)).toEqual(before);
    await expect(fixture.service.resume('member', night, run.id)).rejects.toMatchObject({
      code: 'RUN_EXPIRED',
    });
    expect(fixture.runs.get(run.id)).toEqual(before);
    const fresh = await fixture.service.create('member', night, 'endless', undefined, 'v1');
    await fixture.service.actions('member', night, fresh.id, {
      seq: 1,
      frames: [{ ticks: 120, input: {} }],
    });
    const settlement = await fixture.service.finish('member', night, fresh.id, 1);
    expect(settlement.accepted).toBe(true);
    const finished = structuredClone(fixture.runs.get(fresh.id));
    fixture.advance(24 * 3600000 + 1);
    for (let i = 0; i < 2; i++)
      expect((await fixture.service.resume('member', night, fresh.id)).settlement).toEqual(
        settlement,
      );
    expect(fixture.runs.get(fresh.id)).toEqual(finished);
    expect(fixture.results.size).toBe(1);
  });
  it('Night resume enforces ownership, game scope, current version and control', async () => {
    const fixture = setup(night);
    const run = await fixture.service.create('member', night, 'endless', undefined, 'v1');
    await expect(fixture.service.resume('outsider', night, run.id)).rejects.toMatchObject({
      code: 'NOT_A_MEMBER',
    });
    await expect(
      fixture.service.resume({ playerId: 'member', game: 'sample' }, night, run.id),
    ).rejects.toMatchObject({ code: 'IDENTITY_SCOPE_MISMATCH' });
    await expect(fixture.service.resume('member', 'sample', run.id)).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
    fixture.rules.set(night, { ...rule, id: night, version: 'v2' });
    await expect(fixture.service.resume('member', night, run.id)).rejects.toMatchObject({
      code: 'RULE_VERSION_CHANGED',
    });
    fixture.rules.set(night, { ...rule, id: night });
    const mutate = fixture.repository.mutate;
    fixture.repository.mutate = (id, change, auth) =>
      mutate(
        id,
        (tx) =>
          change({
            ...tx,
            assertControl: () => {
              throw Object.assign(new Error('disabled'), { code: 'GAME_DISABLED' });
            },
          }),
        auth,
      );
    await expect(fixture.service.resume('member', night, run.id)).rejects.toMatchObject({
      code: 'GAME_DISABLED',
    });
    fixture.repository.mutate = mutate;
    fixture.runs.get(run.id)!.game = 'sample';
    await expect(fixture.service.resume('member', night, run.id)).rejects.toMatchObject({
      code: 'WRONG_GAME',
    });
  });
});
