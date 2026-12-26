import { SPIN_COST, MAX_PAID_SPINS } from './sortie/club-wallet.js';
import { wheelAngle, trainingDrops, dropLabel } from './core/presentation';
import { Deck, wrap, clock } from './sortie/Deck';
import { difficultyNames } from './sortie/Fight';
import { guide, transition } from './sortie/Panels';
import type { Operations } from './sortie/Operations';
import type { UI } from './UI';
import { heading, sheet } from './Cockpit';
const white = '#f4faff',
  muted = '#b2cede',
  blue = '#81e1ff',
  gold = '#ffce79';
const badges: Record<string, number> = {
  profile: 0,
  orders: 1,
  shop: 2,
  bag: 3,
  wheel: 4,
  friends: 5,
  mail: 6,
  ranks: 7,
  loadout: 8,
  skin: 8,
  aurora: 9,
  ember: 10,
  polar: 11,
  copper: 12,
  tactical: 13,
  comet: 14,
  shutter: 15,
  'tea-stickers': 16,
  coins: 17,
};
const titles: Record<string, string> = {
  station: '中队',
  orders: '任务与签到',
  shop: '军需商店',
  bag: '我的背包',
  friends: '战友',
  mail: '信箱',
  online: '空中对决',
  ranks: '排行榜',
  profile: '飞行员档案',
  records: '对战记录',
  loadout: '特训装备',
};
type Action = [string, string, boolean?, boolean?];

