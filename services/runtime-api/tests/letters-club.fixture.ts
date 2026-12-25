import { expect } from 'vitest';

type Guest = { token: string };
type Response = {
  id: string;
  levelId: string;
  seed: number;
  error: string;
  wallet: { games: number; balance: number };
  accepted: boolean;
  me: { value: number };
};
export async function checkCiyuCampaign(
  get: (path: string) => Promise<Response>,
  post: (
    path: string,
    data: Record<string, unknown>,
    guest?: Guest,
    status?: number,
  ) => Promise<Response>,
  a: Guest,
) {
  const campaign = await import(
    new URL('../../../games/local/letters-words2/voyage/campaign.js', import.meta.url).href
  );
  const input = { board: 'campaign', levelId: '1', version: campaign.campaignVersion };
  expect((await post('/runs', { ...input, levelId: '2' }, a, 422)).error).toBe('LEVEL_LOCKED');
  const before = (await get('/club/wallet')).wallet;
  for (const correct of [4, 5, 6]) {
    const run = await post('/runs', input);
    const runPath = '/runs/' + run.id;
    const frames = campaign.itinerary(1, run.seed).map((slot: number, i: number) => ({
      ticks: 0,
      input: { answer: i < correct ? campaign.stations[0].entries[slot].word : '' },
    }));
    await post(runPath + '/actions', { seq: 1, frames });
    const settled = await post(runPath + '/finish', { seq: 1 });
    expect(settled.accepted).toBe(correct >= 5);
    expect(await post(runPath + '/finish', { seq: 1 })).toEqual(settled);
    const after = (await get('/club/wallet')).wallet;
    expect(after.balance).toBe(before.balance + (correct >= 5 ? 10 : 0));
    expect(after.games).toBe(before.games + correct - 4);
  }
  expect((await get('/club/rankings?board=level-score&mode=campaign&level=1')).me.value).toBe(600);
  expect((await post('/runs', { ...input, levelId: '2' })).levelId).toBe('2');
}
