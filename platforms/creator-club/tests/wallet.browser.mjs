// Real test database, actual game controls, synthetic identities only.
// Drop the response after the debit, then restart the whole client.
import assert from 'node:assert/strict';
import { clubGames } from '../stage.mjs';
import { phone, startBrowser, eventually } from './phone.mjs';
import { localPreview } from './serve.mjs';
import { fixture } from './fixture.mjs';
const has = (id) => (s) => s.hits.some((h) => h.id === id);
const said = (text) => (s) => s.text.some((t) => t.includes(text));

async function credit(browser, server, id) {
  const p = await phone(browser, id, {
    url: server.base + id + '/',
    apiUrl: server.apiUrl,
    label: 'wallet',
  });
  const attempts = [];
  const snapshot = () =>
    p.page.evaluate(
      async () =>
        (
          await window.__competition.request(
            '/games/' + window.__competition.config.game + '/club/wallet',
          )
        ).wallet,
    );
  const posts = () => p.actions.filter((call) => call.endpoint.endsWith('/club/wallet'));
  try {
    await p.enter();
    const owner = p.id;
    await p.tap('每日任务');
    // A request without a durable ID must not reach the server.
    await p.page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === 'save') throw new DOMException('fixture', 'QuotaExceededError');
        return put.apply(this, args);
      };
    });
    await p.tap('任务-sign');
    await p.until(said('无法保存交易记录'), 'receipt failure');
    assert.equal((await snapshot()).balance, 0);
    assert.equal(posts().length, 0);
    await p.enter();
    await p.steps('每日任务', '任务-sign');
    await p.until((s) => s.balance === 30, 'signed in');
    await p.steps('幸运转盘', '转动');
    await p.until((s) => has('转动')(s) && said('获得')(s), 'free draw');
    const before = await snapshot();
    assert.equal(before.recentDraws.length, 1);
    assert.equal(before.paidSpins, 0);
    await p.page.route('**/games/' + id + '/club/wallet', async (route) => {
      const req = route.request();
      if (req.method() !== 'POST' || req.postDataJSON().action !== 'drawPaid')
        return route.continue();
      const response = await route.fetch();
      attempts.push({
        request: req.postDataJSON(),
        status: response.status(),
        body: await response.json(),
      });
      if (attempts.length === 1) return route.abort('failed');
      await route.fulfill({ response });
    });
    await p.tap('转动');
    await eventually(() => attempts.length === 1, 'server committed paid draw');
    await p.until(has('转动'), 'client saw lost response');
    const after = await snapshot();
    assert.equal(after.paidSpins, 1);
    assert.equal(after.recentDraws.length, 2);
    assert.equal(after.balance, before.balance - 30 + after.recentDraws[0].coins);
    await p.enter();
    await p.until((s) => s.balance === after.balance, 'authoritative balance on reload');
    assert.equal(p.id, owner);
    await p.steps('转盘', '转动');
    await eventually(() => attempts.length === 2, 'same receipt retried on reload');
    await p.until((s) => has('转动')(s) && said('获得')(s), 'replayed prize');
    assert.equal(attempts[0].status, 200);
    assert.equal(attempts[1].status, 200);
    assert.deepEqual(attempts[0].request, attempts[1].request);
    assert.deepEqual(attempts[0].body.prize, attempts[1].body.prize);
    assert.deepEqual(await snapshot(), after);
    assert.equal((await p.state()).balance, after.balance);
    assert.deepEqual(p.errors, []);
    console.log('CLUB_PAID_DRAW_RELOAD_OK', id);
  } finally {
    await p.clean();
  }
}
const args = process.argv.slice(2),
  ids = args.length ? args : clubGames;
const db = await fixture();
let server, browser;
try {
  server = await localPreview({ ids, backend: db.backend });
  browser = await startBrowser();
  for (const id of ids) await credit(browser, server, id);
} finally {
  await browser?.close();
  await server?.close();
  await db.close();
}
