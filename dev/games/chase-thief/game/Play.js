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
      p.icon(8, x + (34 - x) * q + 39 * Math.sin(q * 3.14), h * 0.6 * (1 - q) + 82 * q, 25 - q * 8);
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
  const y = Math.max(170, p.h * 0.224);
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
  // Another lane can have a beam in the same wave as our trench.
  const down = !gap && next.type === 'beam';
  const action = down ? 'slide' : 'jump';
  if (r.action === action && seconds < 0.45) return '';
  const hot = seconds <= 0.55;
  const lift = (down ? 1 : -1) * Math.sin(p.t * 10) * 2.8;
  p.disc(47, y, 56);
  if (hot) p.circle(47, y, 20, p.grad(y - 20, 40, ['#f28419', '#c93116']), '#fff0a5', 1.22);
  p.glyph(action, 47, y - 6 + lift, 19);
  p.glyph(action, 47, y + 4 + lift, 19, '#ffe393');
  p.box(20, y + 22, 54, 22, 9, '#143552', '#ecc379', 1.23);
  p.text(gap ? '沟壑' : down ? '滑铲' : '跳跃', 47, y + 33, 14, light, 46);
  return '';
}

function compass(p       , x        , y        , energy        ) {
  const c = p.c;
  const active = energy >= 100,
    down = p.pressed === 'dash';
  p.hit('dash', '闪电冲刺', x - 47, y - 47, 94, 94);
  y += down ? 3 : 0;
  const pulse = active ? Math.sin(p.t * 6) * 1.44 : 0;
  const r = 44 + pulse;
  if (active) p.circle(x, y, r + 5 + pulse, 'rgba(255,191,37,.34)', '#fff5ad', 1);
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    p.path([-9, -r + 4, 0, -r - 10, 9, -r + 4], '#6e3a16', 1, true);
    p.path([-7, -r + 4, 0, -r - 8, 0, -r + 1], '#ffe988', 1, true);
    p.path([0, -r + 1, 0, -r - 8, 7, -r + 4], '#d28b26', 1, true);
  }
  c.restore();
  p.disc(x, y, r * 2);
  p.circle(
    x,
    y,
    r - 8,
    p.grad(
      y - r,
      r * 2,
      active ? ['#fff5a2', '#ffb11d', '#db5519'] : ['#14486a', '#0b2843', '#102d4d'],
    ),
  );
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32,
      u = Math.cos(a),
      v = Math.sin(a);
    const d = r - (i % 4 === 0 ? 15 : 12);
    p.path(
      [x + u * d, y + v * d, x + u * (r - 9), y + v * (r - 9)],
      i % 4 === 0 ? '#ffdf8e' : 'rgba(247,204,116,.56)',
      1.22,
    );
  }
  if (energy > 0) {
    c.beginPath();
    c.arc(x, y, r - 9, -Math.PI / 2, -Math.PI / 2 + tau * Math.min(1, energy / 100));
    c.strokeStyle = active ? '#fff9b5' : '#ffca35';
    c.lineWidth = 4.5;
    c.stroke();
  }
  p.icon(10, x, y - 7, active ? 46 : 42);
  const label = active ? '冲刺' : Math.floor(energy) + '%';
  if (active) p.text(label, x, y + 18, 15, '#58260f', 44);
  else p.outlined(label, x, y + 18, 14, 45);
}
export function drawPlay(p       , g           ) {
  const r = g.run,
    h = p.h,
    c = p.c;
  const race = r.mode === 'race',
    story = r.mode === 'campaign';
  burst(p, g);
  const split = g.hud.headerRight < 210 && g.hud.menuRight < 312;
  const pauseX = (split ? 380 : g.hud.headerRight) - 27;
  const compact = split || pauseX < 353;
  const labelX = split ? g.hud.menuRight : compact ? 100 : 146;
  const labelWidth = compact ? pauseX - labelX - 32 : 172;
  p.bevel(12, 15, compact ? 80 : 122, 39, 'navy', 20);
  for (let i = 0; i < 3; i++) {
    c.save();
    if (i >= r.health) c.globalAlpha *= 0.225;
    p.icon(9, compact ? 27 + i * 25 : 38 + i * 35, 34, compact ? 26 : 36);
    c.restore();
  }
  const remaining = Math.max(0, Math.ceil(r.limit - r.s));
  p.bevel(labelX, 15, labelWidth, 39, 'navy', 20);
  if (compact) {
    const text = story
      ? '还差 ' + Math.ceil(r.lead) + ' 米'
      : race
        ? '剩余 ' + remaining + ' 米'
        : '得分 ' + r.score;
    p.outlined(text, labelX + labelWidth / 2, 34, 19, labelWidth - 10, '#ffdf77');
  } else if (story) {
    p.avatar(164, 34, 46, 5);
    p.text('还差', 213, 34, 15, light, 35);
    p.outlined(Math.ceil(r.lead), 260, 33, 27, 48, '#ffdc78');
    p.text('米', 293, 35, 15, '#ffdf92', 20);
  } else {
    p.text(race ? '剩余' : '得分', 181, 34, 16, light, 42);
    p.outlined(race ? remaining + ' 米' : r.score, 253, 33, 24, 99, '#ffdf77');
  }
  p.roundButton(
    g.duel ? 'exit-race' : 'pause',
    g.duel ? '退出竞速' : '暂停',
    g.duel ? 'cross' : 'pause',
    pauseX,
    34,
    49,
    'navy',
  );
  p.bevel(13, 66, 364, 33, 'navy', 17);
  if (!race) {
    p.icon(8, 34, 82, 30);
    p.text(
      r.coins + (r.target ? '/' + r.target : ''),
      r.target ? 77 : 67,
      82,
      16,
      r.target && r.coins >= r.target ? '#94ffce' : light,
      r.target ? 56 : 37,
    );
  }
  if (story || race) {
    const v = story
      ? Math.max(0, 1 - r.lead / CASES[r.level - 1].lead)
      : Math.min(1, r.s / r.limit);
    const sprint = race && r.limit - r.s < 60 && r.phase === 'running';
    const x = story && !r.target ? 92 : 111,
      w = 286 - x;
    if (race) p.text(sprint ? '最后冲刺' : '我的进度', 62, 82, 14, sprint ? '#ffdf66' : light, 79);
    p.meter(x, 76, w, 13, v);
    if (race && g.rival)
      p.circle(
        x + Math.min(1, g.rival.s / r.limit) * (w - 5) + 2,
        77,
        6,
        '#ef5231',
        '#fff6df',
        1.44,
      );
    p.circle(x + v * (w - 6) + 3, 83, 7, '#23bdd9', '#fff8dc', 1.7);
    p.text(story ? r.score + ' 分' : Math.floor(r.s) + ' 米', 328, 82, 14, '#ffebae', 70);
    const brief = story
      ? '第 ' + r.level + ' 关  ·  剩 ' + remaining + ' 米'
      : g.duel?.label ||
        (g.race === 'coach'
          ? ['新手陪练', '熟手陪练', '高手陪练'][g.skill]
          : g.first
            ? '第一位回放'
            : '第一位出发');
    const text = brief + (race && g.rival ? '  ' + Math.round(g.rival.s) + ' 米' : '');
    const span = Math.max(146, Math.min(292, text.length * 12.75 + 22));
    p.box(195 - span / 2, 106, span, 26, 12, 'rgba(5,31,52,.8)', '#ffe3a9', 0.97);
    p.text(text, 195, 119, 15, light, span - 15);
  } else {
    p.path([99, 73, 99, 92], '#eed296', 1);
    p.text(Math.floor(r.s) + ' 米', 178, 82, 17, light, 141);
    p.text(
      DISTRICT_NAMES[sampleRoute(r.s, r.seed, r.departure).district],
      309,
      82,
      16,
      '#ffe9ac',
      108,
    );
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
    const y = Math.max(169, h * 0.224);
    const w = Math.max(122, Math.min(225, warning.length * 16 + 29));
    p.bevel(195 - w / 2, y - 18, w, 36, 'navy', 17);
    p.text(warning, 195, y, 16, light, w - 23);
  }
  if (r.combo > 1 && !g.page.exit) {
    const recent = p.motion
      ? g.feedback.find((e) => e.type === 'combo' && g.ambient - e.time < 0.28)
      : null;
    const pop = recent ? Math.sin(((g.ambient - recent.time) / 0.28) * Math.PI) : 0;
    const y = Math.max(168, p.h * 0.224) + (cue === null ? 63 : 0);
    p.disc(342, y, 56);
    p.outlined('×' + r.combo, 342, y - 3, 21 + pop * 6, 40, r.combo >= 6 ? '#ffb237' : '#ffe68d');
    p.box(317, y + 16, 50, 20, 8, '#143552', '#eec67c', 1.04);
    p.text('连击', 342, y + 26, 13, light, 44);
  }
  if (g.countdown > 0) {
    p.disc(195, h * 0.46, 108);
    p.outlined(Math.ceil(g.countdown), 195, h * 0.46 - 3, 56, 74, '#ffda60');
  }
  const manual = g.progress.touchButtons;
  compass(p, 326, h - (manual ? 143 : 79), r.energy);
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
    p.box(17, h - 65, 251, 37, 16, 'rgba(9,39,60,.89)', '#f2ca8a', 1.38);
    p.text('左右换道  ·  上滑跳  ·  下滑铲', 143, h - 47, 15, light, 223);
  }
  if (r.practice || r.rewardProtectionUsed) {
    const msg =
      g.rewardRemaining > 0
        ? '保护 ' + Math.ceil(g.rewardRemaining) + ' 秒 · 不计纪录'
        : r.rewardProtectionUsed
          ? '辅助局 · 不计纪录'
          : '试玩 · 不计成绩';
    const y = h - (manual ? 119 : 94);
    p.box(17, y - 15, 197, 30, 14, 'rgba(13,38,60,.86)', '#f4c477', 1.06);
    p.text(msg, 115, y, 15, '#ffeaa1', 184);
  }
}

