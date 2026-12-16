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
  hub: ['heroes', '点开英雄，选一位同行的旅伴。'],
  heroes: ['trial', '点免费试玩体验旅伴技能，退出后仍回到这里。'],
  guide: ['next', '翻页查看消耗与恢复、收集成长和公平竞逐。'],
  gear: ['bracer', '护臂可以减少伤害，买入后记得点穿戴。'],
  runes: ['socket', '点镶嵌就能生效。三枚同名同阶碎片可升一阶。'],
  talents: ['learn', '点亮星点解锁右侧分支。三棵树可以自由搭配。'],
  attributes: ['more', '切到扩展属性，看看佩戴符文带来的变化。'],
  tasks: ['sign', '每日签到领金币，完成委托后记得点领取。'],
  wheel: ['spin', '每天免费转一次。看图鉴可查概率和上限。'],
  odds: ['history', '点记录，回顾最近十二次转盘奖励。'],
  history: ['back', '免费和金币抽取的结果都会保留在这里。'],
  shop: ['preview', '先试听或预览，购买后到行囊装备。'],
  inventory: ['equip', '点装备让装扮生效，再点一次可恢复默认。'],
  profile: ['rename', '点改名设置称呼，旅人编号始终不变。'],
  tune: ['tint', '点色调切换描边。减少动态时会停用转场。'],
  records: ['share', '分享航线让朋友来挑战，不会分享你的存档。'],
  race: ['rival', '先和风影同场试滑。竞逐采用统一属性。'],
  rules: ['back', '两人共用相同路线，优先比谁顺利抵达。'],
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
    const { xmin, ymin, W, H, button, label, icon, star } = p;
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
    const title = captions[s.id],
      titleEnd = 87 + title.length * 32;
    label(title, 85, 33, 32, ink, 256, 'left');
    p.line(
      titleEnd,
      33,
      titleEnd + 70,
      33,
      p.grad(titleEnd, 0, titleEnd + 70, 0, gold, '#ffefa800'),
    );
    star(titleEnd + 19, 33, 7);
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
    p.panel(665, 13, 159, 40, 0.83, 20);
    icon(11, 690, 32, 42);
    label(w.balance, 758, 33, 22, ink, 98);
    if (!['room', 'invite'].includes(s.id))
      p.hit('coins', '金币 · 前往集市', 744, 33, 160, 62, () => s.id !== 'shop' && go('shop'));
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
      ? '正在送出信笺…'
      : spinning
        ? '星盘转动中…'
        : (flash?.message ?? tip?.text ?? s.note);
    if (text) {
      const guide = !busy && !spinning && !flash && tip;
      const x = guide ? 354 : 422;
      const width = guide ? 620 : Math.min(785, Math.max(280, Array.from(text).length * 20 + 76));
      p.panel(x - width / 2, 342, width, 42, 0.83, 21);
      label(text, x, 363, 19, flash ? light : ink, width - 35);
      if (guide) button('skip', '跳过提示', 748, 363, 137, () => {}, { height: 42, small: true });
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