export class FlightDeck extends Deck {
  declare ui: UI;
  constructor(op: Operations, ui: UI) {
    super(op, ui);
    const a = ui.safe;
    this.scale = Math.min(a.height / 360, a.width / 460);
    this.min = Math.max(43, 44 / (this.scale * ui.scale));
    this.w = Math.min(980, a.width / this.scale);
    this.x = a.left + (a.width - this.w * this.scale) * 0.5;
    this.y = a.top;
    this.accent = ui.accent;
    this.ink = '#0c2337ee';
  }
  panel(x: number, y: number, w: number, h: number, fill = this.ink, stroke = '#89a9c04d') {
    const u = this.ui,
      k = this.scale,
      px = this.x + x * k,
      py = this.y + y * k;
    u.plate(px, py, w * k, h * k, fill, stroke, Math.min(6, h / 7) * k);
    if (h > 40) u.line(px + 8 * k, py + k, px + w * k - k, py + k, '#c9eaff1e', 1.4 * k);
  }
  emblem(x: number, y: number, r: number, kind: string, color = this.accent) {
    if (this.op.current.name === 'item') kind = this.op.current.data.id;
    if (!(kind in badges)) return super.emblem(x, y, r, kind, color);
    this.ui.badge(
      badges[kind],
      this.x + x * this.scale,
      this.y + y * this.scale,
      r * this.scale * 2.45,
    );
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    primary = false,
    disabled = false,
  ) {
    const u = this.ui,
      k = this.scale,
      selected = /^(tab|mode|assist|phrase):/.test(id);
    const px = this.x + x * k,
      py = this.y + y * k;
    if (id === 'reconnect' && this.op.team.connecting)
      u.spinner(px + (w * k) / 2, py + (h * k) / 2, this.op.bridge.reduced());
    else if (selected) {
      const on = u.pressed.has(id);
      this.panel(
        x,
        y + 3,
        w,
        h - 6,
        on ? '#366286' : primary ? '#16435d' : '#0c2234d9',
        primary ? '#71cee6a8' : '#5985a458',
      );
      if (primary) this.line(x + 1, y + h - 4, x + w - 6, y + h - 4, blue, 2.5);
      this.text(label, x + 4, y + h / 2, w - 8, 16, primary ? blue : white, 1, true);
    } else if (id === 'previous' || id === 'forward') {
      this.disk(x + w / 2, y + h / 2, 17, u.pressed.has(id) ? '#427181' : '#06192a44', '#95b4dc40');
      u.icon(
        id === 'previous' ? 'back' : 'chevron',
        px + (w * k) / 2,
        py + (h * k) / 2,
        21 * k,
        disabled ? '#627581' : white,
      );
    } else {
      u.keycap(
        id,
        label,
        px,
        py + k * 2,
        w * k,
        (h - 4) * k,
        primary,
        '',
        disabled,
        Math.min(h * 0.36, 17) * k,
      );
    }
    this.hot(id, label, x, y, w, h, disabled);
  }
  row(items: Action[], y = 304, h = 54) {
    const art: Record<string, number> = {
      'page:shop': 2,
      'page:bag': 3,
      'page:wheel': 4,
      'page:friends': 5,
      'page:mail': 6,
      'page:ranks': 7,
      'page:orders': 1,
    };
    if (y !== 304 || items.length < 2 || !items.some(([id]) => id in art || id === 'page:records'))
      return super.row(items, y, h);
    const icon = (id: string, primary?: boolean) =>
      !primary &&
      (id in art ||
        id === 'page:records' ||
        id === 'home' ||
        (id === 'reconnect' && this.op.team.online));
    const icons = items.filter(([id, , primary]) => icon(id, primary)).length;
    const side = Math.max(this.min, 53);
    const gap = 9;
    const width = Math.min(
      270,
      (this.w - (items.length - 1) * gap - icons * side) / Math.max(1, items.length - icons),
    );
    let x = (this.w - (items.length - 1) * gap - icons * side - (items.length - icons) * width) / 2;
    for (const [id, label, primary, disabled] of items) {
      if (!icon(id, primary)) {
        this.button(id, label, x, y, width, h, primary, disabled);
        x += width + gap;
        continue;
      }
      const cx = x + side / 2,
        cy = y + h / 2;
      this.hot(id, label, x, y, side, h, disabled);
      this.disk(cx, cy, 20, this.ui.pressed.has(id) ? '#427da7ce' : '#07182b48', '#95ccee54');
      if (id in art)
        this.ui.badge(art[id], this.x + cx * this.scale, this.y + cy * this.scale, 33 * this.scale);
      else
        this.ui.icon(
          id === 'home' ? 'home' : id === 'reconnect' ? 'refresh' : 'history',
          this.x + cx * this.scale,
          this.y + cy * this.scale,
          22 * this.scale,
        );
      if (id === 'page:mail' && this.op.team.unread) this.disk(cx + 13, cy - 13, 3.6, '#ff753b');
      x += side + gap;
    }
  }
  header(title: string) {
    const o = this.op,
      u = this.ui,
      a = u.safe,
      t = o.team,
      cy = a.top + u.touch / 2;
    heading(u, titles[o.current.name] || title);
    const wheel = o.current.name === 'wheel';
    const right = u.headerRight - u.touch * (wheel ? 2 : 1);
    if (wheel) {
      u.shortcut('page:odds', '查看概率', 'help', right, a.top, o.spinning || !!o.busy);
      u.shortcut(
        'page:history',
        '中奖记录',
        'history',
        right + u.touch,
        a.top,
        o.spinning || !!o.busy,
      );
    } else {
      u.hot('guide', '帮助', right, a.top, u.touch, u.touch);
      u.icon('help', right + u.touch / 2, cy, 21, u.pressed.has('guide') ? gold : white);

      if (!o.hints.all && !o.hints[o.current.name])
        u.circle(right + u.touch / 2 + 10, cy - 10, 3.2, gold, '#102034');
    }
    const start = a.left + u.touch + Math.min(200, a.width * 0.32);
    if (o.busy || t.connecting) {
      u.spinner(right - 24, cy, o.bridge.reduced());
      return;
    }
    const notice = wheel && o.toast === o.spinResult ? '' : o.toast;
    const meta =
      notice ||
      (o.current.name === 'ranks' ? '仅显示昵称    ' : '') +
        (t.online ? '在线   ' : '本机   ') +
        '◈  ' +
        t.wallet.balance;
    u.text(
      'section-meta',
      meta,
      start,
      cy,
      notice ? 15 : 14,
      notice ? blue : gold,
      Math.max(60, right - start - 6),
      2,
      true,
    );
  }

