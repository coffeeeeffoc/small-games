import type { Game, Page } from './Game';
import { brown, mid, leaf, cream } from './Board';
import {
  seedling,
  water,
  origin,
  species,
  fruitArt,
  varieties,
  fruitValues,
  plantPrice,
  duration,
} from './Crops';
import {
  fresh,
  treeItem,
  boost,
  boostCost,
  openOrchard,
  unlocked,
  previewGarden,
  hasGarden,
  openingPrice,
  requiredVideos,
  type Save,
} from './Orchard';
import { byId } from './Collection';
import {
  localRegion,
  localNow,
  conditions,
  forecast,
  landscapes,
  rhythmCost,
  rhythms,
  spans,
  timeOfDay,
  hour,
} from './Climate';
const weatherName = (code: number) => byId(124 + code).name;
export function weatherLabel(s: Save) {
  const { region, city, weather } = conditions(s);
  return (
    city.name +
    ' ' +
    weatherName(region.weather) +
    (region.weather === weather ? '' : ' · 园内' + weatherName(weather))
  );
}
const roles = ['成树', '树苗', '种子一', '种子二'];
export class Planner {
  synced = false;
  choices = [0, 1, 2, 4];
  editing = 0;
  city = 0;
  previewCity = 0;
  snapshot?: Save;
  regionPage = 0;
  frequency = 0;
  span = 0;
  steps = 1;
  kind = 0;
  bookBack: Page = 'atlas';
  worldBack: Page = 'play';
  chooseCity(g: Game, preview = false) {
    const towns = g.garden.climate.policy.regions;
    return towns.find((r) => r.id === (preview ? this.previewCity : this.city)) ?? towns[0];
  }
  refreshPreview(g: Game) {
    this.snapshot = previewGarden(g.garden, this.previewCity);
  }
  renderGarden(g: Game) {
    if (g.page === 'sample') return g.gallery.sample(g);
    const s = g.garden;
    if ((g.page === 'city' || g.page === 'bloom') && this.snapshot) return this.snapshot;
    if (g.page === 'play' && g.clock - g.travelStart < 3.4 && !g.visitor) {
      const c = {
        ...s.climate,
        shift: s.climate.shift - this.steps * (1 - (g.clock - g.travelStart) / 3.4),
      };
      return { ...s, climate: c };
    }
    return s;
  }
  travel(g: Game) {
    const t = (g.clock - g.travelStart) / 3.4;
    const s = this.renderGarden(g);
    const y = g.h * 0.65;
    g.rect(mid, y, 265, 81, '#223226e8', 21, '#eedba5', 2);
    g.text('果园时间 +' + Math.ceil(this.steps * 12 * t) + ' 小时', mid, y - 19, 17, cream);
    g.text(
      ['', '清晨', '白天', '傍晚', '夜晚'][timeOfDay(s)] +
        ' · ' +
        weatherName(conditions(s).weather),
      mid,
      y + 4,
      15,
      cream,
    );
    g.progress(mid, y + 23, 213, t);
  }
  gallery(g: Game, group: number) {
    this.kind = 0;
    g.galleryBack = g.page;
    g.gallery.group = group;
    g.gallery.page = 0;
    g.go('gallery');
  }
  world(g: Game) {
    this.worldBack = g.page;
    this.regionPage = 0;
    void g.syncClimate();
    g.go('world');
  }
  calendar(g: Game, n: number) {
    this.kind = n;
    this.bookBack = g.page;
    g.go('calendar');
  }
  welcome(g: Game) {
    const y = g.panel('开园礼', 550, () => g.home());
    const r = this.chooseCity(g),
      c = g.save.climate,
      sky = forecast(r, g.save.now + c.skew, c.policy.seed);
    g.text('先选一处家，再挑四份开园礼', mid, y + 65, 17, leaf);
    g.rect(mid, y + 126, 310, 84, '#e7f1d2', 18, '#a8be79');
    g.text(
      r.name + ' · ' + sky.temp + '℃  ' + weatherName(sky.weather),
      mid,
      y + 111,
      18,
      brown,
      280,
    );
    g.text(landscapes[r.land] + '   换地区 ›', mid, y + 141, 15, leaf);
    g.hit('select-city', '选择地区', mid, y + 126, 310, 84, () => this.world(g));
    this.choices.forEach((n, i) => {
      const x = mid + (i % 2 ? 80 : -80),
        cy = y + 238 + 115 * Math.floor(i / 2);
      g.rect(x, cy, 151, 105, '#fff9e9', 16, '#d8ae73');
      g.p.image(fruitArt(n), x - 36, cy - 5, 61);
      g.text(roles[i], x + 30, cy - 19, 15, leaf);
      g.text(species[n], x + 30, cy + 5, 16, brown, 75);
      g.text('换一种 ›', x + 22, cy + 32, 13, '#9c6326');
      g.hit('choose-' + i, roles[i] + ' ' + species[n], x, cy, 150, 104, () => {
        this.editing = i;
        g.giftPage = Math.floor((n < 6 ? n : n - 2) / 6);
        g.go('choose');
      });
    });
    g.text('成树可直接采摘，树苗和种子在地图里种', mid, y + 438, 15, brown, 305);
    g.button(
      'settle',
      '在' + r.name + '安家',
      mid,
      y + 492,
      231,
      () =>
        void g.trade(
          (n) => openOrchard(n, r.id, this.choices),
          () => {
            g.yard.reset();
            g.play();
            g.audio('magic');
            g.message('左侧点背包选种，右侧点图鉴看生长日历', 5);
          },
        ),
    );
  }
  book(g: Game) {
    const choosing = g.page === 'choose';
    const y = g.panel(choosing ? '选择' + roles[this.editing] : '果园图鉴', 567, () =>
      g.go(choosing ? 'welcome' : 'play'),
    );
    g.text(
      choosing ? '点果实选择 · 点天数看生长日历' : '点卡片看成长日历和各阶段价格',
      mid,
      y + 63,
      15,
      leaf,
    );
    const kinds = species.map((_, i) => i).filter((i) => !choosing || (i !== 6 && i !== 7));
    const size = choosing ? 6 : 8,
      page = choosing ? g.giftPage : g.atlasPage;
    g.pager(
      choosing ? 'gift' : 'atlas',
      page,
      Math.ceil(kinds.length / size),
      y + (choosing ? 390 : 458),
      (next) => {
        if (choosing) g.giftPage = next;
        else g.atlasPage = next;
      },
    );
    for (const [slot, n] of kinds.slice(page * size, (page + 1) * size).entries()) {
      const x = mid + (slot % 2 ? 81 : -81),
        top = y + 125 + 88 * Math.floor(slot / 2),
        v = varieties[n];
      const selected = choosing && n === this.choices[this.editing];
      const open = unlocked(g.save, n);
      g.rect(
        x,
        top,
        155,
        81,
        selected ? '#e2efbe' : '#fff9e9',
        16,
        selected ? '#628138' : '#dcb777',
        1.5,
      );
      if (open) g.p.image(fruitArt(n), x - 39, top, 65);
      else g.text('?', x - 39, top, 30);
      g.text(open ? species[n] : '隐藏树', x + 29, top - 15, 16, brown, 86);
      const timing = () => this.calendar(g, n);
      g.hit('kind-' + n, species[n], x, top, 155, 81, () => {
        if (!choosing) return timing();
        this.choices[this.editing] = n;
        g.go('welcome');
      });
      if (choosing) {
        g.paper(x + 30, top + 20, 77, 33, 'milk', 16);
        g.hit('days-' + n, '生长日历', x + 30, top + 21, 80, 44, timing);
      }
      g.text('成熟 ' + v.days + ' 天', x + 30, top + 20, 14, leaf, 76);
    }
    if (choosing) {
      g.text('成树即摘 · 初次挂果 3 颗', mid, y + 431, 17, leaf);
      g.text('每项都可以重新选择，安家后生效', mid, y + 453, 14);
      g.button('confirm-kind', '保留选择', mid, y + 510, 190, () => g.go('welcome'));
    } else {
      g.button(
        'plants-book',
        '花草与装饰',
        115,
        y + 512,
        146,
        () => this.gallery(g, 0),
        'milk',
        44,
        16,
      );
      g.button(
        'weather-book',
        '天气与时光',
        275,
        y + 512,
        146,
        () => this.gallery(g, 5),
        'green',
        44,
        16,
      );
    }
  }
  previewBloom(g: Game) {
    const n = this.kind,
      v = varieties[n];
    const image = fresh(g.save.now);
    const start = image.now - Math.floor((v.sapling + 0.7 * (v.bearing - v.sapling)) * 24 * hour);
    const tree = seedling(n, start, origin);
    water(tree, start);
    image.plots[origin] = tree;
    image.climate.city = g.save.climate.city;
    image.collection.layout[18] = 125;
    image.light = 1;
    this.snapshot = image;
    g.yard.tour.reset();
    g.yard.tour.tree(image, true);
    g.yard.tour.zoom = 1.34;
    g.go('bloom');
  }
  timing(g: Game) {
    const n = this.kind,
      v = varieties[n];
    const y = g.panel(species[n] + ' · 成长', 525, () => g.go(this.bookBack));
    g.p.image(fruitArt(n), mid, y + 109, 113);
    g.text('从种子浇水起算 · 离线也生长', mid, y + 184, 15, leaf);
    const times = [v.sapling, v.bearing, v.days];
    times.forEach((d, i) => {
      const cy = y + 227 + i * 48;
      g.rect(mid, cy, 305, 42, i === 2 ? '#e4efc8' : '#fff8e5', 14);
      g.text('第 ' + d + ' 天', 103, cy, 16, leaf, 105);
      g.text(['小树苗', '初次挂果 · 可摘 3 颗', '成树 · 每轮 12 颗'][i], 245, cy, 16, brown, 177);
    });
    g.text(
      '种子 ' +
        plantPrice(n, 0) +
        '　树苗 ' +
        plantPrice(n, 1) +
        '　成树 ' +
        plantPrice(n, 2) +
        ' 金币',
      mid,
      y + 378,
      15,
      brown,
      315,
    );
    g.text(
      '每颗 ' + fruitValues[n] + ' 金币 · 盛果期每 ' + v.period / hour + ' 小时一轮',
      mid,
      y + 410,
      15,
      leaf,
    );
    g.button('bloom', '花期预览', 114, y + 467, 144, () => this.previewBloom(g), 'milk', 46, 16);
    if (this.bookBack === 'atlas' && unlocked(g.save, n))
      g.button('calendar-shop', '到商店选购', 274, y + 467, 144, () => {
        g.shopBack = 'atlas';
        g.tab = 0;
        g.grade = 0;
        g.selected = treeItem(n);
        g.shopPage = Math.floor(n / 8);
        g.quantity = 1;
        g.go('detail');
      });
    else g.button('close-calendar', '知道了', 274, y + 467, 144, () => g.go(this.bookBack));
  }
  worldPage(g: Game) {
    const y = g.panel('果园天气', 602, () => g.go(this.worldBack));
    const intro = this.worldBack === 'welcome',
      s = g.garden,
      c = s.climate;
    const places = c.policy.regions;
    const cur = intro ? this.chooseCity(g) : localRegion(s);
    const info = forecast(cur, localNow(s) + c.skew, c.policy.seed);
    g.text(
      intro ? '选个喜欢的地方 · 首次免费' : weatherLabel(s) + '  ' + info.temp + '℃',
      mid,
      y + 62,
      17,
      leaf,
      310,
    );
    g.text(
      c.until > localNow(s) && !intro
        ? '天气券剩余 ' +
            (c.until - localNow(s) >= 24 * hour ? '24 小时' : duration(c.until - localNow(s)))
        : '虚构地区 · 模拟天气每日更新',
      mid,
      y + 91,
      14,
      brown,
      314,
    );
    const pages = Math.ceil(places.length / 8);
    if (this.regionPage >= pages) this.regionPage = 0;
    places.slice(this.regionPage * 8, this.regionPage * 8 + 8).forEach((r, i) => {
      const x = mid + (i % 2 ? 81 : -81),
        cy = y + 150 + 88 * Math.floor(i / 2);
      const data = forecast(r, localNow(s) + c.skew, c.policy.seed),
        active = cur.id === r.id;
      g.rect(
        x,
        cy,
        155,
        82,
        active ? '#e3f1c8' : '#fff9e9',
        14,
        active ? '#6c9048' : '#dbb779',
        1.4,
      );
      const weather = byId(data.weather + 124);
      g.rect(
        x - 52,
        cy - 16,
        20,
        20,
        '#' + weather.color.toString(16).padStart(6, '0'),
        10,
        '#a38250',
      );
      g.text(
        r.name +
          (!intro && !g.visitor && hasGarden(s, r.id)
            ? c.city === r.id
              ? ' · 当前'
              : ' · 已开'
            : ''),
        x + 13,
        cy - 16,
        17,
        brown,
        104,
      );
      g.text(weather.name + '  ' + data.temp + '℃', x, cy + 16, 15, leaf, 141);
      g.hit('city-' + r.id, r.name + ' ' + weather.name, x, cy, 155, 82, () => {
        this.previewCity = r.id;
        this.refreshPreview(g);
        const rig = g.yard.tour;
        rig.reset();
        rig.feet = [3.2, 0, 7.5];
        rig.yaw = -0.28;
        rig.pitch = 0.08;
        g.go('city');
      });
    });
    const footer = c.policy.regions.length > 8;
    if (footer)
      g.button(
        'cities-next',
        '换一页',
        mid,
        y + 487,
        130,
        () => (this.regionPage = (this.regionPage + 1) % pages),
        'milk',
        40,
        15,
      );
    else
      g.text(
        intro || g.visitor
          ? '点地区，自由环顾预览'
          : c.city < 0
            ? '为已有果园免费选址'
            : g.host.ads?.available
              ? '新园需完整观看 3 次视频 · 已开免费切换'
              : '开新园 ' + openingPrice + ' 金币 · 已开免费切换',
        mid,
        y + 477,
        15,
      );
    if (g.visitor || intro)
      g.button('finish-world', '返回', mid, y + 546, 162, () => g.go(this.worldBack));
    else {
      g.button(
        'rhythm',
        '天气节奏',
        114,
        y + 546,
        143,
        () => {
          this.frequency = c.frequency;
          this.span = c.span;
          g.go('rhythm');
        },
        'milk',
      );
      g.button('weather-tickets', '天气券', 276, y + 546, 143, () => this.gallery(g, 5));
    }
  }
  cityPage(g: Game) {
    const r = this.chooseCity(g, true),
      s = g.garden,
      c = s.climate,
      y = g.h - 114;
    const data = forecast(r, localNow(s) + c.skew, c.policy.seed);
    const intro = this.worldBack === 'welcome';
    const here = c.city === r.id,
      own = hasGarden(s, r.id) || c.city < 0;
    const ad = !!g.host.ads?.available;
    const title = intro
      ? '选这里'
      : g.visitor
        ? '仅供预览'
        : here
          ? '进入果园'
          : own
            ? c.city < 0
              ? '免费选址'
              : '切换果园'
            : ad
              ? '看视频开园 ' + s.videos[r.id] + '/' + requiredVideos
              : '开园 −' + openingPrice;
    g.rect(mid, y, 343, 183, '#fff3d9f2', 23, '#c79154', 2);
    g.text(r.name + ' · ' + landscapes[r.land], mid, y - 57, 20);
    g.text(
      weatherLabel(this.snapshot ?? s) +
        ' ' +
        data.temp +
        '℃' +
        (intro || g.visitor || own ? '' : ' · 余额 ' + s.coins),
      mid,
      y - 22,
      15,
      leaf,
      322,
    );
    g.button('close', '返回', 96, y + 42, 98, () => g.go('world'), 'milk');
    g.button(
      'choose-city',
      g.busy ? '视频播放中' : title,
      243,
      y + 42,
      177,
      () => {
        if (intro) {
          this.city = r.id;
          return g.go('welcome');
        }
        if (!g.visitor) void g.enterRegion(r.id);
      },
      g.busy || (!intro && (g.visitor || (!own && !ad && s.coins < openingPrice)))
        ? 'off'
        : 'green',
      46,
      16,
    );
    g.tag('滑动环顾 · 点地面行走 · 双指缩放', mid, 38, 268);
    if (!intro && !g.visitor && !own)
      g.tag(ad ? '每次看完保存进度，第三次开园' : '独立经营 · 新园含一棵苹果树', mid, y - 127, 262);
  }
  rhythmPage(g: Game) {
    const c = g.save.climate,
      ad = g.host.ads?.available;
    const y = g.panel('天气节奏', 466, () => g.go('world'));
    g.text('自然天气每天更新，可加入短时变化', mid, y + 69, 15, leaf);
    g.text('每天额外变化', mid, y + 118, 17);
    for (let i = 0; i < 3; i++) {
      const x = mid + 104 * (i - 1);
      g.button(
        'freq-' + i,
        i ? rhythms[i] + ' 次' : '不加',
        x,
        y + 165,
        94,
        () => (this.frequency = i),
        this.frequency === i ? 'green' : 'milk',
        44,
        16,
      );
    }
    g.text('每次持续', mid, y + 228, 17);
    for (let i = 0; i < 3; i++)
      g.button(
        'span-' + i,
        spans[i] + ' 小时',
        mid + 104 * (i - 1),
        y + 276,
        94,
        () => (this.span = i),
        !this.frequency ? 'off' : this.span === i ? 'green' : 'milk',
        44,
        16,
      );
    const same = this.frequency === c.frequency && (!this.frequency || this.span === c.span);
    g.text('当地气温决定天气种类 · 天气券优先', mid, y + 334, 14, leaf, 310);
    g.button(
      'apply-rhythm',
      g.busy
        ? '视频播放中'
        : same
          ? '当前设置'
          : ad
            ? '看完整视频后修改'
            : g.save.coins < rhythmCost
              ? '金币不足'
              : '确认修改 −' + rhythmCost + ' 金币',
      mid,
      y + 399,
      251,
      () => void g.adjustWeather(),
      same || g.busy || (!ad && g.save.coins < rhythmCost) ? 'off' : 'green',
    );
  }
  accelerate(g: Game) {
    const s = g.save,
      y = g.panel('果园时钟', 427, () => g.go('shop'));
    g.text('全园快进，已浇水的果树一起生长', mid, y + 71, 16, leaf, 311);
    g.text('今日还可快进 ' + (2 - s.climate.spent) * 12 + ' 小时', mid, y + 113, 18);
    for (const i of [1, 2])
      g.button(
        'boost-' + i,
        '+' + i * 12 + ' 小时',
        mid + (i === 1 ? -77 : 77),
        y + 175,
        135,
        () => (this.steps = i),
        i + s.climate.spent > 2 ? 'off' : this.steps === i ? 'green' : 'milk',
      );
    g.text('切回自然昼夜，未采果可能进入下一轮', mid, y + 235, 15, brown, 314);
    g.text('任务、抽奖和天气券仍按现实时间计算', mid, y + 267, 14, leaf, 320);
    const fee = boostCost(s, this.steps);
    g.text('按树数计价 · 余额 ' + s.coins, mid, y + 311, 14);
    g.button(
      'apply-boost',
      s.climate.spent === 2
        ? '今日已用完'
        : s.coins < fee
          ? '还差 ' + (fee - s.coins) + ' 金币'
          : '快进 ' + this.steps * 12 + ' 小时 −' + fee,
      mid,
      y + 367,
      235,
      () =>
        void g.trade(
          (n) => boost(n, this.steps),
          () => {
            g.play();
            g.audio('magic');
            g.camera.resetZoom(true);
            if (s.reduced) g.message('时间已推进 ' + this.steps * 12 + ' 小时');
            else g.travelStart = g.clock;
          },
        ),
      s.coins < fee || this.steps + s.climate.spent > 2 ? 'off' : 'green',
    );
  }
}
