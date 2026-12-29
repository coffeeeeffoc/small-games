import { bonusInfo } from './supplies.mjs';
import { lesson, raceOptions, optionTitle } from './tutorial.mjs';
import { LENGTH, ROUTES, SCENES, VEHICLES } from './content.mjs';
import { HEROES, levelOf } from './progression.mjs';
import { raceReport } from './race.mjs';
import { cue, score } from './flight.mjs';
import { nextFlight, unlocked } from './archive.mjs';

export const $ = (id) => document.getElementById(id);
export const $$ = (selector) => Array.from(document.querySelectorAll(selector));
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('ico');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}
function label(el, value) {
  if (el.textContent !== value) el.textContent = value;
}
function tag(className, text = '') {
  const node = document.createElement('span');
  node.className = className;
  node.textContent = text;
  return node;
}
const lessons = [
  [
    ['tilt', '倾斜转向', '开启体感，横握左右倾斜。前压加速，后仰减速。'],
    ['drag', '滑动控速', '拖动或按住两侧转向。上滑加速，下滑刹车。'],
    ['compass', '跨过云隙', '双铃响起时起跳。键盘：方向键、空格跳、K 技能、Esc 暂停。'],
  ],
  [
    ['compass', '连星追风', '连收六星提速。擦晶得分，碰撞断连击。'],
    ['wind', '借风展翼', '跳跃、加速耗能，松手回能。小圆印施技能。'],
    ['calm', '看清落点', '越界或坠落会失败。逆风起跳，绕开红圈与晶壁。'],
  ],
  [
    ['map', '航线挑战', '依次解锁航线。金门前减速至 90 km/h 以内。'],
    ['retry', '再次启程', '4 秒未受伤自动回血。护具减伤，天使每程复活一次。'],
    ['film', '观赏与接管', '自动飞行，轻触或方向键接管，不记成绩。'],
  ],
];

