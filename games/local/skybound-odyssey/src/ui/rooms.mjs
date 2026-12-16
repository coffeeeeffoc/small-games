import { routeById, ROUTES } from '../content.mjs';
import { COURSES } from '../race.mjs';
import { CAMPAIGN } from '../protocol.mjs';
import { gold, ink, light } from './painting.mjs';

export const activeRoom = (r) => r && ['playing', 'waiting'].includes(r.status);
export const canInvite = (r) => r?.status === 'waiting' && !r.quickMatch && r.players.length === 1;
const net = (j) => j.host.club;
function showRoom(j) {
  j.open('room');
}
function promptJoin(j, code) {
  if (!/^[0-9A-F]{12}$/.test(code)) return j.notify('请输入 12 位房间码');
  j.go('invite', { code });
}
export async function rematch(j) {
  const r = net(j).seat;
  let password;
  if (r.locked && r.rematch) {
    password = await j.host.ask('再赛 · 原房间口令', '', 64, true);
    if (!password) return;
  }
  try {
    await net(j).rematch(password);
  } catch (e) {
    if (e.code !== 'INVALID_PASSWORD' || password) throw e;
    password = await j.host.ask('再赛 · 原房间口令', '', 64, true);
    if (!password) return;
    await net(j).rematch(password);
  }
  showRoom(j);
}
function rooms(p, j, s) {
  const n = net(j),
    all = n.rooms,
    own = activeRoom(n.seat);
  p.button('refresh', '刷新', 566, 33, 127, () => n.list(), { small: true });
  p.button('create', '创建房间', 130, 99, 195, () => (own ? showRoom(j) : j.go('create')), {
    primary: true,
    size: 20,
  });
  p.button(
    'code',
    '输入房间码',
    358,
    99,
    213,
    async () => {
      if (own) return showRoom(j);
      const code = await j.host.ask('房间码 · 12 位', '', 12);
      if (code) promptJoin(j, code.toUpperCase());
    },
    { small: true, icon: 12 },
  );
  p.button('rules', '规则', 560, 99, 128, () => j.go('rules'), { small: true, icon: 4 });
  if (own) p.button('return', '返回房间', 729, 99, 162, () => showRoom(j), { small: true });
  p.panel(31, 135, 782, 126, 0.9);
  const i = j.paginate(p, Math.ceil(all.length / 2));
  if (!all.length) {
    p.icon(5, 210, 197, 102, true);
    p.label('云舟尚未停靠，可以先建一间公开房。', 479, 195, 21, ink, 494);
  }
  for (const [k, r] of all.slice(i * 2, i * 2 + 2).entries()) {
    const y = 165 + k * 66;
    const host = r.players[0];
    p.label(routeById(r.mode)?.name || '竞逐', 59, y, 21, gold, 142, 'left');
    p.label(host.nickname || host.name, 213, y, 19, ink, 204, 'left');
    p.label(r.playerCount + '/' + r.capacity + ' · ' + r.code, 555, y, 17, light, 240);
    const mine = r.players.some((m) => m.id === n.playerId);
    p.button(
      'join' + k,
      mine ? '返回' : r.canJoin ? '加入' : '已满',
      742,
      y,
      111,
      () => (mine && own ? showRoom(j) : promptJoin(j, r.code)),
      { small: true, height: 43, disabled: !r.canJoin && !mine },
    );
  }
  s.note = s.error || '只展示公开房间，带口令的房间请用房间码加入。';
}
function create(p, j, s) {
  s.course ??= 0;
  p.panel(39, 75, 766, 247, 0.91);
  p.label('选择航线', 78, 118, 21, gold, 126, 'left');
  COURSES.forEach((id, i) =>
    p.button(
      id,
      routeById(id).name,
      300 + 187 * i,
      118,
      174,
      () => {
        s.course = i;
      },
      { small: true, selected: i === s.course },
    ),
  );
  p.label('房间类型', 78, 192, 21, gold, 126, 'left');
  p.button(
    'public',
    '公开房',
    337,
    192,
    225,
    () => {
      s.private = false;
      s.visitedType = true;
    },
    { selected: !s.private },
  );
  p.button(
    'private',
    '口令房',
    607,
    192,
    225,
    () => {
      s.private = true;
      s.visitedType = true;
    },
    { selected: s.private },
  );
  p.button(
    'open',
    '建立房间',
    422,
    274,
    235,
    async () => {
      const input = { mode: COURSES[s.course], visibility: s.private ? 'private' : 'public' };
      if (s.private) {
        const pwd = await j.host.ask('设置口令 · 4 至 64 位', '', 64, true);
        if (pwd === null) return;
        if (pwd.length < 4) return j.notify('口令至少需要 4 位');
        input.password = pwd;
      }
      await net(j).create(input);
      showRoom(j);
    },
    { primary: true },
  );
  s.note = s.private
    ? '口令请私下告知对方，分享时只会发送房间码。'
    : '公开房可在大厅找到，准备后由双方同时出发。';
}
function invite(p, j, s) {
  const n = net(j);
  p.panel(109, 76, 626, 247, 0.9);
  p.icon(12, 197, 164, 116, true);
  p.label('同行邀请', 467, 119, 26, gold);
  p.label('房间码   ' + s.code, 467, 168, 25, ink, 390);
  p.label('凭邀请加入 · 双方准备后启程', 467, 207, 20, light, 398);
  p.button(
    'join',
    '确认加入',
    422,
    275,
    253,
    async () => {
      if (!n) return j.notify('请在联网渠道包中打开邀请');
      if (activeRoom(n.seat)) {
        if (n.seat.code === s.code) return showRoom(j);
        return j.notify('当前仍在房间，请先退出');
      }
      try {
        await n.join(s.code);
      } catch (e) {
        if (e.code !== 'INVALID_PASSWORD') throw e;
        const password = await j.host.ask('这间房需要口令', '', 64, true);
        if (!password) return;
        await n.join(s.code, password);
      }
      showRoom(j);
    },
    { primary: true },
  );
  s.note = '口令只用于本次入房，不会出现在分享链接中。';
}
export function askLeave(j) {
  const r = net(j)?.seat;
  if (!r) return false;
  const exit = async () => {
    await net(j).leave();
    j.open('race');
  };
  if (!activeRoom(r)) {
    void j.run(exit);
    return true;
  }
  j.confirm(
    r.quickMatch ? '取消本次匹配' : '退出房间',
    '退出后本次竞逐将结束。',
    exit,
    r.quickMatch ? '取消匹配' : '确认退出',
  );
  return true;
}
function room(p, j, s) {
  const n = net(j),
    r = n.seat;
  if (!r) {
    p.label('本次房间已关闭', 422, 178, 26);
    return;
  }
  const waiting = r.status === 'waiting',
    running = r.status === 'playing',
    finished = r.status === 'finished';
  const queue = !!r.quickMatch;
  const ready = r.players[r.you].ready;
  if (canInvite(r) && r.visibility === 'public' && !r.locked)
    p.button('recruit', '大厅招募', 396, 33, 151, () => j.go('lobby'), { small: true, icon: 12 });
  p.button('rules', '规则', 565, 33, 128, () => j.go('rules'), { small: true, icon: 4 });
  p.panel(28, 74, 788, 183, 0.89);
  p.label(routeById(r.mode).name, 67, 104, 23, gold, 168, 'left');
  p.label(
    queue
      ? '随机匹配'
      : (r.locked ? '口令房' : r.visibility === 'public' ? '公开房' : '好友房') + '   ' + r.code,
    420,
    104,
    19,
    ink,
    358,
  );
  p.label(
    waiting
      ? queue
        ? '寻找旅伴…'
        : '等待准备'
      : running
        ? '即将启程'
        : finished
          ? '竞逐结束'
          : '房间已关闭',
    781,
    104,
    19,
    light,
    168,
    'right',
  );
  for (let i = 0; i < 2; i++) {
    const member = r.players[i],
      x = 101 + 413 * i;
    const self = r.you === i;
    if (member) p.hero(self ? 0 : 1, x, 185, 95, 13);
    else p.icon(15, x, 184, 87);
    p.label(
      member ? (self ? '你 · ' : '') + (member.nickname || member.name) : '等待旅伴',
      x + 67,
      161,
      21,
      ink,
      206,
      'left',
    );
    p.label(
      member ? '编号 ' + member.publicId : queue ? '配对后自动开始' : '分享链接或站内邀请',
      x + 67,
      193,
      17,
      light,
      204,
      'left',
    );
    if (member)
      p.label(
        waiting
          ? member.ready
            ? '已准备'
            : '未准备'
          : finished
            ? '积分 ' + (r.results?.[i]?.rated ? '+' + member.result.score : '不计')
            : '',
        x + 67,
        225,
        18,
        gold,
        202,
        'left',
      );
  }
  p.star(422, 179, 14);
  p.button(
    'leave',
    waiting && queue ? '取消匹配' : activeRoom(r) ? '退出房间' : '离开',
    124,
    297,
    178,
    () => askLeave(j),
    { small: true },
  );
  if (canInvite(r)) {
    p.button('share', '分享链接', 306, 297, 164, () => j.host.share({ room: r.code }), {
      small: true,
      icon: 12,
    });
    p.button('invite', '邀请旅伴', 493, 297, 174, () => j.go('people', { tab: 'friends' }), {
      small: true,
      icon: 0,
    });
  }
  if (waiting && !queue)
    p.button('ready', ready ? '取消准备' : '准备出发', 703, 297, 217, () => n.ready(!ready), {
      primary: !ready,
      selected: ready,
    });
  if (!activeRoom(r))
    p.button('rematch', queue ? '再匹配一次' : '再赛一程', 681, 297, 234, () => rematch(j), {
      primary: true,
    });
  if (waiting && queue)
    p.label(
      '匹配成功自动开始　·　' +
        Math.max(0, Math.ceil((r.deadline - n.now()) / 1000)) +
        ' 秒后结束等待',
      539,
      297,
      21,
      gold,
      507,
    );
  s.note =
    n.fault ||
    (!queue && r.rematch
      ? '对方想再赛一程，点再赛进入新房。'
      : '竞逐无法暂停。统一属性，先到终点者胜。');
}

