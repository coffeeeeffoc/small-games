import { newRun, score } from '../../../games/local/skybound-odyssey/src/flight.mjs';
import {
  CAMPAIGN,
  VERSION,
  validateFrames,
  replay,
} from '../../../games/local/skybound-odyssey/src/protocol.mjs';
export default {
  id: 'skybound-odyssey',
  title: '无界滑行',
  version: VERSION,
  boards: [
    {
      id: 'campaign',
      title: '公平航线',
      scoreUnit: '关',
      secondaryUnit: 'milliseconds',
      guestAllowed: true,
      description: '只记初始赤狐、无额外配装的核验通关。同关按滑行用时升序。',
    },
    {
      id: 'endless',
      title: '无尽星海',
      scoreUnit: '分',
      secondaryUnit: 'milliseconds',
      guestAllowed: true,
      description: '初始赤狐的无尽得分，里程与拾星合计，同分用时短者优先。',
    },
  ],
  create(board, seed, levelId) {
    const assisted = levelId?.startsWith('journey-') === true;
    const id = assisted ? levelId.slice(8) : (levelId ?? 'endless');
    if (
      board === 'endless'
        ? id !== 'endless' || (!assisted && levelId !== undefined)
        : board !== 'campaign' || !CAMPAIGN.includes(id)
    )
      throw Error('Invalid route');
    return { assisted, run: newRun(id, seed) };
  },
  apply(state, frames) {
    validateFrames(frames);
    const r = state.run;
    if (r.status !== 'playing') throw Error('Already landed');
    if (r.route.id === 'endless') r.length = Infinity;
    replay(r, frames);
    return state;
  },
  result({ assisted, run: r }) {
    const complete = r.status !== 'playing',
      cleared = r.status === 'complete',
      endless = r.route.id === 'endless';
    return {
      complete,
      assisted,
      cleared,
      participated: r.clearedGaps > 0,
      eligible: !assisted && complete && r.clearedGaps > 0 && (endless || cleared),
      score: endless ? score(r) : cleared ? CAMPAIGN.indexOf(r.route.id) + 1 : 0,
      secondary: Math.round(r.tick / 0.12),
    };
  },
};
