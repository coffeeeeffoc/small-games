import {
  LEVELS,
  createRun,
  stepRun,
  chooseUpgrade,
} from '../../../games/local/ashfall-front/src/core.mjs';
import {
  CRAFTS,
  MISSIONS,
} from '../../../games/local/vibeJam-myself-nullrange/assets/scripts/core/content.ts';
import {
  createRun as fly,
  step,
} from '../../../games/local/vibeJam-myself-nullrange/assets/scripts/core/rules.ts';
import * as legacyContent from './frozen/nullrange-v1/content.ts';
import * as legacyFlight from './frozen/nullrange-v1/rules.ts';
import {
  FRONT,
  RANGE,
  versionOf,
  groundCommands,
  flightCommands,
  isOrder,
} from '../../../platforms/competition/sortie/arena.ts';

function generate(front, levelId, seed, flight) {
  if (front) {
    const index = LEVELS.findIndex((m) => m.id === levelId);
    if (index < 0) throw Error('Invalid stage');
    return {
      level: index + 1,
      required: index,
      game: createRun(index, { seed, singleLevel: true }),
    };
  }
  const { MISSIONS, CRAFTS, fly } = flight;
  const mission = MISSIONS.find((m) => CRAFTS.some((c) => levelId === m.id + '-' + c.id));
  const craft = mission && CRAFTS.find((c) => levelId === mission.id + '-' + c.id);
  if (!craft) throw Error('Invalid mission or aircraft');
  const index = MISSIONS.indexOf(mission);
  const required = Math.max(
    index,
    craft.unlock ? MISSIONS.findIndex((m) => m.id === craft.unlock) + 1 : 0,
  );
  return { level: index + 1, required, game: fly(mission, craft) };
}

// The wire clock is 120 Hz. Both simulations run at 60 Hz. Menus cost no
// simulation ticks and only a currently offered free upgrade can consume one.
function replay(front, r, frames, flight) {
  let total = 0;
  if (!Array.isArray(frames) || !frames.length || frames.length > 1200)
    throw Error('Invalid frames');
  const g = r.game;
  for (const frame of frames) {
    if (!frame || Object.keys(frame).length !== 2) throw Error('Invalid frame');
    const { input, ticks } = frame;
    if (!Number.isSafeInteger(ticks) || ticks % 2 || ticks < 0 || (total += ticks) > 2400)
      throw Error('Invalid time');
    if (!ticks) {
      if (
        !front ||
        typeof input?.upgrade !== 'string' ||
        Object.keys(input).length !== 1 ||
        !chooseUpgrade(g, input.upgrade)
      )
        throw Error('Invalid upgrade');
      continue;
    }
    if (!isOrder(input) || (front ? input.scan : input.ax !== 0 || input.ay !== 0))
      throw Error('Invalid command');
    const command = front ? groundCommands(input) : flightCommands(input);
    for (let i = 0; i < ticks; i += 2) {
      if (front ? g.phase !== 'playing' : g.status !== 'running') throw Error('Unexpected input');
      if (front) stepRun(g, command);
      else flight.step(g, command);
      r.steps++;
    }
  }
  r.score = Math.max(0, Math.round(g.score));
}
function ranked(id, title, flight) {
  const front = id === FRONT;
  return {
    id,
    title,
    version: versionOf(id),
    boards: [
      {
        id: 'campaign',
        title,
        scoreUnit: '关',
        secondaryUnit: 'milliseconds',
        guestAllowed: true,
        description: '仅收录完成核验的无辅助战役。同关优先用时更短的记录。',
      },
    ],
    create(board, seed, levelId) {
      if (board !== 'campaign') throw Error('Invalid campaign');
      return { run: { ...generate(front, levelId, seed, flight), steps: 0, score: 0 } };
    },
    apply(state, frames) {
      // Reject a bad batch as a whole, including any valid inputs before it.
      const next = structuredClone(state);
      replay(front, next.run, frames, flight);
      return next;
    },
    result({ run }) {
      const g = run.game,
        status = front ? g.phase : g.status;
      const cleared = status === 'won';
      return {
        complete: cleared || status === 'lost',
        cleared,
        eligible: cleared && run.steps > 0 && !g.assisted && !g.retried,
        score: cleared ? run.level : 0,
        secondary: Math.round((run.steps * 1000) / 60),
      };
    },
  };
}
export const frontRanked = ranked(FRONT, '灰烬防线');
export const rangeRanked = {
  ...ranked(RANGE, '零域', { MISSIONS, CRAFTS, fly, step }),
  previous: {
    ...ranked(RANGE, '零域', {
      MISSIONS: legacyContent.MISSIONS,
      CRAFTS: legacyContent.CRAFTS,
      fly: legacyFlight.createRun,
      step: legacyFlight.step,
    }),
    version: 'nullrange-dogfight-v1',
  },
};
