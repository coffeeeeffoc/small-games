import { LEVELS } from '../../src/content.mjs';
import { GOODS } from '../../src/club-wallet.mjs';
import { FRIEND_LEVELS } from '../../src/friends-content.mjs';
import { ink, muted, gold } from './TableView';
import type { CarromTable } from './CarromTable';

export const TABLES = [
  ['classic', '经典单打', '2人 · 先进本色再盖红后，盖后先清本色胜。', 2, 2],
  ['classic-doubles', '经典双打', '4人 · 对坐组队，共用本色棋子与胜负。', 4, 4],
  ['count', '家庭抢子', '2–4人 · 任意普通子一枚一分，清台比总数。', 2, 4],
  ['points', '积分抢子', '2–4人 · 黑1分、白2分，红后盖住得5分。', 2, 4],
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
  ['endless', '无尽球房', '进袋补子，每五分加子；三次空杆或犯规结束。'],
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
      v.plaque();
      v.text('克朗棋会所', 18, 32, 354, 64, 38, gold);
      v.text('CARROM   CLUB', 30, 99, 330, 24, 15, gold);
      const size = Math.min(350, h - 382);
      v.makeBoard((390 - size) / 2, 128, size, w.equipped['棋桌'] === 'walnut');
      v.scenery(c.home);
      v.pieces(c.home, 0, null, w.equipped, []);
      row(
        d.table || d.legacy.match ? '继续棋局' : '开始经典单打',
        h - 234,
        () => c.continueGame(),
        '白棋先行 · 与阿洛下一盘',
        true,
      );
      half('选桌对战', 0, h - 157, go('tables'));
      half('关卡挑战', 1, h - 157, go('levels'));
      half('全局大厅', 0, h - 103, go('lobby'));
      half('我的会所', 1, h - 103, go('club'));
      v.text(
        c.notice || c.save.warning || '拖动底线摆位，从击球子向后拉，松手出杆',
        20,
        h - 51,
        350,
        31,
        14,
        muted,
      );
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
      v.text('练习册  ·  ' + (p + 1) + ' / ' + pages, 22, 123, 346, 32, 17, gold, true);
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
    case 'pause':
      v.header('暂停', '可以调整反馈，或回棋桌继续。', () => c.go('play'));
      row('继续出杆', 154, go('play'), '', true);
      row('声音  ·  ' + (d.legacy.sound ? '开启' : '关闭'), 214, () => c.setting('sound'));
      row('触感  ·  ' + (d.legacy.haptics ? '开启' : '关闭'), 272, () => c.setting('haptics'));
      row('减弱动态  ·  ' + (d.reduced ? '开启' : '关闭'), 330, () => c.setting('reduced'));
      row('操作与规则', 388, go('help'));
      row('回到会所', 446, () => c.exitPlay());
      break;
    case 'help':
      v.header('棋桌手册', '摆位、瞄准、出杆', () => c.go('pause'));
      [
        '① 拖动棋盘下的底线滑轨，避开遮挡。',
        '② 按住击球子，沿目标的反方向回拉。',
        '③ 虚线预览首碰，拉得越远力度越大。',
        '④ 松手发射；拉回起点松手可以取消。',
        c.ruleText(),
      ].forEach((s, i) => tip(s, 150 + i * 64));
      break;
    case 'result': {
      v.header('本局结算', c.game.message, () => c.exitPlay());
      v.text(c.resultTitle(), 18, 157, 354, 65, 30, gold);
      tip(c.scoreLine(), 248);
      if (!c.game.players && c.game.levelId)
        tip('本关星级   ' + ('★'.repeat(c.stars()) || '尚未获得'), 307);
      else tip('累计完成棋局   ' + w.games, 307);
      if (c.canBonus())
        row('额外 10 棋票', 377, () => c.claimBonus(), '完整观看一次激励视频后领取');
      row(c.online ? '回到好友桌' : '再来一局', 466, () => c.again(), '', true);
      row('回到会所', 525, () => c.exitPlay());
      break;
    }
    case 'club':
      v.header('我的会所', '棋票可换装扮，所有棋桌共用相同竞技参数。', back);
      v.text(w.balance + ' 棋票', 20, 145, 350, 62, 32, gold);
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
      v.header('装扮商城', '可用棋票 ' + w.balance + ' · 点击购买并装备，再点可卸下。', go('club'));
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
