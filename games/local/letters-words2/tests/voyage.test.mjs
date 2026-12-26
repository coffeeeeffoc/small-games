import { test } from 'node:test';
import { variants } from '../voyage/spellings.js';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { seededRandom } from '../challenge.js';
import { letters } from '../engine.js';
import { validateBook } from '../library.js';
import {
  filterBooks,
  catalogWithSenior,
  assemble,
  stageOf,
  entriesOf,
  drawOrder,
  toggleUnit,
  starter,
  memoryDeck,
  verbDeck,
  notebooks,
  examples,
  customEntries,
  unpackSenior,
} from '../voyage/lexicon.js';
import { verbs, formLabels } from '../voyage/verbs.js';
import {
  blankProfile,
  restoreProfile,
  grade,
  shelves,
  dayMs,
  complete,
  goods,
  localTrade,
  dress,
  activity,
} from '../voyage/progress.js';
import { recording, coverage, bundled } from '../voyage/audio.js';
import {
  modes,
  eligible,
  lesson,
  answer,
  target,
  checkBoard,
  match,
  proceed,
  spelling,
  keyFor,
  packRun,
  reviveRun,
  chapters,
  questionText,
} from '../voyage/lesson.js';
import { pick, canSpell, reshuffle } from '../voyage/tiles.js';
import { nativeProgress } from '../voyage/cache-native.js';
import { makeArchive, readArchive } from '../voyage/backup.js';
import { Voyage } from '../voyage/controller.js';
import { lettersCampaign } from '../../../../services/runtime-api/rules/letters-campaign.mjs';
import { itinerary } from '../voyage/campaign.js';
import { mirrorConfig } from '../scripts/mirror-config.mjs';
const epoch = Date.UTC(2026, 11, 20, 15, 0);
const read = (path) => readFile(new URL('../assets/english-dict/' + path, import.meta.url));
const catalog = JSON.parse(await read('catalog.json'));
const books = catalogWithSenior(catalog);
async function load(book) {
  const bytes = await read(book.url);
  assert.equal(bytes.length, book.bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), book.revision);
  const raw = JSON.parse(bytes);
  return validateBook(book.id === 'ecdict-gk' ? unpackSenior(raw) : raw, book);
}
const clone = (x) => JSON.parse(JSON.stringify(x));
const prefs = () => ({ ...blankProfile(), amount: 'all', sequence: 'serial' });
test('mixed publishers, grades, stages, individual units and a full validated catalog', async () => {
  const all = filterBooks(books, { stages: [], pubs: [], grades: [] });
  assert.equal(all.length, 43);
  assert.equal(
    catalog.books.reduce((sum, b) => sum + b.count, 0),
    13400,
  );
  const [a, b] = ['小学', '初中'].map((stage) =>
    all.find((book) => stageOf(book) === stage && book.verification && book.units.length > 2),
  );
  assert(a && b);
  const selected = filterBooks(books, {
    stages: ['小学', '初中'],
    pubs: ['fltrp', 'pep'],
    grades: [a.grade, b.grade],
  });
  assert(selected.includes(a) && selected.includes(b) && !selected.includes(all.at(-1)));
  const selection = {};
  for (const book of [a, b]) {
    toggleUnit(selection, book);
    toggleUnit(selection, book, book.units[0]);
    assert.deepEqual(selection[book.id], book.units.slice(1));
    toggleUnit(selection, book, book.units[0]);
    assert.equal(selection[book.id], 'all');
    toggleUnit(selection, book);
    for (const u of book.units.slice(0, 2)) toggleUnit(selection, book, u);
  }
  const merged = await assemble(selection, books, load);
  const units = (await Promise.all([a, b].map(load))).flatMap((book) =>
    book.entries.filter((e) => selection[book.id].includes(e.unit)),
  );
  assert.deepEqual(merged, entriesOf(units));
  assert.throws(() => toggleUnit(selection, a, 'unknown'));
  await assert.rejects(assemble({ [a.id]: ['stale'] }, books, load));
  const deck = await assemble(Object.fromEntries(all.map((book) => [book.id, 'all'])), books, load);
  assert.equal(deck.length, new Set(deck.map((e) => e.word)).size);
  assert(deck.length > 3675);
  assert.equal(all.at(-1).count, 3675);
  const longest = Math.max(...deck.map((e) => e.meaning.length));
  console.log(
    '43 books',
    deck.length,
    'unique,',
    deck.filter((e) => e.phonetic).length,
    'transcriptions,',
    deck.filter(recording).length,
    'clips, longest gloss',
    longest,
  );
  assert(longest <= 512);
  assert.deepEqual(
    entriesOf(deck).map((e) => e.word),
    deck.map((e) => e.word),
  );
  assert.equal(customEntries("I'm 我是\nice cream 冰淇淋\nI'm 我是").length, 2);
  const imported = customEntries('cat 猫\nbanana 香蕉');
  assert(imported.every((e) => e.phonetic && e.supplemental));
  assert.equal(
    entriesOf([...imported, { word: 'cat', meaning: '猫', phonetic: 'kæt' }])[0].supplemental,
    undefined,
  );
  assert.equal(customEntries('unlistedxyz 未收录')[0].phonetic, undefined);
  assert.throws(() => customEntries('bad line'));
  assert.equal(
    entriesOf([
      { word: 'a', meaning: '甲' },
      { word: 'A', meaning: '乙' },
    ])[0].meaning,
    '甲；乙',
  );
  const first = drawOrder(deck, { sequence: 'serial', amount: 3, offset: 5 }, {});
  assert.deepEqual(first, [5, 6, 7]);
  const random = drawOrder(deck, { sequence: 'random', amount: 'all' }, {}, seededRandom('random'));
  assert.equal(new Set(random).size, deck.length);
});
test('curated learning aids, single-slot prompts and exact form keys', () => {
  assert.equal(memoryDeck.length, 128);
  assert.equal(notebooks.length, 18);
  assert.equal(verbDeck.length, 113);
  for (const u of notebooks) assert.equal(u.entries.length, 6);
  for (const e of memoryDeck) {
    const tip = examples.get(e.word);
    assert(tip.tip && tip.meaning && e.phonetic, e.word);
    assert.equal(tip.example.split('___').length, 2);
  }
  for (const e of verbDeck) {
    const v = verbs.get(e.word);
    assert.equal(v.forms.length, formLabels.length);
    for (const word of v.forms) assert.match(word, /^[a-z]+$/);
    for (const formChoice of [0, 1, 2, 3]) {
      const s = lesson([e], 'forms', prefs(), {}, { formChoice });
      assert.equal(keyFor(s, e), v.forms[formChoice]);
      assert(questionText(s, e).includes(formLabels[formChoice]));
    }
  }
  for (const e of starter) assert(recording(e)?.local, e.word);
  assert(bundled >= 57 && coverage >= 2904);
  assert.match(recording({ word: 'read' }).source, /read_\(present\)/);
  assert(!recording({ word: 'row' }));
  assert(!recording({ word: 'notaword' }));
});
function solve(s, deck, p, records) {
  if (s.board) {
    const b = s.board;
    const index = b.overlap
      ? b.entries.findIndex(
          (_, i) => !b.completed.has(i) && canSpell(b, i) && (!b.ordered || i === b.target),
        )
      : b.target;
    assert(index >= 0, 'at least one exposed answer');
    for (const ch of letters(b.entries[index].word)) assert(pick(b, ch));
    assert(['correct', 'finished'].includes(checkBoard(s, p, records, deck, index, epoch)));
  } else if (s.type === 'pair') {
    const index = s.pairs.right.find((i) => !s.pairs.done.includes(i));
    assert(match(s, p, records, deck, 'b', index, epoch));
    assert(match(s, p, records, deck, 'a', index, epoch));
  } else {
    const e = target(s, deck);
    let response;
    if (s.type === 'cards') {
      s.flipped = true;
      response = 3;
    } else if (spelling.includes(s.type)) response = keyFor(s, e).toUpperCase();
    else {
      response = s.choices.findIndex((c) => c.word === e.word);
      assert(response >= 0);
      assert.equal(new Set(s.choices.map((e) => e.word)).size, s.choices.length);
    }
    assert(answer(s, p, records, deck, response, epoch));
    assert(!answer(s, p, records, deck, response, epoch));
  }
}
for (const mode of Object.keys(modes))
  test('complete, resume and settle once · ' + mode, () => {
    const p = prefs(),
      records = Object.create(null);
    const deck = eligible(mode === 'forms' ? verbDeck.slice(0, 15) : starter, mode, recording);
    let s = lesson(deck, mode, p, records, { now: epoch, random: seededRandom(mode) });
    while (!s.settled) {
      assert(!s.result && s.done < s.total);
      assert(questionText(s, target(s, deck)));
      if (s.board?.overlap && s.done % 2 === 0) reshuffle(s.board, seededRandom(mode + s.done));
      s = reviveRun(clone(packRun(s)), deck);
      const done = s.done;
      solve(s, deck, p, records);
      assert.equal(s.done, done + 1);
      s = reviveRun(clone(packRun(s)), deck);
      if (!s.settled) proceed(s, deck);
    }
    assert.equal(s.correct, s.total);
    assert.equal(Object.keys(records).length, s.total);
    assert.equal(p.wallet.balance, 10);
    assert(!complete(p, s, epoch));
    assert.equal(p.history.length, 1);
    assert.equal(activity(p, epoch).today.words, s.total);
    assert.throws(() => reviveRun({ ...packRun(s), order: s.order.map(() => 0) }, deck));
  });