const boards = ['progress', 'level-score', 'level-time', 'points', 'win-rate', 'endless'];
const titles = ['通关进度', '航线得分', '最短用时', '竞逐积分', '竞逐胜率', '无尽得分'];
async function refreshBoard(j, s) {
  s.board ??= 0;
  s.level ??= 1;
  s.index = 0;
  const board = boards[s.board];
  const v = (s.request = (s.request || 0) + 1);
  const query =
    s.board >= 3
      ? { board }
      : s.board
        ? { board, mode: 'campaign', level: s.level }
        : { board, mode: 'campaign' };
  s.data = null;
  s.error = null;
  try {
    const data = await net(j).board(query);
    if (v === s.request) s.data = data;
  } catch (e) {
    if (v === s.request) s.error = e.message;
  }
  j.changed();
}
function rankings(p, j, s) {
  const data = s.data;
  const i = j.paginate(p, Math.ceil((data?.entries.length || 0) / 4), 356, 297);
  titles.forEach((title, k) =>
    p.button(
      'board' + k,
      title,
      94 + 131 * k,
      99,
      122,
      () => {
        s.board = k;
        return refreshBoard(j, s);
      },
      { small: true, selected: s.board === k },
    ),
  );
  if (s.board === 1 || s.board === 2) {
    p.button(
      'route',
      routeById(CAMPAIGN[s.level - 1]).name + '  ›',
      495,
      33,
      235,
      () => {
        s.level = (s.level % 4) + 1;
        return refreshBoard(j, s);
      },
      { small: true },
    );
  } else p.button('refresh', '刷新', 554, 33, 139, () => refreshBoard(j, s), { small: true });
  p.panel(44, 134, 756, 125, 0.9);
  const value = (r) =>
    [
      r.value + ' 关',
      r.value + ' 分',
      (r.value / 1000).toFixed(3) + ' 秒',
      r.value + ' 分',
      r.value + '% (' + r.wins + '/' + r.played + ')',
      r.value + ' 分',
    ][s.board];
  if (!data?.entries?.length)
    p.label(
      s.error || (!data ? '正在翻阅旅历…' : '榜上还没有经核验的记录'),
      422,
      199,
      22,
      ink,
      660,
    );
  data?.entries.slice(i * 4, i * 4 + 4).forEach((r, k) => {
    const y = 153 + k * 29;
    p.label(r.rank, 90, y, 19, r.rank <= 3 ? gold : ink);
    p.label(r.name, 141, y, 18, ink, 237, 'left');
    p.label(
      s.board === 5 ? (r.time / 1000).toFixed(1) + ' 秒' : '编号 ' + r.publicId,
      394,
      y,
      17,
      light,
      185,
      'left',
    );
    p.label(value(r), 761, y, 19, gold, 187, 'right');
  });
  if (!i && !(data?.entries?.length > 4))
    p.label(
      data?.me ? '我的排名　' + data.me.rank + '　·　' + value(data.me) : '我的排名　暂无',
      303,
      297,
      21,
      ink,
      463,
    );
  const course = s.board === 5 ? 'endless' : CAMPAIGN[s.level - 1];
  p.button(
    'fair',
    '公平挑战',
    687,
    297,
    218,
    () => j.go('records', { index: ROUTES.findIndex((r) => r.id === course), fair: true }),
    { primary: true, size: 21 },
  );
  s.note = data?.me
    ? '我的排名　' + data.me.rank + '　·　' + value(data.me)
    : '只收录核验通过的公平挑战与有效竞逐。';
}
export const roomsUI = {
  titles: {
    rooms: '好友房间',
    room: '同行云舟',
    create: '创建房间',
    invite: '同行邀请',
    rankings: '排行榜',
  },
  hints: {
    rooms: ['create', '可建公开房，或用口令邀请一位旅伴。'],
    create: ['private', '选择口令房，只有知道口令的人才能加入。'],
    invite: ['join', '确认后才会加入。私密房间还需向好友索取口令。'],
    room: ['ready', '双方准备后自动出发，赛中不能暂停。'],
    queue: ['leave', '配对后立即倒计时。等待时可点取消匹配。'],
    rematch: ['rematch', '邀请原来的旅伴再赛一程，匹配局会重新配对。'],
    rankings: ['board1', '点航线得分或用时，可再点顶部切换关卡。'],
  },
  rooms,
  create,
  invite,
  room,
  rankings,
  refreshBoard,
};
