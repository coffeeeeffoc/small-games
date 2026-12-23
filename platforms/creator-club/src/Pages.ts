import type { Club } from './Club';
import {
  Action,
  area,
  cards,
  caption,
  drawer,
  header,
  list,
  overlays,
  pager,
  row,
  screen,
} from './Layout';
import { clamp, cut } from './Paint';
import { home } from './Home';
import { tapPanel } from './Tap';
import { drawShop, drawTasks, drawWheel, showGoods } from './Shop';
import { social, room, rooms, ranking, rank } from './Social';
export { rank } from './Social';

export function open(c: Club, page: string, tab = '', detail?: any) {
  if (['friends', 'mail', 'chat', 'rank'].includes(page) && !c.net.require()) return;
  if ((page === 'levels' || page === 'setup') && c.net.active) {
    if (c.online) c.go('play');
    else {
      c.go('room');
      c.toast('请先退出当前房间');
    }
    return;
  }
  if (!['home', 'pause', 'room', 'result'].includes(c.page) && c.page !== page) {
    c.history.push({
      page: c.page,
      tab: c.tab,
      index: c.index,
      peer: c.net.peer,
      selected: c.selected,
      mode: c.mode,
      level: c.level,
    });
    if (c.history.length > 24) c.history.shift();
  } else if (['home', 'pause', 'room', 'result'].includes(c.page)) {
    c.history = [];
    c.origin = c.page;
  }
  if (page === 'levels') {
    const item = c.g.modes.find((m) => m.id === (tab || c.data.last.mode)) || c.g.modes[0];
    c.mode = item.id;
    c.level = clamp(c.data.last.mode === item.id ? c.data.last.level || 1 : 1, 1, item.count);
  }
  if (page === 'friends') tab = tab || '在线';
  if (page === 'mail') tab = tab || '公告';
  if (page === 'shop' || page === 'bag') tab = tab || '全部';
  if (page === 'member' || (page === 'chat' && tab === '私信')) c.net.peer = detail || c.net.peer;
  if (page === 'chat' && tab !== '私信') c.net.peer = null;
  c.selected = detail ?? null;
  if (page === 'rooms') c.origin = c.page === 'room' ? 'room' : 'home';
  c.go(page, tab);
  if (page === 'levels') c.index = Math.floor((c.level - 1) / pageSize(c));
}
export function back(c: Club) {
  if (c.pendingEntry) return c.hidePrompt();
  if (c.menu) {
    c.menu = null;
    c.refresh();
    return;
  }
  if (c.page === 'pause') {
    c.go('play', '', true);
    return;
  }
  if (c.page === 'room') {
    if (c.net.active)
      c.confirm(
        c.net.room.quickMatch ? '取消匹配' : '退出好友房',
        '退出后房间会关闭。',
        '确定退出',
        () => void c.net.operation('leave'),
      );
    else c.net.closeRoom();
    return;
  }
  if (c.page === 'result') {
    c.home();
    return;
  }
  if (c.page === 'item') {
    c.selected = null;
  }
  const prev = c.history.pop();
  if (prev) {
    c.selected = prev.selected ?? null;
    c.net.peer = prev.peer ?? null;
    if (prev.mode) {
      c.mode = prev.mode;
      c.level = prev.level;
    }
    c.go(prev.page, prev.tab, true);
    c.index = prev.index;
    return;
  }
  if (c.origin === 'pause' && c.net.room && !c.online) c.origin = 'home';
  c.go(c.origin === 'room' && !c.net.room ? 'home' : c.origin || 'home', '', true);
}
function pageSize(c: Club) {
  const v = c.v;
  if (v.ink) return v.wide ? 4 : Math.min(8, Math.max(4, Math.floor((v.h - 198) / 63)));
  return (v.wide ? 8 : 4) * clamp(Math.floor((v.h - (v.wide ? 211 : 238)) / 67), 2, v.wide ? 4 : 6);
}
function levels(c: Club) {
  const v = c.v,
    { t, wide } = v,
    g = c.g;
  const b = header(c, v.style === 'yard' ? '残局挑战' : '关卡挑战', 12, [
    v.style === 'yard' ? '选棋' : '玩法',
    () => c.open('setup'),
    'accent',
  ]);
  const modes = g.modes,
    m = modes.find((a) => a.id === c.mode) || modes[0];
  let y = b.y;
  if (modes.length > 1) {
    row(
      v,
      b,
      y,
      modes.map((o) => [
        o.name,
        () => {
          c.mode = o.id;
          c.level = 1;
          c.index = 0;
          c.refresh();
        },
        o === m ? 'hot' : 'quiet',
      ]),
      46,
      6,
      15,
    );
    y += 51;
  }
  const items = Array.from({ length: m.count }, (_, i) => i + 1);
  const done = items.filter((i) => g.stars(m.id, i) > 0).length;
  v.text(m.title || m.name, b.x, y + 13, 17, t.ink, b.w * 0.65, true, 'left');
  v.text(done + ' / ' + m.count, b.x + b.w, y + 13, 16, t.sub, b.w * 0.31, true, 'right');
  y += 32;
  if (!wide) {
    v.box(b.x, y, b.w, 7, t.line, 4);
    if (done) v.box(b.x, y, (b.w * done) / m.count, 7, t.accent, 4);
    v.text(m.hint, b.x, y + 26, 14, t.sub, b.w, false, 'left');
    y += 48;
  }
  const size = pageSize(c);
  pager(c, b, items.length, size);
  const grid = area(b.x, y, b.w, b.bottom - y - (m.count > size ? 54 : 0));
  if (v.street && m.id === 'quick' && 'previewLevel' in g && typeof g.previewLevel === 'function') {
    const previewLevel = g.previewLevel.bind(g);
    cards(v, grid, m.count, wide ? 3 : 1, (box, i) => previewLevel(box, i + 1), wide ? 12 : 10);
    return;
  }
  const slice = items.slice(c.index * size, (c.index + 1) * size);
  cards(
    v,
    grid,
    Math.min(m.count, size),
    v.ink ? (wide ? 2 : 1) : wide ? 8 : 4,
    (box, i) => {
      const level = slice[i];
      if (!level) return;
      const unlocked = c.trial || g.unlocked(m.id, level),
        stars = g.stars(m.id, level);
      const { x, y, w, h, cx } = box,
        cy = y + h / 2;
      const active = level === c.level;
      if (v.controls?.level) v.controls.level(box, level, unlocked, stars);
      else {
        v.box(x, y + 3, w, h - 3, t.line, v.radius);
        v.box(
          x,
          y,
          w,
          h - 3,
          active ? t.hot : unlocked ? t.card : t.soft,
          v.radius,
          active ? t.edge : t.line,
          active ? 2.3 : 1.3,
        );
        if (v.ink) {
          v.image(unlocked ? 2 : 14, x + 27, cy, 39);
          if (unlocked) v.text(level, x + 27, cy, 17, '#FFEFBE', 31, true, 'center', '#17372D');
          v.text(
            g.levelName(m.id, level),
            x + 54,
            cy - 2,
            17,
            active ? t.action : t.ink,
            w - 117,
            true,
            'left',
          );
        } else if (!unlocked) {
          v.text(level, cx - 9, cy - 1, 18, t.sub, w - 26, true);
          v.image(14, cx + 14, cy - 2, Math.min(24, w * 0.35, h * 0.58));
        } else v.text(level, cx, cy - (stars ? 9 : 2), 22, active ? t.action : t.ink, w - 6, true);
        if (stars) {
          const count = v.ink || v.style === 'yard' ? 2 : 3;
          for (let j = 0; j < count; j++)
            v.image(
              12,
              (v.ink ? x + w - 31 : cx) + (j - (count - 1) / 2) * 16,
              v.ink ? cy : cy + 12,
              17,
              17,
              j < stars ? '#FFFFFF' : '#81919EA4',
            );
        }
      }
      v.hit('关卡' + level, x, y, w, h, () => {
        if (unlocked) g.start(m.id, level);
        else c.toast('先完成前面的关卡');
      });
    },
    wide ? 8 : 10,
  );
}
function settings(c: Club) {
  const v = c.v,
    t = v.t;
  const b = header(c, '设置', 10, ['玩法帮助', () => c.open('help')]);
  const wide = v.wide,
    room = b.h - 38;
  const keys = ['sound', 'vibrate', 'reduced', 'highContrast'] as const;
  const yard = v.style === 'yard';
  const titles = yard
    ? ['声音总开关', '点击振动', '减少动画', '高对比度']
    : ['音效', '触感反馈', '减弱动态', '高对比度'];
  const toggles = wide
    ? area(b.x, b.y, b.w * 0.41, Math.min(286, room))
    : area(b.x, b.y, b.w, Math.min(room * 0.48, 298));
  const rows = toggles.h >= 198 ? 4 : 2;
  const cols = 4 / rows;
  cards(
    v,
    toggles,
    4,
    cols,
    (box, i) => {
      const key = keys[i],
        value = !!c.data[key];
      const { x, y, w, h } = box,
        cy = y + h / 2;
      const icon = w > 248 ? 37 : 0;
      v.box(x, y, w, h, v.pressed === key ? t.soft : t.card, v.radius, t.line, 1.4);
      if (icon)
        v.image(
          yard ? ['speaker', 'vibrate', 'snail', 'contrast'][i] : [10, 20, 31, 12][i],
          x + 25,
          cy,
          icon,
        );
      const width = w < 153 ? 42 : 56,
        tx = x + w - width - 10;
      v.text(titles[i], x + 12 + icon, cy, 17, t.ink, tx - x - icon - 17, true, 'left');
      v.box(tx, cy - 13, width, 26, value ? t.accent : t.sub, 13);
      v.dot(tx + (value ? width - 13 : 13), cy, 10, value ? t.accentInk : t.card);
      if (width > 48)
        v.text(
          value ? '开' : '关',
          tx + (value ? 16 : width - 16),
          cy,
          14,
          value ? t.accentInk : t.card,
          19,
          true,
        );
      v.hit(key, x, y, w, h, () => {
        c.data[key] = !value;
        c.save.write();
        if (key === 'sound') c.sound('good');
        if (key === 'vibrate' && !value) c.pulse(tx, cy, true);
        c.refresh();
      });
    },
    7,
  );
  const options = wide
    ? area(b.x + b.w * 0.43, b.y, b.w * 0.57, toggles.h)
    : area(b.x, toggles.bottom + 12, b.w, room - toggles.h - 12);
  const choices: Action[] = [];
  if (v.style === 'yard') {
    choices.push([
      '音乐 · ' + (c.data.options.music === false ? '关' : '开'),
      () => {
        c.data.options.music = c.data.options.music === false;
        c.save.write();
        c.refresh();
      },
    ]);
  }
  for (const slot of v.style === 'yard'
    ? ['主题', '棋盘', '皮肤', '特效']
    : ['主题', '主题色', '转场', '皮肤', '特效']) {
    const good = c.net.goods.find((item) => item.id === c.equip[slot]);
    choices.push([
      (yard && slot === '皮肤' ? '棋子' : slot) + ' · ' + (good?.name || '默认'),
      () => showGoods(c, slot),
      'light',
      -1,
      slot,
    ]);
  }
  choices.push(
    c.dev
      ? ['开发工具', () => c.open('dev'), 'quiet', 10]
      : ['我的背包', () => c.open('bag'), 'accent', 13],
  );
  const height = Math.min(options.h, wide ? 208 : 228);
  const remaining = options.h - height;
  if (remaining > 55) {
    v.image(
      yard ? 'sun' : 26,
      options.x + 31,
      options.y + remaining * 0.49,
      Math.min(52, remaining - 5),
    );
    v.text(
      '界面与装扮',
      options.x + 71,
      options.y + remaining * 0.44,
      18,
      t.ink,
      options.w - 159,
      true,
      'left',
    );
    v.button(
      '去商城',
      '商城',
      options.x + options.w - 84,
      options.y + remaining * 0.46 - 23,
      84,
      47,
      () => c.open('shop'),
      'accent',
      7,
      15,
    );
  }
  cards(
    v,
    area(options.x, options.bottom - height, options.w, height),
    choices.length,
    2,
    (box, i) => {
      const [label, fn, kind, icon, id] = choices[i];
      v.button(id || label, label, box.x, box.y, box.w, box.h, fn, kind, icon, 16);
    },
    8,
  );
  caption(
    v,
    b,
    b.bottom - 14,
    c.g.title + '  ·  __CREATOR_PROJECT_VERSION__    ' + (c.net.enabled ? '联网版' : '离线版'),
    14,
  );
}
function dev(c: Club) {
  const v = c.v,
    b = header(c, '开发工具', 10, ['返回首页', () => c.home()]);
  if (!c.dev) return;
  if (c.tab === '日志' || c.tab === '请求') {
    const lines = c.tab === '日志' ? c.debug.consoleLines : c.debug.requests;
    list(
      c,
      b,
      lines,
      '还没有记录',
      (line, box) => v.paragraph(String(line), box.x + 9, box.y + 14, box.w - 18, 13, 2),
      52,
    );
    return;
  }
  v.text('试用可选全关卡与装扮，退出即恢复正式进度。', b.cx, b.y + 12, 15, v.t.sub, b.w);
  const options: Action[] = [
    [
      c.trial ? '退出试用' : '开启试用',
      () => {
        if (c.net.active || c.origin === 'pause') {
          c.toast('请退出当前对局');
          return;
        }
        c.trial = !c.trial;
        c.outfit = {};
        c.toast(c.trial ? '已开启试用' : '已恢复正常模式');
        c.refresh();
      },
      'hot',
    ],
    ['查看关卡', () => c.open('levels')],
    ['装扮试穿', () => c.open('shop')],
    [
      '运行日志',
      () => {
        c.history.push({ page: 'dev', tab: '', index: 0 });
        c.go('dev', '日志');
      },
    ],
    [
      '接口请求',
      () => {
        c.history.push({ page: 'dev', tab: '', index: 0 });
        c.go('dev', '请求');
      },
    ],
    ['连接检查', () => void c.net.refresh(true)],
  ];
  const room = area(b.x, b.y + 37, b.w, Math.min(b.h - 68, v.wide ? 138 : 238));
  cards(
    v,
    room,
    options.length,
    v.wide ? 3 : 2,
    (box, i) => row(v, box, box.y, [options[i]], box.h),
    8,
  );
  caption(
    v,
    b,
    b.bottom - 12,
    (c.net.connected ? '已连接' : '未连接') +
      '  ·  ' +
      Math.round(v.w) +
      ' × ' +
      Math.round(v.h) +
      '  ·  ' +
      (c.save.failed ? '存档不可用' : '本地保存'),
    14,
  );
}
function help(c: Club) {
  const b = header(
    c,
    '玩法说明',
    12,
    c.v.style === 'yard' && c.origin === 'home'
      ? [
          '重开引导',
          () => {
            c.data.helpSeen = {};
            c.save.write();
            c.toast('下次进入各页时显示引导');
          },
        ]
      : [
          c.net.active ? '回到对局' : c.origin === 'pause' ? '继续游戏' : '开始游戏',
          () => {
            if (c.net.active) c.go(c.online ? 'play' : 'room');
            else if (c.origin === 'pause') c.go('play');
            else c.g.primary();
          },
          'hot',
        ],
  );
  const v = c.v;
  list(
    c,
    b,
    c.g.help,
    '暂无说明',
    ([name, text], box) => {
      v.text(name, box.x + 13, box.y + 17, 16, v.t.ink, box.w - 26, true, 'left');
      v.paragraph(text, box.x + 13, box.y + 42, box.w - 26, 14, 3, v.t.sub);
    },
    103,
  );
}

