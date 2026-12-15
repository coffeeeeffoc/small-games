// Only the local classic controller can call this. Ranked input never accepts items.
import { STEP_HZ } from './session.js';

export function useSupply(run, id, owned) {
  const game = run.game;
  if (
    !owned ||
    run.mode !== 'endless' ||
    run.status !== 'playing' ||
    !game.active ||
    !['pulse', 'swap', 'slow'].includes(id) ||
    run.supplies?.includes(id)
  )
    return false;
  if (id === 'pulse') {
    if (!game.board.length) return false;
    const before = game.board;
    const z = Math.max(...before.map((c) => c.z));
    game.board = before.filter((c) => c.z !== z);
    game.events.push({
      type: 'revive',
      before,
      after: game.board.slice(),
      removed: before.filter((c) => c.z === z),
    });
  } else if (id === 'swap') {
    // Test legal replacements on a copy. Even a completely blocked spawn must
    // preserve the queue, held piece, RNG and unused item on the live run.
    const test = Object.create(game);
    test.events = [];
    const pool = game.config.shapes.filter((s) => s.id !== game.active.id && test.spawn(s));
    if (!pool.length) return false;
    game.spawn(pool[Math.floor(game.random() * pool.length)]);
    run.fallTicks = 0;
  } else run.slowUntil = run.ticks + 12 * STEP_HZ;
  (run.supplies ??= []).push(id);
  run.assisted = true;
  return true;
}
