import { describe, expect, it } from 'vitest';
import { rule, setup } from './ranked-fixture.js';

describe('shared ranked run lifecycle', () => {
  it('requires the artifact version before creating state or persisting a run', async () => {
    const fixture = setup();
    for (const version of [undefined, '', 'v2'])
      await expect(
        fixture.service.create('member', 'sample', 'endless', undefined, version),
      ).rejects.toMatchObject({ code: 'RULE_VERSION_CHANGED' });
    expect(fixture.runs.size).toBe(0);
    fixture.rules.set(rule.id, { ...rule, version: 'v2' });
    await expect(
      fixture.service.create('member', 'sample', 'endless', undefined, 'v1'),
    ).rejects.toMatchObject({ code: 'RULE_VERSION_CHANGED' });
    expect(fixture.runs.size).toBe(0);
    expect(
      (await fixture.service.create('member', 'sample', 'endless', undefined, 'v2')).version,
    ).toBe('v2');
  });
  it('binds game, board, version and identity; rejects unauthenticated policy without trusting client identity', async () => {
    const fixture = setup();
    await expect(
      fixture.service.create('member', 'unknown', 'endless', undefined, 'v1'),
    ).rejects.toMatchObject({
      code: 'GAME_UNAVAILABLE',
    });
    await expect(
      fixture.service.create('member', 'sample', 'other', undefined, 'v1'),
    ).rejects.toMatchObject({
      code: 'BOARD_UNAVAILABLE',
    });
    await expect(
      fixture.service.create('guest', 'sample', 'members', undefined, 'v1'),
    ).rejects.toMatchObject({
      code: 'LOGIN_REQUIRED',
    });
    const run = await fixture.service.create('member', 'sample', 'members', undefined, 'v1');
    expect(run.stepHz).toBe(120);
    expect(run.version).toBe('v1');
    await expect(fixture.service.get('outsider', 'sample', run.id)).rejects.toMatchObject({
      code: 'NOT_A_MEMBER',
    });
    await expect(fixture.service.get('member', 'other', run.id)).rejects.toMatchObject({
      code: 'WRONG_GAME',
    });
  });
  it('persists checkpoints, arbitrary old-sequence receipts and exactly-once concurrent settlement', async () => {
    const fixture = setup();
    const run = await fixture.service.create('member', 'sample', 'endless', undefined, 'v1');
    const first = { seq: 1, frames: [{ ticks: 120, input: {} }] };
    const receipt = await fixture.service.actions('member', 'sample', run.id, first);
    const restarted = fixture.build();
    await restarted.actions('member', 'sample', run.id, {
      seq: 2,
      frames: [{ ticks: 0, input: {} }],
    });
    expect(await restarted.actions('member', 'sample', run.id, first)).toEqual(receipt);
    await expect(
      restarted.actions('member', 'sample', run.id, {
        ...first,
        frames: [{ ticks: 121, input: {} }],
      }),
    ).rejects.toMatchObject({ code: 'SEQUENCE_CONFLICT' });
    const settlements = await Promise.all([
      restarted.finish('member', 'sample', run.id, 2),
      restarted.finish('member', 'sample', run.id, 2),
    ]);
    expect(settlements[0]).toEqual(settlements[1]);
    expect(settlements[0]?.accepted).toBe(true);
    expect(fixture.results.size).toBe(1);
    expect(await restarted.actions('member', 'sample', run.id, first)).toEqual(receipt);
    await expect(
      restarted.actions('member', 'sample', run.id, { seq: 3, frames: [{ ticks: 0, input: {} }] }),
    ).rejects.toMatchObject({ code: 'RUN_FINISHED' });
  });
  it('rejects incomplete results, illegal actions, skipped sequences, excessive simulation, expiry and rule changes', async () => {
    const fixture = setup();
    const run = await fixture.service.create('member', 'sample', 'endless', undefined, 'v1');
    await expect(
      fixture.service.actions('member', 'sample', run.id, {
        seq: 2,
        frames: [{ ticks: 1, input: {} }],
      }),
    ).rejects.toMatchObject({ code: 'SEQUENCE_CONFLICT' });
    await expect(
      fixture.service.actions('member', 'sample', run.id, {
        seq: 1,
        frames: [{ ticks: 1, input: { score: 9999 } }],
      }),
    ).rejects.toMatchObject({ code: 'ILLEGAL_ACTION' });
    expect(fixture.runs.get(run.id)?.seq).toBe(0);
    await expect(
      fixture.service.actions('member', 'sample', run.id, {
        seq: 1,
        frames: [{ ticks: 2401, input: {} }],
      }),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    await expect(
      fixture.service.actions('member', 'sample', run.id, {
        seq: 1,
        frames: [{ ticks: 1000, input: {} }],
      }),
    ).rejects.toMatchObject({ code: 'RUN_AHEAD_OF_TIME' });
    expect((await fixture.service.finish('member', 'sample', run.id, 0)).accepted).toBe(false);
    expect(fixture.results.size).toBe(0);
    const old = await fixture.service.create('member', 'sample', 'endless', undefined, 'v1');
    fixture.advance(24 * 3600000 + 1);
    await expect(fixture.service.finish('member', 'sample', old.id, 0)).rejects.toMatchObject({
      code: 'RUN_EXPIRED',
    });
    const changed = await fixture.service.create('member', 'sample', 'endless', undefined, 'v1');
    fixture.rules.set(rule.id, { ...rule, version: 'v2' });
    await expect(fixture.service.finish('member', 'sample', changed.id, 0)).rejects.toMatchObject({
      code: 'RULE_VERSION_CHANGED',
    });
  });
  it('allows bounded batches without extending the creation deadline', async () => {
    const fixture = setup();
    const run = await fixture.service.create('member', 'sample', 'endless', undefined, 'v1');
    const hard = fixture.runs.get(run.id)?.expiresAt;
    for (let seq = 1; seq <= 24; seq++) {
      fixture.advance(20000);
      await fixture.service.actions('member', 'sample', run.id, {
        seq,
        frames: [{ ticks: 2400, input: {} }],
      });
    }
    expect(fixture.runs.get(run.id)?.ticks).toBe(57600);
    expect(fixture.runs.get(run.id)?.expiresAt).toBe(hard);
    expect((await fixture.service.get('member', 'sample', run.id)).expiresAt).toBe(
      run.expiresAt + 480_000,
    );
  });

  it('applies five minutes to a new game at the exact boundary, even before the sweep', async () => {
    const f = setup('future-game');
    const run = await f.service.create('member', 'future-game', 'endless', undefined, 'v1');
    const args = ['member', 'future-game', run.id] as const;
    const first = { seq: 1, frames: [{ ticks: 120, input: {} }] };
    f.advance(299_999);
    const receipt = await f.service.actions(...args, first);
    expect(receipt.expiresAt).toBe(run.expiresAt + 299_999);
    f.advance(299_999);
    expect(await f.service.actions(...args, first)).toEqual(receipt);
    await expect(f.service.actions(...args, { ...first, seq: 3 })).rejects.toMatchObject({
      code: 'SEQUENCE_CONFLICT',
    });
    expect(await f.service.get(...args)).toMatchObject({
      status: 'active',
      expiresAt: receipt.expiresAt,
    });
    f.advance(1);
    const restart = f.build();
    expect(await restart.get(...args)).toMatchObject({ status: 'finished', settlement: null });
    for (const seq of [1, 2])
      await expect(restart.actions(...args, { ...first, seq })).rejects.toMatchObject({
        code: 'RUN_EXPIRED',
      });
    await expect(restart.finish(...args, 1)).rejects.toMatchObject({ code: 'RUN_EXPIRED' });
    expect(await restart.retireExpired(...args)).toMatchObject({ status: 'finished', seq: 1 });
    expect(f.results.size).toBe(0);
  });
});
