import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fresh, valid, restore } from '../creator/Orchard.ts';
import { Game } from '../creator/Game.ts';
import {
  applyBulletinReceipt,
  receiptKey,
  startBulletinClaim,
} from '../creator/BulletinReceipt.ts';

const me = '00000000-0000-4000-8000-000000000001';
const receipt = { id: 'welcome-123', coins: 120 };
const key = receiptKey(me, receipt.id);
const tick = () => new Promise((resolve) => setImmediate(resolve));

test('bulletin receipts survive old saves and remain idempotent through serialization', () => {
  const old = fresh();
  old.coins = 40;
  delete old.bulletinPending;
  delete old.bulletinReceipts;
  const save = restore(old);
  assert.equal(save.coins, 40);
  assert(valid(save));
  assert.deepEqual(save.bulletinPending, []);
  assert(startBulletinClaim(save, me, receipt.id));
  assert(startBulletinClaim(save, me, receipt.id));
  assert.deepEqual(save.bulletinPending, [key]);
  const reloaded = restore(JSON.parse(JSON.stringify(save)));
  assert(!applyBulletinReceipt(reloaded, me, { ...receipt, coins: -10 }));
  assert(applyBulletinReceipt(reloaded, me, receipt));
  assert.equal(reloaded.coins, 160);
  assert.deepEqual(reloaded.bulletinPending, []);
  assert.deepEqual(reloaded.bulletinReceipts, [key]);
  assert(!applyBulletinReceipt(reloaded, me, receipt));
  assert(!startBulletinClaim(reloaded, me, receipt.id));
  assert.equal(restore(JSON.parse(JSON.stringify(reloaded))).coins, 160);
});

test('interrupted and unsaved claims can be recovered after the announcement expires', async () => {
  let active = true;
  let attempts = 0;
  let issued = false;
  let failWrite = true;
  let saved;
  const observed = [];
  const g = new Game(
    fresh(),
    {
      write: async (value) => {
        if (value.bulletinReceipts.includes(key) && failWrite) {
          failWrite = false;
          return false;
        }
        saved = JSON.parse(JSON.stringify(value));
        return true;
      },
      close() {},
    },
    {
      music() {},
      sound() {},
      async network(input, expectedMe) {
        observed.push(input.action);
        if (input.action === 'weather') return { me, version: 1 };
        if (input.action === 'announcements')
          return {
            me,
            announcements: active
              ? [
                  {
                    id: receipt.id,
                    title: '果园礼物',
                    body: '补偿金币',
                    coins: issued ? 0 : receipt.coins,
                    claimed: issued,
                    ...(issued ? { receipt } : {}),
                  },
                ]
              : [],
          };
        assert.equal(input.action, 'claim-announcement');
        assert.equal(expectedMe, me);
        assert.equal(input.id, receipt.id);
        attempts++;
        issued = true;
        if (attempts === 1)
          throw Object.assign(new Error('lost response'), { code: 'SERVICE_UNAVAILABLE' });
        return { me, receipt };
      },
    },
  );
  const paint = { text() {}, image() {}, box() {} };
  const tap = (id) => {
    g.draw(paint, 740, 0, true);
    assert(
      g.hits.some((hit) => hit.id === id),
      id,
    );
    g.activate(id);
  };
  g.go('journal');
  tap('announcements');
  await tick();
  assert.equal(g.page, 'announcements');
  tap('bulletin-claim');
  await tick();
  assert.equal(attempts, 1);
  assert.equal(g.save.coins, 0);
  assert.deepEqual(saved.bulletinPending, [key]);
  active = false;
  g.go('journal');
  tap('announcements');
  await tick();
  tap('bulletin-retry');
  await tick();
  assert.equal(attempts, 2);
  g.draw(paint, 740, 0, true);
  assert(!g.hits.some((h) => h.id === 'bulletin-refresh'));
  assert.equal(g.save.coins, 0); // unsuccessful local commit cannot credit the wallet
  assert.deepEqual(g.save.bulletinPending, [key]);
  tap('bulletin-retry');
  await tick();
  assert.equal(attempts, 3);
  assert.equal(g.save.coins, 120);
  assert.deepEqual(saved.bulletinPending, []);
  g.draw(paint, 740, 0, true);
  assert(!g.hits.some((h) => h.id === 'bulletin-refresh'));
  assert.deepEqual(saved.bulletinReceipts, [key]);
  active = true;
  g.go('journal');
  tap('announcements');
  await tick();
  g.draw(paint, 740, 0, true);
  assert(!g.hits.some((hit) => hit.id === 'bulletin-claim'));
  assert.equal(attempts, 3);
  assert.equal(g.save.coins, 120);
  assert(observed.includes('announcements'));
});

