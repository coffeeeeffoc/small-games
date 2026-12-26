import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, browserOptions, savedValue } from './browser-helpers.mjs';
import { stations } from '../voyage/campaign.js';

const host = 'https://nas.hc2a5c9f0.nyat.app:29549';
const url = process.env.CIYU_TEST_PAGE || host + '/games-test/play/letters-words2/';
assert([host, 'http://127.0.0.1:43003'].includes(new URL(url).origin), 'Local rehearsal only');
const out = 'outputs/check/live/';
await mkdir(out, { recursive: true });
const b = await chromium.launch({ ...browserOptions, args: ['--no-proxy-server'] });
const pages = [],
  errors = [],
  lex = new Map(stations.flatMap((s) => s.entries).map((e) => [e.meaning, e.word]));
const by = (p, id) => p.locator('[data-voyage="' + id + '"]').first();
const heading = (p, page) => p.locator('#voyage[data-page="' + page + '"]').waitFor();
const tap = async (p, ...ids) => {
  for (const id of ids) {
    await by(p, id).tap();
  }
};
const shot = async (p, n) => {
  await p.waitForTimeout(370);
  await p.screenshot({ path: out + n + '.png' });
};
const request = (p, end, method = 'POST') =>
  p
    .waitForResponse((r) => r.url().endsWith(end) && r.request().method() === method, {
      timeout: 18000,
    })
    .then(async (r) => {
      const data = await r.json();
      assert(r.ok(), end + ' ' + r.status() + ' ' + data.code);
      return data;
    });
