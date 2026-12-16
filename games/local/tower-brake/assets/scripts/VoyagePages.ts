import type { TowerBrake } from './TowerBrake';
import { CHAPTERS, LEVELS } from './core/levels.js';
import { getLanding } from './core/engine.js';
import { companion, outcome } from './Companions';
import { benefits, item, prizeName } from './Journal';
import { RELAY_LIMIT } from './Relay';
import { COCOA, GRAPE, PLUM } from './TowerUI';

export class VoyagePages {
  game: TowerBrake;
  comforted = false;
  constructor(game: TowerBrake) {
    this.game = game;
  }
  get u() {
    return this.game.ui;
  }
  get b() {
    return this.game.book;
  }
  draw() {
    switch (this.game.screen) {
      case 'handoff':
      case 'relayResult':
        return this.relay();
      case 'lobby':
        return this.lobby();
      case 'raceResult':
        return this.podium();
      case 'levels':
        return this.levels();
      case 'boards':
        return this.boards();
      case 'playing':
        return this.hud();
      case 'paused':
      case 'result':
        return this.result();
      default: {
        const b = this.b,
          u = this.u;
        b.play(this.game.actor, b.skin, b.time, b.reduced, 180, u.H * 0.58, 136, 'waddle');
        u.cloud(u.H * 0.6, 278);
        u.panel(45, u.H * 0.68, 270, 46, '#522f75ef', '#fec678', 23);
        u.text('departure', '正在准备航线…', 180, u.H * 0.68 + 23, 17, 248);
      }
    }
  }
  levels() {
    const g = this.game,
      u = this.u,
      b = this.b,
      s = u.hitSize;
    const { y, h } = b.pageHead('选择航线', s * 4 + 94, 'point');
    CHAPTERS.forEach((c: any, i: number) =>
      u.button(
        'chapter-' + i,
        ['星际', '稀薄', '中层', '表层'][i],
        21 + i * 80,
        y,
        78,
        s,
        g.chapter === i,
      ),
    );
    const chapter = CHAPTERS[g.chapter];
    const first = LEVELS[chapter.from - 1],
      last = LEVELS[chapter.to - 1];
    u.text(
      'chapter-name',
      chapter.name + ' · ' + first.layers.length + ' 至 ' + last.layers.length + ' 层',
      180,
      y + s + 20,
      17,
      289,
      PLUM,
    );
    const row = (h - s - 75) / 3;
    for (let i = chapter.from - 1; i < chapter.to; i++) {
      const n = i - chapter.from + 1,
        locked = i >= g.progress.unlocked;
      const x = 79 + (n % 3) * 101,
        cy = y + s + 39 + (Math.floor(n / 3) + 0.5) * row;
      const id = 'level-' + i,
        record = g.progress.best[LEVELS[i].id];
      const stars = record?.stars || Number(!!record),
        size = Math.min(86, row - 4);
      u.picture(
        id,
        'tile',
        x,
        cy,
        89,
        size,
        'button',
        locked ? '#d0b7dc' : i === g.selected ? '#ffdd71' : '#ffedbb',
      );
      if (locked) u.picture('lock' + i, 'lock', x - 18, cy, size * 0.49);
      u.text(
        'b:' + id,
        String(i + 1),
        x + (locked ? 10 : 0),
        cy - (stars ? 8 : 0),
        21,
        50,
        locked ? COCOA : PLUM,
      );
      for (let k = 0; k < stars; k++)
        u.picture('earned' + i + '-' + k, 'star', x + 18 * (k - (stars - 1) / 2), cy + 14, 20);
      u.hit(
        id,
        '第 ' + (i + 1) + ' 关' + (locked ? ' · 待解锁' : stars ? ' · ' + stars + ' 星' : ''),
        x - 46,
        cy - row / 2 + 1,
        92,
        row - 2,
        locked,
        'icon',
      );
    }
    const bottom = [
      '第 5 关遇见护盾',
      '第 9 关起风 · 第 13 关补充刹车',
      '第 17 关缓降 · 第 19 关薄雾',
      '穿越雨雪和云海',
    ][g.chapter];
    u.text(
      'chapter-info',
      g.equipped ? item(g.equipped)?.name + ' · 出发消耗，不计榜' : bottom,
      180,
      y + h - 14,
      14,
      286,
      GRAPE,
    );
    b.hint('levels', '通关后点亮下一段航线', '连穿 6 层、半数正中各加一星');
  }
  boards() {
    const g = this.game,
      u = this.u,
      b = this.b,
      s = u.hitSize;
    const { y, h } = b.pageHead('航行榜', s + 256, 'cheer');
    u.button('board-campaign', '闯关榜', 25, y, 152, s, g.board === 'campaign');
    u.button('board-endless', '无尽榜', 183, y, 152, s, g.board === 'endless');
    const entries = g.boardText.split(/\n+/).slice(0, 8),
      row = (h - s - 20) / Math.max(entries.length, 4);
    entries.forEach((v, i) => {
      const cy = y + s + 12 + row * (i + 0.5);
      if (!i && entries.length > 1) u.picture('cup', 'cup', 53, cy, Math.min(row, 36));
      u.text('ranking' + i, v, 180, cy, 16, 230, i < 3 ? PLUM : GRAPE);
    });
    b.hint('boards', '切换查看最远航线和无尽层数', '仅显示已验证的完整挑战');
  }
  relay() {
    const g = this.game,
      u = this.u,
      b = this.b,
      s = u.hitSize,
      r = g.relay!;
    const results = g.screen === 'relayResult';
    const player = r.turns.length + 1;
    const title = results
      ? r.winner
        ? r.winner + ' 号获胜'
        : '平分秋色'
      : '轮到 ' + player + ' 号';
    b.currentActor = g.actor;
    const { y, h } = b.pageHead(title, s * 2 + 175, results ? 'cheer' : 'hello');
    const free = h - s * (results ? 1 : 2) - 14;
    if (!results) {
      const a = companion(g.actor);
      const tip = r.turns[0]
        ? '1 号已穿 ' + r.turns[0].floors + ' 层，交给 2 号吧'
        : '共用一台设备 · 同一条 24 层航线';
      u.text('relay-turn', tip, 180, y + free * 0.13, 16, 279, GRAPE);
      u.avatar('handoff', a.row, 2, 180, y + free * 0.48, Math.min(111, free * 0.45));
      u.text('relay-actor', a.name + ' 陪你一起跳', 180, y + free * 0.78, 18, 266, PLUM);
      u.text(
        'relay-rule',
        '每人一次 · 限时 90 秒 · 不耗道具',
        180,
        y + free * 0.95,
        14,
        292,
        COCOA,
      );
      const owned = g.keeps.value.friends.length;
      u.button(
        'relay-change',
        owned > 1 ? '换一位已拥有的伙伴' : '解锁更多伙伴后可切换',
        39,
        y + h - s * 2 - 5,
        282,
        s,
        false,
        owned <= 1,
      );
      u.button('relay-start', player + ' 号准备好了', 39, y + h - s, 282, s, true);
    } else {
      r.turns.forEach((a, i) => {
        const cy = y + ((i + 0.5) * (free - 34)) / 2;
        const row = (free - 34) / 2;
        u.picture(
          'runner' + i,
          'tile',
          180,
          cy,
          296,
          row - 6,
          'button',
          r.winner === i + 1 ? '#ffdc8c' : '#ffe8fa',
        );
        u.avatar(
          'runner' + i,
          companion(a.actor).row,
          r.winner === i + 1 ? 2 : 0,
          83,
          cy,
          Math.min(82, row - 11),
        );
        u.text(
          'player' + i,
          i + 1 + ' 号 · ' + (a.won ? '通关' : a.floors + ' 层'),
          221,
          cy - 13,
          19,
          176,
          PLUM,
        );
        u.text(
          'time' + i,
          a.seconds.toFixed(2) + ' 秒 · 金铃 ' + a.bells,
          221,
          cy + 13,
          14,
          174,
          GRAPE,
        );
      });
      u.text('relay-done', '同机成绩仅在本场展示', 180, y + free - 6, 14, 261, COCOA);
      u.button('relay', '再玩一轮', 39, y + h - s, 282, s, true);
    }
    b.hint('relay', '交给下一位，点准备才开始', '通关比用时，否则比层数和金铃');
  }
  lobby() {
    const g = this.game,
      u = this.u,
      b = this.b,
      s = u.hitSize,
      r = g.race!,
      room = r.room;
    const online = g.online;
    const { y, h } = b.pageHead(
      '风铃竞速',
      room ? s * 2 + 170 : !online ? s * 2 + 167 : s * 5 + 65,
      'ready',
    );
    const row = s + 7;
    if (room) {
      u.text(
        'room-code',
        room.quickMatch ? '寻找对手…' : '房号 ' + room.code,
        180,
        y + h * 0.12,
        24,
        265,
        PLUM,
      );
      u.text(
        'room-count',
        room.players.length +
          ' / 2 人 · ' +
          room.players.filter((p: any) => p.ready).length +
          ' 人准备',
        180,
        y + h * 0.26,
        16,
        266,
        COCOA,
      );
      if (!room.quickMatch)
        u.button(
          'race-ready',
          r.queuedReady || room.players[room.you]?.ready ? '已准备' : '准备开跳',
          48,
          y + h * 0.39,
          264,
          s,
          true,
          r.queuedReady || room.players[room.you]?.ready,
        );
      if (!room.quickMatch && room.players.length < 2 && g.canInvite)
        u.button('invite', '邀请好友', 48, y + h * 0.39 + s + 5, 264, s);
      u.text('waiting', r.message || '双方准备后开跳', 180, y + h * 0.92, 14, 273, GRAPE, 43);
    } else {
      const bots = [
        ['bot1', '轻松陪练'],
        ['bot2', '进阶陪练'],
      ];
      const actions = online ? [['create', '公开建房'], ['match', '随机匹配'], ...bots] : bots;
      const top = online ? y + 44 : y + h - s * 2 - 46;
      u.text(
        'lobby-info',
        online ? r.message || '两人一起 · 同跑 24 层' : '两种节奏 · 同跑 24 层',
        180,
        online ? y + 20 : y + 29,
        16,
        278,
        PLUM,
        42,
      );
      if (!online) {
        u.picture('practice', 'cup', 180, (y + top + 49) / 2, Math.min(top - y - 55, 151));
        u.text('race-note', '和云端小伙伴一起练习', 180, y + h - 16, 14, 274, GRAPE);
      }
      actions.forEach(([op, label], i) =>
        u.button(
          'race-' + op,
          label,
          28 + (i % 2) * 155,
          top + Math.floor(i / 2) * row,
          149,
          s,
          i < 2,
          r.pending && (i < 2 || !r.listing),
        ),
      );
      const at = top + (online ? 2 : 1) * row;
      u.button(
        'relay',
        '同机双人',
        online ? 28 : 53,
        at,
        online ? 149 : 254,
        s,
        !online,
        r.pending && !r.listing,
      );
      if (online) {
        u.button('race-list', '刷新房间', 183, at, 149, s, false, r.pending);
        const count = Math.max(1, Math.floor((h - 37) / row) - 3);
        const rooms = g.invite
          ? [{ code: g.invite }, ...r.rooms.filter((v: any) => v.code !== g.invite)]
          : r.rooms;
        rooms
          .slice(0, count)
          .forEach((v: any, i: number) =>
            u.button(
              'race-join-' + v.code,
              (v.code === g.invite ? '应邀加入 ' : '加入 ') + v.code,
              39,
              at + (i + 1) * row,
              282,
              s,
              v.code === g.invite,
              r.pending,
            ),
          );
      }
    }
    b.hint(
      room ? 'room' : 'race',
      room ? '两人准备好就可以出发' : '穿层多者胜，通关比用时',
      room ? '离开将结束本场' : '不消耗补给 · 不影响主线',
      'home',
      room ? '退出房间' : '返回',
    );
  }
  podium() {
    const g = this.game,
      b = this.b,
      r = g.race!,
      u = this.u,
      s = u.hitSize;
    const won = r.result === '竞速获胜';
    const { y, h } = b.pageHead('竞速小结', s + 181, won ? 'cheer' : 'sigh');
    u.text('race-result', r.result, 180, y + h * 0.18, 25, 267, PLUM);
    if (r.playing) {
      const rival = r.room?.state?.runners[1 - r.room.you]?.totalFloors ?? r.bot?.totalFloors ?? 0;
      u.text(
        'race-count',
        '我穿过 ' + g.state.totalFloors + ' 层 · 对手 ' + rival + ' 层',
        180,
        y + h * 0.45,
        17,
        271,
        COCOA,
      );
    }
    u.button('race', '再来一场', 46, y + h - s - 7, 268, s, true);
    b.hint('podium', '竞速不影响闯关进度', '再来一场可更换对手');
  }
  hud() {
    const g = this.game,
      u = this.u,
      b = this.b,
      s = g.state,
      hit = u.hitSize;
    const top = b.top,
      base = u.H - u.safeBottom,
      actor = companion(g.actor);
    const endless = s.mode === 'endless',
      race = g.race,
      region = s.environment.name;
    const where = g.relay
      ? g.relay.turns.length + 1 + ' 号'
      : endless
        ? s.totalFloors + ' 层'
        : race
          ? '风铃竞速'
          : '第 ' + (g.selected + 1) + ' 关';
    const goal = endless
      ? '无尽下行'
      : Math.min(s.level.layers.length, s.nextLayer + 1) + ' / ' + s.level.layers.length + ' 层';
    const f = s.level.layers.length;
    u.panel(10, top, 252, 68, '#422059e5', '#ffdaa8', 22);
    u.avatar('hud', actor.row, s.brakeLeft > 0 ? 3 : s.streak >= 3 ? 2 : 0, 39, top + 28, 54);
    u.text('score', where + '  ·  ' + s.score + ' 分', 160, top + 18, 20, 183);
    u.text('progress', region + '   ' + goal, 160, top + 40, 13, 179, '#ffe2bd');
    u.progress(32, top + 53, 208, 8, endless ? (s.totalFloors % 72) / 72 : s.nextLayer / f);
    if (race) u.button('home', '退出', 273, top, 79, hit);
    else u.pause(311 - hit / 2, top);
    const radarY = top + Math.max(hit, 58) + 43;
    u.radar(getLanding(s), 308, radarY);
    const compact = u.H - top < 678;
    const physics = race
      ? '对手 ' + (race.ghost.pose?.totalFloors || 0) + ' 层 · 你在正中'
      : '金铃 ' + s.bells + '  ·  速度 ' + Math.round(s.speedScale * 100) + '%';
    const wind =
      race && (race.message || s.status !== 'playing' || race.ghost.age > 1)
        ? race.message || (s.status !== 'playing' ? '等待对手完赛' : '对手同步中…')
        : Math.abs(s.wind) < 0.003
          ? '气流平静'
          : (s.wind > 0 ? '←' : '→') + ' 侧风 · ' + (Math.abs(s.wind) > 0.03 ? '渐强' : '轻柔');
    u.panel(11, top + 74, 201, 47, '#49265be6', '#ffc9d8', 18);
    u.picture('bell', 'bell', 35, top + 97, 35);
    u.text('physics', physics, 126, top + 87, 14, 148);
    u.text(
      'wind',
      compact && g.toastLeft > 0 && !race ? g.toast : wind,
      126,
      top + 108,
      13,
      148,
      '#ffdf9c',
    );
    if (g.toastLeft > 0 && !compact) {
      u.panel(12, top + 128, 240, 32, '#532360dc', '#ffe4af', 16);
      u.text('toast', g.toast, 132, top + 144, 14, 222, '#fff7ed', 30);
    }
    const buffs =
      (s.shield ? '护盾已就绪' : '') +
      (s.slowLeft > 0 ? '  缓降 ' + s.slowLeft.toFixed(1) + '秒' : '');
    if (buffs) {
      u.panel(81, base - 180, 198, 31, '#542763dd', '#ffe7bf', 15);
      u.picture('effect', s.shield ? 'shield' : 'feather', 103, base - 165, 30);
      u.text('buffs', buffs, 191, base - 164, 14, 144);
    }
    const y = base - 88,
      step = g.progress.tips ?? 0,
      tips = !g.practice && !g.challenge && !g.race && step < 3;
    u.brake(
      y,
      s.charge,
      s.brakeLeft,
      0.8 + (g.trip?.aid === 'time' ? benefits(g.keeps.value).time : 0),
    );
    const leapDisabled = !s.leapReady || s.v < 0 || s.brakeLeft > 0 || s.status !== 'playing';
    const side = Math.max(59, hit);
    u.button(
      'leap',
      s.leapReady ? '云跃' : '铃 ' + (s.bells % 3) + '/3',
      17,
      y - side / 2 - 6,
      100,
      side,
      false,
      leapDisabled,
    );
    u.panel(23, y + side / 2 - 4, 88, 23, '#502361dd', '', 11);
    u.text('jump-tip', s.leapReady ? '下落再跳' : '集铃恢复', 67, y + side / 2 + 7, 12, 84);
    if (tips) u.button('tips-off', '跳过提示', 245, y - side / 2, 100, side);
    const message = g.relay
      ? '同机双人 · 剩余 ' + Math.ceil(RELAY_LIMIT - s.elapsed) + ' 秒 · 一人一局'
      : g.pages.previewHero
        ? '免费试跑 · 不消耗补给、不记成绩'
        : g.practice
          ? '开发试玩 · 不保存、不计榜'
          : g.challenge
            ? '好友挑战 · 目标 ' + g.targetScore + ' 分'
            : tips
              ? [
                  '左右滑动，把缺口转到' + actor.name + '脚下',
                  '下落时点左侧云跃，起跳避险',
                  '点中间刹车，悬停时仍可转塔',
                ][step]
              : g.trip?.aid || s.rewardRefillUsed
                ? '补给局 · 可解锁关卡，不记最佳成绩'
                : '左右滑动转塔 · 避开红色尖刺';
    u.panel(24, base - 29, 312, 28, '#49225ce5', '#ffd4ce', 14);
    u.text('gesture', message, 180, base - 15, 14, 284);
  }
  result() {
    const g = this.game,
      u = this.u,
      b = this.b,
      s = g.state,
      hit = u.hitSize;
    const paused = g.screen === 'paused',
      won = s.status === 'won',
      endless = s.mode === 'endless';
    const trial = !!g.pages.previewHero;
    const canNext = won && !g.practice && !g.challenge && g.selected < LEVELS.length - 1;
    const ad =
      paused && (g.rewardPending || (g.adsAvailable && s.charge === 0 && !s.rewardRefillUsed));
    const retry = !paused && !won && !endless && !s.continued;
    const share =
      !paused &&
      won &&
      !g.practice &&
      !g.challenge &&
      !s.rewardRefillUsed &&
      !g.trip?.aid &&
      g.canShare;
    const lines = Number(ad || retry || share) + 1 + Number(paused);
    const padH = 174 + lines * (hit + 5);
    const cap = b.usable - padH;
    const space = cap - b.top - 15;
    const size = Math.max(40, Math.min(176, space / 1.57));
    const title = paused ? '休息一下' : won ? '穿云成功' : endless ? '旅程小结' : '碰到红刺啦';
    const act = paused ? 'rest' : this.comforted ? 'idle' : outcome(b.age, won, endless);
    const feet = cap + size * 0.11;
    u.cloud(cap - 2, Math.min(275, size * 1.87));
    b.play(g.actor, b.skin, g.clock, b.reduced, 180, feet, size, act);
    const touchable = !paused && !won && !endless;
    if (touchable)
      u.hit('comfort', '安慰' + companion(g.actor).name, 68, b.top, 224, space, false, 'actor');
    u.pad(13, cap, 334, padH);
    u.banner(title, cap + 3);
    if (won) {
      for (let i = 0; i < 3; i++)
        u.picture(
          'star' + i,
          'star',
          124 + i * 56,
          cap + 57 + (i === 1 ? -5 : 0),
          i === 1 ? 51 : 39,
          i === 1 ? 51 : 39,
          'icon',
          i < s.stars ? '#ffffff' : '#b99aae',
          i === 0 ? 12 : i === 2 ? -12 : 0,
        );
      u.text(
        'overlay-info',
        s.score + ' 分 · 连穿 ' + s.maxStreak + ' 层 · 金铃 ' + s.bells,
        180,
        cap + 93,
        16,
        278,
        PLUM,
      );
    } else {
      u.text(
        'overlay-info',
        (endless ? s.totalFloors + ' 层' : '第 ' + (g.selected + 1) + ' 关') +
          '   ' +
          s.score +
          ' 分',
        180,
        cap + 61,
        24,
        286,
        PLUM,
      );
      u.text(
        'overlay-detail',
        '已穿 ' + s.passes + ' 层 · 连穿 ' + s.maxStreak + ' 层 · 金铃 ' + s.bells,
        180,
        cap + 92,
        15,
        277,
        COCOA,
      );
    }
    const aided = !!g.trip?.aid || s.rewardRefillUsed;
    const earned = g.earned;
    const gain =
      g.receiptError ||
      (g.settling
        ? '正在记录…'
        : earned && !earned.coins && !earned.xp
          ? '差一点点，再试试吧'
          : earned
            ? '金币 +' + earned.coins + '    经验 +' + earned.xp
            : '');
    const note = g.relay
      ? '轮到 ' + (g.relay.turns.length + 1) + ' 号 · 不耗道具，不记进度'
      : trial
        ? '免费试跑 · 不消耗补给、不记成绩'
        : g.practice
          ? '开发试玩 · 不记录成绩'
          : g.challenge
            ? '好友挑战 · 目标 ' + g.targetScore + ' 分'
            : paused
              ? ad
                ? '完整观看才补满 · 补给局不计纪录'
                : aided
                  ? '已使用补给 · 本局不计纪录'
                  : '天空会等你，歇一歇吧'
              : gain;
    u.text('receipt', note, 180, cap + 119, 15, 281, GRAPE);
    const extra = earned?.levels
      ? '升级礼物 · ' + prizeName(earned.bonus)
      : paused && g.trip?.aid
        ? '本次重新开始不再消耗道具'
        : touchable && !this.comforted && b.age < 5.25
          ? '摸摸我，我想再试一次'
          : aided
            ? '本局有补给，不计纪录'
            : s.continued
              ? '本局已续关，不计正式榜'
              : won
                ? '下次也一起摘星星吧！'
                : '准备好，继续冒险';
    u.text('extra', extra, 180, cap + 142, 13, 278, COCOA);
    let pos = cap + 158;
    const row = (id: string, label: string, primary = false) => {
      u.button(id, label, 38, pos, 284, hit, primary, g.settling);
      pos += hit + 5;
    };
    row(
      paused ? 'resume' : canNext ? 'next' : 'retry',
      paused ? '继续下落' : canNext ? '下一段航线' : trial ? '再试跑一次' : '再试一次',
      true,
    );
    if (paused) {
      if (ad)
        row(
          g.rewardPending ? 'reward-cancel' : 'reward-refill',
          g.rewardPending ? '取消补给' : '观看后补满刹车 · 本局一次',
        );
      if (g.relay) u.button('settings', '设置', 38, pos, 284);
      else {
        u.button('settings', '设置', 38, pos, 137);
        u.button('retry', '重新开始', 185, pos, 137);
      }
    } else if (retry) row('continue', '免费续关 · 本局一次');
    else if (share) row('share', '分享这段航线');
    if (g.receiptError) {
      u.button('home', '返回首页', 17, b.bottom, 148);
      u.button('retry-receipt', '重新入账', 174, b.bottom, 169, hit, true);
      return;
    }
    u.button(
      trial ? 'trial-back' : 'home',
      trial ? '返回伙伴小屋' : '返回首页',
      72,
      b.bottom,
      216,
      hit,
      false,
      g.settling,
    );
  }
}
