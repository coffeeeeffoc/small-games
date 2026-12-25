import { letters } from '../engine.js';
import { seededRandom } from '../challenge.js';
import { stations } from './campaign.js';
import { titleOf, starter, examples, entriesOf, drawOrder } from './lexicon.js';
import { memoryOf, targetHits, studyDay } from './memory-plan.js';
import { grade, complete } from './progress.js';
import { verbs, formLabels } from './verbs.js';
import supplement from './supplement.js';
import * as tiles from './tiles.js';
import { sameSpelling } from './spellings.js';

export const modes = {
  cards: ['单词卡', 1, '先回想，再翻卡给自己打分'],
  en: ['英选中', 0, '看英文，选择中文释义'],
  zh: ['中选英', 3, '看中文，选出英文单词'],
  spell: ['看中拼写', 6, '根据释义手动输入英文'],
  listen: ['听音选词', 5, '听录音，选出英文'],
  meaning: ['听音选义', 5, '听录音，选择中文'],
  dictate: ['听音默写', 6, '听读音，写出完整单词'],
  pair: ['中英配对', 7, '点一个英文，再点相应释义'],
  mix: ['综合练习', 2, '轮换识义、回忆与拼写'],
  cloze: ['语境填空', 0, '读例句，结合中文提示选出空缺的单词'],
  forms: ['动词变形', 6, '按要求写出动词的正确形式'],
  gap: ['补全单词', 6, '根据词义补齐缺失字母'],
  soundmark: ['看音标选词', 5, '根据词典音标选择英文'],
  flat: ['平铺顺序', 4, '从字母库存中依次拼出当前词'],
  free: ['平铺自由', 4, '先拼单词，再点对应的中文'],
  stack: ['叠放顺序', 4, '依次拼写，被压住的字母暂不可点'],
  loose: ['叠放自由', 4, '先用露出的字母拼词，再匹配词义'],
};
export const listening = ['listen', 'meaning', 'dictate'];
export const spelling = ['spell', 'dictate', 'gap', 'forms'];
export const tileModes = ['flat', 'free', 'stack', 'loose'];
export const isBoard = (m) => tileModes.includes(m);
export const chapters = stations.map((s) => ({ ...s, entries: entriesOf(s.entries) }));
export const normalizeType = (s) =>
  s.trim().replace(/[’‘]/g, "'").toLowerCase().replace(/\s+/g, ' ');
export function shortPhone(s) {
  return s
    ?.replaceAll('ә', 'ə')
    .replaceAll('є', 'ɛ')
    .replaceAll("'", 'ˈ')
    .replaceAll(':', 'ː')
    .replace(/^\/|\/$/g, '');
}
const gloss = (e) => e.meaning.replace(/\s+/g, ' ').trim();
// Never grade a choice between indistinguishable recordings. The same sound
// may be transcribed differently in two sources, or have no transcription.
const commonSounds = new Map(
  [
    'sea see',
    'to too two',
    "their there they're",
    'where wear',
    'whether weather',
    'buy by bye',
    'son sun',
    'one won',
    'here hear',
    'week weak',
    'meet meat',
    'ate eight',
    'know no',
    'for four',
    'be bee',
    'new knew',
    'blue blew',
    'pair pear',
    'bear bare',
    'so sew',
    'flower flour',
    'whole hole',
    'wait weight',
    'night knight',
    'red read',
    'eye i',
    'dear deer',
    'peace piece',
    'through threw',
    'road rode',
    'tail tale',
    'which witch',
    'mail male',
    'plane plain',
    'break brake',
    'our hour',
    'wood would',
    'allowed aloud',
    'past passed',
    'rain reign',
    'sail sale',
    'fair fare',
    'way weigh',
    'cell sell',
    'made maid',
    'hi high',
    'great grate',
    'board bored',
    'steel steal',
    'write right rite',
    'morning mourning',
    'hair hare',
    'lead led',
  ].flatMap((group) => group.split(' ').map((w) => [w, group])),
);
const phoneKey = (s) =>
  shortPhone(s)
    ?.replace(/[ˈˌː\s]/g, '')
    .replaceAll('ɡ', 'g');
function soundConflict(a, b) {
  if (commonSounds.has(a.word) && commonSounds.get(a.word) === commonSounds.get(b.word))
    return true;
  return !!a.phonetic && phoneKey(a.phonetic) === phoneKey(b.phonetic);
}
let ambiguous;
function needsDictationClue(entry) {
  if (commonSounds.has(entry.word)) return true;
  if (!entry.phonetic) return false;
  if (!ambiguous) {
    ambiguous = new Set();
    const seen = new Set();
    for (const phone of Object.values(supplement.phones)) {
      const key = phoneKey(phone);
      if (seen.has(key)) ambiguous.add(key);
      seen.add(key);
    }
  }
  return ambiguous.has(phoneKey(entry.phonetic));
}
const senses = (e) =>
  gloss(e)
    .split(/[；;,，、]/)
    .map((t) => t.replace(/^[a-z.]+\.\s*|[（(][^）)]*[）)]/gi, '').trim())
    .filter(Boolean);
