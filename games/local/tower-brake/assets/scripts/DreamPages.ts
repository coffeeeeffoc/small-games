import type { TowerBrake } from './TowerBrake';
import { EMOTES, ACTIONS, actionIds, companion, FRIENDS, type Action } from './Companions';
import {
  transact,
  benefits,
  milestones,
  calendar,
  checkInAmount,
  claimable,
  item,
  itemEffect,
  ITEMS,
  level,
  MAIL,
  PRIZES,
  prizeName,
  SPIN_COST,
  TASKS,
  taskBook,
  VIDEO_COINS,
  type Intent,
  type Item,
} from './Journal';
import { PLUM, COCOA, GRAPE } from './TowerUI';

const titles: Record<string, string> = { day: '每日', week: '每周', all: '成长' };
export class DreamPages {
  game: TowerBrake;
  index = 0;
  task = 'day';
  goods: Item = 'shield';
  mode = 'shop';
  returnTo = 'home';
  offer = '';
  history = 'wheel';
  previewSince = 0;
  previewAction: Action = 'hello';
  previewHero = '';
  spinEnd = -10;
  spinIndex = 0;
  spinDuration = 1.8;
  spinMessage = '';
  spinningGift = false;
  group = 0;
  settingsTab = 0;
  helpTab = 0;
  constructor(game: TowerBrake) {
    this.game = game;
  }
  get ui() {
    return this.game.ui;
  }
  get book() {
    return this.game.book;
  }
  get j() {
    return this.game.keeps.value;
  }
  get hero() {
    return FRIENDS[this.index];
  }
  get busy() {
    return this.game.keeps.pending || this.game.rewardPending;
  }
  get spinning() {
    return this.spinEnd > this.game.clock;
  }
  go(dest: string) {
    const g = this.game;
    g.cancel();
    g.toastLeft = 0;
    g.screen = dest;
  }
  // Hints are non-modal. The illustrated tip can be dismissed without executing its action.
  acknowledge() {
    const g = this.game,
      key = g.book.guide;
    if (!key || g.keeps.pending || this.j.guides.includes(key)) return;
    void g.keeps.do({ type: 'guide', id: key }).catch(() => {});
  }
  async apply(intent: Intent, after?: () => void) {
    const g = this.game,
      screen = g.screen;
    if (this.busy) return;
    const key = g.book.guide;
    try {
      const message = await g.keeps.update((j) => {
        if (key && !j.guides.includes(key)) j.guides.push(key);
        return transact(j, intent);
      });
      if (!g.isValid || screen !== g.screen) return;
      after?.();
      if (screen !== g.screen) g.draw();
      if (intent.type !== 'spin' && message) {
        g.say(message);
        if (['buy', 'checkin', 'task', 'mail'].includes(intent.type)) {
          g.sound('gift');
          g.book.animate('gift', g.clock);
        }
      }
    } catch (e) {
      g.say((e as Error).message);
    }
    if (g.isValid) g.draw();
  }
  action(id: string): boolean {
    const g = this.game,
      b = g.book,
      j = this.j;
    if (id === 'wallet') {
      this.history = 'home';
      this.go('ledger');
      return true;
    }
    if (id.startsWith('skin-')) {
      void this.apply({ type: 'dye', id: id.slice(5) });
      return true;
    }
    if (id === 'hint') {
      this.acknowledge();
      return true;
    }
    if (id === 'pet') {
      if (g.clock < b.startAt + 0.48 && b.act) return true;
      const acts: Action[] = ['clap', 'hop', 'wink', 'peek', 'stretch', 'hello'];
      b.animate(acts[b.tapCount++ % acts.length], g.clock);
      g.voice(b.tapCount % 2 ? 'laugh' : 'greet');
      return true;
    }
    if (id === 'console-back') {
      if (this.returnTo === 'home') g.action('home');
      else {
        this.go(this.returnTo);
        this.returnTo = 'home';
      }
      return true;
    }
    if (['friends', 'tasks', 'wheel', 'mail', 'shop', 'bag', 'profile'].includes(id)) {
      this.returnTo = g.screen === 'profile' ? 'profile' : 'home';
      if (id === 'friends') {
        this.index = Math.max(
          0,
          FRIENDS.findIndex((f) => f.id === j.actor),
        );
        this.group = Math.floor(this.index / 4);
        this.previewSince = g.clock;
        this.previewAction = 'hello';
      }
      if (id === 'shop' || id === 'bag') this.mode = id;
      if (id === 'wheel' && !this.spinning) {
        this.spinMessage = '';
        this.spinningGift = false;
      }
      this.go(id);
      return true;
    }
    if (id === 'older' || id === 'newer') {
      this.group = Math.max(
        0,
        Math.min(Math.ceil(FRIENDS.length / 4) - 1, this.group + (id === 'newer' ? 1 : -1)),
      );
      this.index = this.group * 4;
      this.previewSince = g.clock;
      this.previewAction = this.hero.favorite;
      return true;
    }
    if (id.startsWith('pick-')) {
      const i = Number(id.slice(5));
      if (!FRIENDS[i]) return true;
      this.index = i;
      this.previewSince = g.clock;
      this.previewAction = this.hero.favorite;
      g.voice('greet', this.hero.id);
      this.acknowledge();
      return true;
    }
    if (id === 'act' || id === 'pose') {
      const i = actionIds.indexOf(this.previewAction);
      this.previewAction = actionIds[(i + 1) % actionIds.length];
      this.previewSince = g.clock;
      if (this.previewAction === 'cry') g.voice('whimper', this.hero.id);
      if (this.previewAction === 'cheer') g.voice('laugh', this.hero.id);
      this.acknowledge();
      return true;
    }
    if (id === 'trial') {
      this.previewHero = this.hero.id;
      this.acknowledge();
      void g.beginRun(g.progress.selected, false, true);
      return true;
    }
    if (id === 'trial-back') {
      ++g.generation;
      g.cancel();
      g.windup = 0;
      g.practice = false;
      this.previewHero = '';
      g.restoreRoute();
      this.previewSince = g.clock;
      this.go('friends');
      return true;
    }
    if (id === 'adopt') {
      this.offer = 'friend';
      this.go('confirm');
      return true;
    }
    if (id === 'wear') {
      void this.apply({ type: 'wear', id: this.hero.id }, () => g.voice('greet'));
      return true;
    }
    if (id.startsWith('tab-')) {
      const tab = id.slice(4);
      if (tab === 'shop' || tab === 'bag') {
        this.mode = tab;
        this.go(tab);
      }
      if (Object.prototype.hasOwnProperty.call(TASKS, tab)) this.task = tab;
      this.spinMessage = '';
      return true;
    }
    if (id.startsWith('item-')) {
      const it = item(id.slice(5));
      if (!it) return true;
      this.goods = it.id;
      this.offer = this.mode === 'bag' && j.items[it.id] ? 'equip' : 'supply';
      this.go('confirm');
      return true;
    }
    if (id === 'discard' || id === 'back-confirm') {
      this.go(this.offer === 'friend' ? 'friends' : this.offer === 'spin' ? 'wheel' : this.mode);
      return true;
    }
    if (id === 'accept') {
      if (this.offer === 'friend')
        void this.apply({ type: 'buy', id: this.hero.id }, () => this.go('friends'));
      else if (this.offer === 'supply')
        void this.apply({ type: 'buy', id: this.goods }, () => this.go(this.mode));
      else if (this.offer === 'equip') {
        if (j.items[this.goods] > 0) {
          g.equipped = g.equipped === this.goods ? '' : this.goods;
          this.go('bag');
          g.say(g.equipped ? '下次单人出发时使用 1 件' : '已收回行囊');
        }
      } else if (this.offer === 'spin') this.spin(true);
      return true;
    }
    if (id === 'checkin') {
      void this.apply({ type: 'checkin' });
      return true;
    }
    if (id.startsWith('claim-')) {
      void this.apply({ type: 'task', id: id.slice(6) });
      return true;
    }
    if (id.startsWith('read-')) {
      void this.apply({ type: 'mail', id: id.slice(5) });
      return true;
    }
    if (id === 'spin' && !this.spinning) {
      if (!j.spins) this.spin(false);
      else if (j.spins === 1) {
        this.offer = 'spin';
        this.go('confirm');
      }
      return true;
    }
    if (id === 'ledger' || id === 'draws' || id === 'growth') {
      this.history = g.screen;
      this.go(id);
      return true;
    }
    if (id === 'history-back') {
      this.go(this.history);
      return true;
    }
    if (id === 'ad-gift') {
      void g.requestGift();
      return true;
    }
    if (id === 'settings-next') {
      this.settingsTab = 1 - this.settingsTab;
      return true;
    }
    if (id === 'help-next') {
      this.helpTab = 1 - this.helpTab;
      return true;
    }
    if (id === 'close-settings') {
      g.fromPause = false;
      this.go('paused');
      g.state.paused = true;
      return true;
    }
    if (['music', 'vibrate', 'reverse', 'theme', 'transition'].includes(id)) {
      void this.apply(
        { type: 'toggle', field: id as 'music' | 'vibrate' | 'reverse' | 'theme' | 'transition' },
        () => {
          if (id === 'vibrate') g.vibrate();
          if (id === 'transition' && this.j.transition) b.animate('hop', g.clock);
        },
      );
      return true;
    }
    return false;
  }
  spin(paid: boolean) {
    if (this.busy || this.spinning) return;
    const g = this.game;
    void this.apply({ type: 'spin', paid, day: this.j.day }, () => {
      this.go('wheel');
      const record = this.j.draws[0];
      this.spinIndex = PRIZES.findIndex((p) => prizeName(p) === record.detail);
      this.spinDuration = g.progress.reducedMotion ? 0.01 : 1.8;
      this.spinEnd = g.clock + this.spinDuration;
      this.spinMessage = record.detail;
      this.spinningGift = true;
      g.sound('spin');
    });
  }
  draw() {
    const g = this.game,
      b = this.book,
      j = this.j;
    b.configure(g.actor, j.dye, j.coins, j.guides, j.transition);
    this.ui.peach = j.theme === 'peach';
    switch (g.screen) {
      case 'home':
        b.home(
          j.actor,
          j.dye,
          g.clock,
          g.progress.reducedMotion,
          level(j.xp).value,
          level(j.xp).fraction,
          j.coins,
          g.selected,
          g.progress.endlessBest,
          g.online,
          g.challengeIndex >= 0,
          g.saveFailed || g.keeps.temporary,
          j.mail.length < MAIL.length,
          claimable(j),
          item(g.equipped)?.name,
          !!g.invite,
        );
        return true;
      case 'friends':
        this.friends();
        return true;
      case 'confirm':
        this.confirm();
        return true;
      case 'tasks':
        this.tasks();
        return true;
      case 'shop':
      case 'bag':
        this.supplies();
        return true;
      case 'mail':
        this.mail();
        return true;
      case 'wheel':
        this.wheel();
        return true;
      case 'ledger':
      case 'draws':
        this.entries();
        return true;
      case 'profile':
        this.profile();
        return true;
      case 'growth':
        this.growth();
        return true;
      case 'help':
        this.help();
        return true;
      case 'settings':
        this.settings();
        return true;
      default:
        return false;
    }
  }
  friends() {
    const u = this.ui,
      j = this.j,
      g = this.game,
      b = this.book,
      f = this.hero,
      s = u.hitSize;
    const pages = Math.ceil(FRIENDS.length / 4),
      y = b.usable - s * 2 - 82,
      selection = y - s - 12;
    const groupStart = this.group * 4;
    const header = pages > 1 ? s + 12 : 48;
    const t = g.clock - this.previewSince;
    const act = t < 3.15 ? this.previewAction : 'idle';
    b.currentActor = f.id;
    const space = selection - b.top - header - 7;
    const size = Math.min(181, space / 1.87);
    if (pages > 1) {
      u.button('older', '上一组', 12, b.top, 98, s, false, this.group === 0);
      u.button('newer', '下一组', 250, b.top, 98, s, false, this.group === pages - 1);
      u.panel(115, b.top + s / 2 - 17, 130, 34, '#54275cdd', '#ffe1ac', 17);
      u.text('house', '伙伴 ' + (this.group + 1) + ' / ' + pages, 180, b.top + s / 2, 16, 118);
    } else {
      b.wallet();
      u.panel(9, b.top + 8, 163, 33, '#54275cdd', '#ffe1ac', 17);
      u.text('house', '伙伴小屋', 90, b.top + 25, 18, 150);
    }
    u.cloud(selection - 14, Math.min(285, size * 1.84));
    b.play(f.id, j.dye, g.clock, g.progress.reducedMotion, 180, selection - 31, size, act, t);
    u.hit('act', '触摸预览动作', 65, b.top + header, 230, space, false, 'actor');
    const cell = 82;
    const visible = FRIENDS.slice(groupStart, groupStart + 4);
    visible.forEach((p, slot) => {
      const i = slot + groupStart,
        cx = 180 + (slot - (visible.length - 1) / 2) * cell;
      u.picture(
        'pick' + i,
        'tile',
        cx,
        selection + s / 2,
        cell - 5,
        s,
        'button',
        i === this.index ? '#ffda64' : '#ffe8ff',
      );
      u.avatar(
        'pick' + i,
        p.row,
        i === this.index ? 2 : 0,
        cx,
        selection + s / 2,
        Math.min(63, s - 3),
        u.pressed === 'pick-' + i ? -9 : 0,
      );
      u.hit('pick-' + i, p.name, cx - cell / 2 + 2, selection, cell - 4, s, false, 'icon');
    });
    u.pad(12, y, 336, b.usable - y);
    u.text(
      'name',
      f.name +
        ' · ' +
        f.species +
        '   ' +
        (j.friends.includes(f.id) ? '同行 Lv.' + benefits(j, f.id).bond : f.price + ' 金币 · 永久'),
      180,
      y + 20,
      17,
      298,
      PLUM,
    );
    u.text('bio', f.bio, 180, y + 42, 13, 298, COCOA);
    u.text('ability', '伙伴同速 · 同行升级增强单人补给', 180, y + 60, 12, 298, GRAPE);
    u.button('pose', '动作 · ' + ACTIONS[this.previewAction], 27, y + 73, 151, s);
    u.button('trial', '免费试跑', 182, y + 73, 151, s);
    if (j.friends.includes(f.id))
      u.button(
        'wear',
        f.id === j.actor ? '正在同行' : '一起出发',
        50,
        y + 78 + s,
        260,
        s,
        true,
        f.id === j.actor || this.busy,
      );
    else u.button('adopt', '解锁伙伴  ' + f.price, 50, y + 78 + s, 260, s, true, this.busy);
    b.hint('friends', '点头像挑伙伴，可免费试跑', '点宝宝看动作 · 试跑不记成绩', 'console-back');
  }
  confirm() {
    const u = this.ui,
      j = this.j,
      b = this.book,
      friend = this.offer === 'friend',
      spin = this.offer === 'spin',
      equip = this.offer === 'equip';
    const it = item(this.goods)!,
      price = friend ? this.hero.price : spin ? SPIN_COST : it.price;
    if (friend) b.currentActor = this.hero.id;
    const { y, h } = b.pageHead(
      friend ? '邀请伙伴' : spin ? '再转一次' : equip ? '带上补给' : '购买补给',
      u.hitSize + 172,
      'peek',
      true,
    );
    const free = h - u.hitSize;
    const icon = friend ? 'face' + (this.hero.row * EMOTES.length + 1) : spin ? 'wheel' : it.icon;
    u.picture('confirm-art', icon, 180, y + free * 0.23, Math.min(free * 0.44, 119));
    u.text(
      'confirm-name',
      friend ? this.hero.name : spin ? '幸运转盘' : it.name,
      180,
      y + free * 0.51,
      22,
      260,
      PLUM,
    );
    u.text(
      'confirm-desc',
      friend
        ? '永久拥有 · 不改变竞速能力'
        : spin
          ? '今天最后一次 · 每格概率 1/6'
          : itemEffect(j, it.id),
      180,
      y + free * 0.67,
      15,
      287,
      COCOA,
    );
    const amount = equip
      ? '库存 ' + j.items[it.id] + ' · 下次单人出发消耗 1 件'
      : price + ' 金币  ·  余额 ' + j.coins + (j.coins < price ? '（不足）' : '');
    u.text('confirm-cost', amount, 180, y + free * 0.84, 16, 293, GRAPE);
    u.button('discard', '取消', 31, y + free, 110);
    const take = this.game.equipped === it.id;
    u.button(
      'accept',
      equip ? (take ? '放回行囊' : '确认带上') : spin ? '确认加转' : '确认购买',
      151,
      y + free,
      178,
      u.hitSize,
      true,
      this.busy || (!equip && j.coins < price),
    );
    b.hint(
      'confirm-' + this.offer,
      equip ? '单人出发消耗 · 本局不计榜' : friend ? '购买后再选择一起出发' : '确认前可随时取消',
      friend
        ? '购买后请单独选择一起出发'
        : spin
          ? '奖励会记在抽奖记录中'
          : '补给仅限单机 · 不进正式榜',
      'back-confirm',
    );
  }
  supplies() {
    const u = this.ui,
      j = this.j,
      b = this.book,
      s = u.hitSize,
      bag = this.mode === 'bag';
    const { y, h } = b.pageHead(bag ? '我的行囊' : '星星商店', s * 4 + 53, 'hello', true);
    u.button('tab-shop', '买补给', 24, y, 153, s, !bag);
    u.button('tab-bag', '我的行囊', 183, y, 153, s, bag);
    const row = (h - s - 28) / 3;
    ITEMS.forEach((it, i) => {
      const x = 24 + (i % 2) * 159,
        top = y + s + 4 + Math.floor(i / 2) * row,
        cy = top + row / 2;
      const own = j.items[it.id],
        active = it.id === this.game.equipped;
      const label = bag ? (active ? '已带上' : own ? '持有 ' + own : '去购买') : it.price + ' 金币';
      u.picture(
        'item' + i,
        'tile',
        x + 76,
        cy,
        151,
        row - 4,
        'button',
        active ? '#ffdb7e' : u.pressed === 'item-' + it.id ? '#ffccea' : '#fffaff',
      );
      const size = Math.min(row - 13, 57);
      u.picture('supply' + i, it.icon, x + 34, cy, size);
      u.text('supply-name' + i, it.name, x + 100, cy - 11, 15, 86, PLUM);
      u.text('supply-label' + i, label, x + 100, cy + 11, 14, 86, active ? PLUM : GRAPE);
      u.hit('item-' + it.id, it.name + ' ' + label, x, top + 2, 151, row - 4, false, 'icon');
    });
    u.text(
      'supply-info',
      this.game.equipped
        ? '下次单人 · ' + itemEffect(j, this.game.equipped)
        : '一次带一件 · 仅限单机 · 不计榜',
      180,
      y + h - 10,
      13,
      296,
      COCOA,
    );
    b.hint(
      this.mode,
      bag ? '点补给带上，再点可收回' : '点图看效果与单价，确认再买',
      bag ? '带上后仅在下一次单人开局消耗' : '购买后到行囊带上补给',
      'console-back',
    );
  }
  tasks() {
    const u = this.ui,
      j = this.j,
      b = this.book,
      s = u.hitSize;
    const { y, h } = b.pageHead('心愿清单', s * 5 + 60, 'wink', true);
    const signed = j.signed === j.day;
    u.picture('check', 'gift', 51, y + s / 2, 42);
    u.text('sign-count', '连续签到 ' + j.streak + ' 天', 131, y + s / 2 - 10, 15, 114, PLUM);
    u.text(
      'sign-extra',
      signed ? '明天 +' + checkInAmount(j) : '今天 +' + checkInAmount(j),
      131,
      y + s / 2 + 11,
      14,
      117,
      COCOA,
    );
    u.button(
      'checkin',
      signed ? '已签到' : '签到领金币',
      196,
      y,
      139,
      s,
      true,
      signed || this.busy,
    );
    Object.keys(TASKS).forEach((v, i) =>
      u.button('tab-' + v, titles[v], 23 + i * 106, y + s + 6, 101, s, this.task === v),
    );
    const row = (h - 2 * s - 36) / 3;
    const reset =
      this.task === 'all'
        ? '每份成长礼物只领一次，长期有效'
        : (this.task === 'week' ? '每周一' : '每天') + '北京时间 0 点刷新 · 未领作废';
    u.text('reset', reset, 180, y + h - 8, 13, 298, GRAPE);
    const bucket = taskBook(j, this.task);
    TASKS[this.task].forEach((t, i) => {
      const cy = y + s * 2 + 14 + row * (i + 0.5),
        n = Math.min(bucket.stats[t.stat], t.target),
        done = bucket.claimed.includes(t.id);
      u.picture('task' + i, ['star', 'bell', 'gift'][i], 45, cy, 38);
      u.text('task-name' + i, t.name + '   ' + n + '/' + t.target, 148, cy - 17, 14, 169, PLUM);
      u.progress(71, cy - 4, 151, 9, n / t.target);
      u.text('task-pay' + i, prizeName(t.prize), 149, cy + 17, 12, 178, GRAPE);
      u.button(
        'claim-' + t.id,
        done ? '已领' : '领取',
        240,
        cy - s / 2,
        92,
        s,
        n === t.target,
        !(!done && n >= t.target) || this.busy,
      );
    });
    b.hint(
      'tasks-' + this.task,
      this.task === 'day'
        ? '先签到，达成目标后点领取'
        : this.task === 'week'
          ? '每周一刷新，记得领取'
          : '成长心愿只领一次',
      this.task === 'all' ? '成长心愿不会过期' : '连续签到 7 天起每天领 340 金币',
      'console-back',
    );
  }
  mail() {
    const g = this.game,
      u = this.ui,
      b = this.book,
      j = this.j,
      s = u.hitSize;
    const ad = !g.keeps.temporary && (g.giftRetry || g.adsAvailable || g.rewardPending);
    const { y, h } = b.pageHead('云朵信箱', ad ? 3 * s + 95 : 2 * s + 90, 'hello', true);
    const row = (h - (ad ? s + 18 : 0)) / MAIL.length;
    MAIL.forEach((letter, i) => {
      const done = j.mail.includes(letter.id),
        cy = y + (i + 0.5) * row;
      u.picture('letter' + i, 'tile', 180, cy, 309, row - 9, 'button', '#fffdf7');
      u.picture('seal' + i, done ? 'mail' : 'gift', 57, cy, 49);
      u.text('mail-title' + i, letter.title, 157, cy - 22, 15, 156, PLUM);
      u.text('mail-body' + i, letter.text, 157, cy, 12, 161, COCOA);
      u.text('mail-amount' + i, prizeName(letter.prize), 157, cy + 23, 12, 162, GRAPE);
      u.button(
        'read-' + letter.id,
        done ? '已领' : '收下',
        241,
        cy - s / 2,
        83,
        s,
        !done,
        this.busy || done,
      );
    });
    if (ad) {
      u.button(
        g.rewardPending ? 'reward-cancel' : 'ad-gift',
        g.rewardPending
          ? '取消补给'
          : j.video
            ? '今日补给已领'
            : g.giftRetry
              ? '重新入账 · 不用再看'
              : '完整观看领 ' + VIDEO_COINS + ' 金币',
        34,
        y + h - s,
        292,
        s,
        true,
        j.video || g.keeps.pending,
      );
    }
    b.hint(
      ad ? 'mail-video' : 'mail',
      ad ? '可选补给每天一次，随时可取消' : '点收下领取更新补偿',
      '本机信件 · 每封限领一次 · 长期有效',
      'console-back',
    );
  }
  wheel() {
    if (this.spinningGift && !this.spinning) {
      this.spinningGift = false;
      this.game.sound('gift');
      this.book.animate('gift', this.game.clock);
    }
    const u = this.ui,
      j = this.j,
      b = this.book,
      s = u.hitSize;
    const { y, h } = b.pageHead('幸运转盘', 2 * s + 198, 'clap', true);
    const r = Math.min(121, (h - s * 2 - 54) / 2),
      cy = y + 10 + r;
    const left = Math.max(0, this.spinEnd - this.game.clock) / this.spinDuration;
    const angle = (-this.spinIndex * Math.PI) / 3 - 6 * Math.PI * left ** 3;
    u.wheel(180, cy, r, angle);
    PRIZES.forEach((prize, i) => {
      const a = angle + (Math.PI * i) / 3,
        x = 180 + Math.sin(a) * r * 0.624,
        iy = cy - Math.cos(a) * r * 0.624;
      u.picture('prize' + i, prize.item ? item(prize.item)!.icon : 'coin', x, iy - 6, r * 0.31);
      u.text(
        'amount-' + i,
        prize.coins ? String(prize.coins) : '×' + (prize.count || 1),
        x,
        iy + r * 0.156,
        13,
        r * 0.47,
        PLUM,
      );
    });
    const label = this.spinning
      ? '风铃响啦…'
      : this.spinMessage
        ? '抽中 ' + this.spinMessage
        : '每格 1/6  ·  每日免费 1 次';
    u.text('chance', label, 180, y + h - 2 * s - 25, 15, 286, PLUM);
    u.button('draws', '奖品与记录', 26, y + h - 2 * s - 6, 151, s, false, this.spinning);
    u.text('spin-reset', '北京时间 0 点刷新', 254, y + h - 1.5 * s - 14, 13, 141, GRAPE);
    u.text(
      'spin-count',
      '免费 ' + (j.spins ? 0 : 1) + ' 次 · 加转 ' + (j.spins === 2 ? 0 : 1) + ' 次',
      254,
      y + h - 1.5 * s + 5,
      12,
      142,
      COCOA,
    );
    u.button(
      'spin',
      j.spins === 0
        ? '免费转一次'
        : j.spins === 1
          ? '加转 1 次 · ' + SPIN_COST + ' 金币'
          : '今天已转满',
      42,
      y + h - s,
      276,
      s,
      true,
      this.spinning || this.busy || j.spins >= 2,
    );
    b.hint(
      'wheel',
      '免费转一次，加转会先确认',
      '每格 1/6 · 每日免费 1 次、加转 1 次',
      'console-back',
    );
  }
  entries() {
    const g = this.game,
      u = this.ui,
      b = this.book,
      j = this.j,
      draws = g.screen === 'draws';
    const { y, h } = b.pageHead(draws ? '获奖记录' : '金币明细', 249, 'peek', true);
    const range = draws ? 78 : 26;
    if (draws) {
      u.text(
        'prizes',
        '每格概率 1/6 · 加转 ' + SPIN_COST + ' 金币 · 每天限 1 次',
        180,
        y + 9,
        14,
        295,
        PLUM,
      );
      for (let i = 0; i < 2; i++)
        u.text(
          'pool' + i,
          PRIZES.slice(i * 3, i * 3 + 3)
            .map(prizeName)
            .join('   '),
          180,
          y + 33 + i * 20,
          12,
          300,
          GRAPE,
        );
    } else u.text('unit', '本机金币 · 以实际到账为准', 180, y + 8, 14, 276, PLUM);
    const list = draws ? j.draws : j.ledger;
    if (!list.length)
      u.text(
        'empty',
        draws ? '转动转盘，收下第一份惊喜吧' : '出发收集第一枚金币吧',
        180,
        y + h * 0.55,
        16,
        270,
        GRAPE,
      );
    const limit = Math.min(8, Math.floor((h - range) / 34));
    list.slice(0, limit).forEach((r, i) => {
      const cy = y + range + ((i + 0.5) * (h - range)) / limit;
      u.text('date' + i, calendar(r.day), 56, cy, 13, 64, COCOA);
      u.text('reason' + i, r.label, 142, cy, 15, 108, PLUM);
      u.text(
        'delta' + i,
        draws ? r.detail : (r.delta > 0 ? '+' : '') + r.delta,
        265,
        cy,
        14,
        124,
        GRAPE,
      );
    });
    b.hint(
      'history',
      '这里可查最近的奖励',
      list.length ? '显示最近 ' + Math.min(list.length, limit) + ' 笔' : '还没有记录',
      'history-back',
    );
  }
  profile() {
    const j = this.j,
      u = this.ui,
      b = this.book,
      s = u.hitSize,
      { y, h } = b.pageHead('我的旅程', s * 2 + 172, 'hello', true);
    const lv = level(j.xp),
      f = companion(j.actor),
      stats = j.allStats.stats,
      boost = benefits(j);
    u.text('profile-name', f.name + '   同行 Lv.' + boost.bond, 180, y + 13, 22, 272, PLUM);
    u.text(
      'journey',
      '旅程等级 ' +
        lv.value +
        '  ·  ' +
        (lv.value === 50 ? '已满级' : lv.earned + ' / ' + lv.need + ' 经验'),
      180,
      y + 46,
      16,
      267,
      GRAPE,
    );
    u.progress(59, y + 64, 242, 14, lv.fraction);
    const info = [
      ['star', '穿过 ' + stats.floors + ' 层    ·    金铃 ' + stats.bells + ' 枚'],
      [
        'time',
        '同行 ' +
          Math.floor(stats.seconds / 60) +
          ' 分 ' +
          (stats.seconds % 60) +
          ' 秒    ·    通关 ' +
          stats.wins +
          ' 次',
      ],
      ['coin', '金币 +' + boost.bonus + '%  ·  磁铁每层 +' + boost.magnet],
      ['feather', '缓降 ' + boost.feather + ' 秒  ·  沙漏 +' + boost.time.toFixed(2) + ' 秒'],
    ];
    info.forEach(([key, label], i) => {
      const cy = y + 90 + ((h - 102 - 2 * s) * (i + 0.5)) / info.length;
      u.picture('stat' + i, key, 58, cy, 26);
      u.text('profile-info' + i, label, 199, cy, 15, 243, COCOA);
    });
    u.button('ledger', '金币明细', 26, y + h - s * 2 - 6, 150);
    u.button('bag', '我的行囊', 184, y + h - s * 2 - 6, 150);
    u.button('growth', '成长详情', 26, y + h - s, 150, s, true);
    u.button('friends', '伙伴小屋', 184, y + h - s, 150, s, true);
    b.hint(
      'profile',
      '穿云、收铃和同行都能升级',
      '每级送 100 金币和补给 · 同行单独成长',
      'console-back',
    );
  }
  growth() {
    const j = this.j,
      u = this.ui,
      b = this.book,
      { y, h } = b.pageHead('成长详情', 296, 'clap', true);
    const { lv, bond, bonus } = benefits(j);
    const f = companion(j.actor),
      xp = level(j.bond[j.actor] || 0);
    const minute = Math.floor(j.allStats.stats.seconds / 60);
    const next =
      bonus === 30
        ? '金币加成已满'
        : '再升一级或同行 ' + (10 - (minute % 10)) + ' 分钟 · 变为 +' + (bonus + 1) + '%';
    const line = (id: string, words: string, top: number, emphasis = false) =>
      u.text(id, words, 180, y + top * h, emphasis ? 18 : 14, 299, emphasis ? PLUM : COCOA);
    line('bonus', '旅程 Lv.' + lv + '   ·   结算金币 +' + bonus + '%', 0.05, true);
    line('more', next, 0.136);
    line('rate', '每级和每满 10 分钟各加 1% · 最高 30%', 0.206);
    line('bond', f.name + '   ·   同行 Lv.' + bond, 0.32, true);
    line(
      'to-go',
      bond === 50 ? '同行已满级' : '再得 ' + (xp.need - xp.earned) + ' 经验升级 · 只计当前伙伴',
      0.399,
    );
    u.progress(58, y + h * 0.444, 244, 10, xp.fraction);
    for (const [i, m] of milestones(j).entries()) {
      const cy = y + h * (0.556 + i * 0.124);
      u.picture('power' + i, m.item.icon, 48, cy, Math.min(40, h * 0.114));
      u.text('name' + i, m.item.name, 102, cy, 14, 74, PLUM);
      u.text('now' + i, m.current, 175, cy, 14, 67, COCOA);
      u.text('next' + i, m.next, 272, cy, 14, 116, GRAPE);
    }
    line('single', '仅单人带上补给后生效 · 不进正式榜', 0.939);
    b.hint(
      'growth',
      '换伙伴会保留各自的同行等级',
      '升旅程等级送 100 金币和一份补给',
      'history-back',
    );
  }
  help() {
    const u = this.ui,
      b = this.book,
      s = u.hitSize,
      { y, h } = b.pageHead('下落指南', s + 202);
    const pages = [
      [
        '左右滑动，把缺口转到宝宝脚下',
        '正中得金铃，每枚多 50 分',
        '下落时点云跃，三枚铃恢复',
        '点刹车悬停 0.8 秒，连穿三层恢复',
        '青瓦能弹起，碰到红刺会摔疼',
        '连穿 6 层、半数正中各加一星',
        '方向键转塔 · ↑ 云跃 · 空格刹车',
      ],
      [
        '轻拍宝宝，看看它的反应',
        '伙伴可试跑，换装不影响竞速',
        '选中补给，下一局单人才消耗',
        '升级送补给，同行提升补给效果',
        '从信箱、签到和心愿收集金币',
        '竞速先比层数，通关比用时',
        '同层比金铃，房间双方准备开局',
      ],
    ];
    pages[this.helpTab].forEach((line, i) => {
      const cy = y + ((h - s - 8) * (i + 0.5)) / 7;
      u.picture(
        'help-' + i,
        ['star', 'bell', 'feather', 'time', 'shield', 'gift', 'cup'][i],
        49,
        cy,
        25,
      );
      u.text('line' + i, line, 193, cy, 15, 260, i === 0 ? PLUM : COCOA);
    });
    u.button('tips-on', '重看提示', 26, y + h - s, 150);
    u.button('help-next', this.helpTab ? '操作说明' : '伙伴与成长', 184, y + h - s, 150, s, true);
    b.hint('help', '点重看提示，保留原有进度', 'Esc 暂停单机 · 联机不中断计时');
  }
  settings() {
    const g = this.game,
      u = this.ui,
      j = this.j,
      b = this.book,
      s = u.hitSize;
    const { y, h } = b.pageHead('航行设置', s * 5 + 45, 'doze');
    const row = (h - s - 39) / 4;
    const options: (string | boolean)[][] = this.settingsTab
      ? [
          ['music', '云上音乐', j.music],
          ['vibrate', '轻震提示', j.vibrate],
          ['reverse', '反向转塔', j.reverse],
          ['transition', '入场动画', j.transition],
        ]
      : [
          ['sound', '游戏音效', g.progress.sound],
          ['motion', '减少动态', g.progress.reducedMotion],
          ['theme', '蜜桃色调', j.theme === 'peach'],
          ['tips-on', '重看提示', false],
        ];
    options.forEach(([id, name, value], i) => {
      const cy = y + row * (i + 0.5);
      u.picture('option-' + i, ['bell', 'feather', 'star', 'tasks'][i], 54, cy, 32);
      u.text('toggle-' + i, String(name), 146, cy, 17, 135, PLUM);
      const key = String(id);
      u.button(
        key,
        id === 'tips-on' ? '重看' : value ? '开' : '关',
        222,
        cy - s / 2,
        99,
        s,
        !!value,
      );
    });
    if (!this.settingsTab) {
      const chosen = j.dye;
      u.text('dyes', '围巾 · 免费换色', 180, y + h - s - 19, 14, 260, COCOA);
      ['natural', 'mint', 'ice', 'amber'].forEach((key, i) =>
        u.button(
          'skin-' + key,
          ['原色', '薄荷', '冰晶', '琥珀'][i],
          23 + i * 80,
          y + h - s,
          75,
          s,
          chosen === key,
        ),
      );
    } else {
      u.text(
        'save-note',
        g.saveFailed || g.keeps.temporary
          ? '当前进度仅在本次体验有效'
          : '保存在本机 · 清理数据会丢失',
        180,
        y + h - s * 0.83,
        14,
        298,
        COCOA,
      );
      u.text('assist-note', '辅助和试跑不计入正式榜', 180, y + h - s * 0.37, 13, 282, GRAPE);
    }
    u.button(
      g.fromPause ? 'close-settings' : 'home',
      g.fromPause ? '返回暂停' : '返回',
      12,
      b.bottom,
      148,
    );
    u.button(
      'settings-next',
      this.settingsTab ? '外观与提示' : '声音与操作',
      167,
      b.bottom,
      181,
      s,
      true,
    );
  }
}
