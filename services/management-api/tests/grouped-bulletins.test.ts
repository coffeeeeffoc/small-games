import { expect, it } from 'vitest';
import { bulletinGameSchema, type BulletinGame } from '@coffeeeeffoc/service-kit';
import { adminFixture, origin } from './admin.fixture.js';
import { controlFixture } from './control.fixture.js';

const id = 'shared-739fe0e0-3903-45c1-bd86-8e420aad9cb1';
const reason = '跨游戏维护';
const a = 'carrom-club',
  b = 'courtyard-chess',
  c = 'my-orchard';
const targets: BulletinGame[] = [a, b];
const entry = { id, title: '维护完成', body: '谢谢等待', enabled: true, startsAt: 1000 };
const local = { ...entry, id: 'opening', title: '只发给棋社', enabled: false };
const safe = (row: unknown) => structuredClone(row);

it('uses one authenticated operation for all targets and refuses query overrides and partial stale writes', async () => {
  const memory = await controlFixture();
  const f = await adminFixture(undefined, {}, undefined, memory.service);
  try {
    const { cookies } = await f.login();
    const token = (await f.app.inject({ url: '/api/session', headers: f.headers, cookies })).json()
      .csrfToken;
    const headers = { ...f.headers, origin, 'x-csrf-token': token };
    const path = '/api/control/carrom-announcements';
    const send = (action: string, payload: Record<string, unknown>, suffix = '?view=linked') =>
      f.app.inject({
        method: 'POST',
        url: path + '/' + action + suffix,
        cookies,
        headers,
        payload,
      });
    const read = () => f.app.inject({ url: path + '?view=linked', cookies, headers });
    expect((await read()).json().draft).toEqual([]);
    const draft = { targets, announcement: entry, versions: { [a]: 0, [b]: 0 }, reason };
    for (const body of [
      { ...draft, targets: [] },
      { ...draft, targets: [a, a] },
      { ...draft, targets: [a, 'not-a-target'] },
      { ...draft, announcement: local },
      { ...draft, reason: '' },
      { ...draft, extra: true },
      { ...draft, versions: { alien: 0 } },
    ])
      expect((await send('draft', body)).statusCode).toBe(422);
    expect((await send('draft', draft, '?view=linked&game=carrom-club')).statusCode).toBe(422);
    expect((await send('draft', draft, '')).statusCode).toBe(422);
    expect(
      (
        await f.app.inject({
          method: 'POST',
          url: path + '/draft?view=linked',
          cookies,
          headers: { ...f.headers, origin },
          payload: draft,
        })
      ).statusCode,
    ).toBe(403);
    expect((await send('draft', { ...draft, versions: { [a]: 0 } })).statusCode).toBe(409);
    const saved = await send('draft', draft);
    expect(saved.statusCode, saved.body).toBe(200);
    expect(saved.json().draft).toEqual([{ announcement: entry, targets }]);
    expect(saved.json().published).toEqual([]);
    const before = safe(memory.state());
    const release = { reason, sharedId: id, versions: { [a]: 1, [b]: 1 } };
    expect((await send('publish', { ...release, versions: { [a]: 1, [b]: 0 } })).statusCode).toBe(
      409,
    );
    expect((await send('publish', { ...release, announcement: entry })).statusCode).toBe(422);
    expect(memory.state()).toEqual(before);
    await expect(
      memory.service.writeCarromBulletins(memory.session, 1, reason),
    ).rejects.toMatchObject({ code: 'LINKED_NOTICE_REQUIRED' });
    await expect(
      memory.service.writeCarromBulletins(memory.session, 1, reason, [], b),
    ).rejects.toMatchObject({ code: 'LINKED_NOTICE_REQUIRED' });
    const result = await send('publish', release);
    expect(result.statusCode, result.body).toBe(200);
    expect((await read()).json().published).toEqual([{ announcement: entry, targets }]);
    for (const game of targets)
      expect((await memory.service.carromBulletins(memory.session, game)).published).toEqual([
        entry,
      ]);
    expect(memory.state().audits.filter((row) => row.target === id)).toHaveLength(2);
    expect((await send('publish', release)).statusCode).toBe(409);
  } finally {
    await f.app.close();
  }
});

