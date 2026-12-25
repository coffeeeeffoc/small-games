import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  createGame,
  selectTile,
  selectionSlots,
  selectionFits,
  nextLetterIndex,
  submitWord,
  undoSelection,
  restoreProgress,
  forgetWord,
  chooseWord,
  findSpelling,
} from '../engine.js';
import { createNativeSession } from '../native-session.js';
import { seededRandom } from '../challenge.js';
import { themes, entriesOf, verbDeck, memoryDeck } from '../voyage/lexicon.js';
import { recording } from '../voyage/audio.js';
import { wordNotes } from '../voyage/word-notes.js';
import { sentences, sentenceFor } from '../voyage/sentences.js';
import { spokenCard } from '../voyage/word-card.js';
import { Paper } from '../voyage/paper.js';
import { blankProfile } from '../voyage/progress.js';
import { tileModes, lesson, checkBoard, packRun, reviveRun, proceed } from '../voyage/lesson.js';
import * as tiles from '../voyage/tiles.js';

test('narrow cards keep punctuation with its word and never create a row of spaces', () => {
  const paper = Object.create(Paper.prototype);
  paper.font = () => {};
  paper.measure = (value) => [...value].length;
  assert.deepEqual(paper.lines('Please drink.', 12), ['Please', 'drink.']);
  assert.deepEqual(paper.lines('It’s a fox!', 10), ['It’s a', 'fox!']);
  assert.deepEqual(paper.lines('试试看。', 3), ['试试', '看。']);
  assert.deepEqual(paper.lines('ice-cream, tea', 10), ['ice-cream,', 'tea']);
  assert.deepEqual(paper.lines('a b    c', 3), ['a b', 'c']);
  assert.equal(paper.lines('extraordinary.', 6).join(''), 'extraordinary.');
});