test('sound-only questions separate homophones and clarify ambiguous dictations', () => {
  const deck = customEntries('sea 大海\nsee 看见\nwhere 哪里\nwear 穿戴\nday 白天\ncat 猫');
  for (const mode of ['listen', 'meaning', 'soundmark']) {
    for (const [first, other] of [
      [0, 1],
      [2, 3],
    ]) {
      const run = lesson(deck.slice(first), mode, prefs(), {});
      assert.equal(run.choices.length, 4);
      assert(run.choices.some((e) => e.word === deck[first].word));
      assert(!run.choices.some((e) => e.word === deck[other].word));
    }
    const unknown = [
      { word: 'testa', meaning: '甲', phonetic: "'ti:" },
      { word: 'testb', meaning: '乙', phonetic: 'tiː' },
    ];
    assert(!lesson(unknown, mode, prefs(), {}).choices.some((e) => e.word === 'testb'));
  }
  assert(lesson(deck, 'dictate', prefs(), {}).meaningClue);
  assert(!lesson(deck, 'listen', prefs(), {}).meaningClue);
  assert(!lesson(deck.slice(-1), 'dictate', prefs(), {}).meaningClue);
});
test('dictation recognises reviewed spellings without merging unrelated meanings or changing competitive answers', () => {
  const seen = new Set();
  function submit(word, input, mode = 'dictate', online = false) {
    const p = prefs(),
      records = {},
      deck = [{ word, meaning: '练习词' }];
    const s = lesson(deck, mode, p, records);
    if (online) s.online = { answers: [] };
    s.input = input;
    assert(answer(s, p, records, deck, input, epoch));
    return s;
  }
  for (const [a, b] of variants) {
    for (const [word, other] of [
      [a, b],
      [b, a],
    ]) {
      assert(!seen.has(word.toLowerCase()), word);
      seen.add(word.toLowerCase());
      const s = submit(word, other);
      assert.equal(s.result.alternative, other.toLowerCase());
      assert.equal(s.correct, 1);
      assert.equal(s.result.entry.word, word);
    }
  }
  for (const [a, b] of [
    ['in sight', 'insight'],
    ['some time', 'sometime'],
    ['fin', 'fine'],
    ['No.', 'no'],
    ['wake up', 'wake-up'],
    ['row', 'roe'],
    ['read', 'red'],
  ]) {
    assert.equal(submit(a, b).correct, 0, a);
  }
  assert.equal(submit('Here you are.', 'Here you are').correct, 1);
  assert.equal(submit('litre', 'liter', 'spell').correct, 0);
  assert.equal(submit('litre', 'liter', 'dictate', true).correct, 0);
  const both = customEntries('litre 升\nliter 公升\nbook 一本书\nsugar 糖');
  for (const mode of ['listen', 'meaning', 'en', 'zh']) {
    const s = lesson(both, mode, prefs(), {});
    assert(!s.choices.some((e) => e.word === 'liter'));
  }
});
test('spacing, missed pairs, repeated practice, daily activity and strict reverse cards', () => {
  for (const plan of ['adaptive', 'boxes', 'fixed']) {
    const p = { ...prefs(), plan },
      r = Object.create(null),
      e = starter[0];
    const first = grade(p, r, e, 0, epoch);
    assert.equal(first.due, epoch + 600000);
    assert.deepEqual(shelves(r, 'due', epoch + 599999), []);
    assert.deepEqual(shelves(r, 'due', epoch + 600000), [e]);
    assert.equal(
      drawOrder(starter, { ...p, sequence: 'smart' }, r, undefined, epoch + 600001)[0],
      0,
    );
    grade(p, r, e, 2, epoch + 650000);
    assert.equal(shelves(r, 'errors').length, 1);
    grade(p, r, e, 2, epoch + 900000);
    assert.equal(shelves(r, 'errors').length, 0);
    grade(p, r, e, 3, epoch + dayMs);
    assert.equal(shelves(r, 'mastered').length, 1);
    assert.equal(activity(p, epoch).today.words, 1);
    assert.equal(activity(p, epoch + dayMs).streak, 2);
    const s = lesson(starter, 'cards', p, r, { reverse: true });
    assert.equal(questionText(s, e), e.meaning);
    assert(!answer(s, p, r, starter, 3));
  }
  const p = prefs(),
    r = {},
    s = lesson(starter, 'pair', p, r);
  match(s, p, r, starter, 'a', 0);
  match(s, p, r, starter, 'b', 1);
  assert(s.result.repeat);
  proceed(s, starter);
  match(s, p, r, starter, 'a', 0);
  match(s, p, r, starter, 'b', 0);
  assert.equal(r.wave.confusion, 'shell');
  assert.equal(s.correct, 0);
});
test('all 24 campaign routes agree with the authoritative judge; incomplete and malformed frames fail', () => {
  for (const level of chapters) {
    const seed = level.id * 311,
      p = prefs(),
      r = {};
    const s = lesson(level.entries, level.mode, p, r, {
      level: level.id,
      online: { order: itinerary(level.id, seed), answers: [] },
    });
    while (!s.settled) {
      solve(s, level.entries, p, r);
      proceed(s, level.entries);
    }
    assert.equal(p.levels[level.id].best, 6);
    const start = () => lettersCampaign.create('campaign', seed, String(level.id));
    const frames = s.online.answers.map((answer) => ({ ticks: 0, input: { answer } }));
    const replay = (n) =>
      lettersCampaign.result(
        lettersCampaign.apply(
          start(),
          frames.map((frame, i) => (i < n ? frame : { ticks: 0, input: { answer: '' } })),
        ),
      );
    assert(replay(6).eligible && replay(5).eligible && !replay(4).eligible);
    assert(!lettersCampaign.result(lettersCampaign.apply(start(), frames.slice(0, 5))).complete);
    assert.throws(() => lettersCampaign.apply(start(), [...frames, frames[0]]));
    assert.throws(() => lettersCampaign.apply(start(), [{ ticks: 0, input: { score: 6 } }]));
  }
  assert.throws(() => lettersCampaign.create('campaign', 1, '25'));
  assert.throws(() => lettersCampaign.create('campaign', 1, '00'));
});
test('duel pass keeps both answers hidden until the handover and does not taint personal recall', () => {
  for (const kind of ['pass', 'bot']) {
    const p = prefs(),
      r = {},
      deck = starter.slice(0, 1);
    const s = lesson(deck, 'en', p, r, { duel: { kind, skill: 0 } });
    const value = s.choices.findIndex((e) => e.word === deck[0].word);
    answer(s, p, r, deck, value);
    if (kind === 'pass') {
      assert(s.duel.passing && !s.result && s.done === 0);
      assert(!answer(s, p, r, deck, value));
      s.duel.passing = false;
      answer(s, p, r, deck, (value + 1) % 4);
    }
    assert.equal(s.duel.a, 1);
    assert.equal(s.duel.b, 0);
    assert.deepEqual(r, {});
    assert(s.settled);
  }
});

