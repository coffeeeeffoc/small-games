import { BOARD, letters, validateEntries, createGame, restoreProgress, parseWordList, isBlocked, getAvailableTiles, findSpelling, chooseWord, selectTile, submitWord, forgetWord, selectionFits, selectionSlots, nextLetterIndex, undoSelection, clearSelection, reshuffle } from './engine.js';
import { practiceBatches, setupLibrary } from './library.js';
import { collections, dailyIsland, seededRandom, validDay, today, parseChallenge, challengeUrl, miniIslands, miniIsland, miniUrl } from './challenge.js';
import { freshWordFlow, restoreWordFlow, recordWordFlow, interruptWordFlow } from './word-flow.js';
import { openScreen, closeScreen, closeScreens, setupScreens, screenVersion } from './mobile-ui.js';

import { openProgress } from './voyage/cache-web.js';
const progressStore=await openProgress();
let voyage;
document.body.classList.toggle('is-embedded', window.parent !== window);

const $ = id => document.getElementById(id);
let game;
let lastCollection = -1;
let pending;
let waitingWord;
let busy = false;
import { mountVoyage } from './voyage/web.js';
let soundEnabled = false;
let hintId = null;
let rewardPending = false, guidedWord = null, guidedGame = null;
const rewardPort = () => globalThis.__ciyuPrivacy?.allowed === false ? undefined : globalThis.SmallGamesRewardAds;
const guideButton = document.createElement('button');
guideButton.id = 'reward-guidance'; guideButton.className = 'menu-button';
guideButton.textContent = '逐字提示'; guideButton.hidden = true;
document.querySelector('.pause-options').insertBefore(guideButton, $('home-button'));
const rewardDialog = document.createElement('dialog');
rewardDialog.id = 'reward-dialog'; rewardDialog.setAttribute('aria-label', '逐字提示');
rewardDialog.innerHTML = '<h1 class="page-title">逐字提示</h1><p class="subtitle" id="reward-message"></p><button class="primary-button" id="reward-return">取消领取</button>';
document.body.append(rewardDialog);
$('reward-return').onclick = () => { if (rewardPending) rewardPort()?.cancel(); else closeScreens(); };
rewardDialog.addEventListener('close', () => {
  if (rewardPending) { rewardPort()?.cancel(); feedback('观看已中断，未开启逐字提示；普通提示仍可免费使用。'); }
});
guideButton.onclick = async () => {
  const port = rewardPort(), word = getActiveWord(), target = game;
  if (!port?.available || rewardPending || busy || competitionOpen || challenge || mini || !word || !findSpelling(game, word.id)) return;
  rewardPending = true; openScreen(rewardDialog);
  const version = screenVersion(); updateClock();
  $('reward-message').textContent = '完整观看后，金色边框会连续指引当前词的每个字母。';
  $('reward-return').textContent = '取消领取';
  try {
    const outcome = await port.offer({id:'letters-words2:word-guidance'});
    if (game !== target || game.activeWordId !== word.id || version !== screenVersion() || !rewardDialog.open) return;
    if (outcome.status === 'completed') {
      guidedGame = game; guidedWord = word.id;
      clearSelection(game); interruptWordFlow(wordFlow); markReview();
      render(); saveProgress();
      $('reward-message').textContent = '逐字提示已开启，跟着金色边框拾取字母吧。';
    } else $('reward-message').textContent = outcome.status === 'dismissed' ? '观看已中断，未开启逐字提示；普通提示仍可免费使用。' : '未开启逐字提示，请稍后再试；普通提示仍可免费使用。';
    $('reward-return').textContent = '回去试试';
  } finally { rewardPending = false; updateClock(); }
};
window.addEventListener('smallgames-rewards-ready', () => { if (game) renderChallenge(); });
let activeSince = null;
let activeDuration = 0;
let practice = null;
let review = [];
let roundName = '';
let focused = false;
let competitionOpen = false;
let challenge = null;
let mini = null;
let sharePending = false;
let shareSequence = 0;
let dailyStats = { hints: 0, shuffles: 0, mistakes: 0 };
let wordFlow = freshWordFlow();
const invitation = parseChallenge(location.search);
let invitedDay = invitation.day;
let invitedMini = invitation.mini;
const challengeRandom = stage => challenge ? seededRandom(`ciyu-v1:${challenge}:${stage}`) : mini ? seededRandom(`ciyu-mini-v1:${mini}:${stage}`) : Math.random;

function freeMode() {
  challenge = null;
  mini = null;
  dailyStats = { hints: 0, shuffles: 0, mistakes: 0 };
  savePreference('ciyu-active-daily', '');
  savePreference('ciyu-active-mini', '');
  clearIslandInvitation();
}
function clearIslandInvitation() {
  if (invitedDay || invitedMini) {
    invitedDay = null;
    invitedMini = null;
    const url = new URL(location.href);
    url.searchParams.delete('daily'); url.searchParams.delete('mini'); url.searchParams.delete('v');
    history.replaceState(null, '', url);
  }
}
function renderChallenge() {
  guideButton.hidden = !rewardPort()?.available || competitionOpen || !!challenge || !!mini || !getActiveWord();
  guideButton.disabled = rewardPending || (guidedGame === game && guidedWord === game.activeWordId);
  $('daily-note').textContent = challenge
    ? `${challenge} · 提示 ${dailyStats.hints} 次 / 重排 ${dailyStats.shuffles} 次 / 需巩固 ${dailyStats.mistakes} 次`
    : `${invitedDay || today()} · 每天一座新词岛`;
  $('daily-start').textContent = challenge ? '继续每日词岛' : '每日词岛';
  $('daily-exit').hidden = !challenge;
  $('new-button').textContent = challenge || mini ? '回到自由拾词' : '↻ 换一组';
  $('mini-progress').hidden = !mini;
  $('board-summary').hidden = Boolean(mini);
  $('mini-share').hidden = !mini;
  $('mini-exit').hidden = !mini;
  if (mini) {
    const island = miniIsland(mini);
    $('mini-progress').replaceChildren(...game.words.map((word, index) => {
      const mark = document.createElement('span');
      mark.className = word.done ? 'collected' : '';
      mark.textContent = `${word.done ? '✓' : '○'} ${island.finds[index]}`;
      return mark;
    }));
  }
}