function different(a, b) {
  const meanings = senses(a);
  return (
    !sameSpelling(a.word, b.word) &&
    gloss(a) !== gloss(b) &&
    !senses(b).some((t) => meanings.includes(t))
  );
}
export function labelFor(mode, entry) {
  return ['en', 'meaning'].includes(mode) ? gloss(entry) : titleOf(entry);
}
function alternatives(mode, answer, deck, random) {
  const pool = [answer];
  const soundOnly = mode === 'soundmark' || listening.includes(mode);
  // Always keep the target in scope. A single selected word may need outside distractors.
  for (const source of [deck, starter]) {
    const offset = Math.floor(random() * source.length);
    for (let i = 0; i < source.length && pool.length < 4; i++) {
      const e = source[(i + offset) % source.length];
      if (pool.every((p) => different(p, e)) && (!soundOnly || !soundConflict(e, answer)))
        pool.push(e);
    }
    if (pool.length === 4) break;
  }
  return tiles.shuffled(pool, random);
}
export function eligible(deck, mode, canRead) {
  if (listening.includes(mode)) return deck.filter((e) => canRead(e));
  if (mode === 'soundmark') return deck.filter((e) => e.phonetic);
  if (mode === 'cloze')
    return deck
      .filter((e) => examples.has(e.word))
      .map((e) => ({
        ...e,
        meaning: examples.get(e.word).meaning,
        ...(e.word === 'earth' ? { displayWord: 'Earth' } : {}),
      }));
  if (mode === 'forms')
    return deck
      .filter((e) => verbs.has(e.word))
      .map((e) => ({ ...e, meaning: verbs.get(e.word).meaning }));
  return deck;
}
// Daily rounds separate recalls with other words, and switch the direction
// before asking for active spelling. Never change a room, level or duel order.
export function dailyOrder(deck, p, records, now) {
  const order = [],
    types = [],
    retries = deck.map(() => 0);
  const rows = deck.map((e) => {
    const { stage, hits } = memoryOf(records[e.word]);
    return { stage, hits, remaining: targetHits(p, stage, hits) - hits };
  });
  for (let round = 0; round < 5; round++)
    rows.forEach(({ stage, hits, remaining }, i) => {
      if (round >= remaining) return;
      order.push(i);
      types.push(recallMode(deck[i], stage, hits + round, remaining - round));
    });
  const intro = deck.flatMap((e, i) => (records[e.word]?.attempts ? [] : [i]));
  return { order, daily: { day: studyDay(now), types, retries, intro, initial: intro.length } };
}
function recallMode(entry, stage, hits, remaining) {
  if (remaining === 1) return entry.word.length > 16 ? 'gap' : 'spell';
  return (hits + (stage ? 1 : 0)) % 2 ? 'zh' : 'en';
}
function adjustDaily(s, p, record, e, now) {
  const i = s.order[s.done - 1],
    { types, retries } = s.daily;
  const { stage, hits } = memoryOf(record);
  let want = record.due > now && !hits ? 0 : targetHits(p, stage, hits) - hits;
  // A delayed alternative plan still needs successful recalls during this round.
  if (record.mistake && !hits) want = targetHits(p, stage);
  let queued = 0;
  for (let j = s.done; j < s.order.length; j++) {
    if (s.order[j] !== i) continue;
    if (queued >= want) {
      s.order.splice(j, 1);
      types.splice(j--, 1);
    } else {
      types[j] = recallMode(e, stage, hits + queued, want - queued);
      queued++;
    }
  }
  // Repeated difficulty leaves the word due for the next short round.
  while (queued < want && retries[i] < 3) {
    retries[i]++;
    s.order.push(i);
    types.push(recallMode(e, stage, hits + queued, want - queued));
    queued++;
  }
  s.total = s.order.length;
}
export function lesson(deck, mode, settings, records, options = {}) {
  if (!Object.hasOwn(modes, mode)) throw new Error('请选择练习方式');
  if (!deck.length) throw new Error('该范围暂无适用词条，请换词库或题型');
  const { random = Math.random, now = Date.now(), duel, level = 0 } = options;
  const schedule =
    options.daily && !options.online && !duel && !level && mode === 'mix' && deck.length <= 8
      ? dailyOrder(deck, settings, records, now)
      : null;
  const order =
    schedule?.order || options.online?.order || drawOrder(deck, settings, records, random, now);
  if (mode === 'pair' && order.length < 2) throw new Error('配对至少需要两个不同的词，请增加数量');
  const s = {
    mode,
    formChoice: options.formChoice,
    reverse: !!options.reverse,
    id: now.toString(36) + '-' + Math.floor(random() * 1e12).toString(36),
    order,
    ...(schedule ? { daily: schedule.daily } : {}),
    done: 0,
    total: order.length,
    correct: 0,
    ms: 0,
    level,
    wrong: [],
    assisted: false,
    settled: false,
    online: options.online,
    duel: duel ? { ...duel, a: 0, b: 0, turn: 0 } : null,
  };
  prepare(s, deck);
  return s;
}
export function finishIntro(s, skip = false) {
  if (!s?.daily?.intro?.length || s.done || s.settled || s.result) return false;
  if (skip) s.daily.intro.length = 0;
  else s.daily.intro.shift();
  return true;
}
export function target(s, deck) {
  return deck[s.order[s.done]];
}
export function packRun(s) {
  return s?.board
    ? {
        ...s,
        board: { ...s.board, remaining: [...s.board.remaining], completed: [...s.board.completed] },
      }
    : s;
}
export function reviveRun(saved, deck) {
  if (
    !saved ||
    saved.preview ||
    typeof saved.id !== 'string' ||
    !Array.isArray(deck) ||
    !Array.isArray(saved.order) ||
    !saved.total ||
    saved.total !== saved.order.length ||
    !Array.isArray(saved.wrong) ||
    !Array.isArray(saved.choices) ||
    !Object.hasOwn(modes, saved.type) ||
    !Number.isFinite(saved.ms) ||
    saved.ms < 0 ||
    !Number.isInteger(saved.correct) ||
    saved.correct < 0 ||
    saved.correct > saved.done ||
    !!saved.settled !== (saved.done === saved.total) ||
    (saved.settled && !saved.result?.entry) ||
    typeof saved.input !== 'string' ||
    saved.input.length > 100 ||
    (saved.result && (!saved.result.entry?.word || !saved.result.entry.meaning)) ||
    (saved.type === 'forms' &&
      (!Number.isInteger(saved.form) || saved.form < 0 || saved.form >= formLabels.length)) ||
    (saved.type === 'gap' && !Array.isArray(saved.holes)) ||
    (saved.type === 'pair' &&
      (!Array.isArray(saved.pairs?.left) ||
        !Array.isArray(saved.pairs?.right) ||
        !Array.isArray(saved.pairs?.done))) ||
    (isBoard(saved.type) &&
      (!saved.board?.entries?.length ||
        !Array.isArray(saved.board.tiles) ||
        !Array.isArray(saved.board.draft))) ||
    (saved.online &&
      (!Array.isArray(saved.online.answers) || saved.online.answers.length !== saved.done)) ||
    !Number.isInteger(saved.done) ||
    saved.done < 0 ||
    saved.done > saved.total ||
    !Object.hasOwn(modes, saved.mode) ||
    saved.order.some((i) => !Number.isSafeInteger(i) || !deck[i]?.word || !deck[i]?.meaning) ||
    (saved.daily
      ? saved.online ||
        saved.duel ||
        saved.level ||
        saved.mode !== 'mix' ||
        deck.length > 8 ||
        !Number.isInteger(saved.daily.day) ||
        !Array.isArray(saved.daily.types) ||
        saved.total > deck.length * 8 ||
        saved.daily.types.length !== saved.total ||
        saved.daily.types.some((t) => !['zh', 'en', 'spell', 'gap'].includes(t)) ||
        (saved.daily.intro !== undefined &&
          (!Array.isArray(saved.daily.intro) ||
            saved.daily.intro.some((i) => !Number.isInteger(i) || !deck[i]) ||
            new Set(saved.daily.intro).size !== saved.daily.intro.length ||
            !Number.isInteger(saved.daily.initial) ||
            saved.daily.initial > deck.length ||
            saved.daily.initial < saved.daily.intro.length ||
            (saved.done > 0 && saved.daily.intro.length))) ||
        !Array.isArray(saved.daily.retries) ||
        saved.daily.retries.length !== deck.length ||
        saved.daily.retries.some((n) => !Number.isInteger(n) || n < 0 || n > 3) ||
        new Set(saved.order).size !== deck.length
      : new Set(saved.order).size !== saved.total)
  )
    throw new Error('上次练习的词单已变化，请重新开始');
  return saved.board
    ? {
        ...saved,
        board: {
          ...saved.board,
          remaining: new Map(saved.board.remaining),
          completed: new Set(saved.board.completed),
        },
      }
    : saved;
}
export function prepare(s, deck) {
  if (s.done === s.total) return;
  const rand = seededRandom(s.id + ':' + s.done);
  s.type = s.daily
    ? s.daily.types[s.done]
    : s.mode === 'mix'
      ? ['en', 'zh', 'spell', 'gap'][s.done % 4]
      : s.mode;
  s.result = null;
  s.hint = false;
  s.input = '';
  s.flipped = false;
  s.errors = [];
  s.lastConfused = {};
  s.batchStart = s.done;
  s.choices = [];
  const entry = target(s, deck);
  s.meaningClue = s.type === 'dictate' && needsDictationClue(entry);
  if (s.type === 'pair' || isBoard(s.type)) {
    let size = 0;
    const batch = [];
    const count = s.type === 'pair' ? Math.min(4, s.total - s.done === 5 ? 3 : 4) : 6;
    for (const idx of s.order.slice(s.done, s.done + count)) {
      const word = deck[idx];
      size += letters(word.word).length;
      if (
        isBoard(s.type) &&
        (size > 80 || batch.some((e) => e.word.toLowerCase() === word.word.toLowerCase()))
      )
        break;
      batch.push(word);
    }
    if (s.type === 'pair') {
      const left = batch.map((_, i) => i);
      let right = tiles.shuffled(left, rand);
      const aligned = (order) =>
        order.filter((idx, i) => gloss(batch[idx]) === gloss(batch[i])).length;
      for (let i = 0; i < 10 && aligned(right) > 0; i++) {
        const next = tiles.shuffled(left, rand);
        if (aligned(next) < aligned(right)) right = next;
      }
      if (right.every((id, i) => id === i) && right.length > 1) right.push(right.shift());
      s.pairs = { left, right, done: [], a: null, b: null };
    } else {
      s.board = tiles.createGame(
        batch,
        {
          overlap: ['stack', 'loose'].includes(s.type),
          ordered: ['flat', 'stack'].includes(s.type),
        },
        rand,
      );
    }
  } else if (s.type === 'forms') {
    s.form = Number.isInteger(s.formChoice) ? s.formChoice : Math.floor(rand() * formLabels.length);
  } else if (s.type === 'gap') {
    const text = titleOf(entry);
    const indices = [...text].map((c, i) => (/[a-z]/i.test(c) ? i : -1)).filter((i) => i >= 0);
    const holes = tiles
      .shuffled(indices, rand)
      .slice(0, Math.ceil(indices.length / 2))
      .sort((a, b) => a - b);
    s.holes = holes;
  } else if (!spelling.includes(s.type) && s.type !== 'cards') {
    s.choices = alternatives(s.type, entry, deck, rand);
  }
}