  private stock(bag: boolean) {
    const o = this.op,
      t = o.team,
      w = this.w;
    this.header(bag ? '背包' : '商店');
    const goods = t.goods.filter(
      (g: any) => (!bag || t.owned(g.id)) && (t.online || g.id !== 'tea-stickers'),
    );
    const cols = 4,
      pitch = (w + 9) / cols;
    goods.forEach((g: any, i: number) => {
      const id = 'gear:' + g.id,
        x = (i % cols) * pitch,
        y = 64 + Math.floor(i / cols) * 119;
      const owned = t.owned(g.id),
        equipped = t.gear[g.slot] === g.id;
      const width = pitch - 9,
        active = this.ui.pressed.has(id);
      const tint =
        (
          { aurora: '#78e4db', ember: '#fb9369', copper: '#ffce61', comet: '#ae9bfa' } as Record<
            string,
            string
          >
        )[g.id] || blue;
      this.panel(x, y, width, 110, active ? '#28557a' : this.ink, equipped ? gold : '#7dacc760');
      this.line(x + 8, y + 1, x + width * 0.31, y + 1, tint, 2);
      const compact = width < 163;
      const artX = compact ? x + width / 2 : x + width * 0.215;
      const artY = y + (compact ? 29 : 52);
      this.emblem(artX, artY, compact ? 20 : Math.min(30, width * 0.15), g.id, tint);
      const left = compact ? x + 5 : x + width * 0.43,
        span = width - (left - x) - 6;
      if (!compact) this.text(g.slot, left, y + 24, span, 13, tint);
      this.text(g.name, left, y + (compact ? 67 : 51), span, 17, white, compact ? 1 : 0, true);
      this.text(
        equipped ? '已装备' : owned ? '已拥有' : g.price + ' 金币',
        left,
        y + (compact ? 91 : 82),
        span,
        14,
        owned ? blue : gold,
        compact ? 1 : 0,
        true,
      );
      this.hot(id, g.name, x, y, width, 110);
    });
    if (!goods.length) {
      this.emblem(w / 2, 133, 34, 'bag');
      this.text('暂时没有装备', 0, 205, w, 19, white, 1, true);
      this.text('在商店兑换外观，或试试每日补给', 0, 238, w, 15, muted, 1);
    }
    const sign = t.wallet.lastSign !== t.day;
    this.row([
      [bag ? 'page:shop' : 'page:bag', bag ? '前往商店' : '我的背包'],
      ['page:wheel', '每日补给'],
      ['page:orders', sign ? '签到领金币' : '任务奖励', true],
    ]);
  }
  private orders() {
    const t = this.op.team,
      w = this.w,
      sw = Math.min(222, w * 0.293),
      x = sw + 15;
    this.header('任务与签到');
    const signed = t.wallet.lastSign === t.day;
    this.panel(0, 64, sw, 228, '#102e45f0');
    this.emblem(sw / 2, 121, 34, 'coins');
    this.text('每日签到', 8, 187, sw - 16, 20, white, 1, true);
    this.text('+30 金币', 8, 223, sw - 16, 22, gold, 1, true);
    this.text('每天零点刷新', 8, 267, sw - 16, 14, muted, 1);
    this.button('trade:sign', signed ? '今日已签到' : '签 到', 0, 303, sw, 55, true, signed);
    const spacing = (this.w - x + 9) / 2;
    t.jobs.forEach((job: any, i: number) => {
      const l = x + (i % 2) * spacing,
        y = 64 + Math.floor(i / 2) * 78,
        width = spacing - 9;
      const done = Math.min(job.target, job.progress),
        active = !job.claimed && done >= job.target;
      const key = 'trade:task:' + job.id;
      this.panel(
        l,
        y,
        width,
        71,
        this.ui.pressed.has(key) ? '#24516e' : this.ink,
        active ? gold : '#799bb953',
      );
      this.text(job.label, l + 11, y + 20, width - 64, 15, white, 0, true);
      this.text('+' + job.coins, l + width - 60, y + 20, 50, 15, gold, 2, true);
      if (active) {
        this.line(l + 11, y + 53, l + width - 14, y + 53, gold, 2);
        this.text('领取', l + 9, y + 43, width - 18, 15, gold, 1, true);
      } else {
        const len = width - 80;
        this.panel(l + 11, y + 47, len, 5, '#25445d', '');
        if (done) this.panel(l + 11, y + 47, (len * done) / job.target, 5, blue, '');
        this.text(
          job.claimed ? '已领取' : done + ' / ' + job.target,
          l + width - 63,
          y + 49,
          53,
          14,
          job.claimed ? blue : muted,
          2,
        );
      }
      this.hot(key, job.claimed ? '已领取' : '领取 ' + job.label, l, y, width, 71, !active);
    });
    const side = Math.max(this.min, 54);
    for (const [i, id, label] of [
      [0, 'wheel', '补给转盘'],
      [1, 'shop', '军需商店'],
    ] as const) {
      const cx = this.w - side / 2 - (1 - i) * (side + 10);
      this.hot('page:' + id, label, cx - side / 2, 303, side, 55);
      this.disk(
        cx,
        330,
        20,
        this.ui.pressed.has('page:' + id) ? '#427da7ce' : '#07182b48',
        '#95ccee54',
      );
      this.emblem(cx, 330, 14, id);
    }
  }

  private callsign() {
    this.header('更换呼号');
    const parts = this.op.aliasParts,
      step = (this.w + 9) / 3;
    this.panel(0, 68, this.w, 91);
    this.emblem(this.w * 0.5 - 112, 114, 25, 'profile');
    this.text(parts.join(''), this.w * 0.5 - 61, 114, 218, 28, white, 0, true);
    const keyWidth = Math.max(48, this.min);
    parts.forEach((part, i) => {
      const x = i * step,
        w = step - 9;
      this.panel(x, 171, w, 113);
      this.text(['前缀', '代号', '尾号'][i], x + 6, 195, w - 12, 14, muted, 1);
      this.text(part, x + keyWidth, 241, w - 2 * keyWidth, 22, gold, 1, true);
      for (const dir of ['prev', 'next']) {
        const left = dir === 'prev' ? x : x + w - keyWidth,
          id = 'part:' + i + ':' + dir;
        this.hot(id, (dir === 'prev' ? '上一项' : '下一项') + part, left, 211, keyWidth, 61);
        this.ui.icon(
          dir === 'prev' ? 'back' : 'chevron',
          this.x + (left + keyWidth / 2) * this.scale,
          this.y + 241 * this.scale,
          19 * this.scale,
          this.ui.pressed.has(id) ? gold : blue,
        );
      }
    });
    this.row([
      ['shuffle', '随机生成'],
      ['alias-save', '使用呼号', true, parts.join('') === this.op.me],
    ]);
  }