test('each classic theme has spelling, a phonetic, audio and a complete bilingual example', () => {
  const unique = new Set();
  for (const group of themes)
    for (const e of group.entries) {
      unique.add(e.word);
      const card = wordNotes(e);
      assert.ok(e.phonetic && recording(e), e.word);
      assert.ok(
        card.pos && card.example.toLowerCase().includes(e.word) && card.translation,
        e.word,
      );
      assert.ok(spokenCard(e).includes(e.meaning));
      assert.doesNotMatch(card.example, /___|undefined/);
    }
  assert.equal(unique.size, 51);
  assert.equal(wordNotes({ word: 'xxyyzz', meaning: '自建词' }).example, undefined);
});
test('all memory and verb entries have complete cards, including a stress mark for the verb replay', () => {
  for (const e of [...memoryDeck, ...verbDeck]) {
    const card = wordNotes(e);
    assert(e.phonetic && recording(e) && card.pos && card.translation && card.example, e.word);
  }
  const replay = memoryDeck.find((e) => e.word === 'replay');
  assert.equal(replay.phonetic, 'ˌriːˈpleɪ');
  assert.equal(wordNotes(replay).pos, '动词');
  for (const e of verbDeck) assert.equal(wordNotes(e).pos, '动词');
  assert.match(wordNotes(verbDeck.find((e) => e.word === 'break')).translation, /打破/);
  assert.match(wordNotes(verbDeck.find((e) => e.word === 'rain')).example, /may rain/);
});
test('school phrases, POS and abbreviations are identified without guessing a custom headword', () => {
  const rows = ['words', 'extra'].flatMap((n) =>
    readFileSync(new URL('../data/school/' + n + '.tsv', import.meta.url), 'utf8')
      .trimEnd()
      .split(/\r?\n/)
      .map((row) => {
        const [word, meaning] = row.split('\t');
        return { word, meaning };
      }),
  );
  const deck = entriesOf(rows);
  assert.equal(deck.length, 16465);
  let bilingual = 0;
  for (const e of deck) {
    const card = wordNotes(e);
    assert.ok(card.pos && card.gloss, e.word);
    if (!card.example) continue;
    assert.ok(
      card.translation && card.example.toLowerCase().includes(e.word.toLowerCase()),
      e.word,
    );
    bilingual++;
  }
  assert(bilingual >= 1785);
  for (const [word, expected] of [
    ['gall-bladder', '胆囊'],
    ['humming-bird', '蜂鸟'],
    ['bouldering', '抱石'],
    ['rafting', '漂流'],
  ]) {
    assert.ok(deck.find((e) => e.word === word).meaning.includes(expected));
  }
  assert.equal(wordNotes({ word: 'xxyyzz', meaning: '自建词' }).pos, '');
});
test('deleting two middle letters never shifts retained letters, even across a v1 board reload', () => {
  const deck = [{ word: 'coffee', meaning: '咖啡' }];
  const game = createGame(deck);
  const path = findSpelling(game, game.activeWordId);
  path.forEach((id) => selectTile(game, id));
  selectTile(game, path[1]);
  selectTile(game, path[3]);
  const saved = restoreProgress(deck, [], Math.random, game);
  assert.deepEqual(selectionSlots(saved), [path[0], null, path[2], null, path[4], path[5]]);
  assert.equal(nextLetterIndex(saved), 1);
  assert.equal(submitWord(saved).status, 'incomplete');
  assert(selectionFits(saved, saved.words[0]));
  selectTile(saved, path[1]);
  assert.equal(nextLetterIndex(saved), 3);
  assert.equal(undoSelection(saved), path[5]);
  selectTile(saved, path[3]);
  selectTile(saved, path[5]);
  assert.equal(submitWord(saved).status, 'correct');
  assert.deepEqual(restoreProgress(deck, [], Math.random, { ...game, gaps: [-1, 50] }).gaps, []);
});
test('revealing even a covered clue consumes exactly its tiles and does not strand the game', () => {
  let covered = 0;
  for (let i = 1; i <= 100; i++) {
    const rng = seededRandom('reveal' + i);
    const game = createGame(themes[i % themes.length].entries, rng);
    while (game.activeWordId) {
      const blocked = game.words.find((w) => !w.done && !findSpelling(game, w.id));
      if (blocked) {
        chooseWord(game, blocked.id);
        covered++;
      }
      const before = game.completed;
      const result = forgetWord(game, rng);
      assert.equal(result.status, 'forgot');
      assert.equal(game.completed, before + 1);
      const left = game.tiles
        .filter((t) => !t.removed)
        .map((t) => t.char)
        .sort();
      assert.deepEqual(
        left,
        game.words
          .filter((w) => !w.done)
          .flatMap((w) => [...w.word])
          .sort(),
      );
      if (!result.won) assert.ok(findSpelling(game, game.activeWordId));
    }
    assert.equal(forgetWord(game, rng).status, 'ignored');
  }
  assert(covered > 0);
});
test('forgotten native clues are persisted as misses, cannot earn independent wins, and can be reviewed', () => {
  const cache = new Map();
  const session = createNativeSession({
    getItem: (key) => cache.get(key),
    setItem: (key, v) => cache.set(key, v),
  });
  session.startMini('dawn');
  const word = session.activeWord.word;
  const path = findSpelling(session.state.game, session.state.game.activeWordId);
  session.pick(path[0]);
  assert.equal(session.forget().status, 'forgot');
  assert.equal(session.state.stats.mistakes, 1);
  assert.equal(session.state.review[0].word, word);
  assert.equal(JSON.parse(cache.get('ciyu-mini-v1')).review[0].word, word);
  assert(session.startReview());
  assert.equal(session.activeWord.word, word);
});
for (const mode of tileModes)
  test(
    mode + ' handles deletion, reveal, retry and final score without accepting a ranked skip',
    () => {
      const p = { ...blankProfile(), sequence: 'serial' },
        records = Object.create(null);
      const deck = themes[0].entries;
      let s = lesson(deck, mode, p, records);
      const b = s.board;
      if (!b.overlap || b.ordered) {
        for (const ch of b.entries[0].word) assert(tiles.pick(b, ch));
        assert(tiles.removeDraft(b, 1));
        assert.deepEqual(tiles.draftSlots(b), [0, null, 1]);
        assert(tiles.pick(b, b.entries[0].word[1]));
        assert.equal(b.draft.join(''), b.entries[0].word);
      }
      assert.equal(checkBoard({ ...s, online: {} }, p, records, deck, 'skip'), undefined);
      assert.equal(checkBoard({ ...s, duel: {} }, p, records, deck, 'skip'), undefined);
      while (!s.settled) {
        const before = s.done;
        assert(checkBoard(s, p, records, deck, 'skip'));
        assert.equal(s.done, before + 1);
        assert.equal(s.result.forgot, true);
        assert.equal(s.result.rating, 0);
        assert.equal(records[s.result.entry.word].memory.hits, 0);
        assert.equal(checkBoard(s, p, records, deck, 'skip'), undefined);
        s = reviveRun(structuredClone(packRun(s)), deck);
        if (!s.settled) proceed(s, deck);
      }
      assert.equal(s.correct, 0);
      assert.equal(s.done, deck.length);
      assert.equal(p.history[0].passed, false);
    },
  );

test('sentences match whole words and phrases, distinguishing proper names and short forms', () => {
  assert.equal(new Set(sentences.map((x) => x.example)).size, sentences.length);
  for (const { example, translation } of sentences) {
    assert.match(example, /^[A-Z].+[.?!]$/);
    assert.match(translation, /\p{Script=Han}.+[。！？]$/u);
  }
  assert.match(sentenceFor('May').translation, /五月/);
  assert.match(sentenceFor('may').translation, /可以/);
  assert.match(sentenceFor('US').translation, /美国/);
  assert.match(sentenceFor('us').translation, /我们/);
  assert.equal(sentenceFor('WHO'), undefined);
  assert.equal(sentenceFor('march'), undefined);
  assert.match(sentenceFor('Miss').translation, /小姐/);
  assert.match(sentenceFor('pick up').translation, /捡起/);
  assert.equal(sentenceFor('pion'), undefined);
  assert.equal(sentenceFor('a to'), undefined);
});
