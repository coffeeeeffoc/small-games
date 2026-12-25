import { createNativeSession } from './native-session.js';
import { createNativeLibrary, nativeToday, readNativeIsland, nativeIslandInvitation } from './native-platform.js';
import { drawIcon } from './voyage/icons.js';
import { BOARD, letters, isBlocked, findSpelling, selectionSlots, nextLetterIndex } from './engine.js';
import { collections, miniIslands } from './challenge.js';
import { practiceBatches } from './library.js';
import {nativeVoyage} from './voyage/native.js';
import { createRenderer } from './competition-renderer.js';

const C = { bg: '#f7f3e8', ink: '#153d47', muted: '#516c6c', main: '#096b69', strong: '#074d51',
  mint: '#dbefe7', paper: '#fffdf6', line: '#ded8c6', tile: '#edf2d9', tileBottom: '#acc49c', blocked: '#a9bbab' };

// Native Canvas pages use the same rules, words and saves as the independent H5 game.
export function startNativeLettersGame(sdk, config, startNativeCompetition) {
  if (!sdk) throw new Error('缺少小游戏 SDK，无法启动词屿。');
  for (const key of ['createCanvas', 'getSystemInfoSync', 'onTouchEnd', 'offTouchEnd', 'onHide', 'offHide', 'onShow', 'offShow'])
    if (typeof sdk[key] !== 'function') throw new Error(`小游戏 SDK 缺少 ${key}。`);
  let hadProgress = false;
  try { hadProgress = Boolean(sdk.getStorageSync('ciyu-progress') || sdk.getStorageSync('ciyu-active-mini') || sdk.getStorageSync('ciyu-active-daily')); } catch {}
  const session = createNativeSession({ getItem: key => sdk.getStorageSync(key), setItem: (key, value) => sdk.setStorageSync(key, value) });
  const library = createNativeLibrary(sdk, config.assetBase || 'assets/english-dict/',config.loadBooks);
  const canvas = config.canvas || sdk.createCanvas(), ctx = canvas.getContext('2d');
  const subscriptions = [];
  let page = 'home', previous = 'home', stopped = false, hidden = false, serial = 0, pk = null;
  let width, height, ratio, viewportWidth, originX, top, bottom;
  let hits = [], boardArea = null, tileTargets = [], boardScroll = 0, answerScroll = 0, pageScroll = 0, maxPageScroll = 0;
  let gesture = null, pressed = null, message = '', busy = false, keyboardOpen = false;
  let soundEnabled = session.readPreference('ciyu-sound') === 'true';
  let sound = null, art = null, customText = session.savedCustom, catalog = null;
  let publisherId = 'fltrp', grade = '', bookId = '', unit = '', picker = null, pickerPage = 0;
  let wordPage = 0, resultPage = 0, shareData = null, shareBusy = false;
  const safe = run => { try { return run(); } catch { return undefined; } };
  function subscribe(name, listener) {
    if (typeof sdk[`on${name}`] !== 'function' || typeof sdk[`off${name}`] !== 'function') return false;
    sdk[`on${name}`](listener); subscriptions.push(() => sdk[`off${name}`](listener)); return true;
  }
  function resize() {
    const info = sdk.getSystemInfoSync();
    width = Math.max(240, Number(info.windowWidth) || 390); height = Math.max(240, Number(info.windowHeight) || 844);
    ratio = Math.max(1, Number(info.pixelRatio) || 1);
    viewportWidth = Math.min(width, 430); originX = (width - viewportWidth) / 2;
    const capsule = safe(() => sdk.getMenuButtonBoundingClientRect?.());
    top = Math.max(24, info.safeArea?.top || 0, capsule?.bottom || 0) + (capsule ? 12 : 0);
    bottom = Math.max(20, height - (info.safeArea?.bottom || height));
    canvas.width = width * ratio; canvas.height = height * ratio;
    gesture = null; pressed = null;
    draw();
  }
  function change(next, back = 'home') {
    serial++; busy = false; shareBusy = false; gesture = null; pressed = null;
    if (keyboardOpen) safe(() => sdk.hideKeyboard?.({}));
    keyboardOpen = false;
    if (page === 'play' && next !== 'play') session.pause();
    previous = back; page = next; pageScroll = 0; maxPageScroll = 0;
    if (next === 'play') { if (session.completed) page = 'result'; else session.resume(); }
    draw();
  }
  function play() { hadProgress = true; boardScroll = 0; answerScroll = 0; message = '点选字母牌，按顺序拼出答案。'; change('play'); }
  function start(run) { run(); play(); }
  function soundFeedback() {
    if (soundEnabled) app.fx(app.look['音效']||'wood',true);
    if(app.p.haptic)safe(() => sdk.vibrateShort?.({ type: 'light' }));
  }
  function showCaught(result) {
    if(!result.word)return;
    const { game, review, elapsedMs } = session.state;
    const entry=app.classic(result.word,review,result.won?game.words:null,elapsedMs);
    if(result.status==='correct')soundFeedback();
    message=result.rescued?'已整理余牌，继续拾词吧':'点已填的字母可以修改';
    boardScroll=answerScroll=resultPage=0;
    change('home');
    app.revealClassic(entry,result.status==='forgot'?'一起记住它':'拼对了',
      `${game.completed} / ${game.words.length}`,()=>change('play'));
  }
  // Keep five positions visible at 320px and six at 360px without shrinking a hit area.
  function answerLayout(available, count) {
    const gap = count < 2 ? 5 : Math.min(5, Math.max(2, Math.floor((available - 44 * count) / (count - 1))));
    const size = Math.min(47, Math.max(44, (available - Math.max(0, count - 1) * gap) / Math.max(1, count)));
    return { size, step: size + gap, gap };
  }
  function picked(id) {
    const result = session.pick(id);
    if (result.status === 'blocked') message = '这张牌被压住了，先消除上层字母。';
    else if (result.status === 'full') message = '填满了，点需要修改的字母。';
    else if (result.status === 'incorrect') message = '还差一点，点拼错的字母就能改。';
    else if (result.status === 'correct') return showCaught(result);
    else if (result.status !== 'ignored') {
      soundFeedback(); message = session.state.game.gaps.length?'下一张牌会填到空出来的位置':'点已填的字母可以修改';
      const count = letters(session.activeWord?.word || '').length, available = boardArea?.answer?.w || viewportWidth - 94;
      const { step, gap } = answerLayout(available, count);
      answerScroll = Math.max(0, (nextLetterIndex(session.state.game) + 1) * step - gap - available);
    }
    draw();
  }
  function home() { session.pause(); change('home'); }
  function mainSharePayload() {
    try { return nativeIslandInvitation(session.state); }
    catch { return { title: '词屿 · 字母叠叠乐', query: 'game=letters-words2' }; }
  }
  function openPK() {
    if (pk) return;
    safe(() => sdk.offShareAppMessage?.(mainSharePayload));
    session.pause(); change('pk');
    try {
      pk = startNativeCompetition(sdk, { ...config, canvas, homeLabel: '返回词屿', onExit() {
        pk?.stop(); pk = null; safe(() => sdk.onShareAppMessage?.(mainSharePayload)); resize(); home();
      } }, createRenderer);
    } catch (error) { pk?.stop(); pk = null; safe(() => sdk.onShareAppMessage?.(mainSharePayload)); message = error.message; change('home');app.message(message); }
  }
  const selectedBook = () => catalog?.books.find(book => book.id === bookId);
  function fillBooks() {
    const candidates = catalog.books.filter(book => book.publisherId === publisherId && String(book.grade ?? '') === grade);
    bookId = candidates[0]?.id || ''; unit = candidates[0]?.units[0] || '';
  }
  function fillGrades() {
    const grades = [...new Set(catalog.books.filter(book => book.publisherId === publisherId).map(book => String(book.grade ?? '')))];
    grade = grades.sort((a, b) => Number(a || 99) - Number(b || 99))[0] || ''; fillBooks();
  }
  async function openLibrary(retry = false) {
    change('library', 'learn');
    if (catalog && !retry) return draw();
    busy = true; message = '正在读取教材目录…'; draw();
    const request = serial;
    try {
      if (retry) { library.clear(); catalog = null; }
      const data = await library.catalog();
      if (stopped || hidden || page !== 'library' || request !== serial) return;
      catalog = data; publisherId = data.publishers.some(item => item.id === 'fltrp') ? 'fltrp' : data.publishers[0]?.id;
      fillGrades(); message = '';
    } catch (error) { if (request === serial && !stopped) message = error.message; }
    finally { if (request === serial && !stopped) { busy = false; draw(); } }
  }
  async function beginPractice() {
    if (busy || !selectedBook()) return;
    const book = selectedBook(), selectedUnit = unit, request = serial;
    busy = true; message = '正在校验所选词库…'; draw();
    try {
      const data = await library.book(book);
      if (stopped || hidden || request !== serial || page !== 'library') return;
      const batches = practiceBatches(data.entries.filter(entry => !selectedUnit || entry.unit === selectedUnit));
      start(() => session.startPractice({ batches, index: 0, learned: 0, name: `${book.title} · ${selectedUnit || '整册'}`, bookId: book.id, unit: selectedUnit, review: [] }));
    } catch (error) { if (request === serial && !stopped) message = error.message; }
    finally { if (request === serial && !stopped) { busy = false; draw(); } }
  }
  function chooseField(kind) {
    if (!catalog || busy) return;
    const book = selectedBook();
    const fields = {
      publisher: { title: '选择出版社', options: catalog.publishers.map(item => ({ value: item.id, label: item.name })), choose(value) { publisherId = value; fillGrades(); } },
      grade: { title: '选择年级', options: [...new Set(catalog.books.filter(item => item.publisherId === publisherId).map(item => String(item.grade ?? '')))].sort((a, b) => Number(a || 99) - Number(b || 99)).map(value => ({ value, label: value ? `${value} 年级` : '综合词表' })), choose(value) { grade = value; fillBooks(); } },
      book: { title: '选择教材与册次', options: catalog.books.filter(item => item.publisherId === publisherId && String(item.grade ?? '') === grade).map(item => ({ value: item.id, label: item.title, detail: item.verification ? '已对照原书核验' : '历史词表 · 仅整册练习' })), choose(value) { bookId = value; unit = selectedBook()?.units[0] || ''; } },
      unit: { title: '选择学习单元', options: [...(book?.units || []).map(value => ({ value, label: value })), { value: '', label: '整册练习' }], choose(value) { unit = value; } },
    };
    picker = fields[kind]; pickerPage = 0; change('picker', 'library');
  }
  function editCustom() {
    if (!sdk.showKeyboard || !sdk.onKeyboardConfirm || !sdk.offKeyboardConfirm) { message = '当前平台输入不可用，可尝试粘贴词单。'; draw(); return; }
    keyboardOpen = true;
    const request = serial;
    try { sdk.showKeyboard({ defaultValue: customText, maxLength: 5000, multiple: true, confirmHold: false, confirmType: 'done',
      fail() { if (stopped || hidden || page !== 'custom' || request !== serial) return; keyboardOpen = false; message = '输入暂不可用，请重试或粘贴词单。'; draw(); } }); }
    catch { keyboardOpen = false; message = '输入暂不可用，请重试或粘贴词单。'; draw(); }
  }
  function importCustom() {
    try { start(() => session.importWords(customText)); } catch (error) { message = error.message; draw(); }
  }
  async function pasteCustom() {
    if (!sdk.getClipboardData) { message = '当前平台粘贴不可用，点击词单编辑。'; draw(); return; }
    const request = serial;
    safe(() => sdk.getClipboardData({ success(result) {
      if (stopped || hidden || page !== 'custom' || request !== serial) return;
      customText = String(result.data || '').slice(0, 5000); message = '词单已粘贴，核对后开始。'; draw();
    }, fail() { if (request === serial && !stopped) { message = '粘贴失败，点击词单编辑。'; draw(); } } }));
  }
  function share() {
    try { shareData = nativeIslandInvitation(session.state); } catch (error) { message = error.message; draw(); return; }
    change('share', page === 'result' ? 'result' : 'pause'); message = '';
  }
  function nativeShare() {
    if (shareBusy || !shareData) return;
    if (!sdk.shareAppMessage) { message = '当前分享不可用，可复制同题邀请。'; draw(); return; }
    const request = serial; shareBusy = true;
    const failed = () => { if (request === serial && !stopped && !hidden) { message = '分享未完成，进度已保留。'; shareBusy = false; draw(); } };
    try {
      const result = sdk.shareAppMessage({ ...shareData, fail: failed });
      if (result?.catch) result.catch(failed);
      message = '已打开平台分享，邀请朋友来同题拾词。'; draw();
    } catch { failed(); }
  }
  function copyShare() {
    if (!shareData || !sdk.setClipboardData) { message = '复制暂不可用，请使用平台分享。'; draw(); return; }
    const request = serial;
    try { sdk.setClipboardData({ data: `${shareData.title}\n同题邀请：${shareData.query}`, success() {
      if (request === serial && !stopped && !hidden) { message = '邀请已复制。'; draw(); }
    }, fail() { if (request === serial && !stopped && !hidden) { message = '复制失败，请使用平台分享。'; draw(); } } }); }
    catch { if (request === serial && !stopped) { message = '复制暂不可用，请使用平台分享。'; draw(); } }
  }
  function acceptInvitation(query) {
    if(voyage.invite(query))return;
    if (query?.matchId || query?.pk) { openPK(); return; }
    const invitation = readNativeIsland(query);
    if (invitation.error) { message = '同题邀请无效，已保留本机进度。'; app.message(message);return; }
    if (invitation.mini) start(() => session.startMini(invitation.mini));
    else if (invitation.daily) start(() => session.startDaily(invitation.daily));
  }

  function rounded(x, y, w, h, radius = 18, fill = C.paper, stroke) {
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, radius); else ctx.rect(x, y, w, h);
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  function text(value, x, y, size = 15, color = C.ink, weight = 400, align = 'left') {
    ctx.fillStyle = color; ctx.font = `${weight} ${size}px sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillText(String(value), x, y);
  }
  function wrap(value, x, y, w, size = 14, color = C.muted, lines = 2, weight = 400) {
    ctx.font = `${weight} ${size}px sans-serif`;
    let line = '', row = 0;
    for (const char of String(value)) {
      if (ctx.measureText(line + char).width > w && line) {
        if (row + 1 >= lines) { text(`${line.slice(0, -1)}…`, x, y + row * (size * 1.65), size, color, weight); return; }
        text(line, x, y + row * (size * 1.65), size, color, weight); line = ''; row++;
      }
      line += char;
    }
    if (line) text(line, x, y + row * (size * 1.65), size, color, weight);
  }
  function hit(x, y, w, h, action, id = '') { hits.push({ x, y, w, h, action, id }); }
  function button(label, x, y, w, action, { h = 52, primary = false, quiet = false, enabled = true, fill, id } = {}) {
    const down = pressed && pressed.x >= x && pressed.x <= x + w && pressed.y >= y && pressed.y <= y + h;
    const actualY = y + (down ? 3 : 0);
    if (!quiet) {
      rounded(x, actualY + (down ? 1 : primary ? 5 : 3), w, h, 18, primary ? C.strong : '#e8e0cf');
      rounded(x, actualY, w, h, 18, !enabled ? '#e4e6dc' : fill || (primary ? C.main : C.paper), primary ? undefined : C.line);
    }
    text(label, x + w / 2, actualY + h / 2, primary ? 18 : 14, enabled ? (primary ? C.paper : quiet ? C.muted : C.ink) : '#9aa28e', 650, 'center');
    if (enabled) hit(x, y, w, h, action, id || label);
  }
  function icon(name, x, y, action, label = name) {
    ctx.save(); ctx.translate(x + 22, y + 22); ctx.strokeStyle = C.ink; ctx.fillStyle = C.ink; ctx.lineWidth = 2;
    if (name === 'pause') { ctx.fillRect(-6, -8, 4, 16); ctx.fillRect(2, -8, 4, 16); }
    else if (name === 'back') { ctx.beginPath(); ctx.moveTo(3, -7); ctx.lineTo(-4, 0); ctx.lineTo(3, 7); ctx.stroke(); }
    else if (name === 'help') { ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke(); text('?', 0, 0, 16, C.ink, 700, 'center'); }
    else { for (let i = -6; i <= 6; i += 6) { ctx.beginPath(); ctx.moveTo(-9, i); ctx.lineTo(9, i); ctx.stroke(); } ctx.beginPath(); ctx.arc(-3, -6, 3, 0, Math.PI * 2); ctx.arc(4, 0, 3, 0, Math.PI * 2); ctx.arc(-1, 6, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore(); hit(x, y, 44, 44, action, label);
  }
  function header(label, back = () => change(previous)) {
    icon('back', 18, top, back, '返回'); text(label, viewportWidth / 2, top + 22, 15, C.ink, 650, 'center');
  }
  function title(main, sub) { text(main, 24, top + 84, 27, C.ink, 800); if (sub) wrap(sub, 24, top + 119, viewportWidth - 48, 14, C.muted, 2); }
  function hero(x, y, w, h) {
    if (art?.width) { const scale = Math.min(w / art.width, h / art.height); ctx.drawImage(art, x + (w - art.width * scale) / 2, y + (h - art.height * scale) / 2, art.width * scale, art.height * scale); }
  }
  function footer(value) { text(value, viewportWidth / 2, height - bottom - 11, 12, '#909b8c', 400, 'center'); }
  function notice(y = height - bottom - 38) { if (message || session.state.storageNotice) wrap(message || session.state.storageNotice, 24, y, viewportWidth - 48, 12, C.muted, 2); }
  function card(label, detail, x, y, w, h, action, fill = C.paper) {
    rounded(x, y, w, h, 22, fill, C.line); text(label, x + 20, y + 30, 18, C.ink, 750);
    if (detail) wrap(detail, x + 20, y + 59, w - 56, 12, C.muted, 2);
    text('›', x + w - 22, y + h / 2, 26, '#8e9c88', 400, 'center'); hit(x, y, w, h, action, label);
  }
  function miniArt(id, x, y) {
    const fill = id === 'dawn' ? '#f5dfac' : id === 'shore' ? '#d5e4c7' : '#d8ded0';
    rounded(x, y, 76, 76, 23, fill);
    if (id === 'dawn') {
      ctx.fillStyle = '#efc46f'; ctx.beginPath(); ctx.arc(x + 39, y + 26, 14, 0, Math.PI * 2); ctx.fill();
      rounded(x + 13, y + 37, 50, 29, 7, '#f6dfa4', '#d8b276'); ctx.fillStyle = '#fff9e8'; ctx.beginPath(); ctx.ellipse(x + 39, y + 51, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efc46f'; ctx.beginPath(); ctx.arc(x + 39, y + 51, 6, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'shore') {
      ctx.fillStyle = '#f6d4a5'; ctx.beginPath(); ctx.ellipse(x + 40, y + 29, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#dcbb8f'; ctx.lineWidth = 2; for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(x + 40 + dx, y + 13); ctx.lineTo(x + 40, y + 49); ctx.stroke(); }
      ctx.strokeStyle = '#8cbcac'; for (const dy of [58, 67]) { ctx.beginPath(); for (let px = 9; px <= 68; px++) { const py = y + dy + Math.sin(px / 7) * 3; if (px === 9) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py); } ctx.stroke(); }
    } else {
      ctx.fillStyle = '#e6c985'; ctx.beginPath(); ctx.arc(x + 40, y + 37, 23, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x + 52, y + 26, 22, 0, Math.PI * 2); ctx.fill();
      text('✦', x + 61, y + 27, 23, '#9bae93', 600, 'center'); text('✦', x + 17, y + 50, 16, '#9bae93', 600, 'center');
    }
  }
  function lineIcon(name, x, y, size = 28) {
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    if (name === 'book') {
      ctx.moveTo(3, 4); ctx.bezierCurveTo(7, 3, 9, 4, 12, 6); ctx.bezierCurveTo(15, 4, 17, 3, 21, 4);
      ctx.lineTo(21, 19); ctx.bezierCurveTo(17, 18, 15, 19, 12, 21); ctx.bezierCurveTo(9, 19, 7, 18, 3, 19); ctx.closePath();
      ctx.moveTo(12, 6); ctx.lineTo(12, 21);
    } else if (name === 'list') {
      if (ctx.roundRect) ctx.roundRect(5, 3, 14, 18, 2); else ctx.rect(5, 3, 14, 18);
      for (const [yy, length] of [[8, 6], [12, 6], [16, 4]]) { ctx.moveTo(9, yy); ctx.lineTo(9 + length, yy); }
    } else {
      ctx.moveTo(11, 5); ctx.lineTo(6, 9); ctx.lineTo(3, 9); ctx.lineTo(3, 15); ctx.lineTo(6, 15); ctx.lineTo(11, 19); ctx.closePath();
      if (soundEnabled) { ctx.moveTo(15, 8); ctx.bezierCurveTo(18, 10, 18, 14, 15, 16); ctx.moveTo(18, 5); ctx.bezierCurveTo(23, 9, 23, 15, 18, 19); }
      else { ctx.moveTo(16, 9); ctx.lineTo(21, 15); ctx.moveTo(21, 9); ctx.lineTo(16, 15); }
    }
    ctx.stroke(); ctx.restore();
  }
  function learningCard(label, detail, y, kind, action) {
    rounded(24, y, viewportWidth - 48, 114, 22, C.paper, C.line);
    rounded(44, y + 30, 50, 54, 14, kind === 'book' ? '#e8eedb' : '#f4e8ce');
    lineIcon(kind, 55, y + 43);
    text(label, 110, y + 44, 18, C.ink, 750);
    wrap(detail, 110, y + 74, viewportWidth - 160, 12, C.muted, 2);
    text('›', viewportWidth - 46, y + 57, 26, '#8e9c88', 400, 'center');
    hit(24, y, viewportWidth - 48, 114, action, label);
  }
  let region;
  const voyage=nativeVoyage(sdk,config,library,{
    classicLabel:()=>hadProgress ? session.completed ? '看看本岛收获 →' : '继续拾词 →' : '开始拾词 →',
    hasFriend:()=>typeof startNativeCompetition==='function',
    gameSound:()=>soundEnabled,
    toggleSound:()=>{
      soundEnabled=!soundEnabled;session.savePreference('ciyu-sound',String(soundEnabled));
      if(soundEnabled)soundFeedback();else app.host.sound.fx.stop();
      draw();
    },
    channelSettings:sdk.channelEntry?()=>change('channel'):null,
    legacy(id){
      if(id==='focus-button')return play();
      if(id==='daily-start')return start(()=>session.startDaily(nativeToday()));
      if(id==='friend-button')return openPK();
      if(id==='settings-button')return app.settings();
      change({'learn-button':'learn','home-help-button':'help','islands-button':'islands'}[id]||'home');
    },
    invalidate(){if(page==='home')draw();},
    changed(){gesture=pressed=null;}
  });
  const app=voyage.app;
  if(session.state.storageNotice&&!app.store.notice)app.store.notice=session.state.storageNotice;
  function drawHome(){
    region=voyage.draw(ctx,{w:viewportWidth,h:height,top,bottom,press:pressed});
    hits=region.hits;
    maxPageScroll=region.max;
    pageScroll=app.scroll;
  }
  function drawIslands() {
    header('主题词岛', home); title('今天，去哪一岛？', '三个单词，收获一份小快乐。');
    let y = top + 163;
    for (const [i, island] of miniIslands.entries()) {
      rounded(24, y, viewportWidth - 48, 141, 22, ['#f8edd7', '#e7efdf', '#e8eae5'][i], C.line); miniArt(island.id, 40, y + 29);
      text(island.name, 132, y + 37, 19, C.ink, 750); wrap(island.description, 132, y + 67, viewportWidth - 180, 12, C.muted, 2);
      rounded(132, y + 101, 114, 23, 12, '#e9eddd'); text('3 个词 · 随时出发', 142, y + 113, 11, C.ink, 600);
      hit(24, y, viewportWidth - 48, 141, () => start(() => session.startMini(island.id)), island.id); y += 155;
    }
    card('自由拾词', '八大主题，随机遇见新单词', 24, y + 8, viewportWidth - 48, 82, () => change('free', 'islands'));
    maxPageScroll = Math.max(0, y + 115 - (height - bottom));
  }
  function drawFree() {
    header('自由拾词', () => change('islands')); title('一组新词，一座新岛。', '选择喜欢的主题，或随机出发。');
    button('随机出发 →', 24, top + 162, viewportWidth - 48, () => start(() => session.startTheme()), { primary: true, h: 58 });
    let y = top + 241;
    collections.forEach((collection, i) => { card(collection.name, '6 个词 · 自由拾词', 24, y, viewportWidth - 48, 82, () => start(() => session.startTheme(i))); y += 96; });
    maxPageScroll = Math.max(0, y + 12 - (height - bottom));
  }
  function drawLearn() {
    header('学习入口', home); title('把单词，慢慢记住。', '从课本出发，也可以带上自己的词单。');
    button('跨册多选词库',24,top+170,viewportWidth-48,()=>{home();app.library();},{h:56,primary:true});
    button('选择学习模式',24,top+244,viewportWidth-48,()=>{home();app.tab('learn');},{h:56});
    learningCard('教材练习', '选择出版社、年级和单元', top + 341, 'book', () => void openLibrary());
    learningCard('我的词单', '用自己的 2–8 个单词练习', top + 472, 'list', () => { customText = session.savedCustom; message = ''; change('custom', 'learn'); });
    if (session.state.practice) {
      const p = session.state.practice;
      card('继续上次教材练习', `${p.name} · 已学 ${p.learned + session.state.game.completed} 词`, 24, top + 610, viewportWidth - 48, 110, play, '#e8eedf');
    } else if (session.state.review.length) card('易错词复习', `${session.state.review.length} 个提示 / 易错词`, 24, top + 610, viewportWidth - 48, 94, () => start(() => session.startReview()), '#e8eedf');
    maxPageScroll = Math.max(0, top + (session.state.practice || session.state.review.length ? 748 : 610) - (height - bottom));
  }
  function drawPlay() {
    const state = session.state, game = state.game, word = session.activeWord;
    const landscape = width > height && width >= 600;
    const slots = selectionSlots(game);
    const hudX = landscape ? Math.round(viewportWidth * .54) : 18;
    const hudWidth = landscape ? viewportWidth - hudX - 18 : viewportWidth - 36;
    icon('back', 18, top, home, '返回首页'); icon('pause', viewportWidth - 62, top, () => change('pause'), '暂停');
    const shortName = state.mini ? miniIslands.find(island => island.id === state.mini).name : state.daily ? '每日词岛' : state.practice ? '教材练习' : state.name;
    wrap(shortName, 66, top+22, viewportWidth-185, 15, C.ink, 1, 700);
    text(`${game.completed} / ${game.words.length}`,viewportWidth-70,top+22,14,C.ink,650,'right');
    rounded(66,top+40,viewportWidth-132,4,2,'#e7dfcd');
    if(game.completed)rounded(66,top+40,(viewportWidth-132)*game.completed/game.words.length,4,2,'#08716c');
    const clueY = top + 53, clueH = landscape ? 70 : height < 650 ? 74 : 92;
    rounded(hudX, clueY, hudWidth, clueH, 19, C.paper, '#e4d9c4');
    wrap(word?.meaning || '本组已完成',hudX+14,clueY+clueH/2-10,hudWidth-81,word?.meaning.length>8?18:24,C.ink,1,800);
    const buttonY=clueY+clueH/2-22;
    rounded(hudX+hudWidth-54,buttonY,44,44,13,'#dceee3');
    drawIcon(ctx,'list',hudX+hudWidth-32,buttonY+22,22,'#096e69');
    hit(hudX+hudWidth-54,buttonY,44,44,()=>{wordPage=0;change('words','play');},'切换单词');
    wrap(`${letters(word?.word||'').length} 个字符 · ${word&&findSpelling(game,word.id)?'选亮色的牌':'先换一个词'}`,hudX+14,clueY+clueH/2+16,hudWidth-73,12,'#456962',1);
    if((word?.meaning.length||0)>6)hit(hudX+8,clueY+6,hudWidth-66,clueH-12,()=>change('meaning','play'),'完整词义');
    const boardY=landscape?top+53:clueY+clueH+12, hudHeight=186;
    const boardH=Math.max(100,landscape?height-bottom-boardY:Math.min(480,height-bottom-boardY-hudHeight));
    const boardWidth = landscape ? hudX - 36 : viewportWidth - 36;
    boardArea = { x: 18, y: boardY, w: boardWidth, h: boardH };
    rounded(18,boardY,boardWidth,boardH,24,'#a9ded5');
    rounded(35,boardY+5,43,43,21,'#f9ecbe');
    rounded(32,boardY+14,boardWidth-28,boardH-28,Math.min(boardWidth,boardH)*.45,'#a9ded5','#d9f2ed');
    const scale = Math.max(44 / BOARD.tileSize, Math.min((boardWidth - 18) / BOARD.width, game.boardHeight > 600 ? 1 : (boardH-16)/game.boardHeight));
    const boardX = 18 + (boardWidth - BOARD.width * scale) / 2;
    const scrollMax = Math.max(0, game.boardHeight * scale + 16 - boardH);
    boardScroll = Math.max(0, Math.min(boardScroll, scrollMax));
    ctx.save(); ctx.beginPath(); ctx.rect(20, boardY + 2, boardWidth - 4, boardH - 4); ctx.clip();
    tileTargets = [];
    for (const tile of [...game.tiles].filter(tile => !tile.removed).sort((a, b) => a.z - b.z)) {
      const x = boardX + tile.x * scale, y = boardY + Math.max(0, (boardH - game.boardHeight * scale)/2) + tile.y * scale - boardScroll, size = tile.size * scale;
      if (y + size < boardY || y > boardY + boardH) continue;
      const blocked = isBlocked(tile, game.tiles), selected = game.selected.includes(tile.id);
      rounded(x, y + 5, size, size, 13, blocked ? '#528e88' : selected ? '#c98331' : '#bea880');
      rounded(x, y, size, size, 13, blocked ? '#86bbb6' : selected ? '#ffd17a' : '#fffcef', state.hint === tile.id ? '#be550e' : blocked ? '#98ccc4' : '#fff');
      text(tile.char, x + size / 2, y + size / 2, Math.min(32, size * .5), blocked ? '#326664' : '#153d47', 800, 'center');
      if (selected) text(slots.indexOf(tile.id) + 1, x + size - 9, y + 10, 10, '#84652e', 700, 'center');
      // Subtract only the clipped parts. Subtracting the two screen positions
      // can round a fully visible 44px card down below the minimum touch size.
      const cropTop = Math.max(0, boardY + 2 - y);
      const cropBottom = Math.max(0, y + size - (boardY + boardH - 2));
      const target = { x, y: y + cropTop, w: size, h: Math.max(0, size - cropTop - cropBottom), action: () => picked(tile.id), id: tile.id };
      // Partial cards absorb taps but need to be fully in view before they can be picked.
      if (target.h > 0) hits.push({ ...target, action: blocked || target.h < 44 ? () => { message = blocked ? '这张牌还被压住，先消除上层。' : '上下滑动，让字母牌完整露出再拾取。'; draw(); } : target.action });
      if (!blocked && target.h >= 44) tileTargets.push({ id: tile.id, char: tile.char, x, y, w: size, h: size });
    }
    ctx.restore();
    if (scrollMax > 0) {
      rounded(18 + boardWidth - 6, boardY + 10, 3, boardH - 20, 2, '#c4d3b5');
      const thumb = Math.max(20, (boardH - 20) * boardH / (game.boardHeight * scale));
      rounded(18 + boardWidth - 6, boardY + 10 + (boardH - 20 - thumb) * boardScroll / scrollMax, 3, thumb, 2, '#91ab80');
    }
    const answerY = landscape ? clueY + clueH + 7 : boardY + boardH + 18;
    text('拼写', hudX + 3, answerY + 7, 12, '#7e8e77'); text(`${game.selected.length} / ${letters(word?.word || '').length}`, hudX + hudWidth - 3, answerY + 7, 12, '#7e8e77', 400, 'right');
    const count = letters(word?.word || '').length, undoWidth = hudWidth < 344 ? 44 : 51;
    const availableW = hudWidth - undoWidth - (undoWidth === 44 ? 4 : 7);
    const { size: slotSize, step, gap: slotGap } = answerLayout(availableW, count);
    const slotsWidth = count * step - slotGap, maxAnswer = Math.max(0, slotsWidth - availableW);
    answerScroll = Math.max(0, Math.min(answerScroll, maxAnswer));
    ctx.save(); ctx.beginPath(); ctx.rect(hudX, answerY + 25, availableW, 53); ctx.clip();
    for (let i = 0; i < count; i++) {
      const x = hudX + i * step - answerScroll, selectedId = slots[i];
      if (x + slotSize < hudX || x > hudX + availableW) continue;
      rounded(x,answerY+25,slotSize,47,11,selectedId?'#ffd17a':'#fffdf6',i===nextLetterIndex(game)?'#08716c':'#b7c9bf');
      if (selectedId) { text(game.tiles.find(tile => tile.id === selectedId)?.char || '', x + slotSize / 2, answerY + 49, 24, C.ink, 750, 'center');
        if (x >= hudX - 0.001 && x + slotSize <= hudX + availableW + 0.001) hit(x, answerY + 25, slotSize, 47, () => picked(selectedId), `answer-${i}`); }
    }
    ctx.restore();
    function tool(label,symbol,x,y,w,h,fn,enabled=true) {
      const main=!symbol;
      rounded(x,y+3,w,h,14,main?'#064847':'#e4d9c4');
      rounded(x,y,w,h,14,main?'#096e69':C.paper,main?'#096e69':'#e4d9c4');
      if(symbol)drawIcon(ctx,symbol,x+w/2,y+h/2,22,enabled?'#153d47':'#9bb2ab');
      else text(label,x+w/2,y+h/2,16,'#fff',700,'center');
      if(enabled)hit(x,y,w,h,fn,label);
    }
    tool('撤回','remove',hudX+hudWidth-undoWidth,answerY+25,undoWidth,47,()=>{session.undo();message='点已填的字母可以修改';},game.selected.length>0);
    wrap(message || '按顺序选字母，拼完整后自动检查',hudX+4,answerY+91,hudWidth-8,12,'#456962',1);
    const toolsY=answerY+(landscape?102:110),gap=6,toolW=(hudWidth-3*gap)/4,h=landscape?44:48;
    const xs=i=>hudX+i*(toolW+gap);
    tool('清空','clear',xs(0),toolsY,toolW,h,()=>{session.clear();answerScroll=0;message='重新拼一次吧';},game.selected.length>0);
    tool('重排','shuffle',xs(1),toolsY,toolW,h,()=>{session.shuffle();boardScroll=answerScroll=0;message='字母已重排';});
    tool('提示','hint',xs(2),toolsY,toolW,h,()=>{
      const hintId=session.hint();
      message=hintId?'试试金色边框的字母':'先换一个词，或重排字母';
      if(hintId){
        const tile=game.tiles.find(tile=>tile.id===hintId);
        boardScroll=Math.max(0,Math.min(boardArea.maxScroll,(tile.y+tile.size/2)*scale-boardArea.h/2));
      }
    });
    tool('忘了',null,xs(3),toolsY,toolW,h,()=>showCaught(session.forget()));
    boardArea.maxScroll = scrollMax;
    boardArea.answer = { x: hudX, y: answerY + 25, w: availableW, h: 47, maxScroll: maxAnswer };
  }
  function drawPause() {
    const {game,mini,daily,practice,name}=session.state;
    const shortName=mini ? miniIslands.find(i=>i.id===mini).name : daily ? '每日词岛' : practice ? '教材练习' : name;
    const x=19,w=viewportWidth-x*2, h=height<650?98:Math.min(164,Math.floor(w*.46));
    icon('back', 10, top, play, '返回');
    text('已暂停',55,top+22,22,C.ink,800);
    voyage.banner(ctx,{w:viewportWidth,h:height,top,bottom},x,top+56,w,h);
    let y=top+56+h;
    wrap(shortName,x+12,y+23,w-112,17,C.ink,1,750);
    text(`${game.completed} / ${game.words.length} 词`,viewportWidth-x-12,y+23,16,C.main,700,'right');
    y+=46;
    button('继续拾词 →',x,y,w,play,{ h:50,primary:true });y+=63;
    button(mini||daily?'同题再练一遍':'换一组单词',x,y,w,()=>start(()=>session.replay()),{h:50});y+=63;
    button('返回首页',x,y,w,home,{h:50});y+=63;
    const width=(w-10)/2;
    const options=[
      ['拾词指南','help',()=>change('help','pause')],
      ['设置','settings',()=>{home();app.settings(()=>change('pause'));}]
    ];
    for (const [i,[label,symbol,action]] of options.entries()){
      const left=x+i*(width+10);
      button('',left,y,width,action,{h:50,id:label});
      drawIcon(ctx,symbol,left+width/2,y+25,23,C.ink);
    }
    y+=63;
    if (mini||daily) {
      button('邀请朋友同题',x,y,w,share,{quiet:true,h:44});y+=50;
      button('回到自由拾词',x,y,w,()=>{ session.leaveIsland(); home(); },{quiet:true,h:44});y+=50;
    }
    maxPageScroll=Math.max(0,y+12-(height-bottom));
  }
  function drawChannel() {
    const channel = sdk.channelEntry, snapshot = channel.getSnapshot();
    header('B站入口', home); title(`收藏签 ${snapshot.count || 0} 枚`);
    channel.menuActions.forEach((action, i) => button(action.label, 24, top + 180 + i * 62, viewportWidth - 48, () => {
      if (action.available === false) { message = '宿主暂不支持此入口'; draw(); return; }
      message = ''; Promise.resolve().then(() => action.run()).catch(error => { message = error.message; }).finally(draw);
    }, { h: 48 }));
    wrap(message || snapshot.message || '', 24, top + 326, viewportWidth - 48, 14, C.muted, 4);
    maxPageScroll = Math.max(0, top + 445 - (height - bottom));
  }
  function drawResult() {
    header('本岛收获', home); hero(24, top + 55, viewportWidth - 48, 208);
    text('这一岛，拾得漂亮！', viewportWidth / 2, top + 279, 27, C.ink, 800, 'center');
    text(`${session.state.mini ? miniIslands.find(item => item.id === session.state.mini).name : session.state.daily ? '每日词岛' : '本次词岛'} · ${session.state.game.words.length} 词已拾满`, viewportWidth / 2, top + 317, 13, C.muted, 400, 'center');
    if (session.state.mini || session.state.daily) { const stats = session.state.stats; text(stats.hints + stats.shuffles + stats.mistakes === 0 ? '✦ 独立拾词' : `提示 ${stats.hints} · 重排 ${stats.shuffles} · 拼错 ${stats.mistakes}`, viewportWidth / 2, top + 344, 12, '#819575', 600, 'center'); }
    const words = session.state.game.words, pageSize = 3, rows = words.slice(resultPage * pageSize, (resultPage + 1) * pageSize);
    rounded(24, top + 369, viewportWidth - 48, rows.length * 52 + 18, 22, C.paper, C.line);
    rows.forEach((word, index) => { const y = top + 401 + index * 52; wrap(word.displayWord || word.word, 44, y, (viewportWidth - 95) / 2, 18, C.ink, 1, 750); wrap(word.meaning, viewportWidth / 2 + 8, y, viewportWidth / 2 - 65, 13, C.muted, 1); text('✓', viewportWidth - 45, y, 16, '#8ba474', 700, 'center'); });
    let y = top + 398 + rows.length * 52;
    if (words.length > 3) { button('上一页', 24, y, (viewportWidth - 60) / 2, () => { resultPage--; draw(); }, { h: 44, quiet: true, enabled: resultPage > 0 }); button('下一页', viewportWidth / 2 + 6, y, (viewportWidth - 60) / 2, () => { resultPage++; draw(); }, { h: 44, quiet: true, enabled: (resultPage + 1) * pageSize < words.length }); y += 54; }
    if (session.state.mini) { button('去下一座词岛 →', 24, y, viewportWidth - 48, () => start(() => session.nextMini()), { h: 58, primary: true }); y += 75; }
    const more = session.state.practice && session.state.practice.index + 1 < session.state.practice.batches.length;
    button(more ? '继续本单元 · 下一批 →' : '再练一遍 →', 24, y, viewportWidth - 48, () => start(() => session.replay()), { h: 58, primary: !session.state.mini }); y += 74;
    if (session.state.review.length) { button(`复习 ${session.state.review.length} 个易错词`, 24, y, viewportWidth - 48, () => start(() => session.startReview()), { fill: C.paper }); y += 66; }
    if (session.state.mini || session.state.daily) { button('分享给朋友 · 邀请同题 ↗', 24, y, viewportWidth - 48, share, { quiet: true, h: 44 }); y += 48; }
    button('返回首页', 24, y, viewportWidth - 48, home, { quiet: true, h: 44 }); y += 54;
    maxPageScroll = Math.max(0, y + 12 - (height - bottom));
  }
  function drawLibrary() {
    header('教材练习', () => change('learn')); title('今天练哪一单元？', '核对教材版次，开始一小组练习。');
    const book = selectedBook();
    const fields = [['出版社', catalog?.publishers.find(item => item.id === publisherId)?.name || '读取目录…', 'publisher'], ['年级', grade ? `${grade} 年级` : '综合词表', 'grade'], ['教材与册次', book?.title || '请选择教材', 'book'], ['学习单元', unit || '整册练习', 'unit']];
    fields.forEach(([label, value, kind], i) => { const y = top + 172 + i * 91; text(label, 24, y, 13, '#6d826f'); rounded(24, y + 20, viewportWidth - 48, 54, 15, C.paper, '#d8dfcc'); wrap(value, 39, y + 47, viewportWidth - 100, 14, C.ink, 1); text('⌄', viewportWidth - 45, y + 47, 20, C.muted); if (catalog && !busy) hit(24, y + 20, viewportWidth - 48, 54, () => chooseField(kind), kind); });
    const evidenceY = top + 543;
    rounded(24, evidenceY, viewportWidth - 48, 102, 16, '#e8eedc');
    wrap(book?.verification ? `${book.count} 词 · 已对照原书核验。每批最多 6 词，离线也能练习。` : book ? '历史词表尚未核验版次与单元，仅可整册练习。' : '练习进度自动保存，离线也能练习。', 42, evidenceY + 23, viewportWidth - 84, 12, '#75886e', 2);
    if (book) { text('查看教材来源与词表范围 ↗', 42, evidenceY + 77, 12, '#526e50'); hit(24, evidenceY + 59, viewportWidth - 48, 44, () => change('book-details', 'library'), '教材来源'); }
    button(busy ? '正在读取…' : '开始单元练习 →', 24, top + 671, viewportWidth - 48, () => void beginPractice(), { h: 58, primary: true, enabled: !busy && Boolean(book) });
    button('刷新教材目录', 24, top + 740, viewportWidth - 48, () => void openLibrary(true), { h: 44, quiet: true, enabled: !busy });
    if (message) wrap(message, 24, top + 802, viewportWidth - 48, 13, C.muted, 2);
    maxPageScroll = Math.max(0, top + (message ? 862 : 810) - (height - bottom));
  }
  function drawPicker() {
    header(picker.title, () => change('library', 'learn')); title(picker.title, '点选后返回教材练习。');
    const size = Math.max(1, Math.floor((height - top - bottom - 216) / 83));
    const last = Math.max(0, Math.ceil(picker.options.length / size) - 1); pickerPage = Math.min(pickerPage, last);
    picker.options.slice(pickerPage * size, (pickerPage + 1) * size).forEach((item, i) => card(item.label, item.detail || '', 24, top + 161 + i * 83, viewportWidth - 48, 70, () => { picker.choose(item.value); message = ''; change('library', 'learn'); }));
    button('上一页', 24, height - bottom - 56, (viewportWidth - 61) / 2, () => { pickerPage--; draw(); }, { h: 44, enabled: pickerPage > 0 });
    button('下一页', viewportWidth / 2 + 6, height - bottom - 56, (viewportWidth - 61) / 2, () => { pickerPage++; draw(); }, { h: 44, enabled: pickerPage < last });
  }
  function drawCustom() {
    header('我的词单', () => change('learn')); title('带上你的单词，出发。', '每行一个英文单词和中文含义。');
    text('我的词单', 24, top + 170, 14, C.ink, 650); text('2–8 个单词或短语', viewportWidth - 24, top + 170, 12, '#8b9781', 400, 'right');
    rounded(24, top + 191, viewportWidth - 48, 256, 21, C.paper, '#d9dfcd');
    const lines = customText.split('\n');
    lines.slice(0, 7).forEach((line, i) => wrap(line, 44, top + 224 + i * 31, viewportWidth - 88, 16, C.ink, 1));
    hit(24, top + 191, viewportWidth - 48, 256, editCustom, '编辑词单');
    button('点击编辑', 24, top + 460, (viewportWidth - 61) / 2, editCustom, { h: 44, quiet: true }); button('粘贴词单', viewportWidth / 2 + 6, top + 460, (viewportWidth - 61) / 2, () => void pasteCustom(), { h: 44, quiet: true });
    rounded(24, top + 520, viewportWidth - 48, 94, 18, '#e6edd9'); wrap('英文和中文用空格或逗号分隔。支持短语、撇号和连字符，合计最多 80 个字母和符号。', 43, top + 543, viewportWidth - 86, 13, '#6b8168', 3);
    button('用这组词开始 →', 24, top + 643, viewportWidth - 48, importCustom, { h: 58, primary: true });
    if (message) wrap(message, 24, top + 730, viewportWidth - 48, 13, C.muted, 2);
    maxPageScroll = Math.max(0, top + (message ? 798 : 730) - (height - bottom));
  }
  function drawWords() {
    header('选择要拼的词', play); title('先拼哪一个？', '亮色字母完全露出，就可以拾取。');
    const words = session.state.game.words, size = Math.max(1, Math.floor((height - top - bottom - 225) / 87));
    wordPage = Math.min(wordPage, Math.max(0, Math.ceil(words.length / size) - 1));
    words.slice(wordPage * size, (wordPage + 1) * size).forEach((word, index) => {
      const available = !word.done && Boolean(findSpelling(session.state.game, word.id));
      card(word.meaning, word.done ? '已完成 ✓' : available ? '字母已露出 · 可以拾取' : '仍有字母被压住', 24, top + 161 + index * 87, viewportWidth - 48, 74, () => { if (!word.done) { session.choose(word.id); boardScroll = 0; answerScroll = 0; message = available ? '换好词了，开始拼写吧。' : '这个词还有字母被压住，先揭开上层。'; play(); } }, word.done ? '#e4e7dd' : C.paper);
    });
    button('上一页', 24, height - bottom - 56, (viewportWidth - 61) / 2, () => { wordPage--; draw(); }, { h: 44, enabled: wordPage > 0 }); button('下一页', viewportWidth / 2 + 6, height - bottom - 56, (viewportWidth - 61) / 2, () => { wordPage++; draw(); }, { h: 44, enabled: (wordPage + 1) * size < words.length });
  }
  function drawLongText(titleText, content, returnPage) {
    header(titleText, () => change(returnPage)); title(titleText);
    ctx.font = '15px sans-serif';
    let line = '', row = 0; const lineHeight = 27;
    for (const char of content) {
      if (char === '\n' || ctx.measureText(line + char).width > viewportWidth - 88 && line) { text(line, 44, top + 149 + row * lineHeight, 15, C.muted); line = ''; row++; }
      if (char !== '\n') line += char;
    }
    if (line) { text(line, 44, top + 149 + row * lineHeight, 15, C.muted); row++; }
    button('返回', 24, top + 178 + row * lineHeight, viewportWidth - 48, () => change(returnPage), { h: 58, primary: true });
    maxPageScroll = Math.max(0, top + 255 + row * lineHeight - (height - bottom));
  }
  function drawHelp() {
    header('拾词指南', () => change(previous)); title('三步，点亮一座岛。', '不计时，不限次数，慢慢来。');
    const offset=previous==='home'?60:0;
    if(offset)button('查看全部玩法与学习指南',24,top+155,viewportWidth-48,()=>{home();app.go('handbook');},{h:46,quiet:true});
    const help = [['看词义，选目标', '先看中文提示。点右侧的词单图标，可以换一个词。'], ['拾起完全露出的字母', '按拼写顺序点击亮色字母牌。被压住的牌，等上层消失后就能拾起。长棋盘可以上下滑动。'], ['拼对后看词卡', '点已填的字母就能修改。想不起来，点「忘了」看词卡。听过读音，轻触词卡继续。']];
    help.forEach(([label, detail], i) => { const y = top + 162 + i * 143+offset; rounded(24, y, viewportWidth - 48, 128, 22, C.paper, C.line); rounded(44, y + 22, 29, 29, 10, '#e2eacb'); text(`0${i + 1}`, 59, y + 37, 13, C.ink, 700, 'center'); text(label, 87, y + 32, 16, C.ink, 700); wrap(detail, 87, y + 63, viewportWidth - 130, 13, C.muted, 3); });
    button('知道了，去拾词 →', 24, top + 617+offset, viewportWidth - 48, play, { h: 58, primary: true });
    maxPageScroll = Math.max(0, top + 705+offset - (height - bottom));
  }
  function drawShare() {
    header('邀请朋友', () => change(previous)); hero(66, top + 67, viewportWidth - 132, 190);
    text('把这座小岛', viewportWidth / 2, top + 290, 25, C.ink, 800, 'center'); text('送给一个朋友。', viewportWidth / 2, top + 329, 25, C.ink, 800, 'center');
    text('同一组单词，各自慢慢发现答案。', viewportWidth / 2, top + 377, 14, C.muted, 400, 'center');
    rounded(24, top + 414, viewportWidth - 48, 76, 17, C.paper, C.line); wrap(shareData?.title || '', 43, top + 440, viewportWidth - 86, 15, C.ink, 1, 650); text('同一座小岛，同样的起点', 43, top + 470, 12, C.muted);
    button('邀请朋友同题 →', 24, top + 519, viewportWidth - 48, nativeShare, { h: 58, primary: true });
    button('复制同题邀请', 24, top + 594, viewportWidth - 48, copyShare, { h: 52 });
    button('返回小岛', 24, top + 660, viewportWidth - 48, () => change(previous), { h: 44, quiet: true });
    if (message) wrap(message, 24, top + 725, viewportWidth - 48, 13, C.muted, 2);
    maxPageScroll = Math.max(0, top + (message ? 792 : 734) - (height - bottom));
  }
  function draw() {
    if (stopped || hidden || page === 'pk' || !width) return;
    viewportWidth = page === 'play' && width > height && width >= 600 ? width : Math.min(width, 430);
    originX = (width - viewportWidth) / 2;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, width, height);
    hits = []; tileTargets = []; boardArea = null;
    ctx.save(); ctx.translate(originX, page === 'play'||page==='home' ? 0 : -pageScroll);
    if (page === 'home') drawHome();
    else if (page === 'islands') drawIslands();
    else if (page === 'free') drawFree();
    else if (page === 'learn') drawLearn();
    else if (page === 'play') drawPlay();
    else if (page === 'pause') drawPause();
    else if (page === 'channel') drawChannel();
    else if (page === 'result') drawResult();
    else if (page === 'library') drawLibrary();
    else if (page === 'picker') drawPicker();
    else if (page === 'custom') drawCustom();
    else if (page === 'words') drawWords();
    else if (page === 'meaning') drawLongText('完整词义', session.activeWord?.meaning || '', 'play');
    else if (page === 'book-details') { const book = selectedBook(); drawLongText('教材来源与词表范围', `${book?.title || ''}\n\n${book?.edition || ''}\n\n${book?.verification?.notes || '此历史词表尚未核验教材单元与版次，仅可整册练习。'}\n\n${book?.source || ''}\n${(book?.verification?.evidence || []).map(item => item.pageUrl || item.url || '').join('\n')}`, 'library'); }
    else if (page === 'help') drawHelp();
    else if (page === 'share') drawShare();
    ctx.restore();
    if (page !== 'play'&&page!=='home') hits = hits.map(item => ({ ...item, y: item.y - pageScroll }));
    hits = hits.map(item => ({ ...item, x: item.x + originX }));
    const clampedScroll = Math.max(0, Math.min(pageScroll, maxPageScroll));
    if (clampedScroll !== pageScroll) { pageScroll = clampedScroll; draw(); }
  }
  const position = point => ({ x: point.clientX ?? point.x, y: point.clientY ?? point.y, id: point.identifier ?? 0 });
  const contains = (box, point) => box && point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
  const hasTouchStart = subscribe('TouchStart', event => {
    if (stopped || hidden || page === 'pk' || event.touches?.length > 1) { gesture = null; return; }
    const point = event.changedTouches?.[0]; if (!point) return;
    const p = position(point); gesture = { ...p, page, startX: p.x, startY: p.y, boardScroll, answerScroll, pageScroll, moved: false };
    pressed = { x: p.x - originX, y: p.y + (page === 'play'||page==='home' ? 0 : pageScroll) }; draw();
  });
  subscribe('TouchMove', event => {
    if (!gesture || hidden || stopped || page !== gesture.page || event.touches?.length > 1) { gesture = null; pressed = null; return; }
    const point = event.changedTouches?.find(point => (point.identifier ?? 0) === gesture.id); if (!point) return;
    const p = position(point), dx = p.x - gesture.startX, dy = p.y - gesture.startY;
    if (Math.hypot(dx, dy) <= 8 && !gesture.moved) return;
    gesture.moved = true; pressed = null;
    const local = { x: gesture.startX - originX, y: gesture.startY };
    if (page === 'play' && contains(boardArea?.answer, local)) answerScroll = Math.max(0, Math.min(boardArea.answer.maxScroll, gesture.answerScroll - dx));
    else if (page === 'play' && contains(boardArea, local)) boardScroll = Math.max(0, Math.min(boardArea.maxScroll, gesture.boardScroll - dy));
    else if(page==='home') app.scroll=Math.max(0,Math.min(maxPageScroll,gesture.pageScroll-dy));
    else if (page !== 'play') pageScroll = Math.max(0, Math.min(maxPageScroll, gesture.pageScroll - dy));
    draw();
  });
  subscribe('TouchCancel', () => { gesture = null; pressed = null; draw(); });
  subscribe('TouchEnd', event => {
    if (stopped || hidden || page === 'pk') return;
    const point = event.changedTouches?.[0]; if (!point) return;
    const p = position(point), start = gesture; gesture = null; pressed = null;
    if (hasTouchStart && (!start || start.id !== p.id || start.page !== page || start.moved || Math.hypot(start.startX - p.x, start.startY - p.y) > 12)) { draw(); return; }
    const target = [...hits].reverse().find(item => contains(item, p)&&(page!=='home'||item.fixed||p.y>=region.start&&p.y<region.limit));
    if(voyage.editing){voyage.finish(null);return;}
    if (target) { target.action(); draw(); } else draw();
  });
  subscribe('KeyboardInput', event => { if (!stopped && !hidden && page === 'custom' && keyboardOpen) customText = String(event.value || '').slice(0, 5000); });
  subscribe('KeyboardComplete',()=>voyage.finish(null));
  subscribe('KeyboardConfirm', event => { if(voyage.editing)return voyage.finish(event.value); if (stopped || hidden || page !== 'custom' || !keyboardOpen) return; customText = String(event.value || '').slice(0, 5000); keyboardOpen = false; safe(() => sdk.hideKeyboard?.({})); message = '词单已更新，核对后开始。'; draw(); });
  subscribe('Hide', () => { if (stopped) return; hidden = true; voyage.hide(); serial++; busy = false; shareBusy = false; gesture = null; pressed = null; keyboardOpen = false; safe(() => sdk.hideKeyboard?.({})); session.pause(); safe(() => sound?.stop()); });
  subscribe('Show', event => {
    if (stopped) return; hidden = false; voyage.app.show(); gesture = null; pressed = null;
    if (page === 'play') page = 'pause';
    if (page === 'library' && !catalog) message = '教材读取已暂停，点击刷新重试。';
    if (page !== 'pk' && event?.query && Object.keys(event.query).length) acceptInvitation(event.query);
    resize();
  });
  subscribe('WindowResize', resize);
  subscribe('AudioInterruptionBegin', () => safe(() => {sound?.stop();app.host.sound.stop();app.host.sound.fx.stop();}));
  subscribe('ShareAppMessage', mainSharePayload);
  if (sdk.channelEntry?.subscribe) subscriptions.push(sdk.channelEntry.subscribe(() => { if (page === 'channel') draw(); }));
  safe(() => { art = sdk.createImage?.(); if (art) { art.onload = () => draw(); art.onerror = () => {}; art.src = 'assets/ui/island.png'; } });
  resize();
  voyage.load();
  let query = {}; safe(() => { query = sdk.getLaunchOptionsSync?.()?.query || {}; }); acceptInvitation(query); draw();
  return {
    canvas,
    get state() { return { page:page==='home'&&app.page==='prefs'?'settings':page,voyagePage:page==='home'?app.page:null, ...session.state }; },
    getLayout() { return { width, height, originX, top, bottom, page, ...(page==='home'?{voyagePage:app.page,start:region.start,limit:region.limit}:{}), boardScroll, answerScroll, pageScroll, maxPageScroll,
      board: boardArea && { ...boardArea }, tiles: tileTargets.map(tile => ({ ...tile, x: tile.x + originX })),
      targets: hits.map(({ action, ...target }) => target) }; },
    stop() {
      if (stopped) return; stopped = true; hidden = true; serial++; gesture = null; pressed = null;
      voyage.dispose(); session.pause(); safe(() => sdk.hideKeyboard?.({})); pk?.stop(); pk = null;
      subscriptions.splice(0).forEach(unsubscribe => safe(unsubscribe)); safe(() => sound?.destroy()); library.clear();
      if (art) { art.onload = null; art.onerror = null; }
    },
  };
}
