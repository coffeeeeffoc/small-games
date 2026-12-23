// An input trace, not a teleport. Replay the same controls in the runtime API.
import {
  HZ,
  start,
  run,
  scene,
  itinerary,
  route,
  distance,
  heading,
  chaseInfo,
  tokenColor,
} from '../src/night/trail.mjs';

export const still = { x: 0, z: 0, yaw: 0, pitch: 0, zoom: 1 };

export function solve(def, seed) {
  const game = start(def, seed),
    frames = [];
  const line = itinerary(def.start, def.end);
  function send(input, ticks = 0) {
    frames.push({ input, ticks });
    return run(game, input, ticks);
  }
  const press = (op, value = 0) => send({ op, value });
  function go(p, step = 520, hide = false) {
    const c = game.cam,
      d = distance(c, p),
      ticks = Math.min(step, Math.max(1, Math.ceil((d * HZ) / 6.2)));
    const k = Math.max(d, (ticks * 6.2) / HZ);
    send(
      { ...still, x: (p.x - c.x) / k, z: (p.z - c.z) / k, sprint: true, yaw: heading(c, p), hide },
      ticks,
    );
  }
  function walkTo(goal) {
    for (const p of route(game.cam, goal).slice(1)) {
      for (let i = 0; i < 40 && distance(game.cam, p) > 0.05; i++) go(p);
      if (distance(game.cam, p) > 0.05) throw Error('Path blocked near ' + JSON.stringify(p));
    }
  }
  if (def.mode === 'detect') {
    go(line.point(2.3));
    press('inspect');
    press('flip');
    press('replay');
    send(still, HZ * 4);
    const people = scene(game).people;
    const index =
      def.method === 'swap' ? people.findIndex((p) => p.bag === tokenColor(game)) : game.answer;
    press('pick', index);
    walkTo(def.end);
    press('inspect');
    for (const [i, d] of [...game.def.code].entries()) {
      const value = Number(d);
      for (let n = 0; n < Math.min(value, 10 - value); n++) press('wheel', i + (value > 5 ? 3 : 0));
    }
    press('unlock');
  } else if (def.mode === 'tail') {
    send(still, HZ);
    press('pick', game.answer);
    while (game.state === 'playing') {
      const { p, range } = chaseInfo(game);
      if (game.phase === 2 && range < 3.2) {
        press('catch');
        break;
      }
      if (game.phase === 1 && (game.glance || game.warning)) {
        send({ ...still, hide: true }, 24);
        continue;
      }
      const dest = game.phase === 2 ? p : line.point(Math.max(0, game.travel - 8.1));
      if (distance(game.cam, dest) < 0.26) send(still, 24);
      else go(dest, 24);
    }
  } else if (def.mode === 'odd') {
    for (const [i, p] of game.items.entries()) {
      if (!p.turned) continue;
      walkTo(line.point(2 + i * 6.55));
      press('pick', i);
    }
  } else throw Error('Unknown mission');
  if (game.state !== 'won')
    throw Error(def.id + ' ended with ' + game.state + ' near ' + JSON.stringify(game.cam));
  return { game, frames };
}
