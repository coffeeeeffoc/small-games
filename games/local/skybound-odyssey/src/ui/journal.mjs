import { lessons } from './coaching.mjs';
import { levelOf, owns, refreshPeriods, transact, wearing } from '../progression.mjs';
import { painting, ink, gold, light } from './painting.mjs';
import { workshop } from './workshop.mjs';
import { market } from './market.mjs';
import { concourse } from './concourse.mjs';

const captions = {
  hub: '云上驿站',
  heroes: '英雄',
  gear: '装备',
  runes: '符文',
  talents: '天赋',
  attributes: '属性',
  guide: '成长指南',
  tasks: '委托簿',
  wheel: '星愿转盘',
  odds: '星愿图鉴',
  history: '星愿记录',
  shop: '云集市',
  inventory: '行囊',
  profile: '我的名片',
  tune: '操作与外观',
  race: '竞逐',
  rules: '竞逐规则',
  records: '旅途手记',
  ...concourse.titles,
};
const hints = {
  hub: ['heroes', '选择同行英雄'],
  heroes: ['trial', '免费体验技能，退出回到此页'],
  guide: ['next', '翻页查看更多规则'],
  gear: ['bracer', '护臂减伤，购买后需穿戴'],
  runes: ['socket', '镶嵌生效，3 枚同名同阶碎片可升阶'],
  talents: ['learn', '点亮星点解锁分支'],
  attributes: ['more', '查看扩展属性'],
  tasks: ['sign', '签到领金币，委托达成后领取'],
  wheel: ['spin', '每天免费转一次'],
  odds: ['history', '查看最近十二次奖励'],
  history: ['back', '记录含免费与付费抽取'],
  shop: ['preview', '购买前可试听、预览'],
  inventory: ['equip', '再点装备可恢复默认'],
  profile: ['rename', '改名不会改变旅人编号'],
  tune: ['tint', '切换控件色调，减弱动态时停用转场'],
  records: ['share', '邀请朋友挑战同一航线'],
  race: ['rival', '与风影练习公平竞逐'],
  rules: ['back', '优先比较谁先抵达终点'],
  ...concourse.hints,
};
export function createJournal(host) {
  const { prefs } = host;
  let stack = [],
    modal = null,
    pressed = '',
    flash = null,
    busy = false,
    spin = null;
  let hot = [],
    animAt = 0,
    preview = '',
    rev = 0;
  const page = () => stack[stack.length - 1];
  const now = () => host.now?.() ?? Date.now();
  const wallet = () => host.wallet ?? prefs.wallet;
  const style = () => wearing(wallet(), now());
  let current = [],
    offset = 0;
  const key = (id) => (host.playerId || 'local') + '/' + id;
  function step() {
    if (page()?.id === 'room') {
      const r = host.club?.seat;
      if (r?.status === 'waiting' && r.quickMatch) return 'queue';
      if (r && r.status !== 'waiting') return 'rematch';
    }
    return page()?.id;
  }
  function remember(action) {
    const keys = current
      .filter((lesson) => action === 'skip' || lesson.control.id === action)
      .map((lesson) => key(lesson.key));
    if (!keys.length) return;
    prefs.guides = [...prefs.guides, ...keys].slice(-1000);
    void host.save();
  }
  function changed(animate = false) {
    if (animate) animAt = host.time();
    rev++;
    host.change?.();
  }
  function notify(message, ms = 2300) {
    flash = message ? { message, end: host.time() + ms } : null;
    changed();
  }
  function go(id, data = {}) {
    if (!captions[id]) throw Error('Unknown journal page ' + id);
    flash = modal = null;
    preview = '';
    stack.push({ id, ...data });
    host.visit?.(id, page());
    changed(true);
  }
  function back() {
    if (modal) {
      modal = null;
      changed();
      return;
    }
    if (preview) {
      previewStyle('');
      return;
    }
    if (host.beforeBack?.(page()?.id)) return;
    flash = null;
    preview = '';
    stack.pop();
    if (!stack.length) {
      host.close();
      return;
    }
    host.visit?.(page().id, page());
    changed(true);
  }
  function open(id = 'hub', data = {}) {
    stack = [];
    go(id, data);
  }
  function confirm(title, detail, action, yes = '确认', icon = 13) {
    modal = { title, detail, action, yes, icon };
    changed();
  }
  async function run(fn) {
    if (busy) return;
    try {
      const pending = fn();
      if (pending?.then) {
        busy = true;
        changed();
        await pending;
      }
    } catch (e) {
      notify(e?.message || '暂时未能完成，稍后再试', 3800);
    } finally {
      busy = false;
      changed();
    }
  }
  function activate(id) {
    if (busy) return;
    const btn = hot.find((b) => b.id === id);
    if (!btn) return;
    pressed = '';
    if (preview && id === 'equip') preview = '';
    if (!modal) remember(id);
    if (!modal && id !== 'skip') flash = null;
    host.tap?.();
    return run(btn.act);
  }
  function hold(id) {
    if (pressed !== id) {
      pressed = id;
      changed();
    }
  }
  function set(key, value) {
    prefs[key] = value;
    host.update?.();
    changed();
    void host.save();
  }
  async function tx(action, id) {
    const msg = host.purchase
      ? await host.purchase(action, id)
      : transact(wallet(), action, id, now());
    const saved = host.purchase || (await host.save());
    host.update?.();
    const message = msg + (saved ? '' : ' · 仅本次有效');
    notify(message);
    return msg;
  }
  function buy(item, after) {
    const w = wallet();
    if (w.balance < item.price) {
      notify('还差 ' + (item.price - w.balance) + ' 金币，完成委托可获得');
      return;
    }
    const isGear = ['头盔', '护臂', '守护'].includes(item.slot);
    const expiration = item.days
      ? ' · 有效 ' + item.days + ' 天'
      : item.slot === '碎片'
        ? ' · 微光 ×2'
        : ' · 永久';
    confirm(
      '购入「' + item.name + '」',
      item.price +
        ' 金币' +
        expiration +
        (isGear ? ' · 仅单人旅历局' : '') +
        '\n购买后剩余 ' +
        (w.balance - item.price) +
        ' 金币',
      async () => {
        const result = await tx('purchase', item.id);
        if (owns(wallet(), item.id, now()) || result.startsWith('已购入')) after?.();
      },
      '确认购买',
      item.icon,
    );
  }
  function paginate(p, n, offsetX = 422, y = 297) {
    const s = page();
    const at = Math.min(s.index || 0, Math.max(0, n - 1));
    if (n <= 1) return 0;
    const flip = (i) => () => {
      s.index = (at + i + n) % n;
      changed(true);
    };
    p.button('prev', '上一页', offsetX - 122, y, 118, flip(-1), { small: true });
    p.label(at + 1 + ' / ' + n, offsetX, y, 19, gold);
    p.button('next', '下一页', offsetX + 122, y, 118, flip(1), { small: true });
    return at;
  }
  function previewStyle(id) {
    preview = preview === id ? '' : id;
    changed(true);
  }
  function wheel(index, msg) {
    const duration = prefs.reduced ? 0 : 2070;
    spin = { index, end: host.time() + duration, duration };
    flash = { message: msg, end: spin.end + 2800 };
    host.play?.('ring');
    changed();
  }
  const api = {
    open,
    go,
    back,
    notify,
    confirm,
    activate,
    hold,
    view,
    tx,
    set,
    host,
    prefs,
    wallet,
    buy,
    now,
    changed,
    run,
    paginate,
    previewStyle,
    wheel,
    page,
    style,
    get offset() {
      return offset;
    },
    get spin() {
      return spin;
    },
    get preview() {
      return preview;
    },
    get rev() {
      return rev;
    },
    get busy() {
      return busy;
    },
    get hot() {
      return hot;
    },
    get active() {
      return page()?.id;
    },
  };
  function view(c, art, metrics) {
    const at = host.time(),
      s = page();
    if (!s) return [];
    const w = wallet();
    if (!host.purchase) refreshPeriods(w, now());
    const equipped = style();
    const theme = ['night', 'jade'].includes(preview) ? preview : equipped.主题;
    const transition = preview === 'slide' || preview === 'dissolve' ? preview : equipped.转场;
    const p = painting(c, art, {
      ...metrics,
      tint: prefs.tint === 'gold' ? theme : prefs.tint,
      pressed,
      time: at,
      reduced: prefs.reduced,
    });
    const { xmin, ymin, W, H, button, label, icon } = p;
    p.backdrop(
      s.id === 'talents' ? 'night' : theme || (s.id === 'race' ? 'dusk' : 'skyport'),
      s.id === 'hub' ? 0.02 : 0.15,
    );
    c.save();
    offset = 0;
    if (!modal && prefs.transitions && !prefs.reduced && transition && animAt) {
      const f = Math.max(0, Math.min(1, (at - animAt) / 300));
      if (transition === 'slide') {
        const dx = 96 * (1 - f) ** 3;
        c.translate(dx, 0);
        offset = dx * p.unit;
      }
      c.globalAlpha = 0.15 + 0.85 * f;
    }
    p.back(back);
    label(captions[s.id], 85, 33, 29, ink, p.headerX(341) - 85, 'left');
    if (s.id === 'hub') {
      button(
        'profile',
        'Lv.' + levelOf(w) + '  ' + (host.nickname || prefs.nickname),
        498,
        33,
        231,
        () => go('profile'),
        { small: true, icon: 0 },
      );
    }
    p.panel(p.headerX(665), 13, 159 * p.fit, 40, 0.83, 20);
    icon(11, p.headerX(690), 32, 42 * p.fit);
    label(w.balance, p.headerX(758), 33, 22, ink, 98 * p.fit);
    if (!['room', 'invite'].includes(s.id))
      p.hit(
        'coins',
        '金币 · 前往集市',
        p.headerX(744),
        33,
        160 * p.fit,
        62,
        () => s.id !== 'shop' && go('shop'),
      );
    const draw = workshop[s.id] ?? market[s.id] ?? concourse[s.id];
    draw(p, api, s, w, at);
    if (flash && at >= flash.end) flash = null;
    const spinning = spin?.end > at && s.id === 'wheel';
    const stage = step();
    current =
      modal || busy || spinning || flash || preview
        ? []
        : lessons(s, stage, hints[stage], p.hot, host.club).filter(
            (l) => !prefs.guides.includes(key(l.key)),
          );
    const tip = current[0];
    if (tip) p.glint(tip.control);
    const text = busy
      ? '处理中…'
      : spinning
        ? '星盘转动中…'
        : (flash?.message ?? tip?.text ?? s.note);
    if (text) {
      const guide = !busy && !spinning && !flash && tip;
      const width = Math.min(guide ? 610 : 782, Math.max(148, Array.from(text).length * 18 + 38));
      const x = guide ? 355 : 422;
      if (guide || busy || spinning || flash) p.panel(x - width / 2, 344, width, 38, 0.9, 19);
      label(text, x, 363, 17, flash ? light : ink, width - 24);
      if (guide)
        button('skip', '跳过', x + width / 2 + 64, 363, 96, () => {}, {
          height: 38,
          small: true,
          aria: '跳过提示',
        });
    }
    c.restore();
    if (modal) {
      p.hot.length = 0;
      c.fillStyle = '#051029b3';
      c.fillRect(xmin, ymin, W, H);
      p.panel(159, 73, 526, 250, 0.98, 24);
      icon(modal.icon, 214, 121, 78, true);
      label(modal.title, 453, 120, 27, ink, 360);
      p.rule(422, 154, 369);
      p.wrap(modal.detail, 422, 181, 20, 457, 3, gold, 'center');
      button('cancel', '取消', 311, 276, 174, back);
      button(
        'confirm',
        modal.yes,
        533,
        276,
        192,
        () => {
          const fn = modal.action;
          modal = null;
          return fn();
        },
        { primary: true },
      );
    }
    hot = p.hot;
    return hot;
  }
  return api;
}
