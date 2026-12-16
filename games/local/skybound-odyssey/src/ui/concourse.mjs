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
    ? '请先恢复上次房间，断线时比赛仍会继续。'
    : net
      ? '风影和同机竞逐不计入在线排名'
      : j.host.networkEnabled
        ? '连接驿站使用云端旅历，本机旅历将独立保留。'
        : '本机可挑战风影、双人轮流。在线服务需要联网渠道包。';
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
    p.label('配对成功后自动出发，匹配时可取消。比赛中无法暂停。', 422, 201, 21, ink, 718);
  else p.label('一号旅人先滑，交接后再由二号旅人挑战同一条航线。', 422, 201, 21, ink, 703);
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
  s.note = queue
    ? '匹配同航线、相同规则版本的另一位旅人。'
    : bot
      ? '松风适合入门，踏雪稳健，追星擅长高速穿门。'
      : '轮到下一位时会停在交接页，点出发才开始计时。';
}
function rules(p, j, s) {
  p.panel(80, 79, 684, 239, 0.93);
  [
    '双方均使用赤狐，基础属性相同。装备、等级、符文和天赋不计入。',
    '两人都抵达时用时短者胜。都未抵达时，比较滑行米数。',
    '若仍相同，得分高者胜。两者都相同则平局。',
    '好友房与随机匹配不能暂停。中途退出可能判负。',
  ].forEach((line, i) => {
    p.star(119, 117 + 53 * i, 6);
    p.label(line, 141, 117 + 53 * i, 20, i === 0 ? gold : ink, 598, 'left');
  });
  s.note = '本机风影和双人轮流仅供练习，不改变正式旅历。';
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
  p.label(r.name, 129, 185, 26, gold, 206, 'left');
  p.label(
    r.id === 'endless'
      ? '无限航程 · 挑战更远距离'
      : '飞越 ' + r.scenes.length + ' 境 · 抵达 ' + r.scenes.length * LENGTH + ' m',
    713,
    185,
    21,
    ink,
    372,
    'right',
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
  s.note = s.fair
    ? '公平挑战使用初始赤狐，核验的通关或无尽成绩可上榜。'
    : j.host.club
      ? '点顶部「使用配装」切换至公平挑战。'
      : '邀请只包含游戏和航线，朋友仍需完成前置挑战。';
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
    match: ['confirm', '选好航线，点开始匹配。配对成功后开始倒计时。'],
    rival: ['start', '选择航线和风影难度，同场出发。'],
    relay: ['start', '先由一号旅人出发，交接后挑战同一条航线。'],
  },
  race,
  match: selectCourse,
  rival: selectCourse,
  relay: selectCourse,
  rules,
  records,
};
