import { GATE_LIMIT, LENGTH, ROUTES, SCENES, VEHICLES } from './content.mjs';
import { upcomingGate, score } from './flight.mjs';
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
    ['tilt', '倾斜转向', '点体感图标，自然横握手机。左右倾斜转向，前压加速，后仰减速。'],
    ['drag', '滑动控速', '拖动或按住画面两侧转向。上滑加速，下滑减速。松开恢复巡航。'],
    ['compass', '追着星光走', '靠近星光自动收集。键盘用方向键或 WASD，空格减速，Esc 暂停。'],
  ],
  [
    ['compass', '连星追风', '每连收 6 颗星就会提速。擦过赤晶能加分，撞上会减速并中断连击。'],
    ['wind', '顺风展翼', '出崖时滑板自动展翼。空中有横风，落上浪尖后要提早回正。'],
    ['calm', '控制边界', '画面边缘变红时往回转。无界之旅失误会自动回稳，可以一路滑到终点。'],
  ],
  [
    ['map', '航线挑战', '依次完成三条挑战。避开赤晶，金门前收速至 90 km/h 以内再穿过。'],
    ['retry', '再试一次', '菱形是剩余机会。撞击、越界、错过金门或超速会扣除一次。重试沿用原路线。'],
    ['film', '观赏与接管', '观赏会自动飞行。触摸或按方向键即可接管，这一程不记成绩。'],
  ],
];

export function interfaceFor(prefs, signal) {
  let timer, popTimer;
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
  function settings() {
    for (const el of $$('[data-choice]')) {
      el.setAttribute('role', 'switch');
      el.setAttribute('aria-checked', String(prefs[el.dataset.choice]));
    }
    const home = $('tilt-home');
    home.setAttribute('aria-pressed', String(prefs.tilt));
    home.setAttribute('aria-label', prefs.tilt ? '关闭体感' : '开启体感');
    home.title = prefs.tilt ? '关闭体感' : '开启体感';
    label(home.querySelector('.label'), prefs.tilt ? '体感已开' : '开启体感');
    $('calibrate').disabled = !prefs.tilt;
    $('game').dataset.reduced = String(reduced());
  }
  function routes(select) {
    const tickets = $('tickets');
    tickets.replaceChildren();
    for (const route of ROUTES.slice(1)) {
      const ticket = document.createElement('button');
      const free = unlocked(prefs, route),
        record = prefs.records[route.id];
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
            : route.scenes.length + ' 境 · ' + route.hearts + ' 次机会'
        : '先过' + prereq.name;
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
    hearts = -1,
    noticeTime = 0,
    lastInput = 0;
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
    stage = hearts = -1;
    lastInput = noticeTime = 0;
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
    label($('mode'), run.watch ? '观赏 · 轻触接管' : run.practice ? '试玩 · 不记成绩' : '');
  }

  function hint(run, input) {
    let mask = 0,
      tip = '';
    if (!run.practice) {
      if (!(prefs.seen & 1) && run.time < 5) {
        mask = 1;
        tip = prefs.tilt ? '左右倾斜，跟随星光' : '左右拖动，跟随星光';
        if (Math.abs(input.steer) > 0.13) lastInput++;
      } else if (!(prefs.seen & 2) && run.time >= 5 && run.time < 10) {
        mask = 2;
        tip = prefs.tilt && prefs.throttleTilt ? '前压加速，后仰减速' : '上滑加速，下滑减速';
        if (Math.abs(input.throttle) > 0.16) lastInput++;
      } else if (!(prefs.seen & 4) && run.time >= 10 && run.time < 15) {
        mask = 4;
        tip = '连收 6 星追风，避开赤晶';
      } else if (!(prefs.seen & 8) && run.route.hearts && run.time < 6) {
        mask = 8;
        tip = '金门前减速至 90 km/h 以内';
      }
    }
    const tutorial = $('tutorial');
    tutorial.hidden = !tip;
    if (tip) {
      label(tutorial.firstElementChild, tip);
      if (tutorial.dataset.step !== String(mask)) {
        tutorial.dataset.step = String(mask);
        lastInput = 0;
        noticeTime = run.time;
      }
      if ((lastInput > 6 && run.time - noticeTime > 0.95) || run.time - noticeTime > 3.75) {
        lastInput = 0;
        return mask;
      }
    }
    return 0;
  }
  const velocity = $('speed').querySelector('b');
  function hud(run, input) {
    const game = $('game');
    if (hearts !== run.hearts) {
      hearts = run.hearts;
      const lives = $('hearts');
      lives.replaceChildren();
      for (let i = 0; i < run.route.hearts; i++) {
        const s = document.createElement('i');
        if (i >= hearts) s.className = 'lost';
        lives.append(s);
      }
      lives.setAttribute('aria-label', '剩余机会 ' + hearts);
    }
    if (stage !== run.index) {
      stage = run.index;
      label($('stage'), SCENES[run.key].name);
      Array.from($('stops').children).forEach((e, i) =>
        e.classList.toggle('on', i <= stage % run.route.scenes.length),
      );
    }
    game.dataset.cinema = String(run.watch && run.time > 3.6);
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
    const gate = upcomingGate(run);
    label(
      $('alert'),
      run.edge > 0
        ? '向中间转'
        : gate
          ? run.speed > GATE_LIMIT
            ? '减速至 90 km/h'
            : '对准金门'
          : '',
    );
    for (const event of run.events) {
      if (run.watch) break;
      if (event.type === 'takeover') {
        label($('mode'), '自由滑行 · 不记成绩');
        pop('已接管');
      }
      if (event.type === 'rush' && event.value <= 18) pop('追风 ×' + event.value);
      if (event.type === 'landscape') pop(VEHICLES[SCENES[event.value].vehicle].name);
      if (event.type === 'hit') pop(event.value);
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
    label($('retry'), run.practice && run.route.id === 'dream' ? '亲自滑行' : '再飞一次');
  }
  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    clearTimeout(popTimer);
  });
  settings();
  return { begin, settings, routes, guide, hud, result, notify };
}
