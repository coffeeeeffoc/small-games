import { advanceClassic } from './browser-helpers.mjs';
import { savedValue } from './browser-helpers.mjs';
import assert from 'node:assert/strict';
import { chromium, browserOptions, continueGame, goHome, openImport, openSettings, openHelp } from './browser-helpers.mjs';

const baseURL = process.env.GAME_URL || 'http://127.0.0.1:4175';
const entries = [
  { word: 'apple', meaning: '苹果' },
  { word: "can't", meaning: '不能' },
  { word: 'ice-cream', meaning: '冰淇淋' },
  { word: 'tea', meaning: '茶' },
];

const browser = await chromium.launch(browserOptions);
try {
  for (const viewport of [{ width: 1280, height: 960 }, { width: 390, height: 844 }, { width: 320, height: 740 }, { width: 305, height: 740 }]) {
    const context = await browser.newContext({ viewport, isMobile: viewport.width < 600, hasTouch: viewport.width < 600, reducedMotion: viewport.width < 600 ? 'no-preference' : 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com/.test(message.location().url)) errors.push(message.text());
    });
    page.on('requestfailed', request => {
      if (!/fonts\.(googleapis|gstatic)\.com/.test(request.url())) errors.push(`${request.url()}: ${request.failure()?.errorText}`);
    });
    page.setDefaultTimeout(7000);

    const tileCount = () => page.locator('.tile').count();
    const filledCount = () => page.locator('.answer-slot.filled').count();
    const tileSnapshot = () => page.locator('.tile').evaluateAll(tiles => tiles.map(tile => ({
      id: tile.dataset.tileId, char: tile.dataset.char,
      blocked: tile.getAttribute('aria-disabled') === 'true',
      selected: tile.getAttribute('aria-pressed') === 'true', z: Number(tile.style.zIndex),
      left: tile.style.left, top: tile.style.top,
    })));
    const clickTile = id => {
      const tile = page.locator(`[data-tile-id="${id}"]`);
      return viewport.width < 600 ? tile.tap() : tile.click();
    };
    const activeWord = async () => entries[Number((await page.locator('.word-row.active').getAttribute('data-word-id')).slice(5))].word;
    const openWords = async () => { if (await page.locator('#switch-word').isVisible()) await page.locator('#switch-word').click(); };
    const importWords = async text => {
      await openImport(page);
      await page.locator('#word-input').fill(text);
      await page.locator('#import-form button[type="submit"]').click();
    };
    const assertLayout = async () => {
      const sizes = await page.evaluate(() => {
        const board = document.querySelector('#board').getBoundingClientRect();
        const slots=document.querySelector('#answer-slots');
        const track=slots.getBoundingClientRect();
        const next=slots.querySelector('.next')?.getBoundingClientRect();
        return {
          viewport: innerWidth, page: document.documentElement.scrollWidth,
          smallestTile: Math.min(...[...document.querySelectorAll('.tile')].map(tile => tile.getBoundingClientRect().width)),
          outsideTiles: [...document.querySelectorAll('.tile')].filter(tile => {
            const rect = tile.getBoundingClientRect();
            return rect.left < board.left - 1 || rect.top < board.top - 1 || rect.right > board.right + 1 || rect.bottom > board.bottom + 1;
          }).length,
          slotWidth:Math.min(...[...slots.children].map(node=>node.getBoundingClientRect().width)),
          scrollable:slots.scrollWidth<=slots.clientWidth+1||getComputedStyle(slots).overflowX==='auto',
          cursorVisible:!next||(next.left>=track.left-1&&next.right<=track.right+1),
          overflow: [...document.querySelectorAll('.answer-line, #word-list, dialog[open]')]
            .filter(element => element.scrollWidth > element.clientWidth + 1).map(element => element.id || element.className),
          clippedMeaning: document.querySelector('#current-meaning').scrollWidth > document.querySelector('#current-meaning').clientWidth + 1,
        };
      });
      assert.ok(sizes.page <= sizes.viewport + 1, `page overflows: ${JSON.stringify(sizes)}`);
      assert.equal(sizes.outsideTiles, 0, 'all cards stay in the board');
      assert.deepEqual(sizes.overflow, [], 'answer container, words and open dialog fit');
      assert.ok(sizes.slotWidth>=44&&sizes.scrollable&&sizes.cursorVisible,'long answers scroll inside one line with a fully visible cursor and accessible letter targets');
      assert.equal(sizes.clippedMeaning, false, 'meaning text is not clipped');
      assert.ok(sizes.smallestTile >= 44, `letter targets remain at least 44px: ${JSON.stringify(sizes)}`);
    };

    await page.goto(baseURL, { waitUntil: 'networkidle' });
    assert.match(await page.title(), /词屿/);
    assert.equal(await page.locator('.word-row').count(), 6);
    assert.ok(await tileCount() > 0);
    assert.equal(await page.locator('#board').isVisible(), false, 'homepage has a separate start entrance');
    await continueGame(page);
    await assertLayout();
    assert.equal(await page.locator('#learn-button').isVisible(), false);
    assert.equal(await page.locator('#word-list').isVisible(), false);
    if (viewport.width < 600) {
      const operations = await page.locator('.board-tools').boundingBox();
      assert.ok(operations.y + operations.height <= viewport.height, `core operations fit without page scroll: ${JSON.stringify(operations)}`);
    }
    if (viewport.width === 305) {
      const exposed = await page.locator('.tile[aria-disabled="false"]').all();
      for (const tile of exposed) {
        await tile.evaluate(element => element.scrollIntoView({ block: 'center' }));
        assert.equal(await tile.evaluate(element => {
          const r = element.getBoundingClientRect();
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          return [[x - 21.5, y], [x + 21.5, y], [x, y - 21.5], [x, y + 21.5]]
            .every(([px, py]) => document.elementFromPoint(px, py)?.closest('.tile') === element);
        }), true, 'unblocked letters have an actual unobstructed 44px target');
      }
      const tile = exposed[0];
      await tile.scrollIntoViewIfNeeded();
      const box = await tile.boundingBox();
      const beforeCancel = await tileSnapshot();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      assert.deepEqual(await tileSnapshot(), beforeCancel, 'cancelled touch does not select a letter');
      await cdp.detach();
    }

    // Fullscreen and resize preserve the live board, including an unfinished answer.
    const selectable = (await tileSnapshot()).find(tile => !tile.blocked);
    await clickTile(selectable.id);
    const partialBoard = await tileSnapshot();
    await page.reload({ waitUntil: 'networkidle' });
    assert.deepEqual(await tileSnapshot(), partialBoard, 'reload preserves unfinished spelling and exact board positions');
    await continueGame(page);
    await page.locator('#pause-button').click();
    assert.equal(await page.locator('#pause-dialog').isVisible(), true);
    await page.locator('#resume-button').click();
    assert.deepEqual(await tileSnapshot(), partialBoard, 'pause and resume preserve partial answer and tile positions');
    await openSettings(page);
    assert.equal(await page.locator('[data-game-fullscreen]').count(), 0);
    await page.locator('#settings-dialog [data-close]').last().click();
    await continueGame(page);
    assert.deepEqual(await tileSnapshot(), partialBoard);
    await page.setViewportSize({ width: 844, height: 390 });
    await assertLayout();
    assert.deepEqual(await tileSnapshot(), partialBoard, 'rotation never rearranges or clears the board');
    await openHelp(page);
    assert.equal(await page.locator('#help-dialog [data-game-fullscreen]').count(), 0);
    await page.locator('#help-dialog [data-close]').last().click();
    await openSettings(page);
    await page.locator('#settings-dialog [data-close]').last().click();
    await continueGame(page);
    assert.deepEqual(await tileSnapshot(), partialBoard);
    await page.setViewportSize(viewport);
    await page.locator('#clear-button').click();
    await assertLayout();
    await openHelp(page);
    assert.equal(await page.locator('#help-dialog').evaluate(dialog => dialog.open), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#help-dialog').evaluate(dialog => dialog.open), false);
    await openSettings(page);
    await page.locator('#sound-button').click();
    assert.equal(await page.locator('#sound-button').getAttribute('aria-pressed'), 'true');
    await page.locator('#sound-button').click();
    await page.locator('#settings-dialog [data-close]').last().click();
    await continueGame(page);

    const original = await tileSnapshot();
    await importWords('apple 苹果\napple 重复');
    assert.equal(await page.locator('#import-dialog').evaluate(dialog => dialog.open), true);
    assert.match(await page.locator('#import-error').textContent(), /重复/);
    assert.deepEqual(await tileSnapshot(), original, 'invalid input preserves the ongoing board');
    await page.locator('#word-input').fill(entries.map(entry => `${entry.word} ${entry.meaning}`).join('\n'));
    await page.locator('#import-form button[type="submit"]').click();
    assert.equal(await page.locator('#import-dialog').evaluate(dialog => dialog.open), false);
    assert.equal(await tileCount(), entries.reduce((count, entry) => count + entry.word.length, 0));
    assert.equal((await tileSnapshot()).map(tile => tile.char).sort().join(''), entries.map(entry => entry.word).join('').split('').sort().join(''));
    await assertLayout();

    const originalWordId = await page.locator('.word-row.active').getAttribute('data-word-id');
    await openWords();
    const waitingWord = page.locator('.word-row').filter({ has: page.locator('.word-status', { hasText: '待解锁' }) }).first();
    if (await waitingWord.count()) {
      await waitingWord.click();
      await page.locator('#hint-button').click();
      const saved = JSON.parse(await savedValue(page,'ciyu-progress'));
      assert.deepEqual(saved.review, [], 'unlocking advice without a letter hint never marks a word for review');
      await openWords();
      await page.locator(`[data-word-id="${originalWordId}"]`).click();
    } else if (await page.locator('#word-list-dialog').evaluate(dialog => dialog.open)) {
      await page.locator('#word-list-dialog [data-close]').last().click();
    }

    // Click an actually exposed corner of a blocked card, through the browser's real pointer path.
    await page.locator('#board').scrollIntoViewIfNeeded();
    const blockedPoint = await page.evaluate(() => {
      for (const tile of document.querySelectorAll('.tile[aria-disabled="true"]')) {
        const rect = tile.getBoundingClientRect();
        for (let y = rect.top + 2; y < rect.bottom - 2; y += 2) {
          for (let x = rect.left + 2; x < rect.right - 2; x += 2) {
            if (document.elementFromPoint(x, y)?.closest('.tile') === tile) return { x, y, id: tile.dataset.tileId };
          }
        }
      }
      return null;
    });
    assert.ok(blockedPoint, 'board includes an exposed part of a blocked card');
    const initialCount = await tileCount();
    await page.mouse.click(blockedPoint.x, blockedPoint.y);
    assert.equal(await filledCount(), 0, 'a partially visible blocked card cannot be selected');
    assert.equal(await tileCount(), initialCount);
    assert.match(await page.locator('#feedback').textContent(), /亮色的牌.*下面的字母/);

    const target = await activeWord();
    const available = (await tileSnapshot()).filter(tile => !tile.blocked).sort((a, b) => b.z - a.z);
    const wrong = available.slice(0, target.length);
    if (wrong.map(tile => tile.char).join('') === target) {
      const different = wrong.findIndex(tile => tile.char !== wrong[0].char);
      assert.ok(different > 0);
      [wrong[0], wrong[different]] = [wrong[different], wrong[0]];
    }
    assert.equal(wrong.length, target.length);
    for (const tile of wrong) await clickTile(tile.id);
    assert.equal(await tileCount(), initialCount, 'wrong complete spelling removes no card');
    assert.equal(await filledCount(), target.length);
    assert.match(await page.locator('#feedback').textContent(), /点拼错的字母就能改/);
    await page.locator('#clear-button').click();
    assert.equal(await filledCount(), 0);

    const beforePartial = await tileSnapshot();
    await clickTile(available[0].id);
    await clickTile(available[1].id);
    assert.equal(await tileCount(), initialCount, 'partial selection remains on the board');
    assert.deepEqual((await tileSnapshot()).map(({ selected, ...tile }) => tile), beforePartial.map(({ selected, ...tile }) => tile), 'partial selection preserves positions and blocking');
    await page.locator('#undo-button').click();
    assert.equal(await filledCount(), 1);
    await page.locator('#clear-button').click();
    assert.equal(await filledCount(), 0);
    await clickTile(available[0].id);
    await openWords();
    await page.locator('.word-row:not(.active):not(.done)').first().click();
    assert.equal(await filledCount(), 0, 'meaning switch rolls partial selection back');
    assert.equal(await tileCount(), initialCount);

    let solved = 0;
    let shuffles = 0;
    while (solved < entries.length) {
      const rows = await page.locator('.word-row:not(.done)').evaluateAll(items => items.map(row => ({ id: row.dataset.wordId })));
      let tiles = (await tileSnapshot()).filter(tile => !tile.blocked).sort((a, b) => b.z - a.z);
      const canSpell = word => {
        const pool = tiles.map(tile => tile.char);
        return [...word].every(char => {
          const index = pool.indexOf(char);
          if (index < 0) return false;
          pool.splice(index, 1);
          return true;
        });
      };
      const row = rows.find(row => canSpell(entries[Number(row.id.slice(5))].word));
      if (!row) {
        assert.ok(shuffles++ < 8, 'shuffle provides a route forward');
        const beforeShuffle = await tileCount();
        await page.locator('#shuffle-button').click();
        assert.equal(await tileCount(), beforeShuffle);
        assert.equal(await page.locator('.word-row.done').count(), solved);
        continue;
      }
      await openWords();
      await page.locator(`[data-word-id="${row.id}"]`).click();
      const word = entries[Number(row.id.slice(5))].word;
      const beforeWord = await tileCount();
      await page.locator('#hint-button').click();
      assert.equal(await page.locator('.tile.is-hinted').count(), 1);
      assert.equal(await page.locator('.tile.is-hinted').getAttribute('data-char'), word[0]);
      await page.locator('.tile.is-hinted').click();
      for (const char of word.slice(1)) {
        tiles = (await tileSnapshot()).filter(tile => !tile.blocked && !tile.selected && tile.char === char).sort((a, b) => b.z - a.z);
        assert.ok(tiles.length, `available letter ${char} for ${word}`);
        await clickTile(tiles[0].id);
      }
      solved++;
      await page.waitForFunction(count => document.querySelectorAll('.word-row.done').length === count, solved);
      await advanceClassic(page);
      assert.equal(await tileCount(), beforeWord - word.length);
      assert.equal(await page.locator('#completed-count').textContent(), String(solved));
      if (solved === 1) {
        await page.reload({ waitUntil: 'networkidle' });
        assert.equal(await page.locator('.word-row.done').count(), 1, 'reload restores completed words');
        assert.match(await page.locator('#feedback').textContent(), /恢复/);
        await continueGame(page);
      }
      if (solved < entries.length) {
        // Exercise a midgame shuffle and verify that already consumed words stay consumed.
        const beforeShuffle = await tileCount();
        await page.locator('#shuffle-button').click();
        assert.equal(await tileCount(), beforeShuffle);
        assert.equal(await page.locator('.word-row.done').count(), solved);
      }
    }
    assert.equal(await tileCount(), 0);
    assert.equal(await page.locator('#win-dialog').evaluate(dialog => dialog.open), true);
    assert.equal(await page.locator('#win-words span').count(), entries.length);
    await assertLayout();
    const completedProgress = await savedValue(page,'ciyu-progress');
    for (const size of [viewport, { width: 844, height: 390 }]) {
      await page.setViewportSize(size);
      const close = page.locator('#win-dialog [data-close]').last();
      await (viewport.width < 600 ? close.tap() : close.click());
      assert.equal(await page.locator('#win-dialog').evaluate(dialog => dialog.open), false, 'result decoration must not intercept the close button');
      await page.locator('#result-button').click();
      assert.equal(await page.locator('#win-dialog').evaluate(dialog => dialog.open), true);
      assert.equal(await savedValue(page,'ciyu-progress'), completedProgress, 'closing and reopening results retains completed words');
    }
    await page.setViewportSize(viewport);
    await page.locator('#win-dialog [data-close]').last().click();
    assert.equal(await page.locator('#win-dialog').evaluate(dialog => dialog.open), false);
    await page.locator('#result-button').click();
    assert.equal(await page.locator('#win-dialog').evaluate(dialog => dialog.open), true, 'completed board can reopen results after reviewing the word list');
    assert.equal(await page.locator('#win-words span').count(), entries.length);
    await page.keyboard.press('Escape');
    await page.locator('#result-button').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#win-dialog').evaluate(dialog => dialog.open), true, 'keyboard dismissal and re-entry preserve the replay path');
    await page.locator('#play-again-button').click();
    assert.equal(await page.locator('#win-dialog').evaluate(dialog => dialog.open), false);
    assert.equal(await page.locator('.word-row').count(), 6);
    assert.equal(await page.locator('.word-row.done').count(), 0);
    assert.equal(await page.locator('#result-button').isVisible(), false, 'result entry only appears after completing a round');
    assert.ok(await tileCount() > 0);
    const theme = await page.locator('#theme-name').textContent();
    await page.locator('#pause-button').click();
    await page.locator('#pause-new').click();
    assert.notEqual(await page.locator('#theme-name').textContent(), theme);

    await importWords('abcdefghijklmnop 十六个字符的测试单词\ntea 茶');
    await openWords();
    await page.locator('[data-word-id="word-0"]').click();
    assert.equal(await page.locator('.answer-slot').count(), 16);
    await assertLayout();
    const track=page.locator('#answer-slots');
    assert.ok(await track.evaluate(el=>el.scrollWidth>el.clientWidth));
    await track.evaluate(async el=>{
      await new Promise(requestAnimationFrame);
      el.scrollLeft=el.scrollWidth;
      await new Promise(requestAnimationFrame);
    });
    assert.ok(await track.evaluate(el=>el.lastElementChild.getBoundingClientRect().right<=el.getBoundingClientRect().right+1));
    const longMeaning = '这里是一段较长的中文释义，用来确认练习时字母盘和当前拼写始终在主要操作区域，完整内容可以在二级入口阅读。';
    await importWords(`tea ${longMeaning}\napple 苹果`);
    await openWords();
    await page.locator('[data-word-id="word-0"]').click();
    assert.equal(await page.locator('#meaning-details').isVisible(), true);
    if (viewport.width < 600) {
      const operations = await page.locator('.board-tools').boundingBox();
      assert.ok(operations.y + operations.height <= viewport.height, 'long definition does not push spelling controls below the phone viewport');
    }
    const beforeMeaning = await tileSnapshot();
    await page.locator('#meaning-details').click();
    assert.equal(await page.locator('#full-meaning').textContent(), longMeaning);
    await page.locator('#meaning-dialog [data-close]').last().click();
    assert.deepEqual(await tileSnapshot(), beforeMeaning, 'reading full definition preserves the board');
    await importWords('I 我\nMs 女士');
    while (await page.locator('.word-row.done').count() < 2) {
      const completed = await page.locator('.word-row.done').count();
      const row = page.locator('.word-row:not(.done)').filter({ hasText: '可拼' }).first();
      if (await row.count()) { await openWords(); await row.click(); }
      const length = await page.locator('.answer-slot').count();
      for (let i = 0; i < length; i++) {
        await page.locator('#hint-button').click();
        await page.locator('.tile.is-hinted').click();
      }
      await page.waitForFunction(count => document.querySelectorAll('.word-row.done').length === count, completed + 1);
      await advanceClassic(page);
    }
    await page.reload({ waitUntil: 'networkidle' });
    await continueGame(page);
    assert.deepEqual(await page.locator('.word-row.done small').allTextContents(), ['I', 'Ms']);
    assert.deepEqual(await page.locator('#win-words span').allTextContents(), ['I · 我', 'Ms · 女士']);
    await page.locator('#review-button').click();
    assert.match(await page.locator('#theme-name').textContent(), /复习/);
    assert.deepEqual(errors, [], `no runtime or local network errors at ${viewport.width}px`);
    console.log(`Browser ${viewport.width}×${viewport.height}: blocked click, wrong spelling, undo/clear/switch, hint, punctuation/repetition, full clear/replay, import validation and layout passed.`);
    await context.close();
  }
  for (const failure of ['unsupported', 'rejected']) {
    const context = await browser.newContext({ viewport: { width: 305, height: 740 }, isMobile: true, hasTouch: true });
    await context.addInitScript(mode => {
      Object.defineProperty(Element.prototype, 'requestFullscreen', { configurable: true, value: mode === 'unsupported' ? undefined : () => Promise.reject(new Error('Denied')) });
      Object.defineProperty(Element.prototype, 'webkitRequestFullscreen', { configurable: true, value: undefined });
    }, failure);
    const page = await context.newPage();
    await page.goto(baseURL);
    await openSettings(page);
    assert.equal(await page.locator('[data-game-fullscreen]').count(), 0);
    assert.equal(await page.evaluate(() => !!document.fullscreenElement), false);
    await page.locator('#settings-dialog [data-close]').last().tap();
    await continueGame(page);
    await page.locator('.tile[aria-disabled="false"]').first().tap();
    assert.equal(await page.locator('.answer-slot.filled').count(), 1, `${failure}: ordinary play remains available`);
    await context.close();
  }
  console.log('Normal viewport/rotation preserve selection without fullscreen controls, including unavailable APIs.');
} finally {
  await browser.close();
}
