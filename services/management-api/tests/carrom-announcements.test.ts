import { expect, it } from 'vitest';
import { adminFixture, origin } from './admin.fixture.js';
import { controlFixture } from './control.fixture.js';
it('keeps carrom bulletin drafts private until publication and rejects a stale revision', async () => {
  const { service, session, state } = await controlFixture();
  const entries = [
    { id: 'opening', enabled: true, title: '棋社开放', body: '欢迎入座。', startsAt: 0 },
  ];
  const draft = await service.writeCarromBulletins(session, 0, '新增公告', entries);
  expect(draft).toEqual({ revision: 1, draft: entries, published: [] });
  await expect(service.writeCarromBulletins(session, 0, '过期发布')).rejects.toMatchObject({
    code: 'VERSION_CONFLICT',
  });
  expect((await service.writeCarromBulletins(session, 1, '公告上线')).published).toEqual(entries);
  await service.writeCarromBulletins(session, 2, '下线草稿', []);
  expect((await service.carromBulletins(session)).published).toEqual(entries);
  expect((await service.writeCarromBulletins(session, 3, '下线')).published).toEqual([]);
  expect(state().audits.filter((a) => a.action.startsWith('carrom.announcements'))).toHaveLength(4);
});

it('publishes an optional grant through the authenticated announcement API only while valid', async () => {
  const memory = await controlFixture();
  const f = await adminFixture(undefined, {}, undefined, memory.service);
  try {
    const { cookies } = await f.login();
    const session = (
      await f.app.inject({ url: '/api/session', headers: f.headers, cookies })
    ).json();
    const headers = { ...f.headers, origin, 'x-csrf-token': session.csrfToken };
    const post = (path: string, expectedVersion: number, body: Record<string, unknown> = {}) =>
      f.app.inject({
        method: 'POST',
        url: '/api/control/carrom-announcements/' + path,
        cookies,
        headers,
        payload: { expectedVersion, reason: '测试公告', ...body },
      });
    const start = memory.now();
    const entry = {
      id: 'update',
      enabled: true,
      title: '维护完成',
      body: '感谢耐心等候',
      startsAt: start,
    };
    const compensation = { coins: 47, claimUntil: start + 60000 };
    for (const bad of [
      { coins: 0 },
      { coins: 2.5 },
      { coins: 1000001 },
      { claimUntil: start },
      { claimUntil: null },
      { coins: undefined },
    ]) {
      expect(
        (
          await post('draft', 0, {
            announcements: [{ ...entry, compensation: { ...compensation, ...bad } }],
          })
        ).statusCode,
      ).toBe(422);
    }
    for (const announcements of [
      [{ ...entry, compensation, endsAt: start + 1000 }],
      [entry, entry],
      [entry, { ...entry, id: 'two' }],
    ]) {
      expect((await post('draft', 0, { announcements })).statusCode).toBe(422);
    }
    const announcements = [{ ...entry, compensation }];
    const draft = await post('draft', 0, { announcements });
    expect(draft.statusCode, draft.body).toBe(200);
    expect(draft.json()).toEqual({ draft: announcements, published: [], revision: 1 });
    expect((await post('publish', 1)).json().published).toEqual(announcements);
    expect((await post('draft', 2, { announcements: [entry] })).json().published).toEqual(
      announcements,
    );
    expect((await post('publish', 3)).json().published).toEqual([entry]);
    expect((await post('draft', 4, { announcements })).statusCode).toBe(200);
    for (const game of [
      'cops-robbers',
      'cops-robbers-realtime',
      'xiangqi-five',
      'tetracube',
      'skybound-odyssey',
      'cage-rescue',
      'my-orchard',
      'chase-thief',
      'travel-bund',
      'courtyard-chess',
    ] as const) {
      const scoped = (path: string, expectedVersion: number, entries?: typeof announcements) =>
        f.app.inject({
          method: 'POST',
          url: '/api/control/game-announcements/' + game + '/' + path,
          headers,
          cookies,
          payload: { expectedVersion, reason: '游戏独立公告', announcements: entries },
        });
      const rows = [{ ...entry, compensation, title: game }];
      const saved = await scoped('draft', 0, rows);
      expect(saved.json()).toEqual({ draft: rows, published: [], revision: 1 });
      expect((await scoped('publish', 1)).json().published).toEqual(rows);
      expect((await memory.service.carromBulletins(memory.session, game)).revision).toBe(2);
    }
    for (const game of [
      'xiangqi-five',
      'tetracube',
      'skybound-odyssey',
      'cage-rescue',
      'my-orchard',
      'chase-thief',
      'travel-bund',
      'courtyard-chess',
    ] as const) {
      const result = await memory.service.carromBulletins(memory.session, game);
      expect(result.published).toEqual([{ ...entry, compensation, title: game }]);
    }
    for (const param of ['xiangqi-five', 'not-registered', 'carrom-club']) {
      expect((await post('draft?game=' + param, 5, { announcements: [] })).statusCode).toBe(422);
    }
    for (const invalid of ['carrom-club', 'unregistered', 'xiangqi-five?game=cops-robbers']) {
      expect(
        (
          await f.app.inject({
            url: '/api/control/game-announcements/' + invalid,
            headers,
            cookies,
          })
        ).statusCode,
      ).toBe(422);
    }
    expect((await post('publish?game=not-registered', 5)).statusCode).toBe(422);
    memory.advance(60000);
    expect((await post('publish', 5)).statusCode).toBe(422);
    expect((await memory.service.carromBulletins(memory.session)).published).toEqual([entry]);
  } finally {
    await f.app.close();
  }
});
