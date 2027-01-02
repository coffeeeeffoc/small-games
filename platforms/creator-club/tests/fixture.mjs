// Never connects to an existing DB or to the shared preview. This also keeps
// staged photos of friends and mail free of other players' names and messages.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { randomUUID, randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sql } from 'drizzle-orm';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { createControlStore } from '../../../services/management-api/dist/admin/control-store.js';
import { createControlService } from '../../../services/management-api/dist/admin/control-service.js';
import { createCompetitionStore } from '../../../services/runtime-api/dist/competition/store.js';
import { createRankedStore } from '../../../services/runtime-api/dist/competition/ranked-store.js';
import { registerCompetition } from '../../../services/runtime-api/dist/competition/routes.js';
import { rankedRules } from '../../../services/runtime-api/rules/ranked-games.mjs';
import chase from '../../../services/runtime-api/rules/chase.mjs';
import cops from '../../../services/runtime-api/rules/cops.mjs';
import street from '../../../services/runtime-api/rules/realtime.mjs';
import rescue from '../../../services/runtime-api/rules/rescue.mjs';
import courtyard from '../../../services/runtime-api/rules/courtyard.mjs';
import chess from '../../../services/runtime-api/rules/chess.mjs';
import { repo, clubGames } from '../stage.mjs';

const Fastify = createRequire(path.join(repo, 'services/runtime-api/package.json'))('fastify');
const docker = (args, input, env = process.env) =>
  execFileSync('docker', args, {
    encoding: 'utf8',
    windowsHide: true,
    timeout: 65000,
    input,
    env,
    stdio: ['pipe', 'pipe', 'pipe'],
  }).trim();
