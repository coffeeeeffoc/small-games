import assert from 'node:assert/strict';
import test from 'node:test';
import realtime from '../../../services/runtime-api/rules/realtime.mjs';
import { createLivePreview } from '../../../games/local/cops-robbers-realtime/src/engine.js';
import {
  patrolChallenges,
  chessChallenges,
} from '../../../services/runtime-api/rules/club-challenges.mjs';
import { levels } from '../../../games/local/cops-robbers/src/levels.js';
import { quickTrials, quickSolutions } from '../../../games/local/cops-robbers/src/quick-trials.js';
import { relayLevels } from '../../../games/local/cops-robbers/src/relay.js';
import {
  optimalSolutions,
  optimalRelaySolutions,
} from '../../../games/local/cops-robbers/src/optimal-solutions.js';
import { CHALLENGES } from '../../../games/submodules/xiangqi-five/challenges.js';
import { legalActions } from '../../../games/submodules/xiangqi-five/computer.js';

for (const [mode, maps, proofs] of [
  ['campaign', levels, optimalSolutions],
  ['quick', quickTrials, quickSolutions],
  ['relay', relayLevels, optimalRelaySolutions],
]) {
  test('verify all 120 ' + mode + ' maps through the Runtime replay contract', () => {
    assert.equal(maps.length, 120);
    for (const [index, map] of maps.entries()) {
      const number = index + 1;
      const game = patrolChallenges.create(mode, 'seed', String(number));
      for (const plan of proofs[map.id]) {
        // A stay is sent as the selected player's current road node.
        const actor = Math.max(
          0,
          plan.findIndex((cell, k) => cell !== game.position.cops[k]),
        );
        patrolChallenges.apply(game, [{ input: { actor, target: plan[actor] }, ticks: 0 }]);
        assert.deepEqual(game.position.cops, plan, mode + ' ' + number);
      }
      assert.deepEqual(
        patrolChallenges.result(game),
        { complete: true, eligible: true, score: number, secondary: proofs[map.id].length },
        mode + ' ' + number,
      );
    }
  });
}
test('validate every chess exercise and the legal reply at each combination', () => {
  const openings = {
    'rook-bridge': [14, 41],
    'horse-leg': [21, 40],
    'elephant-eye': [55, 39],
    'cannon-link': [11, 47],
    'pawn-return': [11, 20],
    'break-threat': [67, 13],
    crossroads: [43, 40],
    'cannon-cross': [43, 40],
  };
  assert.equal(CHALLENGES.length, 8);
  for (const [index, puzzle] of CHALLENGES.entries()) {
    const state = chessChallenges.create('tactics', 'seed', String(index + 1));
    const [from, to] = openings[puzzle.id];
    chessChallenges.apply(state, [{ ticks: 0, input: { from, to } }]);
    if (puzzle.goal === 'two-turn') {
      assert.equal(state.position.ply, 2);
      assert.equal(state.position.turn, 'red');
      assert(!chessChallenges.result(state).complete);
      const replies = legalActions(state.position).map(({ from, to }) =>
        chessChallenges.result(
          chessChallenges.apply(structuredClone(state), [{ ticks: 0, input: { from, to } }]),
        ),
      );
      assert(
        replies.some((r) => r.eligible && r.complete && r.secondary === 2),
        puzzle.id,
      );
      assert(
        replies.some((r) => !r.eligible),
        puzzle.id,
      );
    } else {
      assert.deepEqual(chessChallenges.result(state), {
        eligible: true,
        complete: true,
        secondary: 1,
        score: index + 1,
      });
    }
  }
});
test('reject invalid map numbers, fabricated score fields and illegal continuations', () => {
  for (const id of ['0', '1.5', '01', '-1', '121', 'Infinity', 'constructor'])
    assert.throws(() => patrolChallenges.create('campaign', '', id));
  for (const mode of ['__proto__', 'escape', 'constructor'])
    assert.throws(() => patrolChallenges.create(mode, '', '1'));
  for (const input of [
    { actor: 0, target: 3 },
    { actor: 0, target: 1, score: 1 },
    { actor: 30, target: 1 },
    { actor: 0, target: -1 },
  ]) {
    assert.throws(() =>
      patrolChallenges.apply(patrolChallenges.create('quick', '', '1'), [{ input, ticks: 0 }]),
    );
  }
  const puzzle = chessChallenges.create('tactics', '', '1');
  const valid = { ticks: 0, input: { from: 14, to: 41 } };
  assert.throws(() => chessChallenges.apply(puzzle, [{ ...valid, ticks: 9 }]));
  chessChallenges.apply(puzzle, [valid]);
  assert.throws(() => chessChallenges.apply(puzzle, [valid]));
});

test('online route previews match the authoritative exits for every live escape map', () => {
  let blocked = 0,
    ok = 0;
  for (let seed = 0; seed < 100; seed++) {
    const match = realtime.initial(seed, 'escape', 'pursuer');
    realtime.advance(match, 2800);
    const view = realtime.view(match, 1);
    const snapshot = structuredClone(view);
    const path = createLivePreview(view.map);
    for (const [i, actor] of view.robbers.entries()) {
      if (actor.caught) continue;
      for (const { x, y } of view.exits) {
        const proposal = path(view, i, { x, y }, 'robber');
        let allowed = true;
        try {
          realtime.action(match, { type: 'move', actor: i, x, y }, 2800, 1);
        } catch {
          allowed = false;
        }
        if (allowed) ok++;
        else blocked++;
        assert.equal(!!proposal, allowed, [seed + 1, i, x, y].join('/'));
      }
    }
    assert.deepEqual(view, snapshot);
  }
  assert(ok > 0 && blocked > 0);
});
