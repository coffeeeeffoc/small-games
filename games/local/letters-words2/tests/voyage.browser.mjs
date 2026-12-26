import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium, browserOptions, savedValue } from './browser-helpers.mjs';
import { modes, spelling, listening, keyFor, tileModes } from '../voyage/lesson.js';
import { entriesOf } from '../voyage/lexicon.js';
import { findSpelling, restoreProgress } from '../engine.js';
import { openAtlas, unpackTextbook } from '../voyage/school.js';
import atlas from '../voyage/atlas-id.js';
import { fileURLToPath } from 'node:url';
import voices from '../voyage/voices.js';
import { pendingReadings } from '../voyage/audio.js';

let server,
  base = process.env.GAME_URL;
if (!base) {
  server = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, PORT: '0' },
    windowsHide: true,
  });
  const [line] = await once(server.stdout, 'data');
  base = String(line).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
}
assert(
  ['127.0.0.1', 'localhost'].includes(new URL(base).hostname),
  'Use only the local test server',
);
const out = 'outputs/check/voyage/';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  ...browserOptions,
  args: ['--no-proxy-server', '--disable-background-networking'],
});
const errors = [];
const pause = (p, t = 110) => p.waitForTimeout(t);
const by = (p, label) => p.locator('[data-voyage="' + label + '"]').first();
async function tap(p, ...args) {
  for (const item of args) {
    const d = typeof item === 'string' ? by(p, item) : item;
    await d.tap();
    await pause(p, 35);
  }
}
const screen = (p, page) =>
  p.locator('#voyage[data-page="' + page + '"]').waitFor({ state: 'visible' });
async function shot(p, name) {
  await pause(p, 220);
  await p.screenshot({ path: out + name + '.png' });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'no horizontal overflow',
  );
}
async function input(p, text) {
  await p.fill('#voyage-value', text);
  await p.locator('#voyage-input button[type=submit]').tap();
  await p.locator('#voyage-input').waitFor({ state: 'detached' });
  await pause(p);
}
function watch(p) {
  p.setDefaultTimeout(6700);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error' && !/ERR_INTERNET_DISCONNECTED/.test(m.text()))
      errors.push(m.text().slice(0, 120));
  });
}
async function phone(width = 390, height = 844, init = null, url = base) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const p = await context.newPage();
  watch(p);
  if (init) await init(p);
  await p.goto(url);
  await screen(p, 'home');
  return p;
}
const read = async (p, k) => {
  await pause(p, 55);
  return savedValue(p, k);
};
const profile = (p) => read(p, 'profile');
const run = (p) => read(p, 'run');
const back = (p) => tap(p, '返回');
const selectAmount = async (p, n) => {
  await tap(p, '词量与顺序', '按词表顺序', '自定数量 · 10');
  await input(p, String(n));
  await tap(p, '完成');
};
const finish = '查看收获  →';
async function iconMenus() {
  const p = await phone(320, 568);
  await tap(p, '跳过');
  await shot(p, 'icon-home-320');
  for (const y of [37, 67]) {
    // The same card opens from its drawing and the lighter caption.
    const card = by(p, '前往单词卡');
    await card.tap({ position: { x: 36, y } });
    await screen(p, 'prepare');
    await tap(p, '返回');
    await screen(p, 'home');
  }
  await tap(p, '学习用途');
  await shot(p, 'icon-purpose-320');
  await tap(p, '返回', '学习');
  await shot(p, 'icon-learn-320');
  await tap(p, '前往看音标选词');
  await screen(p, 'prepare');
  await tap(p, '返回');
  await screen(p, 'learn');
  await p.context().close();
  console.log('Compact menus: icon, caption, scroll and return passed');
}

