import { Paint, ink, muted, light } from './Paint.js';
                                                
import { CASES } from './core/cases.js';
import { DISTRICT_NAMES, sampleRoute, segmentInfo } from './core/route.js';
import { stars as rating } from './core/race.js';
import { stars, cover, plain, clock, accent } from './Widgets.js';

const tau = Math.PI * 2;
const host = globalThis       ;
function burst(p       , g           ) {
  const r = g.run,
    c = p.c,
    h = p.h;
  const style = g.gear['特效'];
  const tint = style === 'bloom' ? '#ffe066' : style === 'ice-spark' ? '#73e5ff' : '#defbff';
  if (r.dash > 0 && p.motion) {
    c.save();
    c.translate(195, h * 0.45);
    for (let j = 0; j < 34; j++) {
      const a = (j * tau) / 34 + 0.06 * Math.sin(825 * j);
      const z = (p.t * 2.6 + 0.79 * j) % 1;
      const scale = 1 / Math.max(Math.abs(Math.sin(a)) * 0.55, Math.abs(Math.cos(a)));
      const s = (119 + z * 80) * scale;
      c.save();
      c.rotate(a);
      c.globalAlpha = 0.93 * z;
      p.path([s - 53 * scale, 0, s + 65, -1.5, s + 66, 3], tint, 1, true);
      if (style && j % 2 === 0) p.sparkle(s - 56, 3, 5 + 0.8 * Math.sin(j), tint);
      c.restore();
    }
    if (style === 'ice-spark') {
      c.strokeStyle = tint;
      c.lineWidth = 3;
      c.globalAlpha = 0.65;
      c.beginPath();
      c.arc(0, h * 0.23, 74 + ((p.t * 2) % 1) * 56, 0, tau);
      c.stroke();
    }
    c.restore();
  }
  if (g.rewardRemaining > 0) {
    c.save();
    c.strokeStyle = '#93ffff';
    c.globalAlpha = 0.78;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(195, h * 0.69, 93, -Math.PI / 2, -Math.PI / 2 + tau * (g.rewardRemaining / 5));
    c.stroke();
    c.restore();
  }
  for (const e of g.feedback) {
    const t = g.ambient - e.time;
    if (e.type === 'hit' && t < 0.26) {
      c.save();
      c.globalAlpha = (1 - t / 0.26) * 0.62;
      const q = c.createLinearGradient(0, 0, 390, 0);
      q.addColorStop(0, '#ff4b27');
      q.addColorStop(0.4, 'rgba(215,39,9,0)');
      q.addColorStop(0.6, 'rgba(215,39,9,0)');
      q.addColorStop(1, '#ff4b27');
      p.box(-5, -128, 400, h + 200, 0, q);
      c.restore();
    }
    if (!p.motion) continue;
    if (e.type === 'coin' && t < 0.44) {
      const q = t / 0.44;
      const x = 195 + (e.lane - 1) * 70;
      p.icon(8, x + (73 - x) * q + 48 * Math.sin(q * 3.14), h * 0.6 * (1 - q) + 84 * q, 25 - q * 8);
    }
    if (['coin', 'smash', 'combo'].includes(e.type) && t < 0.44) {
      const n = e.type === 'coin' ? 6 : 14;
      for (let j = 0; j < n; j++) {
        const a = j * 2.39;
        const d = 25 + t * (80 + ((j * 29) % 154));
        p.sparkle(
          195 + (e.lane - 1) * 62 + Math.cos(a) * d,
          h * 0.64 + Math.sin(a) * d - 100 * t,
          6 * (1 - t / 0.44),
          j % 2 ? '#fff9cc' : '#ffbf2d',
        );
      }
    }
  }
}

