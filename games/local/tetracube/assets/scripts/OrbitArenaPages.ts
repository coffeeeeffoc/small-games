import { OrbitPanel, type Layout } from './OrbitPanel';
import { C } from './TetracubeView';
import { ROOMS, START_MS } from './core/arena.js';
import { LEVELS } from './core/campaign.js';

const names = (mode: string) => ROOMS.find((r) => r.id === mode)?.title || '同题竞速';
const colors = ['#69ffff', '#e8adff', '#ffd285'];
const rule = (mode: string) =>
  mode === 'pair'
    ? '一人移动，一人旋转，同时确认才落下'
    : mode === 'relay'
      ? '两人一队，每落一块就换手'
      : '同题 90 秒，先消五层获胜';

export class OrbitArenaPages extends OrbitPanel {
  draw(l: Layout) {
    switch (this.hub.page) {
      case 'battle':
        return this.battle(l);
      case 'create':
      case 'join':
        return this.form(l);
      case 'room':
        return this.room(l);
      case 'pass':
      case 'invite-level':
        return this.pass(l);
      case 'lobby':
        return this.rooms(l);
      case 'result':
        return this.result(l);
    }
  }
  battle(l: Layout) {
    const u = this.u,
      h = this.hub,
      c = this.club;
    const b = this.head(l, '星环对战', 'hub-back', c.recover || c.local ? '' : 'help', [
      'battle',
      c.local ? '选玩法和难度，和星球喵练一局' : '先选玩法再约战，随机匹配自动开局',
      'mode:|match|create-room',
    ]);
    const height = Math.max(44, Math.min(62, b.h / (b.land ? 5.3 : 11.2)));
    const sw = b.land ? b.w * 0.47 : b.w;
    const x = b.x + b.w - sw;
    const buttonsH = height * 3 + 71;
    const top = b.land ? b.y + (b.h - buttonsH) / 2 : b.bottom - buttonsH;
    const cardsH = b.land ? b.h : top - b.y - 10;
    const w0 = b.land ? b.w * 0.49 : b.w;
    const cardH = Math.min((cardsH - 16) / 3, w0 / 3);
    const width = cardH * 3;
    const bx = b.x + (w0 - width) / 2;
    ROOMS.forEach((mode, i) => {
      const y = b.y + (cardsH - (cardH * 3 + 16)) / 2 + i * (cardH + 8);
      const down = u.hit('mode:' + mode.id, mode.tag + ' ' + mode.title, bx, y, width, cardH);
      const selected = h.mode === mode.id;
      const tint = colors[i];
      u.panel(
        bx - 2,
        y - 2 + down,
        width + 4,
        cardH + 4,
        selected ? tint : '#44477b',
        selected ? '#ffffffc7' : '#777ed7',
        10,
        1,
      );
      u.art(
        'battle' + i,
        'orbits',
        bx + width / 2,
        y + cardH / 2 + down,
        width,
        cardH,
        i,
        2,
        selected ? 255 : 211,
      );
      if (selected) {
        u.line({ x: bx + 7, y: y + down }, { x: bx + width - 7, y: y + down }, '#fefffa', 1.8, 3);
        u.dot(bx + width - 17, y + cardH - 17 + down, 12, '#1b376d', tint, 1.6, 3);
        u.icon('check', bx + width - 17, y + cardH - 17 + down, 15, tint);
      }
      u.text(
        'tag' + i,
        mode.tag,
        bx + width * 0.18,
        y + cardH * 0.36 + down,
        Math.min(35, cardH * 0.36),
        width * 0.34,
        '#fff5cf',
        4,
        cardH * 0.55,
        '#462254',
        2.4,
      );
      u.text(
        'mode' + i,
        mode.title,
        bx + width * 0.18,
        y + cardH * 0.705 + down,
        Math.min(17, cardH * 0.197),
        width * 0.32,
        tint,
        4,
        cardH * 0.4,
        '#1b1152',
        1.3,
      );
    });
    u.text('rule', rule(h.mode), x + sw * 0.5, top + 11, 15, sw - 6, C.text);
    const a = top + 32;
    const primary = c.local
      ? 'local-bot'
      : c.recover
        ? 'recover'
        : h.mode === 'race'
          ? 'match'
          : 'create-room';
    u.button(
      primary,
      c.local
        ? h.mode === 'pair'
          ? '和星球喵合拍'
          : h.mode === 'relay'
            ? '组队打接力'
            : '挑战星球喵'
        : c.recover
          ? '返回房间'
          : h.mode === 'race'
            ? '随机匹配'
            : '创建' + h.modeInfo.tag,
      x + sw * 0.04,
      a,
      sw * 0.92,
      height,
      'amber',
      false,
      3,
      c.local ? 'cat' : 'b:1',
    );
    const y = a + height + 8;
    const last = y + height + 8;
    const difficulty = ['difficulty', ['新手', '熟练', '高手'][h.difficulty], 'quiet', 'reverse'];
    const pass = ['local-pass', c.local ? '同机 1v1' : '同机', 'violet', 'b:1'];
    if (c.local) {
      this.row({ x, y, w: sw, h: height }, [difficulty, pass], 7);
      u.button('help', '玩法图解', x, last, sw, height, 'blue', false, 3, 'help');
    } else {
      const row = [
        ...(primary === 'create-room' ? [] : [['create-room', '好友房', 'blue', 'b:1']]),
        ['lobby', '大厅', 'blue', 'search'],
        ['join-code:empty', '加入', 'blue', 'plus'],
      ];
      this.row({ x, y, w: sw, h: height }, row, 6);
      this.row(
        { x, y: last, w: sw, h: height },
        [['local-bot', '人机', 'mint', 'cat'], difficulty, pass],
        6,
      );
    }
    u.text(
      'battleMode',
      c.local
        ? '单机练习 · 同机双人轮流挑战'
        : c.online
          ? '在线 ' + c.lobby.onlineCount + '    ·    同机 1v1 和人机不计排名'
          : '连接星站后可约战',
      x + sw / 2,
      b.land ? last + height + 12 : b.bottom - 8,
      12,
      sw,
      C.muted,
    );
  }
  form(l: Layout) {
    const u = this.u,
      h = this.hub,
      make = h.page === 'create',
      c = this.club;
    const lock = make ? h.access === 'locked' : h.locked;
    const b = this.head(
      l,
      make ? '好友房' : '加入房间',
      'hub-back',
      '',
      lock
        ? ['password', '密码单独传递，分享卡里只含房号', 'password']
        : make
          ? ['create', '选择人数，点双箭头切换公开或密码房', 'mode:|create|access']
          : h.code
            ? ['invite', '点确认加入才会入座，密码另输', 'join']
            : ['enter-code', '输入好友分享的十二位房号', 'room-code'],
    );
    if (!this.account(b)) return;
    const width = b.land ? b.w * 0.49 : b.w;
    const x = b.land ? b.x + b.w - width : b.x;
    const artH = b.land ? b.h : Math.min(260, b.h - 249);
    const ax = b.land ? b.x + b.w * 0.23 : b.cx;
    if (make) {
      const w = b.land ? b.w * 0.45 : b.w * 0.97;
      u.art(
        'modeArt',
        'orbits',
        ax,
        b.y + artH * 0.44,
        w,
        artH * 0.7,
        ROOMS.findIndex((r) => r.id === h.mode),
        2,
      );
      u.text('rule', rule(h.mode), ax, b.y + artH * 0.89, 15, w - 4, C.mint);
    } else u.cat('join-cats', 0, ax, b.y + artH * 0.48 + this.float * 5, Math.min(193, artH));
    const rows = lock ? 4 : 3;
    const bh = Math.max(44, Math.min(57, (b.land ? b.h : b.h - artH) / rows - 9));
    const y = b.land ? b.y + (b.h - rows * (bh + 8)) * 0.5 : b.bottom - rows * (bh + 8);
    if (make) {
      this.row(
        { x, y, w: width, h: bh },
        ROOMS.map((r) => ['mode:' + r.id, r.tag, r.id === h.mode ? 'mint' : 'quiet']),
      );
      u.button(
        'access',
        ({ friends: '仅凭房号加入', public: '公开 · 大厅可见', locked: '私密 · 需要密码' } as any)[
          h.access
        ],
        x,
        y + bh + 8,
        width,
        bh,
        'quiet',
        false,
        3,
        h.access === 'locked' ? 'lock' : 'reverse',
      );
    } else {
      u.text('confirm-invite', '确认后才会入座', x + width / 2, y + bh / 2, 16, width, C.muted);
      u.button(
        'room-code',
        h.code || '输入 12 位房号',
        x,
        y + bh + 8,
        width,
        bh,
        'quiet',
        false,
        3,
        'edit',
      );
    }
    if (lock)
      u.button(
        'password',
        h.password ? '••••••' : '请输入密码',
        x,
        y + 2 * (bh + 8),
        width,
        bh,
        'quiet',
        false,
        3,
        'lock',
      );
    const disabled =
      h.busy || (!make && !/^[A-F0-9]{12}$/.test(h.code)) || (lock && h.password.length < 4);
    u.button(
      make ? 'create' : 'join',
      h.busy ? '连接中…' : make ? (h.invitee ? '建房并邀请' : '创建房间') : '确认加入',
      x,
      y + (rows - 1) * (bh + 8),
      width,
      bh,
      'amber',
      disabled,
      3,
      'play',
    );
  }
  rooms(l: Layout) {
    const b = this.head(l, '公开大厅', 'hub-back', 'refresh-rooms', [
      'rooms',
      '点仍有空位的房间入座，好友房用房号加入',
      'join-code|create-room',
    ]);
    if (!this.account(b)) return;
    const u = this.u,
      h = this.hub;
    const list = this.club.rooms.filter((r) => r.canJoin);
    const size = Math.max(1, Math.min(7, Math.floor((b.h - 107) / 62)));
    h.cursor = Math.max(0, Math.min(h.cursor, Math.ceil(list.length / size) - 1));
    if (!list.length) this.empty({ x: b.x, y: b.y, w: b.w, h: b.h - 65 }, '还没有公开房间');
    list.slice(size * h.cursor, size * (h.cursor + 1)).forEach((room, i) => {
      const y = b.y + i * 62;
      u.sheet(b.x, y, b.w, 55);
      this.avatar('public' + i, b.x + 28, y + 27, 44, false);
      u.text(
        'roomTitle' + i,
        names(room.mode) + '  ' + room.playerCount + '/' + room.capacity,
        b.x + b.w * 0.43,
        y + 16,
        16,
        b.w * 0.45,
        C.amber,
      );
      u.text(
        'roomName' + i,
        room.players[0]?.nickname || '玩家',
        b.x + b.w * 0.43,
        y + 37,
        13,
        b.w * 0.45,
        C.muted,
      );
      u.button('join-code:' + room.code, '加入', b.x + b.w - 79, y + 6, 73, 44, 'mint');
    });
    if (list.length > size) this.pages(b, list.length, size, h.cursor, b.bottom - 101);
    this.row({ x: b.x, y: b.bottom - 49, w: b.w, h: 49 }, [
      ['create-room', '建房', 'amber', 'plus'],
      ['join-code:empty', '输房号', 'blue', 'edit'],
    ]);
  }
  room(l: Layout) {
    const m = this.m,
      u = this.u,
      h = this.hub,
      r = m.room;
    const b = this.head(
      l,
      r.quickMatch ? '匹配中' : names(r.mode),
      'hub-back',
      '',
      r.quickMatch
        ? ['quick-match', '找到对手将自动开局，等待中可取消', 'quit']
        : ['room', '点邀请分享房号，所有人准备后开局', 'ready|share-room|copy-code'],
    );
    if (r.quickMatch) {
      const cx = b.land ? b.x + b.w * 0.25 : b.cx;
      const ax = b.land ? b.x + b.w * 0.742 : b.cx;
      const body = b.land ? b.h : b.h - 136;
      const size = Math.min(body * 0.94, b.w * (b.land ? 0.46 : 0.96), 416);
      const cy = b.y + body * 0.5;
      const phase = u.clock * 1.35;
      const timerY = b.land ? cy - 33 : b.bottom - 104;
      const w = Math.min(b.land ? b.w * 0.41 : b.w * 0.74, 248);
      u.medal('matching', 0, cx, cy + this.float * 5, size);
      for (let i = 0; i < 3; i++) {
        const a = phase + (i * Math.PI * 2) / 3;
        const dx = Math.cos(a) * size * 0.475,
          dy = Math.sin(a) * size * 0.33;
        u.star(
          cx + dx,
          cy + dy - dx * 0.37,
          size * 0.029 + 1.4 * Math.sin(a * 3),
          i === 0 ? C.amber : C.mint,
          5,
          4,
        );
      }
      u.sheet(ax - w * 0.36, timerY - 25, w * 0.72, 49, 24);
      const seconds = Math.min(90, Math.floor(h.waiting));
      u.icon('clock', ax - w * 0.227, timerY, 23, C.mint);
      u.text(
        'timer',
        String(Math.floor(seconds / 60)).padStart(2, '0') +
          ':' +
          String(seconds % 60).padStart(2, '0'),
        ax + w * 0.055,
        timerY,
        24,
        w * 0.43,
        C.text,
      );
      const ty = timerY + 19;
      u.panel(ax - w * 0.202, ty, w * 0.404, 3, '#415397', '', 1.5);
      u.panel(ax - w * 0.202, ty, Math.max(3, (w * 0.404 * seconds) / 90), 3, C.mint, '', 1.5);
      u.button('quit', '取消匹配', ax - w / 2, timerY + 44, w, 52, 'violet', h.busy, 3, 'cross');
      return;
    }
    const w = b.land ? b.w * 0.485 : b.w,
      x = b.x + b.w - w;
    const x0 = b.x;
    u.button('copy-code', r.code, x0, b.y, w, 46, 'quiet', false, 3, 'copy');
    const area = b.land ? b.h - 54 : b.h - 234;
    const height = Math.min(202, (area - 10) / (r.capacity / 2));
    const top = b.y + 54 + Math.max(0, (area - (height + 8) * (r.capacity / 2)) * 0.48);
    const width = (w - 8) / 2;
    for (let i = 0; i < r.capacity; i++) {
      const player = r.players[i],
        xx = x0 + (i % 2) * (width + 8),
        yy = top + Math.floor(i / 2) * (height + 8);
      const mine = i === m.seat;
      const color = r.capacity === 4 ? (i < 2 ? C.mint : '#ff9abe') : mine ? C.mint : C.text;
      u.sheet(xx, yy, width, height - 3, 16, 3, mine);
      const sz = Math.min(width * 0.64, height * 0.56);
      if (player) {
        this.avatar('slot' + i, xx + width / 2, yy + height * 0.32, sz, mine, i % 2 ? 7 : 0);
        u.text(
          'room-player' + i,
          (mine ? '我 · ' : '') + player.nickname,
          xx + width / 2,
          yy + height * 0.691,
          15,
          width - 11,
          color,
        );
        const role =
          r.mode === 'pair'
            ? i
              ? '转向'
              : '移动'
            : r.mode === 'relay'
              ? (i < 2 ? '青队' : '粉队') + (i % 2 ? '二棒' : '一棒')
              : i === 0
                ? '房主'
                : '对手';
        u.text(
          'room-ready' + i,
          role + ' · ' + (player.ready ? '已准备' : '等待中'),
          xx + width / 2,
          yy + height * 0.862,
          13,
          width - 8,
          player.ready ? C.mint : C.muted,
        );
      } else {
        u.icon('plus', xx + width / 2, yy + height * 0.37, Math.min(42, height * 0.32), C.muted);
        u.text(
          'seat' + i,
          r.capacity === 4 ? (i < 2 ? '青队' : '粉队') + '空位' : '等待加入',
          xx + width / 2,
          yy + height * 0.72,
          14,
          width - 8,
          C.muted,
        );
      }
    }
    const yy = b.land ? b.y + b.h / 2 - 89 : b.bottom - 175;
    u.text(
      'roomStatus',
      m.lost
        ? '同步中，请稍候…'
        : r.locked
          ? '私密房间 · 密码单独告知'
          : r.visibility === 'public'
            ? '公开房间'
            : '仅凭房号加入',
      x + w * 0.5,
      yy + 13,
      15,
      w,
      C.muted,
    );
    this.row({ x, y: yy + 34, w, h: 46 }, [
      ['share-room', '分享', 'blue', 'share'],
      ['invite-friend', '约战', 'violet', 'b:1'],
      ...(r.visibility === 'public' ? [['invite-public', '大厅', 'blue']] : []),
    ]);
    const ready = r.players[m.seat].ready;
    u.button(
      'ready',
      ready ? '取消准备' : '准备',
      x,
      yy + 91,
      w,
      55,
      ready ? 'mint' : 'amber',
      m.busy || m.lost,
      3,
      'check',
    );
    u.text(
      'await',
      r.players.filter((p: any) => p.ready).length + ' / ' + r.capacity + ' 已准备',
      x + w / 2,
      yy + 161,
      13,
      w,
      C.muted,
    );
  }
  pass(l: Layout) {
    const u = this.u,
      pass = this.hub.page === 'pass';
    const b = this.head(l, pass ? '换手啦' : '好友挑战', pass ? '' : 'hub-back');
    const level = LEVELS[this.hub.rankLevel - 1];
    const can = pass || this.g.progress.unlocked(level.index);
    u.badge(
      'passTo',
      pass ? 1 : 14,
      b.cx,
      b.y + (b.h - 110) * 0.44,
      Math.min(216, (b.h - 110) * 0.85),
    );
    u.text(
      'nextPlayer',
      pass ? '请交给玩家二，准备后开始计时' : level.name + '   ·   第 ' + (level.index + 1) + ' 关',
      b.cx,
      b.bottom - 94,
      18,
      b.w - 12,
      C.mint,
    );
    u.button(
      pass ? 'pass-next' : can ? 'level-' + level.id : 'levels',
      pass ? '玩家二出发' : can ? '开始挑战' : '先解锁前一关',
      b.cx - 120,
      b.bottom - 60,
      240,
      56,
      'amber',
      false,
      3,
      'play',
    );
  }
  result(l: Layout) {
    const u = this.u,
      m = this.m,
      h = this.hub;
    const finish = m.room.status === 'finished',
      pair = m.room.mode === 'pair';
    const win = m.result === '胜利',
      pass = m.local === 'pass';
    const title = !finish
      ? m.room.status === 'expired'
        ? '等待超时'
        : '房间已解散'
      : pair
        ? win
          ? '完美搭档'
          : '再试一次'
        : m.result;
    const b = this.head(
      l,
      title,
      'hub-back',
      '',
      finish
        ? [
            'rematch',
            m.local
              ? '再来一局会换成新题'
              : m.room.quickMatch
                ? '点重新匹配寻找新对手'
                : '点再来一局，相同玩法换新题',
            'again|quit',
          ]
        : undefined,
    );
    const w = b.land ? b.w * 0.52 : b.w,
      x = b.x + b.w - w,
      cx = x + w * 0.5;
    const leftH = b.land ? b.h : b.h - 225;
    const ax = b.land ? b.x + b.w * 0.236 : b.cx;
    if (leftH > 40)
      u.cat(
        'arenaEnd',
        !finish ? 3 : win ? 4 : m.result === '平局' ? 8 : 5,
        ax,
        b.y + leftH * 0.47 + this.float * 4,
        Math.min(270, leftH * 0.9),
      );
    const y = b.land ? b.y + b.h * 0.5 - 114 : b.bottom - 228;
    if (finish) {
      const summary = pair
        ? '消层 ' + m.lane.stars + ' / 5     合拍 ' + m.lane.harmony + ' 次'
        : (pass ? '玩家二   ' : '') +
          m.lane.stars +
          '   VS   ' +
          m.other.stars +
          (pass ? '   玩家一' : '');
      const t = (ms: number) => ((ms - START_MS) / 1000).toFixed(1) + ' 秒';
      u.text('finalStars', summary, cx, y + 18, 24, w - 10, C.amber);
      u.text(
        'finalTime',
        pass
          ? t(m.state.ms) + '     /     ' + t(m.first.ms)
          : '最佳连消 ' + m.lane.best + '    ·    ' + t(m.state.ms),
        cx,
        y + 57,
        17,
        w,
        C.text,
      );
      const row = m.room.results?.[m.seat];
      u.text(
        'rated',
        m.local
          ? '本机对战 · 不计排名'
          : m.room.mode !== 'race'
            ? '好友合作 · 不计排名'
            : row?.rated
              ? '积分  +' + (row.result?.score || 0) + '     ·     金币  +10'
              : row?.reason || '好友对战 · 不计排名',
        cx,
        y + 94,
        14,
        w,
        C.muted,
      );
    } else u.text('expire', '可返回对战大厅重新开始', cx, y + 68, 17, w, C.muted);
    u.button(
      'again',
      m.room.quickMatch ? '重新匹配' : '再来一局',
      x,
      y + 119,
      w,
      50,
      'amber',
      h.busy,
      3,
      'refresh',
    );
    u.button('quit', '返回对战', x, y + 178, w, 46, 'quiet', false, 3, 'back');
  }
}
