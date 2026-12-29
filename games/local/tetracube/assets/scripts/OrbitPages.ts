import { OrbitPanel, type Layout, type Banner } from './OrbitPanel';
import { OrbitStore } from './OrbitStore';
import { OrbitSocial } from './OrbitSocial';
import { C } from './TetracubeView';
import { LEVELS, CHAPTERS } from './core/campaign.js';
import { rotateCells, type Vec } from './core/engine.js';
import { SHAPES } from './core/config.js';
import { runResult } from './core/session.js';
import { REVIVE_LIMIT, adPolicy } from './core/rewards.js';
import type { Tetracube } from './Tetracube';

export class OrbitPages extends OrbitPanel {
  store: OrbitStore;
  social: OrbitSocial;
  constructor(g: Tetracube) {
    super(g);
    this.store = new OrbitStore(g);
    this.social = new OrbitSocial(g);
  }
  draw(l: Layout) {
    const g = this.g,
      u = this.u,
      h = this.hub;
    switch (g.screen) {
      case 'home':
        this.home(l);
        break;
      case 'levels':
        this.levels(l);
        break;
      case 'dev':
        this.tools(l);
        break;
      case 'settings':
        this.settings(l);
        break;
      case 'help':
        this.help(l);
        break;
      case 'ranking':
        this.ranking(l);
        break;
      case 'connecting': {
        const b = this.head(l, '准备挑战', 'home');
        u.cat('connect', 0, b.cx, b.y + b.h * 0.38 + this.float * 5, Math.min(208, b.h * 0.6));
        u.text('connect-copy', '正在连接排行榜…', b.cx, b.y + b.h * 0.77, 16, b.w - 10, C.muted);
        break;
      }
      case 'hub':
        if (['shop', 'bag', 'detail', 'daily', 'wheel', 'odds', 'history'].includes(h.page))
          this.store.draw(l);
        else this.social.draw(l);
        break;
      default:
        this.summary(l);
    }
    if (h.confirm === 'leave') {
      if (h.match.lost)
        this.modal('暂离房间？', '比赛还在继续，联网后可尝试返回', 'detach', '暂离');
      else this.modal('退出房间？', '本次房间将解散，大家都会离开', 'quit', '退出');
    }
    if (h.confirm === 'remove')
      this.modal('解除好友？', '解除与 ' + h.peer?.name + ' 的好友关系', 'friend:remove', '解除');
    if (h.confirm === 'purchase')
      this.modal(
        '购买' + h.item?.name + '？',
        h.item?.price + ' 金币  ·  ' + (h.item?.days ? '有效期 7 天' : '永久解锁'),
        'trade:purchase',
        '购买',
      );
    if (h.confirm === 'spin')
      this.modal('再转一次？', '使用 30 金币 · 不消耗现金', 'drawPaid', '加转');
  }
  home(l: Layout) {
    const u = this.u,
      g = this.g,
      c = this.club;
    const { x, y, w, h, land } = this.bounds(l, l.land ? 974 : 450);
    const cx = x + w / 2;
    const size = h < 660 ? 44 : 52;
    const top = y + size * 0.5;
    u.hit('profile', '个人名片', x, y, size, size);
    this.avatar('me', x + size / 2, top, size, true);
    u.dot(
      x + size - 6,
      top + size * 0.33,
      5.5,
      c.online ? '#61ffd0' : c.local ? '#9aa9e8' : '#ffbe68',
      '#1a1957',
      1.6,
      4,
    );
    const headerWidth = g.rowWidth(x, y, w, size);
    const sw = headerWidth < w && headerWidth < 290 ? 44 : Math.max(44, size - 3);
    const gapX = headerWidth < w && headerWidth < 290 ? 4 : 7;
    const small = headerWidth < w && headerWidth < size + 214;
    const moveHelp = small && headerWidth < size + sw + 67;
    const keysWidth = moveHelp ? 0 : small ? sw : 3 * sw + 2 * gapX;
    const moneyWidth = headerWidth === w ? w - size - 156 : headerWidth - size - 12 - keysWidth;
    this.coins('daily', x + size + 6, top - 22, Math.min(111, moneyWidth));
    const rowY = small && g.tap ? g.tap.below(x + w - 2 * sw - gapX, y, 2 * sw + gapX, sw) : y;
    for (const [i, [id, name, symbol]] of [
      ['settings', '设置', 'gear'],
      ['mail', '邮件与公告', 'b:7'],
      ['help', '玩法指南', 'help'],
    ].entries()) {
      const splitRow = small && i < 2;
      const bx =
        moveHelp && i === 2
          ? x + w - sw
          : x + (splitRow ? w : headerWidth) - sw - (sw + gapX) * (small && i === 2 ? 0 : i);
      const by = moveHelp && i === 2 ? rowY + sw + gapX : splitRow ? rowY : top - sw * 0.5;
      u.key(id, name, symbol, bx, by, sw, sw, 'quiet');
      if (id === 'mail' && c.unread)
        u.dot(bx + sw - 5, by + sw * 0.13, 5, '#ff6378', '#fff1ac', 1, 4);
    }
    const resume =
      g.runStarted &&
      !g.practice &&
      (g.run.status === 'playing' || (!!g.state.pending && !g.level));
    const dockH = Math.max(60, Math.min(86, h * 0.1));
    const dw = land ? w * 0.5 : w,
      dx = land ? x + w - dw : x,
      dc = dx + dw / 2;
    const dy = y + h - dockH;
    const bw = land ? dw * 0.94 : w * 0.94;
    const bx = dc - bw / 2;
    const buttonH = Math.min(76, land ? Math.max(48, h * 0.162) : Math.max(56, h * 0.086));
    const rowH = Math.max(44, buttonH * 0.83);
    const gap = land ? 9 : 12;
    const lower = dy - rowH - (land ? 12 : Math.min(30, h * 0.034));
    const upper = lower - buttonH - gap;
    const resumeH = resume || c.recover ? 51 : 0;
    const artX = land ? x + w * 0.238 : cx;
    const artY = Math.max(rowY + sw + 1, land ? y + size + 1 : y + size + Math.min(12, h * 0.012));
    const zone = land ? y + h - artY : upper - artY - resumeH - 4;
    const available = upper - resumeH - artY - 8;
    const split = land && available >= 102;
    const logoW = split
      ? Math.min(w * 0.452, available * 2)
      : Math.min(land ? w * 0.46 : w * 0.96, zone * 0.75);
    const logoH = logoW * 0.5;
    const hero = split
      ? Math.min(w * 0.48, zone - 2)
      : Math.min(land ? w * 0.46 : w * 0.99, zone - logoH + 6);
    u.art(
      'logo',
      'title',
      split ? dc : artX,
      artY + (split ? available : logoH) * 0.5,
      logoW,
      logoH,
      0,
      4,
    );
    const heroY = artY + (zone + (split ? 0 : logoH)) * 0.5 + this.float * Math.min(6, h * 0.006);
    u.art('pilot', 'pilot', artX, heroY, hero, hero, 0, 2);
    if (!land) {
      for (let i = 0; i < 4; i++) {
        const right = i % 2;
        const xx = artX + (right ? 1 : -1) * w * (i < 2 ? 0.4 : 0.41),
          yy = heroY + hero * [-0.25, -0.08, 0.24, 0.32][i];
        u.star(
          xx,
          yy + Math.sin(u.clock + i) * 4,
          5 + Math.cos(u.clock * 2 + i) * 2,
          i % 3 ? '#fff0ae' : '#86dbfc',
          3,
          4,
        );
      }
    }
    if (resumeH) {
      const rw = resume && c.recover ? (bw - 8) / 2 : Math.min(bw * 0.78, 208);
      const yy = upper - 51;
      if (resume)
        u.button(
          'continue',
          g.run.status !== 'playing'
            ? '查看结算'
            : g.level
              ? '继续第 ' + (g.level.index + 1) + ' 关'
              : '继续经典',
          c.recover ? bx : dc - rw / 2,
          yy,
          rw,
          44,
          'quiet',
          false,
          3,
          'play',
        );
      if (c.recover)
        u.button(
          'recover',
          '返回房间',
          resume ? bx + rw + 8 : dc - rw * 0.5,
          yy,
          rw,
          44,
          'quiet',
          false,
          3,
          'b:15',
        );
    }
    u.button(
      'levels',
      '选关挑战',
      dc - bw * 0.467,
      upper,
      bw * 0.934,
      buttonH,
      'amber',
      false,
      3,
      'play',
      '选关挑战',
      Math.min(30, buttonH * 0.417),
    );
    const half = (bw - 10) * 0.5;
    u.button(
      'start',
      '经典无尽',
      bx,
      lower,
      half,
      rowH,
      'mint',
      false,
      3,
      'b:14',
      '经典无尽',
      Math.min(22, rowH * 0.42, (half - 46) / 4),
    );
    u.button(
      'battle',
      '对战',
      bx + half + 10,
      lower,
      half,
      rowH,
      'violet',
      false,
      3,
      'b:15',
      '对战',
      Math.min(24, rowH * 0.42),
    );
    u.sheet(dx, dy + 7, dw, dockH - 7, 22);
    const items = [
      ['social', '好友'],
      ['ranking', '排行'],
      ['wheel', '转盘'],
      ['shop', '商店'],
      ['bag', '背包'],
    ];
    items.forEach(([id, label], i) => {
      const slot = dw / 5,
        mid = dx + (i + 0.5) * slot;
      const pressed = u.hit(id, label, dx + i * slot + 0.5, dy, slot - 1, dockH);
      const height = Math.min(slot * 0.84, dockH - 15);
      u.badge('dock' + i, i + 1, mid, dy + height * 0.48 + pressed, height);
      u.text('dock-label' + i, label, mid, dy + dockH - 13, 13, slot - 6, C.text);
      if (
        (i === 0 && c.lobby.incoming.length) ||
        (i === 2 && c.available && c.wallet.lastDraw !== c.day)
      )
        u.dot(mid + height * 0.34, dy + 9, 5, '#ff5f92', '#ffef95', 1.1, 4);
    });
  }
  levels(l: Layout) {
    const g = this.g,
      u = this.u;
    const b = this.head(l, '关卡星图', 'home', '', [
      'levels',
      '点亮第一关，填满底层就能解锁下一关',
      'level-',
    ]);
    const cols = b.land ? 3 : 2;
    const rows = 6 / cols;
    const gap = b.land ? 8 : 12;
    const bottom = b.bottom - 46;
    const h = (bottom - b.y - rows * gap) / rows;
    const w = (b.w - (cols - 1) * gap) / cols;
    const done = g.progress.levels;
    const chapter = g.chapter;
    LEVELS.slice(chapter * 6, chapter * 6 + 6).forEach((item, i) => {
      const locked = !g.transient && !g.progress.unlocked(item.index);
      const x = b.x + (i % cols) * (w + gap),
        y = b.y + Math.floor(i / cols) * (h + gap);
      const pressed = u.hit(
        'level-' + item.id,
        item.index + 1 + ' · ' + item.name,
        x,
        y,
        w,
        h,
        locked,
      );
      u.face(x, y, w, h, locked ? 'muted' : done[item.id] ? 'mint' : 'violet', pressed, 3);
      const small = h < 125,
        cx = x + w / 2;
      const px = small ? x + w * 0.29 : cx;
      const py = small ? y + h * 0.27 : y + h * 0.18;
      u.text(
        'ln' + i,
        String(item.index + 1).padStart(2, '0'),
        px,
        py + pressed,
        Math.min(30, h * 0.25),
        w * 0.6,
        locked ? C.muted : '#fff8cd',
        4,
        Math.min(48, h * 0.43),
        '#363370',
        2,
      );
      if (locked) u.icon('lock', x + w - 20, y + 18, 20, '#ced8ff', 4);
      const shape = SHAPES.find((s) => s.id === item.shapeId)!;
      u.mini(
        'ls' + i,
        shape.cells,
        shape.color,
        small ? x + w * 0.72 : cx,
        y + h * (small ? 0.55 : 0.56) + pressed,
        Math.min(w / (small ? 11 : 6), h / (small ? 5.7 : 7.2), 24),
      );
      if (!small)
        u.text(
          'level' + i,
          item.name,
          cx,
          y + h * 0.8 + pressed,
          Math.min(17, h * 0.1),
          w - 8,
          C.text,
          4,
          25,
          '#38418f',
          1.5,
        );
      const sy = small ? y + h * 0.64 : y + h * 0.317;
      for (let k = 0; k < 3; k++) {
        const center = px + (k - 1) * Math.min(23, w * 0.105);
        const radius = Math.min(10, h * 0.071);
        if (k < (done[item.id]?.stars || 0))
          u.medal('chapter-' + i + '-' + k, 1, center, sy + pressed, radius * 2.23);
        else u.star(center, sy + pressed, radius, '#1e2d74a0', 4);
      }
    });
    u.key('chapter-prev', '上一章', 'back', b.x, bottom, 52, 44, 'quiet', chapter <= 0);
    u.key(
      'chapter-next',
      '下一章',
      'forward',
      b.x + b.w - 52,
      bottom,
      52,
      44,
      'quiet',
      chapter >= CHAPTERS.length - 1,
    );
    u.text(
      'chapter',
      (g.transient ? '试玩 · ' : '') + CHAPTERS[chapter] + '   ' + (chapter + 1) + ' / 3',
      b.cx,
      bottom + 21,
      16,
      b.w - 116,
      C.text,
    );
  }
  tools(l: Layout) {
    const g = this.g;
    const b = this.head(l, '开发工具', 'dev:back', '', [
      'dev',
      '可选关、试装和查日志，试玩不入榜不存档',
      'dev:',
    ]);
    const w = b.land ? b.w * 0.52 : b.w;
    const logX = b.land ? b.x + w + 12 : b.x,
      logY = b.land ? b.y : b.y + 193,
      logW = b.land ? b.w - w - 12 : b.w;
    const entries = [
      ['select', '试玩选关'],
      ['classic', '经典试玩'],
      ['speed', '速度 ×' + g.devSpeed],
      ['style', this.hub.devOutfit['皮肤'] ? '还原装扮' : '临时试装'],
      ['chain', '连消场景'],
      ['danger', '堵塞场景'],
    ];
    entries.forEach(([action, txt], i) =>
      this.u.button(
        'dev:' + action,
        txt,
        b.x + ((i % 2) * (w + 8)) / 2,
        b.y + Math.floor(i / 2) * 60,
        (w - 8) / 2,
        52,
        i < 2 ? 'mint' : 'blue',
      ),
    );
    const height = b.bottom - logY - 6;
    this.u.sheet(logX, logY, logW, height);
    this.u.text('log-head', '运行日志', logX + logW / 2, logY + 23, 17, logW - 12, C.mint);
    g.devLog
      .slice(0, Math.floor((height - 48) / 25))
      .forEach((v, i) =>
        this.u.text('log-' + i, v, logX + logW / 2, logY + 55 + i * 25, 14, logW - 18, C.text),
      );
  }
  settings(l: Layout) {
    const g = this.g,
      u = this.u;
    const b = this.head(l, '设置', 'back', g.development && !this.m.room ? 'dev:panel' : '', [
      'settings',
      '声音、动态和移动灵敏度都可单独调整',
      'sound|motion|music|sensitivity|vibrate|hints|decorations',
    ]);
    const items: [string, string, string, boolean | string][] = [
      ['sound', '音效', 'sound', g.soundEnabled],
      ['music', '音乐', 'music', g.musicEnabled],
      ['vibrate', '振动', 'vibrate', g.vibration],
      ['motion', '减弱动态', 'star', g.reducedMotion],
      [
        'sensitivity',
        '移动',
        'move',
        g.sensitivity === 1 ? '标准' : g.sensitivity > 1 ? '灵敏' : '精细',
      ],
      ['hints', '操作提示', 'help', g.hints],
      ['decorations', '显示装扮', 'star', g.decorations],
      ['reset-hints', '新手引导', 'refresh', '重看'],
    ];
    const cols = b.land ? 2 : 1,
      rows = items.length / cols;
    const gap = Math.max(3, Math.min(b.land ? 8 : 11, (b.h - rows * 44) / rows));
    const height = Math.max(44, Math.min(76, b.h / rows - gap));
    const width = (b.w - (cols - 1) * gap) / cols;
    const first = b.y + Math.max(0, (b.h - rows * (height + gap)) * 0.5);
    items.forEach(([id, name, icon, value], i) => {
      const x = b.x + (i % cols) * (width + gap),
        y = first + Math.floor(i / cols) * (height + gap),
        cy = y + height / 2;
      const down = u.hit(
        id,
        name + ' · ' + (typeof value === 'string' ? value : value ? '开' : '关'),
        x,
        y,
        width,
        height,
      );
      u.sheet(x, y + down, width, height, 17, 3, !!down);
      u.icon(icon, x + 34, cy + down, 28, id === 'sensitivity' ? C.mint : '#b6ccff');
      u.text('setting' + id, name, x + 105, cy + down, 18, 110, C.text);
      if (typeof value === 'string') {
        u.text('opt' + id, value, x + width - 51, cy + down, 16, 68, C.mint);
        u.icon('forward', x + width - 18, cy + down, 12, C.muted);
      } else {
        u.panel(
          x + width - 76,
          cy - 14 + down,
          56,
          28,
          value ? '#18c399' : '#3d487c',
          value ? '#6bffd1' : '#6779a2',
          16,
        );
        u.dot(x + width - (value ? 34 : 62), cy + down, 12, '#fcf7ff');
      }
    });
  }
  demo: Vec[] = SHAPES[5].cells;
  demoReverse = false;
  demoTurn = { plane: 'XY', direction: 1, start: -1 };
  resetDemo() {
    this.demo = SHAPES[5].cells;
    this.demoReverse = false;
    this.demoTurn.start = -1;
  }
  demoAction(id: string) {
    if (id === 'reverse') {
      this.demoReverse = !this.demoReverse;
      return true;
    }
    const match = /^rotate-(XY|XZ|YZ)-(plus|minus)$/.exec(id);
    if (!match) return false;
    const plane = match[1],
      direction = match[2] === 'minus' ? -1 : 1;
    this.demo = rotateCells(this.demo, plane, direction);
    this.demoTurn = { plane, direction, start: this.g.time };
    return true;
  }
  help(l: Layout) {
    const u = this.u,
      h = this.hub,
      i = h.manual;
    const data = [
      ['填满一层', '拖动方块，让落影对准缺口', '变金色后点落下，整层就会消除', 'move'],
      ['三轴旋转', '点下方图标，试试三种转法', '每次转 90°，双箭头切换正反', 'reverse'],
      ['换个角度', '点眼睛，拖动绕看方舱', '双指缩放和移动，点相机恢复', 'eye'],
      ['暂存与翻舱', '点工具箱暂存，或翻转整个方舱', '经典补给与颠倒只计本地成绩', 'bag'],
      ['同题竞速', '90 秒内抢先消掉五层', '消层赢闪电，暂时隐藏对手预告', 'storm'],
      ['双人配合', '合拍分工移动和旋转，双方点就绪', '接力每队两人，一人一块轮流操作', 'b:1'],
    ][i];
    const b = this.head(l, data[0], 'back');
    const w = b.land ? b.w * 0.49 : b.w,
      x = b.land ? b.x + w + 8 : b.x;
    const cx = x + w * 0.5,
      cy = b.y + (b.h - 58) * 0.48;
    const size = Math.min(b.land ? b.h * 0.32 : b.h * 0.235, w * 0.42);
    const px = b.land ? b.x + w * 0.5 : b.cx,
      py = b.land ? b.y + b.h * 0.46 : b.y + (b.h - 58) * 0.36;
    const icon = data[3];
    for (let k = 0; k < 4; k++) {
      const q = py + size * 0.21 + k * size * 0.095;
      u.line({ x: px - size * 0.81, y: q }, { x: px + size * 0.81, y: q }, '#7ecaff65', 1.2, 3);
    }
    if (i === 5) u.badge('help-people', 1, px, py, size * 1.3);
    else {
      const shape = SHAPES[[2, 5, 7, 3, 1][i]];
      const { plane, direction, start } = this.demoTurn;
      const remaining =
        this.g.reducedMotion || i !== 1 ? 0 : Math.max(0, 1 - (this.g.time - start) / 0.29);
      u.mini(
        'help',
        i === 1 ? this.demo : shape.cells,
        shape.color,
        px + (i === 0 ? this.float * size * 0.22 : 0),
        py - size * 0.04 + this.float * 5,
        size * (i === 1 ? 0.251 : 0.28),
        remaining > 0 ? { plane, angle: -direction * Math.PI * 0.5 * remaining ** 3 } : null,
      );
      if (i !== 1) u.icon(icon, px + size * 0.52, py + size * 0.36, size * 0.37, C.mint);
    }
    if (i === 1) {
      const y = py + size * 0.56;
      (['XY', 'XZ', 'YZ'] as const).forEach((p, j) =>
        u.rotationButton(p, this.demoReverse ? -1 : 1, px - 117 + j * 61, y, 55, 48),
      );
      u.key(
        'reverse',
        this.demoReverse ? '切回正向' : '反向旋转',
        'reverse',
        px + 66,
        y,
        48,
        48,
        this.demoReverse ? 'mint' : 'quiet',
      );
    }
    const y = b.land ? cy - 40 : b.y + (b.h - 58) * 0.69;
    u.text('copy1', data[1], cx, y, 19, w - 16, C.text);
    u.text('copy2', data[2], cx, y + 32, 16, w - 16, C.muted);
    if (!b.land && b.h > 585)
      u.text('keys', '键盘  Q E R 旋转  ·  空格落下  ·  C 暂存', cx, y + 76, 13, w - 12, C.muted);
    for (let j = 0; j < 6; j++)
      u.dot(cx + (j - 2.5) * 21, b.bottom - 75, j === i ? 5.5 : 4, j === i ? '#ffd75c' : '#5165ab');
    u.key('help-prev', '上一个提示', 'back', x, b.bottom - 52, 48, 48);
    u.button('back-help', '知道了', x + 57, b.bottom - 52, w - 114, 48, 'amber');
    u.key('help-next', '下一个提示', 'forward', x + w - 48, b.bottom - 52, 48, 48);
  }
  ranking(l: Layout) {
    const g = this.g,
      u = this.u,
      h = this.hub;
    const b = this.head(l, '排行榜', 'home', 'rank-refresh', [
      'rank',
      '选榜单看成绩，点自己的名次定位',
      'rank-',
    ]);
    const entries = [
      ['campaign', '进度'],
      ['endless', '经典'],
      ['level-score', '单关'],
      ['level-time', '速通'],
      ['points', '积分'],
      ['win-rate', '胜率'],
    ];
    const gap = 5,
      cell = (b.w - 5 * gap) / 6;
    entries.forEach(([id, txt], i) =>
      u.button(
        'rank-' + id,
        txt,
        b.x + i * (cell + gap),
        b.y,
        cell,
        44,
        g.rankBoard === id ? 'amber' : 'quiet',
      ),
    );
    const level = g.rankBoard.startsWith('level-');
    let y = b.y + 49;
    if (level) {
      u.key('rank-prev', '上一关', 'back', b.x, y, 44, 44, 'quiet', h.rankLevel <= 1);
      u.key(
        'rank-next',
        '下一关',
        'forward',
        b.x + b.w - 44,
        y,
        44,
        44,
        'quiet',
        h.rankLevel >= LEVELS.length,
      );
      u.text(
        'rank-level',
        '第 ' + h.rankLevel + ' 关 · ' + LEVELS[h.rankLevel - 1].name,
        b.cx,
        y + 20,
        17,
        b.w - 102,
        C.amber,
      );
      y += 49;
    }
    const size = Math.max(1, Math.min(8, Math.floor((b.bottom - 52 - y) / 46)));
    const me = g.rankMe;
    const per = (h.rankPer = size);
    const tail = !!me && !g.rankRows.some((entry) => entry.rank === me.rank);
    const end = Math.max(0, Math.ceil(g.rankRows.length / per) - (tail ? 0 : 1));
    h.rankPage = Math.min(Math.max(0, h.rankPage), end);
    const rows = g.rankRows.slice(h.rankPage * per, (h.rankPage + 1) * per);
    const val = (item: NonNullable<Tetracube['rankMe']>) => {
      const v = item.value ?? item.score;
      return g.rankBoard === 'level-time'
        ? (v / 1000).toFixed(2) + ' 秒'
        : g.rankBoard === 'win-rate'
          ? v + '%  ' + item.wins + '/' + item.played
          : g.rankBoard === 'campaign'
            ? v + ' 关'
            : String(v);
    };
    if (!rows.length && me) rows.push(me);
    if (!rows.length) {
      const state =
        (
          {
            offline: '连接星站后可看正式榜单',
            unavailable: '排行未开放',
            error: '同步失败，请刷新',
            loading: '正在查询…',
          } as any
        )[g.rankState] || '等你留下第一份成绩';
      this.empty({ x: b.x, y, w: b.w, h: b.bottom - y - 52 }, state);
    }
    rows.forEach((entry, i) => {
      const yy = y + i * 46;
      u.sheet(b.x, yy, b.w, 42, 13, 3, entry.rank === me?.rank);
      u.text(
        'pos' + i,
        String(entry.rank),
        b.x + 24,
        yy + 20,
        16,
        46,
        entry.rank <= 3 ? C.amber : C.muted,
      );
      u.text(
        'who' + i,
        entry.name || entry.nickname || '匿名玩家',
        b.x + b.w * 0.39,
        yy + 19,
        16,
        b.w * 0.44,
        C.text,
      );
      u.text('value' + i, val(entry), b.x + b.w * 0.825, yy + 19, 15, b.w * 0.31, C.mint);
    });
    u.key('rank-back', '上一页', 'back', b.x, b.bottom - 45, 45, 44, 'quiet', h.rankPage <= 0);
    u.key(
      'rank-more',
      '下一页',
      'forward',
      b.x + b.w - 45,
      b.bottom - 45,
      45,
      44,
      'quiet',
      h.rankPage >= end,
    );
    u.button(
      'rank-me',
      me ? '我   #' + me.rank + '    ' + val(me) : '我  ·  未上榜',
      b.x + 53,
      b.bottom - 45,
      b.w - 106,
      44,
      'blue',
      !me,
    );
  }
  summary(l: Layout) {
    const g = this.g,
      u = this.u,
      m = this.m;
    const paused = g.screen === 'paused',
      reward = g.screen === 'reward',
      won = g.run.status === 'won',
      level = g.level,
      next = won && level && level.index < LEVELS.length - 1;
    const title = paused
      ? g.inArena && !m.local
        ? '对局菜单'
        : '暂停'
      : reward
        ? g.rewardKind === 'invert'
          ? '颠倒方舱'
          : '救援续局'
        : won
          ? '挑战成功'
          : level
            ? '再试一次'
            : '本局成绩';
    const b = this.head(
      l,
      title,
      paused || reward || !level ? '' : 'levels',
      '',
      paused
        ? [
            'pause',
            g.inArena && !m.local ? '联机对局继续计时，点继续返回' : '单机已暂停，可以放心调整设置',
            'resume|settings',
          ]
        : reward
          ? ['ad', '完整看完才生效，取消不消耗次数', 'watch|cancel']
          : [
              'result',
              next
                ? '点下一关继续探索星图'
                : won
                  ? '星图已全部点亮，可以重试或返回首页'
                  : '点重试再来一局',
              'restart|next-level',
            ],
    );
    const w = b.land ? b.w * 0.48 : Math.min(b.w, 354),
      cx = b.land ? b.x + b.w - w / 2 : b.cx;
    const x = cx - w * 0.5;
    const bh = Math.max(44, Math.min(60, b.h / (b.land ? 5.7 : 11)));
    const gap = 9;
    const footer = b.bottom - (paused ? 3 : 2) * (bh + gap);
    const imageH = b.land ? b.h : b.h - (paused ? 3 : 2) * (bh + gap);
    const icx = b.land ? b.x + b.w * 0.235 : b.cx;
    const size = Math.min(b.land ? b.w * 0.38 : w * 0.85, imageH * (reward ? 0.55 : 0.67));
    const icy = b.y + imageH * 0.36 + this.float * 5;
    if (reward) u.badge('reward', g.rewardKind === 'invert' ? 14 : 8, icx, icy, size);
    else u.cat('summary', paused ? 3 : won || !level ? 4 : 5, icx, icy, size);
    if (paused) {
      const msg = g.inArena
        ? m.local
          ? '本机已暂停'
          : '对局继续计时 · ' + m.remaining + ' 秒'
        : '得分 ' + g.state.score + '    ·    消层 ' + g.state.lines;
      u.text('pause-info', msg, icx, b.y + imageH * 0.81, 17, w - 8, C.mint);
      u.button('resume', '继续', x, footer, w, bh, 'amber', false, 3, 'play');
      const y = footer + bh + gap;
      this.row({ x, y, w, h: bh }, [
        ['settings', '设置', 'blue', 'gear'],
        ['help', '玩法', 'blue', 'help'],
      ]);
      const last = g.inArena
        ? [['confirm:leave', '退出对战', 'quiet']]
        : [
            [level ? 'restart' : 'finish-run', level ? '重试' : '结算', 'quiet'],
            ['home', '首页', 'quiet', 'home'],
          ];
      this.row({ x, y: y + bh + gap, w, h: bh }, last);
    } else if (reward) {
      const txt = g.rewardKind === 'revive' ? '清理顶部四层，原块返回' : '颠倒 180°，全舱重新落定';
      u.text('ad-info', txt, icx, b.y + imageH * 0.71, 18, w - 16, C.text);
      u.text(
        'ad-rules',
        '本局只保留本地成绩' + (g.rewardKind === 'revive' ? ' · 每局两次' : ''),
        icx,
        b.y + imageH * 0.85,
        14,
        w - 12,
        C.muted,
      );
      u.button(
        'watch',
        g.rewards.pending ? '视频准备中…' : '观看视频',
        x,
        footer,
        w,
        bh,
        'amber',
        g.rewards.pending,
        3,
        'play',
      );
      u.button('cancel', '取消', x, footer + bh + gap, w, bh, 'quiet');
    } else {
      const result = runResult(g.run);
      if (won) {
        const r = Math.min(32, imageH * 0.064);
        const labelY = b.y + imageH * 0.664;
        const age = g.time - g.pageStart;
        const width = r * 7;
        u.panel(
          icx - width / 2,
          labelY - r * 0.56,
          width,
          r * 1.12,
          '#24215da8',
          '#7758b8',
          r * 0.56,
        );
        for (let j = 0; j < 3; j++) {
          const x = icx + (j - 1) * r * 2.18;
          const y = labelY - (j === 1 ? r * 0.3 : 0);
          u.star(x, y, r * 0.85, '#1c2967');
          if (result.stars <= j) continue;
          const t = g.reducedMotion ? 1 : Math.min(1, Math.max(0, (age - 0.07 - j * 0.115) / 0.37));
          if (!t) continue;
          const overshoot = 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2;
          const size = r * (j === 1 ? 2.45 : 2.15) * overshoot;
          u.medal('medal-' + j, 1, x, y + (1 - t) ** 2 * r * 0.6, size);
          if (t < 1)
            u.star(x + r * 0.67, y - r * 0.65, r * 0.37 * Math.sin(t * Math.PI), '#fff9d3', 5, 4);
        }
      }
      u.text(
        'points',
        g.state.score + ' 分   ·   ' + (result.elapsedMs / 1000).toFixed(1) + ' 秒',
        icx,
        b.y + imageH * 0.8,
        20,
        w - 8,
        C.amber,
      );
      const reason = g.practice
        ? '试玩不保存'
        : won && g.progress.sessionOnly
          ? '进度仅本次有效'
          : g.run.assisted
            ? '辅助局 · 本地成绩'
            : g.recordStatus === 'finished'
              ? '已入榜'
              : ['recording', 'syncing'].includes(g.recordStatus)
                ? '正在验证成绩'
                : '本地成绩';
      u.text(
        'reason',
        reason + '   ·   最佳连消 ' + g.state.bestCombo,
        icx,
        b.y + imageH * 0.929,
        14,
        w - 8,
        C.muted,
      );
      const revive =
        !won &&
        !g.practice &&
        adPolicy(g.provider()).showRevive &&
        g.rewards.used < REVIVE_LIMIT &&
        !!g.state.pending;
      const options = [['restart', '重试', next ? 'violet' : 'amber', 'refresh']];
      if (next) options.push(['next-level', '下一关', 'amber', 'play']);
      else if (revive) options.push(['revive', '视频续局', 'violet', 'play']);
      this.row({ x, y: footer, w, h: bh }, options);
      const last = [['home-result', '首页', 'quiet', 'home']];
      if (level) last.push(['share-level', '分享', 'blue', 'share']);
      this.row({ x, y: footer + bh + gap, w, h: bh }, last);
    }
  }
}