function setFocus(enabled) {
  closeScreens();
  focused = enabled;
  document.body.classList.toggle('is-playing', enabled);
  document.querySelector('.play-header').hidden = !enabled;
  $('pause-button').hidden = !enabled;
  $('focus-progress').hidden = !enabled;
  $('switch-word').hidden = !enabled;
  $('meaning-details').hidden = !enabled || (getActiveWord()?.meaning.length || 0) <= 8;
  (enabled ? $('word-list-panel') : $('word-list-home')).append(document.querySelector('.word-list-card'));
  updateHome();
  updateClock();
  window.scrollTo(0, 0);
  if (enabled) requestAnimationFrame(fitBoard);
  if (enabled && !busy && !waitingWord && game.completed === game.words.length) showWin();
  notifyHost();
}

function notifyHost() {
  if (window.parent === window) return;
  try {
    const origin = document.referrer ? new URL(document.referrer).origin : location.origin;
    const immersive = focused || competitionOpen || voyage?.active() || Boolean(document.querySelector('dialog[open]'));
    window.parent.postMessage({ type: 'small-games:display-state', gameId: 'letters-words2', screen: immersive ? 'playing' : 'home' }, origin);
  } catch { /* An unavailable host never blocks local play. */ }
}

function updateClock() {
  const now = performance.now();
  if (activeSince !== null) activeDuration += now - activeSince;
  activeSince = focused && !competitionOpen && !document.hidden && !document.querySelector('dialog[open]') ? now : null;
}

function updateHome() {
  const progress = `${(practice?.learned || 0) + game.completed} / ${practice ? practice.batches.flat().length : game.words.length} 词`;
  const complete = game.completed === game.words.length;
  $('focus-button').textContent = complete ? '查看小岛收获 →' : game.completed || game.selected.length || practice || challenge || mini ? '继续拾词 →' : '开始拾词 →';
  $('home-progress').textContent = `${roundName} · ${progress}`;
  $('pause-theme').textContent = roundName;
  $('pause-dialog').dataset.scenery=voyage?.look['主题']||'coast';
  $('pause-progress').textContent = progress;
  $('learn-resume').hidden = !practice;
  $('learn-resume-note').textContent = practice ? `${practice.name} · ${progress}` : '';
  $('daily-share').hidden = Boolean(mini);
  $('pause-new').textContent = challenge || mini ? '回到自由拾词' : '换一组单词';
}

function saveProgress() {
  savePreference(mini ? 'ciyu-mini-v1' : challenge ? 'ciyu-daily-v1' : 'ciyu-progress', JSON.stringify({ entries: validateEntries(game.words), completed: game.words.filter(word => word.done).map(word => word.word), name: roundName, practice, review, wordFlow, ...(mini ? { mini, dailyStats } : challenge ? { challenge, dailyStats } : {}),
    board: { tiles: game.tiles, boardHeight: game.boardHeight, activeWordId: game.activeWordId, selected: game.selected, gaps: game.gaps } }));
}
function markReview() {
  const word = getActiveWord();
  if (word && !review.some(entry => entry.word === word.word)) review.push(validateEntries([word])[0]);
  if (practice) practice.review = review;
  saveProgress();
}

function readPreference(key) {
  return progressStore.legacy[key] ?? null;
}
function savePreference(key,value) {
  return progressStore.putLegacy(key,value);
}

function playSound(kind='pick') {
  if(soundEnabled)voyage?.fx(kind==='win'||kind==='correct'?voyage.look['音效']||'drop':kind==='error'?'ink':'wood',true);
}