test('a long free stack never strands a learner after spending exposed tiles', () => {
  for (let i = 0; i < 70; i++) {
    const rand = seededRandom('free-layer-' + i),
      p = prefs(),
      records = {};
    const s = lesson(starter, 'loose', p, records, { random: rand, now: epoch + i });
    while (!s.settled) {
      solve(s, starter, p, records);
      if (!s.settled) proceed(s, starter);
    }
    assert.equal(s.correct, starter.length);
  }
});
test('single receipt, daily reset, purchase and equipment, paid wheel limit', () => {
  const p = prefs(),
    w = p.wallet;
  const buy = (action, item, now = epoch) => localTrade(w, action, item, now, () => 0.3);
  buy('sign');
  buy('sign');
  assert.equal(w.balance, 30);
  buy('bonus', 'missing');
  assert.equal(w.balance, 30);
  buy('finish', 'one');
  buy('finish', 'one');
  buy('bonus', 'one');
  buy('bonus', 'one');
  assert.equal(w.balance, 50);
  assert.equal(w.games, 1);
  buy('draw');
  const after = w.balance;
  buy('draw');
  assert.equal(w.balance, after);
  w.balance = 500;
  for (let i = 0; i < 5; i++) buy('drawPaid');
  assert.equal(w.paidSpins, 3);
  assert.equal(w.recentDraws.length, 4);
  buy('draw', '', epoch + dayMs);
  assert.equal(w.paidSpins, 0);
  for (const item of goods) {
    buy('purchase', item.id);
    const paid = w.balance;
    buy('purchase', item.id);
    assert.equal(w.balance, paid);
    buy('equip', item.id);
    assert.equal(dress(w, epoch)[item.slot], item.id);
    buy('unequip', item.id);
    assert(!dress(w, epoch)[item.slot]);
  }
});
function mockStore() {
  const disk = new Map(),
    kv = new Map(),
    storage = {
      env: { USER_DATA_PATH: 'private' },
      setStorageSync(key, value) {
        if (this.refuse && key.endsWith('manifest')) throw Error('storage full');
        kv.set(key, value);
      },
      getStorageSync: (key) => kv.get(key),
      removeStorageSync: (key) => kv.delete(key),
      getFileSystemManager: () => ({
        writeFileSync(path, value) {
          if (storage.fileFull) throw Error('full');
          disk.set(path, value);
        },
        readFileSync: (path) => disk.get(path),
        unlinkSync: (path) => disk.delete(path),
      }),
    };
  return { storage, disk, kv };
}
test('WeChat file tier, SDK chunk fallback, failed write rollback and invalid manifest defense', async () => {
  const { storage, disk, kv } = mockStore();
  const orig = nativeProgress(storage),
    profile = prefs(),
    deck = starter.map((e) => ({ ...e, meaning: '释义'.repeat(240) }));
  assert(await orig.commit({ activeDeck: deck, profile, run: null }));
  assert(disk.size > 0);
  const first = nativeProgress(storage);
  assert.deepEqual(first.saved.activeDeck, deck);
  storage.fileFull = true;
  const text = '海'.repeat(119975) + '🏝️'.repeat(30000);
  assert(await first.commit({ custom: [text] }));
  assert.equal(nativeProgress(storage).saved.custom[0], text);
  storage.refuse = true;
  const before = clone([...kv.entries()]);
  assert(!(await first.commit({ custom: ['failed'], activeDeck: [] })));
  assert.deepEqual([...kv.entries()], before);
  assert.deepEqual(nativeProgress(storage).saved.activeDeck, deck);
  assert(nativeProgress({}).notice);
  kv.set('ciyu.v2.manifest', JSON.stringify({ run: { parts: 1e12, key: 'other', seq: 2 } }));
  assert(nativeProgress(storage).notice);
});
test('learning-only archive preserves recent local records and never imports funds or identity', () => {
  const p = prefs(),
    records = Object.create(null),
    e = starter[0];
  grade(p, records, e, 0, epoch);
  p.wallet.balance = 200;
  p.onlineOwner = 'never-share';
  p.order = { id: 'ignore' };
  p.room = { code: 'do-not-export' };
  records.wave.star = true;
  records.wave.note = '波浪';
  const data = makeArchive({ p, records, deck: starter, custom: [] });
  assert(!/never-share|do-not-export|wallet|order/.test(JSON.stringify(data)));
  const old = Object.create(null);
  grade(p, old, e, 2, epoch + dayMs);
  old.wave.note = '我的提示';
  const restored = readArchive(JSON.stringify({ ...data, wallet: { balance: 1000 } }), old);
  assert.equal(restored.records.wave.note, '我的提示');
  assert(restored.records.wave.star);
  assert.equal(restored.records.wave.last, epoch + dayMs);
  assert(!restored.preferences.wallet);
  const corrupt = clone(data);
  corrupt.records[0].lapses = -1;
  assert.throws(() => readArchive(JSON.stringify(corrupt), {}));
  assert.throws(() => restoreProfile({ ...p, plan: 'unknown' }));
});
function hostFixture() {
  const store = {
    saved: {},
    records: Object.create(null),
    async commit(data) {
      Object.assign(store.saved, clone(data));
      return true;
    },
  };
  let deliver,
    offers = 0;
  const ads = {
    available: true,
    offer: () => {
      offers++;
      return new Promise((resolve) => (deliver = resolve));
    },
    cancel() {},
  };
  const app = new Voyage({
    store,
    ads: () => ads,
    clock: () => epoch,
    sound: { fx: { play() {}, stop() {} }, stop() {}, dispose() {} },
    invalidate() {},
  });
  app.p.amount = 1;
  return { app, store, ads, deliver: (status) => deliver({ status }), count: () => offers };
}
test('a lost station acknowledgement resumes from the server sequence without repeating answers', async () => {
  const { app } = hostFixture();
  const accepted = [];
  const api = {
    session: async () => ({ playerId: 'new' }),
    getRun: async () => ({ status: 'active', seq: accepted.length }),
    appendFrames: async ({ seq, frames }) => {
      assert.equal(seq, accepted.length + 1);
      assert.equal(frames.length, 1);
      accepted.push(frames[0].input.answer);
      if (seq === 1) throw Error('lost reply');
    },
    finishRun: async ({ runId, seq }) => ({ runId, accepted: seq === 3 }),
  };
  try {
    const c = (await import('../voyage/community.js')).createCommunity(app, () => api);
    const s = { online: { owner: 'new', id: 'station', perAnswer: true, answers: ['one'] } };
    c.checkpointLevel(s);
    await c.savingAnswers;
    assert.deepEqual(accepted, ['one']);
    s.online.answers.push('two');
    c.checkpointLevel(s);
    await c.savingAnswers;
    assert.deepEqual(accepted, ['one', 'two']);
    s.settled = true;
    s.online.answers.push('three');
    await c.submitLevel(s);
    assert.deepEqual(accepted, s.online.answers);
    assert.equal(s.online.receipt, '已通过在线验证');
  } finally {
    app.dispose();
  }
});