// Reserve the vanishing point for the next obstacle. Only the first lesson
// needs a sentence. Later, pulse the direction as the action window opens.
function routeCue(p       , g           ) {
  const r = g.run;
  const road = sampleRoute(r.s, r.seed, r.departure);
  const y = Math.max(175, p.h * 0.266);
  const fork = road.fork ? road : sampleRoute(r.s + r.speed * 0.7, r.seed, r.departure);
  const next = r.obstacles.find((o) => !o.resolved && o.at > r.s);
  const seconds = next ? (next.at - r.s) / r.speed : Infinity;
  if (
    fork.fork &&
    (!road.fork || r.forkChoice === -1) &&
    !(seconds < 0.75 && next && (next.fullWidth || next.type === 'gap'))
  ) {
    const risk = segmentInfo(fork.index, r.seed, r.departure).riskSide;
    for (const lane of [0, 2]) {
      const high = lane === risk;
      const x = lane === 0 ? 78 : 312;
      const d = lane - 1;
      const focus = r.lane === lane;
      p.box(
        x - 64,
        y - 21,
        128,
        42,
        21,
        high ? '#a4440c' : '#046978',
        focus ? '#ffec6e' : '#fff',
        focus ? 3 : 1.6,
      );
      p.glyph(lane ? 'right' : 'left', x + d * (46 + 2 * Math.sin(p.t * 10)), y, 22);
      p.text(high ? '跨栏' : '平路', x - 29 - 10 * d, y, 16, '#fff');
      p.icon(8, x + 2 - 10 * d, y, 25);
      p.text(high ? '+5' : '+1', x + 27 - 10 * d, y, 17, '#fff28c');
    }
    return null;
  }
  if (next && next.wave < 3 && (r.mode !== 'campaign' || r.level === 1) && r.hint) return r.hint;
  if (!next || seconds > 1.5) return '';
  const gap = r.obstacles.some(
    (o) => o.wave === next.wave && o.type === 'gap' && o.lane === r.lane,
  );
  if (!gap && (!next.fullWidth || r.dash > seconds)) return '';
  const down = next.type === 'beam';
  const action = down ? 'slide' : 'jump';
  if (r.action === action && seconds < 0.45) return '';
  const hot = seconds <= 0.55;
  const lift = (down ? 1 : -1) * Math.sin(p.t * 10) * 2.8;
  p.circle(48, y + 3, 29, '#112e70');
  p.circle(
    48,
    y,
    28,
    p.grad(y - 28, 56, hot ? ['#ffbd23', '#f64b23'] : ['#279fdd', '#0a438c']),
    '#fff',
    2,
  );
  p.glyph(action, 48, y - 6 + lift, 23);
  p.glyph(action, 48, y + 5 + lift, 23, '#fff3a7');
  p.outlined(gap ? '沟壑' : down ? '滑铲' : '跳跃', 48, y + 35, 16, 76);
  return '';
}