function renderSound() {
  $('sound-button').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>${soundEnabled ? '<path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>' : '<path d="m16 9 5 6m0-6-5 6"/>'}</svg>`;
  const label = soundEnabled ? '关闭音效' : '开启音效';
  $('sound-button').setAttribute('aria-label', label);
  $('sound-button').setAttribute('aria-pressed', String(soundEnabled));
  $('sound-button').title = label;
}

function feedback(message, kind = '') {
  $('feedback').textContent = message;
  $('feedback').className = `feedback ${kind}`;
  $('home-status').textContent = kind === 'error' ? message : '';
  $('home-status').hidden = kind !== 'error';
}

function getActiveWord() { return game.words.find(word => word.id === game.activeWordId); }
function hasPlayableWord() { return game.words.some(word => !word.done && findSpelling(game, word.id)); }

function renderBoard() {
  if (guidedGame === game && guidedWord === game.activeWordId && !getActiveWord()?.done) {
    const word = getActiveWord(), chars = letters(word.word);
    hintId = selectionFits(game, word) ? getAvailableTiles(game).sort((a,b)=>b.z-a.z).find(tile=>tile.char===chars[nextLetterIndex(game)]&&!game.selected.includes(tile.id))?.id ?? null : null;
  }
  const slots = selectionSlots(game);
  const focusedTile = document.activeElement?.dataset.tileId;
  const fragment = document.createDocumentFragment();
  for (const tile of game.tiles) {
    if (tile.removed) continue;
    const blocked = isBlocked(tile, game.tiles);
    const selectionIndex = slots.indexOf(tile.id);
    const button = document.createElement('button');
    button.className = `tile${blocked ? ' is-blocked' : ''}${selectionIndex >= 0 ? ' is-selected' : ''}${hintId === tile.id ? ' is-hinted' : ''}`;
    button.dataset.tileId = tile.id;
    button.dataset.char = tile.char;
    button.dataset.tone = String(tile.id.slice(5) % 4);
    button.style.left = `${tile.x / BOARD.width * 100}%`;
    button.style.top = `${tile.y / game.boardHeight * 100}%`;
    button.style.width = `${tile.size / BOARD.width * 100}%`;
    button.style.height = `${tile.size / game.boardHeight * 100}%`;
    button.style.zIndex = tile.z;
    button.textContent = tile.char;
    button.setAttribute('aria-label', `${tile.char}，${blocked ? '被遮挡，暂不可取' : selectionIndex >= 0 ? `已选第 ${selectionIndex + 1} 个，点击撤销` : '可以拾取'}`);
    button.setAttribute('aria-disabled', String(blocked));
    button.setAttribute('aria-pressed', String(selectionIndex >= 0));
    button.tabIndex = blocked ? -1 : 0;
    if (selectionIndex >= 0) {
      const index = document.createElement('small');
      index.textContent = selectionIndex + 1;
      index.setAttribute('aria-hidden', 'true');
      button.append(index);
    }
    fragment.append(button);
  }
  $('board').replaceChildren(fragment);
  $('board').style.aspectRatio = `${BOARD.width}/${game.boardHeight}`;
  $('board').style.setProperty('--board-ratio', BOARD.width / game.boardHeight);
  requestAnimationFrame(fitBoard);
  $('board').classList.toggle('is-complete', game.completed === game.words.length);
  if (focusedTile) $('board').querySelector(`[data-tile-id="${focusedTile}"]`)?.focus({ preventScroll: true });
  const remaining = game.tiles.filter(tile => !tile.removed).length;
  $('board-summary').textContent = `${remaining} 片字母 · ${getAvailableTiles(game).length} 片已露出`;
}

function fitBoard() {
  if (!focused || !game) return;
  const scene = document.querySelector('.board-scene');
  if (!scene.clientWidth || !scene.clientHeight) return;
  const minimum = BOARD.width * 44 / BOARD.tileSize;
  const width = Math.min(360, scene.clientWidth - 16, Math.max(minimum, (scene.clientHeight - 28) * BOARD.width / game.boardHeight));
  $('board').style.width = `${width}px`;
}

function renderAnswer() {
  const word = getActiveWord();
  const slots = selectionSlots(game);
  const count = game.selected.length;
  const next = nextLetterIndex(game);
  const fragment = document.createDocumentFragment();
  const answer = word ? letters(word.word) : [];
  for (let i = 0; i < answer.length; i++) {
    const filled = slots[i] && game.tiles.find(tile => tile.id === slots[i]);
    const slot = document.createElement(filled ? 'button' : 'span');
    slot.className = `answer-slot ${filled ? 'filled' : 'empty'}${i === next ? ' next' : ''}`;
    if (filled) {
      slot.textContent = filled.char;
      slot.dataset.selectionIndex = i;
      slot.setAttribute('aria-label', `删除第 ${i + 1} 个字母 ${filled.char}`);
    } else slot.setAttribute('aria-label', `第 ${i + 1} 个字母，待选择`);
    fragment.append(slot);
  }
  $('answer-slots').replaceChildren(fragment);
  $('answer-slots').classList.toggle('long', answer.length > 8);
  requestAnimationFrame(() => {
    const cursor = $('answer-slots').querySelector('.next') || $('answer-slots').lastElementChild;
    const list = $('answer-slots');
    if (cursor && list.clientWidth) {
      const left = cursor.offsetLeft;
      if (left < list.scrollLeft || left + cursor.offsetWidth > list.scrollLeft + list.clientWidth)
        list.scrollLeft = Math.max(0, left - (list.clientWidth - cursor.offsetWidth) / 2);
    }
  });
  $('letter-count').textContent = `${count} / ${answer.length}`;
  $('undo-button').disabled = busy || !count;
  $('clear-button').disabled = busy || !count;
  $('hint-button').disabled = $('forget-button').disabled = busy || !word;
  $('shuffle-button').disabled = busy || !word;
  $('result-button').hidden = game.completed !== game.words.length;
}

function renderWords() {
  const active = getActiveWord();
  $('current-meaning').textContent = active?.meaning || '全部拾齐';
  $('full-meaning').textContent = active?.meaning || '全部拾齐';
  $('meaning-details').hidden = !focused || (active?.meaning.length || 0) <= 8;
  const hasSymbols = active && /[^a-z]/.test(active.word);
  $('clue-detail').textContent = active ? `${letters(active.word).length} 个${hasSymbols ? '字符 · 不用拼空格' : '字母 · 选亮色的牌'}` : '这座小岛，已被你点亮';
  $('word-position').textContent = `${String(game.words.indexOf(active) + 1).padStart(2, '0')} / ${String(game.words.length).padStart(2, '0')}`;
  const playable = active && findSpelling(game, active.id);
  document.querySelector('.clue-card').classList.toggle('waiting', !!active && !playable);
  $('clue-state').textContent = !active ? '所有单词都找到了答案' : playable ? '这一词的字母都已露出' : hasPlayableWord() ? '先拼其他词，让下层字母露出来' : '暂时卡住了，重新排列就能继续';
  $('completed-count').textContent = game.completed;
  $('total-count').textContent = ` / ${game.words.length}`;
  $('progress-fill').style.width = `${game.completed / game.words.length * 100}%`;
  const progress = document.querySelector('.progress-track');
  progress.setAttribute('aria-valuemax', game.words.length);
  progress.setAttribute('aria-valuenow', game.completed);
  const fragment = document.createDocumentFragment();
  game.words.forEach((word, index) => {
    const button = document.createElement('button');
    button.className = `word-row${word.done ? ' done' : ''}${word.id === game.activeWordId ? ' active' : ''}`;
    button.dataset.wordId = word.id;
    button.disabled = word.done;
    button.setAttribute('aria-pressed', String(word.id === game.activeWordId));
    button.setAttribute('aria-label', `${word.meaning}，${word.done ? '已完成' : word.id === game.activeWordId ? '当前词义' : '点击切换'}`);
    const number = document.createElement('span');
    number.className = 'word-number';
    number.textContent = word.done ? '✓' : String(index + 1).padStart(2, '0');
    const text = document.createElement('span');
    text.className = 'word-text';
    text.textContent = word.meaning;
    if (word.done) {
      const english = document.createElement('small');
      english.textContent = word.displayWord || word.word;
      text.append(english);
    }
    const status = document.createElement('span');
    status.className = 'word-status';
    status.textContent = word.done ? '完成' : word.id === game.activeWordId ? '正在拼 ↗' : findSpelling(game, word.id) ? '可拼' : '待解锁';
    button.append(number, text, status);
    fragment.append(button);
  });
  $('word-list').replaceChildren(fragment);
  $('study-progress').textContent = practice ? `教材进度 ${practice.learned + game.completed} / ${practice.batches.flat().length} 词 · 第 ${practice.index + 1} / ${practice.batches.length} 岛` : '已完成的词会自动保存 · 提示过和拼错的词可在结算复习';
  $('focus-progress').textContent = `${(practice?.learned || 0) + game.completed} / ${practice ? practice.batches.flat().length : game.words.length} 词`;
  $('play-progress-fill').style.width = `${game.completed / game.words.length * 100}%`;
  updateHome();
}

function render() { renderBoard(); renderWords(); renderAnswer(); renderChallenge(); }

function startGame(entries, name, focus = true, random = Math.random) {
  if (rewardPending) rewardPort()?.cancel();
  guidedGame = guidedWord = null;
  clearTimeout(pending); waitingWord = null;
  busy = false;
  hintId = null;
  game = createGame(entries, random);
  wordFlow = freshWordFlow();
  activeDuration = 0;
  activeSince = null;
  roundName = name;
  $('theme-name').textContent = name;
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  render();
  setFocus(focus);
  saveProgress();
  feedback('先看中文词义，再按顺序点击亮色字母。');
}

function randomGame(focus = true) {
  freeMode();
  practice = null;
  review = [];
  const choices = collections.map((_, index) => index).filter(index => index !== lastCollection);
  lastCollection = choices[Math.floor(Math.random() * choices.length)];
  const collection = collections[lastCollection];
  startGame(parseWordList(collection.text), collection.name, focus);
}

function showWin() {
  updateClock();
  const minutes = Math.max(1, Math.ceil(activeDuration / 60000));
  $('win-summary').textContent = `${game.words.length} 个单词，${game.tiles.length} 片字母。${minutes} 分钟的小小收获。`;
  if (practice) $('win-summary').textContent += ` 教材已完成 ${practice.learned + game.completed} / ${practice.batches.flat().length} 词。`;
  if (challenge) $('win-summary').textContent = `${challenge} 每日词岛已清空！提示 ${dailyStats.hints} 次，重排 ${dailyStats.shuffles} 次，需巩固 ${dailyStats.mistakes} 次。${dailyStats.hints + dailyStats.shuffles + dailyStats.mistakes === 0 ? '达成「独立拾词」！' : '同题再练一次，试试减少求助。'}`;
  if (mini) $('win-summary').textContent = `${miniIsland(mini).name}，三份收获都找到了！提示 ${dailyStats.hints} 次，重排 ${dailyStats.shuffles} 次，需巩固 ${dailyStats.mistakes} 次。${dailyStats.hints + dailyStats.shuffles + dailyStats.mistakes === 0 ? '达成「独立拾词」！' : '再走一次，把这三个词记牢。'}`;
  if (wordFlow.best > 1) $('win-summary').textContent += ` 最佳连续独立拼对 ${wordFlow.best} 词。`;
  $('play-again-button').textContent = mini ? '同题重玩 · 三词再出发 →' : challenge ? '同题重玩 · 挑战独立拾词 →' : practice && practice.index + 1 < practice.batches.length ? '继续本单元 · 下一座词岛 →' : practice ? '本次教材练习完成 · 再练一遍' : '再去下一座词岛 →';
  $('play-again-button').className = mini ? 'secondary-button' : 'primary-button';
  $('play-again-button').parentElement.prepend(mini ? $('next-mini') : $('play-again-button'));
  $('win-share').hidden = !challenge && !mini;
  $('win-share').textContent = mini ? '邀请朋友 · 同一座三词小岛' : '分享每日战绩 · 邀请同题';
  $('next-mini').hidden = !mini;
  $('review-button').hidden = !review.length;
  $('review-button').textContent = `再练 ${review.length} 个提示 / 易错词`;
  $('win-words').replaceChildren(...game.words.map(word => {
    const span = document.createElement('span');
    const english = document.createElement('strong');
    english.textContent = word.displayWord || word.word;
    const meaning = document.createElement('small');
    meaning.textContent = ` · ${word.meaning}`;
    span.append(english, meaning);
    return span;
  }));
  // A modal opened by the player takes precedence over the delayed celebration.
  if (focused && !document.hidden && !document.querySelector('dialog[open]')) {
    openScreen('win-dialog');
    const completedGame = game;
    rewardPort()?.atBreak?.(game, () => game === completedGame && $('win-dialog').open);
  }
}

// A pause, backgrounding or a dialog opened during the last tile animation
// must not dismiss the explanation or let the finish dialog jump ahead of it.
function showWaitingWord() {
  if (!waitingWord || !focused || document.hidden || competitionOpen || document.querySelector('dialog[open]')) return;
  const { completedGame, title, entry } = waitingWord;
  waitingWord = null;
  if (game !== completedGame) return;
  setFocus(false);
  voyage.revealClassic(entry, title, `${game.completed} / ${game.words.length}`, () => {
    if (game !== completedGame) return;
    setFocus(true);
    document.querySelector('.board-scene').scrollTop = 0;
  });
}

function checkSpelling(forgot = false) {
  if (busy || !getActiveWord()) return;
  if (forgot) {
    interruptWordFlow(wordFlow);
    if (challenge || mini) dailyStats.mistakes++;
    markReview();
  }
  const picked = [...game.selected];
  const result = (forgot ? forgetWord : submitWord)(game, challengeRandom(`clear:${game.completed}`));
  if (result.status === 'ignored') return;
  if (result.status === 'incomplete') {
    feedback('还差几个字母，完整拼出单词再检查。');
    return;
  }
  if (result.status === 'incorrect') {
    interruptWordFlow(wordFlow);
    if (challenge || mini) dailyStats.mistakes++;
    markReview();
    renderChallenge();
    feedback('还差一点，点拼错的字母就能改。', 'error');
    $('answer-slots').classList.remove('is-shaking');
    void $('answer-slots').offsetWidth;
    $('answer-slots').classList.add('is-shaking');
    playSound('error');
    return;
  }
  busy = true;
  recordWordFlow(wordFlow);
  updateClock();
  const entry = voyage.classic(result.word,review,result.won?game.words:null,activeDuration);
  saveProgress();
  hintId = null;
  playSound(forgot ? 'tap' : result.won ? 'win' : 'correct');
  const title = forgot ? '一起记住它' : wordFlow.current > 1 ? `连对 ${wordFlow.current} 词！` : '拼对了';
  feedback(title, 'success');
  const reducedMotion = forgot || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !voyage.motion;
  if (!reducedMotion) for (const id of picked) {
    const tile = $('board').querySelector(`[data-tile-id="${id}"]`);
    tile?.animate([{ opacity: 1 }, { opacity: 0, translate: '0 -14px' }], { duration: reducedMotion ? 0 : 260, fill: 'forwards' });
  }
  const completedGame = game;
  pending = setTimeout(() => {
    if (game !== completedGame) return;
    busy = false;
    render();
    waitingWord = { completedGame, entry, title };
    feedback(result.won ? '本组已完成' : wordFlow.current>1? title : result.rescued ? '已整理余牌，继续拾词吧' : '点已填的字母可以修改');
    showWaitingWord();
  }, reducedMotion ? 0 : 270);
}

function pickTile(id) {
  if (busy) return;
  hintId = null;
  const result = selectTile(game, id);
  if (result.status === 'blocked') {
    feedback('先拼亮色的牌，就能露出下面的字母。', 'error');
    const button = $('board').querySelector(`[data-tile-id="${id}"]`);
    button?.classList.remove('is-shaking');
    if (button) { void button.offsetWidth; button.classList.add('is-shaking'); }
    playSound('error');
    return;
  }
  if (result.status === 'full') { feedback('答案格已满。撤回或点击答案格修改一下。', 'error'); return; }
  if (result.status === 'ignored') return;
  renderBoard();
  renderAnswer();
  saveProgress();
  playSound();
  feedback(game.gaps.length ? '下一张牌会填到空出来的位置' : '点已填的字母可以修改');
  if (game.selected.length === letters(getActiveWord().word).length) checkSpelling();
}

$('board').addEventListener('click', event => {
  const tile = event.target.closest('[data-tile-id]');
  if (tile) pickTile(tile.dataset.tileId);
});
$('answer-slots').addEventListener('click', event => {
  const slot = event.target.closest('[data-selection-index]');
  if (slot) pickTile(selectionSlots(game)[Number(slot.dataset.selectionIndex)]);
});
$('word-list').addEventListener('click', event => {
  const row = event.target.closest('[data-word-id]');
  if (busy || !row || row.disabled) return;
  $('word-list-dialog').close();
  if (row.dataset.wordId === game.activeWordId) return;
  chooseWord(game, row.dataset.wordId);
  hintId = null;
  render();
  saveProgress();
  feedback(findSpelling(game, game.activeWordId) ? '换好词了，按顺序点亮色字母。' : '有的字母被盖住了，先选词单里标着「可拼」的词。');
});
$('forget-button').addEventListener('click', () => checkSpelling(true));
$('undo-button').addEventListener('click', () => {
  if (busy || !game.selected.length) return;
  undoSelection(game);
  hintId = null;
  renderBoard(); renderAnswer();
  saveProgress();
  feedback('点已填的字母可以修改');
});
$('clear-button').addEventListener('click', () => {
  if (busy) return;
  clearSelection(game);
  hintId = null;
  renderBoard(); renderAnswer();
  saveProgress();
  feedback('按顺序选字母，拼完整后自动检查');
});
$('shuffle-button').addEventListener('click', () => {
  if (busy || !getActiveWord()) return;
  interruptWordFlow(wordFlow);
  if (challenge || mini) dailyStats.shuffles++;
  reshuffle(game, challengeRandom(`shuffle:${dailyStats.shuffles}`));
  hintId = null;
  render();
  saveProgress();
  feedback('重新排列好了，已完成的单词保留。继续拾词吧。');
  playSound();
});
$('hint-button').addEventListener('click', () => {
  if (busy || !getActiveWord()) return;
  const word = getActiveWord();
  if (!findSpelling(game, word.id)) {
    feedback(hasPlayableWord() ? '这个词的字母还没全部露出，先试试词单里标记「可拼」的词。' : '暂时没有完整可拼的词，点击「重新排列」就能继续。');
    return;
  }
  interruptWordFlow(wordFlow);
  if (challenge || mini) dailyStats.hints++;
  markReview();
  if (!selectionFits(game,word)) {
    clearSelection(game);
    feedback('刚才的顺序不太对，已帮你清空。沿着金色边框从头拼吧。');
  } else feedback('金色边框是下一个字母，点击它继续拼。');
  const next = letters(word.word)[nextLetterIndex(game)];
  hintId = getAvailableTiles(game).sort((a, b) => b.z - a.z).find(tile => tile.char === next && !game.selected.includes(tile.id))?.id || null;
  renderBoard(); renderAnswer();
  renderChallenge();
  saveProgress();
});
$('new-button').addEventListener('click', () => challenge || mini ? leaveDaily() : randomGame());
$('play-again-button').addEventListener('click', () => {
  if (mini) return startMini(mini, true);
  if (challenge) return startDaily(challenge, true);
  if (!practice) return randomGame();
  if (practice.index + 1 < practice.batches.length) { practice.learned += game.words.length; practice.index++; }
  else { practice.index = 0; practice.learned = 0; review = []; practice.review = review; }
  startGame(practice.batches[practice.index], practice.name);
});
$('review-button').addEventListener('click', () => {
  freeMode();
  practice = { batches: practiceBatches(review), index: 0, learned: 0, name: '提示 / 易错词复习', review: [] };
  review = [];
  startGame(practice.batches[0], practice.name);
});
$('help-button').addEventListener('click', () => openScreen('help-dialog'));
$('home-help-button').addEventListener('click', () => openScreen('help-dialog'));
$('settings-button').addEventListener('click', () => voyage.settings());
$('pause-settings').addEventListener('click', () => {
  setFocus(false);
  voyage.settings(()=>{setFocus(true);openScreen('pause-dialog');});
});
$('islands-button').addEventListener('click', () => openScreen('islands-dialog'));
$('learn-button').addEventListener('click', () => openScreen('learn-dialog'));
$('resume-button').addEventListener('click', () => {
  closeScreens();
  updateClock();
  if (!busy && !waitingWord && game.completed === game.words.length) showWin();
});
$('home-button').addEventListener('click', () => setFocus(false));
$('play-home').addEventListener('click', () => setFocus(false));
$('win-home').addEventListener('click', () => setFocus(false));
$('learn-resume').addEventListener('click', () => setFocus(true));
$('free-start').addEventListener('click', () => randomGame());
$('pause-new').addEventListener('click', () => challenge || mini ? leaveDaily() : randomGame());
$('focus-button').addEventListener('click', () => setFocus(true));
$('pause-button').addEventListener('click', () => openScreen('pause-dialog'));
$('switch-word').addEventListener('click', () => openScreen('word-list-dialog'));
$('meaning-details').addEventListener('click', () => openScreen('meaning-dialog'));
$('result-button').addEventListener('click', () => { if (!busy && !waitingWord) showWin(); });
function openImport() {
  $('word-input').value = readPreference('ciyu-word-list') || game.words.map(word => `${word.displayWord || word.word} ${word.meaning}`).join('\n');
  $('import-error').textContent = '';
  openScreen('import-dialog');
}
$('import-button').addEventListener('click', openImport);
$('my-words-button').addEventListener('click', openImport);
$('import-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const entries = parseWordList($('word-input').value);
    savePreference('ciyu-word-list', $('word-input').value);
    freeMode();
    practice = null; review = [];
    startGame(entries, '我的单词小岛');
    feedback('你的专属词单已就绪，字母和符号都放进小岛了。');
  } catch (error) {
    $('import-error').textContent = error.message;
  }
});
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeScreen(button.closest('dialog'))));
setupScreens();
document.addEventListener('ciyu-screenchange', updateClock);
document.addEventListener('ciyu-screenchange', notifyHost);
document.addEventListener('ciyu-screenchange', () => {
  if (waitingWord) queueMicrotask(showWaitingWord);
});
window.addEventListener('competition-visibility', event => {
  competitionOpen = Boolean(event.detail?.open);
  if (!competitionOpen) showWaitingWord();
  updateClock();
  notifyHost();
});
if (window.ResizeObserver) new ResizeObserver(fitBoard).observe(document.querySelector('.board-scene'));
else window.addEventListener('resize', fitBoard);
$('sound-button').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  savePreference('ciyu-sound', String(soundEnabled));
  renderSound();
  playSound();
  voyage?.paint();
});
document.addEventListener('keydown', event => {
  if (!focused || document.hidden || document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Backspace') { event.preventDefault(); $('undo-button').click(); }
  // Enter on focused buttons keeps native keyboard activation.
  if (event.key === 'Enter' && !event.target.closest('button,a,input,textarea')) { event.preventDefault(); checkSpelling(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    saveProgress();
    if (focused && !document.querySelector('dialog[open]')) openScreen('pause-dialog');
    voyage?.host.sound.fx.stop();
  } else showWaitingWord();
  updateClock();
});
window.addEventListener('pagehide', saveProgress);

soundEnabled = readPreference('ciyu-sound') === 'true';
renderSound();
setupLibrary(selected => {
  freeMode();
  practice = selected;
  review = [];
  startGame(practice.batches[0], practice.name);
});
function restoreRecord(saved) {
  if (!saved) throw new Error('No save');
  game = restoreProgress(saved.entries, saved.completed, challengeRandom('restore'), saved.board);
  wordFlow = restoreWordFlow(saved.wordFlow, game.completed);
  if (saved.practice) {
    const p = saved.practice;
    if (!Array.isArray(p.batches) || p.batches.length > 10000 || !Number.isInteger(p.index) || p.index < 0 || p.index >= p.batches.length
        || !Number.isInteger(p.learned) || p.learned < 0) throw new Error('Invalid practice');
    p.batches.forEach(entries => createGame(entries));
    if (JSON.stringify(p.batches[p.index]) !== JSON.stringify(saved.entries)) throw new Error('Mismatched practice');
  }
  practice = saved.practice || null;
  review = Array.isArray(saved.review) ? saved.review : [];
  if (review.length) practiceBatches(review);
  roundName = typeof saved.name === 'string' ? saved.name.slice(0, 300) : '继续练习';
  $('theme-name').textContent = roundName;
  render();
  feedback(saved.board && JSON.stringify(game.tiles) === JSON.stringify(saved.board.tiles)
    ? '已恢复上次的棋盘和拼写，接着拾词吧。' : '已恢复上次完成进度，剩余字母重新摆好了。');
  activeDuration = 0;
  activeSince = null;
}
function startDaily(day, replay = false, focus = true) {
  const island = dailyIsland(day);
  if (invitedMini || invitedDay && invitedDay !== day) clearIslandInvitation();
  clearTimeout(pending); waitingWord = null; busy = false; hintId = null;
  challenge = day; practice = null; review = [];
  mini = null;
  dailyStats = { hints: 0, shuffles: 0, mistakes: 0 };
  savePreference('ciyu-active-daily', day);
  savePreference('ciyu-active-mini', '');
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  try {
    const record = JSON.parse(readPreference('ciyu-daily-v1'));
    if (replay || !record || record.challenge !== day || record.practice
        || JSON.stringify(record.entries) !== JSON.stringify(island.entries)
        || !record.dailyStats || ['hints', 'shuffles', 'mistakes'].some(key => !Number.isSafeInteger(record.dailyStats[key]) || record.dailyStats[key] < 0 || record.dailyStats[key] > 1000000)) throw Error('new daily island');
    dailyStats = record.dailyStats;
    restoreRecord(record);
    setFocus(focus);
  } catch {
    dailyStats = { hints: 0, shuffles: 0, mistakes: 0 };
    startGame(island.entries, island.name, focus, challengeRandom('board'));
  }
}
function startMini(id, replay = false, focus = true) {
  const island = miniIsland(id);
  if (invitedDay || invitedMini && invitedMini !== id) clearIslandInvitation();
  clearTimeout(pending); waitingWord = null; busy = false; hintId = null;
  mini = id; challenge = null; practice = null; review = [];
  dailyStats = { hints: 0, shuffles: 0, mistakes: 0 };
  savePreference('ciyu-active-mini', id); savePreference('ciyu-active-daily', '');
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  try {
    const record = JSON.parse(readPreference('ciyu-mini-v1'));
    if (replay || record?.mini !== id || record.practice || JSON.stringify(record.entries) !== JSON.stringify(island.entries)
        || !record.dailyStats || ['hints', 'shuffles', 'mistakes'].some(key => !Number.isSafeInteger(record.dailyStats[key]) || record.dailyStats[key] < 0 || record.dailyStats[key] > 1000000)) throw Error('new mini island');
    dailyStats = record.dailyStats;
    restoreRecord(record); setFocus(focus);
  } catch {
    dailyStats = { hints: 0, shuffles: 0, mistakes: 0 };
    startGame(island.entries, island.name, focus, challengeRandom('board'));
    feedback(`${island.description}。先拼「${getActiveWord().meaning}」，收集三份小小收获。`);
  }
}
function leaveDaily() {
  saveProgress();
  freeMode();
  clearTimeout(pending); waitingWord = null; busy = false; hintId = null;
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  try { restoreRecord(JSON.parse(readPreference('ciyu-progress'))); setFocus(false); }
  catch { randomGame(false); }
}
async function shareDaily(useMini = true) {
  if (sharePending) return;
  const sequence = ++shareSequence, requestedGame = game, requestedMini = mini, requestedDay = challenge;
  let requestedScreenVersion = screenVersion();
  const current = () => sequence === shareSequence && screenVersion() === requestedScreenVersion && game === requestedGame && mini === requestedMini && challenge === requestedDay;
  const day = challenge || invitedDay || today();
  const sharedMini = useMini && mini;
  const link = sharedMini ? miniUrl(location, mini) : challengeUrl(location, day);
  const text = sharedMini ? `一起来玩词屿「${miniIsland(mini).name}」三词小岛，拾满三份收获！` : challenge && game.completed === game.words.length
    ? `我清空了 ${day} 的词屿每日词岛：提示 ${dailyStats.hints} 次、重排 ${dailyStats.shuffles} 次、需巩固 ${dailyStats.mistakes} 次。你也来试试同一座岛！`
    : `一起来玩 ${day} 的词屿每日词岛，试试零提示清空！`;
  if (navigator.share) {
    sharePending = true;
    try { await navigator.share({ title: sharedMini ? `词屿 · ${miniIsland(mini).name}` : '词屿 · 每日词岛', text, url: link }); if (current()) feedback('已打开分享，邀朋友来同题拾词。'); return; }
    catch (error) { if (!current()) return; if (error?.name === 'AbortError') { feedback('已取消分享，词岛进度已保留。'); return; } }
    finally { sharePending = false; }
  }
  if (!current()) return;
  $('challenge-link').value = link;
  $('share-status').textContent = sharedMini ? '链接只包含小岛主题，不包含英文答案。可复制给朋友。' : '链接只包含每日日期，不包含词单答案。可复制给朋友。';
  openScreen('share-dialog');
  requestedScreenVersion = screenVersion();
  $('challenge-link').select();
  const dialog = $('share-dialog'), field = $('challenge-link');
  if (globalThis.__ciyuPrivacy) {
    $('copy-challenge').textContent = '选中同题链接';
    $('copy-challenge').onclick = () => {
      field.focus();
      field.select();
      $('share-status').textContent = '请长按选中的链接，在系统菜单中复制。';
    };
    return;
  }
  $('copy-challenge').onclick = async () => {
    const active = () => current() && dialog.open && field.value === link;
    try { await navigator.clipboard.writeText(link); if (active()) $('share-status').textContent = '同题链接已复制。'; }
    catch { if (active()) { field.focus(); field.select(); $('share-status').textContent = '请长按或使用浏览器复制选中的链接。'; } }
  };
}
$('daily-start').addEventListener('click', () => challenge ? setFocus(true) : startDaily(invitedDay || today()));
$('daily-exit').addEventListener('click', leaveDaily);
$('daily-share').addEventListener('click', () => shareDaily(false));
$('mini-share').addEventListener('click', () => shareDaily());
$('mini-exit').addEventListener('click', leaveDaily);
$('next-mini').addEventListener('click', () => startMini(miniIslands[(miniIslands.findIndex(island => island.id === mini) + 1) % miniIslands.length].id, true));
$('win-share').addEventListener('click', shareDaily);
const resumeDay = !invitation.error && (invitedDay || readPreference('ciyu-active-daily'));
const resumeMini = !invitation.error && (invitedMini || (!invitedDay && readPreference('ciyu-active-mini')));
if (miniIslands.some(item => item.id === resumeMini)) startMini(resumeMini, false, Boolean(invitedMini));
else if (validDay(resumeDay)) startDaily(resumeDay, false, false);
else {
  freeMode();
  try { restoreRecord(JSON.parse(readPreference('ciyu-progress'))); }
  catch { randomGame(false); }
}
voyage=mountVoyage(progressStore,notifyHost);
if (invitation.error) voyage.message('同题链接的主题、日期或版本无效，已保留自由拾词进度。');
if (invitation.error) feedback('同题链接的主题、日期或版本无效，已保留自由拾词进度。', 'error');
notifyHost();
window.addEventListener('load', notifyHost, { once: true });
for (const island of miniIslands) {
  const button = document.createElement('button');
  button.className = 'mini-choice'; button.dataset.mini = island.id;
  const art = document.createElement('span'); art.className = 'mini-icon'; art.textContent = island.icon; art.setAttribute('aria-hidden', 'true');
  const copy = document.createElement('span'); copy.className = 'mini-copy';
  const title = document.createElement('strong'); title.textContent = island.name;
  const detail = document.createElement('small'); detail.textContent = island.description;
  const pill = document.createElement('span'); pill.className = 'pill'; pill.textContent = '3 个词 · 随时出发';
  copy.append(title, detail, pill);
  const arrow = document.createElement('span'); arrow.className = 'chevron'; arrow.textContent = '›'; arrow.setAttribute('aria-hidden', 'true');
  button.append(art, copy, arrow); button.addEventListener('click', () => startMini(island.id));
  $('mini-choices').append(button);
}