export function drawPause(p       , g           ) {
  const r = g.run;
  const canOffer =
    !!host.SmallGamesRewardAds?.available &&
    r.mode === 'endless' &&
    !r.practice &&
    !r.rewardProtectionUsed;
  const reward = canOffer || g.rewardPending || r.rewardProtectionUsed;
  const size = reward ? 514 : 456;
  const y = (p.h - size) * 0.5 + 12;
  p.panel(26, y, 338, size);
  p.crest('稍事休息', 195, y + 6, 236, 24);
  p.text(Math.floor(r.s) + ' 米    ·    ' + r.score + ' 分', 195, y + 64, 18, ink, 269);
  const d = reward ? 89 : 99;
  const row = y + (reward ? 132 : 144);
  const second = row + d + 9;
  p.lifeButton('settings', '设置', 7, 129, row, d);
  p.lifeButton('retry', '重试', 'refresh', 261, row, d);
  p.lifeButton('return', g.trial ? '回商店' : '回上页', 'back', 129, second, d);
  p.lifeButton('home', '回首页', 'home', 261, second, d);
  if (r.rewardProtectionUsed) {
    const left = g.rewardRemaining;
    plain(
      p,
      left > 0 ? '保护剩余 ' + (Math.ceil(left * 10) / 10).toFixed(1) + ' 秒' : '本局保护已结束',
      y + 315,
      19,
    );
    plain(p, left > 0 ? '继续后计时 · 沟壑仍要跳' : '本局已领取过保护', y + 350, 15);
    plain(p, '辅助局不计纪录', y + 380, 14);
  } else if (canOffer || g.rewardPending) {
    const id = g.rewardPending ? 'reward-cancel' : 'reward-protection';
    p.button(
      id,
      g.rewardPending ? '取消获取' : '看广告 · 获得 5 秒保护',
      56,
      y + 306,
      278,
      49,
      'mint',
      g.rewardPending ? 'cross' : 9,
      16,
    );
    plain(p, g.rewardMessage || '每局一次 · 不防沟壑 · 辅助局不计纪录', y + 382, 14);
  } else {
    const msg =
      g.rewardMessage ||
      (r.mode === 'campaign' ? '充满闪电后，点按罗盘冲刺' : '按下继续后恢复计时');
    p.paragraph(msg, 195, y + 332, 276, 15, 20, 2);
  }
  p.button('resume', '继续追捕', 70, y + size - 86, 250, 57, 'gold', 'play', 24);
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
  const depth = Math.min(485, Math.max(364, height * 0.557));
  const extra = depth - 364;
  const y = height - depth;
  const scene = vs ? (won ? 4 : 3) : won ? 0 : 1;
  p.image('panels', scene, -12, 0, 414, y + 24, 0, true, vs ? 0.5 : won ? 0.53 : 0.44, 0.16);
  p.roundButton('home', '返回首页', 'home', 36, 37, 48, 'navy');
  p.roundButton(
    'board',
    w.serviceClosed ? '通关纪录' : '排行榜',
    2,
    g.hud.headerRight - 26,
    37,
    48,
    'navy',
  );
  p.panel(9, y, 372, depth - 14, 24);
  p.crest(headline, 195, y + 4, 275, 30);
  const badge = y + 73 + extra * 0.226;
  if (story && won) stars(p, rating(r), 195, badge, 48 + extra * 0.186);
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
      badge,
      18,
      ink,
      306,
    );
  } else {
    p.text(
      story
        ? '第 ' + r.level + ' 关  ·  ' + CASES[r.level - 1].name
        : DISTRICT_NAMES[r.departure] + '  ·  无尽挑战',
      195,
      badge,
      18,
      ink,
      304,
    );
  }
  const main = y + 134 + extra * 0.471;
  const rule = (at        , from        , to        ) => {
    for (const i of [-1, 1]) {
      p.path([195 + i * from, at, 195 + i * to, at], '#a57039', 1.06);
      p.path(
        [
          195 + i * (from - 5),
          at,
          195 + i * from,
          at - 2.66,
          195 + i * (from + 5),
          at,
          195 + i * from,
          at + 2.66,
        ],
        '#a57039',
        1,
        true,
      );
    }
  };
  rule(main - 26, 32, 113);
  p.text(vs ? '用时' : '得分', 195, main - 26, 15, ink, 62);
  c.save();
  c.translate(195, main + 6);
  c.transform(1, 0, -0.084, 1, 0, 0);
  p.text(vs ? clock(r.elapsed * 1000) : r.score, 0, 0, vs ? 34 : 39 + extra * 0.069, ink, 254);
  c.restore();
  const center = y + 191 + extra * 0.712;
  for (const [i, label, value] of [
    [0, '路程', Math.floor(r.s) + 'm'],
    [1, '失物', r.coins],
    [2, '最高连击', '×' + r.bestCombo],
  ]         ) {
    const x = 90 + i * 105;
    if (i) p.path([x - 52, center - 16, x - 52, center + 16], '#b29565', 1.15);
    p.text(label, x, center - 14, 14, muted);
    p.text(value, x, center + 9, 20, ink, 91);
    if (i === 1) p.icon(8, x - 25, center + 9, 23);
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
    p.button('retry-sync', '重试核验', 108, height - 145, 174, 44, 'blue', 'refresh', 16);
  else p.paragraph(note, 195, height - (vs ? 135 : 124), 305, 15, 20, 2, '#804018');
  if (g.race === 'online') {
    p.button('lobby', '回大厅', 37, height - 87, 138, 50, 'blue', 12);
    const rematch = !g.duel.message && !w.room?.quickMatch;
    p.button(
      rematch ? 'rematch' : 'lobby-match',
      rematch ? '再来一场' : w.returning ? '重新连接' : '重新匹配',
      186,
      height - 87,
      165,
      49,
      'gold',
      'refresh',
    );
  } else {
    p.button('retry', '重试', 29, height - 87, 147, 53, 'blue', 'refresh', 19);
    const next = won && story && !r.practice && r.level < CASES.length;
    p.button(
      next ? 'next-case' : story && !r.practice ? 'map-result' : 'return',
      next ? '下一关' : g.trial ? '回商店' : story ? '选关' : '回上页',
      185,
      height - 87,
      176,
      53,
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