  private pilot() {
    const o = this.op,
      t = o.team,
      w = this.w;
    this.header('飞行员档案');
    this.panel(0, 65, w, 127);
    this.emblem(61, 129, 35, 'profile');
    const full = o.me;
    this.text(full, 122, 106, w - 265, 23, white, 0, true);
    this.text(
      t.online ? '编号  ' + t.mail.me.publicId : t.storage.volatile ? '临时进度' : '本机进度',
      122,
      151,
      w - 265,
      15,
      muted,
    );
    if (t.online) this.button('rename', '改呼号', w - 125, 101, 108, 54);
    const stage = t.online ? t.confirmed : Math.max(0, ...Object.keys(t.book).map(Number));
    const tile = (w + 8) / 3;
    [
      ['完成对局', t.wallet.games],
      ['通过任务', stage + ' / ' + t.levels.length],
      ['持有金币', t.wallet.balance],
    ].forEach(([label, value], i) => {
      const x = i * tile;
      this.panel(x, 202, tile - 8, 87);
      this.text(String(label), x + 7, 225, tile - 22, 14, muted, 1, true);
      this.text(String(value), x + 7, 263, tile - 22, 23, i === 2 ? gold : white, 1, true);
    });
    const options: Action[] = [
      ['page:records', '对战记录'],
      ['page:ranks', '排行榜'],
    ];
    if (t.online) options.unshift(['local-profile', '本机档案']);
    options.push(
      t.pending
        ? ['verify', '核验成绩', true]
        : [
            'reconnect',
            t.online ? '刷新资料' : t.connecting ? '连接中' : '连接服务',
            true,
            !t.configured || t.connecting,
          ],
    );
    this.row(options);
  }
  private peer() {
    const o = this.op,
      t = o.team,
      m = o.current.data;
    this.header('战友名片');
    const has = (k: string) => t.mail[k].some((v: any) => v.id === m.id);
    const h = has('incoming'),
      friend = has('friends'),
      outgoing = has('outgoing');
    const relation = friend ? 'remove' : h ? 'accept' : outgoing ? 'withdraw' : 'request';
    const label = friend ? '移除好友' : h ? '同意申请' : outgoing ? '撤回申请' : '加为好友';
    this.panel(0, 65, this.w, 98);
    this.emblem(51, 114, 27, 'friends');
    this.text(m.name, 105, 97, this.w - 257, 21, white, 0, true);
    this.text(
      '编号 ' + m.publicId + '   ·   ' + (has('online') ? '在线' : '离线'),
      105,
      133,
      this.w - 244,
      14,
      has('online') ? blue : muted,
    );
    this.button('friend:' + relation, label, this.w - 144, 87, 128, 54, !(friend || outgoing));
    const extra = t.owned('tea-stickers');
    this.row(
      [h ? ['friend:decline', '婉拒申请'] : ['send', '发私信'], ['page:mail', '查看信箱']],
      171,
    );
    this.row(
      [
        ['sticker:hello', '挥手'],
        ['sticker:praise', '鼓掌', false, !extra],
        ['sticker:taunt', '接招', false, !extra],
      ],
      233,
    );
    const inLobby = t.room?.status === 'waiting' && !t.room.quickMatch;
    const bw = Math.min(315, this.w * 0.71);
    this.button(
      inLobby ? 'invite' : 'room:create',
      inLobby ? '邀请到我的房间' : '创建约战房',
      (this.w - bw) * 0.5,
      303,
      bw,
      55,
      true,
      !inLobby && o.inRoom,
    );
  }
  private letter() {
    const o = this.op,
      t = o.team,
      m = o.current.data;
    const msg = wrap(m.body || m.text, Math.floor((this.w - 60) / 16));
    this.header('消息详情');
    const buttons: Action[] = [];
    const own = m.playerId === t.owner;
    if (!own && !m.title) buttons.push(['reply', '回复', !m.roomCode]);
    if (m.roomCode) buttons.push(['room:join:' + m.roomCode, '接受约战', true, o.inRoom]);
    const index = this.pager(Math.ceil(msg.length / 5), buttons);
    const lines = msg.slice(index * 5, index * 5 + 5);
    const h = 114 + lines.length * 24,
      y = 70 + (218 - h) * 0.22;
    this.panel(0, y, this.w, h);
    this.emblem(36, y + 31, 16, m.roomCode ? 'friends' : 'mail');
    this.text(m.title || m.name, 73, y + 31, this.w - 100, 19, white, 0, true);
    this.line(17, y + 58, this.w - 17, y + 58, '#70a4bf55');
    lines.forEach((l, i) => this.text(l, 24, y + 87 + i * 24, this.w - 49, 16, muted));
    if (m.roomCode) {
      this.emblem(27, 269, 14, 'loadout');
      this.text('房间号   ' + m.roomCode, 59, 269, this.w - 76, 17, gold, 0, true);
    }
  }
  private loadout() {
    this.header('特训装备');
    const options = [
      ['none', '标准', '正常计分', 'loadout'],
      ['guard', '重甲', '护盾 +40', 'shield'],
      ['power', '重装', '导弹 +2', 'missile'],
    ];
    if (this.ui.trainingIndex >= 0)
      options.push(['airdrop', '空投', dropLabel(this.ui.trainingIndex), 'video']);
    const col = (this.w + 10) / options.length;
    options.forEach(([gear, label, stat, image], i) => {
      const x = col * i,
        w = col - 10,
        active = (this.op.assist || 'none') === gear,
        id = 'assist:' + gear;
      this.panel(
        x,
        65,
        w,
        192,
        this.ui.pressed.has(id) ? '#255e80' : active ? '#163755' : this.ink,
        active ? blue : '#668dae66',
      );
      if (i === 0) this.emblem(x + w / 2, 119, 31, 'loadout');
      else
        this.ui.icon(
          image,
          this.x + (x + w / 2) * this.scale,
          this.y + 119 * this.scale,
          52 * this.scale,
          active ? blue : white,
        );
      this.text(label, x, 185, w, 21, active ? blue : white, 1, true);
      this.text(stat, x, 223, w, 15, muted, 1);
      if (active) this.line(x + 4, 254, x + w - 7, 254, blue, 3);
      this.hot(id, label, x, 65, w, 192);
    });
    this.hint('非标准装备仅用于单人练习，不计成绩', 279);
    const width = Math.min(296, this.w * 0.7);
    this.button('home', '返回首页', (this.w - width) / 2, 303, width, 55, true);
  }

