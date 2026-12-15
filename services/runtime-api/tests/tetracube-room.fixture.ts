import { expect } from 'vitest';

type Player = { token: string };
type View = {
  code: string;
  capacity: number;
  status: string;
  players: unknown[];
  state: { lanes: { turn: number }[] };
  results: { rated: boolean }[];
  wallet: { balance: number };
};
type Fixture = {
  a: Player;
  b: Player;
  other: Player;
  guest: () => Promise<Player>;
  get: (path: string, user?: Player) => Promise<View>;
  post: (
    path: string,
    body: Record<string, unknown>,
    user?: Player,
    status?: number,
  ) => Promise<View>;
  clock: { now: number | undefined };
};
// Only the isolated competition_test HTTP fixture uses this clock.
export async function checkOrbitRooms({ a, b, other, guest, get, post, clock }: Fixture) {
  const relay = await post('/rooms', { mode: 'relay' });
  expect(relay.capacity).toBe(4);
  const members = [a, b, other, await guest()];
  for (const user of members.slice(1)) await post('/rooms/join', { code: relay.code }, user);
  const relayPath = '/rooms/' + relay.code;
  for (const user of members) await post(relayPath + '/ready', {}, user);
  const view = await get(relayPath);
  expect(view.players).toHaveLength(4);
  expect(view.status).toBe('playing');
  await post(
    relayPath + '/actions',
    { seq: 1, action: { turn: 0, inputs: [{ action: 'drop' }] } },
    b,
    422,
  );
  clock.now = Date.now() + 3500;
  const laneAction = (turn: number, seq = 1) => ({
    seq,
    action: { turn, inputs: [{ action: 'drop' }] },
  });
  // After countdown: the wrong seat is rejected, a miss changes pilots
  // and neither a stale turn nor the previous pilot can consume turn 1.
  await post(relayPath + '/actions', laneAction(0), b, 422);
  expect((await post(relayPath + '/actions', laneAction(0))).state.lanes[0].turn).toBe(1);
  clock.now += 1200;
  await post(relayPath + '/actions', laneAction(0), b, 422);
  await post(relayPath + '/actions', laneAction(1, 2), a, 422);
  expect((await post(relayPath + '/actions', laneAction(1), b)).state.lanes[0].turn).toBe(2);
  await post(relayPath + '/leave', {});
  const { solution } = await import(
    new URL('../../../games/local/tetracube/assets/scripts/core/arena.js', import.meta.url).href
  );
  const pair = await post('/rooms', { mode: 'pair' });
  await post('/rooms/join', { code: pair.code }, b);
  const pairPath = '/rooms/' + pair.code;
  await post(pairPath + '/ready', {});
  const shared = await post(pairPath + '/ready', {}, b);
  clock.now += 3000;
  const first = solution(shared.state)[0];
  const [actor, partner] = first.action === 'move' ? [a, b] : [b, a];
  const confirm = (revision: number) => ({ action: 'drop', revision, ready: true });
  const commands = (...inputs: unknown[]) => ({ seq: 1, action: { turn: 0, inputs } });
  await post(pairPath + '/actions', commands(first, confirm(1)), actor);
  await post(pairPath + '/actions', commands(confirm(0)), partner, 422);
  expect((await get(pairPath)).state.lanes[0].turn).toBe(0);
  expect(
    (await post(pairPath + '/actions', commands(confirm(1)), partner)).state.lanes[0].turn,
  ).toBe(1);
  await post(pairPath + '/leave', {});
  const nextDay = Math.ceil(Date.now() / 86400000) * 86400000;
  // Play one minute either side of Shanghai midnight and UTC midnight.
  // Use fresh guest sessions per boundary, keeping each match inside its TTL.
  for (const boundary of [-480, 0]) {
    clock.now = nextDay + (boundary - 2) * 60000;
    const host = await guest(),
      peer = await guest();
    let balance = 0;
    for (const side of [-1, 1]) {
      const rated = side === -1 || boundary === -480;
      clock.now = nextDay + (boundary + side) * 60000;
      const race = await post('/rooms', { mode: 'race' }, host);
      const path = '/rooms/' + race.code;
      await post('/rooms/join', { code: race.code }, peer);
      await post(path + '/ready', {}, host);
      let current = await post(path + '/ready', {}, peer);
      clock.now += 3000;
      await post(
        path + '/actions',
        { seq: 1, action: { turn: 0, inputs: [{ action: 'drop' }] } },
        peer,
      );
      for (let turn = 0; turn < 5; turn++) {
        current = await post(
          path + '/actions',
          {
            seq: turn + 1,
            action: { turn, inputs: solution(current.state) },
          },
          host,
        );
        clock.now += 550;
      }
      expect(current.status).toBe('finished');
      expect(current.results.map((r) => r.rated)).toEqual([rated, rated]);
      if (rated) balance += 10;
      for (const user of [host, peer])
        expect((await get('/club/wallet', user)).wallet.balance).toBe(balance);
    }
  }
  clock.now = undefined;
}
