// Deterministic smoke test, not an estimate of human win rates.
import assert from 'node:assert/strict';
import { variants } from '../rules/catalog.mjs';
import { create, play, DRAW } from '../rules/game.mjs';
import { choose } from '../rules/strategy.mjs';
import { submitHand } from '../rules/special.mjs';

for (const { id } of variants) {
  const wins = [0, 0, 0, 0];
  let total = 0;
  for (let i = 0; i < 16; i++) {
    let seed = 9000 + i;
    const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const state = create(id);
    while (state.winner === -1 && state.ply < 2050) {
      if (state.family === 'hill') {
        for (let j = 0; j < 3; j++) submitHand(state, j, 1 + Math.floor(rng() * 3));
      } else {
        const action = choose(state, i < 8 ? 0 : 1, rng);
        assert(action, id + ' stalled at ' + state.ply);
        play(state, action, (n) => Math.floor(rng() * n));
      }
    }
    assert(state.winner >= 0 && state.winner <= DRAW, id + ' never finished');
    assert(state.reason, id);
    wins[state.winner]++;
    total += state.ply;
  }
  console.log(id, wins.join('/'), total / 16);
}
