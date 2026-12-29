import { Paint, GOLD, MILK, FOAM, WOOD } from './paint.ts';
import { clock, goodsArt, raceLimit, raceResult, compare } from './meadow.ts';
import { lesson } from './lesson.ts';
import { blockedBy } from './rules.ts';
import { resultTitle } from './view.ts';
const palettes = [
  ['#94dfc7', '#ffab90', '#c3b1ed', '#ffdc82', '#86c6fa', '#f6a7c6', '#cde389', '#ebe3d3'],
  ['#ffcc79', '#9eedec', '#f69bb4', '#aeb9ff', '#aae192', '#eda6ec', '#ff9271', '#fff1be'],
  ['#42b7b3', '#fb9a77', '#938ae2', '#fbd26b', '#59a3e0', '#dc75a6', '#a8cf72', '#acb5c2'],
];
export function drawBoard(u: Paint, x: number, y: number, side: number, preview = false) {
  const v = u.v,
    c = u.c;
  const { size, regions } = v.level;
  const skin = preview && v.item?.slot === '草场' ? v.item.art : goodsArt(v.meadow.wallet, '草场');
  const fur = preview && v.item?.slot === '兔子' ? v.item.art : goodsArt(v.meadow.wallet, '兔子');
  const pulse = v.pulse,
    t = pulse ? v.now - pulse.start : Infinity;
  const step = side / size;
  const { placed, excluded } = v.puzzle;
  const done = v.page === 'result',
    game = v.page === 'play' && !preview;
  const training = v.page === 'study';
  const candidate = training
    ? lesson[v.lessonStep]?.index
    : game && v.guide && v.level.number === 1 && !v.puzzle.placed.length && !v.puzzle.mistakes
      ? lesson[0].index
      : -1;
  const rim = skin === 2 ? '#5180ab' : skin === 1 ? '#c67555' : '#b16c3a';
  u.box(x - 9, y - 2, side + 18, side + 18, 18, '#482a29', '#261b30', 2);
  u.box(
    x - 9,
    y - 9,
    side + 18,
    side + 18,
    18,
    u.color(y, side, rim, skin === 2 ? '#224977' : '#95562e'),
    '#ffdb94',
    3,
  );
  for (let i = 0; i < 4; i++) {
    const dx = i % 2 ? side + 3 : -3,
      dy = i > 1 ? side + 3 : -3;
    u.dot(x + dx, y + dy, 2, '#ffdb92');
  }
  c.save();
  u.round(x, y, side, side, 10);
  c.clip();
  u.box(x, y, side, side, 0, '#2f314a');
  regions.forEach((region, i) => {
    const a = x + (i % size) * step,
      b = y + Math.floor(i / size) * step;
    u.box(a, b, step + 0.4, step + 0.4, 0, palettes[skin][region]);
    if (v.art.tiles) {
      c.save();
      c.globalAlpha = skin === 0 ? 0.69 : 0.21;
      c.drawImage(
        v.art.tiles,
        (region % 3) * 192 + 6,
        Math.floor(region / 3) * 192 + 6,
        180,
        180,
        a,
        b,
        step,
        step,
      );
      c.restore();
    }
    u.box(
      a + 0.6,
      b + 0.8,
      step - 1.2,
      step - 1.5,
      3,
      u.color(b, step, '#ffffff25', '#4223420b'),
      '#342a5026',
    );
    u.line(a + 2, b + 2, a + step - 2, b + 2, '#ffffff65', 1.6);
    if (v.meadow.symbols) {
      u.text(
        String.fromCharCode(65 + region),
        a + step * 0.15,
        b + step * 0.16,
        Math.min(13, step * 0.25),
        '#2b37569c',
      );
    } else if (step >= 54 && !v.art.tiles) {
      u.line(a + step * 0.47, b + step * 0.56, a + step * 0.42, b + step * 0.47, '#33284014', 3);
      u.line(a + step * 0.51, b + step * 0.54, a + step * 0.57, b + step * 0.44, '#33284014', 3);
    }
  });
  regions.forEach((region, i) => {
    const a = x + (i % size) * step,
      b = y + Math.floor(i / size) * step;
    if (i % size && region !== regions[i - 1]) u.line(a, b, a, b + step, '#273451', 3.6);
    if (i >= size && region !== regions[i - size]) u.line(a, b, a + step, b, '#273451', 3.6);
  });
  regions.forEach((_, i) => {
    const a = x + (i % size) * step,
      b = y + Math.floor(i / size) * step,
      cx = a + step / 2,
      cy = b + step / 2;
    const selected = v.pressed === 'cell:' + i,
      drag = v.drag?.has(i);
    const occupied = placed.includes(i);
    if (i === candidate || selected || drag) {
      u.box(a + 4, b + 4, step - 8, step - 8, 8, '#fff4ce45', selected ? '#fff' : '#d8791e', 3);
      if (i === candidate) u.box(a + 7, b + 7, step - 14, step - 14, 6, '#fff4ce18', '#fffbd6', 2);
    }
    if (occupied) {
      let zoom = 1;
      if (!v.reduced && pulse?.kind === 'place' && pulse.index === i && t < 260)
        zoom = 1 + 0.16 * Math.sin((t / 260) * Math.PI) * Math.exp(-t / 320);
      if (done && v.puzzle.completed && fur === 0) u.bun(6, cx, cy, step * 1.01);
      else u.bun(fur, cx, cy, step * 1.04 * zoom);
    } else if (excluded.includes(i) || drag) {
      const l = step * 0.132;
      for (const d of [-1, 1])
        u.line(
          cx - l,
          cy - l * d,
          cx + l,
          cy + l * d,
          drag ? '#fffce2' : '#3a4767',
          Math.max(3, step * 0.051),
        );
    } else if (
      (v.page === 'replay' || (v.meadow.assist && game && !v.race && !v.daily && !v.challenge)) &&
      placed.some((other) => blockedBy(v.level, i, other))
    ) {
      u.dot(cx, cy, step * 0.068, '#32447290');
    }
    if (pulse?.kind === 'conflict' && t < 1200 && (i === pulse.index || i === pulse.other))
      u.box(a + 3, b + 3, step - 6, step - 6, 8, '#fc4d5425', '#bd2146', 3.5);
    if (game || (training && candidate !== undefined))
      u.hit(
        (training ? 'study:' : 'cell:') + i,
        '草场 第' + (Math.floor(i / size) + 1) + '行 第' + ((i % size) + 1) + '列',
        a,
        b,
        step,
        step,
      );
  });
  c.restore();
  u.box(x, y, side, side, 10, '#ffffff00', '#402a39', 2);
  if (!v.reduced && pulse?.kind === 'finish' && t < 1350 && done) {
    for (let i = 0; i < 17; i++) {
      const q = (t / 1350 + i * 0.145) % 1;
      u.sprite(0, 22 + i * 21.2, y - 25 + q * (side + 30), Math.max(10, 22 - q * 10));
    }
  }
}

