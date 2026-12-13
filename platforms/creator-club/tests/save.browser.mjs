// Exercise the released save interfaces in clean browser profiles. Never use an
// existing browser profile or connect the migration fixtures to a server.
import assert from 'node:assert/strict';
import { clubGames } from '../stage.mjs';
import { phone, startBrowser } from './phone.mjs';
import { localPreview } from './serve.mjs';

const legacy = [
  {
    'cops-robbers-v3': {
      completed: { 1: { turns: 7 } },
      settings: { sound: false, reduced: true },
      current: { levelId: 1, state: { cops: [2, 8, 9], robbers: [5], turn: 0 }, history: [] },
    },
    'cops-robbers-duel-v1': {
      'solo-role': 'runner',
      'solo-initiative': 'first',
      wins: { 'escape:runner:1': 1 },
    },
  },
  {
    'neighborhood-patrol-v1': {
      sound: false,
      startedRuns: 3,
      practiceDone: true,
      streetBest: { 1: 17.5 },
      assistedBest: { 'quick-cop-2': 22 },
      settings: { role: 'robber' },
    },
  },
  {
    'xiangqi-five-challenges-v1': {
      version: 1,
      progress: { 'rook-bridge': { stars: 2, attempts: 3 } },
    },
    'xiangqi-five-local-v1': {
      version: 1,
      mode: 'xiangqi',
      opponent: 'local',
      difficulty: 'hard',
      history: [],
    },
  },
];
async function access([id, value]) {
  const key = id + '-club-v1';
  return new Promise((resolve, reject) => {
    const db = indexedDB.open('small-games-' + key, 1);
    db.onerror = () => reject(db.error);
    db.onsuccess = () => {
      const tx = db.result.transaction('save', value === undefined ? 'readonly' : 'readwrite');
      const store = tx.objectStore('save');
      const result = value === undefined ? store.get(key) : store.put(value, key);
      tx.oncomplete = () => {
        db.result.close();
        resolve(result.result);
      };
      tx.onabort = tx.onerror = () => reject(tx.error);
    };
  });
}
async function verify(browser, server, id) {
  const i = clubGames.indexOf(id);
  const p = await phone(browser, id, {
    url: server.base + id + '/',
    offline: true,
    label: 'migration',
  });
  const raw = () => p.page.evaluate(access, [id]);
  const saved = async () => JSON.parse(await raw());
  const original = Object.fromEntries(
    Object.entries(legacy[i]).map(([key, data]) => [key, JSON.stringify(data)]),
  );
  try {
    await p.page.goto(p.url + 'build-info.json');
    await p.page.evaluate((pairs) => {
      for (const [key, value] of Object.entries(pairs)) localStorage.setItem(key, value);
    }, original);
    await p.enter();
    const d = await saved();
    assert.equal(d.version, 1);
    if (i === 0) {
      assert.equal(d.records['campaign/1'].turns, 7);
      assert(d.clears['campaign/1'] > 0);
      assert.equal(d.options.role, 'runner');
      assert.equal(d.options.first, 'runner');
      assert.equal(d.patrols.campaign.level, 1);
      assert.equal(d.reduced, true);
      assert.equal(d.sound, false);
    } else if (i === 1) {
      assert.equal(d.street.best['challenge/1'], 17.5);
      assert.equal(d.street.started, 3);
      assert.equal(d.street.assisted['quick-cop-2'], 22);
      assert.equal(d.street.practice, true);
      assert.equal(d.clears['challenge/1'], 1);
      assert.equal(d.sound, false);
    } else {
      assert.equal(d.chess.difficulty, 'hard');
      assert.equal(d.clears['tactics/1'], 2);
      assert.equal(d.chess.progress['rook-bridge'].attempts, 3);
      assert.equal(d.chess.file, original['xiangqi-five-local-v1']);
    }
    for (const [key, value] of Object.entries(original))
      assert.equal(await p.page.evaluate((k) => localStorage.getItem(k), key), value);
    // An offline debit or sign-in must not be left applied if storage is full.
    await p.tap('每日任务');
    await p.page.evaluate(() => {
      const originalPut = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === 'save') throw new DOMException('fixture', 'QuotaExceededError');
        return originalPut.apply(this, args);
      };
    });
    await p.tap('任务-sign');
    await p.until((s) => s.saveFailed && s.balance === 0, 'offline sign-in rolled back');
    assert.equal((await saved()).localWallet.balance, 0);
    await p.enter();
    await p.steps('每日任务', '任务-sign');
    await p.until((s) => s.balance === 30, 'offline sign-in committed');
    await p.enter();
    assert.equal((await p.state()).balance, 30);
    assert.deepEqual((await saved()).clears, d.clears);
    // An old or broken client must never overwrite an unsupported schema.
    const invalid = [
      JSON.stringify({ ...d, version: 2 }),
      JSON.stringify({ ...d, patrols: { campaign: { level: 1 } } }),
      '',
    ];
    for (const value of invalid) {
      await p.page.goto(p.url + 'build-info.json');
      await p.page.evaluate(access, [id, value]);
      await p.page.goto(p.url);
      await p.until(
        (s) => s.ready && s.screen === 'home' && s.saveFailed,
        'unknown save preserved',
        30000,
      );
      await p.steps('设置', 'sound', '返回');
      assert.equal(await raw(), value);
    }
    assert.deepEqual(p.errors, []);
    assert.equal(p.actions.length, 0);
    console.log('CLUB_MIGRATION_AND_WRITE_FAILURE_OK', id);
  } finally {
    await p.clean();
  }
}
const args = process.argv.slice(2),
  ids = args.length ? args : clubGames;
const server = await localPreview({ ids });
let browser;
try {
  browser = await startBrowser();
  for (const id of ids) await verify(browser, server, id);
} finally {
  await browser?.close();
  await server.close();
}
