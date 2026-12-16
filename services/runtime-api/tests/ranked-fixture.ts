import { createRankedRuns } from '../src/competition/ranked-runs.js';
import { CompetitionError } from '../src/competition/types.js';
import type {
  RankedRule,
  RankedRun,
  Receipt,
  RunRepository,
  Settlement,
} from '../src/competition/ranked-types.js';

export function memoryRuns() {
  const runs = new Map<string, RankedRun>();
  const receipts = new Map<string, Receipt>();
  const results = new Map<string, Settlement>();
  const locks = new Map<string, Promise<unknown>>();
  const repository: RunRepository = {
    async create(run, _auth, initialize) {
      const previous = locks.get(run.id) ?? Promise.resolve();
      const operation = previous
        .catch(() => {})
        .then(async () => {
          if (!runs.has(run.id)) {
            await initialize?.();
            runs.set(run.id, structuredClone(run));
          }
          return structuredClone(runs.get(run.id)!);
        });
      locks.set(run.id, operation);
      return operation;
    },
    async mutate(id, change) {
      const previous = locks.get(id) ?? Promise.resolve();
      const operation = previous
        .catch(() => {})
        .then(async () => {
          const existing = runs.get(id);
          if (!existing) throw new CompetitionError('RUN_NOT_FOUND', 404);
          const run = structuredClone(existing);
          const pending = new Map<string, Receipt>();
          let result: Settlement | undefined;
          const output = await change({
            run,
            receipt: async (seq) => receipts.get(`${id}:${seq}`),
            saveReceipt: async (seq, receipt) => {
              pending.set(`${id}:${seq}`, receipt);
            },
            record: async (entry) => {
              result = entry;
            },
          });
          runs.set(id, run);
          for (const [key, receipt] of pending) receipts.set(key, structuredClone(receipt));
          if (result) results.set(id, structuredClone(result));
          return output;
        });
      locks.set(id, operation);
      return operation;
    },
  };
  return { repository, runs, receipts, results };
}

export const rule: RankedRule = {
  id: 'sample',
  title: 'Sample',
  version: 'v1',
  boards: [
    {
      id: 'endless',
      title: 'Endless',
      guestAllowed: true,
      description: '',
      scoreUnit: '层',
      secondaryUnit: 'milliseconds',
    },
    {
      id: 'members',
      title: 'Members',
      guestAllowed: false,
      description: '',
      scoreUnit: '层',
      secondaryUnit: 'milliseconds',
    },
  ],
  create: () => ({ ticks: 0 }),
  apply(state, frames) {
    const game = state as { ticks: number };
    for (const frame of frames) {
      if (Object.keys(frame.input).length) throw new Error('Only wait is accepted');
      game.ticks += frame.ticks;
    }
    return game;
  },
  result: (state) => ({
    complete: (state as { ticks: number }).ticks >= 120,
    eligible: true,
    score: (state as { ticks: number }).ticks,
    secondary: 1000,
  }),
};
export function setup(game = rule.id) {
  const memory = memoryRuns();
  let time = 1000;
  const rules = new Map([[game, { ...rule, id: game }]]);
  const authenticated = async (playerId: string) => ({ authenticated: playerId === 'member' });
  const build = () => createRankedRuns(memory.repository, rules, authenticated, () => time);
  return {
    ...memory,
    service: build(),
    build,
    rules,
    advance: (ms: number) => {
      time += ms;
    },
  };
}
