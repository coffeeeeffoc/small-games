import { bonusInfo } from '../src/supplies.mjs';
import { painting, gold, ink, light } from '../src/ui/painting.mjs';
import { levelOf, HEROES } from '../src/progression.mjs';
import { JOURNEY, SCENES, LENGTH } from '../src/content.mjs';
import { raceOptions, optionTitle, TUNING } from '../src/tutorial.mjs';
import { cue, score } from '../src/flight.mjs';
import { raceReport } from '../src/race.mjs';
import { nextFlight } from '../src/archive.mjs';

function rosette(
  p,
  key,
  icon,
  x,
  y,
  fn,
  { glow = false, size = 48, label = '', dot = false, ready = 0, low = false } = {},
) {
  const { c } = p;
  p.hit(key, label || key, x, y, Math.max(size, 60), Math.max(size, 60), fn);
  c.save();
  if (low) c.globalAlpha = 0.56;
  if (glow && !low) p.shade('#ffd052', 16);
  p.circle(
    x,
    y,
    size * 0.49,
    p.grad(
      x,
      y - size * 0.5,
      x,
      y + size * 0.5,
      ...(glow ? ['#ffe47b', '#e47616', '#842619'] : ['#304475ed', '#142447ed', '#0a1337ee']),
    ),
    gold,
    p.pressed === key ? 3.5 : 1.6,
  );
  p.circle(x, y, size * 0.435, null, '#ffe39f77', 1);
  c.shadowBlur = 0;
  if (ready > 0 && !low) {
    const start = -Math.PI / 2;
    c.beginPath();
    c.arc(x, y, size * 0.493, start, start + Math.PI * 2 * ready);
    p.paint(null, '#fff6a7', 3.78);
  }
  if (icon === 'jump') {
    c.save();
    c.translate(x - size * 0.241, y - size * 0.365);
    c.scale(size * 0.0101, size * 0.0101);
    p.shade('#ffba61', 6);
    c.beginPath();
    c.moveTo(4, 40);
    c.quadraticCurveTo(24, 32, 24, 17);
    c.lineTo(14, 19);
    c.lineTo(30, 4);
    c.lineTo(44, 21);
    c.lineTo(33, 18);
    c.quadraticCurveTo(32, 39, 4, 40);
    p.paint('#fff4cb');
    c.beginPath();
    c.moveTo(10, 44);
    c.quadraticCurveTo(28, 40, 36, 26);
    c.quadraticCurveTo(32, 42, 10, 44);
    p.paint(gold);
    c.restore();
  } else if (icon !== null) p.icon(icon, x, y - (label ? 9 : 0), size * (label ? 0.55 : 0.78));
  if (label) p.label(label, x, y + size * 0.21, Math.min(17, size * 0.23), ink, size * 0.73);
  if (dot) p.circle(x + size * 0.38, y - size * 0.38, 6, '#fe5045', gold, 1);
  c.restore();
}
function home(p, a) {
  const { xmin, ymin, W, H, c } = p;
  const hero = Math.max(
    0,
    HEROES.findIndex((h) => h.id === a.style.英雄),
  );
  const theme = a.style.主题 || ['cover', 'jade', 'jade', 'night'][hero];
  p.backdrop(theme, 0);
  if (theme !== 'cover') p.pose(hero, 596, 197 + 3 * Math.sin(p.t), 343, 0);
  c.fillStyle = p.grad(xmin, 0, 507, 0, '#0919397d', '#06133762', '#07172f00');
  c.fillRect(xmin, ymin, W, H);
  p.picture('title', 33, 70, 360, 139, 0, 0, 1, 'contain');
  p.star(214, 63, 12);
  p.label('S K Y B O U N D    O D Y S S E Y', 214, 220, 15, ink, 287);
  p.rule(214, 238, 343);
  p.button('play', '开始滑行', 214, 284, 292, () => a.launch(), {
    primary: true,
    height: 61,
    size: 29,
  });
  p.button('routes', '航线', 135, 356, 146, () => a.open('records', { index: 1 }), {
    icon: 13,
    small: true,
  });
  p.button('watch', '观赏', 294, 356, 142, () => a.launch('dream', { watch: true, seed: 1049 }), {
    icon: 15,
    small: true,
  });
  p.button('profile', 'Lv.' + levelOf(a.wallet), 470, 356, 134, () => a.open('profile'), {
    small: true,
    icon: a.style.头像 ? 0 : 7,
  });
  p.button('hub', '云上驿站', 628, 356, 173, () => a.open('hub'), { small: true, icon: 5 });
  p.button('race', '竞逐', 775, 356, 111, () => a.open('race'), {
    small: true,
    dot: !!a.club?.seat,
  });
  if (a.club) rosette(p, 'inbox', 12, 649, 40, () => a.open('inbox'), { dot: a.club.unread });
  rosette(p, 'settings', 13, 724, 40, () => a.show('settings'));
  rosette(p, 'help', 4, 799, 40, () => a.open('guide'));
  if (a.dev) p.button('dev', '开发调试', 107, 34, 169, () => a.show('lab'), { small: true });
}
function controls(p, a) {
  p.backdrop('skyport', 0.23);
  p.back(a.back);
  p.label('设置', 136, 33, 32);
  const choices = [
    ['music', '音乐', 14],
    ['sound', '音效', 10],
    ['motion', '触感反馈', 2],
    ['reduced', '减弱动态', 9],
    ['tilt', '体感转向', 13],
    ['throttleTilt', '前倾调速', 15],
  ];
  choices.forEach(([key, name, icon], i) => {
    p.button(
      key,
      name + ' · ' + (a.prefs[key] ? '开' : '关'),
      245 + (i % 2) * 354,
      99 + Math.floor(i / 2) * 70,
      312,
      () => a.toggle(key),
      { selected: a.prefs[key], icon, size: 21 },
    );
  });
  p.button('tune', '操作与外观', 158, 311, 226, () => a.open('tune'), { size: 20 });
  p.button('calibrate', '校准体感', 422, 311, 228, a.calibrate, {
    size: 20,
    disabled: !a.prefs.tilt,
  });
  p.button('help', '滑行指南', 686, 311, 223, () => a.open('guide'), { size: 20 });
  p.label('横握设备，左右倾斜转向。可同时拖动控速。', 422, 371, 19, ink, 714);
}
function ribbon(p, text, x, y, w = 200, color = ink, size = 18) {
  p.panel(x - w / 2, y - 17, w, 34, 0.79, 17);
  p.label(text, x, y, size, color, w - 20);
}
function flight(p, a) {
  const r = a.run,
    h = HEROES.find((h) => h.id === r.stats.hero);
  const { c, W, H, xmin, ymin } = p;
  const glow = r.hit > 0.57 ? '#eb2d28af' : r.ward || r.phase ? '#63dcffb2' : '';
  if (glow) {
    c.save();
    p.shade(glow, 32);
    c.strokeStyle = glow;
    c.lineWidth = 10;
    c.strokeRect(xmin, ymin, W, H);
    c.restore();
  }
  if (!r.watch || r.time < 3.6) {
    for (const [i, key] of ['health', 'energy'].entries()) {
      const y = 21 + 26 * i,
        w = 144 - i * 22;
      p.gauge(
        37,
        y - 7,
        w,
        14,
        r[key] / r.stats[key],
        ...(i ? ['#068ce8', '#26ffff'] : ['#b21c23', '#ff7855']),
      );
      p.icon(i ? 2 : 9, 30, y, 38);
      p.label(Math.ceil(r[key]), 37 + w / 2, y, 14, ink, w - 10);
    }
    if (r.angel) p.icon(8, 196, 46, 42, true);
    p.star(30, 78, 8);
    p.label(r.stars + '　·　' + Math.floor(r.d) + ' m', 50, 78, 19, ink, 184, 'left');
    p.label(Math.round(r.speed * 3.6) + ' km/h', 707, 35, 24, ink, 127);
    const length = LENGTH * r.route.scenes.length;
    const pct = r.status === 'complete' ? 1 : (r.d % length) / length;
    p.gauge(244, 21, 356, 8, pct, '#e99737', '#fff993');
    for (let i = 0; i <= r.route.scenes.length; i++)
      p.star(244 + (i * 356) / r.route.scenes.length, 25, 5);
    p.star(244 + 356 * pct, 25, 13);
    if (r.d % LENGTH < 86) p.label(SCENES[r.key].name, 422, 53, 18, ink, 232);
  }
  if (r.falling && r.status === 'failed' && !r.live) return;
  rosette(p, 'pause', null, 802, 39, a.pause);
  if (r.live) p.label('•••', 802, 39, 17);
  else
    for (const x of [794, 805]) {
      c.fillStyle = ink;
      c.fillRect(x, 30, 5, 18);
    }
  if (r.watch) {
    if (r.time < 3.6) ribbon(p, '观赏 · 轻触接管', 126, 358, 194);
    return;
  }
  const signal = cue(r);
  if (signal && !r.race?.countdown)
    ribbon(p, signal.label, 422, 354, 220, signal.urgent ? gold : ink, 18);
  if (a.effect) ribbon(p, a.effect, 697, r.rival ? 135 : 113, 215, light, 17);
  const left = a.prefs.leftHand;
  const heroX = left ? 184 : 660;
  rosette(p, 'jump', 'jump', left ? 66 : 778, 336, () => {}, {
    size: 91,
    label: '起跳',
    glow: !!signal?.jump && signal.urgent,
    low: r.energy < r.stats.jumpCost,
    ready: signal?.progress,
  });
  rosette(p, 'skill', [15, 8, 9, 14][HEROES.indexOf(h)], heroX, 342, () => {}, {
    size: 75,
    label: h.skill,
    low: r.energy < h.cost,
    ready: r.cooldown ? 1 - r.cooldown / (h.cd * (1 - r.stats.cooldown)) : 0,
  });
  if (r.cooldown) ribbon(p, '冷却 ' + Math.ceil(r.cooldown), heroX, 284, 83, gold, 15);
  if (a.help) {
    const x = left ? 681 : 163;
    p.button('skip', a.help + ' · 跳过', x, 349, 294, a.skip, { small: true, height: 40 });
  } else {
    const tag = r.live
      ? r.race.notice || '同场竞逐'
      : r.race
        ? r.race.mode === 'relay'
          ? r.race.first
            ? '二号旅人'
            : '一号旅人'
          : '挑战风影'
        : r.offline
          ? '断线试滑 · 不记成绩'
          : r.practice
            ? '试玩 · 不记成绩'
            : r.attempt?.fair
              ? '公平挑战'
              : '';
    if (tag) ribbon(p, tag, left ? 705 : 139, 352, 210);
  }
  if (r.rival) {
    const delta = Math.round(r.rival.d - r.d);
    ribbon(
      p,
      r.rival.name +
        ' · ' +
        (r.rival.status === 'failed'
          ? '折翼'
          : r.rival.status === 'complete'
            ? '抵达'
            : delta === 0
              ? '并肩'
              : (delta > 0 ? '领先 ' : '落后 ') + Math.abs(delta) + ' m'),
      702,
      85,
      239,
      light,
      17,
    );
  }
  if (r.race?.countdown) {
    p.circle(422, 122, 38, '#12274adc', gold, 2);
    p.circle(422, 122, 34, null, '#ffe39f88', 1);
    p.label(r.race.countdown, 422, 121, 48, gold);
  }
  if (a.liveMenu) {
    p.panel(68, 62, 708, 251, 0.96);
    p.label('竞逐仍在继续', 422, 88, 22, gold);
    raceOptions.forEach(([key], i) =>
      p.button(
        key,
        optionTitle(a.prefs, key),
        172 + (i % 4) * 167,
        133 + Math.floor(i / 4) * 66,
        150,
        () => a.toggle(key),
        { small: true, size: 17 },
      ),
    );
    p.button('resume', '继续滑行', 261, 266, 271, a.pause, { small: true });
    p.button('leave', a.confirmLeave ? '确认退出' : '退出竞逐', 583, 266, 271, a.leave, {
      small: true,
    });
    p.hot.splice(0, p.hot.length, ...p.hot.slice(-raceOptions.length - 2));
  }
}
function result(p, a) {
  const r = a.run,
    passed = r.status === 'complete';
  const versus = r.race ? raceReport(r) : null;
  p.backdrop(passed ? 'night' : 'dusk', 0.5);
  p.pose(
    HEROES.findIndex((h) => h.id === r.stats.hero),
    422,
    58,
    138,
    versus?.expression ?? (passed ? 1 : 2),
  );
  const title =
    versus?.title ?? (passed ? (r.route.id === 'dream' ? '飞越星海' : '航线完成') : '折翼惜别');
  p.label(title, 422, 149, 44, gold, 658);
  const text =
    versus?.reason ?? (passed ? '得分 ' + score(r) + '　最佳连星 ' + r.bestStreak : r.reason);
  p.label(text, 422, 193, 22, ink, 645);
  const g = r.gain;
  const offer = r.reviewBonus && a.supplies.available(r);
  p.label(
    offer
      ? bonusInfo
      : (versus?.detail ??
          (r.confirming
            ? '正在核验航程…'
            : r.outstanding
              ? r.retired
                ? r.outstanding
                : '回执待核对 · 在竞逐页重试'
              : g
                ? '金币 +' +
                  g.coins +
                  '　经验 +' +
                  g.xp +
                  (g.fragment ? '　符文碎片 +1' : '') +
                  (g.levelUp ? '　升至 Lv.' + g.level : '') +
                  (r.ranked ? '　已上榜' : '')
                : r.offline
                  ? '断线试滑不计成绩 · 再飞一次可重连'
                  : r.practice
                    ? '观赏与试玩不计入旅历'
                    : '越过第一道断崖后可得成长奖励')),
    422,
    227,
    20,
    gold,
    650,
  );
  p.label(
    '用时 ' + r.time.toFixed(1) + ' s　　星光 ' + r.stars + '　　里程 ' + Math.floor(r.d) + ' m',
    422,
    263,
    21,
    ink,
    682,
  );
  p.rule(422, 292, 599);
  if (offer) {
    p.button('cancel', '暂不观看', 291, 345, 215, () => {
      r.reviewBonus = false;
    });
    p.button('watch', '观看广告', 553, 345, 215, a.bonus, { primary: true });
    return;
  }
  const actions = [
    [
      'retry',
      r.live
        ? r.race.interrupted
          ? '返回竞逐'
          : '返回房间'
        : versus?.pass
          ? '二号出发'
          : r.watch
            ? '亲自滑行'
            : '再飞一次',
      a.retry,
    ],
  ];
  if (passed && !r.practice && nextFlight(r))
    actions.push(['next', '下一程', () => a.launch(nextFlight(r).id, { fair: r.attempt?.fair })]);
  if (a.supplies.available(r))
    actions.push([
      'bonus',
      '看广告领补给',
      () => {
        r.reviewBonus = true;
      },
    ]);
  actions.push(['home', r.trial ? '返回英雄' : '返回主页', a.home]);
  const step = Math.min(251, 790 / actions.length);
  actions.forEach(([key, title, fn], i) =>
    p.button(key, title, 422 + (i - (actions.length - 1) / 2) * step, 345, step - 20, fn, {
      primary: !i,
      disabled: a.supplies.busy || (!!r.confirming && key !== 'home'),
      size: 21,
    }),
  );
}
function pause(p, a) {
  p.backdrop('dusk', 0.36);
  p.icon(15, 422, 85, 111, true);
  p.label('暂停', 422, 162, 43, gold);
  p.button('resume', '继续滑行', 422, 234, 273, a.pause, { primary: true, size: 26 });
  p.button('settings', '设置', 170, 326, 166, () => a.show('settings'), { small: true, icon: 13 });
  p.button('retry', '重新出发', 422, 326, 213, a.retry, { small: true });
  p.button('home', a.run.trial ? '返回英雄' : '返回主页', 674, 326, 205, a.home, { small: true });
}
function lab(p, a) {
  p.backdrop('night', 0.23);
  p.back(a.back);
  p.label('开发调试 · 独立存档', 245, 32, 25);
  JOURNEY.forEach((key, i) =>
    p.button(
      'fly' + i,
      SCENES[key].name,
      110 + (i % 5) * 156,
      99 + Math.floor(i / 5) * 66,
      143,
      () => a.launch('dream', { scene: i, practice: true, seed: 1049 }),
      { small: true },
    ),
  );
  TUNING.forEach(({ id, label }, i) =>
    p.button(id, label, 147 + 193 * i, 231, 178, () => a.dev.toggle(id), {
      selected: a.dev.get(id),
      small: true,
    }),
  );
  p.button('kit', '试装全解锁', 714, 231, 184, a.lab, { small: true });
  p.button('logs', '查看日志', 422, 297, 205, () => a.show('logs'), { small: true });
  p.label('开关仅影响下次单人试飞，与排行榜和正式旅历隔离。', 422, 363, 18, ink);
}
function logs(p, a) {
  p.backdrop('night', 0.26);
  p.back(() => a.show('lab'));
  p.label('开发日志', 170, 33, 26, ink);
  const lines = [...a.dev.consoleLines, ...a.dev.requests];
  p.panel(47, 72, 747, 238, 0.89);
  if (!lines.length) p.label('暂无记录', 422, 175);
  lines
    .slice(a.logIndex * 7, a.logIndex * 7 + 7)
    .forEach((s, i) => p.label(s, 67, 101 + i * 31, 17, ink, 714, 'left'));
  p.button('prev', '上一页', 263, 355, 154, () => a.flip(-1), {
    disabled: !a.logIndex,
    small: true,
  });
  p.button('next', '下一页', 581, 355, 154, () => a.flip(1), {
    disabled: lines.length <= a.logIndex * 7 + 7,
    small: true,
  });
}
const pages = { play: flight, home, pause, settings: controls, result, lab, logs };
export function renderMenu(ctx, art, metrics, a) {
  const props = {
    ...metrics,
    time: a.time,
    pressed: a.pressed,
    reduced: a.prefs.reduced,
    tint: a.prefs.tint === 'gold' ? a.style.主题 : a.prefs.tint,
  };
  if (a.state === 'lodge') a.journal.view(ctx, art, props);
  const p = painting(ctx, art, props);
  if (a.state === 'loading' || a.error) {
    p.backdrop(art.cover ? 'cover' : '', 0.42);
    p.star(422, 140, 24 + 3 * Math.sin(p.t * 3));
    p.label(a.error || a.loading, 422, 218, 23, ink, 701);
    if (a.error) p.button('retry', '重新载入', 422, 302, 229, a.reboot, { primary: true });
  } else if (a.state !== 'lodge') pages[a.state](p, a);
  if (a.input) {
    p.panel(96, 49, 652, 129, 0.96);
    p.label(a.input.title, 422, 83, 21, gold, 593);
    p.label(
      a.input.secret ? '•'.repeat(a.input.value.length) : a.input.value,
      422,
      120,
      22,
      ink,
      592,
    );
    p.label('键盘确认提交，收起取消', 422, 155, 16, light);
    return [];
  }
  if (a.toast)
    ribbon(
      p,
      a.toast,
      422,
      a.state === 'play' ? 154 : 58,
      Math.min(746, a.toast.length * 21 + 60),
      gold,
      19,
    );
  if (a.state !== 'lodge' || a.error) return p.hot;
  const { offset, hot } = a.journal;
  return offset ? hot.map((b) => ({ ...b, x: b.x + offset })) : hot;
}