async function studyFlow() {
  const p = await phone();
  const capture = async (name) => shot(p, 'study-' + name);
  await capture('welcome');
  await tap(p, '先选学习用途');
  await capture('purpose');
  await tap(p, '课前预习');
  await capture('custom');
  await tap(p, '常用功能可以自己排', '上移随身听');
  await capture('sorting');
  await tap(p, '完成');
  await p.reload();
  await screen(p, 'home');
  assert.equal((await profile(p)).purpose, 'preview');
  assert.equal((await profile(p)).favorite[0], 'radio');
  assert.equal(await by(p, '先选学习用途').count(), 0);
  await capture('home');
  await tap(p, '预习新词', '遮住释义', '选中 wave');
  await capture('overview');
  await tap(p, '查看 wave', '查看复习日期');
  await p.goBack();
  await screen(p, 'detail');
  await tap(p, '返回');
  await screen(p, 'lookup');
  await by(p, '显示释义').waitFor();
  assert.equal(await by(p, '选中 wave').getAttribute('aria-pressed'), 'true');
  await tap(p, '练已选 1 词  →', '英选中');
  await capture('prepare');
  await tap(p, '开始练习');
  await capture('practice');
  await tap(p, '本题玩法', '回到本题', '暂停');
  await capture('pause');
  await tap(p, '保存并返回');
  await screen(p, 'picked');
  await tap(p, '返回', '返回', '继续练习', '忘了', finish);
  await capture('summary');
  await tap(p, '本组词单', '待巩固');
  await by(p, '查看 wave').waitFor();
  await tap(p, '返回', '词库概览', '待巩固');
  await by(p, '查看 wave').waitFor();
  await tap(p, '返回', '返回首页', '设置', '学习用途', '快速复习', '返回', '快速复习', '开始练习');
  assert.equal((await run(p)).total, 1);
  await tap(p, '暂停', '返回首页', '学习用途', '日常跟课');
  await capture('course');
  await tap(p, '学习');
  await capture('learn');
  // The icon and its caption share a single, labelled touch target.
  const modesRow = await Promise.all(
    ['单词卡', '英选中', '中选英', '综合练习'].map((label) => by(p, '前往' + label).boundingBox()),
  );
  for (const [i, box] of modesRow.entries()) {
    assert(box.width >= 44 && box.height >= 44);
    assert.equal(box.y, modesRow[0].y);
    if (i) assert(modesRow[i - 1].x + modesRow[i - 1].width <= box.x + 1);
  }
  await tap(p, '拓展');
  await capture('extras');
  await tap(p, '我的');
  await capture('me');
  await tap(p, '学习日志 ›', '本周 ›');
  await capture('week');
  await tap(p, '返回', '返回', '首页', '设置', '重看引导');
  await by(p, '先选学习用途').waitFor();
  await tap(p, '跳过', '选词库');
  await capture('library');
  await p.context().close();
  for (const sdk of [true, false]) {
    const q = await phone(390, 844, (q) =>
      q.addInitScript((sdk) => {
        globalThis.SmallGamesPublishingConfig = { platform: 'taptap-h5' };
        if (sdk)
          globalThis.tap = {
            getMenuButtonBoundingClientRect: () => ({ top: 61, bottom: 98, left: 293, right: 386 }),
            getWindowInfo: () => ({ safeArea: { top: 54 } }),
          };
      }, sdk),
    );
    await q.addStyleTag({ content: '#voyage{--top:98px!important}' });
    await q.setViewportSize({ width: 390, height: 842 });
    await pause(q, 230);
    const top = sdk ? 54 : 98;
    const check = async (label) => {
      const box = await by(q, label).boundingBox();
      assert.equal(box.y, top);
      if (sdk) assert(box.x + box.width <= 293);
      await tap(q, label);
    };
    await shot(q, sdk ? 'study-insets' : 'study-fallback');
    await check('设置');
    await check('返回');
    await tap(q, '学习', '前往英选中', '开始练习');
    await check('暂停');
    await check('返回');
    await screen(q, 'learn');
    await q.context().close();
  }
  console.log(
    'Purpose, shortcuts, overview, scoped replay, history and TapTap header touch passed',
  );
}
async function tide() {
  const p = await phone();
  const snap = async (name) => {
    await shot(p, 'tide-' + name);
    if (errors.length) throw Error(errors.join('\n'));
  };
  const tile = (id) => p.locator('[data-tile-id="' + id + '"]');
  const saved = async () => JSON.parse(await read(p, 'ciyu-progress'));
  const contents = () => p.locator('.voyage-reader').textContent();
  await snap('home');
  await tap(p, '设置');
  assert.equal(await p.locator('#settings-dialog').count(), 1);
  assert.equal(await by(p, '设置').count(), 0);
  await snap('settings');
  await tap(p, '返回', '学习日历');
  await snap('calendar');
  await tap(p, '调整计划');
  await snap('plan');
  await tap(p, '增加新学次数');
  assert.equal((await profile(p)).learnHits, 4);
  await tap(p, '减少新学次数', '查看学习日历', '安排 wave');
  await snap('word');
  await tap(p, '查看单词');
  await snap('detail');
  await tap(p, '返回', '返回', '返回', '学习');
  await snap('learn');
  await tap(p, '首页', p.locator('#focus-button'));
  const initial = await saved();
  const game = restoreProgress(initial.entries, initial.completed, Math.random, initial.board);
  const path = findSpelling(game, game.activeWordId);
  const chosen = game.words.find((e) => e.id === game.activeWordId);
  const prefix = path.slice(0, Math.min(3, path.length - 1));
  for (const id of prefix) await tap(p, tile(id));
  await snap('play');
  await tap(p, p.locator('#pause-button'));
  await snap('pause');
  await tap(p, p.locator('#pause-settings'), '返回');
  await p.locator('#pause-dialog[open]').waitFor();
  await tap(p, p.locator('#pause-dialog [data-close]').first());
  if (prefix.length === 3) {
    await tap(p, p.locator('[data-selection-index="1"]'));
    assert.equal(await p.locator('.answer-slot').nth(2).textContent(), chosen.word[2]);
    assert.deepEqual((await saved()).board.gaps, [1]);
    await tap(p, tile(prefix[1]));
  }
  for (const id of path.slice(prefix.length)) await tap(p, tile(id));
  await screen(p, 'catch');
  await snap('reveal');
  assert.ok((await contents()).includes(chosen.word));
  assert.match(await contents(), /名词|缩写/);
  await tap(p, '播放读音', '收藏');
  await by(p, '已收藏').waitFor();
  await tap(p, '查看复习日期');
  await screen(p, 'timeline');
  await tap(p, '返回');
  await screen(p, 'catch');
  assert.equal((await saved()).completed.length, 1);
  await p.touchscreen.tap(180, 300);
  await p.locator('#board').waitFor({ state: 'visible' });
  await tap(p, p.locator('#forget-button'));
  await screen(p, 'catch');
  await snap('forgot');
  const after = await saved();
  assert.equal(after.completed.length, 2);
  assert.equal(after.wordFlow.current, 0);
  assert.equal(after.review.length, 1);
  assert.ok((await contents()).startsWith(after.review[0].word));
  await tap(p, '轻触继续');
  await tap(p, p.locator('#play-home'));
  await screen(p, 'home');
  await p.context().close();
  console.log(
    'Tide UI verified a single settings page, calendar, schedule, positional edit, reveal and forgotten card',
  );
}
async function dailyPlan() {
  const p = await phone();
  await tap(p, '学习日历', '调整计划', '5 词', '查看学习日历', '开始今日学习');
  await screen(p, 'practice');
  const deck = await read(p, 'bag');
  let s = await run(p);
  assert.equal(deck.length, 5);
  assert.equal(s.total, 15);
  assert.equal(s.daily.intro.length, 5);
  await shot(p, 'tide-intro');
  await tap(p, '下一张', '跳过预习');
  s = await run(p);
  assert.equal(s.daily.intro.length, 0);
  assert.equal(s.done, 0);
  assert.equal(s.daily.day, Math.floor((Date.now() + 8 * 3600000) / 86400000));
  let missed = false;
  for (let i = 0; i < 24; i++) {
    const e = deck[s.order[s.done]];
    if (!missed) {
      await tap(p, '忘了');
      missed = true;
    } else if (spelling.includes(s.type)) {
      for (const ch of keyFor(s, e)) await tap(p, '输入 ' + ch);
      await tap(p, '检查拼写');
    } else {
      const j = s.choices.findIndex((o) => o.word === e.word);
      assert(j >= 0);
      await tap(p, p.locator('[data-voyage^="' + 'ABCD'[j] + ' "]').first());
    }
    s = await run(p);
    assert.equal(s.done, i + 1);
    if (i === 0) {
      assert.equal(s.total, 16);
      await shot(p, 'tide-retry');
      await tap(p, '查看复习日期', '返回');
      assert.equal((await run(p)).done, 1);
    }
    if (s.settled) {
      await tap(p, finish);
      break;
    }
    await tap(p, '继续  →');
    if (i === 3) {
      await tap(p, '暂停', '返回首页');
      await p.reload();
      await screen(p, 'home');
      await tap(p, '继续练习');
    }
    s = await run(p);
  }
  await screen(p, 'summary');
  assert.equal(s.correct, 15);
  await shot(p, 'tide-summary');
  await tap(p, '学习日历');
  await shot(p, 'tide-complete');
  assert.equal(await by(p, '开始今日学习').count(), 0);
  // Four missed dates must be visible in the rescheduled word's original date.
  const completedDay = s.daily.day;
  await p.clock.setFixedTime(new Date((completedDay + 5) * 86400000));
  await p.reload();
  await screen(p, 'home');
  await tap(p, '学习日历');
  const reader = p.locator('.voyage-reader');
  assert.match(await reader.textContent(), /复习 5.*补学/);
  await tap(p, '安排 ' + deck[0].word);
  const due = new Date((completedDay + 1) * 86400000);
  const expected = due.getUTCMonth() + 1 + ' 月 ' + due.getUTCDate() + ' 日';
  assert((await reader.textContent()).includes('原定 ' + expected + '复习，今天接着练。'));
  assert.match(await reader.textContent(), /今天，复习 1 · 0\/2/);
  await shot(p, 'tide-make-up');
  await p.context().close();
  console.log(
    'Daily review verified mixed questions, forgotten card requeue, pause, reload and 5 completed words',
  );
}
async function planCopy() {
  const p = await phone(320, 568);
  const reader = p.locator('.voyage-reader');
  await tap(p, '学习日历', '调整计划', '增加新学次数', '增加新学次数', '增加复习次数');
  assert.match(await reader.textContent(), /新学独立答对 5 次，每轮复习独立答对 3 次/);
  await p.reload();
  await screen(p, 'home');
  await tap(p, '前往错词本');
  assert.match(
    await reader.textContent(),
    /移出错词本。新词独立答对 5 次算初步掌握。每轮复习独立答对 3 次/,
  );
  await tap(p, '已初步掌握');
  assert.match(await reader.textContent(), /已初步掌握.*新词独立答对 5 次/);
  assert.doesNotMatch(await reader.textContent(), /移出错词本|连续三次/);
  await shot(p, 'tide-targets');
  await p.context().close();
}
async function playAll() {
  const p = await phone(320, 568, async (p) => {
    await p.addInitScript(() => {
      globalThis.clips = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = async function () {
        const src = this.src;
        await play.call(this);
        if (src.includes('/assets/voice/')) globalThis.clips.push(src);
      };
    });
  });
  await shot(p, 'compact-home');
  await tap(p, '学习');
  await selectAmount(p, 1);
  await tap(p, '首页');
  for (const [mode, [name]] of Object.entries(modes)) {
    const cat = tileModes.includes(mode) ? '拓展' : '学习';
    await tap(p, cat);
    if (mode === 'pair') await tap(p, '词量与顺序', '5 词', '完成');
    if (mode === 'mix') await tap(p, '词量与顺序', '5 词', '完成');
    if (mode === 'cloze') {
      await tap(p, '词量与顺序', '自定数量 · 5');
      await input(p, '1');
      await tap(p, '完成');
    }
    await tap(p, '前往' + name);
    if (mode === 'cards') await tap(p, '中文在前');
    if (mode === 'forms') await tap(p, '过去分词');
    await tap(p, '开始练习');
    await screen(p, 'practice');
    await tap(p, '本题玩法', '重播示范', '回到本题');
    const deck = await read(p, 'bag');
    let state = await run(p);
    assert.equal(state.mode, mode);
    await shot(p, 'mode-' + mode);
    for (let step = 0; step < state.total; step++) {
      const e = deck[state.order[state.done]],
        type = state.type;
      if (type === 'cards') {
        assert(state.reverse);
        assert.equal(await by(p, '播放读音').count(), 0);
        await p.touchscreen.tap(160, 211);
        await by(p, '记得').waitFor();
        await tap(p, '记得');
      } else if (type === 'pair') {
        const index = state.pairs.left.find((i) => !state.pairs.done.includes(i));
        const item = deck[state.order[state.batchStart + index]];
        await tap(p, '英文 ' + item.word, '释义 ' + item.meaning);
      } else if (state.board) {
        for (const ch of e.word)
          await tap(p, p.locator('[data-voyage^="拾取 ' + ch + '"]').first());
        if (!state.board.ordered) await tap(p, '匹配 ' + e.meaning);
      } else {
        if (listening.includes(type)) {
          await tap(p, '播放读音');
          await p.waitForFunction(
            (word) => globalThis.clips.some((path) => path.endsWith('/' + word + '.mp3')),
            e.word,
          );
          assert(
            (await p.evaluate(() => globalThis.clips)).some((path) =>
              path.endsWith('/' + e.word + '.mp3'),
            ),
          );
        }
        if (spelling.includes(type)) {
          for (const ch of keyFor(state, e)) await tap(p, '输入 ' + ch);
          await tap(p, '检查拼写');
        } else {
          const i = state.choices.findIndex((o) => o.word === e.word);
          assert(i >= 0);
          await tap(p, p.locator('[data-voyage^="' + 'ABCD'[i] + ' "]').first());
        }
      }
      state = await run(p);
      assert.equal(state.done, step + 1, mode + ' answered');
      if (!state.settled && state.result) {
        await tap(p, '继续  →');
        state = await run(p);
      }
    }
    assert(state.settled && state.correct === state.total, mode + ' independently solved');
    await tap(p, finish);
    await screen(p, 'summary');
    assert.equal(await by(p, '额外领取 10 金币').count(), 0, 'ads hidden on unsupported hosts');
    await tap(p, '返回首页');
    await screen(p, 'home');
    console.log('Touch', mode, state.correct);
  }
  assert.equal((await profile(p)).wallet.games, Object.keys(modes).length);
  await p.context().close();
}
async function library() {
  const p = await phone();
  const file = async (path) =>
    JSON.parse(await readFile(new URL('../assets/english-dict/' + path, import.meta.url)));
  const cat = await file('catalog.json');
  const a = cat.books.find((b) => b.grade === 3 && b.verification && b.units.length > 2);
  const b = cat.books.find((b) => b.grade === 7 && b.verification && b.units.length > 2);
  await tap(p, '选词库', '高中', '人教社', '高三', '暂无匹配 · 清除筛选');
  await tap(p, '挑选书册与单元 · ' + (cat.books.length + atlas.books + 1) + ' 册  →');
  await screen(p, 'matchedBooks');
  await tap(
    p,
    '返回调整筛选',
    '小学',
    '3 年级',
    '初中',
    '外研社',
    '人教社',
    '7 年级',
    '2022 课标修订',
  );
  await tap(p, '单元 ' + a.id, a.units[0], a.units[1]);
  await shot(p, 'units');
  await tap(p, '完成');
  if (!(await by(p, '单元 ' + b.id).count())) await tap(p, '下一页');
  await tap(p, '单元 ' + b.id, b.units[0], '完成');
  await tap(p, '保存勾选');
  await input(p, '跨学段复习');
  await tap(p, '已选 2', '清空已选', '词库与组合', '跨学段复习');
  await shot(p, 'combination');
  await tap(p, '使用所选 2 册  →');
  await screen(p, 'learn');
  const deck = await read(p, 'activeDeck');
  const expected = entriesOf([
    ...(await file(a.url)).entries.filter((e) => a.units.slice(0, 2).includes(e.unit)),
    ...(await file(b.url)).entries.filter((e) => b.units[0] === e.unit),
  ]);
  assert.deepEqual(
    deck.map((e) => e.word),
    expected.map((e) => e.word),
  );
  assert.equal((await profile(p)).savedSets.length, 1);
  await p.context().setOffline(true);
  await tap(p, '换词库 ›', '已选 2', '使用所选 2 册  →');
  await screen(p, 'learn');
  await p.context().setOffline(false);
  await tap(
    p,
    '换词库 ›',
    '已选 2',
    '清空已选',
    '返回全部词库',
    '重置筛选',
    '高中',
    '高中综合',
    '整册 ecdict-gk',
    '使用所选 1 册  →',
  );
  await screen(p, 'learn');
  assert.equal((await read(p, 'activeDeck')).length, 3675);
  await tap(p, '前往词库概览', '搜索当前词库');
  await input(p, 'hamburger');
  await tap(p, '查看 hamburger', '收藏', '记笔记');
  await input(p, '分开记 ham 和 burger');
  await shot(p, 'entry');
  await tap(p, '返回', '选中 hamburger', '练已选 1 词  →', '中选英', '开始练习');
  await screen(p, 'practice');
  await p.reload();
  await screen(p, 'home');
  await tap(p, '继续练习', '忘了', finish);
  await screen(p, 'summary');
  assert.equal((await run(p)).wrong[0], 'hamburger');
  await tap(p, '返回首页', '我的', '离线缓存');
  await by(p, '清理全部下载缓存').waitFor();
  await shot(p, 'cache');
  const dl = p.waitForEvent('download');
  await tap(p, '备份学习档案');
  const archive = await dl;
  const backup = await readFile(await archive.path());
  const saved = JSON.parse(backup);
  assert.equal(saved.records[0].note, '分开记 ham 和 burger');
  assert(!saved.wallet && !saved.profile);
  await tap(p, '清理全部下载缓存', '确认');
  await screen(p, 'cache');
  assert.equal((await read(p, 'activeDeck')).length, 3675);
  assert.equal(await by(p, '清理全部下载缓存').count(), 0);
  const q = await phone();
  await tap(q, '我的', '离线缓存');
  const choose = q.waitForEvent('filechooser');
  await tap(q, '导入备份');
  await (
    await choose
  ).setFiles({ name: '词屿.json', mimeType: 'application/json', buffer: backup });
  await tap(q, '确认');
  await screen(q, 'learn');
  assert.equal((await read(q, 'activeDeck')).length, 3675);
  assert.equal((await profile(q)).wallet.balance, 0);
  await tap(q, '前往记忆笔记', 'hamburger');
  await by(q, '已收藏').waitFor();
  await p.context().close();
  await q.context().close();
  console.log(
    'Multi-book units, saved set, offline reads, lookup, notes, backup, cache and transfer passed',
  );
}

