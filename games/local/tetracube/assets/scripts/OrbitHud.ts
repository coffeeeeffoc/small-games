import { OrbitRadar } from './OrbitRadar';
import type { Tetracube } from './Tetracube';
import { C, type Rect } from './TetracubeView';
import { START_MS, TARGET } from './core/arena.js';
import { adPolicy } from './core/rewards.js';
type Layout = ReturnType<Tetracube['layout']>;
const color = ['#62efea', '#ff91bc'];

export class OrbitHud {
  g: Tetracube;
  radar = new OrbitRadar();
  constructor(game: Tetracube) {
    this.g = game;
  }
  draw(l: Layout) {
    const g = this.g,
      u = g.ui,
      r = l.controls,
      m = g.hub.match,
      s = l.scene;
    const x = s.x,
      y = l.y,
      w = g.rowWidth(x, y, s.w, 44);
    const toastY = l.land ? s.y + s.h + 1 : (g.drawer ? l.drawer.y : r.y) - 44;
    u.key('pause', '暂停与菜单', 'pause', x + w - 44, y, 44);
    if (g.inArena) this.raceTop(x, y, w - 50);
    else {
      const level = g.level;
      const scoreW = (w - 58) * 0.51;
      const pulse = g.reducedMotion ? 0 : Math.max(0, 0.42 - (g.time - g.burstAt)) * 5;
      u.sheet(x, y + 3, scoreW, 36, 17);
      u.medal('score-star', 1, x + 21, y + 20, 32 + pulse * 2);
      u.text(
        'score',
        String(g.state.score),
        x + scoreW / 2 + 12,
        y + 20,
        21 + pulse,
        scoreW - 43,
        '#fffbe9',
      );
      u.sheet(x + scoreW + 7, y + 3, w - 58 - scoreW, 36, 17);
      u.icon('layers', x + scoreW + 27, y + 20, 25, C.mint);
      u.text(
        'lines',
        g.state.lines + (level ? ' / ' + level.targetLines : ''),
        x + scoreW + 20 + (w - 58 - scoreW) / 2,
        y + 20,
        20,
        w - 58 - scoreW - 40,
        C.text,
      );
    }
    const px = l.land ? r.x : x,
      pw = l.land ? g.rowWidth(r.x, y, r.w, l.preview) : s.w;
    const py = l.land ? y : y + 48,
      ph = l.land ? l.preview : s.y - py - 5,
      cellW = (pw - 14) / 3;
    const count = g.inArena ? Math.min(3, TARGET - m.lane.stars - 1) : 3;
    for (let i = 0; i < 3; i++) {
      const xx = px + i * (cellW + 7),
        cx = xx + cellW / 2,
        cy = py + ph / 2;
      u.panel(xx, py, cellW, ph, i ? '#0c1944cc' : '#1c2863c9', i ? '#425fa5' : '#739dfa', 11);
      const level = g.level;
      if (level && i === 0) {
        const size = Math.min(ph * 0.82, cellW * 0.39);
        u.badge('chapter', 2, cx - cellW * 0.19, cy, size);
        u.text(
          'number',
          String(level.index + 1).padStart(2, '0'),
          cx + cellW * 0.19,
          cy,
          Math.min(22, ph * 0.45),
          cellW * 0.44,
          C.amber,
        );
        continue;
      }
      if (level && i === 1) {
        const piece = g.state.next[0];
        if (piece)
          u.mini(
            'remaining',
            piece.cells,
            piece.color,
            cx - cellW * 0.146,
            cy,
            Math.min((ph - 7) / 3, cellW * 0.134, 15),
          );
        u.text(
          'remain',
          '×' + Math.max(0, level.pieceLimit - g.state.placed),
          cx + cellW * 0.265,
          cy,
          17,
          cellW * 0.37,
          C.text,
        );
        continue;
      }
      if ((level && i === 2) || (g.inArena && i === 1)) {
        if (l.pad && l.pad.h >= 70) {
          const combo = g.inArena ? m.lane.combo : g.state.combo;
          const sec = Math.floor(g.run.ticks / 120);
          u.badge(
            'tempo',
            g.inArena ? 8 : 10,
            cx - cellW * 0.236,
            cy,
            Math.min(47, ph * 0.65, cellW * 0.38),
          );
          u.text(
            'tempo',
            g.inArena
              ? '×' + combo
              : Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'),
            cx + cellW * 0.18,
            cy,
            20,
            cellW * 0.52,
            g.inArena ? C.amber : C.text,
          );
        } else this.radar.draw(g, cx - 3, cy, cellW * 0.66, ph - 2);
        continue;
      }
      if (g.inArena && i === 2) {
        if (m.state.mode === 'pair') {
          u.cat('highfive', 8, cx - cellW * 0.175, cy, Math.min(ph * 0.82, cellW * 0.43));
          u.text(
            'harmony',
            '×' + m.lane.harmony,
            cx + cellW * 0.21,
            cy,
            18,
            cellW * 0.4,
            '#ffbee3',
          );
          const signal = Math.max(...m.lane.ready);
          if (signal >= 0) {
            const left = 1 - (m.state.ms - signal) / 2500;
            u.panel(
              xx + 7,
              py + ph - 6,
              Math.max(3, (cellW - 14) * left),
              3,
              left > 0.4 ? C.mint : C.amber,
              '',
              1.5,
            );
          }
        } else if (m.local === 'pass') {
          u.badge('hand', 1, cx - cellW * 0.18, cy, Math.min(ph, cellW * 0.45));
          u.text(
            'handlabel',
            m.second ? 'P2' : 'P1',
            cx + cellW * 0.19,
            cy,
            17,
            cellW * 0.45,
            C.amber,
          );
        } else if (!u.interference) this.radar.draw(g, cx - 11, cy, cellW * 0.64, ph - 2, true);
        else u.icon('storm', cx, cy, 21, C.violet);
        continue;
      }
      const piece = g.state.next[i];
      if (i < count && piece && !u.interference) {
        if (i === 0) u.icon('forward', xx + 11, cy, 12, '#d3daff');
        u.mini(
          'queue-' + i,
          piece.cells,
          piece.color,
          cx + (i === 0 ? 4 : 0),
          cy,
          Math.min(14, (ph - 6) / 3.1, (cellW - 20) / 4.3),
        );
      } else if (u.interference) u.icon('storm', cx, cy, 21, C.violet);
      else u.star(cx, cy, 8, '#4b5b9a', 3, 4);
    }
    const tip = this.guide();
    if (g.inArena || g.hints || g.practice || g.run.assisted) {
      const notice = m.lost ? '' : u.notice;
      u.notice = '';
      const slow = g.inArena
        ? 0
        : Math.max(0, (((g.run as any).slowUntil || 0) - g.run.ticks) / 120);
      const msg = g.inArena
        ? this.status()
        : g.practice
          ? '试玩 ×' + g.devSpeed + ' · 不存档'
          : g.level
            ? !g.hints
              ? ''
              : u.onTarget
                ? '对齐了 · 点落下'
                : g.level.hint
            : g.run.assisted
              ? '辅助局 · 本地成绩'
              : g.mode === 'observe'
                ? '拖动观察 · 双指缩放'
                : g.mode === 'pan'
                  ? '拖动画面'
                  : '拖动移块';
      const announceRole =
        g.inArena &&
        (m.role === 'wait' ||
          m.lost ||
          m.lane.storm > m.state.ms ||
          (m.state.mode === 'pair' &&
            (m.lane.ready.some((v: number) => v >= 0) || m.state.ms > START_MS + 3600)));
      const text = notice || (announceRole ? msg : tip || msg);
      const strip = Math.min(s.w, 410);
      const reserve = slow ? 74 : 0;
      const left = s.x + (s.w - strip) * 0.5;
      const tipX = left + reserve,
        tw = strip - reserve;
      const cy = toastY + 21;
      if (slow) {
        u.panel(left, cy - 17, 68, 34, '#13264cef', '#5df7c0', 14);
        u.badge('slow-timer', 10, left + 15, cy - 1, 27);
        u.text('slow-seconds', Math.ceil(slow) + 's', left + 44, cy - 2, 15, 34, C.mint);
        u.panel(left + 9, cy + 10, Math.max(3, (50 * slow) / 12), 3, C.mint, '', 1.5);
      }
      if (text) {
        const alert = !!notice || (g.inArena && (m.lost || m.role === 'wait'));
        const actionable = !!notice || (!!tip && !announceRole) || m.lost;
        if (actionable) {
          u.hit(
            m.lost ? 'reconnect' : notice ? 'dismiss-notice' : 'tip',
            m.lost ? '重新连接' : '知道了 · ' + text,
            tipX,
            toastY,
            tw,
            44,
          );
          u.panel(tipX, cy - 15, tw, 30, '#121e59de', alert ? '#f8be6c' : '#607adb', 15);
          u.icon(m.lost ? 'refresh' : 'cross', tipX + tw - 18, cy, 14, C.muted);
        }
        u.text(
          'pilotGuide',
          text,
          tipX + tw / 2 - (actionable ? 8 : 0),
          cy,
          14,
          tw - (actionable ? 48 : 9),
          alert ? C.amber : tip ? C.text : C.mint,
        );
      }
    }
    if (g.inArena) {
      const intro = m.state.ms < START_MS;
      if (intro || m.state.winner !== null || m.lost) {
        const cy = s.y + s.h * 0.46,
          cx = s.x + s.w / 2;
        const n = (START_MS - m.state.ms) / 1000;
        const txt = m.lost ? '同步中' : intro ? String(Math.ceil(n)) : '结算中';
        const size = !g.reducedMotion && intro ? 64 + 12 * Math.sin(Math.PI * (n % 1)) : 62;
        u.dot(cx, cy, size * 0.81, '#101448db', '#8dd5ff', 2, 3);
        u.text(
          'count',
          txt,
          cx,
          cy,
          txt.length === 1 ? size : 24,
          110,
          C.amber,
          4,
          94,
          '#813143',
          3,
        );
      }
      if (u.interference && !m.muted) this.meteors(s);
      if (g.hub.emote >= 0 && g.time < g.hub.emoteEnd) {
        const age = g.hub.emoteEnd - g.time;
        const yy = s.y + s.h * 0.37 + (g.reducedMotion ? 0 : age * 7);
        u.cat('sticker', g.hub.emote, x + w - 43, yy, 80);
        u.text('sender', g.hub.sender, x + w - 46, yy + 43, 12, 87, C.text, 4, 22, '#101d47', 2);
      }
    }
    if (l.pad && l.pad.h >= 70) this.pad(l.pad);
    this.controls(r);
    if (g.drawer) this.drawer(l.drawer);
  }
  guide() {
    const g = this.g,
      h = g.hub,
      m = h.match;
    if (g.inArena) {
      if (m.lost) return '';
      if (g.drawer === 'nudge') return h.hint('nudge', '沿亮起的方向微调一格', 'nudge-');
      if (m.state.mode === 'pair' && m.local === 'bot')
        return h.hint('partner', '分工对齐，点就绪后星球喵会回应', 'drop');
      if (m.state.mode === 'pair')
        return h.hint(
          'duet',
          m.role === 'move'
            ? '你移动 · 对齐后两人在 2.5 秒内点就绪'
            : '你转向 · 对齐后两人在 2.5 秒内点就绪',
          'drop',
        );
      if (m.state.mode === 'relay') return h.hint('relay', '一人一块，队友落下就换手', 'drop');
      if (m.local === 'pass') return h.hint('pass', '同题轮流挑战，交接时计时停止', 'drop');
      if (!m.local && !h.club.guide.sync)
        return h.hint('sync', '左看下块，中看缺口，右看对手', 'move|drop|rotate');
      if (m.lane.charge) return h.hint('storm', '点闪电送流星雨，暂时遮住对手预告', 'storm');
      return h.hint('race', '同题抢先亮五颗星，失手可再试', 'drop');
    }
    if (g.drawer === 'view')
      return h.hint('view', '点俯视看缺口，双指可缩放', 'view-|zoom-|pan|fit');
    if (g.drawer === 'layer') return h.hint('layer', '切换层面看空位，薄荷框是落点', 'layer-');
    if (g.drawer === 'more')
      return h.hint(
        'more',
        g.level ? '暂存换块，翻舱次数看关卡' : '上排暂存与翻舱，下排补给每局一次',
        'left|right|invert|hold|supply',
      );
    if (g.drawer === 'nudge') return h.hint('nudge', '参照方舱底边，轻点微调一格', 'nudge-');
    if (g.ui.onTarget) return h.hint('drop', '金色落影已对齐，点「落下」消层', 'drop');
    if (g.mode === 'observe') return h.hint('eye', '拖动绕看，点四向箭头回到移动', 'move');
    if (g.level?.turns.length && !h.club.guide.rotate)
      return h.hint('rotate', '点立方体转向，双箭头可反转', 'rotate');
    if (!h.club.guide.move) return h.hint('move', '拖动方块，让虚线落影对齐底部缺口', 'move');
    if (!h.club.guide.rotate) return h.hint('rotate', '点立方体转向，双箭头可反转', 'rotate');
    if (!h.club.guide.eye) return h.hint('observe', '点眼睛，再拖动方舱换视角', 'observe');
    return h.hint('layers', '填满同一层就能消除', 'drop');
  }
  status() {
    const m = this.g.hub.match,
      l = m.lane;
    if (m.lost) return '连接中断 · 点此重连';
    if (m.lane.storm > m.state.ms)
      return '流星雨    ' + Math.ceil((m.lane.storm - m.state.ms) / 1000) + ' 秒';
    if (m.state.mode === 'pair') {
      const r = m.role === 'rotate' ? '转向' : '移动';
      const waiting =
        l.ready[m.seat] >= 0
          ? '已就绪 · 等队友'
          : l.ready[1 - m.seat] >= 0
            ? '搭档已就绪'
            : '就位后点就绪';
      return '你负责' + r + '   ·   ' + waiting;
    }
    if (m.state.mode === 'relay') {
      const seat = m.team * 2 + (l.turn % 2);
      return m.role === 'wait'
        ? '队友 ' + m.room.players[seat]?.nickname + ' 操作中 · 下一块到你'
        : '轮到你 · 落下换手';
    }
    if (m.local === 'pass') return (m.second ? '玩家二' : '玩家一') + '   ·   同题计时';
    if (l.combo > 1) return '连续命中  × ' + l.combo;
    return m.local ? '对手 · 星球喵' : '同题竞速   ·   先到五星';
  }
  raceTop(x: number, y: number, w: number) {
    const g = this.g,
      m = g.hub.match,
      u = g.ui;
    const time = m.remaining;
    const side = (w - 55) * 0.5;
    const same = m.state.mode === 'pair';
    for (let i = 0; i < 2; i++) {
      const team = i === 0 ? m.team : 1 - m.team;
      const lane = m.state.lanes[team];
      const xx = x + i * (side + 55);
      u.panel(xx, y + 2, side, 39, '#14225de6', color[i], 16);
      const who = same
        ? i === 0
          ? '你'
          : '搭档'
        : i === 0
          ? m.state.mode === 'relay'
            ? '我队'
            : '我'
          : m.local === 'pass'
            ? m.second
              ? '玩家一'
              : '玩家二'
            : m.state.mode === 'relay'
              ? '对方'
              : m.room.players[1 - m.seat]?.nickname || '对手';
      u.text('team-' + i, who, xx + side / 2, y + 12, 11, side - 12, color[i]);
      if (same) {
        const seat = i ? 1 - m.seat : m.seat;
        u.text(
          'duty-' + i,
          m.lane.ready[seat] >= 0 ? '就绪' : m.lane.stars % 2 === seat ? '移动' : '转向',
          xx + side / 2,
          y + 30,
          13,
          side - 10,
          C.text,
        );
      } else {
        const count = m.local === 'pass' && i === 1 ? m.first?.lane?.stars || 0 : lane.stars;
        const pop =
          lane.last === 'clear' && !g.reducedMotion && m.local !== 'pass'
            ? Math.min(1, (m.state.ms - lane.lastAt) / 540)
            : 1;
        for (let j = 0; j < TARGET; j++)
          u.star(
            xx + side / 2 + (j - 2) * Math.min(16, side * 0.17),
            y + 29,
            Math.min(7, side * 0.077) + (j === count - 1 ? 3.5 * Math.sin(pop * Math.PI) : 0),
            j < count ? '#ffdc65' : '#5266a5',
            3,
            i ? 4 : 5,
          );
      }
    }
    u.text(
      'clock',
      String(Math.floor(time / 60)) + ':' + String(time % 60).padStart(2, '0'),
      x + w * 0.5,
      y + (same ? 14 : 21),
      17,
      54,
      time <= 10 ? '#ff8da2' : C.text,
    );
    if (same) u.text('pairScore', m.lane.stars + ' / 5', x + w * 0.5, y + 33, 13, 54, C.amber);
  }
  controls(r: Rect) {
    const g = this.g,
      m = g.hub.match,
      u = g.ui;
    const gap = 6,
      short = r.h < 160;
    const h3 = short ? 44 : Math.round(r.h * 0.255),
      h2 = short ? 44 : Math.round(r.h * 0.32),
      h1 = r.h - h2 - h3 - gap * 2;
    const y2 = r.y + h1 + gap,
      y3 = y2 + h2 + gap;
    const pair = g.inArena && m.state.mode === 'pair';
    const occupied = g.inArena && (!m.ready || m.role === 'wait');
    const disabled = g.animating || occupied;
    const dropW = r.w * 0.36,
      half = (r.w - dropW - 2 * gap) / 2;
    u.key(
      'move',
      '拖动移块',
      'move',
      r.x,
      r.y,
      half,
      h1,
      g.mode === 'move' ? 'mint' : 'quiet',
      g.inArena && ['wait', 'rotate'].includes(m.role),
    );
    u.key(
      'observe',
      '观察视角',
      'eye',
      r.x + half + gap,
      r.y,
      half,
      h1,
      g.mode === 'observe' ? 'violet' : 'quiet',
    );
    const drop = pair ? (m.lane.ready[m.seat] >= 0 ? '撤回' : '就绪') : '落下';
    u.button(
      'drop',
      drop,
      r.x + r.w - dropW,
      r.y,
      dropW,
      h1,
      pair && m.lane.ready[m.seat] >= 0 ? 'mint' : 'amber',
      disabled,
      3,
      pair ? 'check' : 'drop',
      drop,
      22,
    );
    if (pair && !disabled && m.lane.ready[1 - m.seat] >= 0) {
      const timeLeft = Math.max(0, 1 - (m.state.ms - m.lane.ready[1 - m.seat]) / 2500);
      u.panel(
        r.x + r.w - dropW + 8,
        r.y + h1 - 11,
        Math.max(2, (dropW - 16) * timeLeft),
        3,
        '#fffcdf',
        '',
        1.5,
        4,
      );
    }
    if (!disabled && u.onTarget && u.outfit['主题色'] !== 'sea-glass') {
      const phase = (Math.sin(u.clock * 5) + 1) * 0.5;
      u.star(r.x + r.w - dropW + 9, r.y + 9, 4 + phase * 4, '#fff7ad', 4, 4);
      u.star(r.x + r.w - 11, r.y + h1 - 14, 6 - phase * 3, '#fffcea', 4, 4);
    }
    const rw = Math.max(44, r.w * 0.164),
      space = (r.w - rw - 3 * gap) / 3;
    const rotOff = disabled || (pair && m.role === 'move');
    (['XY', 'XZ', 'YZ'] as const).forEach((plane, i) =>
      u.rotationButton(plane, g.reverse ? -1 : 1, r.x + i * (space + gap), y2, space, h2, rotOff),
    );
    u.key(
      'reverse',
      g.reverse ? '切回正转' : '反向旋转',
      'reverse',
      r.x + r.w - rw,
      y2,
      rw,
      h2,
      g.reverse ? 'mint' : 'quiet',
      rotOff,
    );
    const storm = g.inArena && !pair && m.local !== 'pass';
    const more = g.inArena ? ['more', '表情', 'cat'] : ['more', '暂存、翻舱和补给', 'bag'];
    const ops = [
      ['nudge', '微调一格', 'step'],
      ['view', '视角', 'camera'],
      ['layer', '层面', 'layers'],
      more,
    ];
    if (storm) ops.push(['storm', '流星雨', 'storm']);
    const cell = (r.w - (ops.length - 1) * gap) / ops.length;
    ops.forEach(([id, txt, icon], i) => {
      const active = id === 'storm' ? m.lane.charge : g.drawer === id;
      const off =
        id === 'storm'
          ? disabled || !m.lane.charge
          : id === 'nudge' && g.inArena && m.role !== 'move' && m.role !== 'pilot';
      u.key(
        id === 'storm' ? id : id + '-open',
        txt,
        icon,
        r.x + (cell + gap) * i,
        y3,
        cell,
        h3,
        active ? (id === 'storm' ? 'pink' : 'mint') : 'blue',
        off,
      );
    });
  }
  // Use the extra height on a landscape tablet for the actual landing
  // surface. The same four movement commands work in the compact drawer.
  pad(r: Rect) {
    const g = this.g,
      u = g.ui;
    const cx = r.x + r.w / 2,
      cy = r.y + r.h / 2;
    const buttons = !g.drawer && r.h >= 172;
    const dim = Math.min(r.h, r.w);
    const key = Math.min(64, Math.max(44, dim * 0.17));
    const width = buttons ? dim - 2 * key - 20 : dim - 10;
    u.sheet(r.x, r.y, r.w, r.h, 20);
    const layer = this.radar.draw(g, cx, cy, width, width * 0.84, false, true) ?? 0;
    u.icon('layers', r.x + 23, r.y + 20, 21, C.mint);
    u.text('pad-layer', String(layer + 1), r.x + 47, r.y + 20, 15, 25, C.text);
    if (u.onTarget) u.icon('check', r.x + r.w - 23, r.y + 21, 21, C.amber);
    if (!buttons) return;
    const radius = (dim - key) / 2 - 8;
    for (let i = 0; i < 4; i++) {
      const a = u.projection.camera.yaw + Math.PI + (i * Math.PI) / 2;
      this.nudge(
        i,
        {
          x: cx + Math.cos(a) * radius - key / 2,
          y: cy + Math.sin(a) * radius - key / 2,
          w: key,
          h: key,
        },
        a,
      );
    }
  }
  nudge(i: number, r: Rect, angle?: number) {
    const g = this.g,
      u = g.ui,
      m = g.hub.match;
    const axis = i % 2,
      sign = i > 1 ? 1 : -1;
    if (angle === undefined) {
      const p = u.projection,
        a = p.project([0, 0, 0]),
        v = [0, 0, 0];
      v[axis] = sign;
      const b = p.project(v);
      angle = Math.atan2(b.y - a.y, b.x - a.x);
    }
    const dx = Math.cos(angle),
      sy = Math.sin(angle);
    const id = 'nudge-' + axis + (sign < 0 ? '-m' : '-p');
    const piece = g.state.active;
    const blocked =
      !piece ||
      g.animating ||
      (g.inArena && (!m.ready || !['move', 'pilot'].includes(m.role))) ||
      !g.state.fits({ ...piece, pos: piece.pos.map((n, k) => n + (k === axis ? sign : 0)) });
    u.button(
      id,
      '沿' + ['X', 'Y'][axis] + (sign > 0 ? '正向' : '负向') + '移动',
      r.x,
      r.y,
      r.w,
      r.h,
      'mint',
      blocked,
      3,
      '',
      '',
    );
    const cx = r.x + r.w / 2,
      cy = r.y + r.h / 2 - 2 + (u.pressed === id ? 3 : 0);
    const point = (a: number, b: number) => ({ x: cx + a * dx - b * sy, y: cy + a * sy + b * dx });
    const tint = blocked ? '#8294c5' : C.text;
    u.line(point(-13, 0), point(11, 0), tint, 4, 4);
    for (const s of [-1, 1]) u.line(point(11, 0), point(1, s * 9), tint, 4, 4);
  }
  drawer(r: Rect) {
    const g = this.g,
      u = g.ui,
      m = g.hub.match;
    const x = r.x + 5,
      y = r.y + 5,
      w = r.w - 10,
      gap = 5,
      cell = (w - 3 * gap) / 4;
    const xx = (i: number) => x + i * (cell + gap);
    const h = 44,
      dy = 49;
    u.sheet(r.x, r.y, r.w, r.h, 14);
    if (g.drawer === 'view') {
      ['iso', 'top', 'front', 'side'].forEach((name, i) =>
        u.button(
          'view-' + name,
          ['立体', '俯视', '正面', '侧面'][i],
          xx(i),
          y,
          cell,
          h,
          g.viewName === name ? 'mint' : 'quiet',
        ),
      );
      u.key('zoom-out', '缩小', 'minus', xx(0), y + dy, cell, h);
      u.button('fit', Math.round(u.projection.zoom * 100) + '%', xx(1), y + dy, cell, h);
      u.key('zoom-in', '放大', 'plus', xx(2), y + dy, cell, h);
      u.button('pan', '平移', xx(3), y + dy, cell, h, g.mode === 'pan' ? 'mint' : 'blue');
    } else if (g.drawer === 'layer') {
      const layer =
        g.selectedLayer < 0
          ? Math.max(0, Math.min(...g.state.ghost().map((c) => c[2]), g.state.dims[2] - 1))
          : Math.min(g.selectedLayer, g.state.dims[2] - 1);
      const [cols, rows] = g.state.dims;
      const cells = new Map(
        g.state.board.filter((c) => c.z === layer).map((c) => [c.x + ',' + c.y, c.color]),
      );
      const ghosts = new Set(
        g.state
          .ghost()
          .filter((c) => c[2] === layer)
          .map((c) => c[0] + ',' + c[1]),
      );
      const gw = Math.min(w * 0.38, 134),
        sz = Math.min(gw / cols, (r.h - 34) / rows),
        gx = x + (gw - cols * sz) / 2,
        gy = y + 22;
      u.text(
        'layerN',
        layer + 1 + ' 层  ' + cells.size + '/' + rows * cols,
        x + gw / 2,
        y + 9,
        12,
        gw,
        C.amber,
      );
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const k = i + ',' + j;
          u.panel(
            gx + i * sz,
            gy + j * sz,
            sz - 0.4,
            sz - 0.4,
            cells.get(k) || '#111b47',
            ghosts.has(k) ? C.mint : '#637ab7',
            1.7,
          );
        }
      const width = (w - gw - 10) / 2,
        xb = x + gw + 5,
        yb = y + (r.h - 103) / 2;
      u.button('layer-down', '下层', xb, yb, width, h, 'quiet', layer <= 0, 3, 'down');
      u.button(
        'layer-up',
        '上层',
        xb + width + gap,
        yb,
        width,
        h,
        'quiet',
        layer >= g.state.dims[2] - 1,
        3,
        'up',
      );
      u.button(
        'layer-slice',
        g.layerSlice ? '看全层' : '藏上层',
        xb,
        yb + dy,
        width,
        h,
        g.layerSlice ? 'mint' : 'blue',
      );
      u.button(
        'layer-auto',
        '跟随',
        xb + width + gap,
        yb + dy,
        width,
        h,
        g.selectedLayer < 0 && !g.layerSlice ? 'mint' : 'blue',
      );
    } else if (g.drawer === 'nudge') {
      u.text('stepHint', '沿底面移动一格', x + w / 2, y + 19, 15, w - 12, C.mint);
      for (let i = 0; i < 4; i++) this.nudge(i, { x: xx(i), y: y + dy, w: cell, h: 47 });
    } else if (g.inArena) {
      for (let i = 0; i < 3; i++) {
        u.key(
          'emote:' + i,
          ['你好', '接招', '漂亮'][i],
          'c:' + i,
          xx(i),
          y,
          cell,
          48,
          'blue',
          g.hub.sending,
        );
        if (i > 0 && !g.hub.club.owns('tea-stickers'))
          u.icon('lock', xx(i) + cell - 10, y + 9, 14, C.amber, 4);
      }
      u.key(
        'mute',
        m.muted ? '打开表情' : '隐藏表情',
        'chat',
        xx(3),
        y,
        cell,
        48,
        m.muted ? 'quiet' : 'mint',
      );
      u.text(
        'emoteCaption',
        m.muted ? '已隐藏对方表情' : m.local ? '单机试发表情' : '点贴纸发送 · 间隔 3 秒',
        x + w / 2,
        y + 73,
        14,
        w - 12,
        C.muted,
      );
    } else {
      const level = g.level,
        off = g.animating;
      const limit = off || (!!level && g.state.flipCount >= level.maxFlips);
      u.button(
        'hold',
        g.state.held ? '换入' : '暂存',
        xx(0),
        y,
        cell,
        h,
        'blue',
        off || g.state.holdUsed,
      );
      if (g.state.held)
        u.mini('held', g.state.held.cells, g.state.held.color, xx(0) + cell - 9, y + 8, 4.3);
      u.key('left', '左翻 90°', 'flip-l', xx(1), y, cell, h, 'violet', limit);
      u.key('right', '右翻 90°', 'flip-r', xx(2), y, cell, h, 'violet', limit);
      u.button(
        'invert',
        adPolicy(g.provider()).invertNeedsAd ? '视频颠倒' : '颠倒 180°',
        xx(3),
        y,
        cell,
        h,
        'violet',
        limit,
      );
      if (level) {
        u.text(
          'remainFlip',
          '整舱翻转    ' + g.state.flipCount + ' / ' + level.maxFlips + '   ·   颠倒不计排行',
          x + w / 2,
          y + dy + 21,
          13,
          w - 16,
          C.muted,
        );
      } else {
        const third = (w - 10) / 3;
        ['pulse', 'swap', 'slow'].forEach((id, i) => {
          const used = (g.run as any).supplies?.includes(id),
            owned = g.hub.club.owns(id) || g.practice;
          const cap = used ? '已用' : ['消层', '换块', '缓落'][i];
          const px = x + (third + gap) * i;
          u.button(
            'supply:' + id,
            cap,
            px,
            y + dy,
            third,
            44,
            owned ? 'blue' : 'quiet',
            off || used,
            3,
            'b:' + (i + 8),
          );
          if (!owned) u.icon('lock', px + third - 9, y + dy + 9, 12, C.muted, 4);
        });
      }
    }
  }
  meteors(s: Rect) {
    const u = this.g.ui;
    for (let i = 0; i < 12; i++) {
      const t = (u.clock * 0.66 + i / 12) % 1;
      const x = s.x + (i % 2 ? s.w - 22 : 32) + 12 * Math.sin(t * 6 + i);
      const y = s.y + 10 + (s.h - 30) * t;
      if (!this.g.reducedMotion) u.line({ x: x + 12, y: y - 28 }, { x, y }, '#ffc0ee72', 3, 3);
      u.star(x, y, 6, '#ffb7eb', 3, 4);
    }
  }
  effects(l: Layout) {
    const g = this.g,
      u = g.ui,
      t = (g.time - g.burstAt) / 0.56;
    if (t < 0 || t > 1 || g.reducedMotion) return;
    const play = g.screen === 'playing';
    const x = play ? l.scene.x + l.scene.w * 0.5 : l.x + l.w / 2,
      y = play ? l.scene.y + l.scene.h * 0.8 : l.y + l.h * 0.39;
    const effect = u.outfit['特效'],
      gold = g.burstClear || effect === 'bloom';
    const d = 1 - (1 - t) ** 2;
    const chain = play && g.burstClear ? Math.min(5, g.burstChain) : 0;
    const count = (effect === 'bloom' ? 24 : gold ? 16 : 7) + Math.max(0, chain - 1) * 2;
    const radius = Math.min((play ? l.scene.w : l.w) * 0.38, 155);
    if (play && gold && g.burstClear) {
      // Arc toward the score without covering the next piece or changing game time.
      const tx = g.inArena ? x - l.scene.w * 0.28 : l.scene.x + 22;
      const ty = l.y + 22;
      const curve = (a: number) => ({
        x: x + (tx - x) * a - Math.sin(Math.PI * a) * l.scene.w * 0.27,
        y: y + (ty - y) * a * a,
      });
      if (g.inArena && g.hub.match.state.mode === 'pair') {
        u.cat('together', 8, x, y - 34 - 32 * d, Math.sin(Math.PI * t) * 54);
      } else {
        for (let i = 3; i >= 0; i--) {
          const a = Math.max(0, t - 0.041 * i);
          const p = curve(a);
          if (a > 0)
            u.star(
              p.x,
              p.y,
              (13 - 3 * i) * Math.sin(Math.PI * t),
              i === 0 ? '#fff5a5' : '#ffc541',
              4,
              5,
            );
        }
      }
      if (chain > 1 && (!g.inArena || g.hub.match.state.mode !== 'pair')) {
        const px = l.scene.x + l.scene.w * 0.82;
        const py = l.scene.y + l.scene.h * 0.62 - 24 * d;
        const scale = Math.sin(Math.PI * Math.min(1, t * 1.07)) ** 0.4;
        if (scale > 0.05) {
          u.star(px - 24, py, 13 * scale, '#ffdb49', 4, 5);
          u.text(
            'chain',
            '×' + g.burstChain,
            px + 6,
            py,
            18 + 7 * scale,
            58,
            C.amber,
            4,
            40,
            '#592966',
            2.3,
          );
        }
      }
    }
    const layers = effect === 'ice-spark' ? 2 : 1;
    for (let k = 0; k < layers; k++)
      u.dot(
        x,
        y,
        (0.12 + d * 0.66) * radius * (1 - k * 0.31),
        '#00000000',
        effect === 'ice-spark' ? '#aaf8ff7d' : gold ? '#ffe59a72' : '#7ef5ff75',
        3 * (1 - t),
        3,
      );
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const b = (0.22 + d * (0.75 + (i % 3) * 0.16)) * radius;
      const x1 = x + Math.cos(a) * b,
        y1 = y + Math.sin(a) * b * 0.65 - d * 34 + 38 * t * t;
      u.star(
        x1,
        y1,
        (1 - t) * (3 + (i % 4) + Number(gold) * 4),
        effect === 'bloom'
          ? [C.amber, '#ffc278', '#ff90e1', '#a6ffff'][i % 4]
          : effect === 'ice-spark'
            ? '#89ecff'
            : gold
              ? i % 2
                ? C.amber
                : '#fff8d8'
              : '#8feaff',
        3,
        effect === 'bloom' ? 5 : 4,
      );
    }
  }
}
