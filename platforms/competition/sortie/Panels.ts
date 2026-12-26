import { Deck, clock, display, wrap, muted, gold } from './Deck.ts';
import { difficultyNames } from './Fight.ts';
import { SPIN_COST, MAX_PAID_SPINS } from '../../../games/local/carrom-club/src/club-wallet.mjs';
type Button = [string, string, boolean?, boolean?];
const white = '#eef8ff';
const firstSteps: Record<string, [string, string]> = {
  station: ['page:orders', '从任务领取首次签到金币'],
  alias: ['shuffle', '可逐项更改，也可随机生成'],
  radio: ['phrase:', '选择短语后再点发送'],
  profile: ['page:records', '查看本机训练和联机战绩'],
  online: ['cpu', '先与陪练交手，再和战友对战'],
  orders: ['trade:sign', '每天签到可领 30 金币'],
  shop: ['gear:', '点装备预览，不会立即购买'],
  item: ['trial', '试穿只影响下一次单人练习'],
  bag: ['gear:', '点已有装备即可更换'],
  wheel: ['page:odds', '先看概率，每天首转免费'],
  odds: ['back', '奖励会随已拥有的装备变化'],
  history: ['back', '可查最近八次补给'],
  friends: ['tab:1', '点战友呼号可以发出约战'],
  peer: ['page:mail', '约战口令请另行告知好友'],
  rooms: ['room:create', '开房后可邀请战友'],
  room: ['room:ready', '双方都准备后自动开战'],
  mail: ['tab:2', '切到私信看战友留言'],
  detail: ['trade:claim', '领取前请确认补偿截止时间'],
  ranks: ['tab:1', '切换榜单查看各关成绩'],
  records: ['tab:1', '联机战绩与本机记录分开'],
  loadout: ['assist:guard', '重甲增加 40 点防护，不计榜'],
  'pause-match': ['resume', '联机时计时继续，点这里返回'],
  'duel-end': ['page:ranks', '去排行查看战绩'],
};
export const guide: Record<string, [string, string]> = {
  station: ['作战基地', '任务与签到可获取金币，外观不会提升对战属性。左上返回主画面。'],
  online: ['双人对战', '陪练可独自开始。同机两人轮流向同一个对手挑战。联网后可组房或匹配。'],
  alias: ['更换呼号', '用词组和尾号组合呼号。编号保持不变，战绩、资产和战友都会保留。'],
  radio: ['战术通信', '先选短语，再确认接收对象。公开发言会在大厅显示，私信仅对方可见。'],
  profile: ['身份档案', '本机存档与联机账号各自独立。呼号与编号供本游戏内的其他玩家识别。'],
  orders: ['出勤任务', '完成单人战役或有效联机对战累计场次。任务按北京时间刷新。'],
  shop: ['军需仓库', '点选物品预览。消费游戏金币，无现金购买。装扮不影响对战数值。'],
  bag: ['我的装备', '选择已拥有的物品进行装配，同类只生效一件。卸下后恢复原装。'],
  item: ['装备检视', '单人试穿只持续一局，练习不计榜。永久装扮从背包更换。'],
  wheel: ['每日补给', '每天一次免费。之后每次消耗 30 金币，最多三次。点击概率查看各项机会。'],
  odds: ['补给概率', '概率按本次可得奖励计算。装扮抽完后此格改为 60 金币。'],
  history: ['补给记录', '保留最近八次成功领取记录，奖品到账时间按北京时间计算。'],
  friends: ['战友名册', '点呼号查看名片。可申请、撤回、同意、婉拒或移除好友。'],
  peer: ['战友名片', '点留言或贴纸发送。创建房间后可邀请战友，私密房口令需另行告知。'],
  mail: ['通信中心', '公告内可领限时补偿。收到约战需自行确认。大厅消息在本游戏内公开。'],
  detail: ['消息详情', '领取补偿以服务器回执为准。约战只携带房间码，不包含口令。'],
  rooms: ['公开房间', '点击加入空席。私密房需输入对方发来的房间码与口令。'],
  room: ['待命区', '双方准备后开战。分享约战时口令另发。全员离线满 5 分钟，房间失效。'],
  invitation: ['收到约战', '确认后才会加入。私密房口令由房主另行发送。'],
  ranks: ['战绩排行', '通关榜比较进度，分关榜切换关卡。对战按积分及胜率分别列榜。'],
  records: ['交锋记录', '练习赛保存在这台设备。计分战役连续 5 分钟没有上传进度，需重新挑战。'],
  loadout: ['单人特训', '任选一种增援参加单人练习。练习不解锁新关卡，不计入排行和任务。'],
  'pause-match': ['作战菜单', '本机暂停会冻结现场。联机暂停只收起操控，服务器倒计时继续。'],
  'duel-end': ['对战报告', '在线开战后选择离开按弃权结算。本机挑战成绩只保留在本机。'],
  'practice-offer': ['切换至离线练习', '练习不会影响在线记录、本机进度或金币。'],
  confirm: ['确认操作', '确认后执行，点返回取消。'],
  help: ['行动指引', '各页面都可随时查看指引，返回后继续操作。'],
};

