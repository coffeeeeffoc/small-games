import { controlRanges } from '../../src/aim.mjs';
import { drawDevPages } from '../../../../../platforms/dev-tools/session.mjs';
import { LEVELS, CHAPTERS, CHAPTER_SIZE } from '../../src/content.mjs';
import { GOODS } from '../../src/club-wallet.mjs';
import { FRIEND_LEVELS } from '../../src/friends-content.mjs';
import { ink, muted, gold } from './TableView';
import type { CarromTable } from './CarromTable';

export const TABLES = [
  ['classic', '经典单打', '2人 · 先进本色再盖红后，盖后先清本色胜。', 2, 2],
  ['classic-doubles', '经典双打', '4人 · 对坐组队，共用本色棋子与胜负。', 4, 4],
  ['count', '家庭抢子', '2–4人 · 任意普通子一枚一分，清台比总数。', 2, 4],
  ['points', '分值对战', '2–4人 · 黑1分、白2分，红后盖住得5分。', 2, 4],
  ['colors', '彩色个人战', '2–4人 · 每人一种标记，率先清完本色获胜。', 2, 4],
  ['hikone', '彦根收王', '2人 · 先清自己的十二枚，再单独打进王。', 2, 2],
  ['polarity', '冰封争色', '2–4人 · 击球子碰库并进本色，可冻住下家一子。', 2, 4],
  ['mixer', '北美数字环', '2–4人 · 争取高分环，大奖环25分。', 2, 4],
  ['singles', '棋社积分单打', '2人 · 本色每枚1分，红后盖住加3分。', 2, 2],
  ['doubles', '棋社积分双打', '4人 · 对坐共用积分，清台时比较总分。', 4, 4],
] as const;
export const TRICKS = [
  ['magnet', '两极引力', 'N 推开、S 吸引滑行中的棋子，六杆清三子。'],
  ['orbit', '流动磁极', 'N、S 沿轨道移动，八杆内清三子。'],
  ['glacier', '冰封棋阵', '撞开冰层再进袋，冰上的刻痕提示余量。'],
  ['rebound', '回弹工坊', '借助弹柱和库边，规划第二次碰撞。'],
  ['marsh', '沙洲慢台', '沙区减速，右侧软库吸力，七杆清三子。'],
  ['longboard', '长台远射', '大台、小袋、低阻力，八杆清四子。'],
  ['endless', '无尽球房', '进袋随机补子，连续进球提高每子得分。'],
] as const;

