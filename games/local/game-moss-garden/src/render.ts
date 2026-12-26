import { CHAPTERS } from './content.ts';
import { clock, goodsArt, periods, tasks } from './meadow.ts';
import { boardPage, modal, replayPage } from './board.ts';
import { Paint, GOLD, FOAM, MILK } from './paint.ts';
import { otherPage } from './pages.ts';
import type { View } from './view.ts';
export type { View, HitArea } from './view.ts';
export { resultTitle } from './view.ts';

function startLabel(v: View) {
  const number = v.continueLevel.number;
  return (
    (v.hasActive ? '继续' : v.completed[v.continueLevel.id] ? '重玩' : '开始') +
    '第 ' +
    number +
    ' 关'
  );
}
function home(u: Paint) {
  const { v, h } = u,
    w = v.meadow.wallet;
  const top = u.top + 24;
  u.icon('home:profile', '我的足迹', goodsArt(w, '兔子'), 42, top, true);
  const split = u.headerRight < 224 && u.menuRight <= 275;
  const end = split ? 348 : Math.min(347, u.headerRight - 24);
  const help = split ? end - 54 : Math.min(276, end - 54);
  const balance = Math.min(107, split ? u.headerRight - 76 : help - 106);
  const startX = split ? 76 : Math.min(88, help - 32 - balance);
  u.panel(startX, top - 19, balance, 38, 'blue', 20, 'home:balance');
  u.sprite(0, startX + Math.min(23, balance / 4), top, 26);
  u.text(
    w.balance,
    startX + balance - Math.min(38, (balance - 24) / 2),
    top,
    16,
    MILK,
    Math.min(58, balance - 35),
  );
  u.hit('home:balance', '持有 ' + w.balance + ' 星光，查看任务', startX, top - 23, balance, 46);
  u.icon('home:help', '玩法手册', 1, help, top);
  u.icon('home:settings', '设置', 15, end, top);
  const width = Math.min(339, h * 0.43),
    y = Math.max(top + 23, h * 0.095);
  if (!u.image('title', 195 - width / 2, y, width, width / 3))
    u.text('一行一只兔', 195, y + 43, 42, GOLD);
  const start = v.invitationNumber ? '挑战第 ' + v.invitationNumber + ' 关' : startLabel(v);
  const mainY = Math.min(h * 0.66, h - 212),
    buttonH = h < 745 ? 54 : 62;
  const rowY = mainY + buttonH + Math.max(13, (h - 675) * 0.12);
  const barY = rowY + Math.max(62, h * 0.084);
  u.button('home:start', start, 63, mainY, 264, buttonH, 'gold', { size: 22, radius: 31 });
  u.line(296, mainY + buttonH / 2 - 6, 301, mainY + buttonH / 2, '#8a471b', 3);
  u.line(296, mainY + buttonH / 2 + 6, 301, mainY + buttonH / 2, '#8a471b', 3);
  u.button('home:levels', '选关', 18, rowY, 111, 50, 'blue', { icon: 2, aria: '关卡选择' });
  u.button('home:daily', '每日题', 139, rowY, 112, 50, 'blue', { icon: 4 });
  u.button('home:race', '竞速', 261, rowY, 111, 50, 'blue', { icon: 10 });
  const barH = Math.min(82, h - barY - 16);
  u.bar(
    [
      ['home:tasks', '任务', 5],
      ['home:wheel', '转盘', 6],
      ['home:shop', '小铺', 7],
      ['home:bag', '装扮', 9],
      ['home:log', '足迹', 8],
    ],
    barY,
    barH,
  );
  const today = periods(v.now).day;
  if (w.lastSign < today || tasks(w, v.now).some((t) => !t.claimed && t.progress >= t.target))
    u.dot(79, barY + 13, 5, '#ff695d');
  if (w.lastDraw < today) u.dot(148, barY + 13, 5, '#ff695d');
  if (v.invitationNumber) u.toast('收到好友同题邀请 · 独立挑战，不改变主线', mainY - 30);
  else if (v.readOnly || v.notice) u.toast(v.notice || '当前进度仅在本次游玩中有效', mainY - 28);
}
function levels(u: Paint) {
  const { v, h } = u;
  u.header('关卡册');
  const chapter = CHAPTERS[v.levelChapter - 1];
  const top = u.top + Math.max(131, Math.min(145, h * 0.157));
  const start = top + 62;
  const bottom = h - (v.dev ? 221 : 168);
  const step = Math.min(124, (bottom - start) / 3);
  const label = '第 ' + chapter.number + ' 章 · ' + chapter.title;
  u.text(label, 195, top, 23, GOLD, 334);
  u.text(
    '第 ' +
      (chapter.number * 6 - 5) +
      '–' +
      Math.min(1000, chapter.number * 6) +
      ' 关　·　' +
      chapter.size +
      ' × ' +
      chapter.size,
    195,
    top + 33,
    15,
    MILK,
  );
  v.levels.slice((chapter.number - 1) * 6, chapter.number * 6).forEach((l, i) => {
    const ready = v.dev || l.number <= v.unlocked,
      record = v.meadow.best[l.id] ?? v.completed[l.id],
      active = l.id === v.activeLevelId;
    const selected = l.id === v.continueLevel.id;
    const x = 23 + (i % 2) * 179,
      y = start + Math.floor(i / 2) * step,
      height = step - 12;
    const title = '第 ' + l.number + ' 关',
      state = v.dev
        ? '开发试玩'
        : (record ? '已通关' : '') +
          (selected ? ' · 当前' : '') +
          (active ? ' · 可继续' : !record ? (ready ? ' · 可挑战' : '尚未解锁') : '');
    const id = 'level:' + l.id;
    u.panel(x, y, 165, height, selected ? 'gold' : ready ? 'blue' : 'dim', 19, id);
    const color = selected ? '#643321' : ready ? MILK : '#9eb4c4';
    u.text(title, x + 82, y + height * 0.37, Math.min(21, height * 0.29), color, 131);
    const desc = v.dev
      ? '试玩'
      : active
        ? '可继续'
        : record
          ? clock(record.timeMs) + ' · ' + record.hints + ' 提示'
          : ready
            ? '开始挑战'
            : '尚未解锁';
    u.text(desc, x + 82, y + height * 0.71, 13, color, 145);
    if (record) u.sprite(0, x + 18, y + 18, 22);
    if (ready)
      u.hit(
        id,
        title + ' ' + state + (record ? ' · 最佳 ' + clock(record.timeMs) : ''),
        x,
        y,
        165,
        height,
      );
  });
  const by = bottom + 10;
  u.button(
    v.levelChapter > 1 ? 'levels:prev' : '',
    '上一章',
    22,
    by,
    104,
    46,
    v.levelChapter > 1 ? 'blue' : 'dim',
  );
  u.button('levels:jump', v.levelChapter + ' / ' + CHAPTERS.length, 136, by, 118, 46, 'blue', {
    aria: '跳转章节',
  });
  u.button(
    v.levelChapter < CHAPTERS.length ? 'levels:next' : '',
    '下一章',
    264,
    by,
    104,
    46,
    v.levelChapter < CHAPTERS.length ? 'blue' : 'dim',
  );
  u.button('levels:continue', startLabel(v), 64, by + 65, 262, 55, 'gold', {
    size: 19,
    radius: 27,
  });
  if (v.dev) u.button('dev:select', '输入关卡号 · 试玩', 76, by + 129, 238, 44);
}
function jump(u: Paint) {
  const { v, h } = u,
    dev = v.page === 'dev-levels';
  u.header(dev ? '开发试玩' : '跳到章节');
  const y = u.top + 100,
    step = Math.min(80, (h - y - 181) / 4);
  u.text(v.jumpNumber || '—', 195, y, 35, GOLD);
  u.text(
    v.notice || (dev ? '输入 1–1000，不改变正常进度' : '输入 1–167，只能进入已解锁关卡'),
    195,
    y + 39,
    15,
    FOAM,
  );
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'backspace'].forEach((key, i) => {
    u.button(
      'jump:' + key,
      key === 'clear' ? '清空' : key === 'backspace' ? '退格' : key,
      35 + (i % 3) * 110,
      y + 78 + Math.floor(i / 3) * step,
      100,
      step - 12,
      'blue',
      { size: 19 },
    );
  });
  u.button('jump:start', dev ? '开始试玩' : '查看本章', 64, h - 79, 262, 54, 'gold');
}
export function renderGame(ctx: CanvasRenderingContext2D, v: View) {
  const u = new Paint(ctx, v);
  u.bg(v.page === 'home');
  switch (v.page) {
    case 'home':
      home(u);
      break;
    case 'replay':
      replayPage(u);
      break;
    case 'levels':
      levels(u);
      break;
    case 'jump':
    case 'dev-levels':
      jump(u);
      break;
    case 'play':
    case 'result':
    case 'pause':
    case 'hint':
      boardPage(u);
      if (v.page === 'pause') {
        const items: [string, string][] = [['pause:resume', '继续游戏']];
        if (!v.race) items.push(['pause:restart', '重新开始']);
        items.push(['pause:settings', '设置']);
        if (!v.race) items.push(['pause:levels', '关卡选择']);
        items.push(['pause:home', v.race ? '退出竞速' : '回到首页']);
        modal(
          u,
          '休息一下',
          (v.race ? '竞速' : v.daily ? '每日一题' : '第 ' + v.level.number + ' 关') +
            '　·　' +
            clock(v.elapsedMs),
          items,
          8,
          '计时已暂停',
        );
      }
      if (v.page === 'hint')
        modal(
          u,
          '再帮我一步',
          '完整观看视频，放好一只兔或纠正一格。',
          [
            [v.hintBusy ? '' : 'hint:watch', v.hintBusy ? '正在准备视频…' : '观看视频获得提示'],
            ['hint:cancel', '继续自己想'],
          ],
          7,
          '仅限本局一次操作，可随时取消。',
        );
      break;
    default:
      otherPage(u);
  }
  if (
    v.guide &&
    !['home', 'play', 'result', 'pause', 'hint', 'handoff'].includes(v.page) &&
    !v.notice
  ) {
    const y = u.top + 86;
    u.box(15, y - 23, 360, 46, 20, '#081f3d', '#ebc778', 1.4);
    u.text(v.guide, 28, y, 13, GOLD, 269, 'left');
    u.text('跳过', 337, y, 14, MILK, 43);
    u.hit('guide:skip', '跳过当前指引', 305, y - 23, 66, 46);
  }
  if (v.pulse?.kind === 'page' && !v.reduced && v.meadow.transition !== 2) {
    const shimmer = v.meadow.transition === 1;
    const remain = Math.min(1, 1 - (v.now - v.pulse.start) / (shimmer ? 300 : 190));
    if (remain > 0) {
      ctx.save();
      ctx.globalAlpha = remain * 0.28;
      u.box(0, 0, 390, u.h, 0, '#101c41');
      if (shimmer) {
        ctx.globalAlpha = remain;
        for (let i = 0; i < 11; i++)
          u.sprite(0, 19 + 35 * i, u.h * (1 - remain) + Math.sin(i) * 58, 16 + 12 * remain);
      }
      ctx.restore();
    }
  }
  return u.end();
}