async function textbooks() {
  const p = await phone(375, 812);
  const books = openAtlas(
    JSON.parse(await readFile(new URL('../assets/english-dict/school.json', import.meta.url))),
  );
  const pep = books.find((b) => b.id === 'sync-pep-hs-b2');
  const fltrp = books.find((b) => b.id === 'sync-fltrp-hs-b2');
  await tap(p, '选词库', '高中', '人教社', '外研社', '高一', '上学期', '选必修册次', '必修第二册');
  await shot(p, 'textbook-filters');
  await tap(p, '挑选书册与单元 · 2 册  →');
  await shot(p, 'textbook-results');
  await tap(p, '单元 ' + pep.id);
  await shot(p, 'textbook-semester');
  assert.equal(await by(p, 'Unit 4').count(), 0);
  await tap(p, 'Unit 1', '调整学期');
  await shot(p, 'textbook-plan');
  await tap(p, '高三下', '完成', '完成', '学期 ' + fltrp.id, '使用所选 2 册  →');
  await screen(p, 'learn');
  const expected = entriesOf([
    ...[pep, fltrp].flatMap((b) =>
      unpackTextbook(b).entries.filter((e) =>
        (b === pep ? ['Unit 1'] : ['Unit 1', 'Unit 2', 'Unit 3']).includes(e.unit),
      ),
    ),
  ]);
  assert.deepEqual(
    (await read(p, 'activeDeck')).map((e) => e.word),
    expected.map((e) => e.word),
  );
  assert.equal((await profile(p)).timetable[pep.id][0], 5);
  await p.reload();
  await screen(p, 'home');
  await p.context().setOffline(true);
  await tap(
    p,
    '选词库',
    '已选 2',
    '清空已选',
    '返回全部词库',
    '高中',
    '高三',
    '下学期',
    '单元 ' + pep.id,
  );
  assert.equal(await by(p, 'Unit 2').count(), 0);
  await tap(p, 'Unit 1', '完成', '使用所选 1 册  →');
  await screen(p, 'learn');
  const first = entriesOf(unpackTextbook(pep).entries.filter((e) => e.unit === 'Unit 1'));
  assert.deepEqual(await read(p, 'activeDeck'), first);
  await tap(p, '前往中选英', '开始练习');
  await screen(p, 'practice');
  await shot(p, 'textbook-question');
  const bag = await read(p, 'bag');
  assert(bag.length > 0 && bag.every((e) => first.find((x) => x.word === e.word)));
  await p.context().close();
  console.log(
    'Cross-publisher senior terms, per-unit custom planning, offline selection and questions passed',
  );
}
async function bookSearch() {
  const p = await phone(360, 640);
  const names = openAtlas(
    JSON.parse(await readFile(new URL('../assets/english-dict/school.json', import.meta.url))),
  );
  const b = names.find((b) => b.id === 'sync-bnu-hs-o4');
  await tap(p, '选词库', '搜索书册');
  await input(p, '北师大 选必四 第十一单元');
  await tap(p, '挑选书册与单元 · 1 册  →', '单元 ' + b.id);
  assert.equal(await by(p, 'Unit 10').count(), 0);
  assert.equal(await by(p, 'Unit 11').count(), 1);
  await tap(p, '查看全册 3 个单元');
  assert.equal(await by(p, 'Unit 10').count(), 1);
  await tap(p, '只看筛选结果', '选中范围');
  await shot(p, 'search-unit');
  await tap(p, '完成', '使用所选 1 册  →');
  await screen(p, 'learn');
  assert.deepEqual(
    await read(p, 'activeDeck'),
    entriesOf(unpackTextbook(b).entries.filter((e) => e.unit === 'Unit 11')),
  );
  await p.context().close();
  console.log('Book shorthand, exact unit search, whole volume switch and scoped selection passed');
}
async function extraSections() {
  const p = await phone(320, 568);
  const books = openAtlas(
    JSON.parse(await readFile(new URL('../assets/english-dict/school.json', import.meta.url))),
  );
  const b = books.find((b) => b.id === 'sync-cqu-hs-b1');
  await tap(p, '选词库', '搜索书册');
  await input(p, '重大必修一 拓展A');
  await tap(p, '挑选书册与单元 · 1 册  →', '全选筛选结果', '单元 ' + b.id);
  const section = 'Challenging Yourself A';
  assert.equal(await by(p, section).count(), 1);
  assert.equal(await by(p, 'Unit 2').count(), 0);
  await shot(p, 'extra-a');
  await tap(p, '查看全册 9 个单元');
  assert.equal(await by(p, 'Unit 2').count(), 1);
  await shot(p, 'extra-whole');
  await tap(p, '完成', '使用所选 1 册  →');
  await screen(p, 'learn');
  assert.deepEqual(
    await read(p, 'activeDeck'),
    entriesOf(unpackTextbook(b).entries.filter((e) => e.unit === section)),
  );
  await p.context().close();
  console.log('The CQU supplement can be selected independently from the core unit');
}
async function topicSearch() {
  const p = await phone(320, 568);
  const books = openAtlas(
    JSON.parse(await readFile(new URL('../assets/english-dict/school.json', import.meta.url))),
  );
  const b = books.find((b) => b.id === 'sync-shanghai-hs-o4');
  await tap(p, '选词库', '搜索书册');
  await input(p, '沪教高三上 Food');
  await tap(p, '挑选书册与单元 · 1 册  →', '全选筛选结果', '单元 ' + b.id);
  assert.equal(await by(p, 'Unit 3').count(), 1);
  assert.equal(await by(p, 'Unit 1').count(), 0);
  await shot(p, 'topic-results');
  await tap(p, '查看全册 4 个单元');
  await shot(p, 'topic-all');
  await tap(p, '完成', '使用所选 1 册  →');
  await screen(p, 'learn');
  assert.deepEqual(
    await read(p, 'activeDeck'),
    entriesOf(unpackTextbook(b).entries.filter((e) => e.unit === 'Unit 3')),
  );
  await p.context().close();
  console.log(
    'A mixed publisher, semester and topic query selects just the matching unit on small screens',
  );
}
async function personal() {
  const p = await phone(390, 844, (p) =>
    p.addInitScript(() => {
      globalThis.SmallGamesRewardAds = {
        available: true,
        cancel() {},
        offer: () =>
          new Promise((resolve) => {
            globalThis.finishMock = resolve;
          }),
      };
    }),
  );
  await tap(p, '编辑常用', '收起拼写拓展', '单词卡', '语境填空', '记忆方法', '完成');
  await p.reload();
  await screen(p, 'home');
  assert.equal(await p.locator('#focus-button').isVisible(), false);
  assert.equal(await by(p, '前往单词卡').count(), 0);
  await by(p, '前往语境填空').waitFor();
  await shot(p, 'quiet');
  await tap(p, '前往记忆方法', '朋友和时间');
  await shot(p, 'method');
  await tap(p, '翻卡', '词量与顺序  ›', '自定数量 · 10');
  await input(p, '1');
  await tap(p, '完成', '开始练习', '想好了，翻看释义', '模糊', finish);
  await screen(p, 'summary');
  await shot(p, 'advert-option');
  assert.equal((await profile(p)).wallet.balance, 10);
  const offer = async (status) => {
    await tap(p, '额外领取 10 金币', '确认');
    await screen(p, 'rewarding');
    if (status === 'cancel') await tap(p, '取消领取');
    await p.evaluate(
      (status) => window.finishMock({ status: status === 'cancel' ? 'completed' : status }),
      status,
    );
    await screen(p, 'summary');
    await pause(p);
  };
  await offer('dismissed');
  await offer('cancel');
  assert.equal((await profile(p)).wallet.balance, 10);
  await offer('completed');
  assert.equal((await profile(p)).wallet.balance, 20);
  assert.equal(await by(p, '额外领取 10 金币').count(), 0);
  await tap(p, '返回首页', '我的', '前往签到任务', '签到 +30 金币');
  assert.equal((await profile(p)).wallet.balance, 50);
  await tap(p, '去小铺', '转场', '扬帆', '购买 · 20 金币', '确认', '立即装备', '结束预览');
  await tap(p, '音效', '水滴', '购买 · 15 金币', '确认', '立即装备', '结束预览');
  await tap(p, '主题', '预览 极光夜航');
  await shot(p, 'preview');
  await tap(p, '结束预览', '返回', '幸运转盘');
  await tap(p, '免费转一次');
  await shot(p, 'wheel');
  let wallet = (await profile(p)).wallet;
  assert.equal(wallet.recentDraws.length, 1);
  assert.equal(wallet.equipped.转场, 'sail');
  assert.equal(wallet.equipped.音效, 'drop');
  await p.reload();
  await screen(p, 'home');
  wallet = (await profile(p)).wallet;
  assert.equal(wallet.equipped.音效, 'drop');
  assert.equal(wallet.recentDraws.length, 1);
  await tap(p, '拓展', '前往对战码头', '同机轮答', '开始练习');
  await tap(p, p.locator('[data-voyage^="A "]').first());
  await screen(p, 'pass');
  assert.equal(await p.locator('[data-voyage^="A "]').count(), 0);
  await tap(p, '我是乙方，开始', p.locator('[data-voyage^="B "]').first());
  await screen(p, 'practice');
  assert.equal((await run(p)).done, 1);
  await p.context().close();
  console.log(
    'Personal shortcuts, memory, rewarded completion/cancel, sign, wheel, shop, equipment and handover passed',
  );
}

