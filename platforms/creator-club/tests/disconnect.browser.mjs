// A response is lost AFTER the server commits a debit. On the next visit the
// same transaction must be replayed, even if the page was closed completely.
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { clubGames } from '../stage.mjs';
import { phone, startBrowser, eventually } from './phone.mjs';
const says = (text) => (s) => s.text.some((line) => line.includes(text));
const has = (id) => (s) => s.hits.some((hit) => hit.id === id);
async function check(browser, id) {
  const p = await phone(browser, id, { label: 'reconnect' });
  try {
    const committed = [];
    await p.page.route('**/games/' + id + '/club/wallet', async (route) => {
      const req = route.request();
      if (req.method() !== 'POST' || req.postDataJSON()?.action !== 'drawPaid')
        return route.continue();
      const response = await route.fetch();
      assert.equal(response.status(), 200);
      const { wallet, prize } = await response.json();
      const { requestId } = req.postDataJSON();
      committed.push({ requestId, paid: wallet.paidSpins, prize, balance: wallet.balance });
      if (committed.length === 1) await route.abort('failed');
      else await route.fulfill({ response });
    });
    await p.enter();
    const owner = p.id;
    await p.steps('每日任务', '任务-sign');
    await p.until((s) => s.balance === 30, 'sign in');
    await p.steps('幸运转盘', '转动');
    await p.until((s) => s.text.some((t) => t.startsWith('获得')) && has('转动')(s), 'free award');
    const before = await p.state();
    await p.tap('转动');
    await eventually(() => committed.length > 0, 'debit');
    await p.until(has('转动'), 'released after lost response');
    assert.equal(committed.length, 1);
    const debit = committed[0];
    assert.equal(debit.paid, 1);
    assert(debit.prize);
    assert.equal(debit.balance, before.balance - 30 + (debit.prize.coins || 0));
    await p.enter();
    assert.equal(p.id, owner);
    await p.until((s) => s.balance === debit.balance, 'server balance on reload');
    await p.steps('每日任务', '幸运转盘', '转动');
    await p.until(
      (s) => s.text.some((t) => t.startsWith('获得')) && has('转动')(s),
      'original award replayed',
    );
    assert.equal(committed.length, 2);
    assert.deepEqual(committed[1], debit);
    assert.equal((await p.state()).balance, debit.balance);
    await p.steps('奖池明细', '转盘记录');
    const records = await p.until(says('· 金币'), 'paid spin recorded');
    assert.equal(records.text.filter((t) => t.includes('· 金币')).length, 1);
    assert.equal(records.text.filter((t) => t.includes('· 免费')).length, 1);
    await p.capture('receipt');
    await p.enter();
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    await p.page.route('**/games/' + id + '/match', async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      await gate;
      await route.continue();
    });
    await p.tap('对局大厅');
    const rooms = await p.state(),
      back = rooms.hits.find((h) => h.id === '返回');
    await p.tap('随机匹配');
    try {
      await p.until((s) => s.screen === 'rooms' && s.hits.length === 0, 'match action locked');
      await p.tapAt(back.x + back.w / 2, back.y + back.h / 2, rooms);
      assert.equal((await p.state()).screen, 'rooms');
    } finally {
      release();
    }
    const waiting = await p.screen('room');
    assert.equal(waiting.roomState, 'waiting');
    await delay(300);
    await p.enter();
    await p.steps('对局大厅', '返回房间');
    const restored = await p.screen('room');
    assert.equal(restored.room, waiting.room);
    await p.steps('退出房间', '确认');
    await p.screen('rooms');
    assert.deepEqual(p.errors, []);
    console.log('CLUB_RESUME_OK', id);
  } catch (error) {
    console.error(id, p.errors, (await p.state())?.text?.slice(-9));
    await p.capture('error').catch(() => {});
    throw error;
  } finally {
    await p.clean();
  }
}
const args = process.argv.slice(2),
  browser = await startBrowser();
try {
  for (const id of args.length ? args : clubGames) await check(browser, id);
} finally {
  await browser.close();
}