function stopPanel(c: Club) {
  const v = c.v,
    online = c.online;
  const b = drawer(c, online ? '对局菜单' : '已暂停', 360, online ? 311 : 338);
  const parts: Action[][] = [
    [['继续游戏', () => c.go('play'), 'hot']],
    [
      ['玩法帮助', () => c.open('help')],
      ['设置', () => c.open('settings')],
    ],
  ];
  if (online) {
    v.text('在线对局会继续计时', b.cx, b.y + 8, 15, v.t.bad, b.w, true);
    parts.push([['退出房间', () => c.home()]]);
  } else {
    parts.push([
      ['重新开始', () => c.g.restart(), 'accent'],
      ['返回首页', () => c.home()],
    ]);
    const last: Action[] = [];
    if (c.g.canUndo?.())
      last.push([
        '撤销一步',
        () => {
          c.go('play');
          c.g.undo();
        },
      ]);
    if (c.challenge()) last.push(['分享关卡', () => c.shareChallenge(), 'light', 9]);
    if (last.length) parts.push(last);
  }
  const offset = online ? 28 : 0;
  const gap = (b.h - offset) / parts.length;
  parts.forEach((items, i) =>
    row(v, b, b.y + offset + gap * i + Math.max(0, gap - 62) / 2, items, Math.min(gap - 5, 57)),
  );
}
function finish(c: Club) {
  const v = c.v,
    { t } = v,
    n = c.net,
    result = c.result || {};
  const actions: Action[][] = [];
  if (n.room) {
    actions.push([
      [
        n.room.quickMatch ? '再匹配' : '再来一局',
        () => {
          if (n.room.quickMatch) void n.match();
          else void n.operation('rematch');
        },
        'hot',
      ],
    ]);
    actions.push([
      ['退出房间', () => n.closeRoom()],
      ['排行榜', () => c.open('rank')],
    ]);
  } else {
    const next = c.g.canNext();
    actions.push([
      next ? ['下一关', () => c.g.next(), 'hot'] : ['再来一局', () => c.g.restart(), 'hot'],
    ]);
    const extra: Action[] = [];
    if (c.g.after?.()) extra.push(c.g.after());
    if (c.challenge()) extra.push(['分享关卡', () => c.shareChallenge(), 'light', 9]);
    if (extra.length) actions.push(extra);
    actions.push([
      [next ? '重玩' : '关卡挑战', () => (next ? c.g.restart() : c.open('levels'))],
      ['返回首页', () => c.home()],
    ]);
  }

  const wide = v.wide;
  const b = drawer(
    c,
    result.title || '本局结束',
    wide ? 631 : 407,
    wide ? 354 : actions.length === 3 ? 530 : 480,
  );
  const step = Math.min(wide ? 64 : 63, wide ? b.h / actions.length : (b.h - 151) / actions.length);
  const buttons = wide
    ? area(
        b.x + b.w * 0.49,
        b.y + (b.h - step * actions.length) / 2,
        b.w * 0.51,
        step * actions.length,
      )
    : area(b.x, b.bottom - step * actions.length, b.w, step * actions.length);
  const summary = wide ? area(b.x, b.y, b.w * 0.46, b.h) : area(b.x, b.y, b.w, buttons.y - b.y - 5);
  const detail = result.detail || '';
  const lines = Math.min(2, Math.max(1, Math.ceil((detail.length * 16.4) / summary.w)));
  const history =
    result.record ||
    (!c.trial && n.room?.results?.some((row) => row.playerId === n.owner && row.rated)
      ? '双方完成有效对局，计入积分榜'
      : '');
  const h = summary.h - (history ? 31 : 0) - lines * 23 - 12;
  const size = Math.min(h * 0.97, 137);
  const cy = summary.y + h / 2;
  const stars = result.stars || 0;
  const bg = result.won ? t.soft : t.card;
  v.box(summary.x, summary.y, summary.w, summary.h - 3, bg, v.radius, t.line, 1.5);
  if (stars && summary.w > 219 && h > 66) {
    const artSize = Math.min(size, summary.w * 0.45);
    if (c.g.drawResultActor) c.g.drawResultActor(summary.x + summary.w * 0.235, cy, artSize);
    else
      v.image(
        18,
        summary.x + summary.w * 0.235,
        cy,
        artSize,
        Math.min(h, artSize * (v.ink ? 1.12 : 1.04)),
      );
    const sw = Math.min(47, summary.w * 0.154);
    const x = summary.x + summary.w * 0.71;
    for (let i = 0; i < stars; i++)
      v.image(
        12,
        x + (i - (stars - 1) / 2) * sw,
        cy - 10 + (stars === 3 && i === 1 ? -7 : 0),
        sw * 1.04,
      );
    v.text('第 ' + c.level + ' 关', x, cy + sw * 0.59, 16, t.ink, summary.w * 0.48, true);
  } else {
    if (c.g.drawResultActor) c.g.drawResultActor(summary.cx, cy, size);
    else v.image(result.won ? 18 : 19, summary.cx, cy, size, size * (v.ink ? 1.06 : 1));
  }
  v.paragraph(detail, summary.cx, summary.y + h + 9, summary.w - 14, 16, 2, t.ink, true);
  if (history) v.text(history, summary.cx, summary.bottom - 20, 14, t.sub, summary.w - 12, true);
  actions.forEach((a, i) => row(v, buttons, buttons.y + i * step + 2, a, Math.min(57, step - 5)));
}
export function render(c: Club) {
  const v = c.v,
    page = c.page;
  if (c.g.renderPage?.()) {
    overlays(c);
    return;
  }
  if (page === 'home') home(c);
  else if (['play', 'celebrate', 'result', 'pause', 'emotes'].includes(page)) {
    if (v.frames.scene) screen(c);
    c.g.draw();
    if (page === 'celebrate') v.hits = [];
    if (page === 'result') finish(c);
    if (page === 'pause') stopPanel(c);
    if (page === 'emotes') {
      const b = drawer(c, '对局表情', 354, 224);
      row(
        v,
        b,
        b.y + 8,
        ['你好', '接招', '漂亮'].map((a, i) => [
          a,
          () => {
            if (i && !c.net.owns('tea-stickers')) {
              c.toast('表情包可在商城获得');
              return;
            }
            void c.net.emotes(['hello', 'taunt', 'praise'][i]);
            c.go('play');
          },
          i && !c.net.owns('tea-stickers') ? 'quiet' : 'accent',
          i && !c.net.owns('tea-stickers') ? 14 : 20 + i,
        ]),
        56,
      );
      row(v, b, b.bottom - 48, [['收起', () => c.go('play')]]);
    }
  } else {
    screen(c);
    switch (page) {
      case 'levels':
        levels(c);
        break;
      case 'setup':
        c.g.setup();
        break;
      case 'create':
      case 'rooms':
        rooms(c);
        break;
      case 'room':
        room(c);
        break;
      case 'settings':
        settings(c);
        break;
      case 'tap':
        tapPanel(c);
        break;
      case 'dev':
        dev(c);
        break;
      case 'help':
        help(c);
        break;
      case 'shop':
      case 'bag':
      case 'item':
        drawShop(c);
        break;
      case 'rank':
        ranking(c);
        break;
      case 'tasks':
        drawTasks(c);
        break;
      case 'wheel':
        drawWheel(c);
        break;
      default:
        social(c);
    }
  }
  c.g.showHints?.();
  overlays(c);
}