it('retargets one id without publishing unrelated drafts or modifying an unselected game', async () => {
  const { service, session, state } = await controlFixture();
  const save = service.writeLinkedAnnouncement;
  await service.writeCarromBulletins(session, 0, reason, [local], b);
  await service.writeCarromBulletins(
    session,
    0,
    reason,
    [{ ...local, title: '其他游戏的同名 ID' }],
    c,
  );
  const before = safe(state().bulletins[c]);
  const one = await save(session, {
    targets,
    announcement: entry,
    versions: { [a]: 0, [b]: 1 },
    reason,
  });
  expect(one.draft).toHaveLength(1);
  await save(session, { sharedId: id, versions: { [a]: 1, [b]: 2 }, reason });
  expect(state().bulletins[c]).toEqual(before);
  expect(state().bulletins[b]).toEqual({ revision: 3, draft: [local, entry], published: [entry] });
  const changed = { ...entry, title: '时间调整' };
  const moving = {
    announcement: changed,
    versions: { [a]: 2, [b]: 3, [c]: 1 },
    targets: [b, c] as BulletinGame[],
    reason,
  };
  await expect(save(session, { ...moving, versions: { [b]: 3, [c]: 1 } })).rejects.toMatchObject({
    code: 'VERSION_CONFLICT',
  });
  await save(session, moving);
  expect(state().bulletins[a]!.published).toEqual([entry]);
  const after = await save(session, { sharedId: id, versions: { [a]: 3, [b]: 4, [c]: 2 }, reason });
  expect(after.published).toEqual([{ announcement: changed, targets: [b, c] }]);
  expect(state().bulletins[a]!.published).toEqual([]);
  expect(state().bulletins[b]!.draft).toEqual([local, changed]);
  expect(state().bulletins[c]!.published).toEqual([changed]);
  expect(state().bulletins[c]!.draft[0]!.title).toBe('其他游戏的同名 ID');
});

it('recomputes overlapping end times and claim deadlines, revokes no old claims and refuses conflicting drafts', async () => {
  const { service, session, state, now } = await controlFixture();
  const start = now() + 10000;
  const single = { ...entry, id: 'old', compensation: { coins: 20, claimUntil: start + 100000 } };
  await service.writeCarromBulletins(session, 0, reason, [single], b);
  await service.writeCarromBulletins(session, 1, reason, undefined, b);
  const announcement = { ...entry, startsAt: start };
  const save = service.writeLinkedAnnouncement;
  await save(session, { targets, announcement, versions: { [a]: 0, [b]: 2 }, reason });
  expect(state().bulletins[b]!.draft[0]).toMatchObject({
    endsAt: start,
    compensation: { claimUntil: start },
  });
  await save(session, {
    targets,
    announcement: { ...announcement, startsAt: start + 5000 },
    versions: { [a]: 1, [b]: 3 },
    reason,
  });
  expect(state().bulletins[b]!.draft[0]).toMatchObject({
    endsAt: start + 5000,
    compensation: { claimUntil: start + 5000 },
  });
  await save(session, { sharedId: id, versions: { [a]: 2, [b]: 4 }, reason });
  expect(state().bulletins[b]!.published[0]).toMatchObject({
    endsAt: start + 5000,
    compensation: { claimUntil: start + 5000 },
  });
  const snap = safe(state());
  await expect(
    save(session, {
      targets,
      announcement: { ...announcement, id: 'shared-11111111-2222-4333-8111-111111111111' },
      versions: { [a]: 3, [b]: 5 },
      reason,
    }),
  ).rejects.toMatchObject({ code: 'LINKED_NOTICE_OVERLAP' });
  expect(state()).toEqual(snap);
});

it('checks deadlines again at publication and serializes concurrent saves for all supported games', async () => {
  const { service, session, state, now, advance } = await controlFixture();
  const all = bulletinGameSchema.options;
  const versions = (n: number) => Object.fromEntries(all.map((g) => [g, n]));
  const cmd = {
    announcement: { ...entry, compensation: { coins: 50, claimUntil: now() + 2000 } },
    targets: [...all],
    versions: versions(0),
    reason,
  };
  const results = await Promise.allSettled([
    service.writeLinkedAnnouncement(session, cmd),
    service.writeLinkedAnnouncement(session, cmd),
  ]);
  expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
  const after = safe(state());
  advance(2000);
  await expect(
    service.writeLinkedAnnouncement(session, { sharedId: id, versions: versions(1), reason }),
  ).rejects.toMatchObject({ code: 'CARROM_DEADLINE_EXPIRED' });
  expect(state()).toEqual(after);
  expect((await service.linkedAnnouncements(session)).draft[0]!.targets).toHaveLength(all.length);
});

