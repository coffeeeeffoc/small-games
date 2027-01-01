import { conditions, displayTime } from './Climate';
import { physicalPieces, screened } from './Walkways';
import { weatherLabel } from './Planner';
import { petCommandIcon, weatherIcon } from './Signs';
import { earlyFruit } from './Crops';
import type { Game } from './Game';
import { brown, cream, mid } from './Board';
import {
  currentTree,
  icon,
  names,
  petItem,
  night,
  petNames,
  plantCount,
  tasks,
  total,
} from './Orchard';
import {
  available,
  count,
  duration,
  full,
  nextRipe,
  phase,
  phases,
  progress,
  rowName,
  species,
} from './Crops';
import { atPlot, treeSize } from './Botany';
import { clamp, project, smooth, along, up } from './Geometry';
import { weekly } from './Rewards';
import { cabinActions } from './CabinMenu';

import { pondCount } from './Husbandry';
import { petMood } from './Pets';

function gearY(g: Game) {
  return g.belowMenu(g.right - 65, g.safeY(36), 110, 50);
}
function gear(g: Game, title = false) {
  const y = title ? g.safeY(36) : gearY(g);
  const x =
    title && g.tap && g.belowMenu(g.right - 35, y, 50, 50) > y
      ? g.tap.rightAt(g.w - 10, y - 25, 50) - g.pad - 25
      : g.right - 35;
  g.chip('settings', '设置与暂停', 'art14', x, y, () => g.settings());
}
export function drawTitle(g: Game) {
  const { h, p } = g;
  const t = g.save.reduced ? 0 : g.t;
  p.image('logo', mid, h * 0.204 + Math.sin(t * 1.21) * 2, 340, 170);
  g.button(
    'start',
    g.save.picked ? '继续逛果园' : '进入果园',
    mid,
    h * 0.841,
    245,
    () => g.play(),
    'green',
    60,
    24,
  );
  if (!g.save.welcome)
    g.button(
      'estates',
      '世界果园 · ' + (g.save.estates.length + 1) + ' / ' + g.save.climate.policy.regions.length,
      mid,
      h * 0.938,
      190,
      () => g.planner.world(g),
      'milk',
      42,
      16,
    );
  if (g.host.debug) {
    p.image('art9', g.left + 28, 35, 26);
    g.text(g.save.coins + ' +', g.left + 79, 35, 17, cream, 76, '#382716');
    g.hit('title-coins', '试用金币', g.left + 60, 35, 110, 46, () => g.developerCoins());
  }
  const sideY = h * 0.43;
  g.tool('backpack', '背包', 'satchel', g.right - 43, sideY, () => g.openBag(), 56);
  g.tool('mailbox', '信箱', 'mailbox', g.left + 43, sideY, () => g.bulletins.open(g), 56);
  g.bulletins.home(g);
  if (g.bulletins.hasGrant(g)) badge(g, g.left + 65, sideY - 26, '!');

  gear(g, true);
}
function badge(g: Game, x: number, y: number, label: string) {
  g.rect(x, y, Math.max(19, label.length * 8 + 13), 20, '#b64125', 11, '#fff7dd', 1.6);
  g.text(label, x, y, 12, cream, 64);
}
function centerY(g: Game) {
  const left = g.left + 8;
  const width = mid + 40 - left;
  return g.belowMenu(left + width / 2, g.safeY(36), width, 50);
}
function climateButton(g: Game) {
  const s = g.garden,
    w = conditions(s).weather;
  const title = weatherLabel(s);
  const narrow = gearY(g) > 36 && g.w < 460;
  const y = centerY(g) + 56;
  const { city } = conditions(s);
  g.rect(mid, y, narrow ? 142 : 169, 45, '#18311da1', 19, '#fff5c851');
  g.p.image('@globe', mid - (narrow ? 49 : 60), y, 34);
  g.p.image(weatherIcon(w), mid + (narrow ? 48 : 59), y, 31);
  g.caption(city.name, mid, y - 9, 14, narrow ? 61 : 76, true);
  g.text(displayTime(s), mid, y + 10, 13, '#fff7cc', 68, '#243829');
  g.hit('world', '世界果园 · 果园天气 ' + title, mid, y, narrow ? 138 : 210, 47, () =>
    g.planner.world(g),
  );
}
type Shortcut = [string, string, string, () => void];
function shortcuts(g: Game) {
  const { save: s } = g;
  const left: Shortcut[] = [
    ['invite', '邀请', 'art13', () => g.go('invite')],
    ['tasks', '手账', 'book', () => g.go('journal')],
    [
      'wheel-open',
      '转盘',
      'wheel',
      () => {
        g.drawBack = 'play';
        g.go('draw');
      },
    ],
    ['go-home', '首页', 'sign', () => g.home()],
    ['backpack', '背包', 'satchel', () => g.openBag()],
  ];
  const right: Shortcut[] = [
    ['atlas', '图鉴', 'almanac', () => g.go('atlas')],
    ['farm', '牧场', 'barn', () => g.visit('pasture')],
    ['pond', '鱼塘', 'koi', () => g.visit('pond')],
    ['cabin', '小屋', 'hut', () => g.visit('cabin')],
    ['mailbox', '信箱', 'mailbox', () => g.bulletins.open(g)],
  ];
  const step = clamp(Math.floor((g.h - 349) / 5), 52, 56);
  // Native debug builds do not have a floating DOM toggle. Measure the
  // actual draggable H5 control, then pack both visible lists from one top.
  let top = 94;
  const overlay = g.overlay?.();
  if (
    overlay &&
    (overlay.left < 67 || overlay.right > g.w - 67) &&
    overlay.bottom > top - 26 &&
    overlay.top < top + step * 4 + 26
  ) {
    top = clamp(overlay.bottom + 29, top, g.h - 251 - step * 4);
  }
  for (let side = 0; side < 2; side++) {
    const list = side ? right : left;
    const x = side ? g.right - 35 : g.left + 35;
    list.forEach(([id, label, art, run], row) => {
      const y = Math.max(top, (side ? gearY(g) : centerY(g)) + 54) + step * row,
        pressed = g.pressed === id ? 2 : 0;
      g.paper(x, y + pressed, 47, 49, 'milk', 18);
      g.p.image(art, x, y + pressed, 40);
      g.hit(id, label, x, y, 50, 50, run);
      if (id === 'mailbox' && g.bulletins.hasGrant(g)) badge(g, x + 19, y - 19, '!');
      if (id === 'wheel-open' && !s.rewards.drawn) badge(g, x + 19, y - 19, '1');
      if (
        id === 'tasks' &&
        (weekly(s).some((t, i) => !(s.rewards.claimed & (1 << i)) && t.now >= t.goal) ||
          tasks(s).some((t, i) => !(s.claimed & (1 << i)) && t.now >= t.goal))
      )
        badge(g, x + 19, y - 19, '!');
    });
  }
}
function status(g: Game) {
  const { p, left, right, save: s } = g;
  gear(g);
  if (!g.visitor)
    g.button('scenery', '赏景', mid + 5, centerY(g), 70, () => g.scenery(), 'milk', 37, 14);
  if (g.visitor) {
    g.button('return', '回家', left + 52, centerY(g) + 1, 86, () => g.leave(), 'green', 42);
    g.tag('正在做客 · 只看不摘', mid, centerY(g) + 1, 162);
    if (g.camera.mode === 'walk') climateButton(g);
    return;
  }
  const x = left + 36,
    cy = centerY(g);
  g.paper(x + 61, cy, 103, 34, 'milk', 18);
  p.image('art9', x + 36, cy, 23);
  g.text(s.coins + (g.host.debug ? ' +' : ''), x + 76, cy, 16, cream, 60, '#382716');
  if (g.host.debug) g.hit('funds', '试用金币', x + 66, cy, 82, 46, () => g.developerCoins());
  g.paper(x, cy, 52, 52, 'milk', 28);
  p.image(icon(16 + s.outfit), x, cy - 1, g.pressed === 'outfit' ? 43 : 49);
  g.hit('outfit', '装扮 · 打开商店', x, cy, 56, 56, () => g.shop(4));
  const dark = night(s);
  g.chip(
    'light',
    dark ? '当前星夜，点击切换白天' : '当前白天，点击切换星夜',
    dark ? 'moon' : 'sun',
    right - 95,
    gearY(g),
    () => {
      s.light = night(s) ? 1 : 2;
      s.collection.layout[19] = 0;
      g.persist();
      g.message('已切换到' + (s.light === 1 ? '白天' : '星夜') + '，设置中可跟随时间');
    },
  );
  if (g.camera.mode === 'walk') {
    climateButton(g);
    shortcuts(g);
  }
}
// Reserve the controls and the projected tree/door first. A name can move
// a little to either side of the pet, but must not cover another name.
function showNames(g: Game, names: { label: string; x: number; y: number; depth: number }[]) {
  const placed: { x: number; y: number }[] = [];
  for (const tag of names.sort((a, b) => a.depth - b.depth)) {
    const y = tag.y;
    if (y < 139 || y > g.h - 229 || (g.note && Math.abs(y - g.h + 243) < 37)) continue;
    for (const delta of [0, tag.x < mid ? -32 : 32, tag.x < mid ? 32 : -32]) {
      const x = tag.x + delta;
      if (x < g.left + 32 || x > g.right - 32) continue;
      if (placed.some((p) => Math.abs(x - p.x) < 64 && Math.abs(y - p.y) < 37)) continue;
      if (
        g.hits.some(
          (a) =>
            (a.role === 'ui' || a.role === 'stick') &&
            Math.abs(x - a.x) < a.w * 0.5 + 32 &&
            Math.abs(y - a.y) < a.h * 0.5 + 19,
        )
      )
        continue;
      g.tag(tag.label, x, y, 57, 12);
      placed.push({ x, y });
      break;
    }
  }
}
function world(g: Game) {
  const names: { label: string; x: number; y: number; depth: number }[] = [];
  const { garden: s, camera: c, p, pad, h } = g;
  const trees = g.yard.trees(s);
  if (!g.quiet)
    for (const q of trees) {
      const t = s.plots[q.plot]!;
      g.hit(
        'tree-' + q.plot,
        '靠近' + rowName(q.plot) + '的' + species[t.kind] + '树',
        q.x - pad,
        q.y,
        q.w,
        q.h,
        () => g.inspect(q.plot),
        'tree',
      );
    }
  if (!g.visitor)
    for (const f of g.yard.berries(s, trees)) {
      const t = s.plots[f.plot]!;
      const x = f.x - pad,
        y = f.y;
      const id = 'pick-' + (f.plot === s.tree ? '' : f.plot + '-') + f.site;
      g.hit(
        id,
        (t.kind === 4 && f.radius < 6 ? '放大' : '采摘') + species[t.kind] + ' ' + (f.site + 1),
        x,
        y,
        f.w,
        f.h,
        () => g.pluck(f),
        'fruit',
      );
    }
  if (g.quiet) return names;
  for (const pet of g.yard.kennel.pets) {
    if (c.mode === 'tree') continue;
    const watched = c.mode === 'pet' && pet.id === c.watching;
    if (!watched && screened(physicalPieces(s.lot), c.view.eye, pet.center)) continue;
    const pt = project(c.view, watched && c.zoom > 1.6 ? pet.watch.face : pet.center);
    if (pt.z < 0.07 || pt.z > 9 || pt.x < 0 || pt.x > g.w || pt.y < 0 || pt.y > h) continue;
    const x = pt.x - pad,
      y = pt.y,
      r = pt.scale * pet.rig.height;
    if (watched) {
      if (g.t - g.touched < 1.45)
        g.text(
          '♥',
          x + Math.min(72, r * 0.32),
          Math.max(153, y - r * 0.47 - 15 * (g.t - g.touched)),
          25,
          '#df5439',
          44,
          '#ffeed1',
        );
      if (pet.state === 'sleep')
        g.text('Z z', x + Math.min(68, r * 0.24), y - r * 0.3, 19, cream, 76, '#71553d');
      g.hit(
        'pet-' + pet.id,
        '摸摸' + petNames[pet.id],
        x,
        y,
        Math.min(g.w * 0.9, r * 1.14),
        r,
        () => {
          pet.pet();
          g.touched = g.t;
          g.audio('heart');
        },
        'pet',
      );
    } else if (c.mode === 'walk') {
      g.hit(
        'pet-' + pet.id,
        '看看' + petNames[pet.id],
        x,
        y,
        r,
        r,
        () => g.watchPet(pet.id),
        'pet',
      );
      if (pt.z < 3.7 && y - r * 0.55 < h - 222)
        names.push({ label: petNames[pet.id], x, y: y - r * 0.55 - 18, depth: pt.z });
    }
  }
  return names;
}
function basket(g: Game, x: number, y: number) {
  const n = total(g.save.basket);
  g.tool('basket', '果篮', 'art8', x, y, () => g.go('basket'), g.t - g.bounce < 0.18 ? 61 : 55);
  const displayed = n - g.flights.length;
  if (displayed > 0) badge(g, x + 21, y - 25, displayed > 999 ? '999+' : String(displayed));
}
function rowingRow(g: Game) {
  return g.camera.boatThird ? g.h - 82 : Math.round(g.h * 0.683);
}
function stick(g: Game) {
  const x = g.left + 66,
    y = g.camera.boat ? rowingRow(g) - 29 : g.h - 166,
    d = g.camera.stick;
  g.rect(x, y, 103, 103, '#182e2763', 55, '#fff9dfac', 1.8);
  for (const sign of [-1, 1]) {
    g.text(sign < 0 ? '‹' : '›', x + sign * 40, y - 2, 27, cream, 20);
    g.text(sign < 0 ? '▲' : '▼', x, y + sign * 39, 12, cream, 20);
  }
  g.rect(x + d[0] * 28, y + d[1] * 28, 44, 44, '#f9eac5c7', 22, '#fffbdfef', 2);
  g.p.image(g.camera.boat ? '@boat' : '@steps', x + d[0] * 28, y + d[1] * 28, 34);
  g.hit('move', g.camera.boat ? '划桨移动' : '前后左右走动', x, y, 113, 113, () => {}, 'stick');
  if (g.camera.waypoint) {
    const a = project(g.camera.view, g.camera.waypoint);
    if (a.z > 0) g.p.image('halo', a.x - g.pad, a.y, 55, 22);
  }
}
function walk(g: Game) {
  const { h, visitor, save: s } = g;
  const y = h - 54;
  stick(g);
  if (Math.abs(g.camera.zoom - 1) > 0.01)
    g.button(
      'normal-view',
      g.camera.zoom.toFixed(1) + '× · 复位',
      mid,
      h - 190,
      115,
      () => {
        g.camera.zoom = 1;
      },
      'milk',
      38,
      14,
    );
  if (visitor) {
    if (g.garden.pets)
      g.tool('guest-pets', '伙伴', 'paw', g.left + 51, y, () => g.go('companions'));
    g.tool('map', '地图', 'map', g.right - 51, y, () => g.map());
    if (g.neighbors.owner)
      g.button(
        'like',
        g.neighbors.liked ? '已点赞' : '送个赞',
        mid,
        y,
        132,
        () => void g.neighbors.request(g, { action: 'like', owner: g.neighbors.owner }),
        g.neighbors.liked || g.neighbors.busy ? 'off' : 'green',
      );
    else g.button('leave', '离开果园', mid, y, 133, () => g.leave(), 'milk');
    return;
  }
  const x = g.basketX;
  g.tool(
    'build',
    s.lot.job ? '继续施工' : g.builder.canResume(s) ? '继续备料' : '搭建',
    '@work',
    g.right - 59,
    h - 159,
    () => g.builder.enter(g),
    65,
    true,
  );
  if (!s.buildGuide) g.p.image('art11', g.right - 34, h - 186, 28);
  g.builder.actions(g);
  basket(g, x, y);
  g.tool('shop', '商店', 'market', x + 70, y, () => g.shop());
  g.tool('map', '地图', 'map', x + 140, y, () => g.map());
  if (g.onlineRank) g.tool('ranking', '排行', 'cup', x + 280, y, () => g.neighbors.open(g));
  g.tool('pets', '伙伴', 'paw', x + 210, y, () => {
    if (!s.pets) g.shop(3);
    else if (s.pets & (s.pets - 1)) g.go('companions');
    else g.watchPet(Math.log2(s.pets));
  });
  const door = g.cabinDoor();
  if (door && door.z < 18 && door.x > 39 && door.x < g.w - 39 && door.y > 125 && door.y < h - 204) {
    g.tag('进屋', door.x - g.pad, door.y, 72, 15);
    g.hit('enter-hut', '进屋', door.x - g.pad, door.y, 92, 87, () => g.visit('cabin'));
  }
  const nearby = g.yard
    .trees(s)
    .filter((t) => t.x > 0 && t.x < g.w && t.y < h * 0.72 && t.y > h * 0.09)
    .sort((a, b) => Math.abs(a.x - g.w / 2) + a.z * 6 - Math.abs(b.x - g.w / 2) - b.z * 6)[0];
  if (nearby && !g.note) {
    const t = s.plots[nearby.plot]!;
    const label =
      species[t.kind] +
      '树  ·  ' +
      (available(t, s.now)
        ? '可摘 ' + count(available(t, s.now))
        : phase(t, s.now) === 6
          ? '本批已摘完'
          : ' ' + phases[phase(t, s.now)]);
    const cx = clamp(nearby.x - g.pad, g.left + 100, g.right - 100),
      cy = clamp(nearby.y + nearby.h * 0.53 + 22, 167, h - 251);
    g.tag(label, cx, cy, 161, 14);
    g.hit('inspect', '近看' + species[t.kind] + '树', cx, cy, 162, 42, () =>
      g.inspect(nearby.plot),
    );
  }
  if (
    !g.note &&
    nearby &&
    !g.hits.some((h) => h.id === 'use-piece') &&
    !g.camera.walking &&
    (!s.guided || g.guidance)
  )
    g.tag('点树靠近，点果摘下', mid, h - 141, 139, 13);
}
function zoom(g: Game, titleY: number) {
  const { camera: c, right, h } = g;
  const x = right - 35,
    y = Math.max(clamp(h * 0.216, 145, 184), g.tap ? titleY + 54 : 0);
  g.button('zoom-in', '＋', x, y, 43, () => c.zoomBy(g.garden, 1.65), 'milk', 43, 22);
  g.tag(c.zoom.toFixed(c.zoom < 10 ? 1 : 0) + '×', x, y + 43, 57, 12);
  g.button('zoom-out', '−', x, y + 87, 43, () => c.zoomBy(g.garden, 1 / 1.65), 'milk', 43, 24);
  if (c.mode === 'tree')
    g.button('whole', '全树', x, y + 146, 52, () => c.resetZoom(g.save.reduced), 'milk', 38, 14);
}
function branch(g: Game) {
  const { camera: c, garden: s, h } = g,
    t = currentTree(s);
  const stage = phase(t, s.now),
    left = count(available(t, s.now)),
    done = t.picked === full;
  const dry = !t.ripeAt;
  const next = nextRipe(t, s.now),
    later = next > s.now ? duration(next - s.now) : '';
  const name = rowName(s.tree) + '  ' + species[t.kind] + '树';
  const info = dry
    ? '待浇水'
    : earlyFruit(t, s.now)
      ? '初次挂果 · 可摘 ' + left + ' 颗'
      : stage !== 6
        ? phases[stage]
        : left
          ? (g.visitor ? '成熟 ' : '可摘 ') + left + ' 颗'
          : g.visitor
            ? '本批已采完'
            : later + '后成熟';
  const compact = g.host.debug && g.w < 480;
  const titleY = Math.max(91, Math.max(gearY(g), centerY(g)) + 55);
  g.tag(name + '   ·   ' + info, mid, titleY, compact ? 182 : 254, compact ? 13 : 15);
  zoom(g, titleY);
  const y = h - 55;
  const back = () => {
    g.shopTrail = false;
    c.back(g.save.reduced);
  };
  g.button('back-walk', '回园', g.left + 45, y, 72, back, 'milk', 44, 16);
  if (plantCount(s) > 1) {
    for (const dir of [-1, 1]) {
      const nextPlot = () => {
        for (let i = 1; i < s.plots.length; i++) {
          const j = (s.tree + i * dir + s.plots.length) % s.plots.length;
          if (s.plots[j]) {
            g.inspect(j, true);
            return;
          }
        }
      };
      g.button(
        dir < 0 ? 'prev' : 'next',
        dir < 0 ? '‹' : '›',
        mid + dir * (compact ? 119 : 157),
        titleY,
        42,
        nextPlot,
        'milk',
        38,
        26,
      );
    }
  }
  if (!g.visitor) {
    basket(g, g.right - 43, y);
    if (g.shopTrail)
      g.button(
        'back-shop',
        '回商店',
        g.left + 43,
        161,
        76,
        () => g.openPreviousShop(),
        'milk',
        43,
        15,
      );
    else g.chip('shop', '商店', 'market', g.left + 35, 161, () => g.shop());
    g.chip('map', '果园地图', 'map', g.left + 35, 216, () => g.map());
  } else g.tool('map', '地图', 'map', g.right - 43, y, () => g.map());
  const needsFeed = !dry && stage > 0 && stage < 6 && !g.visitor && t.feed < 0;
  const ripe = stage === 6 && left > 0;
  if (stage >= 2 && (needsFeed || done || ripe)) {
    g.button(
      'bug',
      '瓢虫',
      g.left + 35,
      g.visitor ? 166 : 272,
      52,
      () => c.insect(s, g.yard.grove, g.save.reduced),
      'milk',
      38,
      14,
    );
  }
  if (!g.visitor && (dry || done)) {
    g.tool(
      'water',
      done ? '再浇水' : '浇水',
      'watercan',
      mid - 39,
      y,
      () => g.careTree(-1),
      66,
      true,
    );
    g.tool('shop-feed', '买肥料', 'feed0', mid + 44, y, () => g.shop(1), 65);
    g.tag(done ? '浇水再开花，也可等 ' + later : '浇水后开始生长，离线也会继续', mid, h - 121, 289);
  } else {
    if (stage === 6 && left) {
      g.tool(
        'seek',
        '找果子',
        'lens',
        mid,
        y,
        () => c.seek(s, undefined, g.save.reduced),
        69,
        true,
      );
    } else
      g.tool(
        'seek',
        stage === 4 ? '看花' : '近看',
        'lens',
        mid - 41,
        y,
        () => c.seek(s, undefined, g.save.reduced),
        66,
      );
    if (needsFeed) g.tool('feed', '施肥', 'feed1', mid + 42, y, () => g.go('feed'), 66, true);
    else if (stage >= 2 && !done && !ripe)
      g.button(
        'bug',
        '看瓢虫',
        mid + 50,
        y,
        90,
        () => c.insect(s, g.yard.grove, g.save.reduced),
        'milk',
        44,
        15,
      );
    if (stage > 0 && stage < 6 && !g.visitor) {
      g.rect(mid, h - 137, 273, 60, '#fff3d7f3', 18, '#815c39', 1.3);
      g.text(
        (t.feed >= 0 ? '已施肥 · ' : '') + later + (t.nursery ? ' 后初次挂果' : ' 后果实成熟'),
        mid,
        h - 147,
        15,
        brown,
        243,
      );
      g.progress(mid, h - 126, 229, progress(t, s.now));
    } else if (earlyFruit(t, s.now)) g.tag(later + '后进入盛果期', mid, h - 120, 238);
    else if (!g.visitor && stage === 6 && c.zoom < 1.63 && !g.note && !g.save.guided)
      g.tag('拖动绕树  ·  双指或滚轮放大', mid, h - 118, 245);
    else if (c.anchor?.site === -1) g.tag('叶片上的小客人', mid, h - 118, 176);
  }
  const age = g.t - g.careAt;
  if (age < 1.55 && !g.save.reduced && !g.visitor && s.tree === g.carePlot) {
    const root = project(c.view, along(atPlot(s.tree), up, 0.058 * treeSize(t, s.now)));
    const x = root.x - g.pad,
      y = root.y;
    if (root.z > 0 && x > g.left && x < g.right && y > 75 && y < h - 62) {
      const water = g.care === 'watercan',
        k = smooth(age * 5) * smooth((1.55 - age) * 4);
      const angle = water ? 22 + 46 * k : -20;
      const a = (angle * Math.PI) / 180,
        size = water ? 100 : 74;
      // The rose is at (0.108, 0.407) in the upright sprite. Rotate it with the can.
      const dx = water ? size * (-0.392 * Math.cos(a) - 0.093 * Math.sin(a)) : 0,
        dy = water ? size * (0.392 * Math.sin(a) - 0.093 * Math.cos(a)) : size * 0.34;
      const cx = clamp(x + 62, g.left + 55, g.right - 55),
        cy = Math.max(120, y - 157 + 17 * k);
      if (age > 0.47)
        g.rect(
          x,
          y,
          clamp(root.scale * 0.25, 20, 94) * k,
          9 * k,
          water ? '#57412899' : '#85662f77',
          6,
        );
      for (let j = 0; j < 26; j++) {
        const time = age - 0.2 - j * 0.035;
        if (time < 0 || time > 0.4) continue;
        const f = time / 0.4;
        g.rect(
          cx + dx + (x - cx - dx + Math.sin(j * 2.4) * clamp(root.scale * 0.08, 6, 30)) * f,
          cy + dy + (y - cy - dy) * (0.25 * f + 0.75 * f * f),
          3,
          water ? 6 : 3,
          water ? '#a0e8ff' : '#eec77a',
          2,
        );
      }
      g.p.image(g.care, cx, cy, size, size, '#ffffff', angle);
    }
  }
}
function companion(g: Game) {
  const { camera: c, yard, save, h } = g;
  const pet = yard.kennel.byId(c.watching);
  if (!pet) return;
  const titleY = Math.max(98, Math.max(gearY(g), centerY(g)) + 55);
  g.tag(
    petNames[pet.id] + ' · ' + names[petItem(pet.id)] + '  ' + petMood[pet.state],
    mid,
    titleY,
    281,
    15,
  );
  zoom(g, titleY);
  const y = h - 52;
  g.button('back-walk', '回园', g.left + 48, y, 75, () => c.back(save.reduced), 'milk', 44);
  const receiving = pet.state === 'offer';
  const landscape = g.w >= 800;
  const commands = [
    ['过来', 'greet'],
    ['绕圈', 'circle'],
    ['喝水', 'thirsty'],
    ['睡觉', 'sleep'],
    [receiving ? '接球' : '抛球', 'fetch'],
    ['跟我走', 'follow'],
    ['坐下', 'sit'],
  ] as const;
  commands.forEach(([label, state], i) => {
    if (g.visitor && i > 1) return;
    const top = i >= 4,
      action = state === 'fetch' && receiving ? 'receive' : state;
    const active =
      pet.state === state ||
      (state === 'thirsty' && pet.state === 'drink') ||
      (state === 'fetch' && ['pickup', 'bring', 'offer', 'drop'].includes(pet.state));
    g.tool(
      'order-' + action,
      label,
      petCommandIcon(action, pet.cat),
      landscape ? g.right - 44 - (i % 2) * 73 : top ? mid + (i - 5) * 87 : mid - 67 + i * 71,
      landscape ? y - 74 * Math.floor(i / 2) : top ? y - 77 : y,
      () => {
        if (action === 'receive') pet.receive();
        else g.command(state);
        if (state === 'follow') c.back(save.reduced);
      },
      60,
      active,
    );
  });
  g.chip(
    g.visitor ? 'guest-pets' : 'pets',
    g.visitor ? '园中伙伴' : '我的伙伴',
    'paw',
    g.left + 36,
    titleY + 59,
    () => g.go('companions'),
  );
}
function country(g: Game) {
  const c = g.camera,
    pool = c.area === 'pond',
    top = g.safeY(40),
    second = top + 57,
    albumY = pool && c.boat ? g.belowMenu(g.right - 59, top, 101, 44) + 57 : g.h - 99;
  g.button(
    'return-garden',
    '回果园',
    g.left + 57,
    top,
    92,
    () => g.visit('orchard'),
    'milk',
    44,
    16,
  );
  const afloat = c.boat && !c.transferring;
  if (afloat)
    g.button(
      'boat-view',
      c.boatThird ? '第一人称' : '第三人称',
      g.right - 59,
      g.belowMenu(g.right - 59, top, 101, 44),
      101,
      () => c.switchBoatView(),
      'milk',
      44,
      15,
    );
  g.button(
    'quiet-country',
    '赏景',
    afloat ? g.left + 57 : g.right - 49,
    afloat ? top + 113 : g.belowMenu(g.right - 49, top, 75, 44),
    75,
    () => g.scenery(),
    'milk',
    44,
    16,
  );
  g.text(
    (pool ? '鱼塘' : c.area === 'cabin' ? '小屋' : '牧场') + '  ·  ' + displayTime(g.save),
    mid,
    g.belowMenu(mid, g.safeY(39), 150, 44),
    16,
    cream,
    150,
    '#233525',
  );
  if (!c.lying) stick(g);
  if (c.area === 'cabin') {
    cabinActions(g);
    return;
  }
  const right = g.right - 59;
  // Keep the album clear of H5's movable debug tab without taking space
  // away from the rowing hands or moving the native controls.
  const toggle = g.overlay?.();
  function secondRow(x: number, y: number) {
    const cx = x + g.pad;
    if (
      !toggle ||
      toggle.top >= y + 25 ||
      toggle.bottom <= y - 25 ||
      toggle.right <= cx - 52 ||
      toggle.left >= cx + 52
    )
      return x;
    return (x < mid ? toggle.right + 59 : toggle.left - 59) - g.pad;
  }
  g.button(
    pool ? 'pasture' : 'pond',
    pool ? '去牧场' : '去鱼塘',
    secondRow(g.left + 57, second),
    second,
    92,
    () => g.visit(pool ? 'pasture' : 'pond'),
    'milk',
    43,
    15,
  );
  if (pool) {
    g.button(
      'boat',
      c.transferring ? (c.boat ? '登船中' : '靠岸中') : c.boat ? '靠岸' : '上船',
      right,
      c.boat ? rowingRow(g) - 58 : g.h - 222,
      92,
      () => g.boardBoat(),
      'milk',
      46,
      16,
    );
    g.button(
      'sprinkle',
      '撒鱼食',
      right,
      c.boat ? rowingRow(g) : g.h - 163,
      92,
      () => g.sprinkle(),
      'green',
      46,
      16,
    );
  } else {
    g.button(
      'crouch',
      c.lowView ? '站起来' : '蹲下看',
      right,
      g.h - 163,
      92,
      () => {
        c.lowView = !c.lowView;
      },
      'milk',
      46,
      16,
    );
  }
  g.button(
    'residents',
    pool ? '鱼虾图册' : '动物图册',
    pool && c.boat ? secondRow(right, albumY) : right,
    albumY,
    102,
    () =>
      g.observe(
        pool ? (g.animal < pondCount ? g.animal : 0) : g.animal >= pondCount ? g.animal : pondCount,
      ),
    'green',
    48,
    16,
  );
}
export function drawScene(g: Game) {
  const mount = g.camera.mount;
  if (g.quiet && (mount || g.camera.area !== 'orchard')) {
    g.hit('show', '恢复界面', g.right - 38, g.belowMenu(g.right - 38, 38, 64, 64), 64, 64, () =>
      g.scenery(),
    );
    return;
  }
  if (mount) {
    g.tag(
      mount.name + ' · ' + (mount.fast ? '小跑' : '慢行'),
      mid,
      g.belowMenu(mid, g.safeY(42), 140, 44),
      140,
    );
    g.button('dismount', '下来', g.left + 52, g.safeY(42), 78, () => g.dismount(), 'milk', 44, 16);
    g.button(
      'ride-view',
      mount.third ? '第一人称' : '第三人称',
      g.right - 59,
      g.belowMenu(g.right - 59, 42, 101, 44),
      101,
      () => g.camera.switchRide(),
      'milk',
      44,
      15,
    );
    g.button('ride-quiet', '赏景', g.right - 55, g.h - 88, 83, () => g.scenery(), 'milk', 45, 16);
    stick(g);
    g.button(
      'gait',
      mount.fast ? '慢行' : '小跑',
      g.right - 55,
      g.h - 153,
      83,
      () => {
        mount.fast = !mount.fast;
      },
      'milk',
      49,
      17,
    );
    return;
  }
  if (!g.visitor && g.camera.area !== 'orchard') return country(g);
  if (g.camera.sitting) {
    g.button('stand-up', '起身', mid, g.h - 69, 142, () => g.builder.stand(g));
    g.tag('拖动环顾 · 坐看果园', mid, g.safeY(43), 192);
    return;
  }
  const names = world(g);
  if (g.quiet) {
    g.hit('show', '恢复界面', g.right - 38, g.belowMenu(g.right - 38, 38, 64, 64), 64, 64, () =>
      g.scenery(),
    );
    return;
  }
  status(g);
  if (g.camera.mode === 'walk') {
    walk(g);
    showNames(g, names);
  } else if (g.camera.mode === 'tree') branch(g);
  else companion(g);
}