test('weather replies and autosaves cannot overwrite an in-flight bulletin commit', async () => {
  let finishWeather, finishPending;
  const writes = [];
  const g = new Game(
    fresh(),
    {
      async write(value) {
        const saved = JSON.parse(JSON.stringify(value));
        writes.push(saved);
        if (saved.bulletinPending.includes(key) && !saved.bulletinReceipts.length)
          await new Promise((resolve) => {
            finishPending = resolve;
          });
        return true;
      },
      close() {},
    },
    {
      music() {},
      sound() {},
      async network(input) {
        if (input.action === 'weather')
          return new Promise((resolve) => {
            finishWeather = resolve;
          });
        if (input.action === 'announcements')
          return {
            me,
            announcements: [
              {
                id: receipt.id,
                title: '补偿',
                body: '金币到账',
                coins: receipt.coins,
                claimed: false,
              },
            ],
          };
        return { me, receipt };
      },
    },
  );
  const paint = { text() {}, image() {}, box() {} };
  const tap = (id) => {
    g.draw(paint, 740, 0, true);
    assert(
      g.hits.some((hit) => hit.id === id),
      id,
    );
    g.activate(id);
  };
  g.go('journal');
  tap('announcements');
  await tick();
  tap('bulletin-claim');
  await tick();
  assert(g.saving);
  assert(finishPending);
  const count = writes.length;
  finishWeather({ me, time: Date.now() + 120000, version: g.save.climate.policy.version });
  await tick();
  assert.equal(await g.persist(), false);
  assert.equal(writes.length, count);
  finishPending();
  await tick();
  assert.equal(g.save.coins, receipt.coins);
  assert.deepEqual(writes.at(-1).bulletinReceipts, [key]);
  assert.equal(restore(writes.at(-1)).coins, receipt.coins);
});

test('only populated home has a moving ticker, mailbox opens the pictured letter or next grant', async () => {
  const titles = ['雨过天晴', '新苗到家'];
  const announcements = titles.map((title, i) => ({
    id: 'post' + i,
    title,
    body: '欢迎',
    coins: i ? 50 : 0,
    claimed: false,
  }));
  const requests = [];
  const g = new Game(
    fresh(),
    { write: async () => true, close() {} },
    {
      music() {},
      sound() {},
      async network(input) {
        requests.push(input.action);
        return input.action === 'announcements' ? { me, announcements } : { me, version: 1 };
      },
    },
  );
  const lines = [],
    paint = {
      text(...args) {
        lines.push(args);
      },
      image() {},
      box() {},
    };
  const draw = () => {
    lines.length = 0;
    g.draw(paint, 740, 0, true);
    return g.hits.map((h) => h.id);
  };
  assert(!draw().includes('bulletin-ticker'));
  await tick();
  assert(draw().includes('bulletin-ticker'));
  assert(draw().includes('mailbox'));
  assert(draw().includes('backpack'));
  assert(g.bulletins.hasGrant(g));
  const x = lines.find((p) => p[0] === '雨')[1];
  g.clock += 1.1;
  draw();
  assert(lines.find((p) => p[0] === '雨')[1] < x);
  assert.deepEqual(requests, ['weather', 'announcements']);
  g.activate('bulletin-ticker');
  await tick();
  assert(!draw().includes('bulletin-claim'));
  assert(lines.some((p) => p[0] === titles[0]));
  assert(!g.playing);
  g.activate('close');
  assert.equal(g.page, 'home');
  draw();
  g.activate('mailbox');
  await tick();
  assert(draw().includes('bulletin-claim'));
  assert(lines.some((p) => p[0] === titles[1]));
  g.activate('close');
  g.save.reduced = true;
  g.clock += 6.1;
  draw();
  assert(g.hits.find((h) => h.id === 'bulletin-ticker').label.includes(titles[1]));
  g.dispose();
});

test('empty inbox is final, a failed request is recoverable and stale mail cannot reappear', async () => {
  let reply,
    attempt = 0;
  const g = new Game(
    fresh(),
    { write: async () => true, close() {} },
    {
      music() {},
      sound() {},
      async network(input) {
        if (input.action === 'weather') return { me, version: 1 };
        attempt++;
        if (attempt === 1) return new Promise((resolve) => (reply = resolve));
        if (attempt === 2) throw Error('unavailable');
        return { me, announcements: [] };
      },
    },
  );
  const labels = [],
    paint = {
      text(v) {
        labels.push(v);
      },
      image() {},
      box() {},
    };
  const draw = () => {
    labels.length = 0;
    g.draw(paint, 648, 0, true);
    return g.hits.map((h) => h.id);
  };
  assert(draw().includes('mailbox'));
  g.activate('mailbox');
  await tick();
  assert(draw().includes('bulletin-refresh'));
  g.activate('bulletin-refresh');
  await tick();
  reply({
    me,
    announcements: [{ id: 'old', title: '旧来信', body: '旧内容', coins: 1, claimed: false }],
  });
  await tick();
  assert(!draw().includes('bulletin-refresh'));
  assert(labels.includes('暂无来信'));
  assert(!labels.includes('重新读取'));
  g.activate('close');
  assert.equal(g.page, 'home');
  for (let i = 0; i < 5; i++) assert(!draw().includes('bulletin-ticker'));
  assert(!g.bulletins.hasGrant(g));
  assert.equal(attempt, 3);
  g.play();
  assert(draw().includes('mailbox'));
  g.activate('mailbox');
  await tick();
  assert(!draw().includes('bulletin-refresh'));
  g.activate('close');
  assert.equal(g.page, 'play');
  g.dispose();
});