it('protects only automatically trimmed local rows and releases the lock after publication', async () => {
  const { service, session, state } = await controlFixture();
  const old = { ...entry, id: 'prior', startsAt: 10 };
  await service.writeCarromBulletins(session, 0, reason, [old], a);
  await service.writeCarromBulletins(session, 1, reason, undefined, a);
  const saved = await service.writeLinkedAnnouncement(session, {
    targets,
    announcement: entry,
    versions: { [a]: 2, [b]: 0 },
    reason,
  });
  expect(saved.protectedIds[a]).toEqual([old.id]);
  const projected = state().bulletins[a]!.draft;
  await expect(
    service.writeCarromBulletins(
      session,
      3,
      reason,
      [{ ...projected[0]!, title: '手动覆盖' }, entry],
      a,
    ),
  ).rejects.toMatchObject({ code: 'LINKED_NOTICE_REQUIRED' });
  await service.writeCarromBulletins(session, 3, reason, [...projected, local], a);
  const result = await service.writeLinkedAnnouncement(session, {
    sharedId: id,
    versions: { [a]: 4, [b]: 1 },
    reason,
  });
  expect(result.protectedIds[a]).toEqual([]);
  expect(state().bulletins[a]!.published).toEqual([{ ...old, endsAt: 1000 }, entry]);
  expect(state().bulletins[a]!.draft.at(-1)).toEqual(local);
  await service.writeCarromBulletins(
    session,
    5,
    reason,
    [{ ...projected[0]!, title: '可以单独修改' }, entry, local],
    a,
  );
});

it('can publish linked drafts in reverse order then resume unrelated single-game publishing', async () => {
  const { service, session, state } = await controlFixture();
  const second = { ...entry, id: 'shared-11111111-2222-4333-8111-111111111111', enabled: false };
  const first = { ...entry, enabled: false };
  const versions = (n: number) => ({ [a]: n, [b]: n });
  const write = service.writeLinkedAnnouncement;
  await write(session, { targets, announcement: first, versions: versions(0), reason });
  await write(session, { targets, announcement: second, versions: versions(1), reason });
  await write(session, { sharedId: second.id, versions: versions(2), reason });
  expect(state().bulletins[b]!.published).toEqual([second]);
  await write(session, { sharedId: first.id, versions: versions(3), reason });
  expect(state().bulletins[b]!.published).toEqual([first, second]);
  await service.writeCarromBulletins(session, 4, reason, [second, first, local], b);
  await service.writeCarromBulletins(session, 5, reason, undefined, b);
  expect(state().bulletins[b]!.published).toEqual([second, first, local]);
});

it('requires read access as well as the specific write or publish permission for shared workspace responses', async () => {
  const { service, session, state } = await controlFixture();
  const draft = { targets, announcement: entry, versions: { [a]: 0, [b]: 0 }, reason };
  const release = { sharedId: id, versions: { [a]: 1, [b]: 1 }, reason };
  const other = { ...session, githubId: '44', email: 'operator@example.com' };
  await service.saveRole(session, 'operator', {
    name: 'Operator',
    permissions: ['control.write', 'control.publish'],
    reason,
  });
  await service.saveMember(session, undefined, {
    email: other.email,
    roleIds: ['operator'],
    reason,
  });
  await service.access.identify(
    { githubId: other.githubId, login: 'operator', emails: [other.email] },
    new Set(),
  );
  await expect(service.linkedAnnouncements(other)).rejects.toMatchObject({ status: 403 });
  await expect(service.writeLinkedAnnouncement(other, draft)).rejects.toMatchObject({
    status: 403,
  });
  expect(state().bulletins).toEqual({});
  await service.writeLinkedAnnouncement(session, draft);
  await expect(service.writeLinkedAnnouncement(other, release)).rejects.toMatchObject({
    status: 403,
  });
  expect(state().bulletins[b]!.published).toEqual([]);
  await service.saveRole(session, 'operator', {
    name: 'Operator',
    permissions: ['control.read', 'control.publish'],
    reason,
  });
  await expect(service.writeLinkedAnnouncement(other, draft)).rejects.toMatchObject({
    status: 403,
  });
  await service.writeLinkedAnnouncement(other, release);
  expect(state().bulletins[b]!.published).toEqual([entry]);
});