  private base() {
    const o = this.op,
      t = o.team;
    this.header('中队');
    const names: [string, string, string, boolean?][] = [
      ['profile', '档案', o.me],
      [
        'orders',
        '任务',
        t.wallet.lastSign === t.day ? '今日已签到' : '签到 +30',
        t.wallet.lastSign !== t.day,
      ],
      [
        'wheel',
        '补给',
        t.wallet.lastDraw === t.day ? '查看奖池' : '免费一次',
        t.wallet.lastDraw !== t.day,
      ],
      ['shop', '商店', '涂装与特效'],
      ['bag', '背包', t.wallet.owned.length + ' 件物品'],
      ['loadout', '特训', o.assist ? '增援就绪' : '单人增援'],
      ['friends', '战友', t.online ? t.mail.onlineCount + ' 人在线' : '战友名册'],
      ['mail', '信箱', t.unread ? '有新消息' : '公告与消息', t.unread],
      ['ranks', '排行', '战绩榜单'],
    ];
    const step = (this.w + 9) / 3,
      vertical = o.gear['主题'] === 'tactical';
    names.forEach(([id, title, body, dot], i) => {
      const x = (vertical ? Math.floor(i / 3) : i % 3) * step,
        y = 63 + (vertical ? i % 3 : Math.floor(i / 3)) * 79;
      const width = step - 9,
        pad = Math.min(80, width * 0.34),
        key = 'page:' + id;
      this.panel(x, y, width, 71, this.ui.pressed.has(key) ? '#235478' : this.ink);
      this.emblem(x + pad / 2, y + 35, Math.min(21, pad * 0.32), id);
      if (dot) this.disk(x + width - 14, y + 12, 4, '#ff813d', '#fff3b8');
      this.text(title, x + pad, y + 22, width - pad - 12, 19, white, 0, true);
      this.text(body, x + pad, y + 48, width - pad - 10, 14, dot ? gold : muted);
      this.hot(key, title, x, y, width, 71);
    });
    this.row([
      ['page:records', '对战记录'],
      t.order
        ? ['trade:retry', '确认上笔']
        : t.pending
          ? ['verify', '核验成绩']
          : ['reconnect', t.online ? '刷新资料' : '连接服务', false, !t.configured || t.connecting],
      ['page:online', o.inRoom ? '返回房间' : '空中对决', true],
    ]);
  }
  private wheel() {
    const o = this.op,
      u = this.ui,
      t = o.team,
      w = t.wallet,
      free = w.lastDraw !== t.day;
    const left = this.w * 0.526,
      span = this.w - left - 9;
    const paid = free ? MAX_PAID_SPINS : Math.max(0, MAX_PAID_SPINS - (w.paidSpins || 0));
    const locked = !!o.busy || o.spinning || t.connecting || !!t.order;
    this.header('补给转盘');
    const items = o.spinStop >= 0 && u.spinItems.length ? u.spinItems : t.prizes;
    this.dial(items, o.spinStop);
    this.text(o.spinning ? '' : o.spinResult || '每日补给', left, 93, span, 21, gold, 1, true);
    if (o.spinning)
      this.ui.spinner(this.x + (left + span / 2) * this.scale, this.y + 93 * this.scale);
    this.text(
      '每日 0 点刷新   ·   金币加转剩余 ' + paid + ' / ' + MAX_PAID_SPINS + ' 次',
      left,
      127,
      span,
      14,
      muted,
      1,
    );
    const height = Math.max(this.min, 54);
    if (t.order)
      this.button('trade:retry', '确认上次领取', left, 151, span, height, true, !!o.busy);
    else
      this.button(
        'trade:draw',
        free ? '免费转一次  1 / 1' : '今日免费已使用',
        left,
        151,
        span,
        height,
        free,
        locked || !free,
      );
    this.button(
      'trade:drawPaid',
      paid === 0
        ? '今日次数已用完'
        : SPIN_COST + ' 金币   ' + (w.balance < SPIN_COST && !free ? '余额不足' : '转一次'),
      left,
      218,
      span,
      height,
      !free && !!paid,
      locked || free || !paid || w.balance < SPIN_COST,
    );
    if (o.spinning) return;
    if (u.trainingIndex >= 0) {
      const active = o.assist === 'airdrop';
      this.button(
        'equip-drop',
        active ? '卸下特训补给' : '特训装备   ' + dropLabel(u.trainingIndex),
        left,
        285,
        span,
        height,
        false,
        locked,
      );
      this.text('仅限本机今日练习，装备后不计榜', left, 350, span, 12, muted, 1);
    } else if (u.wheelReady) {
      const id = 'wheel-video',
        y = 285,
        k = this.scale;
      u.keycap(
        id,
        '看视频 · 加转一次',
        this.x + left * k,
        this.y + y * k,
        span * k,
        height * k,
        false,
        'video',
        locked,
      );
      this.hot(id, '看视频 · 加转一次', left, y, span, height, locked);
      this.text('看完抽护盾和导弹  ·  仅本机练习，今日 1 / 1', left, 350, span, 12, muted, 1);
    } else if (free) this.text('先使用免费次数，再消耗金币', left, 313, span, 14, muted, 1);
  }
  dial(items: { coins?: number; label?: string }[], selected: number) {
    const cx = this.w * 0.263,
      cy = 208;
    const r = Math.min(125, cx - 10);
    const o = this.op;
    const angleNow = o.spinning
      ? wheelAngle(this.ui.spinFrom, selected, Date.now() - o.spinStart, items.length)
      : selected >= 0
        ? (-2 * Math.PI * selected) / items.length
        : 0;
    this.ui.wheelAngle = angleNow;
    const step = (2 * Math.PI) / items.length;
    const spot = (angle: number, radius: number) => [
      cx + Math.cos(angle) * r * radius,
      cy + Math.sin(angle) * r * radius,
    ];
    this.disk(cx, cy, r + 4, '#061422', '#7298b9');
    this.disk(cx, cy, r, '#30465c', '#bbdef2');
    this.disk(cx, cy, r - 3, '#081621', '#112430');
    items.forEach((g, i) => {
      const angle = i * step - Math.PI / 2 + angleNow;
      const picked = o.spinning
        ? Math.cos(i * step + angleNow) > Math.cos(step / 2)
        : selected === i;
      const rim = Array.from({ length: 9 }, (_, j) => spot(angle + (j - 4) * step * 0.121, 0.956));
      const inner = Array.from({ length: 9 }, (_, j) => spot(angle + (4 - j) * step * 0.121, 0.34));
      this.ui.polygon(
        rim.concat(inner).map(([x, y]) => [this.x + x * this.scale, this.y + y * this.scale]),
        picked ? '#ffbf5e' : !g.coins ? '#493575' : i % 2 ? '#133d57' : '#16314b',
        picked ? '#fff4ae' : '#42617c',
        this.scale,
      );
      const [x, y] = spot(angle, 0.675);
      const [tx, ty] = spot(angle, 0.895);
      this.disk(tx, ty, picked ? 3.6 : 1.7, picked ? '#fff9cc' : !g.coins ? '#edbcff' : '#8cb7d6');
      this.text(
        g.label || g.coins || '装扮',
        x - 22,
        y,
        44,
        17,
        picked ? '#3c240c' : !g.coins ? '#fddfff' : white,
        1,
        true,
      );
    });
    this.disk(cx, cy, 0.335 * r, '#0a2134', '#7dabc4');
    this.emblem(cx, cy, 0.24 * r, 'wheel');
    this.ui.polygon(
      [
        [cx - 11, cy - r - 10],
        [cx + 11, cy - r - 10],
        [cx, cy - r + 12],
      ].map(([a, b]) => [this.x + a * this.scale, this.y + b * this.scale]),
      '#ffb03b',
      '#fff2ca',
      1.5,
    );
  }
  private debrief() {
    const o = this.op,
      f = o.fight!,
      w = this.w;
    this.header('对战报告');
    const [me, rival] = f.scores;
    const left = f.first ? ['一号', f.first.score] : [o.handoff ? '一号' : o.me, me];
    const right = f.first ? ['二号', me] : [f.rivalName, rival];
    const col = (w - 14) / 2;
    this.text(f.outcome, 0, 94, w, 28, gold, 1, true);
    [left, right].forEach(([label, score], i) => {
      const x = i * (col + 14);
      this.panel(x, 123, col, 116, i ? '#251f2aef' : '#0d2e46ee', i ? '#f7997c7a' : '#85dcffa6');
      const tint = i ? '#ffae91' : blue;
      this.line(x + 8, 124, x + col - 2, 124, tint, 1.6);
      this.emblem(x + col * 0.165, 181, Math.min(32, col * 0.095), i ? 'friends' : 'profile');
      const tx = x + col * 0.3,
        tw = col * 0.66;
      this.text(label, tx, 154, tw, 19, white, 0, true);
      this.text(f.scoreLabel, tx, 203, tw * 0.5, 14, muted);
      this.text(score, tx + tw * 0.5, 199, tw * 0.5, 28, tint, 2, true);
    });
    const msg = f.online
      ? f.message || '在线对决'
      : o.handoff
        ? '将设备交给二号玩家'
        : f.first
          ? '同机双人'
          : '飞行训练';
    this.text(clock(f.attempt.time) + '    ·    ' + msg, 12, 269, w - 24, 16, muted, 1);
    const retry = f.online
      ? o.team.room?.quickMatch
        ? '重新匹配'
        : '邀请再战'
      : o.handoff
        ? '二号出击'
        : '再来一局';
    this.row([
      ['home', '返回首页'],
      ['page:ranks', '排行榜'],
      ['again', retry, true, f.online && !o.team.room],
    ]);
  }
  private arena() {
    const t = this.op.team,
      o = this.op,
      w = this.w;
    this.header('空中对决');
    if (t.returning || t.room?.status === 'waiting') {
      this.title('上次对战尚未结束', 151);
      this.row([
        ['page:friends', '战友'],
        ['room:recover', '返回房间', true],
      ]);
      return;
    }
    const col = (w - 12) * 0.5,
      gap = 8,
      left = 13,
      right = col + 25,
      span = col - 26,
      half = (span - gap) / 2;
    this.panel(0, 64, col, 226);
    this.panel(col + 12, 64, col, 226);
    this.emblem(left + 23, 98, 19, 'loadout');
    this.emblem(right + 23, 98, 19, 'friends');
    this.text('飞行训练', left + 56, 98, span - 56, 22, white, 0, true);
    this.text('在线对决', right + 56, 98, span - 56, 22, white, 0, true);
    const third = (span - 2 * gap) / 3;
    difficultyNames.forEach((name, i) =>
      this.button('mode:' + i, name, left + (third + gap) * i, 128, third, 54, i === o.difficulty),
    );
    this.text('90 秒内击落对手，或保留更多耐久', left, 203, span, 14, muted, 1);
    this.button('relay', '同机双人', left, 224, half, 54);
    this.button('cpu', '开始陪练', left + half + gap, 224, half, 54, true);
    if (t.online) {
      this.button('room:match', '快速匹配', right, 116, span, 57, true);
      this.button('room:create', '公开开房', right, 173, half, 57);
      this.button('room:locked', '口令开房', right + half + gap, 173, half, 57);
      this.button('page:rooms', '找房间', right, 230, half, 57);
      this.button('room:join', '输入房号', right + half + gap, 230, half, 57);
    } else {
      this.text(
        t.connecting
          ? ''
          : t.serviceClosed
            ? '联机暂未开放'
            : t.configured
              ? '连接后可匹配或约战'
              : '当前版本支持本机训练',
        right,
        170,
        span,
        16,
        muted,
        1,
      );
      this.button(
        'reconnect',
        t.connecting ? '连接中' : '连接服务',
        right,
        224,
        span,
        54,
        true,
        t.connecting || !t.configured,
      );
    }
    this.row([
      ['page:friends', '战友约战'],
      ['page:mail', t.unread ? '新消息' : '信箱'],
      ['page:ranks', '排行'],
      ['page:records', '战绩'],
    ]);
  }

