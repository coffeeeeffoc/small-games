import { sys } from 'cc';
import { LessonPanel } from './LessonPanel';
import { GUIDE_KEY, SETTINGS_KEY } from './GardenArchive';
import type { BulletGarden } from './BulletGarden';
import { CREAM, GOLD, GREEN } from './GardenView';
import {
  LEVELS,
  WEATHER,
  LEVEL_ORDER,
  ENEMIES,
  SKILLS,
  BOONS,
  UPGRADES,
  WEAPONS,
  PERMANENT_UPGRADES,
  SAVE_KEY,
  levelFromXp,
  isLevelUnlocked,
  upgradeCost,
  purchaseUpgrade,
  GOOD,
  GOODS,
  GROUPS,
  NAMES,
  PRIZES,
  SPIN_PRICE,
  nickname,
  tasks,
  claim,
  refresh,
  dayIndex,
  dayLabel,
  spin,
  equip,
  purchaseGood,
  TRAINERS,
  COURSES,
  courseForDay,
  readTicket,
} from './generated/core.js';

type Entry = [id: string, label: string, disabled?: boolean];
type Card = [id: string, title: string, description: string, icon: string, disabled?: boolean];
type Action = [id: string, label: string, primary?: boolean, disabled?: boolean];
const hints: Record<string, string> = {
  levels: '点亮起的关卡，再点出发',
  camp: '点能力查看下一级的效果',
  growth: '确认后下次出发变强',
  catalog: '翻页查看解锁条件',
  profile: '点编辑昵称，组合两个词',
  rename: '两边翻词，选好后保存',
  records: '使用补给不计最佳纪录',
  'task-day': '冒险结算后更新进度',
  'task-week': '冒险结算后更新进度',
  'task-all': '通关后回来领成长奖励',
  wheel: '点奖池查看每格概率',
  'spin-confirm': '确认前先看花费和余额',
  history: '可查看最近十二次结果',
  shop: '点装扮免费试穿',
  bag: '点已拥有的装扮来切换',
  preview: '试穿免费，已拥有的可直接换上',
  checkout: '确认前核对装扮和余额',
  contest: '选一种 30 秒挑战',
  ai: '选择场地和电脑难度',
  pass: '两位园丁轮流用同一台设备',
  daily: '每天都能刷新本机最佳',
  paused: '继续或打开设置查看操作',
  failed: '结算后可重试本关',
  result: '下次出发保留营地强化',
  upgrade: '点一张卡，立刻获得能力',
  reward: '看完才发放，取消不扣次数',
  settings: '翻页设置惯用手和动效',
  handoff: '换人后再点出发',
  letter: '自己先玩一局，或输入朋友的花签',
  ticket: '输入八位数字，与朋友比击退数',
};
const growthArt: Record<string, string> = {
  attack: 'contest',
  fireRate: 'bolt',
  health: 'heart',
  armor: 'armour',
  seedMastery: 'sunflower',
  pet: 'pet',
  weaponDamage: 'bloomturret',
  weaponRate: 'stormreed',
  weaponPierce: 'ice',
};
const groups = Object.keys(GROUPS);
const modes: Record<string, string> = {
  ai: '园丁对练',
  pass: '同机双人',
  daily: '每日挑战',
  letter: '花签约战',
};
const help: Card[] = [
  [
    '',
    '守护庭院',
    '按住屏幕滑动，方向盘跟手移动，松手停下。花枪自动瞄准，时间到后清理余敌。',
    'map',
  ],
  ['', '闪避危险', '红圈是落点，箭头标出冲撞方向。按闪电向当前方向冲刺，短暂免伤。', 'bolt'],
  ['', '战斗成长', '击退敌人积攒经验，选一种强化。植物会自动生长，战斗结束后重选。', 'sunflower'],
  [
    '',
    '拖放技能',
    '守园人 2 级解锁。点技能看用法，充满后按住图标，拖进战场松手释放，拖回取消。',
    'potion',
  ],
  ['', '营地强化', '用冒险和任务获得的金币升级，下一局冒险生效。图鉴可以查能力。', 'camp'],
  [
    '',
    '任务',
    '冒险结算后更新进度。点「领取」收下金币。每日和每周任务记得在刷新前领取。',
    'quests',
  ],
  ['', '幸运花盘', '每日首转免费，额外两次消耗金币。奖池和最近十二次结果都能查看。', 'wheel'],
  ['', '试穿搭配', '先预览再购买。背包可以随时换战场、弹道和头像，属性保持相同。', 'bag'],
  [
    '',
    '花签约战',
    '选地图先打一局，把八位花签告诉朋友。收到花签的园丁可以用相同条件比击退数。',
    'map',
  ],
  [
    '',
    '限时挑战',
    '和电脑对练、与身边朋友轮流玩或比今日纪录。统一装备，按击退、时间、生命排名。',
    'contest',
  ],
  [
    '',
    '守园手记',
    '点击首页名片可改昵称、查看纪录。通关得一星，剩余六成生命再得一星，无伤满星。',
    'prize',
  ],
  [
    '',
    '花露补给',
    '支持时可自愿看完视频恢复生命或复苏，每项每局一次。使用后不计最佳纪录。',
    'heart',
  ],
  [
    '',
    '本机存档',
    '存档保存在当前设备。清理应用数据会丢失进度。设置里可以切换惯用手和动效。',
    'book',
  ],
];
const clockText = (a: any) =>
  a.kills + ' 击退  ·  ' + (a.time / 1000).toFixed(1) + ' 秒  ·  ' + a.hp + '% 生命';
const costText = (n: number) => n + ' 金币';