export function drawPlay(p       , g           ) {
  const r = g.run,
    h = p.h,
    c = p.c;
  const race = r.mode === 'race',
    story = r.mode === 'campaign';
  burst(p, g);
  p.bevel(12, 13, 125, 40, 'navy');
  for (let i = 0; i < 3; i++) {
    c.save();
    if (i >= r.health) c.globalAlpha = 0.24;
    p.icon(9, 36 + i * 38, 32, 40);
    c.restore();
  }
  p.bevel(146, 13, 174, 40, 'navy');
  p.text(race ? '剩余' : '得分', 178, 33, 16, light, 43);
  p.outlined(
    race ? Math.ceil(Math.max(0, r.limit - r.s)) + ' m' : r.score,
    255,
    32,
    24,
    103,
    '#ffe057',
  );
  p.roundButton(
    g.duel ? 'exit-race' : 'pause',
    g.duel ? '退出竞速' : '暂停',
    g.duel ? 'cross' : 'pause',
    354,
    33,
    45,
  );
  if (story || race) {
    const v = story
      ? Math.max(0, 1 - r.lead / CASES[r.level - 1].lead)
      : Math.min(1, r.s / r.limit);
    const sprint = race && r.limit - r.s < 60 && r.phase === 'running';
    p.box(
      15,
      68,
      360,
      38,
      18,
      'rgba(12,54,107,.87)',
      sprint ? '#ffce36' : '#dbfaff',
      sprint ? 2.5 : 1.2,
    );
    const x = 113;
    if (story) {
      p.icon(8, 34, 86, 30);
      p.text(r.coins + (r.target ? '/' + r.target : ''), 76, 87, 15, light, 58);
    } else p.text(sprint ? '最后冲刺' : '我的进度', 65, 87, 14, sprint ? '#ffea71' : light, 76);
    p.meter(x, 81, 160, 12, v);
    if (race && g.rival) p.circle(x + (g.rival.s / r.limit) * 158, 80, 6, '#ff6048', '#fff', 1.6);
    p.circle(x + v * 158, 87, 7, '#4acaff', '#fffdf0', 1.7);
    if (story) p.avatar(274, 86, 26, 5);
    p.text(
      story ? '差 ' + Math.ceil(r.lead) + 'm' : Math.floor(r.s) + ' m',
      329,
      87,
      15,
      '#fff6b0',
      77,
    );
    const brief = story
      ? '第 ' + r.level + ' 关 · 剩 ' + Math.max(0, Math.ceil(r.limit - r.s)) + ' 米'
      : g.duel?.label ||
        (g.race === 'coach'
          ? ['新手陪练', '熟手陪练', '高手陪练'][g.skill]
          : g.first
            ? '第一位回放'
            : '第一位出发');
    p.outlined(
      brief + (race && g.rival ? '  ' + Math.round(g.rival.s) + 'm' : ''),
      195,
      127,
      15,
      276,
    );
  } else {
    p.box(18, 70, 171, 34, 17, 'rgba(14,46,97,.83)');
    p.icon(8, 36, 86, 32);
    p.text(r.coins, 68, 87, 15, light, 41);
    p.text(Math.floor(r.s) + ' m', 135, 87, 17, light, 90);
    p.outlined(DISTRICT_NAMES[sampleRoute(r.s, r.seed, r.departure).district], 312, 85, 16, 110);
  }
  if (g.duel && g.page.exit) {
    p.box(27, 156, 336, 122, 21, 'rgba(12,50,91,.95)', '#fff', 2);
    p.text('计时仍在继续，要退出本局吗？', 195, 187, 16, light);
    p.button('continue-race', '继续', 47, 209, 140, 47, 'blue');
    p.button('concede', '退出', 205, 209, 136, 47, 'red');
  }
  const cue =
    !g.page.exit && !g.countdown && !g.duel?.message && r.phase === 'running' ? routeCue(p, g) : '';
  const warning =
    g.duel?.message ||
    (r.phase !== 'running' ? '等待对手完成比赛' : cue === null ? '' : cue || g.toast);
  if (warning && !g.page.exit && !g.countdown) {
    const y = h * 0.28;
    const w = Math.max(129, Math.min(340, warning.length * 18 + 42));
    p.box(195 - w / 2, y - 20, w, 40, 20, 'rgba(11,50,99,.93)', '#cbefff', 1.7);
    p.text(warning, 195, y, 17, '#fffbdc', w - 20);
  }
  if (r.combo > 1 && !g.page.exit) {
    const recent = p.motion
      ? g.feedback.find((e) => e.type === 'combo' && g.ambient - e.time < 0.28)
      : null;
    const pop = recent ? Math.sin(((g.ambient - recent.time) / 0.28) * Math.PI) : 0;
    const y = Math.max(168, p.h * 0.266) + (cue === null || warning.length > 9 ? 58 : 0);
    p.outlined('×' + r.combo, 338, y, 26 + 8 * pop, 78, r.combo >= 6 ? '#ffba34' : '#fff483');
    p.outlined('连击', 338, y + 23 + pop * 3, 14, 58);
  }
  if (g.countdown > 0) p.outlined(Math.ceil(g.countdown), 195, h * 0.46, 74, 143, '#ffdc46');
  const manual = g.progress.touchButtons;
  const y = h - (manual ? 137 : 78),
    x = 333;
  const active = r.energy >= 100;
  const rad = 35 + (active ? Math.sin(p.t * 7) * 2 : 0);
  if (active) p.circle(x, y, rad + 8, 'rgba(255,206,56,.5)');
  p.circle(x, y + 3, rad + 2, '#112e70');
  p.circle(
    x,
    y,
    rad,
    p.grad(y - rad, rad * 2, active ? ['#fff986', '#fb7513'] : ['#55d6ff', '#1858b2']),
    '#fff',
    2.5,
  );
  c.beginPath();
  c.arc(x, y, rad - 5, -Math.PI / 2, -Math.PI / 2 + (tau * r.energy) / 100);
  c.strokeStyle = '#ffef59';
  c.lineWidth = 5;
  c.stroke();
  p.icon(10, x, y - 2, 49);
  p.hit('dash', '闪电冲刺', x - 40, y - 40, 80, 80);
  p.outlined(active ? '冲刺' : Math.round(r.energy) + '%', x, y + 35, 15, 75);
  if (manual) {
    ['left', 'right', 'jump', 'slide'].forEach((id, i) =>
      p.roundButton(
        id,
        ['左移', '右移', '跳跃', '滑铲'][i],
        id,
        [49, 122, 268, 341][i],
        h - 48,
        59,
      ),
    );
  } else if (!warning && !race && r.elapsed < 2.1 && !g.progress.tutorialSeen) {
    p.box(20, h - 66, 246, 38, 19, 'rgba(11,44,96,.8)');
    p.text('左右换道  ·  上滑跳  ·  下滑铲', 143, h - 47, 15, light, 223);
  }
  if (r.practice || r.rewardProtectionUsed) {
    const msg =
      g.rewardRemaining > 0
        ? '保护 ' + Math.ceil(g.rewardRemaining) + ' 秒 · 不计纪录'
        : r.rewardProtectionUsed
          ? '辅助局 · 不计纪录'
          : '试玩 · 不计成绩';
    p.outlined(msg, 119, h - (manual ? 119 : 94), 15, 196, '#ffea83');
  }
}