export function keyFor(s, e) {
  if (s.type === 'forms') return verbs.get(e.word).forms[s.form];
  return (s.type === 'gap' ? s.holes.map((i) => e.word[i]).join('') : e.word).toLowerCase();
}
export function questionText(s, entry) {
  switch (s.type) {
    case 'en':
      return titleOf(entry);
    case 'cards':
      return s.reverse ? gloss(entry) : titleOf(entry);
    case 'forms':
      return entry.word + '  →  ' + formLabels[s.form];
    case 'soundmark':
      return '/' + shortPhone(entry.phonetic) + '/';
    case 'cloze':
      return examples.get(entry.word).example;
    case 'gap':
      return [...titleOf(entry)]
        .map((c, i) => (s.holes.includes(i) ? s.input[s.holes.indexOf(i)] || '＿' : c))
        .join(' ');
    default:
      return listening.includes(s.type) ? '听一听' : gloss(entry);
  }
}
function update(s, p, records, e, rating, now, mistaken) {
  s.done++;
  if (rating >= 2) s.correct++;
  else if (!s.wrong.includes(e.word)) s.wrong.push(e.word);
  if (!s.duel && !s.preview) {
    const r = grade(p, records, e, rating, now, mistaken);
    if (s.daily) adjustDaily(s, p, r, e, now);
  }
  if (s.done === s.total) {
    if (s.preview) s.settled = true;
    else complete(p, s, now);
  }
}
export function answer(s, p, records, deck, value, now = Date.now()) {
  if (
    s.result ||
    s.settled ||
    s.daily?.intro?.length ||
    isBoard(s.type) ||
    s.type === 'pair' ||
    s.duel?.passing
  )
    return false;
  const e = target(s, deck);
  let rating = 0,
    equivalent = false,
    choice = null;
  if (s.type === 'cards') {
    if (!s.flipped || ![0, 1, 2, 3].includes(value)) return false;
    rating = value;
  } else if (spelling.includes(s.type)) {
    if (typeof value !== 'string') return false;
    const typed = normalizeType(value),
      key = keyFor(s, e);
    equivalent =
      typed !== key && s.type === 'dictate' && !s.online && !s.duel && sameSpelling(typed, key);
    rating = typed === key || equivalent ? 2 : 0;
  } else if (value !== 'skip' || s.duel || s.online) {
    if (!Number.isInteger(value) || !s.choices[value]) return false;
    choice = s.choices[value];
    rating = choice.word === e.word ? 2 : 0;
  }
  if (s.online)
    s.online.answers.push(
      choice?.word ??
        normalizeType(value)
          .replace(/[^a-z '-]/g, '')
          .slice(0, 80),
    );
  if (s.hint) rating = Math.min(rating, 1);
  const duel = s.duel;
  if (duel) {
    if (!duel.turn) {
      if (rating >= 2) duel.a++;
      duel.first = rating;
      if (duel.kind === 'pass') {
        duel.turn = 1;
        duel.passing = true;
        return true;
      }
      const r = seededRandom(s.id + ':bot:' + s.done)();
      duel.second = r < duel.skill ? 2 : 0;
    } else duel.second = rating;
    if (duel.second >= 2) duel.b++;
    rating = duel.first;
    duel.turn = 0;
  }
  s.result = { entry: e, rating, selected: choice?.word, typed: s.input };
  if (equivalent) s.result.alternative = normalizeType(value);
  update(s, p, records, e, rating, now, choice?.word);
  return true;
}
export function match(s, p, records, deck, side, index, now = Date.now()) {
  const pairs = s.pairs;
  if (
    !pairs ||
    s.result ||
    s.settled ||
    !['a', 'b'].includes(side) ||
    !pairs.left.includes(index) ||
    pairs.done.includes(index)
  )
    return false;
  pairs[side] = pairs[side] === index ? null : index;
  if (pairs.a === null || pairs.b === null) return true;
  const { a, b } = pairs;
  pairs.a = pairs.b = null;
  const entry = deck[s.order[s.batchStart + a]],
    other = deck[s.order[s.batchStart + b]];
  if (a !== b && gloss(entry) !== gloss(other)) {
    s.errors.push(a);
    s.lastConfused[a] = other.word;
    s.result = { entry, rating: 0, confusion: other.word, repeat: true };
    return true;
  }
  if (a !== b) {
    // Identical Chinese labels are interchangeable, including their visual positions.
    pairs.right = pairs.right.map((k) => (k === b ? a : k === a ? b : k));
  }
  pairs.done.push(a);
  const rating = s.errors.includes(a) ? 0 : 2;
  update(s, p, records, entry, rating, now, s.lastConfused?.[a]);
  s.result = { entry, rating, matched: true, more: pairs.done.length < pairs.left.length };
  return true;
}
export function checkBoard(s, p, records, deck, index = s.board.target, now = Date.now()) {
  if (s.result || s.settled) return;
  if (index === 'skip') {
    if (s.duel || s.online) return;
    const i = s.board.target;
    const status = tiles.revealTarget(s.board);
    if (!status) return;
    const entry = deck[s.order[s.batchStart + i]];
    s.assisted = true;
    update(s, p, records, entry, 0, now);
    s.result = { entry, rating: 0, forgot: true, more: status !== 'finished' };
    return status;
  }
  if (!s.board.entries[index]) return;
  if (!s.board.ordered) {
    const label = gloss(s.board.entries[index]);
    const same = s.board.entries.findIndex(
      (e, i) =>
        !s.board.completed.has(i) &&
        gloss(e) === label &&
        letters(e.word).join('') === s.board.draft.join(''),
    );
    if (same >= 0) index = same;
  }
  const status = tiles.checkAnswer(s.board, index);
  if (status === 'incomplete') return status;
  if (status === 'incorrect') {
    s.errors.push(index);
    return status;
  }
  const e = deck[s.order[s.batchStart + index]];
  const rating = s.errors.includes(index) ? 0 : s.tipWords?.includes(e.word) ? 1 : 2;
  update(s, p, records, e, rating, now);
  s.result = { entry: e, rating, spelled: true, more: status !== 'finished' };
  return status;
}
export function proceed(s, deck) {
  if (!s.result || s.settled) return;
  if (s.result.repeat || s.result.more) {
    s.result = null;
    s.hint = false;
    return;
  }
  prepare(s, deck);
}
