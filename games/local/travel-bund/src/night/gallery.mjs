import { paper, quiet, ink, rust, mint, crop } from './paint.mjs';
import { places, rolls, stops, routes, HZ, goalOf, compare, people } from './trail.mjs';
import { landmarks, vantage, validPose } from './landmarks.mjs';
import { statusText } from './club.mjs';

const chapter = (i) => '第 ' + String(i + 1).padStart(2, '0') + ' 卷';
const time = (tick) => (tick / HZ).toFixed(1) + ' 秒';
export function home(a, u) {
  const { c, w, h, x, gold } = u;
  const cx = Math.max(w * 0.213, 166),
    y = h * 0.312;
  u.fade(
    -100,
    -100,
    w * 0.48 + 100,
    h + 200,
    ['#040e10', 'rgba(5,16,17,.89)', 'rgba(6,18,18,.64)', 'rgba(4,14,17,0)'],
    true,
  );
  u.fade(-150, h - 138, w + 300, 196, ['rgba(5,14,19,0)', 'rgba(4,14,17,.52)', '#040f15']);
  c.save();
  c.shadowColor = '#040d10';
  c.shadowBlur = 14;
  const metal = c.createLinearGradient(0, y - 30, 0, y + 30);
  metal.addColorStop(0, '#ffe9b7');
  metal.addColorStop(0.42, '#ffedc6');
  metal.addColorStop(1, '#da9752');
  u.spaced('外滩漫游', cx, y, Math.min(w * 0.072, 62), 5, metal, 'bs');
  c.restore();
  u.ornament(cx, y - 56, 170);
  u.spaced('遗落的底片', cx, y + 55, 18, 5, paper, 's');
  for (const d of [-1, 1]) {
    u.line([cx + d * 68, y + 55, cx + d * 113, y + 55], gold, 0.85);
    u.diamond(cx + d * 69, y + 55, 2.5);
  }
  u.button(
    'start',
    '开始寻景',
    cx - 116,
    y + 103,
    232,
    48,
    () => a.open('levels', { page: Math.floor(a.nextLevel / 3) }),
    'gold',
  );
  u.button('enter-world', '自由漫游', cx - 116, y + 165, 232, 46, () => a.free());
  if (a.rooms.pending)
    u.button(
      'return',
      '返回约战房间',
      cx - 92,
      Math.min(h - 55, y + 224),
      184,
      38,
      () => a.offerReturn(),
      'bare',
      'people',
    );
  u.button(
    'settings',
    '设置',
    w - 111 - a.size.capsule,
    19,
    96,
    41,
    () => a.open('settings'),
    '',
    'gear',
  );
  const bar = [
    ['album', '相册', 'album'],
    ['duel', '双人', 'cup'],
    ['club', '摄影社', 'people'],
    ['rewards', '收藏', 'shop'],
  ];
  for (const [i, [id, label, icon]] of bar.entries()) {
    const px = w - 274 + i * 72,
      py = h - 52;
    if (u.hot(id, label, px - 32, py - 34, 64, 67, () => a.open(id))) {
      u.circle(px, py - 11, 22, '#635038');
    }
    if (i > 0) u.line([px - 36, py - 19, px - 36, py + 15], 'rgba(255,234,183,.3)', 0.7);
    c.save();
    c.shadowBlur = 7;
    c.shadowColor = '#000';
    u.icon(icon, px, py - 13, 25, '#ffdea6');
    u.text(label, px, py + 16, 15, paper, 'center', 64, 's');
    c.restore();
    u.badge(px + 15, py - 25, id === 'club' ? a.club.unread : id === 'rewards' && a.rewardsReady);
  }
  if (a.journal.temporary || a.dev)
    u.text(a.dev ? '开发试玩 · 不保存' : '临时游玩 · 进度无法保存', x, h - 22, 13, rust);
}
function picture(u, id, cx, cy, w, h, label, sub, angle, photo, locked = false) {
  const { c } = u;
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  const x = -w / 2,
    y = -h / 2;
  c.shadowColor = 'rgba(0,0,0,.7)';
  c.shadowBlur = 17;
  c.shadowOffsetY = 9;
  u.fill('#f5e5c8', x, y, w, h);
  c.shadowColor = 'transparent';
  c.shadowOffsetY = 0;
  const hh = h - (sub ? 68 : 47);
  if (photo) crop(c, photo, x + 9, y + 9, w - 18, hh);
  else u.image(id, x + 9, y + 9, w - 18, hh, 1.18);
  if (locked) {
    u.fill('rgba(4,14,19,.47)', x + 9, y + 9, w - 18, hh);
    u.circle(0, y + 9 + hh / 2, 26, 'rgba(5,17,20,.77)');
    u.icon('lock', 0, y + 9 + hh / 2, 25, paper);
  }
  u.text(label, 0, h / 2 - (sub ? 37 : 19), 17, ink, 'center', w - 18, 'bs');
  if (sub) u.text(sub, 0, h / 2 - 15, 13, '#564736', 'center', w - 18);
  c.restore();
}
export function levels(a, u, v) {
  const cloud = a.club.verified;
  u.header(
    '章节选择',
    () => a.back(),
    cloud === undefined
      ? Object.keys(a.data.best).length + ' / 12  已显影'
      : '正式通关  ' + cloud + ' / 12',
  );
  const width = Math.min((u.w - 156) / 3, 235),
    cy = u.y + 2,
    h = Math.min(u.h - 147, width * 1.37);
  u.tool('prev', '上一页', 'left', 46, cy, () => a.tabPage((v.page + 3) % 4));
  u.tool('next', '下一页', 'right', u.w - 46, cy, () => a.tabPage((v.page + 1) % 4));
  for (let i = 0; i < 3; i++) {
    const n = i + v.page * 3,
      def = rolls[n],
      best = a.data.best[def.id],
      locked = !a.unlocked(n),
      x = u.x + (i - 1) * (width + 6);
    const hot = u.hot(
      'roll-' + def.id,
      chapter(n) + ' ' + def.title,
      x - width / 2,
      cy - h / 2,
      width,
      h,
      () => (locked ? a.toast('先显影第 ' + n + ' 卷') : a.brief(def)),
    );
    picture(
      u,
      def.goals[0],
      x,
      cy - (hot ? 6 : 0),
      width - 6,
      h,
      chapter(n) + ' · ' + def.title,
      locked
        ? '未解锁'
        : best?.score
          ? best.score + ' 分   ' + time(best.tick)
          : cloud > n
            ? '已正式通关'
            : best
              ? '辅助显影'
              : def.goals.length + ' 张   ' + def.seconds + ' 秒',
      [-0.065, 0.048, -0.039][i],
      null,
      locked,
    );
  }
  for (let j = 0; j < 4; j++) u.diamond(u.x + (j - 1.5) * 20, u.h - 38, 4.3, u.gold, v.page === j);
}
export function brief(a, u, v) {
  const def = v.def,
    best = a.data.best[def.id];
  u.header('第' + def.id + '卷', () => a.back(), stops[def.start][0]);
  const center = u.w * 0.675;
  picture(
    u,
    def.goals[0],
    u.w * 0.236,
    u.y + 19,
    u.w * 0.307,
    Math.min(267, u.h - 121),
    stops[def.start][0],
    null,
    -0.054,
  );
  u.spaced(def.title, center, u.y - 91, 26, 4, u.gold, 'bs');
  u.wrap(def.story, center, u.y - 43, u.w * 0.454, 17, paper, 'center');
  u.text(
    '限时 ' + def.seconds + ' 秒    ·    ' + def.goals.length + ' 张目标    ·    失误上限 3 次',
    center,
    u.y + 23,
    15,
    quiet,
  );
  const need = a.club.verified + 1;
  if (need < +def.id && !a.verificationPending) {
    u.text('正式排行需先补拍第 ' + need + ' 卷。本卷可先练习。', center, u.y + 55, 15, mint);
    u.button('begin', '本机练习', center - 154, u.y + 90, 129, 48, () => a.begin(def));
    u.button(
      'makeup',
      '补拍第 ' + need + ' 卷',
      center - 15,
      u.y + 90,
      172,
      48,
      () => a.brief(rolls[need - 1]),
      'gold',
    );
  } else {
    const text = a.verificationPending
      ? '确认上一卷成绩中，出发后自动衔接'
      : best?.score
        ? '本机最佳 ' + best.score + ' 分  /  ' + time(best.tick)
        : '对准目标，取景框变绿时按快门';
    u.text(text, center, u.y + 55, 15, mint);
    u.button('begin', '出发寻景', center - 110, u.y + 90, 220, 48, () => a.begin(def), 'gold');
  }
}
export function result(a, u) {
  const s = a.session,
    g = s.run,
    win = g.state === 'won',
    def = g.def;
  const id = s.lastId || goalOf(g) || def.goals[0],
    final = +def.id === rolls.length;
  u.background();
  const x = u.w * 0.694;
  picture(
    u,
    id,
    u.w * 0.249,
    u.y - 14,
    u.w * 0.351,
    Math.min(u.h - 151, 285),
    win ? places[id][0] : '遗落的底片',
    chapter(+def.id - 1) + '  ·  ' + def.title,
    -0.063,
    a.photo,
  );
  u.button('home', '首页', 30, 18, 90, 38, () => a.home(), 'bare', 'home');
  u.spaced(
    win ? (final ? '底片已归还' : '拍摄结果') : g.state === 'film' ? '底片用尽' : '蓝调时刻已过',
    x,
    u.y - 144,
    25,
    4,
    u.gold,
    'bs',
  );
  u.ornament(x, u.y - 118, 219);
  u.text(
    win ? g.score + ' 分' : g.count + ' / ' + def.goals.length + ' 张',
    x,
    u.y - 84,
    36,
    win ? paper : rust,
    'center',
    265,
    's',
  );
  u.text('用时 ' + time(g.tick) + '    ·    失误 ' + g.misses + ' 次', x, u.y - 43, 15, quiet);
  u.wrap(
    win
      ? final
        ? '钟声、伞与旧信终于在桥边重逢。十二卷全齐，你的明信片寄到了。'
        : places[id][2]
      : '还差「' + places[goalOf(g)][0] + '」。' + places[goalOf(g)][1] + '，留意方向与距离。',
    x,
    u.y - 9,
    u.w * 0.452,
    16,
    paper,
    'center',
    3,
  );
  const assist = s.assist
    ? '辅助拍摄 · 不计排行'
    : s.gap
      ? '本机记录 · 正式排行需补拍第 ' + s.gap + ' 卷'
      : a.dev
        ? '试玩 · 不保存'
        : statusText[a.club.scoreStatus];
  u.text(
    win ? (s.credit ? '初次显影  +10 金币' : assist) : '可在自由漫游中不限时练习',
    x,
    u.y + 64,
    14,
    mint,
  );
  if (a.photo)
    u.button(
      'save',
      '保存照片',
      u.w * 0.25 - 80,
      u.h - 69,
      160,
      40,
      () => a.savePhoto(),
      '',
      'album',
    );
  const hasAd = a.adAvailable;
  const bY = Math.min(u.h - 83, u.y + 92);
  u.button('retry', '重拍', x - 174, bY, 103, 46, () => a.begin(def));
  u.button(
    'continue',
    win ? (final ? '拍江上烟花' : '下一卷') : '选卷',
    x - 63,
    bY,
    hasAd ? 102 : 180,
    46,
    () => (win ? (final ? a.celebrate() : a.nextBrief()) : a.choose()),
    'gold',
  );
  if (hasAd) u.button('video', '看视频补片', x + 45, bY, 136, 46, () => a.extra());
}
export function mapPage(a, u) {
  u.header('江岸地图', () => a.back(), '上北下南  ·  示意图');
  const y = 79,
    dy = (u.h - 148) / 5;
  const order = [4, 3, 0, 1, 5, 2];
  const cam = a.session?.run.cam;
  const x = u.w * 0.323,
    edge = u.w * 0.573,
    y0 = y - 5,
    bottom = u.h - 32;
  u.panel(34, y0, edge - 34, bottom - y0, '#142b2e', '#47605e');
  // The Suzhou Creek mouth is at the top. In the compressed diagram station
  // spacing is even, while the mint position marker interpolates real stops.
  const bank = (f) => x + 48 + Math.sin(f * 4) * 11;
  u.c.save();
  u.c.beginPath();
  u.c.rect(35, y0 + 1, edge - 36, bottom - y0 - 2);
  u.c.clip();
  for (let i = -2; i < 12; i++) {
    u.line([i * 40, y0, i * 40 + 84, bottom], '#233f3e', 4);
    u.line([39, y0 + i * 41, x + 78, y0 + i * 41 - 45], '#233f3e', 5);
  }
  u.fade(35, y0, x + 24, bottom - y0, ['rgba(0,17,20,.43)', 'rgba(12,31,32,.64)'], true);
  const coast = [];
  for (let j = 0; j <= 22; j++) {
    const f = j / 22;
    coast.push(bank(f), y0 + (bottom - y0) * f);
  }
  const blue = u.c.createLinearGradient(x + 33, 0, edge, 0);
  blue.addColorStop(0, '#2c5862');
  blue.addColorStop(1, '#102e3c');
  u.line([...coast, edge, bottom, edge, y0], blue, 1, true);
  u.line([x - 48, y0 - 5, x - 9, y0 + 7, bank(0.04) + 1, y0 + 8], '#2d5662', 10);
  for (let i = 0; i < 21; i++) {
    const yy = y0 + 16 * i + 4,
      base = bank(i / 21) + 20 + ((i * 37) % 57);
    u.line([base, yy, base + 19, yy - 1], 'rgba(95,168,177,.19)');
  }
  u.line(coast, '#d4b26f', 1.6);
  u.line(
    coast.map((v, i) => (i % 2 ? v : v + 5)),
    '#668c89',
    0.72,
  );
  u.line([x, y + 23, x, u.h - 46], '#bd9d67', 1.4);
  u.c.restore();
  const riverX = (x + 55 + edge) * 0.5;
  for (const [i, ch] of ['黄', '浦', '江'].entries())
    u.text(ch, riverX, u.y - 12 + i * 26, 19, '#adcdd3', 'center', 42, 's');
  u.text('浦东 →', riverX, bottom - 24, 13, quiet);
  u.icon('target', riverX, y + 29, 19);
  u.text('北', riverX, y + 52, 13, paper);
  for (const [j, i] of order.entries()) {
    const py = y + 23 + dy * j;
    const [name] = stops[i];
    const hot = u.hot('stop-' + i, name, 39, py - 21, x - 5, 42, () => a.teleport(i));
    if (hot) u.fill('rgba(97,137,131,.36)', 40, py - 20, x - 6, 40);
    const h = Math.min(dy - 8, 46);
    u.fill('#b29a73', 48, py - h / 2 - 1, 58, h + 2);
    u.image(['pearl', 'customs', 'dome', 'peace', 'bridge', 'sax'][i], 49, py - h / 2, 56, h, 1.29);
    u.diamond(x, py, 5.5);
    u.text(name, x - 16, py, 16, paper, 'right', x - 128);
  }
  if (cam) {
    const z = cam.z;
    let q = 0;
    for (let i = 0; i < 5; i++) {
      const l = stops[order[i]][2],
        r = stops[order[i + 1]][2];
      q += Math.max(0, Math.min(1, (z - l) / (r - l)));
    }
    const py = y + 23 + q * dy;
    u.circle(x + 24, py, 6, mint);
    u.circle(x + 24, py, 9, mint, 1);
  }
  const cx = u.w * 0.78;
  u.tabs(['路线', '找旅人'], cx - 117, y, 234, a.view.tab, (i) => a.tab(i));
  if (a.view.tab === 1) {
    for (let i = 0; i < 4; i++) {
      const [, , , name] = people[i];
      u.button(
        'meet-' + i,
        name + (a.data.secrets.includes(String(i)) ? '  ·  已盖章' : ''),
        cx - 105,
        y + 51 + i * 52,
        210,
        43,
        () => a.findGuest(i),
        '',
        'people',
      );
    }
    return;
  }
  u.text('选地点直达，或跟着线索走', cx, y + 62, 14, quiet);
  Object.keys(routes).forEach((id, i) =>
    u.button(
      'route-' + id,
      ['钟楼与石墙', '桥边来信', '三种摩天轮廓'][i],
      cx - 112,
      y + 87 + i * 56,
      224,
      44,
      () => a.free(id),
    ),
  );
}
export function album(a, u, v) {
  const sel = v.tab === 1 ? Object.keys(places).slice(9) : Object.keys(places).slice(0, 9);
  u.header('旅途相册', () => a.back(), a.data.stamps.length + ' / 15   取景收藏');
  u.tabs(['建筑', '邂逅', '记忆', '邮戳'], u.x - 212, 71, 424, v.tab, (i) => a.tab(i));
  if (v.tab === 3) {
    const entries = ['相机暗号', '夜曲余音', '苏州来信', '金伞之约'];
    for (const [i, label] of entries.entries()) {
      const x = u.w * (0.194 + i * 0.204),
        unlocked = a.data.secrets.includes(String(i));
      u.circle(x, u.y + 8, 44, unlocked ? u.gold : quiet, 1.4);
      u.circle(x, u.y + 8, 38, unlocked ? u.gold : '#40504f', 1);
      u.icon(
        unlocked ? ['cam', 'music', 'mail', 'gift'][i] : 'lock',
        x,
        u.y + 8,
        31,
        unlocked ? u.gold : quiet,
      );
      u.text(label, x, u.y + 73, 16, unlocked ? paper : quiet);
    }
    if (!a.festival) u.text('集齐四枚邮戳，解锁江上烟花', u.x - 108, u.h - 55, 15, quiet);
    else u.button('show', '拍江上烟花', u.x - 207, u.h - 78, 205, 46, () => a.celebrate(), 'gold');
    u.button(
      'find',
      a.festival ? '重访旅人' : '找下一位旅人',
      u.x + 21,
      u.h - 78,
      197,
      46,
      () => a.findGuest(a.festival ? 0 : undefined),
      a.festival ? '' : 'gold',
    );
    return;
  }
  const memory = v.tab === 2,
    keys = memory ? a.data.photos.slice().reverse() : sel;
  const list = keys.slice(v.page * 3, v.page * 3 + 3),
    width = Math.min((u.w - 100) / 3, 239),
    h = Math.min(227, u.h - 190);
  if (!keys.length) u.text('拍下你的第一张江畔照片吧', u.x, u.y + 20, 18, quiet);
  for (const [i, id] of list.entries()) {
    const x = u.x + (i - 1) * (width + 8),
      cy = u.y + 27,
      has = memory || a.data.stamps.includes(id);
    const snap = memory && a.thumbs.get(id);
    const title = memory ? snap?.name || '漫游随拍' : places[id][0];
    picture(
      u,
      memory ? 'water' : id,
      x,
      cy,
      width - 8,
      h,
      has ? title : '尚未显影',
      null,
      0,
      snap?.pic,
      !has,
    );
    u.hot('plate-' + i, title, x - width / 2, cy - h / 2, width, h, () =>
      has ? a.open('detail', { id, memory }) : a.toast('线索 · ' + places[id][1]),
    );
  }
  u.pager(Math.ceil(keys.length / 3), v.page, (i) => a.tabPage(i));
  if (memory) u.text('保留最近 12 张', u.w - 37, u.h - 38, 13, quiet, 'right');
}
export function detail(a, u, v) {
  const item = v.memory ? a.thumbs.get(v.id) : null;
  const row = places[v.id];
  u.header(v.memory ? item?.name || '漫游随拍' : row[0], () => a.back());
  if (!v.memory && Object.hasOwn(landmarks, v.id)) {
    const [, address, stamp, story, tip] = landmarks[v.id];
    const x = u.w * 0.473,
      width = u.w - x - 58;
    picture(
      u,
      v.id,
      u.w * 0.25,
      u.y + 16,
      u.w * 0.334,
      Math.min(u.h - 128, 306),
      row[0],
      address,
      -0.056,
    );
    u.spaced(stamp, x + width / 2, u.y - 97, 24, 2, u.gold, 'bs');
    u.ornament(x + width / 2, u.y - 72, 140);
    u.wrap(story, x, u.y - 42, width, 16, paper, 'left', 3);
    u.wrap('取景建议 · ' + tip, x, u.y + 39, width, 14, mint, 'left', 3);
    u.button(
      'revisit',
      '去取景点',
      x + width / 2 - 96,
      u.y + 100,
      192,
      44,
      () => a.revisit(vantage(v.id)),
      'gold',
      'cam',
    );
    return;
  }
  const w = Math.min((u.h - 170) * 1.89, u.w * 0.72),
    h = u.h - 170;
  if (item?.pic) crop(u.c, item.pic, u.x - w / 2, 75, w, h);
  else if (!v.memory) u.image(v.id, u.x - w / 2, 75, w, h, 1.38);
  else u.text('照片保存在原设备中', u.x, u.y, 16, quiet);
  if (!v.memory) u.wrap(row[2], u.x, u.h - 58, u.w * 0.8, 17, paper, 'center');
  else if (item?.pic) {
    const canReturn = validPose(item.pose);
    if (canReturn)
      u.button(
        'revisit',
        '重访机位',
        u.x - 190,
        u.h - 79,
        180,
        43,
        () => a.revisit(item.pose),
        '',
        'cam',
      );
    u.button(
      'save',
      '保存照片',
      u.x - (canReturn ? -10 : 90),
      u.h - 79,
      180,
      43,
      () => a.savePhoto(item),
      'gold',
    );
  }
}
export function duel(a, u, v) {
  u.header('同卷竞拍', () => a.back(), '六个地标  ·  75 秒');
  const x = u.w * 0.68;
  picture(
    u,
    'water',
    u.w * 0.236,
    u.y + 18,
    u.w * 0.316,
    Math.min(u.h - 125, 281),
    '外滩观景台',
    '同机位 · 同一组线索',
    -0.054,
  );
  u.tabs(['人机', '同机', '联网'], x - u.w * 0.23, 85, u.w * 0.46, v.tab, (i) => a.tab(i));
  const desc = [
    '选一名摄影搭档，比比谁先拍齐六景。',
    '第一位拍完再换手，双方共用一组线索。',
    '创建房间约上好友，或随机寻找对手。',
  ][v.tab];
  u.wrap(desc, x, u.y - 39, u.w * 0.45, 16, paper, 'center');
  if (v.tab === 0)
    u.tabs(
      ['新手', '行家', '大师'],
      x - 153,
      u.y + 4,
      306,
      v.difficulty ?? 1,
      (i) => {
        v.difficulty = i;
        a.dirty();
      },
      'difficulty',
    );
  else u.text(v.tab === 1 ? '交接时计时暂停' : '联机对局无法暂停', x, u.y + 28, 15, mint);
  u.text('先比命中数，再比得分和失误次数', x, u.y + 70, 14, quiet);
  u.button(
    'duel-go',
    ['开始切磋', '第一位上场', '约战大厅'][v.tab],
    x - 111,
    u.y + 98,
    222,
    47,
    () => (v.tab === 2 ? a.open('rooms') : a.localRace(v.tab === 1, v.difficulty ?? 1)),
    'gold',
  );
}
export function finish(a, u) {
  const s = a.session,
    second = s.mode === 'pass',
    g = second ? s.rival : s.run,
    r = second ? s.run : s.rival;
  const verdict = compare(g, r);
  const names = second ? ['第一位', '第二位'] : [a.club.name, s.label];
  u.header('竞拍结果', () => a.home(), s.online ? '联网竞拍' : '本机竞拍');
  for (const [i, row] of [g, r].entries()) {
    const y = 80 + i * 94,
      win = (i ? -1 : 1) * verdict > 0;
    u.panel(58, y, u.w - 116, 82, '#11292b', win ? u.gold : '#375052');
    u.icon(win ? 'cup' : 'cam', 96, y + 41, 28, win ? u.gold : quiet);
    u.text(names[i], 130, y + 27, 19, win ? u.gold : paper, 'left', u.w * 0.27);
    u.text(
      row.withdrawn ? '已退出' : '命中 ' + row.count + ' 张   ·   失误 ' + row.misses + ' 次',
      130,
      y + 57,
      15,
      quiet,
      'left',
    );
    u.image(row.def.goals[Math.max(0, row.count - 1)], u.x - 10, y + 9, 130, 64);
    u.text(row.score + ' 分', u.w - 89, y + 41, 27, paper, 'right', 160, 's');
  }
  u.text(!verdict ? '平分秋色' : names[verdict > 0 ? 0 : 1] + ' 胜出', u.x, u.h - 107, 19, u.gold);
  u.button('leave', '返回首页', u.x - 212, u.h - 83, 198, 48, () => a.home());
  u.button(
    'rematch',
    s.online && a.rooms.room?.quickMatch ? '重新匹配' : '再来一局',
    u.x + 14,
    u.h - 83,
    198,
    48,
    () => (s.online ? a.rooms.rematch() : a.localRace(second, s.difficulty)),
    'gold',
  );
}