test('lost wallet responses and room links cannot cross guest identities', async () => {
  const { app } = hostFixture();
  try {
    const prior = { owner: 'old', requestId: 'lost', action: 'purchase', id: 'ink' };
    app.p.order = prior;
    app.p.room = { owner: 'old', code: 'AAAAAAAABBBB' };
    app.p.onlineOwner = 'old';
    const posts = [];
    app.club = (await import('../voyage/community.js')).createCommunity(app, () => ({
      session: async () => ({ playerId: 'new' }),
      metadata: async () => ({
        game: 'letters-words2',
        capabilities: { social: true, wallet: true, multiplayer: true },
      }),
      async club(op, data, owner) {
        assert.equal(owner, 'new');
        if (op === 'lobby') return { me: { id: owner } };
        if (op === 'wallet' && data) posts.push(data);
        return { wallet: { balance: 30 }, message: '已确认' };
      },
    }));
    await app.club.refresh();
    assert.equal(app.p.room, undefined);
    await app.club.refresh();
    assert.equal(app.club.useWallet, false);
    assert.equal(app.p.onlineOwner, '');
    assert.deepEqual(app.p.suspendedOrders, [prior]);
    assert.deepEqual(posts, []);
    await app.club.trade('sign');
    assert.equal(posts.length, 1);
    assert.equal(posts[0].action, 'sign');
    assert.notEqual(posts[0].requestId, prior.requestId);
    assert.equal(app.p.wallet.balance, 0);
    assert.equal(app.p.order, undefined);
    assert.deepEqual(app.p.suspendedOrders, [prior]);
  } finally {
    app.dispose();
  }
});
test('offline kit survives navigation and cannot be cancelled by voice preload', async () => {
  const { app } = hostFixture();
  const tick = () => new Promise((done) => setImmediate(done));
  let finish,
    loaded = 0,
    installed = false,
    calls = 0;
  app.host.cacheInfo = async () => ({ kit: { installed }, generation: ++loaded });
  app.host.kit = {
    enable: () =>
      new Promise((resolve) => {
        calls++;
        finish = () => {
          installed = true;
          resolve();
        };
      }),
  };
  try {
    app.cache();
    await tick();
    assert.equal(app.cacheInfo.generation, 1);
    app.setKit(true);
    app.cacheVoices();
    assert(app.busy);
    assert(app.kitJob);
    app.hide();
    app.show();
    app.back();
    app.cache();
    assert.equal(app.cacheInfo, null);
    app.setKit(true);
    assert.equal(calls, 1);
    finish();
    await tick();
    assert.equal(app.cacheInfo.kit.installed, true);
    assert.equal(app.busy, false);
    assert.equal(app.kitJob, null);
  } finally {
    app.dispose();
  }
});
test('cancelling while reading voice keys prevents stale progress from replacing a new download', async () => {
  const { app } = hostFixture();
  const tick = () => new Promise((done) => setImmediate(done));
  const requests = [];
  let loads = 0;
  app.host.cacheInfo = async () => ({ count: loads });
  app.host.voiceKeys = () => new Promise((resolve) => requests.push(resolve));
  app.host.sound.preload = async (list) => {
    loads++;
    assert.equal(list.length, 1);
    return 1;
  };
  app.deck = [{ word: 'banana', meaning: '香蕉' }];
  try {
    app.cache();
    await tick();
    app.cacheVoices();
    app.cacheVoices();
    await tick();
    app.cacheVoices();
    requests[0](new Set());
    await tick();
    assert.equal(loads, 0);
    assert(app.downloadingVoices);
    requests[1](new Set());
    await tick();
    assert.equal(loads, 1);
    assert.equal(app.cacheInfo.count, 1);
    assert.equal(app.busy, false);
    assert.equal(app.downloadingVoices, false);
  } finally {
    app.dispose();
  }
});
test('continuous listening waits for completion, cancels late callbacks and never awards review credit', async () => {
  const { app, store } = hostFixture();
  const calls = [];
  app.host.voiceKeys = () => new Set();
  app.host.sound.speak = async (rec, slow, ended, failed) => {
    calls.push({ key: rec.key, slow, ended, failed });
  };
  app.radio.open();
  const r = app.radio;
  r.gap = 0.012;
  r.setting('slow', true);
  await r.start();
  assert.equal(calls[0].key, 'wave');
  assert(calls[0].slow);
  r.skip(1);
  calls[0].ended();
  await new Promise((done) => setTimeout(done, 25));
  assert.equal(calls.length, 2);
  calls[1].ended();
  await new Promise((done) => setTimeout(done, 25));
  assert.equal(calls[2].key, 'sand');
  r.repeat = 'one';
  calls[2].ended();
  await new Promise((done) => setTimeout(done, 25));
  assert.equal(calls[3].key, 'sand');
  app.hide();
  calls[3].ended();
  await new Promise((done) => setTimeout(done, 25));
  assert.equal(calls.length, 4);
  assert.equal(r.playing, false);
  app.show();
  await r.start();
  calls.at(-1).failed();
  assert.equal(r.error, true);
  assert.equal(r.playing, false);
  await app.pending;
  assert.equal(store.saved.profile.radioWord, 'sand');
  assert.equal(Object.keys(store.records).length, 0);
  assert.equal(app.today.today.answers, 0);
  assert.equal(app.wallet.balance, 0);
  app.dispose();
});
async function finishOne(app) {
  app.plan('en');
  await app.begin();
  const pick = app.run.choices.findIndex((e) => e.word === app.current.word);
  app.submit(pick);
  await app.pending;
  app.next();
  assert.equal(app.page, 'summary');
  assert.equal(app.p.wallet.balance, 10);
}
test('video outcomes are scoped to this round, cancellable and granted once after foreground return', async () => {
  const { app, deliver, ads, count } = hostFixture();
  try {
    await finishOne(app);
    assert(app.rewardAllowed());
    app.reward();
    const first = app.confirming.fn();
    assert.equal(app.page, 'rewarding');
    assert.equal(count(), 1);
    app.cancelReward();
    deliver('completed');
    await first;
    assert.equal(app.page, 'summary');
    assert.equal(app.wallet.balance, 10);
    for (const outcome of ['dismissed', 'error']) {
      app.reward();
      const wait = app.confirming.fn();
      deliver(outcome);
      await wait;
      assert.equal(app.page, 'summary');
      assert.equal(app.wallet.balance, 10);
    }
    app.reward();
    const wait = app.confirming.fn();
    app.hide();
    deliver('completed');
    await wait;
    assert.equal(app.wallet.balance, 10);
    app.show();
    await app.pending;
    assert.equal(app.wallet.balance, 20);
    assert(!app.rewardAllowed());
    assert.equal(app.page, 'summary');
    app.reward();
    assert.equal(app.page, 'summary');
    assert.equal(app.wallet.receipts.filter((x) => x.startsWith('bonus/')).length, 1);
    ads.available = false;
    assert(!app.rewardAllowed());
  } finally {
    app.dispose();
  }
});
test('development skip is never persisted and invalid mirror endpoints fail the build', async () => {
  const { app, store } = hostFixture();
  try {
    const level = chapters[20],
      override = { deck: level.entries, level: level.id, preview: true };
    app.plan(level.mode, override);
    assert.equal(app.page, 'home');
    const before = clone(app.p);
    app.host.development = true;
    app.plan(level.mode, override);
    await app.begin();
    while (app.page === 'practice') {
      const s = app.run;
      app.submit(
        spelling.includes(s.type)
          ? app.current.word
          : s.choices.findIndex((e) => e.word === app.current.word),
      );
      await app.pending;
      app.next();
    }
    app.tab('home');
    assert.deepEqual(app.p, before);
    assert.deepEqual(store.saved, {});
    assert(!app.run && !Object.keys(app.records).length);
    assert.throws(() => mirrorConfig({ CIYU_ASSET_URL: 'http://example.net/' }));
    assert.throws(() => mirrorConfig({ CIYU_ASSET_URL: 'https://example.net/?access=bad' }));
    assert.equal(
      mirrorConfig({ CIYU_ASSET_URL: 'https://example.net/data/' }).url,
      'https://example.net/data',
    );
  } finally {
    app.dispose();
  }
});

