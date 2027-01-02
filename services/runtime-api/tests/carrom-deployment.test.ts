import { cp, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, it } from 'vitest';

const workspaceRoot = fileURLToPath(new URL('../../../', import.meta.url));
const deploymentUrl = new URL('../../../scripts/deploy-tencent.mjs', import.meta.url).href;
const { prepareBackend } = await import(deploymentUrl);

it('packages an executable carrom rule with its engine and content, without shipping its UI', async () => {
  const temporary = await mkdtemp(path.join(tmpdir(), 'carrom-deployment-'));
  const workspace = path.join(temporary, 'workspace');
  const destination = path.join(temporary, 'backend');
  const writeFixture = async (name: string, contents = 'fixture') => {
    const target = path.join(workspace, name);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, contents);
  };
  try {
    // Only unrelated backend files are stubs. The rule and shared game modules below
    // use production bytes, so an incomplete release fails when Node loads the result.
    await Promise.all([
      writeFixture('package.json', JSON.stringify({ name: 'deployment-fixture', type: 'module' })),
      writeFixture('pnpm-lock.yaml', 'lockfileVersion: 9.0\n'),
      writeFixture('pnpm-workspace.yaml', 'packages: []\n'),
      ...[
        'ad-config',
        'content-schema',
        'game-artifact',
        'game-contract',
        'release-contract',
        'service-kit',
      ].map((name) => writeFixture(`packages/${name}/dist/index.js`, 'export {};\n')),
      ...[
        'services/runtime-api/dist/main.js',
        'services/kart-server/src/main.ts',
        'games/local/place-and-clear/src/engine.js',
        'games/local/flick-arena/src/engine.mjs',
        'games/local/carding-car/assets/scripts/main.ts',
        'games/local/cops-robbers-realtime/src/engine.js',
        'games/local/vibeJam-myself-history-guess/src/engine.js',
        'games/local/vibeJam-myself-history-guess/public/data.json',
      ].map((name) => writeFixture(name)),
      writeFixture(
        'games/local/carrom-club/package.json',
        JSON.stringify({ name: 'carrom-club', type: 'module' }),
      ),
      writeFixture('games/local/carrom-club/index.html', '<html>UI must stay out</html>'),
      writeFixture(
        'games/local/carrom-club/src/render.mjs',
        'throw new Error("UI must stay out");',
      ),
      writeFixture('games/local/carrom-club/public/board.svg', '<svg/>'),
    ]);
    for (const name of [
      'services/runtime-api/rules/carrom.mjs',
      'services/runtime-api/rules/letters-campaign.mjs',
      'games/local/letters-words2/engine.js',
      'games/local/letters-words2/challenge.js',
      'games/local/letters-words2/voyage/campaign.js',
      'services/runtime-api/rules/ranked-games.mjs',
      'services/runtime-api/rules/club-challenges.mjs',
      'games/submodules/xiangqi-five/game.js',
      'games/submodules/xiangqi-five/challenges.js',
      'games/submodules/xiangqi-five/computer.js',
      'games/local/cops-robbers/src',
      'services/runtime-api/rules/night-ranked.mjs',
      'services/runtime-api/rules/tetracube-ranked.mjs',
      'services/runtime-api/rules/tetracube.mjs',
      'services/runtime-api/rules/skybound.mjs',
      'services/runtime-api/rules/rescue.mjs',
      'services/runtime-api/rules/courtyard.mjs',
      'games/local/courtyard-chess/rules/boards.mjs',
      'games/local/courtyard-chess/rules/catalog.mjs',
      'games/local/courtyard-chess/rules/game.mjs',
      'games/local/courtyard-chess/rules/special.mjs',
      'games/local/courtyard-chess/rules/problems.mjs',
      'platforms/competition/sortie/arena.ts',
      'games/local/ashfall-front/src/core.mjs',
      'games/local/ashfall-front/src/duel.mjs',
      'games/local/ashfall-front/src/levels.mjs',
      'games/local/ashfall-front/src/weapons.mjs',
      'games/local/vibeJam-myself-nullrange/assets/scripts/core/content.ts',
      'games/local/vibeJam-myself-nullrange/assets/scripts/core/duel.ts',
      'games/local/vibeJam-myself-nullrange/assets/scripts/core/rules.ts',
      'games/local/vibeJam-myself-nullrange/assets/scripts/core/terrain.ts',
      'games/local/vibeJam-myself-nullrange/assets/scripts/core/flight-geometry.ts',
      'services/runtime-api/rules/ashfall.mjs',
      'services/runtime-api/rules/nullrange.mjs',
      'services/runtime-api/rules/sortie.mjs',
      'services/runtime-api/rules/frozen/nullrange-v1',
      'services/runtime-api/rules/frozen/courtyard-v1',
      'services/runtime-api/rules/chase.mjs',
      'services/runtime-api/rules/bund.mjs',
      'games/local/travel-bund/src/night/trail.mjs',
      'games/local/chase-thief/assets/scripts/core/cases.ts',
      'games/local/chase-thief/assets/scripts/core/simulation.ts',
      'games/local/chase-thief/assets/scripts/core/route.ts',
      'games/local/chase-thief/assets/scripts/core/race.ts',
      'services/runtime-api/rules/skybound-ranked.mjs',
      'games/local/tetracube/assets/scripts/core/session.js',
      'games/local/tetracube/assets/scripts/core/arena.js',
      'games/local/tetracube/assets/scripts/core/campaign.js',
      'games/local/tetracube/assets/scripts/core/engine.js',
      'games/local/tetracube/assets/scripts/core/config.js',
      'games/local/skybound-odyssey/src/content.mjs',
      'games/local/skybound-odyssey/src/flight.mjs',
      'games/local/skybound-odyssey/src/progression.mjs',
      'games/local/skybound-odyssey/src/protocol.mjs',
      'games/local/skybound-odyssey/src/race.mjs',
      'games/local/night-overwatch/assets/scripts/core/Duel.ts',
      'games/local/night-overwatch/assets/scripts/core/Replay.ts',
      'games/local/night-overwatch/assets/scripts/core/Simulation.ts',
      'games/local/night-overwatch/assets/scripts/core/MissionCatalog.ts',
      'games/local/night-overwatch/assets/scripts/core/Progression.ts',
      'games/local/night-overwatch/assets/scripts/core/Data.ts',
      'games/local/night-overwatch/assets/scripts/core/Flight.ts',

      'games/local/cage-rescue/src/core.mjs',
      'games/local/cage-rescue/src/levels.mjs',
      'games/local/tower-brake/engine.mjs',
      'games/local/tower-brake/levels.mjs',
      'games/local/carrom-club/src/core.mjs',
      'games/local/carrom-club/src/content.mjs',
      'games/local/carrom-club/src/friends-core.mjs',
      'games/local/carrom-club/src/friends-content.mjs',
      'games/local/carrom-club/src/club-wallet.mjs',
    ]) {
      const target = path.join(workspace, name);
      await mkdir(path.dirname(target), { recursive: true });
      await cp(path.join(workspaceRoot, name), target, { recursive: true });
    }

    await prepareBackend(destination, workspace);

    const rankedUrl = pathToFileURL(
      path.join(destination, 'services/runtime-api/rules/ranked-games.mjs'),
    ).href;
    const { rankedRules } = await import(rankedUrl);
    expect(rankedRules.map((item: { id: string }) => item.id)).toEqual([
      'cage-rescue',
      'tower-brake',
      'night-overwatch',
      'tetracube',
      'skybound-odyssey',
      'chase-thief',
      'ashfall-front',
      'vibeJam-myself-nullrange',
      'travel-bund',
      'cops-robbers',
      'xiangqi-five',
      'courtyard-chess',
      'letters-words2',
    ]);
    for (const item of rankedRules.filter((rule: { id: string }) =>
      ['cage-rescue', 'tower-brake'].includes(rule.id),
    ))
      expect(item.create('endless', 123).game.mode).toBe('endless');

    for (const name of ['ashfall', 'nullrange']) {
      const url = pathToFileURL(
        path.join(destination, 'services/runtime-api/rules', name + '.mjs'),
      ).href;
      const { default: duel } = await import(url);
      const state = duel.initial(123);
      expect(duel.result(state).finished).toBe(false);
      expect(duel.view(state).game).toBeDefined();
      expect(duel.durationMs).toBe(92500);
    }
    const chaseUrl = pathToFileURL(
      path.join(destination, 'services/runtime-api/rules/chase.mjs'),
    ).href;
    const { default: sprint, chaseRanked } = await import(chaseUrl);
    expect(sprint.initial(123).lanes).toHaveLength(2);
    expect(chaseRanked.create('campaign', 123, 'port-18').run.level).toBe(18);
    const bundUrl = pathToFileURL(
      path.join(destination, 'services/runtime-api/rules/bund.mjs'),
    ).href;
    const { default: race, bundRanked } = await import(bundUrl);
    expect(race.initial(123, 'sprint').lanes).toHaveLength(2);
    expect(bundRanked.create('campaign', 123, '12').run.level).toBe(12);
    const rescueUrl = pathToFileURL(
      path.join(destination, 'services/runtime-api/rules/rescue.mjs'),
    ).href;
    const { default: rescue } = await import(rescueUrl);
    expect(rescue.id).toBe('cage-rescue');
    expect(rescue.initial(123, 'split').lanes).toHaveLength(2);
    const carromDirectory = path.join(destination, 'games/local/carrom-club');
    expect((await readdir(carromDirectory)).sort()).toEqual(['package.json', 'src']);
    expect((await readdir(path.join(carromDirectory, 'src'))).sort()).toEqual([
      'club-wallet.mjs',
      'content.mjs',
      'core.mjs',
      'friends-content.mjs',
      'friends-core.mjs',
    ]);
    const packagedRuleUrl = pathToFileURL(
      path.join(destination, 'services/runtime-api/rules/carrom.mjs'),
    ).href;
    const { default: rule } = await import(packagedRuleUrl);
    const initial = rule.initial();
    expect(rule.id).toBe('carrom-club');
    expect(initial.game.coins).toHaveLength(19);
    expect(initial.game.queen).toBe('board');
    expect(rule.view(initial, 0).scores).toEqual([0, 0]);
    const next = rule.action(
      initial,
      { type: 'shoot', x: 500, dx: 1, dy: 0, power: 0.05, expectedShot: 0 },
      100,
      0,
    );
    expect(next.game.shots).toBe(1);
    expect(next.game.phase).toBe('ready');
    expect(next.game.turn).toBe(1);
    const friendsUrl = pathToFileURL(path.join(carromDirectory, 'src/friends-core.mjs')).href;
    const friends = await import(friendsUrl);
    const four = friends.createMultiplayerMatch({
      mode: 'colors',
      players: ['a', 'b', 'c', 'd'].map((id) => ({ id })),
    });
    expect(four.players).toHaveLength(4);
    expect(
      friends.applyMultiplayerShot(four, {
        playerId: 'a',
        position: 500,
        dx: 0,
        dy: -1,
        power: 0.2,
      }).state.shots,
    ).toBe(1);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}, 30000);