  // Confirmation and temporary interruptions are content-sized. Lists keep
  // their full viewport and stable back / paging positions.
  private dialog(title: string, message: string, buttons: Action[]) {
    const u = this.ui,
      width = Math.min(460, u.safe.width - 12),
      bh = Math.max(49, u.touch);
    const lines = wrap(message, Math.floor((width - 55) / 16));
    const box = sheet(u, width, 98 + 23 * lines.length + bh, title);
    lines.forEach((line, i) =>
      u.text('notice' + i, line, box.x, box.y + 76 + 23 * i, 16, muted, box.w, 1),
    );
    const bw = (box.w - 10) / 2;
    buttons.forEach(([id, label, main, disabled], i) =>
      u.button(id, label, box.x + (bw + 10) * i, box.b - bh, bw, bh, main, '', disabled),
    );
  }
  draw() {
    if (this.customContent() === false) this.op.paint(this.ui, this);
    else transition(this);
  }
  private customContent() {
    const o = this.op,
      t = o.team,
      p = o.current,
      f = o.fight;
    switch (p.name) {
      case 'odds':
        this.op.paint(this.ui, this);
        if (this.ui.wheelReady || this.ui.trainingIndex >= 0) {
          this.text(
            '视频特训 · 护盾 / 导弹，各 12.5%   ' +
              trainingDrops.map((v) => v.shield + '/' + v.missiles).join('   '),
            0,
            345,
            this.w,
            14,
            gold,
            1,
          );
        }
        return;
      case 'history':
        if (!t.wallet.recentDraws?.length && this.ui.trainingIndex >= 0) {
          this.header('补给记录');
          this.text(
            '今日视频特训   ' + dropLabel(this.ui.trainingIndex),
            0,
            169,
            this.w,
            20,
            gold,
            1,
            true,
          );
          return;
        }
        this.op.paint(this.ui, this);
        if (this.ui.trainingIndex >= 0)
          this.text(
            '今日视频特训   ' + dropLabel(this.ui.trainingIndex),
            0,
            323,
            this.w * 0.55,
            14,
            gold,
            1,
          );
        return;
      case 'wheel':
        return this.wheel();
      case 'alias':
        return this.callsign();
      case 'profile':
        return this.pilot();
      case 'peer':
        return this.peer();
      case 'detail':
        if (!p.data.compensation) return this.letter();
        break;
      case 'loadout':
        return this.loadout();
      case 'station':
        return this.base();
      case 'shop':
        return this.stock(false);
      case 'bag':
        return this.stock(true);
      case 'orders':
        return this.orders();
      case 'online':
        return this.arena();
      case 'duel-end':
        return this.debrief();
      case 'help': {
        const topic = guide[p.data] || guide.station;
        const rules = ['online', 'room', 'duel-end', 'pause-match'].includes(p.data)
          ? ' ' + t.engine.rules
          : '';
        return this.dialog(titles[p.data] || topic[0], topic[1] + rules, [
          ['hints-toggle', o.hints.all ? '开启提示' : '关闭提示'],
          ['back', '返回', true],
        ]);
      }
      case 'confirm':
        return this.dialog(p.data.title, p.data.body, [
          ['back-cancel', '取消'],
          ['confirm', p.data.action === 'quit' ? '离开' : '确认', true],
        ]);
      case 'pause-match':
        return this.dialog(
          f?.online ? '对战进行中' : '已暂停',
          f?.online ? '比赛仍在继续，剩余 ' + f.remaining + ' 秒' : '返回后继续本局飞行',
          [
            ['leave', '离开对战'],
            ['resume', '继续飞行', true],
          ],
        );
      case 'practice-offer':
        return this.dialog(
          '暂时无法计分',
          p.data.body.replace(/[。！]+$/, '') + '。本局练习不计成绩。',
          [
            ['home', '返回首页'],
            ['practice-offline', '离线练习', true],
          ],
        );
      case 'invitation':
        return this.dialog('收到空战邀请', '房间号   ' + p.data + (o.toast ? '\n' + o.toast : ''), [
          ['back-cancel', '暂不加入'],
          ['room:join:' + p.data, '加入房间', true, !t.configured],
        ]);
    }
    return false;
  }
}