export function notices(d: Deck) {
  const msg = d.op.toast;
  if (!msg) return;
  const w = Math.min(d.w - 12, Math.max(180, 36 + msg.length * 15)),
    x = (d.w - w) / 2;
  const tap = d.ui.tapViewport;
  if (tap && d.front && !d.op.current) {
    // Keep notice text clear of both the left menu and the top account label.
    const width = Math.min(w, d.w * 0.42);
    const rows = wrap(msg, Math.floor((width - 20) / 15));
    const height = 18 + rows.length * 22;
    d.panel(d.w - width, d.h - height - 10, width, height, '#07121bf9', d.accent);
    d.text(
      rows.join('\n'),
      d.w - width + 10,
      d.h - height / 2 - 10,
      width - 20,
      15,
      white,
      1,
      true,
    );
    return;
  }
  const y = tap
    ? (tap.below(d.x + x * d.scale, d.y + 4 * d.scale, w * d.scale, 48 * d.scale) - d.y) / d.scale
    : 4;
  d.panel(x, y, w, 48, '#07121bf9', d.accent);
  d.text(msg, x + 10, y + 24, w - 20, 16, white, 1, true);
}
export function paintBattle(d: Deck) {
  const f = d.op.fight!;
  const w = Math.min(d.w * 0.47, 360),
    x = (d.w - w) / 2;
  if (f.countdown || f.reconnecting || f.mine.phase === 'lost') {
    const label = f.reconnecting
      ? '重连中 · 服务器继续计时'
      : f.countdown
        ? f.countdown + '  /  准备交锋'
        : '已失守 · 等待对手结束';
    d.panel(x, 131, w, 62, '#061725ee', d.accent);
    d.text(label, x + 10, 162, w - 20, 21, white, 1, true);
  }
}