test('scoped groups keep the remainder after mistake replay', async () => {
  const { app } = hostFixture();
  app.p.amount = 5;
  app.p.sequence = 'serial';
  app.tab('learn');
  const list = starter.slice(3, 16);
  app.lookup(list, '单元');
  app.lookupIndex = 12;
  app.scroll = 318;
  app.masked = true;
  app.shortlist = [list[12]];
  app.go('picked');
  app.plan('en', { deck: list, name: '单元' });
  const finish = async (size) => {
    await app.begin();
    assert.equal(app.run.total, size);
    for (let i = 0; i < size; i++) {
      app.submit('skip');
      await app.pending;
      await Promise.resolve();
      app.next();
    }
    assert.equal(app.page, 'summary');
  };
  await finish(5);
  app.replay(true);
  await finish(5);
  assert.deepEqual(app.remaining(), list.slice(5));
  app.nextGroup();
  await finish(5);
  assert.deepEqual(app.remaining(), list.slice(10));
  app.nextGroup();
  await finish(3);
  assert.deepEqual(app.remaining(), []);
  app.back();
  assert.equal(app.page, 'picked');
  app.back();
  assert.equal(app.page, 'lookup');
  assert.equal(app.lookupIndex, 12);
  assert.equal(app.masked, true);
  assert.equal(app.scroll, 318);
  assert.deepEqual(app.shortlist, [list[12]]);
  app.dispose();
});
test('course scope, quick review, preview and persistence', async () => {
  const { app, store } = hostFixture();
  const { todayPlan, pendingLabel } = await import('../voyage/memory-plan.js');
  const current = starter.slice(0, 4);
  for (const e of memoryDeck.slice(4, 30)) {
    const r = grade(app.p, app.records, e, 0, epoch - dayMs);
    r.due = epoch - 20;
    r.memory.stage = 1;
  }
  app.p.reviewLimit = 20;
  app.deck = current;
  assert.ok(todayPlan(app).backlog > 0);
  await app.choosePurpose('course');
  assert.equal(restoreProfile(store.saved.profile).purpose, 'course');
  assert.deepEqual(
    todayPlan(app).tasks.map((t) => t.entry),
    current,
  );
  await app.choosePurpose('quick');
  assert.equal(app.focusWords().length, 0);
  const r = grade(app.p, app.records, current[1], 0, epoch);
  assert.deepEqual(app.focusWords(), [current[1]]);
  await app.choosePurpose('preview');
  assert.deepEqual(app.focusWords(), [current[0], ...current.slice(2)]);
  assert.equal(r.attempts, 1);
  assert.match(pendingLabel({ waiting: 1, later: [{ at: epoch + 600000 }] }, epoch), /10 分钟/);
  app.dispose();
});
test('a previous exercise cannot overwrite a new textbook cursor', async () => {
  const { app } = hostFixture();
  app.p.sequence = 'serial';
  app.plan('en');
  await app.begin();
  app.pause();
  app.back();
  await app.useDeck(starter.slice(4, 10), { type: 'picked', name: '第二单元' });
  assert.equal(app.run.detached, true);
  app.resume();
  app.submit('skip');
  await app.pending;
  assert.equal(app.run.settled, true);
  assert.equal(app.p.offset, 0);
  app.dispose();
});
test('TapTap avoids only the capsule corner with merged CSS insets', async () => {
  const { headerArea } = await import('../voyage/insets.js');
  const opts = {
    platform: 'taptap-h5',
    width: 390,
    height: 844,
    box: { top: 0, right: 390 },
    cssTop: 98,
    tap: {
      getWindowInfo: () => ({ safeArea: { top: 54 } }),
      getMenuButtonBoundingClientRect: () => ({ top: 61, left: 293, height: 37 }),
    },
  };
  assert.deepEqual(headerArea(opts), { top: 54, right: 103 });
  assert.deepEqual(headerArea({ ...opts, platform: 'web' }), { top: 98, right: 0 });
  assert.deepEqual(headerArea({ ...opts, tap: null }), { top: 98, right: 0 });
  assert.equal(
    headerArea({
      ...opts,
      cssTop: 0,
      tap: {
        getMenuButtonBoundingClientRect() {
          throw Error();
        },
      },
    }).right,
    102,
  );
  assert.equal(headerArea({ ...opts, cssTop: 115 }).top, 115);
});