/** One navigation owner for the native Creator menus and their touch targets. */
export class GardenPages {
  constructor(private app: BulletGarden) {}
  get u() {
    return this.app.ui;
  }
  get s() {
    return this.app.session;
  }
  get p() {
    return this.s.profile;
  }
  get j() {
    return this.p.journal;
  }
  get cx() {
    return (this.u.w + this.u.left - this.u.right) / 2;
  }
  get w() {
    return Math.min(800, this.u.w - this.u.left - this.u.right - 8);
  }
  get foot() {
    return this.u.h - this.u.bottom - 7;
  }
  get top() {
    return this.u.top + 63;
  }
  get wide() {
    return this.u.landscape && this.w >= 526;
  }
  history: { screen: string; page: number }[] = [];
  practicePanel = new LessonPanel();
  group = 'scene';
  scope = 'day';
  mode = 'ai';
  code = '';
  tier = 1;
  course = 0;
  name = [0, 0];
  item = '';
  reward = '';
  request?: { day: number; index: number; price: number };
  prize?: { prize: number; slot: number; price: number };
  startSpin = -10;
  spinFrom = 0;
  spinning = false;
  lastPage = 0;
  get level() {
    return levelFromXp(this.p.xp).level;
  }
  save() {
    this.app.write(SAVE_KEY, this.p);
  }
  open(screen: string, page = 0) {
    this.history.push({ screen: this.s.screen, page: this.app.page });
    this.app.page = page;
    this.app.navigate(screen);
  }
  back() {
    if (this.s.screen === 'lesson') this.practicePanel.lesson = undefined;
    const prev = this.history.pop();
    if (!prev || prev.screen === 'home') {
      this.home();
      return;
    }
    this.app.page = prev.page;
    this.app.navigate(prev.screen);
  }
  home() {
    this.history = [];
    this.app.practice = false;
    this.app.page = 0;
    this.app.clearInput();
    this.s.home();
    this.app.dirty = true;
  }
  get hint() {
    const key =
      this.s.screen === 'prepare'
        ? this.mode
        : this.s.screen === 'quests'
          ? 'task-' + this.scope
          : this.s.screen;
    return hints[key] && !this.app.guided(key) && !this.spinning && !this.s.pending ? key : '';
  }
  get header() {
    const left = this.cx - this.w / 2;
    const w = Math.min(this.w, this.u.headerRight - left);
    return { w, cx: left + w / 2 };
  }
  title(title: string, back = true, hintText?: string) {
    const u = this.u,
      { cx, w } = this.header,
      y = u.top + 25;
    u.panel(cx - w / 2, y - 25, w, 50, false, 26);
    if (back) u.badge('back', '返回', 'back', cx - w / 2 + 26, y, 22, !!this.s.pending);
    if (this.hint && !this.app.message) {
      u.heading(title, cx, y - 10, 18, w - 115);
      u.heading(hintText ?? hints[this.hint], cx, y + 11, 13, w - 110, GOLD);
      u.target('skip-hint', '关闭此提示', cx + w / 2 - 27, y, 46, 44);
      u.heading('知道了', cx + w / 2 - 30, y, 13, 45, GOLD);
    } else if (!this.app.message) u.heading(title, cx, y, Math.min(23, w / 13), w - 104);
  }
  notice(text: string, y = this.top + 17, x = this.cx, w = this.w, h = 36) {
    const u = this.u;
    u.box(u.ui, x - w / 2, y - h / 2, w, h, '#043d49', 14, 240);
    u.text(text, x, y, 15, CREAM, w - 14, h - 4);
  }
  row(items: Entry[], y: number, active = '', w = this.w, cx = this.cx) {
    const gap = 9,
      bw = (w - gap * (items.length - 1)) / items.length;
    items.forEach(([id, label, disabled], i) =>
      this.u.button(
        id,
        label,
        cx + (i - (items.length - 1) / 2) * (bw + gap),
        y,
        bw,
        44,
        id === active,
        disabled,
        '',
        16,
      ),
    );
  }
  pager(max: number, y: number) {
    const { cx, u } = this,
      gap = Math.min(118, this.w / 2 - 42);
    const page = this.app.page;
    u.button('prev', '上页', cx - gap, y, 78, 44, false, page === 0, '', 16);
    this.notice(page + 1 + ' / ' + max, y, cx, 72, 32);
    u.button('more', '下页', cx + gap, y, 78, 44, false, page + 1 >= max, '', 16);
  }
  list(
    cards: Card[],
    note: string,
    footer: Entry[] = [],
    tabs: Entry[] = [],
    active = '',
    maxRows = 4,
  ) {
    const { u, w, cx, foot } = this;
    let top = this.top,
      bottom = foot;
    if (note) {
      this.notice(note);
      top += 46;
    }
    if (tabs.length) {
      this.row(tabs, top + 22, active);
      top += 56;
    }
    if (footer.length) {
      this.row(footer, foot - 22);
      bottom -= 56;
    }
    const columns = this.wide ? 2 : 1,
      cell = (w + 10) / columns - 10;
    const count = Math.ceil(cards.length / columns);
    const paginate = count > Math.min(maxRows, Math.floor((bottom - top + 9) / 74));
    if (paginate) bottom -= 56;
    const n = Math.max(1, Math.min(maxRows, Math.floor((bottom - top + 9) / 74)));
    const pages = Math.max(1, Math.ceil(count / n));
    this.lastPage = pages - 1;
    const page = (this.app.page = Math.min(this.app.page, pages - 1));
    if (pages > 1) this.pager(pages, foot - 22 - (footer.length ? 56 : 0));
    const stride = Math.min(114, (bottom - top + 9) / Math.min(n, Math.max(1, count)));
    if (!cards.length) {
      this.notice('暂时还没有记录', top + 32);
      return;
    }
    cards
      .slice(page * n * columns, (page + 1) * n * columns)
      .forEach(([id, title, desc, pic, disabled], i) => {
        const x = cx - w / 2 + (i % columns) * (cell + 10);
        u.card(
          id,
          title,
          desc,
          pic,
          x,
          top + Math.floor(i / columns) * stride,
          cell,
          stride - 9,
          disabled,
        );
      });
  }
  // In portrait the illustration contracts first, leaving all touch rows within the safe area.
  story(pose: string, note: string, actions: Action[], subtitle = '', fine = '') {
    const { u, w, cx, foot, top } = this;
    const side = this.wide,
      bw = Math.min(side ? w * 0.57 : w - 10, 354),
      x = side ? cx + w * 0.205 : cx;
    const gap = Math.max(
      51,
      Math.min(65, (foot - top - 45 - (subtitle ? 30 : 0) - (fine ? 23 : 0)) / actions.length),
    );
    const nh = note.includes('\n') ? 58 : 40;
    const block = gap * actions.length + nh + 10 + (subtitle ? 30 : 0) + (fine ? 23 : 0);
    const space = Math.max(0, foot - top - block);
    const ih = side
      ? Math.min(foot - top - 20, w * 0.37)
      : Math.min(space - 9, u.h * 0.335, w * 0.77);
    const ix = side ? cx - w * 0.3 : cx,
      iy = side ? (top + foot) / 2 : top + Math.max(ih, 0) / 2 + 2;
    if (ih >= 44) {
      if (pose === 'wheel') this.flower(ix, iy, ih);
      else if (pose === 'preview') this.previewImage(ix, iy, ih);
      else u.decal(pose, ix, iy, ih);
    }
    let y = top + (side ? space / 2 : Math.min(space, Math.max(0, ih) + 9));
    if (subtitle) {
      u.box(u.ui, x - bw / 2, y, bw, 30, GREEN, 12, 235);
      u.heading(subtitle, x, y + 15, 18, bw - 8, GOLD);
      y += 30;
    }
    this.notice(note, y + nh / 2, x, bw, nh);
    y += nh + 10;
    if (fine) {
      this.notice(fine, y + 5, x, bw, 24);
      y += 23;
    }
    actions.forEach(([id, label, primary, disabled], i) => {
      if (id === 'settings' && this.s.screen === 'paused') {
        this.row(
          [
            ['settings', '设置与操作'],
            ['lesson:walk', '演练场'],
          ],
          y + i * gap + (gap - 9) / 2,
          '',
          bw,
          x,
        );
        return;
      }
      this.u.button(
        id === 'back' ? 'dismiss' : id,
        label,
        x,
        y + i * gap + (gap - 9) / 2,
        bw,
        Math.max(44, gap - 9),
        primary,
        disabled || (!!this.s.pending && id !== 'cancel-ad') || this.spinning,
        '',
        primary ? 21 : 18,
      );
    });
  }
  lobby() {
    const { u, p, j, foot } = this;
    const split = u.landscape,
      left = split ? Math.min(u.w * 0.46, u.h * 0.64) + 5 : u.left;
    const w = Math.min(510, u.w - left - u.right - 6),
      x = split ? u.w - u.right - w / 2 - 3 : this.cx;
    const xx = x - w / 2,
      y = u.top + 24;
    const header = Math.min(w, u.headerRight - xx);
    const splitMenu = header < 204 && u.menuRight <= xx + w - 91;
    const controlsEnd = xx + (splitMenu ? w : header);
    // Two 44px targets still fit with a 3px gap beside a centered menu on a 320px screen.
    const tight = splitMenu && controlsEnd - u.menuRight < 100;
    const radius = tight ? 22 : 23;
    const profile = splitMenu ? 48 : Math.min(header * 0.315, Math.max(48, header - 174)),
      cw = header - profile - (splitMenu ? 8 : 116);
    u.button(
      'profile',
      'Lv.' + this.level,
      xx + profile / 2,
      y,
      profile,
      46,
      false,
      false,
      profile < 64 ? '' : GOOD[j.equipped.portrait].sprite,
      16,
    );
    const coinX = xx + profile + 8 + cw / 2;
    u.panel(coinX - cw / 2, y - 20, cw, 40, false, 22);
    if (cw >= 55) u.decal('coin', coinX - cw / 2 + 18, y, 28);
    u.heading(String(p.coins), coinX + (cw >= 55 ? 13 : 0), y, 17, cw - (cw >= 55 ? 32 : 4));
    u.badge('help', '守园手册', 'book', controlsEnd - (tight ? 69 : 77), y, radius);
    u.badge('settings', '设置', 'gear', controlsEnd - radius, y, radius);
    const compact = u.h < 570,
      navH = compact ? 61 : Math.min(85, Math.round(u.h * 0.1));
    const h = compact ? 46 : 56,
      gap = compact ? 9 : 15,
      navY = foot - navH / 2 - 2;
    const mid = navY - navH / 2 - gap - h / 2,
      base = mid - h - gap - 3;
    if (!split) u.box(u.ui, 0, base - h / 2 - 14, u.w, u.h - base + h / 2 + 14, '#002733', 26, 95);
    // Leave the chapter art and all action targets unobscured in either orientation.
    const ratingY = split ? foot - 17 : base - h / 2 - 35;
    const ratingX = u.left + 27;
    u.box(u.ui, ratingX - 22, ratingY - 15, 44, 30, '#fff2c8', 8);
    u.box(u.ui, ratingX - 20, ratingY - 13, 40, 26, '#076876', 6);
    u.heading('12+', ratingX, ratingY, 17, 39);
    const mainWidth = Math.min(w - 20, 326);
    u.button(
      'start',
      p.completed.length || p.settledRuns.length ? '继续冒险' : '开始冒险',
      x,
      base,
      mainWidth,
      h + 6,
      true,
      false,
      '',
      compact ? 22 : 25,
    );
    const half = (w - 12) / 2;
    u.button('levels', '花园旅程', xx + half / 2, mid, half, h, false, false, 'map', 17);
    u.button('contest', '花枪挑战', xx + w - half / 2, mid, half, h, false, false, 'contest', 17);
    const cell = (w - 4 * 8) / 5;
    const available = tasks(p).some((t) => t.available);
    ['camp', 'quests', 'wheel', 'shop', 'bag'].forEach((id, i) => {
      const label = ['营地', '任务', '花盘', '小铺', '背包'][i];
      const bx = xx + cell / 2 + (cell + 8) * i,
        d = u.target(id, label, bx, navY, cell, navH);
      const by = navY + d;
      u.pill(bx, by, cell, navH, false, false, d, 16);
      u.decal(id, bx, by - 10, Math.min(cell - 5, navH - 21, 54));
      u.heading(label, bx, by + navH / 2 - 15, 15, cell - 4);
      if ((id === 'quests' && available) || (id === 'wheel' && !j.spins)) {
        u.rewardDot(bx + cell / 2 - 6, by - navH / 2 + 5);
      }
    });
    if (this.app.dev())
      u.button('developer', '开发试玩', xx + w - 48, y + 57, 95, 44, false, false, '', 15);
  }
  levels() {
    const { u, p, j, cx, w, foot, top, app } = this;
    this.title(app.practice ? '开发试玩' : '花园旅程');
    const y = foot - 42;
    this.lastPage = Math.ceil(LEVEL_ORDER.length / 5) - 1;
    const start = app.page * 5;
    const points = [
      [0.24, 0],
      [0.68, 0.15],
      [0.23, 0.42],
      [0.69, 0.67],
      [0.27, 1],
    ];
    const pts = LEVEL_ORDER.slice(start, start + 5).map((id, i) => {
      const [a, b] = points[i],
        low = y - 136;
      const x = cx + w * ((u.landscape ? (i + 0.5) / 5 : a) - 0.5);
      const cy = u.landscape
        ? (top + low + 26) / 2 + (i % 2 ? 10 : -5)
        : top + 26 + b * (low - top - 26);
      return { id, x, cy };
    });
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i];
      for (let n = 1; n < 15; n++)
        u.circle(
          u.ui,
          a.x + ((b.x - a.x) * n) / 15,
          a.cy + ((b.cy - a.cy) * n) / 15,
          2.3,
          '#fff4b1',
          245,
        );
    }
    pts.forEach(({ id, x, cy }, i) =>
      u.levelNode(
        id,
        start + i + 1,
        x,
        cy,
        app.selected === id,
        !app.practice && !isLevelUnlocked(p, id),
        p.completed.includes(id),
      ),
    );
    this.pager(this.lastPage + 1, y - 76);
    const l = LEVELS[app.selected],
      best = j.best[app.selected];
    u.panel(cx - w / 2, y - 40, w, 80, true);
    const t = cx - 51;
    u.heading(l.order + '  ' + l.name, t, y - 17, 19, w - 122, GREEN);
    const detail = app.practice
      ? '试玩不结算奖励'
      : best
        ? '最佳 ' + best.kills + ' 击退 · ' + best.stars + ' 星'
        : '守住 ' + l.duration + ' 秒后清场';
    u.text(detail, t, y + 13, 14, GREEN, w - 118, 30);
    u.button('depart', '出发', cx + w / 2 - 57, y, 90, 49, true);
  }
  camp() {
    const { app, p, s } = this;
    if (s.screen === 'camp') {
      this.title('守园营地');
      const cards: Card[] = PERMANENT_UPGRADES.map((g) => {
        const rank = p.upgrades[g.id],
          cost = upgradeCost(p, g.id),
          locked = g.unlockLevel > this.level;
        const price = locked
          ? 'Lv.' + g.unlockLevel + ' 解锁'
          : cost === null
            ? '已满级'
            : costText(cost);
        return [
          'buy:' + g.id,
          g.name + '  Lv.' + rank + '   ·   ' + price,
          g.description,
          locked ? 'lock' : growthArt[g.id],
          locked || cost === null,
        ];
      });
      this.list(cards, '下次出发生效  ·  持有 ' + costText(p.coins), [
        ['plants', '植物图鉴'],
        ['weapons', '武器技能'],
        ['foes', '怪物志'],
      ]);
    } else if (s.screen === 'growth') {
      const g = PERMANENT_UPGRADES.find((x) => x.id === this.item),
        cost = upgradeCost(p, g.id)!,
        rank = p.upgrades[g.id];
      this.title(g.name);
      this.story(
        growthArt[g.id],
        g.description + '\n持有 ' + costText(p.coins) + '  ·  本次 ' + costText(cost),
        [
          [
            'grow',
            cost > p.coins ? '还差 ' + costText(cost - p.coins) : '确认强化',
            true,
            cost > p.coins,
          ],
          ['back', '返回营地'],
        ],
        'Lv.' + rank + '   →   Lv.' + (rank + 1) + '   /   ' + g.maxRank,
      );
    } else {
      const plants = app.catalog === 'plants',
        foes = app.catalog === 'foes';
      this.title(plants ? '植物图鉴' : foes ? '怪物志' : '武器与技能');
      const list = plants
        ? Object.values(BOONS)
        : foes
          ? Object.values(ENEMIES)
          : [...Object.values(SKILLS), ...WEAPONS];
      const entries: Card[] = list.map((g: any) => {
        if (foes)
          return [
            '',
            g.name + ' · 第 ' + g.unlockStage + ' 关起',
            '基础生命 ' + g.hp + '  ·  移速 ' + g.speed + '  ·  伤害 ' + g.damage,
            g.id,
          ];
        const text =
          g.unlockPlayerLevel > this.level ? '  ·  Lv.' + g.unlockPlayerLevel + ' 解锁' : '';
        return [
          !plants && SKILLS[g.id] ? 'lesson:' + g.id : '',
          g.name + text,
          g.description,
          plants ? g.kind : SKILLS[g.id] ? g.id : g.category === 'weapon' ? g.id : 'bolt',
        ];
      });
      this.list(
        entries,
        plants
          ? '选择植物赐福后，战场会自动长出植物'
          : foes
            ? '留意冲撞箭头和地面红圈'
            : '点技能免费演练，不影响冒险进度',
        [],
        [],
        '',
        4,
      );
    }
  }
  quests() {
    const { p, u, w, cx, top, foot } = this;
    const all = tasks(p),
      visible = all.filter((t) => t.scope === this.scope);
    this.title(
      '任务',
      true,
      visible.some((t) => t.available)
        ? '点「领取」收下金币'
        : visible.every((t) => t.claimed)
          ? '本组奖励已全部领取'
          : undefined,
    );
    const note =
      this.scope === 'day'
        ? '每天零点刷新，未领失效（北京时间）'
        : this.scope === 'week'
          ? '周一零点刷新，未领失效（北京时间）'
          : '每项成长奖励只能领一次';
    const compact = foot - top < 332;
    const inlineWheel = compact && !this.wide;
    const tabs: Entry[] = [
      ['task:day', '每日'],
      ['task:week', '每周'],
      ['task:all', '成长'],
    ];
    if (inlineWheel) tabs.push(['wheel', '花盘']);
    const y = top + (compact ? 22 : 68);
    this.row(tabs, y, 'task:' + this.scope);
    for (const [id] of tabs) {
      if (!all.some((t) => t.available && id === 'task:' + t.scope)) continue;
      const { rect } = u.controls.find((b) => b.id === id)!;
      u.rewardDot(rect.x + rect.w - 10, rect.y + 6);
    }
    if (inlineWheel) {
      this.notice(note, foot - 12, cx, w, 24);
    } else if (compact) {
      this.notice(note, foot - 22, cx - 61, w - 122, 44);
      u.button('wheel', '去幸运花盘', cx + w / 2 - 56, foot - 22, 112, 44, false, false, '', 15);
    } else {
      this.notice(note);
      this.row([['wheel', '去幸运花盘']], foot - 22);
    }
    const columns = this.wide ? 2 : 1,
      rows = Math.ceil(visible.length / columns);
    const start = y + (inlineWheel ? 30 : 34),
      cell = (w + 10) / columns - 10;
    const stride = Math.min(114, (foot - (inlineWheel ? 22 : 46) - start) / rows);
    visible.forEach((t, i) =>
      u.taskCard(
        t,
        cx - w / 2 + (i % columns) * (cell + 10),
        start + Math.floor(i / columns) * stride,
        cell,
        stride - (inlineWheel ? 5 : 8),
      ),
    );
  }
  profile() {
    const { u, j, s, p, foot, cx, w } = this;
    if (s.screen === 'profile') {
      this.title('守园手记');
      const lv = levelFromXp(p.xp);
      this.story(
        'happy',
        '本机编号 ' +
          j.number +
          '  ·  经验 ' +
          lv.earned +
          '/' +
          lv.required +
          '\n已通关 ' +
          p.completed.length +
          ' / 14  ·  ' +
          costText(p.coins),
        [
          ['rename', '编辑昵称', true],
          ['records', '个人纪录'],
          ['bag', '我的背包'],
        ],
        nickname(j) + '   Lv.' + lv.level,
      );
    } else if (s.screen === 'rename') {
      this.title('编辑昵称');
      const room = foot - this.top - 236;
      const art = Math.min(w * 0.66, u.h * 0.3, room);
      if (art >= 84) u.decal('happy', cx, this.top + art / 2 + 3, art);
      const yy = this.top + (art >= 84 ? art + 51 : Math.min(75, (foot - this.top - 165) / 2));
      const who = nickname({ name: this.name });
      this.notice('本机昵称   ' + who, yy - 22);
      this.name.forEach((n, i) => {
        const bx = Math.min(w / 2 - 40, 128);
        u.button(
          'name:' + i + ':-1',
          '上一词',
          cx - bx,
          yy + 30 + i * 56,
          76,
          44,
          false,
          false,
          '',
          16,
        );
        u.button(
          'name:' + i + ':1',
          '下一词',
          cx + bx,
          yy + 30 + i * 56,
          76,
          44,
          false,
          false,
          '',
          16,
        );
        u.box(u.ui, cx - 40, yy + 10 + i * 56, 80, 40, GREEN, 15);
        u.heading(NAMES[i][n], cx, yy + 30 + i * 56, 17, 74);
      });
      u.button(
        'save-name',
        '保存昵称',
        cx,
        Math.min(foot - 25, yy + 150),
        Math.min(w, 294),
        48,
        true,
      );
    } else {
      this.title('个人纪录');
      const cards: Card[] = [
        [
          '',
          '累计冒险  ·  ' + j.all.games + ' 局',
          '守护成功 ' + j.all.wins + ' 次  ·  击退 ' + j.all.kills + ' 只',
          'map',
        ],
        [
          '',
          '园丁对练  ·  ' + j.duels + ' 局',
          '胜利 ' + j.wins + ' 次  ·  每日最佳 ' + (j.daily?.kills ?? '—') + ' 击退',
          'contest',
        ],
      ];
      for (const id of LEVEL_ORDER) {
        const b = j.best[id];
        if (b)
          cards.push([
            '',
            LEVELS[id].name + '  ·  ' + b.stars + ' 星',
            '最快 ' +
              (b.time / 1000).toFixed(1) +
              ' 秒  ·  最多 ' +
              b.kills +
              ' 击退  ·  最高生命 ' +
              b.hp +
              '%',
            'prize',
          ]);
      }
      this.list(cards, '本机统计  ·  使用补给不计关卡最佳');
    }
  }
  shop() {
    const { p, s, j } = this;
    const bag = s.screen === 'bag';
    if (s.screen === 'checkout') {
      const g = GOOD[this.item];
      this.title('确认购买');
      this.story(
        'happy',
        '永久' +
          GROUPS[g.group] +
          '  ·  购买后自动换上\n余额 ' +
          p.coins +
          ' → ' +
          costText(p.coins - g.price),
        [
          ['confirm-purchase', '确认花费 ' + costText(g.price), true],
          ['back', '返回预览'],
        ],
        g.name,
      );
      return;
    }
    if (s.screen === 'preview') {
      const g = GOOD[this.item],
        owned = j.owned.includes(g.id),
        using = j.equipped[g.group] === g.id;
      this.title(g.name);
      this.story(
        'preview',
        GROUPS[g.group] + '装扮  ·  永久有效  ·  属性不变\n持有 ' + costText(p.coins),
        [
          [
            owned ? 'equip' : 'purchase',
            using
              ? '使用中'
              : owned
                ? '换上这款'
                : p.coins < g.price
                  ? '还差 ' + costText(g.price - p.coins)
                  : '购买 · ' + costText(g.price),
            true,
            using || (!owned && p.coins < g.price),
          ],
          ['back', '返回列表'],
        ],
      );
      return;
    }
    this.title(bag ? '我的背包' : '花房小铺');
    const cards: Card[] = GOODS.filter(
      (g) => g.group === this.group && (!bag || j.owned.includes(g.id)),
    ).map((g) => {
      const status =
        j.equipped[g.group] === g.id
          ? '使用中'
          : j.owned.includes(g.id)
            ? '已拥有'
            : costText(g.price);
      return [
        'item:' + g.id,
        g.name,
        status + '   ·   点此预览',
        g.sprite ??
          (g.group === 'scene'
            ? g.id
            : g.id === 'ocean'
              ? 'ice'
              : g.id === 'orchid'
                ? 'stormreed'
                : 'bolt'),
      ];
    });
    this.list(
      cards,
      bag ? '点击装扮切换，永久保留' : '只改变外观  ·  持有 ' + costText(p.coins),
      [bag ? ['shop', '查看小铺'] : ['bag', '我的背包']],
      groups.map((g) => ['group:' + g, GROUPS[g]]),
      'group:' + this.group,
    );
  }
  previewImage(x: number, y: number, h: number) {
    const { u, j } = this,
      g = GOOD[this.item],
      equipped = { ...j.equipped, [g.group]: g.id };
    if (g.group === 'portrait') {
      u.decal(g.sprite, x, y, h * 0.9);
      return;
    }
    const w = h * 0.8;
    u.panel(x - w / 2 - 4, y - h / 2 - 3, w + 8, h + 6, false, 5);
    u.decal(equipped.scene, x, y, w, h);
    u.decal('hero', x - w * 0.25, y + h * 0.09, w * 0.4);
    u.decal('sprout', x + w * 0.27, y - h * 0.06, w * 0.29);
    const shot = GOOD[equipped.trail];
    // Render the same trail colors as the live scene in a native preview inset.
    for (let i = 0; i < 3; i++) {
      const xx = x + w * (i * 0.105 - 0.055),
        yy = y + h * (0.067 - i * 0.034);
      u.line(u.glints, xx - w * 0.09, yy + h * 0.03, xx, yy, shot.color, 3);
      u.circle(u.glints, xx, yy, w * 0.028, shot.color);
      u.circle(u.glints, xx, yy, w * 0.017, shot.spark);
    }
  }
  flower(x: number, y: number, h: number) {
    const { u } = this;
    // The enamel dial and pointer stay fixed. The eight numbered petals rotate
    // beneath the pointer and decelerate to the slot already saved by spin().
    const end = this.prize?.slot ?? 0;
    const t = this.spinning ? Math.min(1, (this.app.clock - this.startSpin) / 1.9) : 1;
    const travel = 3 * PRIZES.length + end - this.spinFrom;
    const position = end - travel * (1 - t) ** 3;
    const turn = (2 * Math.PI) / PRIZES.length;
    const cx = x + h * 0.024,
      cy = y - h * 0.048;
    const radius = h * 0.222,
      b = h * 0.073;
    u.decal('wheel', x, y, h);
    PRIZES.forEach((n, i) => {
      const a = (i - position) * turn - Math.PI / 2;
      const xx = cx + Math.cos(a) * radius,
        yy = cy + Math.sin(a) * radius;
      const lit = !!this.prize && !this.spinning && i === end;
      if (lit) u.circle(u.glints, xx, yy, b * 1.25, '#fff9b7', 204);
      u.circle(u.glints, xx, yy + 1.8, b, '#69300f', 175);
      u.circle(u.glints, xx, yy, b, lit ? '#ffdc5b' : '#fff4cf');
      u.circle(u.glints, xx, yy, b, lit ? '#ff7918' : '#ac5a28', 255, lit ? 2.5 : 1);
      u.heading(String(n), xx, yy, Math.min(20, b * 1.07), b * 1.86, lit ? '#792d06' : GREEN);
    });
  }
  wheel() {
    const { p, s, j, prize } = this;
    if (s.screen === 'history') {
      this.title('奖池与记录');
      const cards: Card[] = [
        [
          '',
          '每格 12.5%  ·  随机抽取',
          '10 金币 50% · 20 金币 25%\n40 金币 12.5% · 80 金币 12.5%',
          'wheel',
        ],
      ];
      j.history.forEach((x: any) =>
        cards.push([
          '',
          dayLabel(x.day) + '   +' + costText(x.prize),
          x.paid ? '额外转动，花费 ' + costText(SPIN_PRICE) : '每日免费',
          'coin',
        ]),
      );
      this.list(cards, '最近十二次  ·  金币仅可用于游戏内');
      return;
    }
    if (s.screen === 'spin-confirm') {
      this.title('额外转动');
      this.story(
        'wheel',
        '花费 ' +
          costText(SPIN_PRICE) +
          '  ·  可能获得 10 到 80 金币\n持有 ' +
          costText(p.coins) +
          '  ·  今天余 ' +
          (3 - j.spins) +
          ' 次',
        [
          ['confirm-spin', '确认转动', true],
          ['back', '取消'],
        ],
      );
      return;
    }
    this.title('幸运花盘', !this.spinning);
    if (this.spinning && this.app.clock - this.startSpin >= 1.9) {
      this.spinning = false;
      this.app.feedback();
    }
    const title = this.spinning
      ? '花盘转动中…'
      : prize
        ? '获得 ' + costText(prize.prize)
        : '零点刷新  ·  首次免费';
    this.story(
      'wheel',
      '今日已转 ' +
        j.spins +
        ' / 3  ·  持有 ' +
        costText(p.coins) +
        '\n免费剩余 ' +
        (j.spins ? 0 : 1) +
        ' 次，零点重置',
      [
        [
          'spin',
          j.spins >= 3
            ? '明天再来'
            : !j.spins
              ? '免费转一次'
              : p.coins < SPIN_PRICE
                ? '金币不足'
                : '再转一次 · ' + costText(SPIN_PRICE),
          true,
          j.spins >= 3 || (!!j.spins && p.coins < SPIN_PRICE),
        ],
        ['history', '奖池与记录'],
      ],
      title,
    );
  }
  drawSpin() {
    const prize = spin(this.p, this.request);
    this.request = undefined;
    if (!prize) {
      this.app.notify('次数或余额已变化，请重试');
      return;
    }
    this.save();
    this.spinFrom = this.prize?.slot ?? 0;
    this.prize = prize;
    this.startSpin = this.app.clock;
    this.spinning = !this.app.settings.reduced;
  }
  contest() {
    const { u, cx, w, top, s, foot, j } = this,
      c = s.contest;
    if (s.screen === 'ticket') {
      this.keypad();
      return;
    }
    if (s.screen === 'contest') {
      this.title('花枪挑战');
      const daily = courseForDay(dayIndex());
      this.list(
        [
          ['mode:ai', '园丁对练', '三档电脑对手，同场地分别迎战。', 'contest'],
          ['mode:pass', '同机双人', '和身边的朋友轮流守护同一片花园。', 'happy'],
          ['mode:letter', '花签约战', '分享八位花签，让朋友在另一台设备挑战你的击退数。', 'map'],
          [
            'mode:daily',
            '每日挑战 · ' + LEVELS[daily.level].name,
            '今日最佳 ' + (j.daily?.kills ?? '—') + ' 击退，每天一张相同地图。',
            'prize',
          ],
        ],
        '每人 30 秒  ·  统一装备  ·  不消耗金币',
      );
    } else if (s.screen === 'prepare') {
      const daily = this.mode === 'daily',
        ai = this.mode === 'ai';
      const level = daily ? courseForDay(dayIndex()).level : COURSES[this.course];
      this.title(modes[this.mode]);
      const y = foot - 25;
      const rules = '先比击退数，再比存活时间和生命比例';
      if (daily) {
        this.story(
          'prize',
          rules + '\n每天零点换图，统计本机最佳',
          [['launch', '开始挑战', true]],
          dayLabel(dayIndex()) + '  ·  ' + LEVELS[level].name,
        );
        return;
      }
      this.notice(this.mode === 'letter' ? '花签只比击退数，成绩由玩家自行传递' : rules);
      const letter = this.mode === 'letter',
        double = ai || letter;
      const room = y - top - 44 - (double ? 112 : 56);
      const size = Math.min(room - 34, 238, w * 0.7);
      if (size > 48) u.decal(ai ? 'hero' : 'happy', cx, top + 45 + room / 2 - 12, size);
      const anchor = y - (double ? 112 : 56);
      if (room > 70)
        this.notice(
          letter
            ? '选场地，打完一局生成花签'
            : ai
              ? '选择场地和电脑难度'
              : '选择场地，第一位园丁先出发',
          anchor - 49,
        );
      this.row(
        COURSES.map((id, i) => ['course:' + i, LEVELS[id].name]),
        anchor,
        'course:' + this.course,
      );
      if (ai)
        this.row(
          TRAINERS.map((name, i) => ['tier:' + i, name]),
          y - 56,
          'tier:' + this.tier,
        );
      if (letter) u.button('receive', '输入朋友的花签', cx, y - 56, Math.min(w, 312), 44);
      u.button(
        'launch',
        letter ? '发起花签挑战' : ai ? '开始对练' : '第一位出发',
        cx,
        y,
        Math.min(w, 312),
        50,
        true,
      );
    } else if (s.screen === 'handoff') {
      this.title('换人接力', false);
      this.story('happy', '请把设备交给第二位园丁\n准备好后再开始，场地与装备相同', [
        ['handoff', '第二位出发', true],
        ['quit-contest', '放弃挑战'],
      ]);
    } else {
      const { a, b, verdict, best } = c.result,
        pass = c.mode === 'pass';
      if (c.mode === 'letter') {
        const target = c.ticket?.kills;
        const line =
          target === undefined
            ? '请把下面八位花签告诉朋友'
            : '你的击退 ' + a.kills + '   ·   花签目标 ' + target;
        const status =
          target === undefined
            ? '花签已写好'
            : target === a.kills
              ? '旗鼓相当'
              : target < a.kills
                ? '超越目标'
                : '再试一次';
        this.title(status, false);
        const ticket = c.result.ticket;
        const code = ticket ? ticket.slice(0, 4) + '  ' + ticket.slice(4) : '成绩超出花签范围';
        this.story(
          target !== undefined && a.kills > target ? 'victory' : 'happy',
          line + '\n你的花签   ' + code,
          [
            ['copy-ticket', '复制花签', true, !ticket],
            ['launch', '再来一局'],
            ['quit-contest', '返回挑战'],
          ],
          LEVELS[c.level].name + '   ·   ' + a.kills + ' 击退',
        );
        return;
      }
      this.title(
        !b
          ? best
            ? '今日新纪录'
            : '挑战结束'
          : !verdict
            ? '势均力敌'
            : pass
              ? (verdict > 0 ? '第一位' : '第二位') + '胜出'
              : verdict > 0
                ? '对练获胜'
                : '再练一局',
        false,
      );
      const first = b ? (pass ? '甲  ' : '你  ') + clockText(a) : clockText(a);
      const next = b
        ? (pass ? '乙  ' : '电脑  ') + clockText(b)
        : '今日最佳 ' + (j.daily?.kills ?? '—') + ' 击退';
      this.story(
        best || verdict > 0 ? 'victory' : 'happy',
        first + '\n' + next,
        [
          ['launch', '再来一局', true],
          ['quit-contest', '返回挑战'],
          ['home', '返回首页'],
        ],
        LEVELS[c.level].name + '  ·  ' + (c.mode === 'ai' ? TRAINERS[c.tier] : modes[c.mode]),
      );
    }
  }
  keypad() {
    const { u, top, foot, w, cx } = this;
    this.title('输入花签');
    const ticket = readTicket(this.code);
    const message = ticket
      ? LEVELS[ticket.level].name + '  ·  目标 ' + ticket.kills + ' 击退'
      : this.code.length === 8
        ? '花签有误，请核对数字'
        : '输入朋友分享的八位花签';
    const pad = this.wide ? Math.min(350, w * 0.52) : Math.min(w, 330);
    const x = this.wide ? cx + w * 0.21 : cx;
    const cy = this.wide ? (foot + top) / 2 : top + 45;
    const info = this.wide ? cx - w * 0.28 : cx;
    const width = this.wide ? w * 0.41 : pad;
    const digits = this.code.padEnd(8, '—');
    this.notice(message, cy - 27, info, width);
    u.box(u.ui, info - width / 2, cy - 5, width, 46, GREEN, 15, 248);
    u.heading(digits.slice(0, 4) + '   ' + digits.slice(4), info, cy + 18, 25, width - 20, GOLD);
    const start = this.wide ? top + 2 : top + 101;
    const stride = Math.min(71, (foot - start + 8) / 4);
    for (const [i, k] of [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '删一位',
      '0',
      '迎战',
    ].entries()) {
      const y = start + Math.floor(i / 3) * stride + (stride - 8) / 2;
      u.button(
        i === 9 ? 'erase' : i === 11 ? 'accept' : 'number:' + k,
        k,
        x + (((i % 3) - 1) * (pad + 10)) / 3,
        y,
        (pad - 20) / 3,
        Math.max(44, stride - 9),
        i === 11,
        i === 11 ? !ticket : i === 9 ? !this.code : this.code.length >= 8,
      );
    }
  }
  async copyTicket() {
    const code = this.s.contest.result.ticket;
    try {
      if (sys.isBrowser) await navigator.clipboard.writeText(code);
      else
        await new Promise<void>((resolve, reject) => {
          const sdk = (globalThis as any).wx || (globalThis as any).tap;
          if (sdk?.setClipboardData)
            sdk.setClipboardData({ data: code, success: resolve, fail: reject });
          else reject();
        });
      this.app.notify('花签已复制');
    } catch {
      this.app.notify('请手动记下八位数字');
    }
  }
  battleMenu() {
    const { s } = this,
      state = s.state;
    const failed = s.screen === 'failed';
    if (s.screen === 'upgrade') {
      this.title('花园的馈赠', false);
      const cards: Card[] = state.upgradeChoices.map((id: string) => {
        const g = UPGRADES.find((a) => a.id === id);
        const pic =
          g.category === 'terrain'
            ? g.kind
            : id === 'wild-heart' || g.category === 'weapon'
              ? id
              : 'bolt';
        return ['upgrade:' + id, g.name, g.description, pic];
      });
      this.list(cards, '选择一项本局强化，战斗会继续');
    } else if (s.screen === 'result') {
      const win = state.phase === 'won',
        result = s.result;
      this.title(win ? '守护成功' : '本次守护结束', false);
      const earned = result.ok
        ? '金币 +' + result.reward.coins + '    经验 +' + result.reward.xp
        : '试玩局不结算奖励';
      const summary =
        LEVELS[state.levelId].name +
        '   ·   ' +
        state.kills +
        ' 击退   ·   ' +
        Math.floor(state.time) +
        ' 秒';
      const detail = state.dev
        ? '开发试玩'
        : result.assisted
          ? '已使用花露，不计最佳'
          : !win
            ? '去营地强化，再来一次'
            : (result.reward?.firstClear ? '首次通关   ' : '') +
              (result.score?.stars ?? 0) +
              ' 星' +
              (result.playerLevel > result.previousLevel
                ? '   ·   升到 Lv.' + result.playerLevel
                : '');
      this.story(
        win ? 'victory' : 'sad',
        earned + '\n' + detail,
        [
          ['next', result.unlockedLevelId ? '前往下一关' : '再来一局', true],
          ['home', '返回首页'],
        ],
        summary,
      );
    } else if (s.screen === 'reward') {
      const revive = this.reward === 'revive';
      this.title(revive ? '花露复苏' : '花露补给');
      this.story(
        'potion',
        (revive ? '恢复 50% 生命，获得 3 秒保护' : '恢复生命上限的 30%，不超过满血') +
          '\n每局限一次，使用后不计个人最佳',
        [
          ['watch', '看完视频领取', true],
          ['back', '先不用'],
        ],
        '中途关闭不会领取',
      );
    } else {
      this.title(failed ? '花园需要你' : '暂歇片刻', false);
      if (s.pending) {
        // Keep an exit if the host returns without a close event. Do not time out a playing video.
        this.story('potion', '正在等待视频结果…\n取消将放弃本次领取，不扣次数', [
          ['cancel-ad', '取消等待'],
        ]);
        return;
      }
      const actions: Action[] = [
        failed ? ['finish', '结束并结算', true] : ['resume', '继续战斗', true],
      ];
      const kind = failed ? 'revive' : 'supply';
      if (s.eligible(kind))
        actions.push(['ad:' + kind, failed ? '看视频复苏 · 50% 生命' : '看视频补给 · 30% 生命']);
      if (!failed)
        actions.push(
          ['settings', '设置与操作'],
          ['abandon', s.contest ? '放弃挑战' : '放弃并返回首页'],
        );
      const advice = failed
        ? '最后受到「' + (state.lastThreat ?? '怪物') + '」的攻击'
        : WEATHER[state.weather.kind].name + ' · ' + WEATHER[state.weather.kind].description;
      this.story(
        failed ? 'sad' : 'reading',
        s.adStatus || advice,
        actions,
        LEVELS[state.levelId].name + '   ·   ' + state.kills + ' 击退',
      );
    }
  }
  settings() {
    const { app } = this;
    this.title('设置');
    const labels: Record<keyof typeof app.settings, string> = {
      sound: '音效',
      music: '音乐',
      vibration: '振动',
      reduced: '减少动效',
      leftHanded: '左手技能',
      hints: '新手提示',
    };
    const cards: Card[] = (Object.keys(labels) as (keyof typeof app.settings)[]).map((k, i) => [
      'setting:' + k,
      labels[k] + '    ' + (app.settings[k] ? '开启' : '关闭'),
      [
        '按钮、射击与命中',
        '战斗时播放，暂停时停止',
        '需要设备支持',
        '减弱闪光，关闭飘字和粒子',
        '把技能和冲刺放到左边',
        '显示战斗中的操作提示',
      ][i],
      ['bolt', 'sunflower', 'gear', 'ice', 'contest', 'book'][i],
    ]);
    this.list(
      cards,
      this.app.archive.warning || '设置自动保存在这台设备上',
      [
        ['help', '操作手册'],
        ['reset-hints', '重看提示'],
      ],
      [],
      '',
      6,
    );
  }
  draw() {
    const { s, u } = this;
    refresh(this.j);
    switch (s.screen) {
      case 'home':
        this.lobby();
        break;
      case 'levels':
        this.levels();
        break;
      case 'camp':
      case 'catalog':
      case 'growth':
        this.camp();
        break;
      case 'profile':
      case 'records':
      case 'rename':
        this.profile();
        break;
      case 'quests':
        this.quests();
        break;
      case 'shop':
      case 'bag':
      case 'preview':
      case 'checkout':
        this.shop();
        break;
      case 'wheel':
      case 'history':
      case 'spin-confirm':
        this.wheel();
        break;
      case 'contest':
      case 'prepare':
      case 'ticket':
      case 'handoff':
      case 'verdict':
        this.contest();
        break;
      case 'settings':
        this.settings();
        break;
      case 'help':
        this.title('守园手册');
        this.list(help, '翻页查看玩法，随时返回继续游戏', [
          ['lesson:walk', '进入演练场 · 免费试用技能'],
        ]);
        break;
      default:
        this.battleMenu();
    }
    if (this.app.message) {
      const y = u.top + 27,
        { cx, w } = this.header;
      u.box(u.ui, cx - w / 2 + 52, y - 21, w - 56, 42, '#09343d', 15);
      u.heading(this.app.message, cx + 24, y, 16, w - 70, GOLD);
    }
  }
  act(id: string) {
    const { app, s, p, j } = this;
    if (
      (s.pending && id !== 'cancel-ad') ||
      this.spinning ||
      !this.u.controls.some((c) => c.id === id && !c.disabled)
    )
      return;
    const [action, arg, offset] = id.split(':');
    if (this.hint && !app.message) app.completeHint(this.hint);
    app.clearInput();
    this.u.controls = [];
    app.message = '';
    app.dirty = true;
    if (id !== 'setting:sound') app.feedback();
    switch (action) {
      case 'lesson':
        this.practicePanel.open(arg, app.settings.reduced);
        this.open('lesson');
        return;
      case 'try':
      case 'replay':
      case 'previous-lesson':
      case 'next-lesson':
        this.practicePanel.action(action, app.settings.reduced);
        return;
      case 'skip-hint':
        return;
      case 'reset-hints':
        app.settings.hints = true;
        app.seen.clear();
        app.write(SETTINGS_KEY, app.settings);
        app.write(GUIDE_KEY, []);
        app.notify('新手提示已恢复，进度保留');
        return;
      case 'retry-art':
        this.u.loadArt();
        return;
      case 'back':
      case 'dismiss':
        this.back();
        return;
      case 'home':
      case 'abandon':
        this.home();
        return;
      case 'prev':
        app.page = Math.max(0, app.page - 1);
        return;
      case 'more':
        app.page = Math.min(this.lastPage, app.page + 1);
        return;
      case 'start':
        app.practice = false;
        app.begin(p.selectedLevelId);
        return;
      case 'levels':
      case 'developer':
        app.practice = action === 'developer' && app.dev();
        app.selected = p.selectedLevelId;
        this.open('levels', Math.floor(LEVEL_ORDER.indexOf(app.selected) / 5));
        return;
      case 'level':
        app.selected = arg;
        if (!app.practice) {
          p.selectedLevelId = arg;
          this.save();
        }
        return;
      case 'depart':
        app.begin();
        return;
      case 'settings':
      case 'help':
      case 'profile':
      case 'records':
      case 'camp':
      case 'contest':
      case 'history':
        this.open(action);
        return;
      case 'wheel':
        this.prize = undefined;
        this.open(action);
        return;
      case 'shop':
      case 'bag':
        if (['shop', 'bag'].includes(s.screen)) {
          app.page = 0;
          app.navigate(action);
        } else {
          this.group = 'scene';
          this.open(action);
        }
        return;
      case 'group':
        this.group = arg;
        app.page = 0;
        return;
      case 'item':
        this.item = arg;
        this.open('preview');
        return;
      case 'purchase':
        this.open('checkout');
        return;
      case 'confirm-purchase':
      case 'equip':
        if (action === 'confirm-purchase') {
          if (!purchaseGood(p, this.item)) {
            this.back();
            app.notify('持有状态已变化，请重新确认');
            return;
          }
          this.history.pop(); // Skip the preview and return to the same shop tab.
        }
        if (equip(p, this.item)) {
          this.back();
          app.notify('已换上' + GOOD[this.item].name);
          this.save();
        }
        return;
      case 'rename':
        this.name = [...j.name];
        this.open(action);
        return;
      case 'name': {
        const n = Number(arg),
          len = NAMES[n].length;
        this.name[n] = (this.name[n] + Number(offset) + len) % len;
        return;
      }
      case 'save-name':
        j.name = [...this.name];
        this.back();
        this.save();
        return;
      case 'quests':
        this.scope = tasks(p).find((t) => t.available)?.scope ?? 'day';
        this.open(action);
        return;
      case 'task':
        this.scope = arg;
        app.page = 0;
        return;
      case 'claim': {
        const n = claim(p, arg);
        if (n) {
          app.notify((arg === 'sign' ? '签到成功，获得 ' : '已领取 ') + costText(n));
          this.save();
        } else app.notify('任务状态已更新，请查看当前进度');
        return;
      }
      case 'spin':
        this.request = { day: j.day.index, index: j.spins, price: j.spins ? SPIN_PRICE : 0 };
        if (j.spins) this.open('spin-confirm');
        else this.drawSpin();
        return;
      case 'confirm-spin':
        this.back();
        this.drawSpin();
        return;
      case 'plants':
      case 'weapons':
      case 'foes':
        app.catalog = action;
        this.open('catalog');
        return;
      case 'buy':
        this.item = arg;
        this.open('growth');
        return;
      case 'grow':
        if (purchaseUpgrade(p, this.item).ok) {
          this.back();
          app.notify('强化成功，下一局生效');
          this.save();
        }
        return;
      case 'mode':
        this.mode = arg;
        this.code = '';
        this.open('prepare');
        return;
      case 'receive':
        this.code = '';
        this.open('ticket');
        return;
      case 'erase':
        this.code = this.code.slice(0, -1);
        return;
      case 'number':
        if (this.code.length < 8) this.code += arg;
        return;
      case 'copy-ticket':
        void this.copyTicket();
        return;
      case 'accept':
        if (!readTicket(this.code)) return;
        this.history = [];
        app.practice = false;
        s.challenge('letter', COURSES[this.course], this.tier, this.code);
        return;
      case 'tier':
        this.tier = Number(arg);
        return;
      case 'course':
        this.course = Number(arg);
        return;
      case 'launch': {
        const rematch = this.mode === 'letter' && s.screen === 'verdict' && s.contest?.ticket;
        this.history = [];
        app.practice = false;
        s.challenge(this.mode, COURSES[this.course], this.tier, rematch ? this.code : '');
        return;
      }
      case 'handoff':
        s.handoff();
        return;
      case 'quit-contest':
        this.home();
        this.open('contest');
        return;
      case 'pause':
        s.pause();
        return;
      case 'resume':
        s.resume();
        return;
      case 'finish':
        s.finish();
        return;
      case 'next':
        app.begin(s.result?.unlockedLevelId || s.state.levelId);
        return;
      case 'upgrade':
        s.upgrade(arg);
        return;
      case 'ad':
        if (s.eligible(arg)) {
          this.reward = arg;
          this.open('reward');
        }
        return;
      case 'cancel-ad':
        if (s.pending) s.cancelAd();
        return;
      case 'watch':
        this.back();
        void s.reward(this.reward).then(() => {
          if (!app.disposed) app.dirty = true;
        });
        return;
      case 'setting': {
        const k = arg as keyof typeof app.settings;
        app.settings[k] = !app.settings[k];
        app.write(SETTINGS_KEY, app.settings);
        if (k === 'sound') {
          if (!app.settings.sound) app.stopFeedback();
          app.feedback();
        }
      }
    }
  }
}
