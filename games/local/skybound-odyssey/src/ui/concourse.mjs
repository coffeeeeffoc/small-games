import { society } from './society.mjs';
import { roomsUI, activeRoom } from './rooms.mjs';
import { ROUTES, LENGTH, routeById } from '../content.mjs';
import { COURSES, RIVALS } from '../race.mjs';
import { gold, ink, light } from './painting.mjs';

function race(p, j, s) {
  const net = j.host.club;
  const items = [
    ['rival', '挑战风影', 15],
    ['relay', '双人轮流', 7],
    ['rooms', '好友房间', 5],
    ['match', '随机匹配', 13],
    ['lobby', '消息大厅', 12],
    ['people', '旅伴名册', 0],
    ['inbox', '信箱', 4],
    ['rankings', '排行榜', 3],
  ];
  items.forEach(([id, title, icon], i) => {
    p.button(
      id,
      title,
      162 + 296 * (i % 2),
      99 + Math.floor(i / 2) * 66,
      266,
      () => {
        if (i >= 2 && !net) {
          if (j.host.networkEnabled) return j.host.connect(id);
          return j.notify('当前为本机旅历，联网版可使用' + title);
        }
        if ((id === 'rooms' || id === 'match') && activeRoom(net?.seat)) return j.go('room');
        if (id === 'match') return j.go('match');
        j.go(id);
      },
      { icon, size: 23, dot: id === 'inbox' && net?.unread },
    );
  });
  p.button('rules', '竞逐规则', 703, 297, 204, () => j.go('rules'), { icon: 4, small: true });
  if (net?.returning)
    p.button(
      'recover',
      '恢复房间',
      703,
      231,
      204,
      async () => {
        await net.refreshRoom();
        if (net.seat) j.open('room');
      },
      { primary: true, small: true },
    );
  if (net?.seat)
    p.button('return', '返回房间', 703, 231, 204, () => j.go('room'), {
      primary: true,
      small: true,
    });
  if (net?.seat?.visibility === 'public' && !net.seat.quickMatch && net.seat.status === 'waiting')
    p.label('可在大厅发布邀请', 699, 165, 18, light, 211);
  if (j.host.networkEnabled)
    p.button(
      'sync',
      net?.pending ? '恢复回执' : net ? '刷新旅历' : '连接驿站',
      703,
      99,
      204,
      () => j.host.connect(),
      { small: true, icon: 9, dot: net?.pending },
    );
  s.note = net?.returning
    ? '断线竞逐仍继续，请恢复房间'
    : net
      ? '风影、同机竞逐不计排名'
      : j.host.networkEnabled
        ? '连接云端，本机旅历独立保存'
        : '本机支持风影与双人轮流';
}
function selectCourse(p, j, s) {
  s.course ??= 0;
  s.level ??= 0;
  const bot = s.id === 'rival',
    queue = s.id === 'match';
  p.panel(38, 74, 768, 248, 0.88);
  COURSES.forEach((id, i) => {
    const r = routeById(id);
    p.button(
      id,
      r.name,
      178 + i * 244,
      122,
      215,
      () => {
        s.course = i;
      },
      { detail: r.scenes.length * LENGTH + ' m', selected: s.course === i, height: 61 },
    );
  });
  if (bot)
    RIVALS.forEach((name, i) => {
      p.button(
        'rival' + i,
        name,
        178 + i * 244,
        201,
        185,
        () => {
          s.level = i;
        },
        { icon: [15, 2, 14][i], selected: s.level === i },
      );
    });
  else if (queue)
    p.label('匹配后自动出发，赛中无法暂停', 422, 201, 21, ink, 718);
  else p.label('两位旅人依次挑战同一航线', 422, 201, 21, ink, 703);
  if (queue)
    p.button(
      'confirm',
      '开始匹配',
      422,
      278,
      272,
      async () => {
        try {
          await j.host.club.match(COURSES[s.course]);
          j.open('room');
        } catch (e) {
          if (j.host.club.returning) j.open('race');
          throw e;
        }
      },
      { primary: true },
    );
  else
    p.button(
      'start',
      bot ? '开始竞逐' : '一号出发',
      422,
      278,
      272,
      () => j.host.race(COURSES[s.course], bot ? 'bot' : 'relay', s.level),
      { primary: true },
    );
  s.note = bot
    ? '松风入门 · 踏雪稳健 · 追星高速'
    : queue ? '' : '交接时暂停，点出发再计时';
}
function rules(p, j, s) {
  p.panel(80, 79, 684, 239, 0.93);
  [
    '统一使用初始赤狐，无成长属性加成。',
    '均抵达比用时，均未抵达比里程。',
    '仍相同比得分，再相同则平局。',
    '好友房、匹配不能暂停，退出可能判负。',
  ].forEach((line, i) => {
    p.star(119, 117 + 53 * i, 6);
    p.label(line, 141, 117 + 53 * i, 20, i === 0 ? gold : ink, 598, 'left');
  });
  s.note = '风影与同机竞逐不计正式旅历';
}
function records(p, j, s, w) {
  s.index ??= 0;
  const r = ROUTES[s.index];
  if (j.host.club)
    p.button(
      'mode',
      s.fair ? '公平挑战' : '使用配装',
      519,
      33,
      193,
      () => {
        s.fair = !s.fair;
      },
      { selected: !!s.fair, small: true },
    );
  const completed = j.host.completed ?? j.prefs.completed;
  const available = !r.unlock || completed.includes(r.unlock);
  ROUTES.forEach((r, i) =>
    p.button(
      'route' + i,
      r.name,
      98 + 162 * i,
      99,
      149,
      () => {
        s.index = i;
      },
      { selected: i === s.index, small: true },
    ),
  );
  p.panel(65, 139, 714, 181, 0.89);
  p.label(
    r.id === 'endless'
      ? '无限航程'
      : r.scenes.length + ' 境 · ' + r.scenes.length * LENGTH + ' m',
    422,
    185,
    27,
    gold,
    372,
  );
  p.label(
    available
      ? '最佳得分 ' + (w.best[r.id] || (!j.host.club && j.prefs.records[r.id]) || 0)
      : '先完成「' + routeById(r.unlock).name + '」',
    422,
    227,
    20,
    light,
  );
  p.button('share', '分享航线', 264, 278, 220, () => j.host.share({ route: r.id }), {
    icon: 12,
    small: true,
  });
  p.button(
    'fly',
    available ? (s.fair ? '公平启程' : '开始滑行') : '尚未解锁',
    578,
    278,
    232,
    () => j.host.fly(r.id, !!s.fair),
    { primary: true, disabled: !available },
  );
  s.note = s.fair ? '初始赤狐 · 成绩核验后上榜' : '';
}
export const concourse = {
  ...society,
  ...roomsUI,
  titles: {
    ...society.titles,
    ...roomsUI.titles,
    rival: '挑战风影',
    relay: '双人轮流',
    match: '随机匹配',
  },
  hints: {
    ...society.hints,
    ...roomsUI.hints,
    match: ['confirm', '选择航线，匹配后倒计时'],
    rival: ['start', '选择航线及风影难度'],
    relay: ['start', '一号先出发，交接后同航线挑战'],
  },
  race,
  match: selectCourse,
  rival: selectCourse,
  relay: selectCourse,
  rules,
  records,
};
