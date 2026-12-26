import { Paint, ink, light, muted } from './Paint.js';
                                                

export function tabs(p       , g           , items          , y        , icons           = []) {
  const w = 328 / items.length;
  items.forEach((label, i) => {
    const x = 31 + w * i;
    p.button(
      'tab:' + i,
      label,
      x + 2,
      y,
      w - 5,
      44,
      g.page.tab === i ? 'gold' : 'blue',
      icons[i] ?? null,
      16,
    );
  });
}
export function pager(p       , page     , total        , y        , center = 195, side = 71) {
  if (total <= 1) {
    page.index = 0;
    return 0;
  }
  const i = (page.index = Math.min(page.index, total - 1));
  p.text(i + 1 + ' / ' + total, center, y, 16, ink, side * 2 - 49);
  if (i > 0) p.roundButton('page:' + (i - 1), '上一页', 'left', center - side, y, 44);
  if (i + 1 < total) p.roundButton('page:' + (i + 1), '下一页', 'right', center + side, y, 44);
  return i;
}
export function empty(p       , y        , title        , note        , icon = 6) {
  p.icon(icon, 195, y - 54, 84);
  p.text(title, 195, y + 15, 22, ink);
  p.paragraph(note, 195, y + 51, 265, 15, 23, 4);
}
export function heading(
  p       ,
  g           ,
  title        ,
  icon        ,
  caption        ,
  refresh = false,
) {
  p.roundButton('back', '返回', 'back', 38, 38, 48);
  const w = Math.min(210, Math.max(180, title.length * 25 + 48));
  const split = g.hud.headerRight < 202 && g.hud.menuRight < 315;
  const right = (split ? 380 : g.hud.headerRight) - 28;
  if (split)
    p.outlined(title, (g.hud.menuRight + right - 29) / 2, 38, 16, right - 30 - g.hud.menuRight);
  else p.crest(title, (right + 38) / 2, 45, Math.min(w, right - 104), 23);
  if (refresh && g.harbor.online) p.roundButton('refresh', '刷新', 'refresh', right, 38, 46);
  else if (g.screen !== 'help' && g.screen !== 'settings')
    p.roundButton('show-help', '玩法说明', 'help', right, 38, 46);

  const tip = g.page.loading ? '正在获取最新记录…' : g.page.error || g.guide || caption;
  if (tip) {
    p.box(24, 79, 342, 34, 16, 'rgba(9,39,61,.94)', '#f2c891', 1.45);
    p.text(tip, g.guide ? 183 : 195, 95, 14, g.guide ? '#fff6ab' : light, g.guide ? 289 : 322);
    if (g.guide) {
      p.hit('hint', '收起提示', 320, 74, 46, 44);
      p.glyph('cross', 344, 96, 15);
    }
  }
}
export function coins(p       , g           , x        , y        , w = 120) {
  p.bevel(x, y, w, 37, 'navy', 18);
  if (w < 86) {
    p.icon(8, x + 12, y + 18, 26);
    p.outlined(g.harbor.wallet.balance, x + w / 2 + 10, y + 18, 16, Math.max(18, w - 25));
    p.hit('earn', '金币 · 去领任务奖励', x, y - 3, w, 44);
    return;
  }
  p.icon(8, x + 15, y + 18, 42);
  p.outlined(g.harbor.wallet.balance, x + w * 0.5 + 2, y + 18, 19, Math.max(26, w - 65));
  p.circle(x + w - 18, y + 18, 13, '#215374', '#f3ca7c', 1.37);
  p.glyph('plus', x + w - 18, y + 18, 18);
  p.hit('earn', '金币 · 去领任务奖励', x, y - 3, w, 44);
}
export function accent(p       , s        , x        , y        , size        , width        ) {
  p.text(s, x, y + 1.52, size, '#ffe295', width);
  p.text(s, x, y, size, '#672a0e', width);
}
export function stars(p       , count        , x        , y        , size = 25) {
  for (let i = 0; i < 3; i++) {
    const c = p.c;
    c.save();
    c.translate(x + (i - 1) * size * 0.97, y + (i === 1 ? -size * 0.17 : 0));
    c.rotate((i - 1) * 0.18);
    if (i >= count) c.globalAlpha *= 0.26;
    p.icon(11, 0, 0, i === 1 ? size * 1.16 : size);
    c.restore();
  }
}
export function onlineOnly(p       , g           , title        ) {
  const h = g.harbor;
  if (h.online) return false;
  const y = Math.min(445, p.h * 0.53);
  empty(
    p,
    y,
    h.connecting ? '正在连接晴港' : h.configured ? '连接晴港' : '本机游玩中',
    h.fault ||
      (h.configured
        ? '联网后可查看' + title + '。本机和在线进度分别保存。'
        : '此版本未启用联网。可继续追捕、练习和同机竞速。'),
    3,
  );
  if (h.configured && !h.connecting)
    p.button('connect', '重新连接', 93, y + 132, 204, 48, 'gold', 'refresh');
  return true;
}
export function cover(p       , frame        , x        , y        , w        , h        ) {
  p.box(x - 3, y - 3, w + 6, h + 7, 12, '#fff8e6', '#be8f50', 1.32);
  p.image('panels', frame, x, y, w, h, 8, true, 0.5, 0.35);
}
export function clock(ms        ) {
  return ms ? (ms / 1000).toFixed(2) + ' 秒' : '—';
}
export function plain(p       , value        , y        , size = 15) {
  p.text(value, 195, y, size, muted, 306);
}