function station(d: Deck) {
  const o = d.op,
    h = o.team;
  const actions = [
    ['profile', '档案', o.me],
    ['orders', '任务', h.wallet.lastSign === h.day ? '出勤已登记' : '签到 +30'],
    ['shop', '军需库', '外观兑换'],
    ['bag', '背包', h.wallet.owned.length + ' 件'],
    ['wheel', '补给', h.wallet.lastDraw === h.day ? '查看奖励' : '免费一次'],
    ['friends', '战友', h.online ? '在线 ' + h.mail.onlineCount : '好友名册'],
    ['mail', '通信', h.unread ? '有新消息' : '公告与私信'],
    ['ranks', '排行', '五项榜单'],
    ['loadout', '特训', o.assist ? '增援就绪' : '选择增援'],
  ];
  const vertical = o.gear['主题'] === 'tactical';
  const col = (d.w + 9) / 3;
  actions.forEach(([id, title, detail], i) => {
    const x = (vertical ? Math.floor(i / 3) : i % 3) * col,
      y = 63 + (vertical ? i % 3 : Math.floor(i / 3)) * 79;
    const badge =
      (id === 'mail' && h.unread) ||
      (id === 'orders' && h.wallet.lastSign !== h.day) ||
      (id === 'wheel' && h.wallet.lastDraw !== h.day);
    const pressed = d.ui.pressed.has('page:' + id);
    d.panel(x, y, col - 9, 72, pressed ? '#265466' : d.ink, badge ? d.accent : '#8db0c285');
    const pad = Math.min(62, col * 0.32);
    d.line(x + 6, y + 15, x + 6, y + 55, badge ? d.accent : '#7c9dab92', 2.5);
    d.emblem(x + pad * 0.57, y + 35, Math.min(16, col * 0.084), id, badge ? gold : d.accent);
    d.text(title, x + pad, y + 24, col - pad - 17, 19, white, 0, true);
    d.text(detail, x + pad, y + 50, col - pad - 15, 14, badge ? gold : muted);
    if (badge) d.disk(x + col - 21, y + 11, 3, gold);
    d.hot('page:' + id, title, x, y, col - 9, 72);
  });
  d.row([
    ['page:online', o.inRoom ? '返回房间' : h.engine.title, true],
    ['page:records', '交锋记录'],
    h.order
      ? ['trade:retry', '确认上笔']
      : h.pending
        ? ['verify', '核验成绩']
        : ['reconnect', h.online ? '刷新档案' : '连接服务', false, !h.configured],
  ]);
}
function arena(d: Deck) {
  const o = d.op,
    t = o.team;
  if (t.returning || t.room?.status === 'waiting') {
    d.title(t.returning ? '发现上次未结束的房间' : '双方待命');
    d.hint('确认房间状态后即可继续。', 177);
    d.row([
      ['room:recover', '返回房间', true],
      ['page:friends', '战友名册'],
    ]);
    return;
  }
  const left = Math.round(d.w * 0.48),
    x = left + 10,
    w = d.w - x;
  d.panel(0, 65, left, 227);
  d.text('本机训练', 14, 90, left - 24, 19, white, 0, true);
  d.text('陪练难度', 14, 119, left - 24, 14, muted);
  const step = (left - 18) / 3;
  difficultyNames.forEach((label, i) =>
    d.button('mode:' + i, label, 12 + i * step, 132, step - 5, 51, o.difficulty === i),
  );
  d.text('轮流挑战同一陪练', 14, 208, left - 23, 14, muted);
  d.button('cpu', '开始陪练', 10, 227, (left - 24) * 0.5, 55, true);
  d.button('relay', '同机双人', left / 2 + 2, 227, (left - 24) * 0.5, 55);
  d.panel(x, 65, w, 227);
  d.text(o.status, x + 13, 90, w - 26, 16, t.online ? d.accent : muted, 0, true);
  if (!t.online) {
    d.text(
      t.configured
        ? '连接后可与其他玩家组队约战。\n本机档案保留在当前设备。'
        : '本版本提供陪练和同机对战。\n联机请从联网版本进入。',
      x + 12,
      160,
      w - 24,
      14,
      white,
      1,
    );
    d.button(
      'reconnect',
      t.connecting ? '连接中' : '连接服务',
      x + 13,
      226,
      w - 26,
      55,
      true,
      t.connecting || !t.configured,
    );
  } else {
    d.button('room:match', '快速匹配', x + 11, 111, w - 22, 54, true);
    d.button('room:create', '公开开房', x + 11, 169, w / 2 - 14, 54);
    d.button('room:locked', '口令开房', x + w / 2 + 3, 169, w / 2 - 14, 54);
    d.button('page:rooms', '找房间', x + 11, 227, w / 2 - 14, 54);
    d.button('room:join', '输入房间码', x + w / 2 + 3, 227, w / 2 - 14, 54);
  }
  d.row([
    ['page:friends', '战友约战'],
    ['page:mail', t.unread ? '新消息' : '通信'],
    ['page:ranks', '战绩排行'],
    ['page:records', '交锋记录'],
  ]);
}
function waiting(d: Deck) {
  const h = d.op.team,
    r = h.room;
  if (!r || r.status !== 'waiting') {
    d.title('房间已关闭');
    d.row([['home', '返回基地', true]]);
    return;
  }
  d.title(r.quickMatch ? '正在寻找对手…' : '房间码    ' + r.code, 94);
  const w = (d.w - 20) / 2;
  [0, 1].forEach((i) => {
    const m = r.players[i],
      x = i * (w + 20);
    d.panel(x, 125, w, 110);
    d.emblem(x + 34, 178, 19, 'profile', i === r.you ? d.accent : gold);
    d.text(
      m ? (i === r.you ? '我方 · ' : '') + (m.nickname || m.name || d.op.callSign) : '等待对手',
      x + 70,
      164,
      w - 83,
      19,
      white,
      0,
      true,
    );
    d.text(m?.ready ? '已准备' : m ? '未准备' : '空席', x + 70, 199, w - 83, 15, muted);
  });
  if (!r.quickMatch)
    d.row(
      [
        ['copy', '复制房间码'],
        ['share', '分享约战'],
        ['page:friends', '邀请好友'],
      ],
      242,
      54,
    );
  if (r.quickMatch) {
    d.row([['leave', '取消匹配', true, h.changing]]);
    return;
  }
  d.row([
    ['leave', '离开房间'],
    ['room:ready', r.players[r.you].ready ? '取消准备' : '准备出战', true, h.changing],
  ]);
}
function finish(d: Deck) {
  const o = d.op,
    f = o.fight!;
  d.title(f.outcome, 101);
  const [me, them] = f.scores;
  d.panel(0, 143, d.w, 93);
  d.text(
    f.first
      ? '一号   ' + f.first.score + '     /     二号   ' + me
      : '我方   ' + me + '     /     ' + f.rivalName + '   ' + them,
    10,
    169,
    d.w - 20,
    22,
    d.accent,
    1,
    true,
  );
  d.hint(
    f.scoreLabel +
      '   ·   ' +
      clock(f.attempt.time) +
      '   ·   ' +
      (f.online ? f.message || '联机结算' : '本机训练'),
    207,
  );
  const retry = f.online
    ? o.team.room?.quickMatch
      ? '重新匹配'
      : '邀请再战'
    : o.handoff
      ? '交给二号玩家'
      : '再来一局';
  d.hint(
    o.handoff
      ? '交换设备，二号将面对相同的对手与场景。'
      : o.front
        ? '先占据中继，再清除守军，生命值可决定同分胜负。'
        : '来袭导弹进入近距后释放干扰，切向转弯争取尾追。',
    265,
  );
  d.row([
    ['home', '返回主页'],
    ['page:ranks', '查看排行'],
    ['again', retry, true, f.online && !o.team.room],
  ]);
}
function profile(d: Deck) {
  const o = d.op,
    t = o.team;
  d.panel(0, 65, d.w, 163);
  d.emblem(55, 145, 31, 'profile');
  d.text(o.me, 106, 105, d.w - 123, 24, white, 0, true);
  d.text(
    t.online
      ? '编号   ' + t.mail.me.publicId
      : '当前设备 · ' + (t.storage.volatile ? '临时存档' : '本机存档'),
    106,
    145,
    d.w - 120,
    15,
    muted,
  );
  d.text(
    '完成   ' +
      t.wallet.games +
      ' 场      /      最高通关   ' +
      (t.online ? t.confirmed : Math.max(0, ...Object.keys(t.book).map(Number))) +
      ' 关',
    106,
    186,
    d.w - 120,
    17,
    gold,
  );
  d.hint(
    t.online
      ? t.syncMessage || '在线记录按游戏和玩家身份保存。'
      : '本机进度与在线档案分别保存，不会相互覆盖。',
    264,
  );
  d.row([
    ...(t.online ? [['local-profile', '切回本机'] as Button] : []),
    ['rename', '修改呼号', false, !t.online],
    ['page:records', '交锋记录'],
    t.pending
      ? ['verify', '重试核验', true]
      : ['reconnect', t.online ? '刷新资料' : '连接服务', true, !t.configured],
  ]);
}
function orders(d: Deck) {
  const t = d.op.team,
    w = t.wallet;
  d.list(
    t.jobs,
    64,
    298,
    (item, x, y, width, h) => {
      d.panel(x, y, width, h - 4);
      const cap = Math.min(item.target, item.progress);
      d.text(item.label, x + 12, y + 18, width - 110, 15, white, 0, true);
      d.text(
        cap + ' / ' + item.target + '    +' + item.coins,
        x + 12,
        y + 43,
        width - 112,
        14,
        gold,
      );
      d.button(
        'trade:task:' + item.id,
        item.claimed ? '已领' : '领取',
        x + width - 90,
        y + 6,
        80,
        h - 16,
        true,
        item.claimed || cap < item.target,
      );
    },
    '暂无任务',
    [
      [
        'trade:sign',
        w.lastSign === t.day ? '今日已签到' : '今日签到  +30',
        true,
        w.lastSign === t.day,
      ],
      ['page:wheel', '补给转盘'],
    ],
    2,
  );
}
function shop(d: Deck, bag: boolean) {
  const o = d.op,
    t = o.team,
    w = t.wallet;
  const items = t.goods.filter(
    (g: any) => (!bag || t.owned(g.id)) && (t.online || g.id !== 'tea-stickers'),
  );
  d.list(
    items,
    64,
    298,
    (item, x, y, width, h) => {
      const equipped = t.gear[item.slot] === item.id,
        owned = t.owned(item.id);
      d.panel(
        x,
        y,
        width,
        h - 5,
        d.ui.pressed.has('gear:' + item.id) ? '#2d4e62' : d.ink,
        equipped ? d.accent : '#8eb0c370',
      );
      d.emblem(
        x + 26,
        y + h * 0.46,
        14,
        item.slot === '皮肤' ? 'skin' : item.slot === '主题' ? 'orders' : 'bag',
        item.id === 'ember' || item.id === 'copper' ? '#ff9564' : d.accent,
      );
      d.text(item.name, x + 50, y + h * 0.33, width - 62, 17, white, 0, true);
      d.text(
        item.slot + '    /    ' + (equipped ? '已装备' : owned ? '已拥有' : item.price + ' 金币'),
        x + 50,
        y + h * 0.66,
        width - 63,
        14,
        owned ? d.accent : gold,
      );
      d.hot('gear:' + item.id, item.name, x, y, width, h - 5);
    },
    '背包还是空的。去军需库挑选外观，或领取每日补给。',
    [
      [bag ? 'page:shop' : 'page:bag', bag ? '前往军需库' : '我的背包'],
      ['page:orders', w.lastSign === t.day ? '做任务' : '签到赚金币', true],
    ],
    2,
  );
}
function item(d: Deck) {
  const o = d.op,
    t = o.team,
    g = o.current.data;
  const own = t.owned(g.id),
    equipped = t.gear[g.slot] === g.id;
  const color = ['ember', 'copper'].includes(g.id)
    ? '#ff9551'
    : ['polar', 'aurora', 'comet'].includes(g.id)
      ? '#80dfff'
      : d.accent;
  const featured = g.slot === '皮肤';
  const x = d.w * (featured ? 0.5 : 0.34);
  if (featured) {
    const off = 17;
    d.panel(x - off, 68, d.w - x + off, 218, d.ink, color);
    const cx = (x - off) * 0.5;
    const sx = Math.min(cx - 12, 144);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        d.line(cx + i * sx, 177 + j * 98, cx + i * (sx - 18), 177 + j * 98, color, 2);
        d.line(cx + i * sx, 177 + j * 98, cx + i * sx, 177 + j * 80, color, 2);
      }
    if (d.front) {
      const u = d.ui,
        k = d.scale,
        span = Math.min(214, sx * 2.3);
      u.image(
        'fitting',
        'player-0',
        d.x + (cx - span * 0.5) * k,
        d.y + (172 - span * 0.5) * k,
        span * k,
        span * k,
        false,
        false,
        0,
        255,
        u.armorTint,
      );
      d.line(cx - 67, 273, cx + 67, 273, color, 2);
    }
  } else {
    d.panel(0, 68, d.w, 218, d.ink, color);
    d.disk(x * 0.5, 178, 58, '#020e1a', color);
    for (let i = -1; i <= 1; i += 2) {
      d.line(x * 0.5 + 49 * i, 118, x * 0.5 + 62 * i, 118, color, 2);
      d.line(x * 0.5 + 62 * i, 118, x * 0.5 + 62 * i, 134, color, 2);
      d.line(x * 0.5 + 49 * i, 238, x * 0.5 + 62 * i, 238, color, 2);
      d.line(x * 0.5 + 62 * i, 222, x * 0.5 + 62 * i, 238, color, 2);
    }
    d.emblem(x * 0.5, 178, 33, g.id === 'comet' ? 'ranks' : 'bag', color);
  }
  d.text(
    g.slot + '    /    ' + (equipped ? '使用中' : own ? '已拥有' : g.price + ' 金币'),
    x,
    106,
    d.w - x - 15,
    14,
    color,
  );
  d.text(g.name, x, 144, d.w - x - 18, 25, white, 0, true);
  d.text(
    wrap(g.detail, Math.floor((d.w - x - 30) / 16)).join('\n'),
    x,
    209,
    d.w - x - 22,
    15,
    muted,
  );
  const actions: Button[] = [];
  if (g.slot === '皮肤' && !own)
    actions.push(['trial', o.gearTrial === g.id ? '取消试穿' : '单人试穿']);
  if (!own && g.price > t.wallet.balance) actions.push(['page:orders', '获取金币']);
  actions.push([
    own ? 'apply:' + (equipped ? 'unequip:' : 'equip:') + g.id : 'trade:purchase:' + g.id,
    equipped ? '卸下' : own ? '装备' : g.price + ' 金币兑换',
    true,
    !own && g.price > t.wallet.balance,
  ]);
  d.row(actions);
}
function wheel(d: Deck) {
  const o = d.op,
    h = o.team,
    p = o.current,
    items = h.prizes,
    w = h.wallet;
  const free = w.lastDraw !== h.day;
  const cost = free ? 0 : SPIN_COST;
  const times = free ? 1 : MAX_PAID_SPINS - w.paidSpins;
  if (p.name === 'odds') {
    const special = items.find((it: any) => it.pool?.length);
    items.forEach((it: any, i) => {
      const x = ((i % 2) * d.w) / 2 + 5,
        y = Math.floor(i / 2) * 39 + 69;
      d.panel(x, y, d.w / 2 - 10, 36);
      d.text(it.coins ? it.coins + ' 金币' : '随机装扮', x + 14, y + 18, d.w / 2 - 105, 15);
      d.text(it.percent + '%', x + d.w / 2 - 98, y + 18, 71, 16, gold, 2);
    });
    d.hint(
      special ? '以下未拥有装扮均分 8% 的中奖机会' : '全部外观已拥有，装扮格调整为 60 金币。',
      255,
    );
    if (special?.pool)
      d.text(
        wrap(special.pool.map((g: any) => g.name).join('  ·  '), Math.floor((d.w - 30) / 14)).join(
          '\n',
        ),
        15,
        307,
        d.w - 30,
        14,
        muted,
        1,
      );
    return;
  }
  if (p.name === 'history') {
    d.list(
      w.recentDraws,
      65,
      298,
      (r, x, y, width, height) => {
        d.panel(x, y, width, height - 5);
        d.text(
          r.day + '   ' + (r.video ? '视频补给' : r.paid ? '金币补给' : '免费补给'),
          x + 16,
          y + height * 0.45,
          width - 188,
          15,
          muted,
        );
        d.text(
          r.coins ? r.coins + ' 金币' : h.goods.find((g: any) => g.id === r.id)?.name || '装扮',
          x + width - 168,
          y + height * 0.45,
          145,
          17,
          gold,
          2,
          true,
        );
      },
      '今天还没领取补给，返回转盘试试。',
    );
    return;
  }
  const f = o.spinning ? Math.min(1, (Date.now() - o.spinStart) / 1550) : 1;
  const selected = o.spinning
    ? Math.floor((24 + o.spinStop) * (1 - Math.pow(1 - f, 3))) % 8
    : o.spinStop;
  d.dial(items, selected);
  const left = d.w * 0.535,
    width = d.w - left;
  d.text(free ? '今日免费补给' : '金币补给', left, 106, width, 21, gold, 1, true);
  d.text(
    o.spinning ? '正在空投…' : o.spinResult || '金币或永久装扮',
    left,
    151,
    width,
    16,
    white,
    1,
  );
  d.text(
    free ? '每日一次 · 零点刷新' : '今日剩余 ' + times + ' / ' + MAX_PAID_SPINS + ' 次',
    left,
    191,
    width,
    14,
    muted,
    1,
  );
  d.button(
    free ? 'trade:draw' : 'trade:drawPaid',
    free ? '免费领取' : times ? cost + ' 金币再转一次' : '今日已领完',
    left,
    222,
    width,
    58,
    true,
    o.spinning || !times || w.balance < cost,
  );
  d.row([
    ['page:odds', '查看概率'],
    ['page:history', '领取记录'],
    ['page:bag', '背包'],
  ]);
}
function social(d: Deck) {
  const o = d.op,
    p = o.current,
    h = o.team,
    m = p.data;
  if (p.name === 'rooms') {
    d.list(
      h.rooms,
      65,
      298,
      (r, x, y, w, height) => {
        d.panel(x, y, w, height - 5);
        d.text(
          r.players[0]?.nickname || r.players[0]?.name || o.callSign,
          x + 15,
          y + height * 0.3,
          w - 163,
          16,
          white,
          0,
          true,
        );
        d.text(r.code, x + 15, y + height * 0.69, w - 165, 14, muted);
        d.button(
          'room:join:' + r.code,
          r.playerCount >= 2 ? '已满' : '加入',
          x + w - 128,
          y + 5,
          117,
          height - 14,
          true,
          r.playerCount >= 2,
        );
      },
      '暂无公开房间。开房后可从战友名册发出邀请。',
      [
        ['refresh', '刷新'],
        ['room:create', '公开开房', true],
      ],
    );
    return;
  }
  if (p.name === 'friends') {
    d.tabs(['在线 ' + h.mail.onlineCount, '我的好友', '收到申请', '已发申请']);
    d.list(
      o.people,
      118,
      298,
      (r, x, y, w, height) => {
        const online = h.mail.online.some((s: any) => s.id === r.id);
        d.panel(x, y, w, height - 4);
        d.disk(x + 14, y + height * 0.48, 4, online ? '#7efad3' : '#758a9c');
        d.text(r.name, x + 27, y + height * 0.3, w - 60, 16, white, 0, true);
        d.text('编号 ' + r.publicId, x + 27, y + height * 0.68, w - 60, 13, muted);
        d.text('›', x + w - 34, y + height * 0.46, 26, 26, d.accent, 1);
        d.hot('person:' + r.id, r.name, x, y, w, height - 4);
      },
      [
        '还没有其他玩家在线。',
        '从在线列表打开名片，即可发出邀请。',
        '暂无好友申请。',
        '还没有发送过申请。',
      ][p.tab],
      [
        ['refresh', '刷新'],
        ['page:mail', '通信中心'],
      ],
      2,
    );
    return;
  }
  if (p.name === 'peer') {
    const has = (key: string) => h.mail[key].some((a: any) => a.id === m.id);
    const rel = has('friends')
      ? 'remove'
      : has('incoming')
        ? 'accept'
        : has('outgoing')
          ? 'withdraw'
          : 'request';
    const plus = h.owned('tea-stickers');
    d.title(m.name, 98);
    d.hint('编号  ' + m.publicId + '  /  ' + (has('online') ? '在线' : '离线'), 142);
    d.row(
      [
        [
          'friend:' + rel,
          { remove: '移除好友', accept: '同意申请', withdraw: '撤回申请', request: '加为好友' }[
            rel
          ],
          true,
        ],
        has('incoming') ? ['friend:decline', '婉拒'] : ['send', '私信'],
      ],
      172,
      54,
    );
    d.row(
      [
        ['sticker:hello', '挥手'],
        ['sticker:praise', '鼓掌', false, !plus],
        ['sticker:taunt', '接招', false, !plus],
      ],
      233,
      54,
    );
    if (h.room?.status === 'waiting' && !h.room.quickMatch)
      d.row([['invite', '邀请到我的房间', true]]);
    else
      d.row([
        ['room:create', '创建约战房', true, o.inRoom],
        ['page:mail', '查看通信'],
      ]);
    return;
  }
  if (p.name === 'mail') {
    d.tabs(['作战公告', '约战', '私信', '公开大厅']);
    const actions: Button[] = [['refresh', '刷新']];
    if (p.tab === 3) actions.push(['broadcast', '大厅发言', true]);
    else actions.push(['page:friends', '查看战友']);
    d.list(
      o.messageList,
      118,
      298,
      (r, x, y, w, height) => {
        const fresh = r.playerId !== h.owner && !h.seen.includes((r.title ? 'a' : 'm') + r.id);
        d.panel(x, y, w, height - 5, d.ink, h.claimable(r) ? gold : '#8fb5c657');
        const owner =
          r.title ||
          (r.playerId === h.owner
            ? '我' + (r.recipientName ? ' → ' + r.recipientName : '')
            : r.name);
        if (fresh) d.disk(x + 12, y + height * 0.47, 4, gold);
        d.text(
          display(owner, 22),
          x + 24,
          y + height * 0.29,
          w - 120,
          15,
          fresh ? gold : white,
          0,
          true,
        );
        d.text(
          display(r.body || r.text, Math.floor((w - 100) / 14)),
          x + 24,
          y + height * 0.68,
          w - 102,
          13,
          muted,
        );
        d.text(
          h.claimable(r) ? '可领取' : '查看',
          x + w - 80,
          y + height * 0.45,
          64,
          15,
          d.accent,
          2,
        );
        d.hot('letter:' + r.id, owner, x, y, w, height - 5);
      },
      ['暂无公告。', '还没有收到约战。', '从战友名片发送私信。', '成为第一个发言的人。'][p.tab],
      actions,
    );
    return;
  }
  const msg = wrap(m.body || m.text, Math.floor((d.w - 60) / 16));
  const buttons: Button[] = [];
  if (m.compensation) {
    const latest = h.mail.announcements.find((s: any) => s.id === m.id);
    const got = h.wallet.receipts.includes('bulletin:' + m.id);
    const can = latest && h.claimable(latest);
    buttons.push([
      'trade:claim:' + m.id,
      got ? '已领取' : can ? '领取 ' + m.compensation.coins + ' 金币' : '已截止',
      true,
      !can,
    ]);
    d.hint(
      '北京时间  ' +
        new Date(m.compensation.claimUntil + 28800000)
          .toISOString()
          .slice(5, 16)
          .replace('T', ' ') +
        '  截止',
      280,
    );
  } else if (!m.title) {
    if (m.playerId !== h.owner) buttons.push(['reply', '回复']);
    if (m.roomCode) buttons.push(['room:join:' + m.roomCode, '接受约战', true, o.inRoom]);
  }
  const index = d.pager(Math.ceil(msg.length / 6), buttons);
  d.panel(0, 64, d.w, 195);
  d.text(m.title || m.name, 22, 92, d.w - 44, 18, d.accent, 0, true);
  msg
    .slice(index * 6, index * 6 + 6)
    .forEach((line, i) => d.text(line, 22, 123 + i * 22, d.w - 44, 15));
}
function rankings(d: Deck) {
  const o = d.op,
    p = o.current,
    t = o.team,
    index = p.tab;
  const level = index === 1 || index === 2;
  d.tabs(['进度', '用时', '得分', '对战积分', '胜率']);
  if (!t.online) {
    d.hint('本机通关记录 · 联机后可查看五项榜单', 157);
    d.title(Object.keys(t.book).length + '  /  ' + t.levels.length, 213);
    d.row([['reconnect', '连接服务', true, !t.configured]]);
    return;
  }
  const format = (n: number) => [n + ' 关', clock(n), n + ' 分', n + ' 分', n + '%'][index];
  const rows = p.data?.entries || [];
  const i = d.pager(
    Math.ceil(rows.length / 3),
    level
      ? [
          ['level:-1', '上一关'],
          ['level:1', '下一关'],
        ]
      : [['refresh', '刷新']],
  );
  const me = p.data?.me;
  d.text(
    (level ? '第 ' + p.level + ' 关     ' : '') +
      (me ? '我的排名  ' + me.rank + '    ·    ' + format(me.value) : '暂无个人记录'),
    12,
    134,
    d.w - 24,
    15,
    gold,
    1,
    true,
  );
  if (!rows.length) d.hint(o.busy ? '正在载入…' : '暂无上榜记录', 211);
  rows.slice(i * 3, i * 3 + 3).forEach((r: any, n: number) => {
    const y = 141 + n * 54;
    d.panel(0, y, d.w, 46);
    d.text(r.rank, 10, y + 23, 55, 19, r.rank < 4 ? gold : muted, 1, true);
    d.text(r.name, 80, y + 23, d.w - 235, 16, r.id === t.owner ? d.accent : white);
    d.text(format(r.value), d.w - 156, y + 23, 135, 16, white, 2, true);
    d.hot('person:' + r.id, r.name, 0, y, d.w, 52);
  });
}
function records(d: Deck) {
  const o = d.op,
    t = o.team,
    p = o.current;
  d.tabs(['本机交锋', '联机战绩']);
  const entries = p.tab ? t.history : o.localHistory;
  const actions: Button[] = p.tab
    ? [t.online ? ['refresh', '刷新'] : ['reconnect', '连接服务', true, !t.configured]]
    : [];
  d.list(
    entries,
    118,
    298,
    (r, x, y, w, h) => {
      d.panel(x, y, w, h - 5);
      const title = p.tab
        ? r.verdict === 3
          ? '胜利'
          : r.verdict === 1
            ? '平局'
            : '失利'
        : r.title;
      d.text(title, 18, y + h * 0.45, w * 0.27, 18, white, 0, true);
      const desc = p.tab ? (r.rated ? '计分' : '友谊赛') : r.mode === 'relay' ? '同机挑战' : '陪练';
      d.text(desc + '   ·   ' + clock(r.time), w * 0.32, y + h * 0.45, w * 0.33, 15, d.accent, 1);
      d.text(
        new Date(r.when + 28800000).toISOString().slice(5, 16).replace('T', ' '),
        w * 0.66,
        y + h * 0.45,
        w * 0.31,
        14,
        muted,
        2,
      );
    },
    p.tab && !t.online ? '连接服务后查看联机战绩。' : '尚无交锋记录，完成对战后在这里回顾。',
    actions,
  );
}
function simple(d: Deck) {
  const o = d.op,
    t = o.team,
    p = o.current;
  switch (p.name) {
    case 'practice-offer':
      d.title('暂时无法开始计分局', 126);
      d.hint(p.data.body, 184);
      d.hint('也可在基地的档案页切回本机进度。', 231);
      d.row([
        ['home', '返回主页'],
        ['practice-offline', '离线练习', true],
      ]);
      break;
    case 'confirm':
      d.title(p.data.title, 123);
      d.hint(p.data.body, 196);
      d.row([
        ['back-cancel', '取消'],
        ['confirm', '确认', true],
      ]);
      break;
    case 'pause-match':
      d.title(o.fight?.online ? '对战进行中' : '本机暂停', 130);
      d.hint(
        o.fight?.online
          ? '剩余 ' + o.fight.remaining + ' 秒 · 联机对手仍在行动'
          : '在此期间计时与操控已冻结。',
        195,
      );
      d.row([
        ['leave', '离开对战'],
        ['resume', '继续行动', true],
      ]);
      break;
    case 'invitation':
      d.title('加入房间   ' + p.data, 132);
      d.hint(o.status, 197);
      d.row([
        ['back-cancel', '暂不加入'],
        ['room:join:' + p.data, '接受约战', true, !t.configured],
      ]);
      break;
    case 'help': {
      const topic = guide[p.data] || guide.station;
      d.title(topic[0], 94);
      const duel = ['online', 'room', 'duel-end', 'pause-match'].includes(p.data);
      const msg = topic[1] + (duel ? ' ' + t.engine.rules : '');
      const lines = wrap(msg, Math.floor((d.w - 50) / 16));
      lines.forEach((line, i) => d.text(line, 20, 143 + 24 * i, d.w - 40, 16, white, 1));
      d.row([
        ['hints-toggle', o.hints.all ? '开启新手提示' : '跳过新手提示'],
        ['back-cancel', '知道了', true],
      ]);
      break;
    }
    case 'loadout':
      d.title(o.assist ? '特训已就绪' : '选择单人增援', 107);
      d.hint(
        o.front
          ? '重甲增加 40 生命，速射缩短 25% 射击间隔。'
          : '重甲增加 40 护盾，重装额外携带两枚导弹。',
        164,
      );
      d.hint('仅单人练习生效。普通战役可随时免费恢复。', 210);
      d.row([
        ['assist:none', '标准装备', !o.assist],
        ['assist:guard', '重甲', o.assist === 'guard'],
        ['assist:power', o.front ? '速射' : '重装', o.assist === 'power'],
      ]);
      break;
  }
}
function alias(d: Deck) {
  const parts = d.op.aliasParts;
  d.title(parts.join(''), 96);
  const pitch = (d.w + 8) / 3;
  parts.forEach((word, i) => {
    const x = i * pitch,
      w = pitch - 8;
    d.button('part:' + i + ':prev', '−', x, 130, w, 57);
    d.text(word, x, 209, w, 20, d.accent, 1, true);
    d.button('part:' + i + ':next', '＋', x, 230, w, 57);
  });
  d.row([
    ['shuffle', '随机生成'],
    ['alias-save', '使用呼号', true, parts.join('') === d.op.me],
  ]);
}
function radioPanel(d: Deck) {
  const o = d.op,
    draft = o.current.data;
  const peer = draft.peer,
    delay = o.team.messageDelay;
  d.hint(peer ? '私信给  ' + display(peer.name, 16) : '公开大厅  /  全体玩家可见', 86);
  d.list(
    o.phrases,
    112,
    296,
    (line, x, y, w, h, i) => {
      d.button('phrase:' + i, line, x, y, w, h - 2, i === draft.choice);
    },
    '',
    [
      ['back-cancel', '取消'],
      [
        'transmit',
        delay ? '稍候 ' + delay + ' 秒' : peer ? '发送私信' : '公开发送',
        true,
        !!delay || !o.phrases[draft.choice],
      ],
    ],
    2,
  );
}
function privacy(d: Deck) {
  const o = d.op,
    p = o.current;
  const game = o.front ? '灰烬防线' : '零域';
  const native = !!(globalThis as any).wx;
  const platform = native ? '微信' : 'TapTap';
  const company = '上海能工智人科技有限公司';
  const chapters = [
    [
      '本机档案',
      o.front
        ? '设置、关卡、道具和练习战绩保存在设备上，用于恢复进度。选本机模式可玩单人任务和陪练，不登录游戏服务器，不加载激励广告。清除应用或网站数据可能使本机进度和访客身份无法找回。'
        : '设备保存声音、动态效果、操作灵敏度和本机任务进度，用于续玩。清除应用或网站数据可能使本机进度和访客身份无法找回。',
    ],
    [
      '联机和进度',
      (o.front ? '选择联网后，' : '联网版启动时默认连接，') +
        '游戏服务器生成访客编号，设备保存登录凭据。我们处理网络地址以提供连接及限制异常访问，保存进度、任务、钱包与兑换记录以便续玩。上传对局操作与得分用于同步、回放校验及排行榜。',
    ],
    [
      '昵称和战友',
      '游戏内呼号、编号、在线状态与战绩可能向其他玩家展示。服务器保存游戏内战友关系、房间与消息，用于约战和通信。大厅消息公开，私信发给指定玩家。' +
        (native
          ? '请勿填写真实姓名、联系方式或其他隐私。'
          : '呼号由游戏内词组组合，通信使用预设短语与贴纸。'),
    ],
    [
      '邀请和平台服务',
      '只有点复制时才把邀请写入剪贴板，不读取剪贴板内容。不会读取' +
        platform +
        '好友列表、头像或昵称。若渠道支持激励视频，联网后可向' +
        platform +
        '预加载广告。自愿观看后按平台返回的完播状态发奖。平台自身服务适用其隐私规则。',
    ],
    [
      '选择与管理',
      (o.front
        ? '在首页打开隐私政策可撤回联网同意并切回本机。'
        : '从飞行员档案切回本机可停止同步在线进度。') +
        '已上传的进度、消息与兑换记录不会随切换自动删除。需要查询、更正或删除时，请通过' +
        platform +
        '游戏反馈渠道联系开发者并说明游戏编号，不要公开个人信息。请遵守平台适龄与防沉迷要求。',
    ],
  ];
  const reading = p.name === 'policy';
  const box = Math.min(d.w - 8, reading ? 634 : 530);
  const left = reading ? (d.w - box) / 2 : Math.max(4, (d.w - box) * 0.16);
  const x = left + 20,
    w = box - 40,
    gap = 10;
  const line = Math.max(d.min, 53);
  const bottom = 338 - line;
  const header = reading ? '隐私政策' : '选择游戏模式';
  d.panel(left, 10, box, 340, o.front ? '#121b20f3' : '#071e31f3', d.accent);
  d.line(left, 12, left + 68, 12, d.accent, 4);
  d.emblem(x + 13, 42, 13, 'profile');
  d.text(game + '  /  ' + header, x + 36, 42, w - 36, 22, white, 0, true);
  d.text(
    company + (o.front ? '     ·     2026.12.25' : '     ·     2026.12.26'),
    x,
    73,
    w,
    14,
    muted,
  );
  d.line(x, 91, x + w, 91, '#92bcca61');
  if (reading) {
    const index = Math.min(chapters.length - 1, p.index);
    const [title, body] = chapters[index];
    d.text(title, x, 112, w - 92, 19, d.accent, 0, true);
    d.text(index + 1 + '  /  ' + chapters.length, x + w - 88, 112, 88, 16, muted, 2);
    const rows = wrap(body, Math.floor((w - 4) / 16));
    const pitch = Math.min(24, (bottom - 140) / rows.length);
    rows.forEach((row, i) => d.text(row, x, 143 + i * pitch, w, 16, white));
    const c = (w - 2 * gap) / 3;
    d.button('back', '返回', x, bottom, c, line);
    d.button('policy-prev', '上一页', x + c + gap, bottom, c, line, false, !index);
    if (index + 1 === chapters.length)
      d.button('back-cancel', '读完返回', x + 2 * (c + gap), bottom, c, line, true);
    else d.button('policy-next', '下一页', x + 2 * (c + gap), bottom, c, line, true);
  } else {
    const online = o.privacyChoice === true;
    d.text('本机游玩', x, 117, 90, 17, d.accent, 0, true);
    d.text('单人任务和陪练，进度保存在这台设备。', x + 90, 117, w - 90, 16);
    d.text('联网游玩', x, 155, 90, 17, d.accent, 0, true);
    d.text('保存访客编号、呼号、进度与游戏内好友。', x + 90, 155, w - 90, 16);
    d.text('可参与对战、排行，自选激励视频。', x + 90, 180, w - 90, 16);
    d.button('policy', '查看《隐私政策》全文', x, bottom - line - 10, w, line);
    const c = (w - gap) / 2;
    d.button('privacy-local', online ? '撤回同意，转本机' : '仅在本机玩', x, bottom, c, line);
    d.button(
      online ? 'back' : 'privacy-online',
      online ? '保持当前设置' : '同意并联网',
      x + c + gap,
      bottom,
      c,
      line,
      true,
    );
  }
  if (o.toast) notices(d);
}