export function drawPause(p       , g           ) {
  const r = g.run;
  const canOffer =
    !!host.SmallGamesRewardAds?.available &&
    r.mode === 'endless' &&
    !r.practice &&
    !r.rewardProtectionUsed;
  const y = (p.h - 456) / 2;
  p.panel(24, y, 342, 456);
  p.bevel(90, y - 23, 210, 56, 'navy', 27);
  p.outlined('稍事休息', 195, y + 4, 24, 182);
  p.text(Math.floor(r.s) + ' 米    ·    ' + r.score + ' 分', 195, y + 74, 19);
  p.button('resume', '继续追捕', 56, y + 115, 278, 55, 'gold', 'play', 22);
  p.button('retry', '重试', 55, y + 195, 130, 49, 'blue', 'refresh', 17);
  p.button('settings', '设置', 204, y + 195, 130, 49, 'blue', 7, 17);
  if (r.rewardProtectionUsed) {
    const left = g.rewardRemaining;
    plain(
      p,
      left > 0 ? '保护剩余 ' + (Math.ceil(left * 10) / 10).toFixed(1) + ' 秒' : '本局保护已结束',
      y + 278,
      19,
    );
    plain(p, left > 0 ? '继续后计时 · 沟壑仍要跳' : '本局已领取过保护', y + 310, 14);
    plain(p, '辅助局不计纪录', y + 338, 14);
  } else if (canOffer || g.rewardPending) {
    const id = g.rewardPending ? 'reward-cancel' : 'reward-protection';
    p.button(
      id,
      g.rewardPending ? '取消获取' : '看广告 · 获得 5 秒保护',
      55,
      y + 268,
      279,
      48,
      'mint',
      g.rewardPending ? 'cross' : 9,
      16,
    );
    plain(p, g.rewardMessage || '每局一次 · 不防沟壑 · 辅助局不计纪录', y + 344, 13);
  } else {
    const msg =
      g.rewardMessage ||
      (r.mode === 'campaign'
        ? '在逃脱点前追上小贼，充满闪电后点按冲刺。'
        : '按下继续，比赛才会恢复计时。');
    p.paragraph(msg, 195, y + 292, 260, 16, 25, 3);
  }
  p.button('home', '回首页', 55, y + 378, 130, 48, 'navy', 'home', 17);
  p.button('return', g.trial ? '回商店' : '回上页', 204, y + 378, 130, 48, 'blue', 'back', 17);
}
export function drawResult(p       , g           ) {
  const c = p.c,
    r = g.run,
    w = g.harbor;
  const vs = r.mode === 'race',
    story = r.mode === 'campaign',
    won = vs ? g.verdict > 0 : r.phase === 'won' || g.resultNewRecord;
  const headline = g.duel?.message
    ? '竞速中断'
    : vs
      ? g.verdict > 0
        ? '竞速获胜'
        : g.verdict === 0
          ? '打成平手'
          : '惜败一步'
      : story
        ? won
          ? '追捕成功'
          : '差一点！'
        : won
          ? '新纪录！'
          : '追逐结束';
  const height = p.h;
  const y = height - Math.min(399, Math.max(335, height * 0.5));
  const scene = vs ? (won ? 4 : 3) : won ? 0 : 1;
  p.image('panels', scene, -15, 0, 420, y + 37, 0, true, vs ? 0.5 : won ? 0.53 : 0.44, 0.22);
  p.box(0, 0, 390, 123, 0, p.grad(0, 123, ['rgba(2,78,155,.7)', 'rgba(5,53,116,0)']));
  p.roundButton('home', '返回首页', 'home', 38, 38, 46);
  p.roundButton('board', '排行榜', 2, 351, 38, 46);
  accent(p, headline, 195, 53, 34, 230);
  p.panel(17, y, 356, height - y - 22);
  p.bevel(77, y - 35, 236, 69, 'navy', 30);
  p.text(vs ? '用时' : '得分', 123, y - 1, 18, light);
  p.outlined(vs ? clock(r.elapsed * 1000) : r.score, 222, y - 3, 28, 142, '#ffed67');
  if (story && won) stars(p, rating(r), 195, y + 76, 47);
  else if (vs) {
    p.text(
      (g.race === 'handoff' ? '第二位' : '我') +
        '  ' +
        Math.round(r.s) +
        'm    ·    ' +
        (g.duel?.label || (g.race === 'handoff' ? '第一位' : '陪练')) +
        '  ' +
        Math.round(g.rival?.s || 0) +
        'm',
      195,
      y + 77,
      19,
      ink,
      312,
    );
  } else
    p.text(
      story
        ? '第 ' + r.level + ' 关 · ' + CASES[r.level - 1].name
        : DISTRICT_NAMES[r.departure] + ' · 无尽挑战',
      195,
      y + 78,
      20,
    );
  const center = y + (height - y) * 0.435;
  for (const [i, label, value] of [
    [0, '路程', Math.floor(r.s) + 'm'],
    [1, '失物', r.coins],
    [2, '最高连击', '×' + r.bestCombo],
  ]         ) {
    const x = 90 + i * 105;
    p.text(label, x, center - 14, 14, muted);
    p.text(value, x, center + 11, 20, ink, 91);
  }
  let note = r.reason;
  if (vs) {
    note =
      g.duel?.message ||
      (g.duel
        ? g.duel.result?.rated
          ? '本场积分 +' + g.duel.result.result.score
          : g.duel.result?.reason || '本局未计分'
        : '本机竞速 · 不计在线积分');
    const b = g.rival;
    if (b && !g.duel?.message) {
      const who =
        g.race === 'handoff'
          ? g.verdict > 0
            ? '第二位'
            : '第一位'
          : g.verdict > 0
            ? '我方'
            : '对手';
      const why = !g.verdict
        ? '成绩相同'
        : r.reason === '中途退出'
          ? '我方退出'
          : b.reason === '中途退出'
            ? '对手退出'
            : r.phase === 'won' && b.phase === 'won' && r.ticks !== b.ticks
              ? who + '快了 ' + (Math.abs(r.ticks - b.ticks) / 60).toFixed(2) + ' 秒'
              : (r.phase === 'won') !== (b.phase === 'won')
                ? who + '率先冲线'
                : r.phase !== 'won' && Math.floor(r.s * 100) !== Math.floor(b.s * 100)
                  ? who + '跑得更远'
                  : who + '得分更高';
      note = why + '\n' + note;
    }
  } else if (r.practice || r.rewardProtectionUsed) note = '本次为试玩或辅助局 · 不计成绩';
  else if (story && won) note = w.syncMessage || '委托完成';
  if (w.pending && story && won && !w.verifying)
    p.button('retry-sync', '重试核验', 108, height - 164, 174, 44, 'blue', 'refresh', 16);
  else p.paragraph(note, 195, height - 149, 312, 15, 21, 2, '#884621');
  if (g.race === 'online') {
    p.button('lobby', '回大厅', 37, height - 99, 138, 49, 'blue', 12);
    const rematch = !g.duel.message && !w.room?.quickMatch;
    p.button(
      rematch ? 'rematch' : 'lobby-match',
      rematch ? '再来一场' : w.returning ? '重新连接' : '重新匹配',
      186,
      height - 99,
      165,
      49,
      'gold',
      'refresh',
    );
  } else {
    p.button('retry', '重试', 36, height - 99, 132, 50, 'blue', 'refresh');
    const next = won && story && !r.practice && r.level < CASES.length;
    p.button(
      next ? 'next-case' : story && !r.practice ? 'map-result' : 'return',
      next ? '下一关' : g.trial ? '回商店' : story ? '选关' : '回上页',
      180,
      height - 99,
      173,
      50,
      'gold',
      next ? 'fast' : 'back',
      19,
      next && w.unlocked < r.level + 1,
    );
  }
  if (p.motion && won)
    for (let i = 0; i < 55; i++) {
      const a = (g.ambient - g.entered) * 0.42 + (i % 7) * 0.036;
      if (a > 1.24) continue;
      c.save();
      c.translate(195 + Math.sin(i * 13.21) * 207, height * (a - 0.18));
      c.rotate(i + a * 6);
      c.fillStyle = ['#00d3ed', '#fff784', '#ff8a36', '#ff4b71'][i % 4];
      c.fillRect(-4, -2, 9, 5);
      c.restore();
    }
}
