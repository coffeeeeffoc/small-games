import {
  campaignVersion,
  itinerary,
  stations,
} from '../../../games/local/letters-words2/voyage/campaign.js';

export const lettersCampaign = {
  id: 'letters-words2',
  title: '词屿 · 航线闯关',
  version: campaignVersion,
  boards: [
    {
      id: 'campaign',
      title: '航线进度',
      description: '按顺序完成每站六题，独立答对至少五题方可通关。进度相同则先比较正确数。',
      guestAllowed: true,
      scoreUnit: '站',
      secondaryUnit: 'steps',
    },
  ],
  create(board, seed, levelId) {
    const level = Number(levelId);
    if (
      board !== 'campaign' ||
      String(level) !== levelId ||
      !Number.isInteger(level) ||
      level < 1 ||
      level > stations.length
    )
      throw new Error('Invalid station');
    return { level, order: itinerary(level, seed), done: 0, correct: 0 };
  },
  apply(state, frames) {
    const station = stations[state.level - 1];
    for (const { input, ticks } of frames) {
      const entry = station.entries[state.order[state.done]];
      if (
        !entry ||
        ticks !== 0 ||
        !input ||
        Object.keys(input).length !== 1 ||
        typeof input.answer !== 'string' ||
        input.answer.length > 80 ||
        !/^[a-z '-]*$/.test(input.answer)
      )
        throw new Error('Invalid station answer');
      if (input.answer === entry.word) state.correct++;
      state.done++;
    }
    return state;
  },
  result({ level, done, correct, order }) {
    const complete = done === order.length;
    return {
      complete,
      eligible: complete && correct >= Math.ceil(order.length * 0.8),
      score: complete ? level : 0,
      secondary: order.length - correct,
    };
  },
};
