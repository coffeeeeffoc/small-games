import type { Club } from './Club';
import { area, avatar, badge, row, screen } from './Layout';
import { clamp, cut } from './Paint';

function account(c: Club) {
  const v = c.v,
    { w, t, street, wide } = v,
    n = c.net;
  const x = wide ? 14 : 16;
  const row = v.fitHeader(x, wide ? 6 : 13, w - 11 - x, 52, 206);
  const y = row.y + 2,
    free = x + row.width;
  const compact = w < 357 || free < w - 11,
    cardW = compact ? Math.min(110, Math.max(48, free - x - 179)) : 137;
  const channel = c.trial
    ? '开发试用'
    : n.connected
      ? n.lobby.onlineCount + ' 人在线'
      : n.enabled
        ? '点击重连'
        : '离线游玩';
  v.panel(x, y, cardW, 47, t.card, v.ink ? 7 : 22);
  avatar(c, x + 23, y + 23, 47);
  if (cardW > 73) {
    v.text(cut(n.name, 7), x + 49, y + 14, 15, t.ink, cardW - 53, true, 'left');
    v.dot(x + 54, y + 33, 3.4, n.connected ? '#17C47C' : '#DA8A40');
    v.text(channel, x + 62, y + 33, 12, t.sub, cardW - 66, false, 'left');
  }
  v.hit('个人资料', x - 1, y - 2, cardW + 4, 52, () => {
    if (!n.connected && n.enabled && !c.trial) {
      n.require();
      return;
    }
    c.open('profile');
  });
  const coinX = x + cardW + 10,
    coinW = compact ? Math.min(72, free - coinX - 95) : 88;
  v.panel(coinX, y + 4, coinW, 38, t.card, 19);
  v.image(8, coinX + 15, y + 22, 36);
  v.text(n.balance, coinX + coinW * 0.5 + 12, y + 23, 16, t.ink, coinW - 31, true);
  v.hit('每日任务', coinX, y, coinW, 47, () => c.open('tasks'));
  const right = wide && street ? Math.min(w * 0.54, coinX + coinW + 118, free) : free;
  const unread =
    n.lobby.announcements.some((a) => !c.data.read[n.owner + '/' + a.id]) ||
    n.lobby.inbox.some((m) => m.recipientId === n.owner && !c.data.read[n.owner + '/m/' + m.id]);
  const local = !n.enabled || c.trial;
  for (const [i, label] of [local ? '帮助' : '信箱', '设置'].entries()) {
    const bx = right - 23 - (1 - i) * (compact ? 45 : 53);
    badge(v, bx, y + 23, 41, i ? 10 : local ? 12 : 9);
    v.hit(label, bx - 22, y, 44, 48, () =>
      c.open(i ? 'settings' : local ? 'help' : 'mail', i || local ? '' : '公告'),
    );
    if (!i && !local && unread) v.dot(bx + 13, y + 7, 6, '#FB604B', '#FFF4C9', 1.4);
  }
}
function dock(c: Club, x: number, y: number, w: number, h: number) {
  const v = c.v,
    { t } = v;
  const links =
    !c.net.enabled || c.trial
      ? ([
          ['任务', 24, 'tasks'],
          ['玩法', 0, 'setup'],
          ['商城', 7, 'shop'],
          ['背包', 13, 'bag'],
          ['转盘', 11, 'wheel'],
        ] as const)
      : ([
          ['好友', 5, 'friends'],
          ['排行', 6, 'rank'],
          ['商城', 7, 'shop'],
          ['背包', 13, 'bag'],
          ['转盘', 11, 'wheel'],
        ] as const);
  v.panel(x, y, w, h, t.panel, Math.min(23, v.radius + 5));
  const item = (w - 8) / links.length,
    sz = Math.min(h - 17, item * 0.84, 57);
  links.forEach(([label, icon, page], i) => {
    const cx = x + 4 + item * (i + 0.5);
    if (i) v.line(cx - item * 0.5, y + h * 0.2, cx - item * 0.5, y + h * 0.79, t.line, 1);
    v.image(icon, cx, y + h * 0.39, sz);
    v.text(label, cx, y + h * 0.81, 15, t.ink, item - 5, true);
    v.hit(label, cx - item * 0.5, y, item, h, () => c.open(page));
    if (
      (page === 'friends' && c.net.lobby.incoming.length) ||
      (page === 'wheel' && c.net.wallet.lastDraw !== c.net.day)
    )
      v.dot(cx + sz * 0.34, y + 8, 5.1, '#F54D34', '#FFF2C2', 1.5);
  });
}
export function home(c: Club) {
  const v = c.v,
    { w, h, t, wide, street, ink } = v,
    n = c.net;
  screen(c, true);
  const local = !n.enabled || c.trial;
  const mail =
    !local &&
    n.lobby.inbox.find((m) => m.recipientId === n.owner && !c.data.read[n.owner + '/m/' + m.id]);
  account(c);
  const landscape = wide && street;
  let primary = landscape
    ? area(w * 0.594, h * 0.463, w * 0.373, h * 0.342)
    : wide
      ? area(w * 0.038, h * 0.479, w * 0.45, h * 0.43)
      : area(w * 0.083, h * 0.655, w * 0.834, h * 0.207);
  if (!wide && street) primary = area(w * 0.077, h * 0.52, w * 0.846, h * 0.28);
  const ph = landscape ? clamp(h * 0.164, 49, 76) : clamp(h * 0.081, 53, 73);
  const sh = landscape ? clamp(h * 0.136, 46, 59) : clamp(h * 0.063, 47, 59);
  const dh = wide ? clamp(h * 0.165, 52, 80) : clamp(h * 0.095, 62, 87);
  const bottom = h - (wide ? 10 : Math.max(13, 0.023 * h)) - dh;
  if (!wide || !street) primary.y = Math.min(primary.y, bottom - sh - ph - 14);
  const resume = n.active || (!c.trial && n.recover);
  const verb = resume ? '返回房间' : c.g.mainLabel();
  const onStart = () => {
    if (n.active) c.go(c.online ? 'play' : 'room');
    else if (resume) n.resume();
    else c.g.primary();
  };
  const aw = primary.w * (landscape ? 0.94 : ink ? 0.85 : 0.88);
  v.button(
    '开始',
    verb,
    primary.cx - aw / 2,
    primary.y,
    aw,
    ph,
    onStart,
    'hot',
    -1,
    wide ? 26 : 27,
  );
  if (!street && aw > 210) {
    for (const side of [-1, 1]) {
      const x = primary.cx + side * (aw * 0.5 - 24),
        y = primary.y + ph / 2 - 2;
      if (ink) v.path([x - 6, y, x, y - 6, x + 6, y, x, y + 6], '', '#EEC47E', 1.5);
      else v.image(12, x, y, 25);
    }
  }
  row(
    v,
    primary,
    primary.y + ph + 9,
    [
      ['关卡挑战', () => c.open('levels'), 'light'],
      [
        local ? '本地对战' : '对局大厅',
        () => c.open(local ? 'setup' : 'rooms'),
        ink ? 'accent' : street ? 'accent' : 'quiet',
      ],
    ],
    sh,
    10,
    18,
  );
  if (wide) {
    const dockW = landscape ? Math.min(409, w * 0.54) : Math.min(410, w * 0.46);
    dock(c, landscape ? 16 : primary.cx - dockW / 2, bottom, dockW, dh);
    if (street) {
      const shortcut = area(primary.x, 0, primary.w, 47);
      row(
        v,
        shortcut,
        Math.max(primary.y + ph + sh + 14, bottom + (dh - 46) / 2),
        local
          ? [
              ['玩法说明', () => c.open('help')],
              ['个人资料', () => c.open('profile'), 'quiet'],
            ]
          : [
              ['消息大厅', () => c.open('chat')],
              ['玩法', () => c.open('setup'), 'quiet'],
            ],
        45,
        8,
        15,
      );
    }
  } else {
    dock(c, 14, bottom, w - 28, dh);
    const base = street
      ? Math.min(h * 0.5, Math.max(91 + w * 0.54, h * 0.444))
      : Math.max(120, h * (ink ? 0.45 : 0.285));
    const notice = !local && n.lobby.announcements[0];
    const entry = notice
      ? cut(notice.title, 14)
      : !local && n.connected
        ? '消息大厅  ·  ' + n.lobby.onlineCount + ' 人在线'
        : '玩法介绍';
    const bw = Math.min(w - 50, Math.max(115, entry.length * 14 + 35));
    const y = street ? Math.min(primary.y - 32, base) : base;
    v.box(v.mid - bw / 2, y - 14, bw, 30, ink ? '#164537E5' : '#0D3457D9', 16, '#FFF6D0', 1.2);
    v.text(entry, v.mid, y + 1, 14, '#FFF7D8', bw - 12, true);
    v.hit('大厅消息', v.mid - bw / 2, y - 21, bw, 44, () =>
      c.open(notice ? 'mail' : !local && n.connected ? 'chat' : 'help', notice ? '公告' : ''),
    );
  }
  if (mail) {
    const label = '私信  ' + cut(mail.name, 5) + '#' + mail.publicId;
    const x = wide && !street ? w - 139 : wide ? 127 : v.mid,
      y = wide ? 91 : 93;
    v.box(x - 106, y - 16, 212, 33, ink ? '#164537F2' : '#103255F2', v.radius, '#FFE69D', 1.6);
    v.image(9, x - 84, y, 28);
    v.text(label, x + 13, y, 14, '#FFF4C8', 167, true);
    v.hit('未读私信', x - 106, y - 22, 212, 44, () => c.open('mail', '私信'));
  }
  if (c.dev && (!hostDev() || c.trial)) {
    const x = wide ? (street ? 10 : w - 66) : w - 64,
      y = wide ? h * 0.56 : street ? bottom - 52 : h * 0.545;
    v.button('开发工具', '调试', x, y, 55, 45, () => c.open('dev'), 'quiet', -1, 13);
  }
}
function hostDev() {
  return !!(globalThis as any).SmallGamesDev;
}
