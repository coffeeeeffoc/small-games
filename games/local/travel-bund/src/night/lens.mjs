import { paper, quiet, ink, rust, mint } from './paint.mjs';
import { bearing, clamp, goalOf, HZ, places, people, target, wrap } from './trail.mjs';
import { project } from './renderer.ts';

import { landmarks } from './landmarks.mjs';
import { encounters } from './encounters.mjs';
function cue(s) {
  const g = s.run,
    id = goalOf(g);
  if (!id || !s.focus) return '';
  const b = s.focus;
  if (b.far) {
    const [x, , z] = target(id, g.tick / HZ);
    const radius = places[id][5],
      dz = z - g.cam.z;
    const walk = Math.ceil(
      Math.abs(dz) - Math.sqrt(Math.max(0, radius * radius - (x - g.cam.x) ** 2)),
    );
    return '沿江向' + (dz < 0 ? '北' : '南') + '走约 ' + Math.max(1, walk) + ' 米';
  }
  if (b.hit) return '已合焦 · 按快门';
  if (b.blocked) return '前方有遮挡 · 横移两步';
  if (!s.assist && s.mode === 'story' && +g.def.id > 1) return '';
  if (Math.abs(b.turn) > 0.105)
    return (
      (b.turn > 0 ? '向右' : '向左') + '转 ' + Math.round((Math.abs(b.turn) * 180) / Math.PI) + '°'
    );
  return b.lift > 0 ? '抬高镜头' : '压低镜头';
}
export function lens(a, u) {
  const s = a.session,
    { run: g } = s,
    t = g.tick / HZ,
    def = g.def,
    id = goalOf(g);
  const { w, h, x, y, c, gold } = u,
    ready = !!s.sight || (s.focus?.hit && !s.focus?.blocked);
  const white = 'rgba(255,250,234,.87)',
    accent = ready ? mint : a.outfit.主题色 || a.outfit.主题 ? gold : paper;
  const time = Math.max(0, Math.ceil(def.seconds - t));
  const free = s.mode === 'free',
    txt = free
      ? s.show
        ? '江上烟花'
        : s.route
          ? '路线寻景'
          : '自由漫游'
      : s.online
        ? '联网竞拍'
        : s.mode === 'pass'
          ? s.rival
            ? '第二位'
            : '第一位'
          : s.mode === 'bot'
            ? '人机竞拍'
            : '第 ' + def.id + ' 卷';
  const safe = a.size.capsule;
  const right = w - safe;
  u.fade(-130, -90, w + 260, 188, ['#07161e', 'rgba(5,15,24,.45)', 'rgba(5,15,24,0)']);
  u.fade(-130, h - 91, w + 260, 159, ['rgba(3,14,21,0)', 'rgba(3,14,21,.4)', 'rgba(3,14,21,.77)']);
  const bw = Math.min(286, w * 0.344);
  u.panel(17, 15, bw, 65, 'rgba(6,19,23,.72)', 'rgba(229,205,162,.45)');
  u.diamond(33, 34, 3.8);
  u.text(
    txt +
      (id
        ? '   ' + (g.count + 1) + ' / ' + def.goals.length
        : s.sight
          ? ' · 朝' +
            ['东', '东南', '南', '西南', '西', '西北', '北', '东北'][
              (Math.round((g.cam.yaw * 4) / Math.PI) + 8) % 8
            ]
          : ''),
    46,
    34,
    14,
    gold,
    'left',
    free ? bw - 42 : bw - 110,
    'b',
  );
  u.text(
    id ? places[id][1] : s.route && !s.sight ? '路线已完成，继续探索' : a.nearest(),
    32,
    60,
    16,
    paper,
    'left',
    bw - 23,
  );
  if (free && s.sight) {
    const key = s.sight,
      card = landmarks[key],
      collected = a.data.stamps.includes(key);
    u.panel(17, 84, bw, 44, 'rgba(6,19,23,.87)', collected ? mint : quiet);
    u.text(places[key][0], 31, 106, 15, mint, 'left', bw - 117, 'b');
    const label = collected ? (card ? '读故事' : '已收藏') : '按快门';
    u.text(label + (collected && card ? '  ›' : ''), bw + 1, 106, 14, paper, 'right', 84);
    if (collected && card)
      u.hot('guide-card', '读地标故事', 17, 84, bw, 44, () => a.open('detail', { id: key }));
  }
  if (!free) {
    u.text(time + ' s', bw + 2, 34, 16, time <= 10 ? rust : paper, 'right');
    if (def.id !== 'duel')
      for (let i = 0; i < 3; i++)
        u.diamond(
          20 + bw - 100 + i * 12,
          34,
          3.4,
          i < 3 - g.misses ? gold : rust,
          i < 3 - g.misses,
        );
  }
  const nav = cue(s);
  if (nav) {
    u.panel(19, 85, bw - 3, 30, 'rgba(4,17,22,.65)', null);
    u.text(nav, 31, 100, 14, ready ? mint : paper, 'left', bw - 19);
  }
  u.tool('pause', '暂停', 'pause', right - 42, 39, () => a.pause());
  if (!a.host.touch)
    u.button('look', a.host.locked() ? 'Esc 释放鼠标' : '鼠标环顾', right - 205, 20, 129, 39, () =>
      a.host.lock(),
    );
  if (free) {
    u.tool('map', '地图', 'map', w - 42, 93, () => a.open('map'));
    u.tool('prints', '最近拍摄', 'album', w - 42, 147, () => a.open('album', { tab: 2 }));
  } else if (def.id !== 'duel') u.tool('hint', '方向提示', 'target', w - 42, 93, () => a.assist());
  if (a.settings.grid)
    for (const d of [1, 2]) {
      u.line([(d * w) / 3, 0, (d * w) / 3, h], 'rgba(255,255,255,.25)', 0.7);
      u.line([0, (d * h) / 3, w, (d * h) / 3], 'rgba(255,255,255,.25)', 0.7);
    }
  c.save();
  c.shadowColor = 'rgba(0,0,0,.8)';
  c.shadowBlur = 3;
  const r = ready ? 26 : 34;
  if (a.outfit.皮肤 === 'range') {
    u.circle(x, y, r, accent, 1.5);
    u.circle(x, y, r - 6, accent, 0.6);
  } else {
    for (const k of [-1, 1])
      for (const j of [-1, 1]) {
        u.line(
          [x + k * (r - 13), y + j * r, x + k * r, y + j * r, x + k * r, y + j * (r - 13)],
          accent,
          1.9,
        );
      }
  }
  u.circle(x, y, 1.85, accent);
  if (ready) u.text('合焦', x, y + r + 16, 13, mint);
  const compassW = Math.min(162, w * 0.22);
  for (let i = 0; i < 24; i++) {
    const turn = wrap((i * Math.PI) / 12 - g.cam.yaw),
      sx = x + turn * 72;
    if (Math.abs(sx - x) > compassW * 0.5) continue;
    if (i % 6 === 0) u.text(['东', '南', '西', '北'][i / 6], sx, 32, 15, paper, 'center', 23, 'b');
    else u.line([sx, 30, sx, 35], white, i % 3 === 0 ? 1.9 : 1);
  }
  u.diamond(x, 48, 3);
  if (s.focus?.far && !s.fixed) {
    const d = wrap(((target(id, t)[2] < g.cam.z ? -1 : 1) * Math.PI) / 2 - g.cam.yaw);
    const xx = x + clamp(d * 72, -compassW / 2, compassW / 2);
    u.diamond(xx, 19, 3.6, mint);
  }
  if (s.rival && !s.rival.withdrawn && s.mode !== 'pass') {
    const d = wrap((s.rivalYaw ?? s.rival.cam.yaw) - g.cam.yaw);
    const xx = x + clamp(d * 72, -compassW / 2, compassW / 2);
    u.diamond(xx, 19, 3.6, rust);
    u.text(
      s.label + '   ' + s.rival.count + ' / 6  ·  ' + s.rival.score + ' 分',
      x,
      69,
      14,
      paper,
      'center',
      211,
    );
  }
  c.restore();
  if (free && !id && s.near < 0) {
    for (const [i, [px, pz, , name]] of people.slice(0, 4).entries()) {
      const distance = Math.hypot(px - g.cam.x, pz - g.cam.z);
      if (distance > 34) continue;
      const point = project(g.cam, w, h, [px, 2.31, pz]);
      if (point.d < 0 || point.x < 65 || point.x > w - 78 || point.y < 139 || point.y > h - 91)
        continue;
      if (Math.abs(point.x - x) < 89 && Math.abs(point.y - y) < 59) continue;
      u.panel(point.x - 49, point.y - 34, 98, 26, 'rgba(6,19,23,.75)', null);
      u.text(
        name + '  ' + Math.round(distance) + ' m',
        point.x,
        point.y - 21,
        13,
        a.data.secrets.includes(String(i)) ? mint : paper,
      );
      u.diamond(point.x, point.y - 4, 2.8);
    }
  }
  if (id && s.assist && s.focus && !s.focus.far) {
    const p = project(g.cam, w, h, target(id, t));
    if (p.d > 0 && p.x > 32 && p.x < w - 32 && p.y > 61 && p.y < h - 28) {
      u.circle(p.x, p.y, 15, gold, 1.4);
      u.diamond(p.x, p.y - 23, 4);
    } else
      u.icon(s.focus.turn > 0 ? 'right' : 'left', s.focus.turn > 0 ? w - 128 : 128, y, 30, gold);
  }
  if (!s.fixed) {
    const j = a.controls.joy,
      ox = j?.x ?? 88,
      oy = j?.y ?? h - 84,
      kx = ox + (j?.dx || 0) * 35,
      ky = oy + (j?.dy || 0) * 35;
    u.circle(ox, oy, 51, 'rgba(7,20,26,.27)');
    u.circle(ox, oy, 51, white, 1);
    for (let i = 0; i < 4; i++)
      u.diamond(
        ox + Math.cos(i * Math.PI * 0.5) * 43,
        oy + Math.sin(i * Math.PI * 0.5) * 43,
        2.3,
        white,
      );
    u.circle(kx, ky, 19, 'rgba(250,236,211,.31)');
    u.circle(kx, ky, 19, white, 0.8);
  } else {
    u.panel(23, h - 64, 142, 37, 'rgba(4,18,20,.72)', null);
    u.text('本轮  ' + g.score + ' 分', 94, h - 45, 16, paper);
  }
  const sy = h - 100,
    sx = w - 76,
    busy = a.shutterBusy;
  const pressed = u.hot('shutter', '快门', sx - 41, sy - 41, 82, 82, () => a.shoot());
  u.circle(sx, sy, 36, 'rgba(4,15,23,.45)');
  u.circle(sx, sy, 36, accent, 2);
  u.circle(sx, sy, pressed ? 24 : 30, busy ? '#b1b7ad' : ready ? mint : '#fcf8f0');
  if (busy) u.circle(sx, sy, 32, gold, 3, -Math.PI / 2, clamp((g.tick - g.last) / 48, 0, 1) * 6.28);
  if (
    u.hot('zoom', '焦距', sx - 39, h - 56, 78, 44, () =>
      a.zoom(g.cam.zoom >= 2.95 ? 1 : Math.floor(g.cam.zoom) + 1),
    )
  )
    u.circle(sx, h - 35, 21, '#786640');
  u.panel(sx - 28, h - 50, 56, 32, 'rgba(5,18,24,.75)', white, 15);
  u.text(Number(g.cam.zoom.toFixed(1)) + '×', sx, h - 34, 15, white);
  if (s.show && t >= 14)
    u.button('replay', '再看一次烟花', x - 106, h - 77, 212, 44, () => a.celebrate(), 'gold');
  else if (s.near >= 0 && free)
    u.button(
      'talk',
      encounters[s.near].action,
      x - 112,
      h - 83,
      224,
      46,
      () => a.talk(),
      'gold',
      'talk',
    );
  else if (s.note && a.clock < s.note.until) {
    u.panel(x - 171, h - 76, 342, 51, 'rgba(4,18,20,.87)', null);
    u.text(s.note.main, x, h - 60, 15, s.note.color || gold, 'center', 315);
    u.text(s.note.sub, x, h - 39, 13, paper, 'center', 320);
  } else if (a.settings.guide && !a.data.seen.includes('lens')) {
    u.panel(x - 182, h - 72, 364, 48, 'rgba(4,19,24,.83)', null);
    u.text(
      a.host.touch
        ? s.fixed
          ? '拖动环顾，按右下角快门拍摄'
          : '左手行走，右手拖动镜头'
        : s.fixed
          ? '拖动环顾，空格拍摄'
          : 'WASD 行走，拖动环顾，空格拍摄',
      x - 26,
      h - 57,
      14,
      paper,
      'center',
      283,
    );
    u.text(
      free
        ? '靠近人物对话，地图上可直接找人'
        : s.fixed
          ? '固定机位，按线索依次拍下六景'
          : '对准目标，取景框变绿时按快门',
      x - 26,
      h - 37,
      13,
      quiet,
    );
    u.text('跳过', x + 148, h - 47, 14, gold);
    u.hot('skip-lens', '跳过', x + 114, h - 70, 65, 45, () => a.done('lens'));
  }
  if (s.calibrating) {
    u.panel(x - 118, y + 53, 236, 40, 'rgba(4,18,20,.89)', null);
    u.text('正在确认进度 · 尚未计时', x, y + 73, 15, gold);
  }
  if (s.online) {
    const msg = a.rooms.lag
      ? '正在同步 · 对局继续计时'
      : a.rooms.elapsed < 0
        ? '准备   ' + Math.ceil(-a.rooms.elapsed / 1000)
        : g.state !== 'playing'
          ? '已拍齐，等待对手完成'
          : '';
    if (msg) {
      u.panel(x - 140, y - 25, 280, 50);
      u.text(msg, x, y, 17, gold);
    }
  }
}