const scripts = [
  '010-competition',
  '011-competition-profiles',
  '012-three-choose-two',
  '013-competition-identities',
  '014-player-sessions',
  '016-night-chat',
  '017-night-presence',
  '018-night-direct-messages',
  '019-carrom-club',
  '020-carrom-community',
  '021-carrom-rankings',
  '022-carrom-wallet',
  '023-game-clubs',
  '024-tetracube-club',
  '025-skybound-club',
  '026-orchard-bulletin',
  '027-cage-rescue-club',
  '028-chase-thief-club',
  '029-travel-bund-club',
  '030-courtyard-chess-club',
];
const adminMigrations = [
  '002-control-center',
  '003-night-overwatch-control',
  '004-tetracube-control',
  '005-night-operations',
  '006-skybound-control',
  '007-my-orchard-control',
  '008-chase-thief-control',
  '009-travel-bund-control',
  '010-courtyard-chess-control',
];
const password = () => randomBytes(28).toString('hex');
export async function fixture(now = Date.now) {
  const tag = 'creator-' + randomUUID();
  const managementKey = password(),
    runtimeKey = password();
  let container, runtime, management, app;
  const close = async () => {
    try {
      await app?.close();
      await runtime?.close();
      await management?.close();
    } finally {
      if (container && /^[a-f0-9]{64}$/.test(container)) {
        const owner = docker([
          'inspect',
          '-f',
          '{{index .Config.Labels "small-games.fixture"}}',
          container,
        ]);
        assert.equal(owner, tag);
        docker(['stop', '-t', '4', container]);
        container = null;
      }
    }
  };
  try {
    container = docker(
      [
        'run',
        '--rm',
        '-d',
        '--name',
        tag,
        '--label',
        'small-games.fixture=' + tag,
        '-p',
        '127.0.0.1::5432',
        '-e',
        'POSTGRES_USER=platform_owner',
        '-e',
        'POSTGRES_DB=club_test',
        '-e',
        'POSTGRES_PASSWORD',
        '--tmpfs',
        '/var/lib/postgresql/data:rw,size=240m',
        'postgres:17.6-alpine',
      ],
      undefined,
      { ...process.env, POSTGRES_PASSWORD: password() },
    );
    const port = docker(['port', container, '5432/tcp']).split(':').pop();
    assert(/^\d+$/.test(port));
    for (let i = 0; i < 90; i++) {
      try {
        docker([
          'exec',
          container,
          'pg_isready',
          '-h',
          '127.0.0.1',
          '-U',
          'platform_owner',
          '-d',
          'club_test',
        ]);
        break;
      } catch {
        if (i === 89) throw Error('Fixture database unavailable');
        await delay(380);
      }
    }
    const psql = (input) =>
      docker(
        [
          'exec',
          '-i',
          container,
          'psql',
          '-XqAt',
          '-v',
          'ON_ERROR_STOP=1',
          '-U',
          'platform_owner',
          '-d',
          'club_test',
        ],
        input,
      );
    psql(`revoke all on database club_test from public;
    revoke all on schema public from public;
    create role management_app login password '${managementKey}';
    create role runtime_app login password '${runtimeKey}';
    grant connect on database club_test to management_app,runtime_app;
    create schema runtime; grant usage on schema runtime to runtime_app;
    create table runtime.schema_version(version integer primary key);
    insert into runtime.schema_version values(1);grant select on runtime.schema_version to runtime_app;
    create schema admin_console;create table admin_console.schema_version(version int primary key);
    insert into admin_console.schema_version values(1);grant usage on schema admin_console to management_app;
    grant select on admin_console.schema_version to management_app;`);
    for (const [folder, files] of [
      ['migrations', scripts],
      ['admin-console/migrations', adminMigrations],
    ]) {
      for (const file of files)
        psql(await readFile(path.join(repo, 'infra', folder, file + '.sql'), 'utf8'));
    }
    const url = (user, key) => `postgres://${user}:${key}@127.0.0.1:${port}/club_test`;
    management = openDatabase(url('management_app', managementKey), 'management');
    runtime = openDatabase(url('runtime_app', runtimeKey), 'runtime');
    await runtime.check();
    const admin = createControlService(
      createControlStore(management.db),
      'https://admin.example.test',
    );
    const session = {
      githubId: '123',
      login: 'fixture',
      email: 'club@example.test',
      expiresAt: Date.now() + 3600000,
    };
    assert.equal(
      await admin.access.identify(
        { ...session, emails: [session.email] },
        new Set([session.email]),
      ),
      session.email,
    );
    const store = createCompetitionStore(
      runtime.db,
      new Map([cops, street, chess, rescue, chase, courtyard].map((rule) => [rule.id, rule])),
      now,
    );
    const ranked = createRankedStore(
      runtime.db,
      new Map(rankedRules.map((rule) => [rule.id, rule])),
      async () => ({ authenticated: true }),
    );
    const backend = async (origin) => {
      assert(!app);
      app = Fastify();
      await registerCompetition(
        app,
        store,
        { COMPETITION_ORIGINS: origin },
        undefined,
        undefined,
        ranked,
      );
      const base = await app.listen({ host: '127.0.0.1', port: 0 });
      return base + '/api/competition/v1';
    };
    // A data-only draft must not be visible to the Runtime and the Runtime
    // role cannot read drafts or publish its own grant. No management mock.
    await assert.rejects(
      runtime.db.execute(sql`select draft from carrom_operations.game_bulletins`),
      (e) => (e.cause || e).code === '42501',
    );
    const manage = async (id, i, coins = 80 + 10 * i) => {
      assert(clubGames.includes(id) || id === rescue.id || id === chase.id || id === courtyard.id);
      const now = Date.now();
      const title = [
        '海湾小队集合',
        '港口夜巡通知',
        '竹林棋会开场',
        '云港补给已送达',
        '晴港开航补给',
        '院子里开棋啦',
      ][i];
      const item = {
        id: 'opening',
        enabled: true,
        title,
        body: [
          '海湾的钟声响了。试试让两名队员守住路口，第三名从侧面包抄。',
          '第一班夜巡从岔路口出发。安排两人守住出口，再派第三名队员追赶。',
          '今日棋谱是「十字路口」。先找两条线的交点，再留一辆车接应。',
          '感谢参与云海竞速。领取金币补给后，请在商店查看新涂装。',
          '新的追捕委托已经送达。领取金币，换一套喜欢的装扮再出发吧！',
          '领取开局的金币，试试小羊和小狼棋子。',
        ][i],
        startsAt: now - 10000,
        endsAt: now + 7200000,
        compensation: { coins, claimUntil: now + 3600000 },
      };
      const draft = await admin.writeCarromBulletins(session, 0, '隔离测试写入公告', [item], id);
      assert.deepEqual(draft.published, []);
      await assert.rejects(
        admin.writeCarromBulletins(session, 0, '过期版本', undefined, id),
        (e) => e.code === 'VERSION_CONFLICT',
      );
      const published = async () =>
        runtime.db.execute(
          sql`select announcements from carrom_operations.game_published where game=${id}`,
        );
      assert.deepEqual((await published())[0].announcements, []);
      await admin.writeCarromBulletins(session, draft.revision, '隔离测试发布公告', undefined, id);
      assert.deepEqual((await published())[0].announcements, [item]);
      assert.deepEqual((await admin.carromBulletins(session)).published, []);
      return item;
    };
    // Shift only the expiry of a purchased sticker pack in this throwaway database.
    const expire = async (id, player) => {
      assert(clubGames.includes(id) || id === rescue.id);
      const expired = await runtime.db.execute(sql`update runtime.carrom_wallets
     set wallet=jsonb_set(wallet,'{expires,tea-stickers}','0',false)
     where game=${id} and player_id=${player} and (wallet->'expires'->>'tea-stickers')::bigint>${Date.now()} returning player_id`);
      assert.equal(expired.length, 1);
    };
    const sweep = async (code) => {
      await store.sweepRooms();
      const rows = await runtime.db.execute(
        sql`select data->>'status' as status from runtime.competition_rooms where code=${code}`,
      );
      return rows[0]?.status;
    };
    return { close, manage, backend, expire, sweep };
  } catch (error) {
    await close();
    throw error;
  }
}

export async function companion(
  api,
  id,
  nick,
  build = id === courtyard.id ? courtyard.version : undefined,
) {
  const request = async (path, body, token, version = build) => {
    assert.equal(new URL(api).hostname, '127.0.0.1');
    const response = await fetch(api + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        ...(token ? { authorization: 'Bearer ' + token } : {}),
        ...(version ? { 'X-Game-Build': version } : {}),
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(response.status, 200, path);
    return response.json();
  };
  const guest = await request('/sessions/guest', { game: id });
  await request('/me', { nickname: nick }, guest.token);
  const call = (key, body) => request('/games/' + id + key, body, guest.token);
  await call('/club/presence', {});
  return {
    id: guest.playerId,
    call,
    generic: (path, body) => request(path, body, guest.token),
    withBuild: (version, key, body) => request('/games/' + id + key, body, guest.token, version),
    send: (text, recipientId) =>
      call('/club/messages', { requestId: randomUUID(), text, recipientId }),
  };
}
