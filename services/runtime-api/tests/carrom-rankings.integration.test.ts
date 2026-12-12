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
it('首关从固定初态重演，清台以前和以后均不能补报成绩', async () => {
  const rules = await import(new URL('../rules/carrom.mjs', import.meta.url).href);
  const winning = { position: 500, dx: -355, dy: -610, power: 0.44 };
  expect(rules.lessonNumber('first-touch')).toBe(1);
  expect(rules.verifyLesson('first-touch', [winning])).toMatchObject({ score: 301 });
  expect(rules.verifyLesson('first-touch', [winning]).physicsMs).toBeGreaterThan(1000);
  expect(rules.verifyLesson('first-touch', [{ ...winning, dx: 1, dy: 0 }])).toBeNull();
  expect(rules.verifyLesson('first-touch', [winning, winning])).toBeNull();
  expect(rules.verifyLesson('unknown', [winning])).toBeNull();
});
(url ? it : it.skip)(
  '验证通关操作、授奖重试、关卡分榜、重名玩家和改名',
  async () => {
    if (!url || new URL(url).pathname !== '/competition_test')
      throw Error('isolated competition_test required');
    const db = openDatabase(url, 'runtime'),
      app = Fastify(),
      people: string[] = [];
    let clock = Date.now();
    const engine = (await import(
      new URL('../../../games/local/carrom-club/src/friends-core.mjs', import.meta.url).href
    )) as Engine;
    const store = createCarromStore(db.db, engine, [], () => clock);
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
      expect(response.statusCode, response.body).toBe(status);
      return response.json();
    }
    try {
      await registerCompetition(
        app,
        createCompetitionStore(db.db, new Map()),
        {},
        undefined,
        store,
      );
      const guest = async () => {
        const user = await request('/sessions/guest', undefined, { game: 'carrom-club' });
        people.push(user.playerId);
        await request('/me', user.token, { name: '相同棋名' });
        return user;
      };
      const users = [await guest(), await guest()];
      const levelId = 'first-touch',
        shots = [{ position: 500, dx: -355, dy: -610, power: 0.44 }];
      for (const user of users) {
        const attemptId = randomUUID();
        await request('/carrom/club/lessons/start', user.token, { attemptId, levelId });
        clock += 3000;
        if (user === users[0]) {
          await request('/carrom/club/lessons/finish', users[1].token, { attemptId, shots }, 410);
          await request('/carrom/club/lessons/finish', user.token, { attemptId, score: 300 }, 422);
          await request(
            '/carrom/club/lessons/finish',
            user.token,
            { attemptId, shots: [{ ...shots[0], dx: 1, dy: 0 }] },
            422,
          );
        }
        await Promise.all(
          [0, 1].map(() =>
            request('/carrom/club/lessons/finish', user.token, { attemptId, shots }),
          ),
        );
      }
      const board = async (kind: string) =>
        request('/carrom/club/rankings?board=' + kind, users[0].token);
      const result = await board('level-score&levelId=first-touch');
      const matched = result.entries.filter((p: { id: string }) => people.includes(p.id));
      expect(matched).toHaveLength(2);
      expect(matched.map((p: { id: string }) => p.id)).toEqual(people);
      expect(BigInt(matched[0].publicId) < BigInt(matched[1].publicId)).toBe(true);
      expect(result.me).toMatchObject({ id: people[0], name: '相同棋名', value: 301 });
      expect((await board('level-time&levelId=first-touch')).me.value).toBe(3000);
      expect((await board('progress')).me.value).toBe(1);
      expect((await board('points')).me).toBeNull();
      expect((await board('level-score&levelId=diagonal')).me).toBeNull();
      await request('/me', users[0].token, { name: '新棋友' });
      expect((await board('progress')).me).toMatchObject({
        name: '新棋友',
        id: people[0],
        value: 1,
      });
      // More than a full page of faster players. The viewer still has a real rank.
      const faster = await db.db.execute(sql`with seeded as (
        insert into runtime.competition_players(id,created_at)
        select gen_random_uuid(),0 from generate_series(1,205) returning id)
        insert into runtime.carrom_lesson_bests(player_id,level_id,level_number,best_score,best_ms)
        select id,'first-touch',1,200,1000 from seeded returning player_id`);
      people.push(...faster.map((row) => String(row.player_id)));
      const timed = await board('level-time&levelId=first-touch');
      expect(timed.entries).toHaveLength(200);
      expect(timed.entries[199].rank).toBe(200);
      expect(timed.me.rank).toBeGreaterThan(205);
      expect(timed.entries.some((p: { id: string }) => p.id === timed.me.id)).toBe(false);
      expect((await board('level-score&levelId=first-touch')).me.rank).toBe(result.me.rank);
    } finally {
      await app.close();
      for (const id of people) {
        await db.db.execute(sql`delete from runtime.competition_sessions where player_id=${id}`);
        await db.db.execute(sql`delete from runtime.competition_players where id=${id}`);
      }
      await db.close();
    }
  },
  30000,
);
