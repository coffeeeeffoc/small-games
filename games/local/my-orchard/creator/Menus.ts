import { notebook } from './CabinMenu';
import { farmPage } from './FarmMenu';
import { weatherLabel } from './Planner';
import { byId } from './Collection';
import type { Game } from './Game';
import { brown, mid, leaf } from './Board';
import {
  currentTree,
  claim,
  tasks,
  petItem,
  icon,
  names,
  night,
  plantCount,
  amount,
  sell,
  values,
} from './Orchard';
import { species, fruitArt } from './Crops';
import { postcard, readCard } from './Invite';
import { mapPage, seedsPage, extension } from './MapPage';
import { weekly, claimWeek } from './Rewards';
import { market, detail, feedPage, petPage } from './Shop';

export function drawMenu(g: Game) {
  const s = g.save,
    p = g.p;
  switch (g.page) {
    case 'devfunds': {
      const back = () => g.go(g.fundBack);
      const y = g.panel('试用金币', 515, back);
      if (!g.host.debug || g.visitor) return;
      g.text('只改试用副本 · 重新加载恢复', mid, y + 67, 15, leaf);
      g.rect(mid, y + 116, 292, 54, '#fff9ea', 14, '#d8ad66');
      g.text(g.amount || '输入 1 到 99999', mid, y + 116, 21);
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '清空', '0', '退格'].forEach((n, i) => {
        g.button(
          'digit-' + i,
          n,
          mid + 102 * ((i % 3) - 1),
          y + 174 + 53 * Math.floor(i / 3),
          92,
          () => {
            g.amount =
              i === 9
                ? ''
                : i === 11
                  ? g.amount.slice(0, -1)
                  : String(Number((g.amount + n).slice(0, 5)));
          },
          'milk',
          44,
          18,
        );
      });
      g.button(
        'add-funds',
        '加入试用金币',
        mid,
        y + 398,
        237,
        () => {
          const n = Number(g.amount);
          back();
          g.addCoins(n);
        },
        Number(g.amount) > 0 ? 'green' : 'off',
      );
      g.button(
        'trial',
        g.trial ? '退出试用' : '体验满园与伙伴',
        mid,
        y + 462,
        215,
        () => g.trialMode(),
        'milk',
        42,
        16,
      );
      break;
    }
    case 'welcome':
      return g.planner.welcome(g);
    case 'choose':
    case 'atlas':
      return g.planner.book(g);
    case 'bloom':
      g.tag('花蕾 · 盛花 · 幼果', mid, 50, 198);
      g.tag('拖动绕树 · 双指缩放', mid, g.h - 121, 206);
      g.button('close', '返回成长日历', mid, g.h - 65, 180, () => g.go('calendar'));
      break;
    case 'calendar':
      return g.planner.timing(g);
    case 'world':
      return g.planner.worldPage(g);
    case 'diary':
      return notebook(g);
    case 'announcements':
      return g.bulletins.show(g);
    case 'farm':
      return farmPage(g);
    case 'city':
      return g.planner.cityPage(g);
    case 'rhythm':
      return g.planner.rhythmPage(g);
    case 'accelerate':
      return g.planner.accelerate(g);
    case 'gallery':
      return g.gallery.show(g);
    case 'sample':
      return g.gallery.preview(g);
    case 'rank':
      return g.neighbors.show(g);
    case 'draw':
      return g.lottery.show(g);
    case 'shop':
      return market(g);
    case 'detail':
      return detail(g);
    case 'map':
      return mapPage(g);
    case 'seeds':
      return seedsPage(g);
    case 'feed':
      return feedPage(g);
    case 'companions':
      return petPage(g);
    case 'expand':
      return extension(g);
    case 'basket': {
      const back = () => (g.builder.funding ? g.builder.show(g, 'bill') : g.play());
      const rows = s.basket.map((n, i) => ({ n, i })).filter((row) => row.n);
      const pages = Math.ceil(rows.length / 7);
      const h = 240 + Math.max(2, Math.min(7, rows.length)) * 43 + (pages > 1 ? 50 : 0),
        y = g.panel('我的果篮', h, back);
      g.text('摘下的果子可以一直存着', mid, y + 63, 15);
      if (!rows.length) {
        p.image('art8', mid, y + 121, 104);
      }
      g.pager('basket', g.basketPage, pages, y + h - 167, (page) => {
        g.basketPage = page;
      });
      rows.slice(g.basketPage * 7, g.basketPage * 7 + 7).forEach(({ n, i }, j) => {
        const ry = y + 109 + j * 43;
        g.rect(mid, ry, 303, 40, '#fffaf0', 14, '#eed4a0');
        p.image(fruitArt(i), 71, ry, 39);
        g.text(species[i], 133, ry, 15);
        g.text('× ' + n, 209, ry, 15);
        p.image('art9', 259, ry, 22);
        g.text(values[i] * n, 303, ry, 15, brown, 55);
      });
      g.text(
        rows.length ? '合计  ' + amount(s) + '  金币' : '果篮还是空的，去树上摘一颗吧',
        mid,
        y + h - 123,
        17,
      );
      g.button(
        'sell',
        rows.length ? '一键出售' : '去采摘',
        mid,
        y + h - 59,
        222,
        () => {
          if (!rows.length) {
            g.play();
            return;
          }
          void g.trade(
            (next) => {
              g.receipt = sell(next);
              return g.receipt > 0;
            },
            () => {
              g.flights = [];
              g.audio('coin');
              g.go('receipt');
            },
            g.builder.funding,
          );
        },
        'green',
        53,
        21,
      );
      break;
    }
    case 'receipt': {
      const back = () => (g.builder.funding ? g.builder.show(g, 'bill') : g.play());
      const y = g.panel('卖掉啦', 362, back);
      p.image('art9', mid, y + 111, 100);
      g.text('+ ' + g.receipt + ' 金币', mid, y + 193, 27, '#a55016');
      g.text('现在有 ' + s.coins + ' 金币', mid, y + 235);
      if (g.builder.funding) {
        g.button('continue', '回备料清单', mid, y + 301, 203, back);
        break;
      }
      g.button('continue', '回果园', 117, y + 301, 133, back, 'milk');
      g.button('plant', '去商店', 269, y + 301, 147, () => g.shop());
      break;
    }
    case 'journal': {
      const y = g.panel('收获手账', 570, () => g.play());
      g.button(
        'daily',
        '每日',
        70,
        y + 68,
        76,
        () => {
          g.weekly = false;
        },
        g.weekly ? 'milk' : 'green',
        44,
      );
      g.button(
        'weekly',
        '每周',
        153,
        y + 68,
        76,
        () => {
          g.weekly = true;
        },
        g.weekly ? 'green' : 'milk',
        44,
      );
      g.button(
        'draw',
        '转盘',
        237,
        y + 68,
        76,
        () => {
          g.drawBack = 'journal';
          g.go('draw');
        },
        'milk',
        44,
      );
      g.button('announcements', '信箱', 320, y + 68, 76, () => g.bulletins.open(g), 'milk', 44);
      g.text(
        g.weekly ? '周一零点刷新，未领奖励过期' : '前三项每日零点刷新，过期未领不保留',
        mid,
        y + 119,
        14,
      );
      (g.weekly ? weekly(s) : tasks(s)).forEach(({ name, now, goal, reward }, i) => {
        const cy = y + 175 + i * 84,
          done = !!((g.weekly ? s.rewards.claimed : s.claimed) & (1 << i));
        g.rect(mid, cy, 315, 73, '#fff9e9', 18, '#e9c380');
        p.image(
          (g.weekly ? ['art0', 'art8', 'watercan'] : ['art11', 'art0', 'art8', 'art10'])[i],
          76,
          cy,
          54,
        );
        g.text(name + '  ' + Math.min(now, goal) + '/' + goal, 168, cy - 13, 15, brown, 137);
        g.text('+' + reward + ' 金币', 164, cy + 13, 14, '#986122');
        g.button(
          'claim-' + i,
          done ? '已领' : now >= goal ? '领取' : '进行中',
          295,
          cy,
          87,
          () => {
            void g.trade(
              (next) => (g.weekly ? claimWeek(next, i) : claim(next, i)),
              () => {
                g.audio('coin');
                g.message('获得 ' + reward + ' 金币');
              },
            );
          },
          done || now < goal ? 'off' : 'green',
          39,
          15,
        );
      });
      if (g.canOffer)
        g.button('bonus', '果园礼物 · 视频领 30 金币', mid, y + 516, 268, () => g.gift(false));
      else g.text('累计采摘 ' + s.picked + ' 颗  ·  已种 ' + plantCount(s) + ' 棵', mid, y + 516);
      break;
    }
    case 'bonus': {
      const y = g.panel('果园礼物', 330, () => g.go(g.giftDraw ? 'draw' : 'journal'));
      p.image('art11', mid, y + 104, 110);
      g.text(
        g.giftDraw ? '完整观看后加抽一次，概率见转盘 ⓘ' : '完整观看一次视频，获得 30 金币',
        mid,
        y + 185,
        15,
        brown,
        309,
      );
      g.text('金币和加抽每天二选一，取消不消耗', mid, y + 213, 14);
      g.button(
        'watch',
        g.busy ? '等待播放完成' : '观看领取',
        mid,
        y + 271,
        205,
        () => void g.bonus(),
        g.busy ? 'off' : 'green',
      );
      break;
    }
    case 'invite':
    case 'arrival': {
      const visit = g.page === 'arrival',
        garden = visit ? g.card! : s;
      const y = g.panel(visit ? '来串门啦' : '果园明信片', 490, () => g.play());
      p.image(fruitArt(currentTree(garden).kind), 91, y + 141, 81);
      p.image(icon(garden.outfit + 16), mid, y + 129, 144);
      p.image(
        garden.dog >= 0
          ? icon(petItem(garden.dog))
          : garden.cat >= 0
            ? icon(petItem(garden.cat))
            : 'art13',
        305,
        y + 141,
        82,
      );
      g.text(
        plantCount(garden) +
          ' 棵树  ·  ' +
          names[16 + garden.outfit] +
          '  ·  ' +
          weatherLabel(garden) +
          ' · ' +
          (byId(garden.collection.layout[19])?.name ?? (night(garden) ? '星夜' : '白天')),
        mid,
        y + 224,
        18,
      );
      g.text(
        garden.lot.pieces.length
          ? '庭院已搭 ' + garden.lot.pieces.length + ' 件 · 能逗宠物，不能摘果或拆建'
          : '走进园里看风景，能逗宠物，不能摘果',
        mid,
        y + 259,
        15,
        brown,
        311,
      );
      if (visit) g.button('visit', '去逛逛', mid, y + 336, 204, () => g.arrive());
      else {
        const copy = g.host.canCopyCode;
        g.button(
          'share',
          '邀请朋友来玩',
          copy ? 121 : mid,
          y + 326,
          copy ? 154 : 214,
          () => void g.share(),
        );
        if (copy)
          g.button(
            'copy-yard',
            '复制果园码',
            275,
            y + 326,
            133,
            () => void g.share(true),
            'milk',
            46,
            16,
          );
        g.button(
          'preview',
          '看看朋友的视角',
          mid,
          y + 389,
          204,
          () => {
            g.card = readCard(postcard(s));
            g.arrive();
          },
          'milk',
          39,
          15,
        );
        if (g.host.readCode)
          g.button(
            'read',
            '使用果园码串门',
            mid,
            y + 447,
            204,
            () => void g.readInvitation(),
            'milk',
            39,
            15,
          );
      }
      break;
    }
    case 'settings': {
      const y = g.panel('果园设置', 602, () => g.go(g.returnPage));
      const settings: [string, 'music' | 'sound' | 'reduced' | 'buzz'][] = [
        ['背景音乐', 'music'],
        ['游戏音效', 'sound'],
        ['减弱动态', 'reduced'],
      ];
      if (g.host.buzz) settings.push(['轻震反馈', 'buzz']);
      settings.forEach(([label, key], i) => {
        const cy = y + 87 + i * (settings.length === 4 ? 58 : 78);
        g.p.image(
          { music: '@music', sound: '@sound', reduced: '@motion', buzz: '@vibrate' }[key],
          76,
          cy,
          39,
        );
        g.caption(label, 143, cy, 15, 91);
        g.button(
          key,
          s[key] ? '开启' : '关闭',
          284,
          cy,
          86,
          () => {
            s[key] = !s[key];
            g.persist();
            g.bg();
            if (key === 'sound') g.audio('pluck0');
          },
          s[key] ? 'green' : 'milk',
          37,
          15,
        );
      });
      g.p.image('@sliders', 76, y + 319, 36);
      g.caption('灵敏度', 134, y + 319, 14, 65);
      g.button(
        'slower',
        '−',
        198,
        y + 319,
        44,
        () => {
          s.sensitivity = Math.max(1, s.sensitivity - 1);
          g.persist();
        },
        s.sensitivity === 1 ? 'off' : 'milk',
        40,
        24,
      );
      g.text(['很慢', '慢', '适中', '快', '很快'][s.sensitivity - 1], 257, y + 319, 15);
      g.button(
        'faster',
        '＋',
        316,
        y + 319,
        44,
        () => {
          s.sensitivity = Math.min(5, s.sensitivity + 1);
          g.persist();
        },
        s.sensitivity === 5 ? 'off' : 'milk',
        40,
        20,
      );
      g.p.image('sun', 77, y + 375, 33);
      g.p.image('moon', 99, y + 382, 26);
      g.caption('昼夜', 139, y + 375, 14, 59);
      g.button(
        'theme',
        s.collection.layout[19] ? '恢复默认时光' : ['跟随时间', '白天', '星夜'][s.light],
        265,
        y + 375,
        132,
        () => {
          s.light = s.collection.layout[19] ? 0 : (s.light + 1) % 3;
          s.collection.layout[19] = 0;
          g.persist();
        },
        'milk',
        39,
      );
      g.button('help', '重看引导', mid - 75, y + 437, 138, () => g.go('help'), 'milk', 43, 16);
      g.button(
        'credits',
        '素材署名',
        mid + 75,
        y + 437,
        138,
        () => g.go('credits'),
        'milk',
        43,
        16,
      );
      g.button('resume', g.returnPage === 'home' ? '回到首页' : '继续采摘', mid, y + 500, 218, () =>
        g.go(g.returnPage),
      );
      if (g.returnPage !== 'home')
        g.button('home', '返回首页', mid, y + 559, 157, () => g.home(), 'milk', 36, 15);
      break;
    }

    case 'credits': {
      const y = g.panel('素材署名', 496, () => g.go('settings'));
      [
        '宠物与牧场模型、基础动作 · vinish.dev',
        'vinish.dev/free-3d-models/',
        'Orange Tabby · Siamese · Bengal',
        'British Shorthair · Corgi · Golden Retriever',
        'Border Collie · Siberian Husky',
        'Hen · Pekin Duck · Chick · Duckling',
        'Sheep · Dairy Cow · Bay Horse',
        'CC BY 4.0 · 已调整网格、材质和动作',
        'creativecommons.org/licenses/by/4.0/',
        '犬吠 · George vuf 1996（公有领域）',
        '猫叫 · George Miquilena（CC0）',
        '手部 · WebXR Generic Hand · Amazon (MIT)',
      ].forEach((line, i) => g.text(line, mid, y + 64 + i * 30, 14, brown, 312));
      g.button('credits-back', '回到设置', mid, y + 439, 194, () => g.go('settings'));
      break;
    }
    case 'help': {
      const y = g.panel('果园小贴士', 598, () => g.go('settings'));
      g.caption('按住图标看说明，滑出按钮再松手可取消', mid, y + 61, 14, 315);
      const pairs = [
        ['@steps', '@eye', '左杆走动，拖动环顾，双指缩放'],
        ['@orchard', 'lens', '点树靠近，用放大镜找熟果，点果采摘'],
        ['art8', 'market', '卖出果篮里的水果，去商店买树种'],
        ['satchel', 'map', '背包选种，在地图上点空地栽种'],
        ['@work', '@store', '锤子打开搭建图册，工具箱买建材'],
        ['@shift', '@select', '整理院子，框选喜欢的组合存成图纸'],
        ['@globe', 'art9', '点地球开新园，金币共享，果树各自长'],
        ['paw', 'cmdfetch', '点爪印找伙伴，抛球后等它叼回来'],
        ['barn', 'koi', '逛牧场、骑马，去鱼塘喂鱼划船'],
        ['hut', '@bed', '小屋里听音乐、写日记、躺下休息'],
        ['book', 'wheel', '手账领每日和每周奖励，转盘每天免费'],
        ['art13', 'cup', '邀请朋友赏景，联网查排行、互访点赞'],
        ['sign', '@landscape', '路牌回首页，风景图收起界面'],
      ];
      pairs.forEach(([a, b, t], i) => {
        const cy = y + 95 + i * 34;
        if (i % 2 === 0) g.rect(mid, cy, 317, 33, '#fff9ece8', 9);
        g.p.image(a, 58, cy, 28);
        g.p.image(b, 88, cy, 28);
        g.caption(t, 226, cy, 13, 239);
      });
      g.button('learn', '去试试看', mid, y + 547, 211, () => {
        g.guidance = true;
        g.play();
      });
      break;
    }
  }
}
