import { Archive, ask, copyText, shareRoom, watchInvites } from './Archive.ts';
import { Squadron, active, stickers, reason } from './Squadron.ts';
import type { Clear } from './Squadron.ts';
import { FRONT } from './arena.ts';
import type { Engine, Log } from './arena.ts';
import { Fight } from './Fight.ts';
import type { Mode } from './Fight.ts';
import { paint, paintBattle, notices } from './Panels.ts';
import { Deck } from './Deck.ts';

type Page = { name: string; index: number; tab: number; level: number; data: any };
type Bridge = {
  refresh: () => void;
  exit: () => void;
  menu: (section: string) => void;
  enter: (state: any) => void;
  resume: () => void;
  bind: () => void;
  canBind: () => boolean;
  reduced: () => boolean;
  practice: () => boolean;
  ready: () => boolean;
};
const host = globalThis as any;
const prefixes = [
  '黎明',
  '暗夜',
  '极光',
  '赤焰',
  '冰川',
  '长风',
  '暮色',
  '霜月',
  '破晓',
  '雷鸣',
  '闪电',
  '青铜',
];
const sentries = [
  '铁卫',
  '哨兵',
  '先锋',
  '壁垒',
  '猎手',
  '火线',
  '钢盾',
  '信标',
  '岩狼',
  '战锤',
  '响箭',
  '熔芯',
];
const pilots = [
  '飞鹰',
  '海燕',
  '长翼',
  '苍隼',
  '信天翁',
  '流星',
  '飞鲨',
  '银翼',
  '风暴',
  '天马',
  '鹞鹰',
  '云雀',
];
const radio = [
  '收到！',
  '一起开一局？',
  '准备好了',
  '等我一下',
  '好身手！',
  '再来一局',
  '谢谢你',
  '今天先到这里',
];
const frontline = ['中继站见！', '注意侧翼', '地道有补给', '抓住换弹的空当'];
const airspace = ['空中见！', '留意尾后', '低空注意拉升', '锁定再发射'];
const page = (name: string, data: any = null): Page => ({ name, index: 0, tab: 0, level: 1, data });
export class Operations {
  team: Squadron;
  bridge: Bridge;
  front: boolean;
  stack: Page[] = [];
  fight: Fight | null = null;
  log: Log | null = null;
  busy = '';
  tip = '';
  until = 0;
  difficulty = 1;
  invite = '';
  private stopInvites?: () => void;
  binding = 0;
  refreshed = true;
  stamp = 0;
  spinStart = 0;
  spinStop = -1;
  spinResult = '';
  shutter = 0;
  gearTrial = '';
  assist = '';
  localHistory: any[] = [];
  hints: Record<string, boolean> = {};
  privacyChoice: boolean | null = null;
  get needsPrivacy() {
    return (
      this.team.configured ||
      !!host.SmallGamesEnableRewards ||
      !!(host.wx && host.SmallGamesRewardAds?.available)
    );
  }
  // The air game starts a game-only guest session. This is not an authorization
  // result. Keep a previous explicit refusal until the pilot requests a connection.
  get needsChoice() {
    return (
      this.needsPrivacy && (this.front ? this.privacyChoice !== true : this.privacyChoice === false)
    );
  }
  get rewardsAllowed() {
    return !this.needsChoice;
  }
  constructor(storage: Archive, engine: Engine, levels: readonly { id: string }[], bridge: Bridge) {
    this.bridge = bridge;
    this.front = engine.id === FRONT;
    this.team = new Squadron(storage, engine, levels, () => {
      this.refreshed = true;
    });
    const consent = storage.read('network-choice-v1');
    if (typeof consent === 'boolean') this.privacyChoice = consent;
    this.localHistory = storage.read('practice-records', []);
    const saved = storage.read('base-hints', null);
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) this.hints = saved;
    if (!Array.isArray(this.localHistory)) this.localHistory = [];
  }
  private offerInvite(code: string, cold: boolean) {
    if (this.team.closed || this.inRoom || this.fight || this.log || this.busy || this.invite)
      return;
    if (!cold && !this.bridge.canBind()) return;
    this.invite = code;
    if (cold || (this.current && !['online', 'station'].includes(this.current.name))) return;
    if (this.front && this.needsChoice) this.push('privacy');
    else this.open('online');
  }
  get current() {
    return this.stack[this.stack.length - 1];
  }
  get gear() {
    return this.team.gear;
  }
  get accent() {
    return this.gear['主题色'] === 'polar'
      ? '#72dbff'
      : this.gear['主题色'] === 'copper'
        ? '#ffca5c'
        : this.front
          ? '#ff914d'
          : '#68e2f5';
  }
  get callSign() {
    return this.front ? '铁卫' : '飞行员';
  }
  get aliasParts() {
    const [prefix, unit, serial] = this.current.data;
    return [
      prefixes[prefix],
      (this.front ? sentries : pilots)[unit],
      String(serial).padStart(2, '0'),
    ];
  }
  get phrases() {
    return radio.concat(this.front ? frontline : airspace);
  }
  get me() {
    return this.team.mail?.me?.name || '本机' + this.callSign;
  }
  get toast() {
    return this.busy || (this.until > Date.now() ? this.tip : '');
  }
  get inRoom() {
    return !!(this.team.returning || active(this.team.room));
  }
  get battle() {
    return this.fight?.active === true;
  }
  get status() {
    const h = this.team;
    return h.online
      ? h.fault || '在线 · ' + this.me
      : h.connecting
        ? '连接中…'
        : h.serviceClosed
          ? '联机暂未开放'
          : h.fault || '本机档案';
  }
  get unread() {
    return this.team.unread || !!this.invite || this.inRoom;
  }
  get inspecting() {
    return this.current?.name === 'item' && this.current.data?.slot === '皮肤'
      ? this.current.data.id
      : '';
  }
  get preview() {
    return this.inspecting || this.gearTrial || this.gear['皮肤'] || '';
  }
  get handoff() {
    return this.fight?.mode === 'relay' && !this.fight.first;
  }
  get deviceOnly() {
    return !this.team.online;
  }
  get spinning() {
    return this.spinStart > 0 && Date.now() - this.spinStart < 1550;
  }
  get intro() {
    return !!(this.shutter && Date.now() - this.shutter < 410);
  }
  get settlement() {
    return this.team.syncMessage;
  }
  say(text: string) {
    this.tip = text;
    this.until = Date.now() + 3100;
    this.refreshed = true;
  }
  async work(label: string, task: () => Promise<any>) {
    if (this.busy || this.team.closed) return;
    this.busy = label;
    this.refreshed = true;
    try {
      await task();
    } catch (e) {
      this.say(reason(e));
    } finally {
      this.busy = '';
      this.refreshed = true;
    }
  }
  async connect(boot = false) {
    const t = this.team;
    if (this.needsChoice) {
      if (this.front && this.current?.name !== 'privacy') this.push('privacy');
      return;
    }
    if (!t.api) {
      this.say(t.fault || '此版本未配置联机，可进行本机挑战');
      return;
    }
    const bind = () => {
      if (t !== this.team || t.closed || !t.online || !this.bridge.canBind()) return;
      if (this.inRoom && this.current?.name === 'invitation') {
        this.back();
        this.say('已有未结束的对局，请先返回原房间');
      }
      this.binding = t.binding;
      this.bridge.bind();
    };
    try {
      await t.connect(
        () =>
          !this.fight &&
          t === this.team &&
          this.bridge.canBind() &&
          (!boot ||
            (!this.busy &&
              (!this.current ||
                ['station', 'online', 'invitation'].includes(this.current.name) ||
                (!this.front &&
                  [
                    'policy',
                    'profile',
                    'friends',
                    'mail',
                    'ranks',
                    'rooms',
                    'records',
                    'shop',
                    'orders',
                    'wheel',
                    'bag',
                    'loadout',
                  ].includes(this.current.name))))),
        bind,
      );
    } finally {
      bind();
    }
    if (t.online && t.storage.read('prefer-local')) await t.storage.write('prefer-local', false);
    if (boot && !this.front && t.online && ['ranks', 'rooms'].includes(this.current?.name))
      this.refresh();
  }
  private enableRewards() {
    if (!host.SmallGamesEnableRewards || !this.rewardsAllowed) return;
    void host
      .SmallGamesEnableRewards()
      .then((api: any) => {
        if (this.team.closed || !this.rewardsAllowed) {
          host.SmallGamesRewardAds?.dispose?.();
          return;
        }
        if (!host.SmallGamesRewardAds?.available)
          host.SmallGamesRewardAds = api.createGameRewards();
        this.refreshed = true;
      })
      .catch(() => {
        // A missing optional ad bridge must not block either game mode.
      });
  }
  private useLocalArchive() {
    if (this.inRoom || this.fight || this.log) throw Error('请先结束当前对局或离开房间');
    this.team = this.team.localAccount();
    this.binding = 0;
    this.gearTrial = this.assist = '';
    this.spinStop = -1;
    this.spinStart = 0;
    this.spinResult = '';
    this.bridge.bind();
  }
  private async chooseNetwork(accepted: boolean) {
    const store = this.team.storage;
    if (!accepted) {
      if (this.team.online || this.team.connecting) this.useLocalArchive();
      this.privacyChoice = false;
      this.invite = '';
      if (host.SmallGamesEnableRewards) host.SmallGamesRewardAds?.dispose?.();
      try {
        await store.durable('network-choice-v1', false);
        this.exit();
        this.say('已选本机模式 · 可在首页隐私设置中更改');
      } catch {
        this.exit();
        this.say('本次使用本机模式 · 选择未保存，请检查存储空间');
      }
      return;
    }
    await store.durable('network-choice-v1', true);
    this.privacyChoice = true;
    this.enableRewards();
    this.stack.pop();
    if (!this.current) this.bridge.exit();
    if (this.invite) this.open('online');
    if (this.team.configured) {
      await this.connect();
      if (this.current) await this.load(this.current);
    }
  }
  boot() {
    if (this.team.configured && !this.stopInvites)
      this.stopInvites = watchInvites(this.team.gameId, (code, cold) =>
        this.offerInvite(code, cold),
      );
    if (this.needsChoice) {
      if (this.front && (this.privacyChoice === null || this.invite)) this.push('privacy');
      else if (!this.front && this.invite) this.open('online');
      return;
    }
    this.enableRewards();
    if (this.team.configured && (!this.team.storage.read('prefer-local') || this.invite))
      void this.connect(true).catch(() => {
        this.refreshed = true;
      });
    if (this.invite) this.open('online');
  }
  open(name: string) {
    this.stack = [page(name)];
    this.shutter = this.gear['转场'] === 'shutter' && !this.bridge.reduced() ? Date.now() : 0;
    if (name === 'online' && this.invite && !this.needsChoice)
      this.stack.push(page('invitation', this.invite));
    else if (name === 'online' && this.team.room?.status === 'waiting')
      this.stack.push(page('room'));
    this.bridge.menu(name);
    this.refreshed = true;
  }
  push(name: string, data: any = null) {
    this.stack.push(page(name, data));
    this.refreshed = true;
  }
  get messageList() {
    const h = this.team,
      tab = this.current.tab;
    if (!h.mail) return [];
    return tab === 0
      ? h.mail.announcements
      : tab === 3
        ? h.mail.publicMessages
        : h.mail.inbox.filter((m: any) => !!m.roomCode === (tab === 1));
  }
  get people() {
    const h = this.team;
    return (h.mail?.[['online', 'friends', 'incoming', 'outgoing'][this.current.tab]] || []).filter(
      (m: any) => m.id !== h.owner,
    );
  }
  back() {
    if (this.current.name === 'invitation') this.invite = '';
    if (this.current.name === 'room' && this.inRoom) {
      this.confirmLeave();
      return;
    }
    if (this.current.name === 'duel-end') {
      this.exit();
      return;
    }
    if (this.current.name === 'pause-match') {
      this.resume();
      return;
    }
    this.stack.pop();
    this.refreshed = true;
    if (!this.current) this.exit();
  }
  exit() {
    if (this.fight) this.fight.stopped = true;
    this.fight = null;
    this.stack = [];
    this.busy = '';
    this.tip = '';
    this.until = 0;
    this.bridge.exit();
  }
  async load(p: Page) {
    const h = this.team;
    if (!h.online) return;
    if (p.name === 'ranks') {
      p.data = null;
      const data = await h.board(p.tab, p.level);
      if (this.current === p) p.data = data;
    } else if (p.name === 'rooms') await h.list();
    else if (['friends', 'mail', 'profile'].includes(p.name)) await h.refreshMail();
    else if (p.name === 'records' && p.tab === 1) {
      const result = await h.api.history();
      this.team.history = result.entries || result.matches || result.history || result.items || [];
    }
  }
  refresh() {
    void this.work('正在同步', () => this.load(this.current));
  }
  async room(op: string, value = '') {
    const h = this.team;
    if (!h.online) await this.connect();
    if (!h.online) return;
    let password = '';
    if (op === 'locked') {
      const answer = await ask('设置房间口令 · 至少四位', 64);
      if (!answer) return;
      if (answer.length < 4) throw Error('口令至少四位');
      op = 'create';
      password = answer;
    }
    if (op === 'join' && !value) {
      value = (await ask('输入十二位房间码', 12))?.toUpperCase() || '';
      if (!value) return;
    }
    if (op === 'join' && !/^[A-F0-9]{12}$/.test(value)) throw Error('请确认十二位房间码');
    try {
      await h.operate(op, value, password);
    } catch (e: any) {
      if (
        (op !== 'join' && op !== 'rematch') ||
        !['INVALID_PASSWORD', 'PASSWORD_REQUIRED'].includes(e.code)
      )
        throw e;
      const input = await ask('输入房间口令', 64);
      if (!input || h.closed) return;
      await h.operate(op, value, input);
    }
    if (op === 'leave') {
      this.exit();
      return;
    }
    this.invite = '';
    if (op === 'rematch' || op === 'match') this.fight = null;
    if (h.room?.status === 'finished') {
      this.begin('network');
      if (this.fight) this.finish();
      return;
    }
    if (!active(h.room)) {
      this.say('房间已关闭');
      return;
    }
    if (this.current?.name !== 'room') this.stack = [page('online'), page('room')];
  }
  confirmLeave() {
    this.push('confirm', {
      title: '确认离开',
      body:
        this.battle && this.fight?.online
          ? '对战计时不会暂停。开战后离开将按弃权结算。'
          : '离开后将结束当前挑战或取消席位。',
      action: 'quit',
    });
  }
  begin(mode: Mode, again = false) {
    if (!this.bridge.ready()) {
      this.say('战场资源装载中');
      return;
    }
    if (mode !== 'network' && this.inRoom) {
      this.say('请先回到房间或取消匹配');
      return;
    }
    const handoff = again && this.handoff ? this.fight?.attempt : undefined;
    this.fight = new Fight(this.team, mode, this.difficulty, handoff);
    this.stack = [];
    this.bridge.enter(this.fight.mine);
  }
  pause() {
    this.stack = [page('pause-match')];
    this.bridge.menu('online');
  }
  resume() {
    this.stack = [];
    this.bridge.resume();
  }
  finish() {
    const f = this.fight;
    if (!f || !f.done || this.current?.name === 'duel-end') return;
    if (!f.online && !this.bridge.practice()) {
      const record = {
        title: f.outcome,
        score: f.scores,
        time: f.attempt.time,
        mode: f.mode,
        when: Date.now(),
      };
      this.localHistory = [record, ...this.localHistory].slice(0, 30);
      void this.team.storage
        .write('practice-records', this.localHistory)
        .catch(() => this.say('本机记录暂时无法保存'));
    }
    this.stack = [page('duel-end')];
    this.bridge.menu('online');
  }
  cancel() {
    if (this.log) this.team.cancel(this.log);
    this.log = null;
  }
  async launch(level: number, craft: string, begin: (seed: number, offline?: boolean) => void) {
    const h = this.team;
    if (this.busy) return;
    this.cancel();
    h.syncMessage = '';
    if (!h.online || this.bridge.practice() || this.assist) {
      begin(Math.floor(Math.random() * 4294967296));
      return;
    }
    await this.work(this.front ? '正在领取作战编号' : '准备起飞…', async () => {
      let log;
      try {
        log = await h.launch(level, craft);
      } catch (error: any) {
        if (h.closed || this.team !== h) return;
        // A rolled-back service may not recognize the three new aircraft.
        const legacyCraft =
          !this.front &&
          error?.code === 'INVALID_LEVEL' &&
          ['frost', 'swift', 'orca'].includes(craft);
        if (
          active(h.room) ||
          (!legacyCraft && ['INVALID_LEVEL', 'LEVEL_LOCKED', 'INVALID_INPUT'].includes(error?.code))
        )
          throw error;
        this.stack = [
          page('practice-offer', {
            body: legacyCraft
              ? '当前服务暂不支持这架战机，可以先离线练习。'
              : h.pending
                ? '上局仍待核验，联网后可重试。'
                : reason(error),
            begin,
          }),
        ];
        this.bridge.menu('station');
        return;
      }
      if (h.closed) {
        h.cancel(log);
        return;
      }
      this.log = log;
      begin(log.seed);
    });
  }
  settle(clear: Clear) {
    const log = this.log;
    this.log = null;
    if (this.bridge.practice() || this.assist || (this.team.online && !log)) {
      this.team.cancel(log);
      this.team.syncMessage = '练习记录 · 不计入榜单';
      return;
    }
    const account = this.team;
    void account
      .settle(clear, log)
      .catch((err) => {
        if (!account.syncMessage) account.syncMessage = reason(err);
      })
      .finally(() => {
        if (!account.closed && this.team === account) {
          // A local reward only refreshes the ledger. Reloading the local
          // profile here would replace the winning aircraft on the result page.
          if (account.online) this.bridge.bind();
          this.refreshed = true;
        }
      });
  }
  async send(peer?: any, sticker = '', invite = false) {
    const h = this.team;
    const text = invite
      ? '邀请你参加' + h.engine.title
      : sticker
        ? stickers.find((x: any) => x.id === sticker)?.text
        : await ask(peer ? '私信给 ' + peer.name : '在大厅发言', 120);
    if (!text) return;
    if (invite && (h.room?.status !== 'waiting' || h.room.quickMatch))
      throw Error('请先创建好友房间');
    await h.send(text, peer?.id, invite ? h.room.code : '', sticker);
    this.say(invite ? '约战已送达' : '消息已发送');
  }
  async share() {
    const h = this.team,
      code = h.room?.code;
    if (!code || h.room.quickMatch || h.room.status !== 'waiting') throw Error('请先创建好友房');
    const title = '一起参加' + h.engine.title + ' · ' + code;
    await shareRoom(h.gameId, code, title, (message) => {
      if (this.team === h && !h.closed && h.room?.code === code && h.room.status === 'waiting')
        this.say(message);
    });
  }
  quote(id: string) {
    const h = this.team;
    return JSON.stringify([
      h.scope,
      h.day,
      h.wallet.paidSpins,
      h.wallet.lastDraw,
      h.wallet.balance,
      id,
      h.goods.find((x: any) => x.id === id)?.price,
    ]);
  }
  async trade(action: string, id = '') {
    const h = this.team;
    const result = await h.trade(action, id);
    // Retried orders also carry the original server-selected landing slot.
    if (result?.prize) {
      this.spinStart = this.bridge.reduced() ? 0 : Date.now();
      this.spinStop = result.prize.index;
      this.spinResult = result.message;
    }
    if (!this.spinStart) this.say(result?.message || '已确认');
  }
  action(id: string) {
    const h = this.team,
      p = this.current;
    if (!p || this.busy || this.spinning) return;
    const [cmd, key, extra] = id.split(':');
    this.tip = '';
    this.refreshed = true;
    if (
      !this.front &&
      h.connecting &&
      !h.online &&
      /^(trade|apply|gear|rename|verify|alias-save|local-profile)(:|$)/.test(id)
    ) {
      this.say('正在同步档案，请稍候');
      return;
    }
    if (p.name === 'policy') {
      if (id === 'back' || id === 'back-cancel') this.back();
      else if (id === 'policy-next') p.index++;
      else if (id === 'policy-prev') p.index = Math.max(0, p.index - 1);
      return;
    }
    if (p.name === 'privacy') {
      if (id === 'policy') this.push('policy');
      else if (id === 'back' && this.privacyChoice !== null) this.back();
      else if (id === 'privacy-local' || id === 'back') {
        void this.work('切换档案', () => this.chooseNetwork(false));
      } else if (id === 'privacy-online' && this.privacyChoice !== true) {
        void this.work('正在连接', () => this.chooseNetwork(true));
      }
      return;
    }
    if (id === 'hints-toggle') {
      this.hints.all = !this.hints.all;
      void h.storage.write('base-hints', this.hints).catch(() => {});
      this.back();
      this.say(this.hints.all ? '已跳过新手提示，仍可点击指引' : '已开启新手提示');
      return;
    }
    if (!this.hints.all && !this.hints[p.name] && p.name !== 'help' && p.name !== 'confirm') {
      this.hints[p.name] = true;
      void h.storage.write('base-hints', this.hints).catch(() => {});
    }
    if (id === 'back' || id === 'back-cancel') {
      this.back();
      return;
    }
    if (id === 'guide') {
      this.push('help', p.name);
      return;
    }
    if (id === 'practice-offline' && p.name === 'practice-offer') {
      this.stack = [];
      p.data.begin(Math.floor(Math.random() * 4294967296), true);
      return;
    }
    if (id === 'local-profile' && h.online) {
      this.push('confirm', {
        title: '切回本机档案',
        body: '保留在线进度和待核验记录。再次连接可切回在线档案。',
        action: 'local-switch',
      });
      return;
    }
    if (id === 'local-switch' && h.online) {
      void this.work('切换档案', async () => {
        this.useLocalArchive();
        this.stack =
          !this.front && this.stack.length === 1
            ? [page('profile')]
            : [page('station'), page('profile')];
        await h.storage.write('prefer-local', true);
        this.say('已切换至本机档案');
      });
      return;
    }
    if (id === 'confirm') {
      this.stack.pop();
      if (p.data.quote && p.data.quote !== this.quote(p.data.item)) {
        this.say('档案或价格已变化，请重新确认');
        return;
      }
      this.action(p.data.action);
      return;
    }
    if (id === 'previous' || id === 'forward') {
      if (p.name === 'radio') p.data.choice = -1;
      p.index += id === 'previous' ? -1 : 1;
      return;
    }
    if (id === 'home') {
      this.exit();
      return;
    }
    if (id === 'resume') {
      this.resume();
      return;
    }
    if (id === 'leave') {
      this.confirmLeave();
      return;
    }
    if (id === 'quit') {
      if (this.inRoom) void this.work('正在离开', () => this.room('leave'));
      else this.exit();
      return;
    }
    if (id === 'reconnect') {
      void this.work('正在连接', async () => {
        if (!this.front && this.privacyChoice === false) {
          // Only the explicit Connect action resets an old local-only preference.
          await h.storage.write('network-choice-v1', null);
          this.privacyChoice = null;
          this.enableRewards();
        }
        await this.connect();
        if (!this.front && this.invite && h.online && p.name === 'online') this.open('online');
        else await this.load(p);
      });
      return;
    }
    if (id === 'verify') {
      void this.work('核验记录', async () => {
        await h.verify();
        this.bridge.bind();
        this.say(h.syncMessage);
      });
      return;
    }
    if (id === 'refresh') {
      this.refresh();
      return;
    }
    if (cmd === 'page') {
      if (key === 'online' && h.room?.status === 'waiting') this.push('room');
      else this.push(key);
      if (['friends', 'rooms', 'ranks', 'mail', 'profile'].includes(key)) this.refresh();
      return;
    }
    if (cmd === 'tab' || cmd === 'level') {
      if (cmd === 'tab') p.tab = Number(key);
      else p.level = ((p.level - 1 + Number(key) + h.levels.length) % h.levels.length) + 1;
      p.index = 0;
      this.refresh();
      return;
    }
    if (cmd === 'mode') {
      this.difficulty = Number(key);
      return;
    }
    if (id === 'cpu' || id === 'relay') {
      this.begin(id);
      return;
    }
    if (id === 'again' && this.fight) {
      if (this.fight.online)
        void this.work('准备再战', () => this.room(h.room?.quickMatch ? 'match' : 'rematch'));
      else this.begin(this.fight.mode, true);
      return;
    }
    if (cmd === 'room') {
      void this.work('更新房间', () => this.room(key, extra));
      return;
    }
    if (id === 'copy' || id === 'share') {
      void this.work('准备邀请', async () => {
        if (id === 'share') return this.share();
        await copyText(h.room.code);
        this.say('已复制房间码');
      });
      return;
    }
    if (cmd === 'gear') {
      this.push(
        'item',
        h.goods.find((x: any) => x.id === key),
      );
      return;
    }
    if (cmd === 'assist') {
      this.assist = key === 'none' ? '' : key;
      this.say(this.assist ? '已装备 · 下一次出击为练习' : '已恢复标准装备');
      return;
    }
    if (id === 'trial') {
      this.gearTrial = this.gearTrial === p.data.id ? '' : p.data.id;
      this.say(this.gearTrial ? '单人试穿一局 · 成绩不入榜' : '已取消试穿');
      return;
    }
    if (cmd === 'trade') {
      if (key === 'drawPaid' || key === 'purchase') {
        this.push('confirm', {
          title: key === 'drawPaid' ? '金币补给' : '兑换' + p.data.name,
          body:
            key === 'drawPaid'
              ? '消耗 30 枚游戏金币再转一次，每日最多三次。'
              : '将花费 ' + p.data.price + ' 枚游戏金币，获得永久外观。',
          item: extra || '',
          quote: this.quote(extra || ''),
          action: 'apply:' + key + ':' + (extra || ''),
        });
      } else void this.work('确认中', () => this.trade(key, extra));
      return;
    }
    if (cmd === 'apply') {
      void this.work('确认中', async () => {
        await this.trade(key, extra);
        if (key === 'equip' || key === 'unequip') this.gearTrial = '';
      });
      return;
    }
    // Web players can change a generated identity without entering personal
    // details. The same per-game ID still owns progress, mail and friendships.
    if ((id === 'rename' && !host.wx) || (id === 'shuffle' && p.name === 'alias')) {
      const roll = (size: number) => Math.floor(Math.random() * size);
      const parts = [
        roll(prefixes.length),
        roll(this.front ? sentries.length : pilots.length),
        roll(100),
      ];
      if (id === 'shuffle') p.data = parts;
      else this.push('alias', parts);
      return;
    }
    if (cmd === 'part' && p.name === 'alias') {
      const slot = Number(key);
      const size = [prefixes.length, this.front ? sentries.length : pilots.length, 100][slot];
      if (size) p.data[slot] = (p.data[slot] + (extra === 'prev' ? size - 1 : 1)) % size;
      return;
    }
    if (id === 'alias-save' && p.name === 'alias') {
      const name = this.aliasParts.join('');
      void this.work('更新呼号', async () => {
        await h.rename(name);
        this.back();
        this.say('呼号已更新');
      });
      return;
    }
    if (id === 'rename') {
      void this.work('更新呼号', async () => {
        const name = await ask('新呼号 · 最多十二字', 12, this.me);
        if (name) {
          await h.rename(name);
          this.say('呼号已更新');
        }
      });
      return;
    }
    if (cmd === 'person') {
      const person = [
        ...this.people,
        ...(p.data?.entries || []),
        ...(h.mail?.friends || []),
        ...(h.mail?.online || []),
      ].find((m: any) => m.id === key);
      if (key === h.owner) this.push('profile');
      else if (person) this.push('peer', person);
      return;
    }
    if (cmd === 'friend') {
      if (key === 'remove' && !extra) {
        this.push('confirm', {
          title: '解除好友',
          body: '从好友列表中移除 ' + p.data.name + ' ？',
          action: 'friend:remove:yes',
        });
        return;
      }
      void this.work('同步好友', async () => {
        await h.friend(key, p.data.id);
        this.say('好友列表已更新');
      });
      return;
    }
    if (cmd === 'letter') {
      const msg = this.messageList.find((m: any) => String(m.id) === key);
      if (!msg) return;
      this.push('detail', msg);
      void h.readMessage(msg).catch(() => this.say('已读标记未保存'));
      return;
    }
    if (cmd === 'phrase' && p.name === 'radio') {
      p.data.choice = Number(key);
      return;
    }
    if (id === 'transmit' && p.name === 'radio') {
      const text = this.phrases[p.data.choice];
      if (!text) return;
      void this.work('发送中', async () => {
        await h.send(text, p.data.peer?.id);
        this.back();
        this.say('消息已发送');
      });
      return;
    }
    if (['broadcast', 'invite', 'send', 'sticker', 'reply'].includes(cmd)) {
      const peer =
        cmd === 'broadcast'
          ? undefined
          : cmd === 'reply'
            ? { id: p.data.playerId, name: p.data.name }
            : p.data;
      if (!host.wx && ['broadcast', 'send', 'reply'].includes(cmd)) {
        if (cmd !== 'broadcast' && !peer?.id) return;
        this.push('radio', { peer, choice: -1 });
        return;
      }
      void this.work('发送中', () =>
        this.send(peer, cmd === 'sticker' ? key : '', cmd === 'invite'),
      );
      return;
    }
  }
  tick(menu: boolean) {
    const h = this.team;
    h.tick(menu);
    if (h.closed) return;
    if (!this.battle && !this.busy && !this.fight && h.room?.status === 'playing' && this.current) {
      this.begin('network');
      return;
    }
    if (this.fight?.online && this.battle && this.current) void this.fight.sync();
    // Live clocks keep running behind pause and leave prompts.
    if (
      this.fight?.done &&
      !this.busy &&
      (!this.current || ['pause-match', 'confirm', 'help'].includes(this.current.name)) &&
      !this.stack.some((p) => p.name === 'duel-end')
    )
      this.finish();
    const now = Date.now();
    if (this.spinStart && !this.spinning) {
      this.spinStart = 0;
      this.say(this.spinResult);
    }
    if (this.until && now > this.until) {
      this.until = 0;
      this.tip = '';
      this.refreshed = true;
    }
    if (this.shutter && !this.intro) {
      this.shutter = 0;
      this.refreshed = true;
    }
    if (
      this.refreshed ||
      this.spinning ||
      this.intro ||
      (this.current && now > this.stamp + 1000)
    ) {
      this.stamp = now;
      this.refreshed = false;
      this.bridge.refresh();
    }
  }
  paint(ui: any, deck = new Deck(this, ui)) {
    paint(deck);
  }
  overlay(ui: any) {
    if (this.fight?.active) paintBattle(new Deck(this, ui));
    else notices(new Deck(this, ui));
  }
  snapshot() {
    const t = this.team,
      p = this.current,
      f = this.fight;
    return {
      page: p?.name,
      tab: p?.tab,
      index: p?.index,
      status: this.status,
      connected: t.online,
      configured: t.configured,
      networkChoice: this.privacyChoice,
      blocked: t.serviceClosed,
      notice: this.toast,
      balance: t.wallet.balance,
      gear: t.gear,
      owned: t.wallet.owned,
      verified: t.confirmed,
      pending: !!t.pending,
      settlement: t.syncMessage,
      assist: this.assist,
      trial: this.gearTrial,
      room: t.room && {
        code: t.room.code,
        status: t.room.status,
        ready: t.room.players.map((m: any) => m.ready),
      },
      unread: this.unread,
      mode: f?.mode,
      tick: f?.state.tick,
      countdown: f?.countdown,
      reconnect: f?.reconnecting,
      score: f?.scores,
      outcome: f?.outcome,
      spinning: this.spinning,
      localOnly: this.deviceOnly,
      volatile: t.storage.volatile,
    };
  }
  close() {
    this.stopInvites?.();
    this.cancel();
    if (this.fight) this.fight.stopped = true;
    this.team.close();
  }
}