async function dataSafety() {
  const p = await phone();
  const q = await p.context().newPage();
  watch(q);
  await q.goto(base);
  await screen(q, 'home');
  await tap(p, '学习日历', '调整计划', '30 词');
  assert.equal((await profile(p)).goal, 30);
  await tap(q, '学习日历', '调整计划', '100 词', '返回', '返回');
  await screen(q, 'home');
  assert.equal((await profile(q)).goal, 30, 'other tab cannot overwrite a newer save');
  await shot(q, 'stale-tab');
  await q.reload();
  await screen(q, 'home');
  await tap(q, '设置');
  assert.equal(await by(q, '开发试玩').count(), 0);
  await p.context().close();

  const r = await phone(390, 844, null, base + '?dev=1');
  await tap(r, '设置', '开发试玩', '1 词', '金色星屑', '第 23 站', '开始练习');
  await tap(r, r.locator('[data-voyage^="B "]').first(), finish, '返回首页');
  await screen(r, 'home');
  assert.equal(await read(r, 'run'), null);
  assert.equal((await profile(r))?.wallet.balance || 0, 0);
  await r.context().close();
  console.log('Two-tab revision check and development practice isolation passed');
}

async function radio() {
  const p = await phone(320, 568, (p) =>
    p.addInitScript(() => {
      globalThis.radioLog = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = async function () {
        await play.call(this);
        if (this.src.endsWith('.mp3'))
          globalThis.radioLog.push([this.src.split('/').at(-1), this.playbackRate]);
      };
    }),
  );
  await tap(
    p,
    '学习',
    '前往随身听',
    '已存 · 20',
    '遮住答案',
    '原速',
    '间隔 4 秒',
    '间隔 6 秒',
    '播放',
  );
  await p.waitForFunction(() => globalThis.radioLog.length === 2, undefined, { timeout: 10000 });
  await tap(p, '暂停', '揭晓本词', '收藏');
  await shot(p, 'radio');
  assert.deepEqual(await p.evaluate(() => globalThis.radioLog), [
    ['wave.mp3', 0.78],
    ['shell.mp3', 0.78],
  ]);
  assert.equal((await profile(p)).radioWord, 'shell');
  await tap(p, '返回', '前往随身听', '播放');
  await p.waitForFunction(() => globalThis.radioLog.length === 3);
  assert.equal(await p.evaluate(() => globalThis.radioLog.at(-1)[0]), 'shell.mp3');
  await tap(p, '返回');
  await p.waitForTimeout(3150);
  assert.equal(await p.evaluate(() => globalThis.radioLog.length), 3);
  await p.context().close();
  console.log('Real sequential playback, slow speed, recall cover, pause, resume and leave passed');
}
async function launchChoice() {
  const start = async (page) => {
    await page.addInitScript(() => {
      localStorage.setItem('ciyu:tap:privacy:2026-12-24-v2', 'online');
      globalThis.__SMALL_GAMES_BUILD__ = { type: 'production' };
      globalThis.__COMPETITION_CONFIG__ = { competitionEnabled: true };
      globalThis.SmallGamesPublishingConfig = { adsEnabled: true };
      globalThis.SmallGamesRewardAds = { available: true };
      document.addEventListener('DOMContentLoaded', () => {
        globalThis.__ciyuIdentityReady.then(() => {
          globalThis.serviceEnabled = true;
        });
      });
    });
  };
  const p = await phone(320, 568, start);
  const modal = p.locator('#voyage-privacy');
  const online = () => p.evaluate(() => !!globalThis.serviceEnabled);
  const action = (text) => modal.getByRole('button', { name: text, exact: true });
  assert.equal(await modal.isVisible(), false);
  assert.equal(await online(), false);
  assert.equal(await p.locator('[data-voyage*="隐私"]').count(), 0);
  await shot(p, 'first-open');
  await tap(p, '我的', '前往海岛社区', '进入在线社区');
  await modal.waitFor({ state: 'visible' });
  await shot(p, 'launch-choice');
  assert.equal(await online(), false);
  assert.equal(await modal.locator('input:checked').count(), 0);
  assert.ok((await action('阅读《隐私政策》').boundingBox()).height >= 40);
  await tap(p, action('阅读《隐私政策》'));
  await shot(p, 'policy');
  assert.match(await modal.textContent(), /访客标识/);
  assert.match(await modal.textContent(), /好友关系、邀请和消息/);
  assert.match(await modal.textContent(), /在线钱包/);
  await tap(p, action('返回'), action('仅本机学习'), '返回', '首页');
  await tap(
    p,
    '选词库',
    '高中',
    '人教社',
    '单元 sync-pep-hs-b1',
    'Unit 1',
    '完成',
    '使用所选 1 册  →',
  );
  await screen(p, 'learn');
  assert.equal(await online(), false);
  await p.reload();
  await screen(p, 'home');
  await shot(p, 'privacy-home');
  assert.ok(!(await modal.isVisible()));
  assert.equal(await online(), false);
  await tap(p, '设置', '隐私政策与联网选择', action('同意并开启联网'), '返回');
  await p.waitForFunction(() => globalThis.serviceEnabled);
  function mockService(social) {
    const requests = [];
    let name = '游戏访客';
    globalThis.__onlineSpy = requests;
    globalThis.SmallGamesServices = {
      services: {
        async metadata() {
          return {
            game: 'letters-words2',
            capabilities: { social, wallet: social, multiplayer: true },
          };
        },
        async session() {
          requests.push('session');
          return { playerId: 'random', nickname: name };
        },
        async updateProfile({ nickname }) {
          name = nickname;
          requests.push('profile:' + name);
        },
        async club(op) {
          requests.push(op);
          if (op === 'wallet') return { wallet: { balance: 20 } };
          if (op === 'lobby')
            return {
              me: { id: 'random', name, publicId: 1039 },
              friends: [],
              inbox: [],
              announcements: [],
            };
        },
      },
    };
  }
  await p.evaluate(mockService, true);
  await tap(p, '我的', '个人资料', '修改本机称呼');
  await p.fill('#voyage-value', '本机读者');
  await p.locator('#voyage-input button[type=submit]').tap();
  const spy = (page) => page.evaluate(() => globalThis.__onlineSpy);
  assert.deepEqual(await spy(p), ['session', 'presence', 'lobby', 'wallet']);
  await tap(p, '修改公开昵称');
  assert.equal(await p.inputValue('#voyage-value'), '游戏访客');
  await p.fill('#voyage-value', '海岛读者');
  await p.locator('#voyage-input button[type=submit]').tap();
  await p.waitForFunction(() => globalThis.__onlineSpy.includes('profile:海岛读者'));
  await tap(p, '返回', '前往对战码头');
  assert.equal(await p.locator('[data-voyage="找伙伴"]').count(), 1);
  assert.equal(await p.locator('[data-voyage="快速匹配"]').count(), 1);
  assert.equal((await read(p, 'profile')).nickname, '本机读者');
  await p.reload();
  await screen(p, 'home');
  await p.waitForFunction(() => globalThis.serviceEnabled);
  await tap(p, '设置', '隐私政策与联网选择');
  await Promise.all([p.waitForEvent('load'), action('撤回同意，仅本机学习（将刷新）').tap()]);
  await screen(p, 'home');
  assert.equal(await online(), false);
  assert.ok((await read(p, 'activeDeck')).some((e) => e.word === 'teenage'));
  await p.context().close();
  const old = await phone(390, 844, start);
  await tap(
    old,
    '我的',
    '前往海岛社区',
    '进入在线社区',
    old.getByRole('button', { name: '同意并开启联网' }),
    '返回',
    '首页',
  );
  await old.waitForFunction(() => globalThis.serviceEnabled);
  await old.evaluate(mockService, false);
  await tap(old, '我的', '个人资料', '修改本机称呼');
  await old.fill('#voyage-value', '另一读者');
  await old.locator('#voyage-input button[type=submit]').tap();
  assert.equal(await by(old, '修改公开昵称').count(), 0);
  await tap(old, '返回', '前往对战码头');
  assert.equal(await by(old, '找伙伴').count(), 0);
  assert.equal(await by(old, '快速匹配').count(), 0);
  assert.deepEqual(await spy(old), ['session']);
  await old.context().close();
  console.log(
    'Production notice, offline choice, explicit consent, withdrawal and local progress passed',
  );
}
async function distinctReadings() {
  for (const [word, meaning, labels] of [
    ['read', '阅读', ['阅读·原形', '阅读·过去式']],
    ['associate', '联系', ['联想、联系', '同事、伙伴']],
    ['coordinate', '坐标', ['坐标', '协调、配合']],
    ['proceeds', '收益', ['收益、收入', '继续、进行']],
    ['rebel', '反叛者', ['反叛者', '反抗、造反']],
  ]) {
    const p = await phone(320, 568, async (page) => {
      await page.addInitScript(() => {
        globalThis.finishedReadings = [];
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = async function () {
          if (this.src.startsWith('blob:')) {
            const url = this.src;
            const digest = fetch(url)
              .then((r) => r.arrayBuffer())
              .then((b) => crypto.subtle.digest('SHA-256', b));
            this.addEventListener(
              'ended',
              async () => {
                const hash = Array.from(new Uint8Array(await digest), (v) =>
                  v.toString(16).padStart(2, '0'),
                ).join('');
                globalThis.finishedReadings.push(hash);
              },
              { once: true },
            );
          }
          return play.call(this);
        };
      });
    });
    await tap(p, '我的', '编辑词单');
    await input(p, word + ' ' + meaning);
    await tap(p, '我的', '离线缓存', '缓存本词库读音');
    await p.waitForFunction(() =>
      document.querySelector('.voyage-reader').textContent.includes('新增 2 / 2 条读音'),
    );
    await p.reload();
    await screen(p, 'home');
    await p.context().setOffline(true);
    await tap(p, '学习', '前往词库概览', '查看 ' + word);
    await screen(p, 'detail');
    const lines = (await readFile(new URL('../data/spoken.jsonl', import.meta.url), 'utf8'))
      .trimEnd()
      .split(/\r?\n/);
    const byName = new Map(
      lines
        .map((s) => JSON.parse(s))
        .filter((r) => r.word === word || r.word === word + '#2')
        .map((r) => [r.word, r.mp3]),
    );
    for (const [i, label] of labels.entries()) {
      await tap(p, '听读 ' + label);
      await p.waitForFunction((n) => globalThis.finishedReadings.length === n, i + 1, {
        timeout: 7000,
      });
    }
    assert.deepEqual(await p.evaluate(() => globalThis.finishedReadings), [
      byName.get(word),
      byName.get(word + '#2'),
    ]);
    assert.notEqual(byName.get(word), byName.get(word + '#2'));
    if (word === 'read') await shot(p, 'read-past-and-present');
    if (word === 'associate') await shot(p, 'associate-pair');
    await p.context().close();
    console.log('Both offline recordings matched their hashes for ' + word);
  }
}
async function alternateDictation() {
  const p = await phone(320, 568);
  await tap(p, '我的', '编辑词单');
  await input(p, 'litre 升');
  await tap(p, '学习', '前往听音默写', '开始练习');
  await screen(p, 'practice');
  await tap(p, '播放读音');
  await tap(p, ...[...'liter'].map((c) => '输入 ' + c), '检查拼写');
  const s = await run(p);
  assert.equal(s.correct, 1);
  assert.equal(s.result.entry.word, 'litre');
  assert.equal(s.result.alternative, 'liter');
  await shot(p, 'litre-liter');
  await tap(p, finish, '返回首页', '学习', '前往词库概览', '查看 litre');
  await screen(p, 'detail');
  await shot(p, 'litre-detail');
  await p.context().close();
  console.log('A correct US spelling was accepted, with the original textbook spelling preserved');
}
async function bulkAudio() {
  const books = openAtlas(
    JSON.parse(await readFile(new URL('../assets/english-dict/school.json', import.meta.url))),
  );
  const b = books.find((b) => b.id === 'sync-cqu-hs-b1');
  const deck = entriesOf(unpackTextbook(b).entries.filter((e) => e.unit === 'Unit 1'));
  const expected = Array.from(pendingReadings(deck, []), (r) => r.key).sort();
  assert.ok(expected.length > 50);
  let pauseNext = false,
    offline = false;
  const requests = [];
  const p = await phone(320, 568, async (p) => {
    await p.addInitScript(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === 'sound' && globalThis.lowSpace)
          throw new DOMException('full', 'QuotaExceededError');
        return put.apply(this, args);
      };
    });
    await p.route('**/assets/voice-banks/*.bin', async (route) => {
      requests.push(route.request().url());
      if (offline) return route.abort('internetdisconnected');
      if (pauseNext) {
        pauseNext = false;
        return; // Cancel button must abort the pending request.
      }
      return route.continue();
    });
  });
  const saved = () =>
    p.evaluate(async () => {
      const db = await new Promise((resolve) => {
        const req = indexedDB.open('ciyu-voyage');
        req.onsuccess = () => resolve(req.result);
      });
      const keys = db.transaction('sound').objectStore('sound').getAllKeys();
      try {
        return await new Promise((resolve) => {
          keys.onsuccess = () => resolve(keys.result);
        });
      } finally {
        db.close();
      }
    });
  const text = (part) =>
    p.waitForFunction(
      (part) => document.querySelector('.voyage-reader').textContent.includes(part),
      part,
      { timeout: 24000 },
    );
  const bulk = '缓存全部可用读音';
  await tap(p, '选词库', '搜索书册');
  await input(p, '重大必修一 第一单元');
  await tap(p, '挑选书册与单元 · 1 册  →', '全选筛选结果', '使用所选 1 册  →');
  await screen(p, 'learn');
  assert.deepEqual(await read(p, 'activeDeck'), deck);
  await tap(p, '我的', '离线缓存', bulk);
  await screen(p, 'confirm');
  await text('预计下载');
  await text(expected.length + ' 条');
  await shot(p, 'bulk-cost');
  await tap(p, '取消');
  assert.equal(requests.length, 0);
  offline = true;
  await tap(p, bulk, '确认');
  await text('连续下载失败');
  assert.equal(requests.length, 3);
  assert.deepEqual(await saved(), []);
  offline = false;
  await p.evaluate(() => (globalThis.lowSpace = true));
  await tap(p, bulk, '确认');
  await text('空间不足');
  assert.deepEqual(await saved(), []);
  await p.evaluate(() => (globalThis.lowSpace = false));
  pauseNext = true;
  await tap(p, bulk, '确认');
  await text('已保存');
  await tap(p, '取消下载');
  const partial = await saved();
  assert.ok(partial.length > 0 && partial.length < expected.length);
  await tap(p, bulk);
  const left = expected.length - partial.length;
  await text('还需保存 ' + left + ' 条');
  const before = requests.length;
  await tap(p, '确认');
  await text('新增 ' + left + ' / ' + left);
  const retry = requests.slice(before);
  assert.equal(new Set(retry).size, retry.length);
  assert.deepEqual(await saved(), expected);
  await tap(p, bulk);
  await text('可用读音均已保存');
  await shot(p, 'bulk-done');
  await p.reload();
  await screen(p, 'home');
  await p.context().setOffline(true);
  await tap(p, '我的', '离线缓存', bulk);
  await text('可用读音均已保存');
  assert.equal(requests.length, before + retry.length);
  assert.deepEqual(await saved(), expected);
  await p.context().close();
  console.log(
    expected.length + ' unit recordings saved across offline, quota, cancellation and reload',
  );
}
// Intercept every request, including the pinned repository URLs. A missing or
// invalid preview marker must never opt a standalone package into remote audio.
async function pagesAudio() {
  const origin = 'https://coffeeeeffoc.github.io';
  const revision = 'b'.repeat(40);
  const marker = revision + ':1';
  const remote =
    'https://raw.githubusercontent.com/coffeeeeffoc/small-games/' +
    revision +
    '/games/local/letters-words2/';
  const banks = (await import('../voyage/web-banks.js')).default.slice(0, 2);
  for (const [env, value, split] of [
    ['dev', marker, true],
    ['dev', '', false],
    ['dev', '../unsafe:1', false],
    ['test', marker, false],
  ]) {
    const root = origin + '/small-games/' + env + '/games/letters-words2/';
    const p = await browser.newPage();
    const requests = [];
    await p.route('**/*', async (route) => {
      const req = route.request();
      const url = req.url();
      if (url === root)
        return route.fulfill({
          contentType: 'text/html',
          body: value ? '<meta name="ciyu-dev-banks" content="' + value + '">' : '<head></head>',
        });
      for (const name of ['voyage/reading-bank.js', 'voyage/web-banks.js']) {
        if (url === root + name)
          return route.fulfill({
            contentType: 'text/javascript',
            body: await readFile(new URL('../' + name, import.meta.url)),
          });
      }
      const file = 'assets/voice-banks/' + url.split('/').at(-1);
      if (!banks.some(([id]) => file === 'assets/voice-banks/' + id + '.bin')) return route.abort();
      requests.push([url, req.headers().referer]);
      const body = await readFile(new URL('../' + file, import.meta.url));
      return route.fulfill({ headers: { 'Access-Control-Allow-Origin': origin }, body });
    });
    await p.goto(root);
    const sizes = await p.evaluate(
      async (keys) => {
        const { clipFromBank } = await import('./voyage/reading-bank.js');
        const result = [];
        for (const key of keys)
          result.push((await clipFromBank(key, new AbortController().signal)).size);
        return result;
      },
      banks.map(([, items]) => items[0][0]),
    );
    assert.deepEqual(
      sizes,
      banks.map(([, items]) => items[0][1]),
    );
    assert.deepEqual(
      requests,
      banks.map(([id], i) => [
        (split && i ? remote : root) + 'assets/voice-banks/' + id + '.bin',
        undefined,
      ]),
    );
    await p.close();
  }
}