function playText(u: Paint) {
  const v = u.v,
    p = v.puzzle;
  if (v.notice) return v.notice;
  if (p.message) return p.message;
  if (v.mode === 'mark') return '划过空格打叉，再点一次就能擦掉。';
  if (v.race)
    return v.race.kind === 'duo' ? '同一道题，比谁用时更短。' : '赶在陪练前让所有小兔回家。';
  if (v.daily) return '每日题独立解谜，不用提示。';
  if (p.placed.length === 0 && v.guide && v.level.number === 1 && !p.mistakes) return v.guide;
  if (
    !v.challenge &&
    v.level.number === 1 &&
    p.placed.length === 1 &&
    p.placed[0] === lesson[0].index
  )
    return '看看右边的草场，斜着挨在一起也不行。';
  if (p.placed.length === 1) return '同行、同列和同色草场都不能再放兔。';
  if (p.placed.length === v.level.size - 1) return '只差最后一只了！';
  return v.meadow.assist && !v.challenge
    ? '圆点标出不能放兔的位置。'
    : '小兔之间要隔开，斜角也算相邻。';
}
function resultText(u: Paint) {
  const v = u.v,
    q = v.puzzle;
  if (v.race) {
    if (v.race.kind === 'bot')
      return q.completed
        ? '小兔们都回家啦！'
        : '时间到了，还有 ' + (v.level.size - q.placed.length) + ' 只兔没回家。';
    const label = (t: number) => (t >= raceLimit(v.race!) ? '超时' : clock(t, true));
    return '一号 ' + label(v.race.first ?? 0) + '    二号 ' + label(v.elapsedMs);
  }
  if (v.challenge && v.challengeGoal) {
    const diff = compare(
      { hints: q.hints, mistakes: q.mistakes, timeMs: v.elapsedMs },
      { ...v.challengeGoal, timeMs: v.challengeGoal.elapsedMs },
    );
    return (
      (diff < 0 ? '领先好友' : diff > 0 ? '再接再厉' : '和好友打平') +
      ' · 好友自报用时 ' +
      clock(v.challengeGoal.elapsedMs)
    );
  }
  return (
    (q.hints || q.mistakes ? '顺利过关' : '完美解谜') +
    '　' +
    q.hints +
    ' 次提示　' +
    q.mistakes +
    ' 次失误'
  );
}
export function boardPage(u: Paint) {
  const v = u.v,
    h = u.h,
    mid = u.mid,
    result = v.page === 'result',
    race = v.race;
  const tall = h >= 755;
  const size = Math.min(338, h - 317),
    x = (390 - size) / 2;
  const y = Math.max(u.top + 127, Math.round((h - size) * 0.47));
  const n = v.level.number;
  const title = result
    ? race
      ? raceResult(race, v.elapsedMs)
      : resultTitle(v)
    : race
      ? race.kind === 'bot'
        ? '兔子陪练'
        : (race.player === 1 ? '一' : '二') + '号玩家'
      : v.daily
        ? '每日一题'
        : (v.practice ? '试玩 · ' : v.challenge ? '挑战 · ' : '') + '第 ' + n + ' 关';
  const header = u.top + 26;
  const split = u.headerRight < 210 && u.menuRight < 310;
  const right = split ? 347 : u.headerRight - 24,
    labelX = split ? (u.headerRight + 74) / 2 : (42 + right) / 2,
    labelWidth = split ? u.headerRight - 74 : Math.min(232, right - 108);
  u.text(title, labelX, header + 2, 24, '#091633', labelWidth);
  u.text(title, labelX, header, 24, MILK, labelWidth);
  if (result) {
    u.icon('result:home', '回到首页', -1, 42, header);
    u.icon('result:levels', '关卡选择', 2, right, header);
  } else {
    u.icon('play:help', '玩法手册', 1, 42, header);
    u.icon('play:pause', '暂停', -2, right, header);
  }
  const info = header + Math.min(78, (y - header - 45) * 0.52);
  u.panel(23, info - 19, 140, 38, 'blue', 18);
  u.panel(244, info - 19, 123, 38, 'blue', 18);
  if (result && v.gain) {
    u.sprite(0, 48, info, 27);
    u.text('+' + v.gain + ' 星光', 109, info, 16, GOLD, 94);
  } else {
    u.bun(goodsArt(v.meadow.wallet, '兔子'), 47, info, 36);
    u.text('小兔 ' + v.puzzle.placed.length + ' / ' + v.level.size, 109, info, 16, MILK, 92);
  }
  const remaining = race ? raceLimit(race) - v.elapsedMs : 0;
  u.sprite(3, 267, info, 26);
  u.text(
    race && !result ? Math.ceil(remaining / 1000) + ' 秒' : clock(v.elapsedMs),
    318,
    info,
    17,
    race && !result && remaining < 10000 ? '#ff997d' : MILK,
    76,
  );
  const caption = result
    ? resultText(u)
    : race?.kind === 'bot'
      ? '陪练已安置 ' +
        Math.min(v.level.size, Math.floor((v.elapsedMs / raceLimit(race)) * v.level.size)) +
        ' / ' +
        v.level.size +
        '　·　抢先完成获胜'
      : v.challenge && v.challengeGoal
        ? '好友 · ' +
          v.challengeGoal.hints +
          ' 次提示　' +
          v.challengeGoal.mistakes +
          ' 次失误　' +
          clock(v.challengeGoal.elapsedMs)
        : '每行、每列、每块同色草场各放一只';
  u.text(caption, mid, y - 31, 15, result ? GOLD : MILK, 354);
  drawBoard(u, x, y, size);
  const bottom = y + size + 14;
  if (result) {
    const first = bottom + Math.max(9, (h - bottom - 136) * 0.35);
    const label = race
      ? '再比一局'
      : v.daily
        ? '再解一次'
        : v.challenge
          ? '再次挑战'
          : n === v.levels.length
            ? '全部通关 · 查看关卡'
            : '挑战第 ' + (n + 1) + ' 关';
    u.button('result:next', label, 62, first, 266, tall ? 60 : 52, 'gold', {
      size: 21,
      radius: 30,
    });
    const share = v.canShare && !v.daily && !race;
    const second = first + (tall ? 80 : 66);
    if (race || v.daily) {
      const replay = v.puzzle.history.length && race?.kind !== 'duo';
      if (replay) u.button('result:review', '复盘', 29, second, 128, 52, 'blue', { icon: 1 });
      u.button(
        race ? 'result:race' : 'result:daily',
        race ? '选择竞速' : '查看每日纪录',
        replay ? 169 : 68,
        second,
        replay ? 192 : 254,
      );
    } else {
      u.button('result:replay', '本关重试', 25, second, share ? 100 : 162);
      if (share) u.button('result:share', '分享同题', 137, second, 116, 52, 'jade', { icon: 11 });
      if (v.puzzle.history.length)
        u.button(
          'result:review',
          '复盘',
          share ? 265 : 203,
          second,
          share ? 100 : 162,
          52,
          'blue',
          { icon: 1 },
        );
      else
        u.button(
          'result:select',
          '选关',
          share ? 265 : 203,
          second,
          share ? 100 : 162,
          52,
          'blue',
          { icon: 2 },
        );
    }
    if (v.notice) u.toast(v.notice, info);
    else if (h - second > 95)
      u.note(
        race
          ? '本机竞速，独立计时，不影响闯关进度'
          : v.daily
            ? '北京时间零点换题，每天首次完成有奖励'
            : v.guide || '先比较提示，再比失误和用时',
        second + 86,
      );
    return;
  }
  const available = h - bottom,
    toolsH = tall ? 85 : 72;
  const toolsY = bottom + Math.max(58, Math.round((available - toolsH) * 0.57));
  const msg = playText(u);
  const cy = (toolsY + bottom) / 2;
  u.bun(
    v.puzzle.message && v.pulse?.kind === 'conflict' ? 7 : goodsArt(v.meadow.wallet, '兔子'),
    46,
    cy,
    51,
  );
  u.text(
    msg,
    78,
    cy,
    15,
    v.pulse?.kind === 'conflict' && v.puzzle.message ? '#ffbca9' : GOLD,
    286,
    'left',
  );
  const showHint = !race && !v.daily && (v.canReward || v.practice || v.puzzle.hints === 0);
  const tools: [string, string, number][] = [
    ['play:seed', '放兔', -1 - goodsArt(v.meadow.wallet, '兔子')],
    ['play:mark', '排除', 14],
    ['play:undo', '撤回', 13],
  ];
  if (showHint) tools.push(['play:hint', v.puzzle.hints && !v.practice ? '视频提示' : '提示', 12]);
  u.bar(tools, toolsY, toolsH, 'play:' + v.mode);
  if (h - toolsY - toolsH > 36) {
    const line = v.practice
      ? '开发试玩 · 不记录进度'
      : v.challenge
        ? '好友同题 · 不影响闯关'
        : race || v.daily
          ? '独立解题 · 不使用提示'
          : !v.puzzle.hints
            ? '每局第一次提示免费'
            : '点兔子可取回，排除可连划';
    u.text(line, mid, toolsY + toolsH + 25, 13, FOAM);
  }
}