const entered = async (p, id, end, method) => {
  const hit = request(p, end, method);
  await tap(p, id);
  const result = await hit;
  await p.waitForTimeout(170);
  return result;
};
const waitIdle = async (p) => {
  await p.waitForFunction(
    () =>
      !['连接中…', '正在创建在线挑战…'].includes(
        document.querySelector('.voyage-reader')?.textContent,
      ),
  );
  await p.waitForTimeout(240);
};
async function create(index) {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  pages.push(p);
  p.setDefaultTimeout(16000);
  p.setDefaultNavigationTimeout(50000);
  p.on('pageerror', (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  p.on('response', async (r) => {
    if (!r.ok() && r.status() !== 304)
      console.log(
        index,
        r.status(),
        r.url().split('?')[0].split('/').at(-1),
        (await r.json().catch(() => ({}))).error,
      );
  });
  await p.goto(url);
  await p.waitForFunction(() => globalThis.SmallGamesServices?.status === 'ready');
  const me = await p.evaluate(async () => {
    if (!globalThis.__COMPETITION_CONFIG__.apiUrl.includes('/games-test/'))
      throw Error('not test service');
    const api = globalThis.SmallGamesServices.services;
    return (await api.session()).playerId;
  });
  assert(me);
  p.me = me;
  return p;
}
const api = (p, action, body) =>
  p.evaluate(
    ([action, body, id]) => globalThis.SmallGamesServices.services.club(action, body, id),
    [action, body, p.me],
  );
const room = (p, code) =>
  p.evaluate((code) => globalThis.SmallGamesServices.services.getRoom({ code }), code);
const read = async (p) =>
  p.evaluate(async () => {
    const db = await new Promise((r) => {
      const q = indexedDB.open('ciyu-voyage');
      q.onsuccess = () => r(q.result);
    });
    try {
      const get = (k) =>
        new Promise((r) => {
          const req = db.transaction('state').objectStore('state').get(k);
          req.onsuccess = () => r(req.result);
        });
      const s = await get('run'),
        bag = await get('bag');
      return { s, e: bag?.[s?.order[s.done]] };
    } finally {
      db.close();
    }
  });
async function challenge(p) {
  await tap(p, '拓展', '前往闯关', '第 1 站 · 英选中', '在线冲榜');
  const begin = await entered(p, '开始练习', '/runs');
  assert.equal(begin.levelId, '1');
  let proof;
  for (let i = 0; i < 6; i++) {
    await heading(p, 'practice');
    await p.waitForTimeout(160);
    const { s, e } = await read(p);
    assert.equal(s.done, i);
    assert(s.online);
    if (i === 5) proof = request(p, '/finish');
    const answer = s.choices.findIndex((item) => item.word === e.word);
    await tap(p, 'ABCD'[answer] + ' ' + e.meaning);
    if (i === 5) assert.equal((await proof).accepted, true);
    await p.waitForTimeout(200);
    await tap(p, i === 5 ? '查看收获  →' : '继续  →');
  }
  await heading(p, 'summary');
  await by(p, '查看闯关榜').waitFor();
  await shot(p, 'online-route');
  for (const board of ['progress', 'level-score', 'level-time']) {
    const top = await api(p, 'rankings', {
      board,
      mode: 'campaign',
      ...(board === 'progress' ? {} : { level: 1 }),
    });
    assert(top.me && top.me.value > 0, board);
    if (board === 'level-score') assert.equal(top.me.value, 600);
  }
  await tap(p, '返回首页');
  console.log('Online level 1 replay and three campaign boards passed');
}
async function oneWord(p, code) {
  let r = await room(p, code);
  if (r.state.finished) throw Error('unexpected finish');
  if (!r.state.words.find((w) => w.id === r.state.activeWordId)?.available) {
    r = await entered(p, '重排', '/actions');
  }
  const target = lex.get(r.state.meaning);
  assert(target, 'word in shared lexicon');
  for (const letter of target) {
    const tile = r.state.tiles.find(
      (t) => t.char.toLowerCase() === letter && !t.blocked && !r.state.selected.includes(t.id),
    );
    assert(tile, 'exposed tile ' + letter);
    for (const dir of ['往下', '往上']) {
      let i = 0;
      while (!(await by(p, tile.id).count()) && (await by(p, dir).count()) && i++ < 15)
        await tap(p, dir);
    }
    r = await entered(p, tile.id, '/actions');
  }
  r = await entered(p, '检查', '/actions');
  assert.equal(r.state.cleanCorrect, 1);
  await shot(p, 'battle');
}
async function play(a, b) {
  await Promise.all(
    [a, b].map(async (p) => {
      await tap(p, '拓展', '前往对战码头');
      await entered(p, '好友开房', '/rooms', 'GET');
    }),
  );
  const created = await entered(a, '公开建房', '/rooms');
  assert.equal(created.players[0].id, a.me);
  const code = created.code;
  await tap(b, '输入房号');
  await b.fill('#voyage-value', code);
  const join = request(b, '/rooms/join');
  await b.locator('#voyage-input button[type=submit]').tap();
  assert.equal((await join).players.length, 2);
  await heading(b, 'room');
  await entered(a, '准备', '/ready');
  await entered(b, '准备', '/ready');
  await Promise.all([a, b].map((p) => heading(p, 'battle')));
  await shot(b, 'joined');
  await tap(a, '对战规则', '返回同题赛');
  await b.reload();
  await by(b, '回到在线对局').waitFor();
  await tap(b, '回到在线对局');
  await heading(b, 'battle');
  assert.equal((await room(b, code)).players[1].id, b.me);
  await oneWord(a, code);
  for (const p of [a, b]) {
    await tap(p, '交卷');
    await entered(p, '确认', '/actions');
  }
  await Promise.all([a, b].map((p) => heading(p, 'room')));
  await shot(a, 'winner');
  const points = await api(a, 'rankings', { board: 'points' });
  assert.equal(points.me?.value, 1010000);
  const wins = await api(a, 'rankings', { board: 'win-rate' });
  assert.equal(wins.me.value, 100);
  assert.equal((await api(b, 'rankings', { board: 'win-rate' })).me.value, 0);
  await Promise.all([a, b].map((p) => tap(p, '回到拓展', '首页')));
  console.log(
    'Public room, join, ready, reload and owner recovery, word input, finish and two duel boards passed',
  );
}
async function purchase(p, other) {
  const sign = await api(p, 'wallet', { action: 'sign', id: '', requestId: crypto.randomUUID() });
  const available = sign.wallet.balance;
  assert(available >= 15);
  await tap(p, '拓展', '前往海岛小铺');
  await entered(p, '切换钱包', '/wallet', 'GET');
  await waitIdle(p);
  const local = (await savedValue(p, 'profile')).wallet;
  await tap(p, '音效', '水滴', '购买 · 15 金币');
  // Drop the first response after the test server has committed the purchase.
  const receipt = Promise.withResolvers();
  const pattern = '**/games/letters-words2/club/wallet';
  await p.route(pattern, async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    try {
      const result = await route.fetch();
      assert(result.ok());
      receipt.resolve(await result.json());
    } catch (error) {
      receipt.reject(error);
    }
    await route.abort('failed');
  });
  await tap(p, '确认');
  const first = await Promise.race([
    receipt.promise,
    p.waitForTimeout(15000).then(() => {
      throw Error('Check test purchase route');
    }),
  ]);
  assert.equal(first.wallet.balance, available - 15);
  const pending = (await savedValue(p, 'profile')).order;
  assert.equal(pending.id, 'drop');
  await p.unroute(pattern);
  const retry = request(p, '/wallet');
  await p.reload();
  const recovered = await retry;
  assert.equal(recovered.wallet.balance, available - 15);
  assert.equal(recovered.wallet.owned.filter((id) => id === 'drop').length, 1);
  await waitIdle(p);
  const profile = await savedValue(p, 'profile');
  assert(!profile.order);
  assert.deepEqual(profile.wallet, local);
  await tap(p, '拓展', '前往海岛小铺', '音效', '水滴');
  assert.equal((await entered(p, '立即装备', '/wallet')).wallet.equipped['音效'], 'drop');
  await shot(p, 'equipped');
  await entered(p, '还原默认', '/wallet');
  assert(!(await api(p, 'wallet')).wallet.equipped['音效']);
  assert(!(await api(other, 'wallet')).wallet.owned.includes('drop'));
  await tap(p, '结束预览', '切换钱包', '返回', '首页');
  console.log(
    'Lost purchase receipt, reload, single debit, separate bags, equip and restore passed',
  );
}
async function social(a, b) {
  await Promise.all([a, b].map((p) => api(p, 'lobby')));
  const before = await api(a, 'wallet');
  const sign = { action: 'sign', id: '', requestId: crypto.randomUUID() };
  const one = await api(a, 'wallet', sign),
    two = await api(a, 'wallet', sign);
  assert.equal(two.wallet.balance, one.wallet.balance);
  assert.equal(one.wallet.balance, before.wallet.balance + 30);
  await api(a, 'friends', { playerId: b.me, action: 'request' });
  assert((await api(b, 'lobby')).incoming.some((r) => r.id === a.me));
  await api(b, 'friends', { playerId: a.me, action: 'accept' });
  assert((await api(a, 'lobby')).friends.some((r) => r.id === b.me));
  const message = { text: '一起练习第一站', recipientId: b.me, requestId: crypto.randomUUID() };
  await api(a, 'messages', message);
  await api(a, 'messages', message);
  const inbox = (await api(b, 'lobby')).inbox.filter((r) => r.playerId === a.me);
  assert.equal(inbox.length, 1);
  await tap(b, '我的');
  await entered(b, '前往信箱', '/club', 'GET');
  await b.locator('[data-voyage]').filter({ visible: true }).count();
  await shot(b, 'inbox');
  await tap(b, '返回', '首页');
  console.log('Account-isolated sign, duplicate receipt, friends and private inbox passed');
}
async function locked(a, b) {
  await tap(a, '拓展', '前往对战码头');
  await entered(a, '好友开房', '/rooms', 'GET');
  const pass = 'islet' + Date.now().toString(36);
  await tap(a, '密码建房');
  await a.fill('#voyage-value', pass);
  const make = request(a, '/rooms');
  await a.locator('#voyage-input button[type=submit]').tap();
  const created = await make;
  assert(created.locked);
  assert.equal(created.visibility, 'private');
  await heading(a, 'room');
  assert.equal(await by(a, '向大厅发布约战').count(), 0);
  const invitation = new URL(url);
  invitation.search = new URLSearchParams({
    game: 'letters-words2',
    room: created.code,
  }).toString();
  invitation.searchParams.set('from', 'check');
  invitation.hash = 'intact';
  await b.goto(invitation.href);
  await b.waitForFunction(() => globalThis.SmallGamesServices?.status === 'ready');
  await heading(b, 'invite');
  await tap(b, '忽略邀请');
  assert.equal(new URL(b.url()).searchParams.get('room'), null);
  await b.goto(invitation.href);
  await b.waitForFunction(() => globalThis.SmallGamesServices?.status === 'ready');
  await heading(b, 'invite');
  assert.equal((await room(a, created.code)).players.length, 1);
  assert(!b.url().includes(pass));
  await tap(b, '加入同题赛');
  await b.locator('#voyage-input input[type=password]').waitFor();
  assert.equal((await room(a, created.code)).players.length, 1);
  await b.fill('#voyage-value', pass);
  const joined = request(b, '/rooms/join');
  await b.locator('#voyage-input button[type=submit]').tap();
  assert.equal((await joined).players.length, 2);
  await heading(b, 'room');
  await shot(b, 'locked');
  assert.equal(new URL(b.url()).searchParams.get('room'), null);
  assert.equal(new URL(b.url()).searchParams.get('from'), 'check');
  assert.equal(new URL(b.url()).hash, '#intact');
  await entered(b, '退出房间', '/leave');
  await heading(b, 'games');
  await by(a, '回到拓展').waitFor();
  assert.equal(await by(a, '准备').count(), 0, 'private room closed when the other player left');
  await tap(a, '回到拓展');
  await heading(a, 'games');
  await Promise.all([a, b].map((p) => tap(p, '首页')));
  console.log(
    'Private room link, explicit join, separate password prompt, no public posting and two clean exits passed',
  );
}
async function match(a, b) {
  await Promise.all([a, b].map((p) => tap(p, '拓展', '前往对战码头')));
  const first = await entered(a, '快速匹配', '/match');
  const second = await entered(b, '快速匹配', '/match');
  assert.equal(second.code, first.code);
  await Promise.all([a, b].map((p) => heading(p, 'battle')));
  for (const p of [a, b]) {
    await tap(p, '交卷');
    await entered(p, '确认', '/actions');
  }
  console.log('Quick match joined and finished');
}
try {
  const [a, d] = await Promise.all([create('A'), create('B')]);
  assert.notEqual(a.me, d.me);
  console.log('Two independent test identities');
  for (const f of [social, purchase, challenge, locked, play, match]) {
    if (!process.env.CIYU_ONLY || process.env.CIYU_ONLY.split(',').includes(f.name)) await f(a, d);
  }
  assert.deepEqual(errors, []);
  for (const p of pages)
    assert.equal(
      await p.evaluate(
        () =>
          Object.keys(localStorage).filter(
            (k) => k.startsWith('competition') || k.startsWith('ciyu'),
          ).length,
      ),
      0,
    );
} catch (e) {
  for (const [i, p] of pages.entries()) {
    console.log(
      i,
      await p
        .locator('#voyage')
        .getAttribute('data-page', { timeout: 2000 })
        .catch(() => null),
      await p
        .locator('[data-voyage]')
        .evaluateAll((nodes) => nodes.map((n) => n.dataset.voyage).slice(0, 16))
        .catch(() => []),
    );
    await shot(p, 'fail-' + i).catch(() => {});
  }
  throw e;
} finally {
  await b.close();
}
