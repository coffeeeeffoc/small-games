import test from 'node:test';
import assert from 'node:assert/strict';
import { creatorRewards } from '../src/creator-rewards.mjs';
import { GardenSession } from '../src/session.mjs';

test('Bilibili garden offers only configured and matching opportunities', async () => {
  const offers = [];
  const port = { available: false, offer(request) { offers.push(request); return { status: 'completed' }; } };
  const provider = creatorRewards(port);
  assert.equal(creatorRewards().available, false);
  const revive = { placement: 'revive', opportunityId: 'bullet-garden:revive' };
  assert.deepEqual(await provider.show(revive), { status: 'unavailable' });
  port.available = true;
  for (const placement of ['supply', 'mystery']) {
    assert.equal((await provider.show({ ...revive, placement })).status, 'unavailable');
  }
  assert.equal((await provider.show(revive)).status, 'completed');
  assert.deepEqual(offers, [{ id: revive.opportunityId, reward: { kind: 'revive' } }]);
});

test('leaving a paused garden run discards late supply completion', async () => {
  let resolve, cancelled = 0, disposed = 0;
  const provider = creatorRewards({
    available: true,
    offer(request) {
      assert.deepEqual(request, {id:'bullet-garden:supply',reward:{kind:'supply'}});
      return new Promise((done) => { resolve = done; });
    },
    cancel() { cancelled++; },
    dispose() { disposed++; },
  });
  const session = new GardenSession({ provider, adAvailable: () => provider.available });
  session.begin('ruins', { seed: 42 });
  const player = session.state.player;
  player.hp = 45;
  session.pause();
  const before = cancelled;
  const result = session.reward('supply');
  session.home();
  resolve({ status: 'completed' });
  assert.equal((await result).status, 'dismissed');
  assert.equal(player.hp, 45);
  assert.equal(cancelled, before + 1);
  session.dispose();
  assert.equal(disposed, 1);
});