export function replayPage(u: Paint) {
  const { v, h } = u,
    steps = v.puzzle.history;
  const i = v.replayStep,
    current = steps[i] ?? v.puzzle,
    before = steps[i - 1];
  const y = Math.max(u.top + 160, (h - 316) * 0.413),
    side = Math.min(322, h - y - 199);
  u.header('本局复盘');
  if (!v.guide) u.note('圆点标出当时不能放兔的位置', u.top + 91);
  u.text(
    '第 ' +
      v.level.number +
      ' 关　·　' +
      (steps.length >= 100 ? '最近 ' : '') +
      i +
      ' / ' +
      steps.length +
      ' 步',
    195,
    y - 31,
    17,
    GOLD,
  );
  u.v = {
    ...v,
    puzzle: { ...v.puzzle, placed: current.placed, excluded: current.excluded, completed: false },
  };
  drawBoard(u, 195 - side / 2, y, side, true);
  u.v = v;
  let message = '点下一步回看自己的解法。';
  if (before) {
    const at = (cell: number) =>
      '第 ' +
      (Math.floor(cell / v.level.size) + 1) +
      ' 行第 ' +
      ((cell % v.level.size) + 1) +
      ' 列';
    const add = current.placed.find((n) => !before.placed.includes(n)),
      remove = before.placed.find((n) => !current.placed.includes(n));
    const n = current.excluded.length - before.excluded.length;
    message =
      add !== undefined
        ? at(add) + ' 放下一只兔'
        : remove !== undefined
          ? at(remove) + ' 取回小兔'
          : n > 0
            ? '排除了 ' + n + ' 个位置'
            : '擦去排除记号';
  }
  const b = y + side;
  u.bun(goodsArt(v.meadow.wallet, '兔子'), 48, b + 57, 51);
  u.text(message, 82, b + 57, 16, MILK, 278, 'left');
  const row = b + 100;
  u.button(i ? 'replay:prev' : '', '上一步', 22, row, 100, 55, i ? 'blue' : 'dim');
  u.button(
    i < steps.length ? 'replay:next' : '',
    '下一步',
    134,
    row,
    100,
    55,
    i < steps.length ? 'blue' : 'dim',
  );
  u.button('nav:back-bottom', '返回结算', 246, row, 122, 55, 'gold');
}
export function modal(
  u: Paint,
  title: string,
  subtitle: string,
  items: [string, string][],
  rabbit = 8,
  details = '',
) {
  const { mid, h, v } = u;
  u.hits = [];
  u.box(0, 0, u.w, h, 0, '#020e28c9');
  const step = Math.min(65, (h - 243) / items.length);
  const hh = step * items.length + 203,
    top = (h - hh) / 2;
  u.panel(34, top, 322, hh, 'blue', 30);
  u.bun(rabbit, mid, top + 42, 90);
  u.text(title, mid, top + 107, 24, GOLD, 283);
  u.text(subtitle, mid, top + 143, 15, MILK, 290);
  u.text(v.notice || details, mid, top + 164, 13, FOAM, 290);
  items.forEach(([id, label], i) =>
    u.button(
      id,
      label,
      64,
      top + 186 + i * step,
      262,
      step - 12,
      id ? (i ? 'blue' : 'gold') : 'dim',
      { size: i ? 16 : 18, radius: 22 },
    ),
  );
}