export function interfaceFor(prefs, signal, trip, supplies) {
  let timer, popTimer, bonusEnd;
  const reduced = () => prefs.reduced;
  for (const el of $$('[data-icon]')) el.prepend(icon(el.dataset.icon));
  for (const el of $$('.specks')) {
    for (let i = 0; i < 36; i++) {
      const spark = document.createElement('i');
      spark.style.cssText =
        'top:' +
        (((i * 73) % 93) + 6) +
        '%;left:' +
        (((i * 19) % 98) + 1) +
        '%;animation-delay:-' +
        ((i * 0.71) % 7) +
        's';
      el.append(spark);
    }
  }
  function notify(text, seconds = 2.7) {
    clearTimeout(timer);
    label($('notice'), text);
    $('notice').hidden = !text;
    if (text)
      timer = setTimeout(() => {
        $('notice').hidden = true;
      }, seconds * 1000);
  }
  function profile(wallet = prefs.wallet) {
    $('game').dataset.theme = wallet.equipped.主题 || '';
    $('game').dataset.tint = prefs.tint;
    $('game').dataset.transition = prefs.transitions ? wallet.equipped.转场 || 'default' : 'none';
    label($('rank'), 'Lv.' + levelOf(wallet));
    const hero = HEROES.find((h) => h.id === wallet.equipped.英雄) ?? HEROES[0],
      index = HEROES.indexOf(hero);
    $('game').dataset.hero = hero.id;
    $('arrival').style.backgroundPosition = (index * 100) / 3 + '% 0%';
    const face = $('profile').firstElementChild;
    face.style.backgroundPosition = (index % 2 ? 92 : 7) + '% ' + (index > 1 ? 92 : 6) + '%';
    face.classList.toggle('face', !wallet.equipped.头像);
    if (wallet.equipped.头像) face.style.backgroundPosition = '0 0';
    $('profile').classList.toggle('laurel', !!wallet.equipped.装饰);
  }
  for (const [key] of raceOptions) {
    const control = document.createElement('button');
    control.dataset.livePref = key;
    $('live-tools').insertBefore(control, $('return-live'));
  }
  function settings() {
    for (const el of $$('[data-live-pref]')) label(el, optionTitle(prefs, el.dataset.livePref));
    for (const el of $$('[data-choice]')) {
      el.setAttribute('role', 'switch');
      el.setAttribute('aria-checked', String(prefs[el.dataset.choice]));
    }
    const home = $('tilt-home');
    home.setAttribute('aria-pressed', String(prefs.tilt));
    home.setAttribute('aria-label', prefs.tilt ? '关闭体感' : '开启体感');
    home.title = prefs.tilt ? '关闭体感' : '开启体感';
    label(home.querySelector('.label'), prefs.tilt ? '体感开' : '体感关');
    $('calibrate').disabled = !prefs.tilt;
    $('game').dataset.reduced = String(reduced());
  }
  function routes(select, wallet) {
    const tickets = $('tickets');
    tickets.replaceChildren();
    for (const route of ROUTES.slice(1)) {
      const ticket = document.createElement('button');
      const free = unlocked(wallet ? { completed: wallet.clears } : prefs, route),
        record = (wallet?.best ?? prefs.records)[route.id];
      const prereq = ROUTES.find((r) => r.id === route.unlock);
      const title = document.createElement('strong'),
        detail = document.createElement('small');
      title.textContent = route.name;
      ticket.className = 'ticket';
      ticket.dataset.locked = String(!free);
      ticket.dataset.route = route.id;
      ticket.style.setProperty('--view', 'url("./art/vistas/' + route.cover + '.webp")');
      ticket.style.setProperty(
        '--pan',
        { snow: '18%', falls: '13%', rail: '10%', orbit: '14%' }[route.cover],
      );
      detail.textContent = free
        ? record
          ? '最佳 ' + record
          : route.id === 'endless'
            ? '无限航程'
            : route.scenes.length + ' 境 · ' + route.scenes.length * LENGTH + ' m'
        : '先完成' + prereq.name;
      if (!free) detail.prepend(icon('lock'));
      ticket.append(title, detail);
      ticket.addEventListener('click', () =>
        free ? select(route.id) : notify('完成「' + prereq.name + '」后开放'),
      );
      tickets.append(ticket);
    }
  }
  function guide(page) {
    $('lessons').replaceChildren();
    for (const [kind, title, text] of lessons[page]) {
      const el = document.createElement('div');
      el.className = 'lesson';
      const head = document.createElement('h2'),
        body = document.createElement('p');
      head.textContent = title;
      body.textContent = text;
      const illustration =
        page === 0
          ? tag('tutorial-img ' + kind)
          : kind === 'compass'
            ? tag('trinket lesson-star')
            : icon(kind);
      el.append(illustration, head, body);
      $('lessons').append(el);
    }
    for (const item of $$('[data-page]'))
      item.setAttribute('aria-pressed', String(Number(item.dataset.page) === page));
  }
  for (const button of $$('[data-page]'))
    button.addEventListener('click', () => guide(Number(button.dataset.page)), { signal });
  let stage = -1,
    skill,
    noticeTime = 0;
  function pop(message) {
    if (!message) return;
    clearTimeout(popTimer);
    label($('effect'), message);
    $('effect').classList.remove('show');
    void $('effect').offsetWidth;
    $('effect').classList.add('show');
    popTimer = setTimeout(() => $('effect').classList.remove('show'), 990);
  }
  function begin(run) {
    stage = -1;
    noticeTime = 0;
    $('game').dataset.live = String(!!run.live);
    $('live-tools').hidden = true;
    $('pause-button').setAttribute('aria-label', run.live ? '竞逐设置' : '暂停');
    for (const el of $$('[data-go="home"]')) {
      if (el.classList.contains('circle'))
        el.setAttribute('aria-label', run.trial ? '返回英雄' : '返回主页');
      else label(el.lastChild, run.trial ? '返回英雄' : '返回主页');
    }
    $('game').dataset.fall = 'false';
    skill = HEROES.find((h) => h.id === run.stats.hero);
    label($('skill').querySelector('small'), skill.skill);
    $('skill').setAttribute('aria-label', '英雄技能 · ' + skill.skill);
    $('skill').title = skill.detail + ' 消耗 ' + skill.cost + ' 能量';
    $('jump').title = '起跳消耗 ' + run.stats.jumpCost + ' 能量';
    const icon = { fox: 15, hare: 8, deer: 9, cat: 14 }[skill.id];
    $('skill').firstElementChild.style.backgroundPosition =
      ((icon % 4) * 100) / 3 + '% ' + (Math.floor(icon / 4) * 100) / 3 + '%';
    delete $('tutorial').dataset.step;
    $('effect').classList.remove('show');
    $('stops').replaceChildren();
    for (let j = 0; j <= run.route.scenes.length; j++) {
      const mark = document.createElement('i');
      mark.style.left = (j / run.route.scenes.length) * 100 + '%';
      $('stops').append(mark);
    }
    $('tutorial').hidden = true;
    label($('alert'), '');
    label(
      $('mode'),
      run.race
        ? run.race.mode === 'relay'
          ? run.race.first
            ? '二号旅人'
            : '一号旅人'
          : '竞逐'
        : run.watch
          ? '观赏 · 轻触接管'
          : run.offline
            ? '断线试滑 · 不记成绩'
            : run.practice
              ? '试玩 · 不记成绩'
              : run.attempt?.fair
                ? '公平挑战'
                : '',
    );
  }

  function hint(run, input) {
    if (run.practice) {
      $('tutorial').hidden = true;
      $('game').dataset.guiding = 'false';
      return 0;
    }
    const tip = $('tutorial');
    const [mask, copy, done] = lesson(run, input, trip.seen, prefs.tilt) || [];
    tip.hidden = !copy;
    $('game').dataset.guiding = String(!!copy);
    if (!copy) return 0;
    label(tip.firstElementChild, copy);
    if (tip.dataset.step !== String(mask)) {
      tip.dataset.step = String(mask);
      noticeTime = run.time;
    }
    return done || (mask !== 16 && run.time - noticeTime > 3.75) ? mask : 0;
  }
  const velocity = $('speed').querySelector('b');
  function hud(run, input) {
    const game = $('game');
    game.dataset.watch = String(run.watch);
    $('launch-count').hidden = !run.race?.countdown;
    if (run.live) {
      label($('launch-count'), String(run.race.countdown));
      label($('mode'), run.race.notice || '同场竞逐');
    }
    $('rival').hidden = !run.rival;
    if (run.rival) {
      const r = run.rival,
        d = Math.round(r.d - run.d);
      label(
        $('rival'),
        r.name +
          ' · ' +
          (r.status === 'failed'
            ? '折翼'
            : r.status === 'complete'
              ? '抵达'
              : d === 0
                ? '并肩'
                : (d > 0 ? '领先 ' : '落后 ') + Math.abs(d) + ' m'),
      );
    }
    game.dataset.lefty = String(prefs.leftHand);
    game.dataset.hurt = String(run.hit > 0.57);
    game.dataset.ward = String(run.ward > 0 || run.phase > 0);
    const warning = run.watch ? null : cue(run);
    game.dataset.urgent = String(!!warning?.jump && !!warning.urgent);
    $('jump').style.setProperty('--ready', Math.round(360 * (warning?.progress ?? 0)) + 'deg');
    $('skill').style.setProperty(
      '--ready',
      Math.round(
        360 * (run.cooldown ? 1 - run.cooldown / (skill.cd * (1 - run.stats.cooldown)) : 0),
      ) + 'deg',
    );
    const meters = $('vitals').children;
    for (const [i, key] of ['health', 'energy'].entries()) {
      const n = Math.ceil(run[key]),
        meter = meters[i];
      if (
        meter.getAttribute('aria-valuenow') !== String(n) ||
        meter.getAttribute('aria-valuemax') !== String(run.stats[key])
      ) {
        meter.setAttribute('aria-valuenow', n);
        meter.setAttribute('aria-valuemax', run.stats[key]);
        label(meter.lastElementChild, String(n));
        meter.firstElementChild.style.width = (100 * n) / run.stats[key] + '%';
      }
    }
    $('guardian').hidden = !run.angel;
    $('jump').classList.toggle('low', run.energy < run.stats.jumpCost);
    $('skill').classList.toggle('low', run.energy < skill.cost);
    label($('skill').lastElementChild, run.cooldown ? String(Math.ceil(run.cooldown)) : '');
    if (stage !== run.index) {
      stage = run.index;
      label($('stage'), SCENES[run.key].name);
      Array.from($('stops').children).forEach((e, i) =>
        e.classList.toggle('on', i <= stage % run.route.scenes.length),
      );
    }
    game.dataset.cinema = String(run.watch && run.time > 3.6);
    $('stage').style.opacity = String(run.d % LENGTH < 86 ? 1 : 0);
    const level = $('level');
    level.hidden = !prefs.tilt || run.watch;
    if (!level.hidden) level.firstElementChild.style.left = 50 + 45 * (input.steer || 0) + '%';
    const pct =
      run.status === 'complete'
        ? '100%'
        : ((run.d % (run.route.scenes.length * LENGTH)) / (run.route.scenes.length * LENGTH)) *
            100 +
          '%';
    $('needle').style.left = pct;
    $('filled').style.width = pct;
    game.dataset.distance = Math.floor(run.d);
    game.dataset.x = run.x.toFixed(2);
    game.style.setProperty('--rush', String(Math.max(0, Math.min(1, (run.speed - 24) / 23))));
    game.dataset.edge = String(Math.abs(run.x) > 4.49);
    label($('stars'), String(run.stars));
    label($('distance'), Math.floor(run.d).toLocaleString('en-US'));
    label($('combo'), run.streak >= 3 ? '×' + run.streak : '');
    label(velocity, String(Math.round(run.speed * 3.6)));
    label($('alert'), warning?.label ?? '');
    for (const event of run.events) {
      if (run.watch) break;
      if (event.type === 'takeover') {
        label($('mode'), '接管 · 不记成绩');
        pop('已接管');
      }
      if (event.type === 'rush' && event.value <= 18) pop('追风 ×' + event.value);
      if (event.type === 'landscape') pop(VEHICLES[SCENES[event.value].vehicle].name);
      if (event.type === 'hit') pop('−' + event.amount + '  ' + event.value);
      if (event.type === 'cross' && !run.race) pop('越过云隙  +55');
      if (['skill', 'revive', 'tired'].includes(event.type)) pop(event.value);
      if (event.type === 'ring') pop('穿环 +120');
      if (event.type === 'skim') pop('擦身 +75');
      if (event.type === 'star' && !reduced() && $('stars').animate)
        $('stars').animate(
          [{ transform: 'scale(1.2)', color: '#ffdc79' }, { transform: 'scale(1)' }],
          { duration: 204 },
        );
    }
    return hint(run, input);
  }

  function result(run) {
    const win = run.status === 'complete';
    const index = HEROES.findIndex((h) => h.id === run.stats.hero);
    $('expression').style.backgroundPosition = (index * 100) / 3 + '% ' + (win ? '50%' : '100%');
    $('result-screen').classList.toggle('lost', !win);
    label($('ending'), win ? (run.route.id === 'dream' ? '飞越星海' : '航线完成') : '折翼惜别');
    label(
      $('reason'),
      !win
        ? run.reason
        : run.practice
          ? '观赏与试玩不计入纪录'
          : (run.newRecord ? '新纪录 ' : '得分 ') + score(run) + '　最佳连星 ' + run.bestStreak,
    );
    const gain = run.gain;
    label(
      $('gains'),
      gain
        ? '+' +
            gain.coins +
            ' 金币　+' +
            gain.xp +
            ' 经验' +
            (gain.levelUp ? '　升至 Lv.' + gain.level : '') +
            (gain.fragment ? '　符文碎片 +1' : '')
        : '',
    );
    clearTimeout(bonusEnd);
    $('supplies').hidden = !supplies.available(run);
    if ($('supplies').hidden) run.reviewBonus = false;
    $('bonus-offer').hidden = !run.reviewBonus;
    $('result-actions').hidden = !!run.reviewBonus;
    if (run.reviewBonus) label($('gains'), bonusInfo);
    if (!$('supplies').hidden && gain?.bonusUntil) {
      bonusEnd = setTimeout(
        () => {
          if ($('game').dataset.screen === 'result') result(run);
        },
        Math.max(5, gain.bonusUntil - 60000 - (trip.club?.now() ?? Date.now()) + 1),
      );
    }
    for (const id of ['next', 'retry', 'reroll'])
      $(id).disabled = !!run.confirming || supplies.busy;
    $('result-screen').querySelector('[data-go=home]').disabled = supplies.busy;
    if (run.offline) label($('gains'), '断线试滑不计成绩 · 重试重连');
    if (supplies.busy) label($('gains'), '正在等待播放结果…');
    if (run.confirming) label($('gains'), '正在核验航程…');
    else if (run.outstanding)
      label($('gains'), run.retired ? run.outstanding : '回执待核对 · 在竞逐页重试');
    else if (run.ranked) label($('gains'), '已上榜　' + $('gains').textContent);
    const sec = Math.floor(run.time);
    $('elapsed').replaceChildren(
      icon('time'),
        '用时 ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'),
    );
    $('count').replaceChildren(tag('spark'), '星光 ' + run.stars);
    $('travelled').replaceChildren(
      icon('peak'),
      '里程 ' + Math.floor(run.d).toLocaleString('en-US') + ' m',
    );
    $('next').hidden = !win || !nextFlight(run) || run.practice;
    $('reroll').hidden = !$('next').hidden || run.practice;
    label(
      $('retry'),
      run.practice && !run.offline && run.route.id === 'dream' ? '亲自滑行' : '再飞一次',
    );
    if (run.race) {
      const race = raceReport(run);
      $('expression').style.backgroundPosition =
        (index * 100) / 3 + '% ' + (race.expression ?? 2) * 50 + '%';
      label($('ending'), race.title);
      label($('reason'), race.reason);
      label($('gains'), race.detail || '准备好后再出发');
      label(
        $('retry'),
        run.live
          ? run.race.interrupted
            ? '返回竞逐'
            : '返回房间'
          : race.pass
            ? '二号出发'
            : '再赛一次',
      );
      $('next').hidden = $('reroll').hidden = true;
    }
  }
  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    clearTimeout(bonusEnd);
    clearTimeout(popTimer);
  });
  settings();
  return { begin, settings, routes, guide, hud, result, notify, profile };
}
