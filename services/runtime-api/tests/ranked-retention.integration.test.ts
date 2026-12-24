import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { openDatabase } from '@coffeeeeffoc/service-kit';
import { sql } from 'drizzle-orm';
import { createCompetitionStore } from '../src/competition/store.js';
import { createRankedStore } from '../src/competition/ranked-store.js';
import { retireRankedRuns, retentionContract } from '../src/competition/ranked-maintenance.js';
import type { Rule } from '../src/competition/types.js';
import type { RankedRule, RankedRun } from '../src/competition/ranked-types.js';

// The registry loads all retained rules before starting the bounded Python check.
it('the hourly worker accepts the actual ranked registry and retained Night versions', async () => {
  const contract = await retentionContract();
  const worker = fileURLToPath(
    new URL('../../../infra/backend-update/ranked-retention.py', import.meta.url),
  );
  const checked = execFileSync(
    process.platform === 'win32' ? 'python' : 'python3',
    [
      '-I',
      '-B',
      '-c',
      "import json,runpy,sys; print(json.dumps(runpy.run_path(sys.argv[1])['checked_contract'](json.load(sys.stdin))))",
      worker,
    ],
    { input: JSON.stringify(contract), encoding: 'utf8', timeout: 10000 },
  );
  expect(JSON.parse(checked)).toEqual(contract.rules);
  expect(contract.rules['night-overwatch']!.length).toBeGreaterThan(1);
  expect(contract.rules['letters-words2']).toContain('island-route-v1');
  await expect(
    retireRankedRuns([{ game: 'unknown', playerId: randomUUID(), id: randomUUID() }]),
  ).rejects.toMatchObject({ name: 'ZodError' });
}, 30000);

const url = process.env.COMPETITION_TEST_DATABASE_URL;
(url ? describe : describe.skip)('trusted ranked maintenance on isolated PostgreSQL', () => {
  let database: ReturnType<typeof openDatabase>;
  const previous = {
    url: process.env.RUNTIME_DATABASE_URL,
    control: process.env.COMPETITION_CONTROL_ENABLED,
  };
  beforeAll(() => {
    if (!url || new URL(url).pathname !== '/competition_test')
      throw Error('Use isolated competition_test');
    database = openDatabase(url, 'runtime');
    process.env.RUNTIME_DATABASE_URL = url;
    process.env.COMPETITION_CONTROL_ENABLED = 'false';
  });
  afterAll(async () => {
    if (previous.url === undefined) delete process.env.RUNTIME_DATABASE_URL;
    else process.env.RUNTIME_DATABASE_URL = previous.url;
    if (previous.control === undefined) delete process.env.COMPETITION_CONTROL_ENABLED;
    else process.env.COMPETITION_CONTROL_ENABLED = previous.control;
    await database?.close();
  });
  it('retires expired puzzles in a mixed batch and preserves live runs on repeated calls', async () => {
    const { rankedRules } = (await import(
      new URL('../rules/ranked-games.mjs', import.meta.url).href
    )) as { rankedRules: RankedRule[] };
    const registry = new Map(rankedRules.map((rule) => [rule.id, rule]));
    const lobby = createCompetitionStore(database.db, new Map());
    let at = Date.now();
    const store = createRankedStore(database.db, registry, lobby.identityDetails, () => at);
    const selected = [];
    const expected = [];
    for (const [game, board] of [
      ['cops-robbers', 'quick'],
      ['xiangqi-five', 'tactics'],
      ['courtyard-chess', 'tactics'],
    ] as const) {
      const { playerId } = await lobby.guestSession({ game });
      for (const expired of [true, false]) {
        at = Date.now() - (expired ? 86401000 : 0);
        const { id } = await store.create(playerId, game, board, '1', registry.get(game)!.version);
        selected.push({ id, playerId, game });
        if (expired) expected.push(id);
      }
    }
    for (let i = 0; i < 2; i++) {
      expect(await retireRankedRuns(selected)).toEqual({ ready: expected, skipped: 3 });
    }
    for (const { id } of selected) {
      const [row] = await database.db.execute(
        sql`select data->>'status' status from runtime.competition_matches where id=${`ranked-run:${id}`}`,
      );
      expect(row?.status).toBe(expected.includes(id) ? 'finished' : 'active');
    }
  });
  it('loads the actual registry and preserves unknown Night rules and boards untouched', async () => {
    const at = Date.now();
    const duel = (await import(new URL('../rules/night.mjs', import.meta.url).href))
      .default as Rule;
    const rule = (await import(new URL('../rules/night-ranked.mjs', import.meta.url).href))
      .default as RankedRule;
    const competition = createCompetitionStore(database.db, new Map([[duel.id, duel]]), () => at);
    const owner = (await competition.guestSession({ game: rule.id })).playerId;
    const store = createRankedStore(
      database.db,
      new Map([[rule.id, rule]]),
      competition.identityDetails,
      () => at,
    );
    const run = await store.create(
      owner,
      rule.id,
      'level-corridor-01',
      'corridor-01',
      rule.version,
      randomUUID(),
    );
    const read = async (id: string) =>
      (
        await database.db.execute(
          sql`select data from runtime.competition_matches where id=${`ranked-run:${id}`}`,
        )
      )[0]?.data as RankedRun;
    const obsolete = {
      ...(await read(run.id)),
      version: 'night-input-replay-v8',
      expiresAt: at - 1,
    };
    await database.db.execute(
      sql`update runtime.competition_matches set data=${JSON.stringify(obsolete)}::jsonb where id=${`ranked-run:${run.id}`}`,
    );
    const unknown = {
      ...obsolete,
      version: rule.version,
      id: randomUUID(),
      board: 'deleted-board',
      boardKey: 'deleted-board',
      state: { keep: 'unknown' },
    };
    await database.db.execute(
      sql`insert into runtime.competition_matches values(${`ranked-run:${unknown.id}`},${unknown.boardKey},${JSON.stringify(unknown)}::jsonb,${at})`,
    );
    const contract = await retentionContract();
    expect(contract).toMatchObject({
      version: 2,
      maxAgeMs: 86400000,
      rules: { 'night-overwatch': expect.arrayContaining([rule.version]) },
    });
    const selected = [obsolete, unknown].map(({ id, game, playerId }) => ({ id, game, playerId }));
    const first = await retireRankedRuns(selected);
    expect(first).toEqual({ ready: [], skipped: 2 });
    expect(await read(run.id)).toEqual(obsolete);
    expect(await read(unknown.id)).toEqual(unknown);
    expect(await retireRankedRuns(selected)).toEqual(first);
    const wallet = (
      await database.db.execute(
        sql`select data from runtime.competition_matches where id=${`night-assets:${owner}`}`,
      )
    )[0]!.data as { reservations: Record<string, { status: string }> };
    expect(wallet.reservations[`run:${run.id}`]!.status).toBe('reserved');
  });
});