export function drawMenu(c: CarromTable) {
  const v = c.v,
    h = v.h,
    d = c.save.data,
    w = d.wallet,
    room = c.community.rooms.room;
  const go = (s: string) => () => c.go(s),
    back = go('home');
  const row = (t: string, y: number, fn: (() => void) | null, info = '', hi = false) =>
    v.button(t, 22, y, 346, info ? 64 : 47, fn, hi, info);
  const half = (t: string, i: number, y: number, fn: (() => void) | null, hi = false) =>
    v.button(t, 22 + i * 178, y, 168, 46, fn, hi);
  const nav = (page: number, pages: number, set: (n: number) => void, y = h - 82) => {
    half('‹ 上一页', 0, y, page > 0 ? () => set(page - 1) : null);
    half('下一页 ›', 1, y, page + 1 < pages ? () => set(page + 1) : null);
  };
  const tip = (t: string, y: number) => v.text(t, 24, y, 342, 44, 15, muted, true);
  switch (c.screen) {
    case 'home': {
      const resume = !!(d.table || d.legacy.match);
      const earnedStars = Object.values(d.legacy.stars) as number[];
      v.homeBar(
        w.balance,
        earnedStars.length,
        earnedStars.reduce((sum, n) => sum + n, 0),
        () => c.openSettings(),
      );
      v.homeAction(
        resume ? '继续棋局' : '开始经典单打',
        'flame',
        '',
        20,
        h * 0.431,
        350,
        h * 0.097,
        () => c.continueGame(),
        resume ? '继续棋局' : '经典单打',
      );
      v.homeAction('无尽模式', 'aqua', '', 48, h * 0.538, 294, h * 0.076, () =>
        c.newSolo(null, 'endless'),
      );
      const cards = [
        ['选桌对战', 'peach', 'table', 'tables'],
        ['关卡挑战', 'lilac', 'trophy', 'levels'],
        ['全局大厅', 'mint', 'people', 'lobby'],
        ['我的会所', 'honey', 'house', 'club'],
      ];
      cards.forEach(([title, skin, icon, dest], i) =>
        v.homeAction(
          title,
          skin,
          icon,
          12 + (i % 2) * 185,
          h * (0.627 + Math.floor(i / 2) * 0.087),
          181,
          h * 0.079,
          go(dest),
        ),
      );
      v.homeAction('自由练习', 'lilac', 'target', 13, h * 0.806, 364, h * 0.081, () =>
        c.newSolo(null, 'training'),
      );
      v.homeNav([
        { title: '首页', icon: 'house' },
        { title: '大厅', icon: 'people', action: go('lobby') },
        { title: '商城', icon: 'coin', action: go('shop') },
        { title: '会所', icon: 'trophy', action: go('club') },
      ]);
      if (c.notice || c.save.warning)
        v.text(c.notice || c.save.warning, 18, h * 0.889, 354, 24, 14, '#fff2ce');
      break;
    }
    case 'tables':
    case 'tricks': {
      const all = c.screen === 'tables' ? TABLES : TRICKS,
        traditional = c.screen === 'tables';
      v.header(
        traditional ? '对战棋桌' : '机关棋桌',
        traditional ? '先选一张桌，再选对手与人数。' : '每桌一个新规则，棋面会标出机关。',
        back,
      );
      half('传统与家庭', 0, 136, go('tables'), traditional);
      half('机关挑战', 1, 136, go('tricks'), !traditional);
      const page = c.page;
      all
        .slice(page * 5, page * 5 + 5)
        .forEach((a, i) =>
          row(
            a[1],
            196 + 73 * i,
            () => (traditional ? c.setup(a[0]) : c.newSolo(null, a[0])),
            a[2],
          ),
        );
      nav(c.page, Math.ceil(all.length / 5), (p) => {
        c.page = p;
        c.render();
      });
      break;
    }
    case 'setup': {
      const t = TABLES.find((a) => a[0] === c.mode)!;
      v.header(t[1], t[2], go('tables'));
      tip('参与人数', 142);
      for (let i = 2; i <= 4; i++)
        v.button(
          i + ' 人',
          22 + (i - 2) * 117,
          190,
          110,
          49,
          i < t[3] || i > t[4]
            ? null
            : () => {
                c.count = i;
                c.render();
              },
          c.count === i,
        );
      row('与电脑切磋', 268, () => c.startTable(true), '你先手，阿洛与其他电脑按顺序出杆。', true);
      row('同机轮流', 344, () => c.startTable(false), '轮到谁，就把设备交给谁。');
      row(
        '创建联机桌',
        420,
        c.community.enabled ? () => c.createRoom() : null,
        c.community.enabled ? '朋友各用自己的手机，准备后由房主开局。' : '当前为离线配置',
      );
      break;
    }
    case 'levels': {
      const pages = Math.ceil(LEVELS.length / 6),
        p = c.levelPage;
      v.header('关卡挑战', '在限定杆数内清台，少用杆、少犯规可得三星。', back);
      v.text(
        '第 ' +
          (Math.floor((p * 6) / CHAPTER_SIZE) + 1) +
          ' 章   ' +
          CHAPTERS[Math.floor((p * 6) / CHAPTER_SIZE)].title +
          '     ' +
          (p * 6 + 1) +
          '–' +
          Math.min(p * 6 + 6, LEVELS.length) +
          ' 关',
        22,
        123,
        346,
        32,
        17,
        gold,
        true,
      );
      LEVELS.slice(p * 6, p * 6 + 6).forEach((l: any, i: number) => {
        const j = p * 6 + i,
          open = c.unlocked(j),
          stars = d.legacy.stars[l.id] || 0;
        const cardHeight = Math.min(136, (h - 269) / 3);
        v.lesson(
          22 + (i % 2) * 178,
          159 + Math.floor(i / 2) * (cardHeight + 8),
          168,
          cardHeight,
          l,
          j,
          stars,
          open ? () => c.newSolo(l.id, 'classic') : null,
        );
      });
      nav(p, pages, (n) => {
        c.levelPage = n;
        c.render();
      });
      break;
    }
    case 'dev':
    case 'console':
    case 'requests':
      drawDevPages(c.dev, c.screen, c.page, {
        header: (title: string, hint: string, parent: string) => v.header(title, hint, go(parent)),
        row: (label: string, y: number, fn: () => void) => {
          const match = label.match(/^(.*?)  ·  (开|关)$/);
          if (match) v.toggle(match[1], 'settings', y, match[2] === '开', fn, label);
          else row(label, y, fn);
        },
        actions: [['引导线长度', () => c.showLengths('dev')]],
        tip,
        nav,
        go,
        line: (text: string, y: number) => v.text(text, 22, y, 346, 50, 14, ink, true),
        refresh: () => c.render(),
        setPage: (p: number) => {
          c.page = p;
          c.render();
        },
      });
      break;
    case 'pause': {
      v.header('全局设置', '', go(c.settingsFrom));
      const switches = [
        ['声音', 'sound', d.legacy.sound, () => c.setting('sound')],
        ['触感', 'haptics', d.legacy.haptics, () => c.setting('haptics')],
        ['减弱动态', 'motion', d.reduced, () => c.setting('reduced')],
        [
          '球路提示',
          c.guideEntitled ? 'guide' : 'video',
          c.guideVisible,
          c.guideAvailable ? () => c.toggleGuide() : null,
        ],
      ] as const;
      switches.forEach(([title, icon, on, fn], i) =>
        v.toggle(
          title === '球路提示' && !c.guideEntitled
            ? fn
              ? '球路提示 · 视频解锁'
              : '球路提示 · 暂不可用'
            : title,
          icon,
          124 + i * 57,
          on,
          fn,
          title + '  ·  ' + (on ? '开启' : '关闭'),
        ),
      );
      row('击球手感', 359, go('tuning'));
      row('引导线长度', 416, () => c.showLengths('pause'));
      row('操作与规则', 473, go('help'));
      if (c.dev.enabled) row('开发调试', 530, go('dev'));
      break;
    }
    case 'tuning':
    case 'guideLengths': {
      const guides = c.screen === 'guideLengths';
      v.header(
        guides ? '引导线长度' : '击球手感',
        guides ? '0% 为短线，100% 延伸到下一次接触。' : '100% 跟随原始拖动，向右调高灵敏度。',
        go(guides ? c.guideLengthsFrom : 'pause'),
      );
      (guides ? ['cue', 'object'] : ['power', 'rotation']).forEach((key, i) => {
        const range = controlRanges[key as keyof typeof controlRanges];
        v.range(key, range.label, 22, 157 + i * 98, 346, range.min, range.max, c.controls[key]);
      });
      break;
    }
    case 'help': {
      const rules = c.rules;
      v.header('操作与规则', '', go('pause'));
      tip('拖动底线滑轨摆位。反向拉动击球子，弹簧拉得越长，击球越重。', 113);
      tip('松手击球。要重新摆位，拖到红色垃圾桶内松手取消。', 171);
      tip('开启球路提示后，可查看首碰位置和目标子的运动方向。', 229);
      tip(
        c.settingsFrom === 'play'
          ? c.ruleText()
          : '经典单打先收本色，再收红后并补进一枚本色子，最后清完本色获胜。',
        300,
      );
      tip(
        '无尽模式每进一子随机补一子。每杆有进球就续连击，连续 ' +
          rules.missLimit +
          ' 杆未进球结束。',
        368,
      );
      let from = 1;
      const tiers = rules.tiers.map((t: any) => {
        const label = from + '–' + t.through + ' 连击：每子 ' + t.points + ' 分';
        from = t.through + 1;
        return label;
      });
      v.text(
        tiers.join('　') +
          '。此后每 ' +
          rules.extraEvery +
          ' 连击，每子再加 ' +
          rules.extraPoints +
          ' 分。',
        24,
        430,
        342,
        94,
        15,
        gold,
      );
      break;
    }
    case 'result': {
      v.header('本局结算', c.game.message, () => c.exitPlay());
      v.art('trophy', 152, 122, 86, 85);
      v.art('walnut', 49, 198, 292, 56);
      v.text(c.resultTitle(), 60, 200, 270, 48, 27, '#ffeab9');
      tip(c.scoreLine(), 257);
      if (!c.game.players && c.game.levelId)
        tip('本关星级   ' + ('★'.repeat(c.stars()) || '尚未获得'), 307);
      else if (c.game.variant === 'training') tip('练习桌可反复开局，自由调整角度与力度。', 307);
      else tip('累计完成棋局   ' + w.games, 307);
      if (c.canBonus())
        v.button(
          '额外 10 棋票',
          22,
          377,
          346,
          49,
          () => c.claimBonus(),
          false,
          '',
          'video',
          '+10 棋票',
        );
      row(c.online ? '回到好友桌' : '再来一局', 466, () => c.again(), '', true);
      row('回到会所', 525, () => c.exitPlay());
      break;
    }
    case 'club':
      v.header('我的会所', '棋票可换装扮，所有棋桌共用相同竞技参数。', back);
      v.art('parchment', 45, 139, 300, 70);
      v.art('coin', 60, 147, 54, 54);
      v.text(w.balance + ' 棋票', 105, 148, 222, 51, 29, '#6e3714');
      tip(
        '已完成 ' +
          w.games +
          ' 局   ·   无尽最高 ' +
          d.best +
          '   ·   收藏 ' +
          w.owned.length +
          ' / ' +
          GOODS.length,
        217,
      );
      row('每日签到', 281, () => c.wallet('sign'), '每日领取 30 棋票');
      row(
        '今日抽奖',
        356,
        () => c.wallet('draw'),
        '每日一次，等概率抽取未拥有装扮；集齐后得15票。',
      );
      row('装扮商城', 431, go('shop'), '棋子、音色、碰撞动画、棋面与快捷回复');
      break;
    case 'shop':
      v.header(
        '装扮商城',
        '可用棋票 ' + w.balance + ' · 点击购买并装备，再点可卸下。',
        go(c.shopFrom),
      );
      GOODS.forEach((g: any, i: number) =>
        row(
          g.name +
            '   ' +
            (w.equipped[g.slot] === g.id
              ? '已装备'
              : w.owned.includes(g.id)
                ? '已拥有'
                : g.price + ' 票'),
          146 + i * 77,
          () => c.wallet('buy', g.id),
          g.detail,
        ),
      );
      break;
    case 'lobby':
    case 'contacts':
    case 'room':
      c.drawSocial();
      break;
  }
  if (c.screen !== 'home' && c.notice) v.text(c.notice, 18, h - 45, 354, 32, 14, gold);
}