export function paint(d: Deck) {
  const o = d.op,
    p = o.current;
  if (!p) return;
  const h = o.team,
    key = p.name;
  if (key === 'privacy' || key === 'policy') return privacy(d);
  const fallback = guide[key] || guide.station;
  const title =
    key === 'station'
      ? o.front
        ? '前线战团'
        : '中队基地'
      : key === 'online'
        ? h.engine.title
        : fallback[0];
  const caption =
    key === 'online'
      ? h.engine.rules
      : key === 'station'
        ? h.online
          ? o.status + '    /    云端档案'
          : o.status + '    /    ' + (o.front ? '熔炉行动' : '破云截击')
        : fallback[1];
  const locked = !h.online && ['friends', 'mail', 'rooms'].includes(key);
  const step: [string, string] | undefined =
    o.hints.all || o.hints[key] || o.toast
      ? undefined
      : locked
        ? ['reconnect', '联网后解锁此功能']
        : key === 'room' && h.room?.quickMatch
          ? ['leave', '匹配成功后自动开战']
          : key === 'item' && h.owned(p.data.id)
            ? ['apply:', '装配后在出击时生效']
            : key === 'item' && p.data.slot !== '皮肤'
              ? ['back', '点返回可继续挑选外观']
              : key === 'detail' && !p.data.compensation
                ? ['back', '点返回可阅读其他消息']
                : key === 'online' && o.inRoom
                  ? ['room:recover', '先返回上一次的房间']
                  : firstSteps[key];
  d.highlight = step?.[0] || '';
  d.header(
    title,
    o.toast || display(step ? '指引  ' + step[1] : caption, Math.floor((d.w - 183) / 13)),
  );
  if (!h.online && ['friends', 'mail', 'rooms'].includes(key)) {
    d.title(h.serviceClosed ? '联机暂未开放' : '连接后使用' + title, 141);
    d.hint(h.configured ? o.status : '此版本支持单人和同机挑战，未配置联机。', 218);
    d.row([
      ['back-cancel', '返回'],
      ['reconnect', '连接服务', true, !h.configured || h.connecting],
    ]);
    return;
  }
  switch (key) {
    case 'alias':
      alias(d);
      break;
    case 'radio':
      radioPanel(d);
      break;
    case 'station':
      station(d);
      break;
    case 'online':
      arena(d);
      break;
    case 'room':
      waiting(d);
      break;
    case 'duel-end':
      finish(d);
      break;
    case 'profile':
      profile(d);
      break;
    case 'orders':
      orders(d);
      break;
    case 'shop':
    case 'bag':
      shop(d, key === 'bag');
      break;
    case 'item':
      item(d);
      break;
    case 'wheel':
    case 'odds':
    case 'history':
      wheel(d);
      break;
    case 'rooms':
    case 'friends':
    case 'peer':
    case 'mail':
    case 'detail':
      social(d);
      break;
    case 'ranks':
      rankings(d);
      break;
    case 'records':
      records(d);
      break;
    default:
      simple(d);
  }
  transition(d);
}
export function transition(d: Deck) {
  const o = d.op;
  if (o.intro) {
    const width = d.w * 0.5 * (1 - Math.min(1, (Date.now() - o.shutter) / 410)) ** 2;
    if (width > 2)
      for (const x of [0, d.w - width]) d.panel(x, 0, width, 360, '#06141bec', d.accent);
  }
}