async function packagedAudio() {
  const segments = [];
  const p = await phone(390, 844, async (p) => {
    await p.addInitScript(() => {
      globalThis.clipsPlayed = [];
      globalThis.renderedCredits = new Set();
      const draw = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        if (/^(good|morning) · /.test(text)) globalThis.renderedCredits.add(text);
        return draw.call(this, text, ...args);
      };
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = async function () {
        await play.call(this);
        if (this.src.startsWith('blob:')) globalThis.clipsPlayed.push(this.duration);
      };
    });
    await p.route('**/assets/voice-banks/*.bin', async (route) => {
      segments.push(route.request().url());
      const response = await route.fetch();
      const body = await response.body();
      assert.ok(body.length <= 48 * 1024);
      if (segments.length === 1) body[0] ^= 1;
      await route.fulfill({ response, body });
    });
  });
  await tap(p, '我的', '编辑词单');
  await input(p, 'good morning 早上好\nChina 中国');
  await tap(p, '我的', '离线缓存', '缓存本词库读音');
  const saved = (part) =>
    p.waitForFunction(
      (part) =>
        document.querySelector('.voyage-reader').textContent.includes('新增 ' + part + ' 条读音'),
      part,
    );
  await saved('2 / 3');
  await tap(p, '缓存本词库读音');
  await saved('1 / 1');
  const downloads = new Set(segments).size;
  assert.ok(downloads >= 2 && downloads <= 3, 'only the requested banks');
  assert.equal(segments.length, downloads + 1, 'corrupt segment was never cached');
  assert.equal(segments.filter((s) => s === segments[0]).length, 2);
  await p.reload();
  await screen(p, 'home');
  await p.context().setOffline(true);
  await tap(p, '学习', '前往随身听', '已存 · 2', '播放');
  await p.waitForFunction(() => globalThis.clipsPlayed.length === 2, undefined, { timeout: 12000 });
  await tap(p, '暂停');
  const durations = await p.evaluate(() => globalThis.clipsPlayed);
  assert.ok(durations.every((d) => Number.isFinite(d) && d > 0.18 && d < 5.2));
  assert.equal((await profile(p)).radioWord, 'China');
  await shot(p, 'offline-readings');
  await tap(p, '返回', '前往词库概览', '查看 good morning');
  await screen(p, 'detail');
  await tap(p, '逐词听读 good');
  await p.waitForFunction(() => globalThis.clipsPlayed.length === 3);
  await p.locator('.scroll-page').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await pause(p, 225);
  const credits = await p.evaluate(() => [...globalThis.renderedCredits].join('\n'));
  await shot(p, 'phrase-credits');
  assert.match(credits, /good · /);
  assert.match(credits, /morning · /);
  assert.equal(
    segments.length,
    downloads + 1,
    'reopen played saved clips without an audio request',
  );
  await p.context().close();
  console.log(
    'Verified corrupt clip rejection, phrase/proper name playback and offline IndexedDB reuse',
  );
}
async function compactListening() {
  const p = await phone(320, 568);
  await tap(p, '我的', '编辑词单');
  await input(p, 'sea 大海\nsee 看见');
  await tap(p, '前往听音默写', '开始练习');
  await screen(p, 'practice');
  const state = await run(p);
  assert(state.meaningClue);
  const bounds = await by(p, '输入 z').boundingBox();
  const footer = await by(p, '撤回').boundingBox();
  assert(bounds.height >= 44 && bounds.y + bounds.height <= footer.y);
  await shot(p, 'compact-dictate');
  await tap(p, '改为文字题');
  assert.equal((await run(p)).type, 'spell');
  await p.context().close();
  console.log('Compact dictation shows all 26 keys and a meaning clue above the footer');
}
async function mirrorOffline() {
  const requests = [];
  const p = await phone(390, 844, async (p) => {
    await p.route('**/voyage/voices.js', async (route) => {
      const response = await route.fetch();
      const index = structuredClone(voices);
      index.files.wave = index.files.wave.slice(0, 2);
      await route.fulfill({ response, body: 'export default ' + JSON.stringify(index) + ';' });
    });
    await p.route('**/voyage/resources.js', async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()).replaceAll(
          '__CIYU_ASSETS__',
          '({"url":"https://cache.invalid","books":true})',
        ),
      });
    });
    await p.route('https://cache.invalid/**', async (route) => {
      const key = new URL(route.request().url()).pathname;
      requests.push(key);
      const headers = { 'access-control-allow-origin': '*' };
      if (key.endsWith('.mp3'))
        await route.fulfill({
          path: fileURLToPath(new URL('../assets/voice/wave.mp3', import.meta.url)),
          contentType: 'audio/mpeg',
          headers,
        });
      else {
        const original = await readFile(
          new URL('../assets/english-dict/senior.json', import.meta.url),
        );
        original[10] ^= 1;
        await route.fulfill({ body: original, contentType: 'application/json', headers });
      }
    });
  });
  await tap(p, '选词库', '高中', '高中综合', '整册 ecdict-gk', '使用所选 1 册  →');
  await screen(p, 'learn');
  assert.equal((await read(p, 'activeDeck')).length, 3675);
  assert.deepEqual(
    requests,
    ['/english-dict/school.json', '/english-dict/senior.json'],
    'mismatched hash falls back to the bundled version',
  );
  await tap(p, '我的', '编辑词单');
  await input(p, 'wave 海浪');
  await tap(p, '我的', '离线缓存', '缓存本词库读音');
  await p.waitForFunction(() =>
    document.querySelector('.voyage-reader').textContent.includes('新增 1 / 1'),
  );
  assert(requests.includes('/voice/wave.mp3'));
  await tap(p, '返回', '学习', '前往听音选词', '开始练习');
  await p.context().setOffline(true);
  await tap(p, '播放读音');
  await pause(p, 300);
  assert.equal(requests.length, 3, 'no extra audio download');
  assert(!/失败/.test(await p.locator('.voyage-reader').textContent()));
  await p.context().close();
  console.log('Corrupt mirror fallback, voice prefetch and offline audio reuse passed');
}

try {
  const only = process.env.CIYU_ONLY?.split(',').filter(Boolean);
  for (const f of [
    iconMenus,
    studyFlow,
    tide,
    dailyPlan,
    planCopy,
    playAll,
    library,
    textbooks,
    bookSearch,
    topicSearch,
    extraSections,
    personal,
    dataSafety,
    mirrorOffline,
    launchChoice,
    alternateDictation,
    bulkAudio,
    pagesAudio,
    packagedAudio,
    distinctReadings,
    radio,
    compactListening,
  ]) {
    if (only?.length && !only.includes(f.name)) continue;
    console.log('Starting ' + f.name);
    await f();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  if (server) {
    server.kill();
    if (server.exitCode === null) await once(server, 'exit');
  }
}
