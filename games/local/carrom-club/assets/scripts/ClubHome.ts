import type { CarromTable } from './CarromTable';
import type { TableView } from './TableView';
import { LEVELS } from '../../src/content.mjs';

export function drawHome(c: CarromTable, v: TableView, preview = false) {
  const d = c.save.data,
    w = c.clubWallet,
    h = v.h,
    room = c.community.rooms.room;
  const go = (screen: string) => () => c.go(screen);
  const resume = !!(d.table || d.legacy.match);
  const earnedStars = Object.values(d.legacy.stars) as number[];
  v.homeBar(
    c.coinsKnown ? w.balance : '—',
    earnedStars.length,
    earnedStars.reduce((sum, n) => sum + n, 0),
    () => c.openSettings(),
    c.lobbyData?.me ? c.lobbyData.me.name : undefined,
  );
  const announcement = preview ? null : c.lobbyData?.announcements?.[0]?.title;
  if (announcement && !(v.theme.style && c.serviceStatus))
    v.bulletin('棋社公告', announcement, h * 0.092, () => c.overlay.open('announcements'));
  const side = (name: string, icon: string, right: boolean, i: number, fn: () => void, count?: number) =>
    v.shortcut(name, icon, right, i, c.dev.enabled, fn, count);
  side('转盘', 'wheel-icon', false, 0, go('wheel'));
  side('消息', 'messages', false, 1, () => c.overlay.open('mail'));
  side('棋友', 'friends', false, 2, go('contacts'));
  side('任务', 'missions', false, 3, go('tasks'));
  side('商城', 'present', true, 0, go('shop'));
  side('背包', 'wardrobe', true, 1, go('bag'));
  side('在线玩家', 'head-girl', true, 2, () => c.overlay.open('online'), c.lobbyData?.onlineCount);
  side('选择玩法', 'play-modes', true, 3, go('modes'));
  v.targets.push({ name: '我的会所', x: 8, y: 3, w: v.headerEnd(142, 3) - 8, h: 46, fn: go('club') });
  const roomResume = c.community.enabled && (room || c.community.rooms.recoverable);
  // Keep the main action and navigation fixed, even with two resumable games.
  const y = h * 0.738;
  const firstShot = () =>
    !preview && !c.trial && !d.table && !d.legacy.match && !d.best &&
    !c.community.rooms.room && !c.community.rooms.recoverable &&
    !c.clubWallet.games && !earnedStars.length;
  const quick = firstShot();
  v.homeAction(quick ? '试打首杆' : '开始对局', 73, y, 244, h * 0.088, () => {
    if (quick && firstShot()) c.newSolo(LEVELS[0].id, 'classic');
    else c.go('modes');
  });
  if (quick)
    v.button('自选玩法', 111, y - 55, 168, 47, go('modes'));
  const both = !!roomResume && resume;
  if (resume)
    v.button('继续棋局', both ? 26 : 109, y - 55, 168, 47, () => c.continueGame(), false, '', '', '继续本机棋局');
  if (roomResume)
    v.button(room?.quickMatch ? '回到匹配桌' : '回到好友桌', both ? 198 : 109, y - 55, 168, 47, () => c.resumeRoom());
  const bottom = h * 0.861;
  [
    ['对局大厅', 'rooms', 'purple', 'house'],
    ['排行榜', 'ranks', 'purple', 'trophy'],
    ['关卡挑战', 'levels', 'orange', 'target'],
  ].forEach(([label, dest, tint, icon], i) =>
    v.modeCard(label, '', icon, tint, 9 + i * 125, bottom, 122, h * 0.129, go(dest)),
  );
  if (!preview && (c.notice || c.save.warning || c.trial))
    v.text(c.notice || c.save.warning || '开发试玩 · 联机对局正常结算', 10, h * 0.828, 370, 29, 14, '#fff2ce');
}
