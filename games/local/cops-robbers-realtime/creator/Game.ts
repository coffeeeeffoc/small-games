import type { Club } from '../../../../platforms/creator-club/src/Club';
import {
  area,
  cards,
  header,
  row,
  Action,
  Box,
} from '../../../../platforms/creator-club/src/Layout';
import { legacyJSON } from '../../../../platforms/creator-club/src/Host';
import {
  createGame,
  startGame,
  stepGame,
  commandCop,
  commandRobber,
  holdCop,
  holdRobber,
  canRelayOrder,
  createLivePreview,
  routePreview,
} from '../src/engine.js';
import { getLevels, PRACTICE } from '../src/levels.js';
import {
  startSupport,
  grantFreeSupport,
  grantSupport,
  canRefill,
  useSprint,
  useRewind,
  sprintRemaining,
  starterRuns,
} from '../src/support.js';
import { draw } from './Roads';
import { Point } from '../../../../platforms/creator-club/src/Paint';

const roleName = { cop: '追方', robber: '逃方' };
const opposite = (role) => (role === 'cop' ? 'robber' : 'cop');
import {
  validateTapProgress,
  mergeTapProgress,
  tapProgressSummary,
  tapProgressScore,
} from '../src/tap-save.js';
export class Game {
  readonly tapPort = {
    validate: validateTapProgress,
    summary: tapProgressSummary,
    score: tapProgressScore,
  };
  exportProgress() {
    const d = this.c.data.street;
    const records = { ...d.best };
    for (const [key, value] of Object.entries(d.best)) {
      const id = /^challenge\/(\d+)$/.exec(key)?.[1];
      if (id && typeof value === 'number' && value > 0) {
        const k = 'challenge-cop-' + id + ':simultaneous:street-solo-v2';
        records[k] = Math.min(records[k] || Infinity, value);
      }
    }
    return validateTapProgress({ records, assisted: d.assisted, verified: d.verified });
  }
  restoreProgress(data: any) {
    const merged = mergeTapProgress(this.exportProgress(), data);
    const d = this.c.data.street;
    Object.assign(d.best, merged.records);
    d.assisted = merged.assisted;
    d.verified = merged.verified;
    for (const key of Object.keys(merged.records)) {
      const parts = /^(challenge|quick)-cop-(\d+):simultaneous:/.exec(key);
      if (!parts) continue;
      const k = parts[1] + '/' + parts[2];
      const level = getLevels(parts[1])[Number(parts[2]) - 1];
      if (!level) continue;
      const best = merged.records[key];
      this.c.data.clears[k] = Math.max(this.starsFor(best, level.par), this.c.data.clears[k] || 0);
    }
  }

  id = 'cops-robbers-realtime';
  title = '别跑！街区围捕';
  style = 'street' as const;
  modes = [
    {
      id: 'challenge',
      name: '挑战',
      title: '街区挑战',
      count: 100,
      hint: '围住每一个出口，两人一起完成合围。',
    },
    {
      id: 'quick',
      name: '试炼',
      title: '短局试炼',
      count: 3,
      hint: '少量指令，练习两个人的配合。',
    },
    {
      id: 'classic',
      name: '追逐',
      title: '自由追逐',
      count: 100,
      rank: false,
      hint: '选择阵营，在街区里周旋到最后。',
    },
    {
      id: 'escape',
      name: '突围',
      title: '出口竞速',
      count: 100,
      rank: false,
      hint: '争夺绿色出口，抵达后守住进度。',
    },
  ];
  duels = [
    { id: 'classic', name: '自由追逐' },
    { id: 'escape', name: '出口竞速' },
  ];
  help = [
    ['下达指令', '点队员再点道路，或从队员拖出路线，松开前能查看走法。点「原地守候」让队员停下。'],
    ['合围要靠配合', '一名队员能封住路口，至少两人靠近并封死退路，持续 0.8 秒才能抓住对方。'],
    ['突破封锁', '逃方到达绿色出口并停留到进度满即可逃脱。时间到仍未全部抓住，逃方也获胜。'],
    ['先手和接力', '自由追逐和出口竞速的先手方先动 2 秒。接力规则下不能连续指挥同一队员。'],
    [
      '支援',
      '前五次出勤自带一次冲刺和一次失败回溯。支援成绩单独保存。未使用支援的标准追方挑战和试炼可上榜。',
    ],
    [
      '同屏对抗',
      '双方共用同一张地图，直接从自己队员的头像拖向目标道路即可下令。在线对局以服务器时钟为准。',
    ],
  ];
  c: Club;
  state: any;
  mode = 'challenge';
  number = 1;
  selected = 0;
  live = false;
  local = false;
  role = 'cop';
  custom = false;
  rule = 'standard';
  setupMode = 'classic';
  priority = 'random';
  control = 'cop';
  ready = false;
  orders: any[] = [];
  ticks = 0;
  acc = 0;
  points: Point[] = [];
  project?: (p: Point) => Point;
  drag: any = null;
  preview: any[] = [];
  private livePreview: ReturnType<typeof createLivePreview> | null = null;
  previous: any = null;
  blend = 1;
  lastFrame = 0;
  stamp = 0;
  ended = false;
  elapsed = 0;
  best = 0;
  constructor(c: Club) {
    this.c = c;
  }
  init() {
    const d = this.c.data;
    if (!d.street) {
      const p = legacyJSON('neighborhood-patrol-v1');
      d.street = {
        best: {},
        assisted: {},
        verified: {},
        started: starterRuns(p.startedRuns),
        practice: !!p.practiceDone,
      };
      d.sound = p.sound !== false;
      for (const mode of this.modes) {
        for (const level of getLevels(mode.id)) {
          const key = mode.id + '/' + level.id;
          const time =
            mode.id === 'challenge'
              ? p.streetBest?.[level.id] || p.best?.[level.id]
              : p.modeBest?.[mode.id + '-cop-' + level.id];
          if (Number.isFinite(time) && time > 0 && time < 86400) {
            d.street.best[key] = time;
            d.clears[key] = 1;
          }
        }
      }
      for (const [name, source] of [
        ['best', p.modeBest],
        ['assisted', p.assistedBest],
        ['verified', p.verifiedBest],
      ]) {
        for (const [key, value] of Object.entries(source || {})) {
          const m = /^(challenge|classic|escape|quick)-(cop|robber)-(\d+)(:relay)?/.exec(key);
          if (!m || typeof value !== 'number' || value <= 0 || value >= 86400) continue;
          const record = m[1] + '/' + m[3];
          d.street[name][key] = value;
          if (m[2] === 'cop' && !m[4] && name === 'best') {
            d.street.best[record] = value;
            d.clears[record] = 1;
          }
        }
      }
      d.options = { ...p.settings };
      this.c.save.write();
    }
    d.street.verified ??= {};
    this.role = d.options.role === 'robber' ? 'robber' : 'cop';
    this.rule = d.options.rule === 'relay' ? 'relay' : 'standard';
    this.setupMode = ['escape', 'challenge'].includes(d.options.mode) ? d.options.mode : 'classic';
    this.priority = ['first', 'second'].includes(d.options.initiative)
      ? d.options.initiative
      : 'random';
  }
  get actors() {
    return this.control === 'cop' ? this.state.cops : this.state.robbers;
  }
  get sim() {
    return this.mode === 'quick' || this.mode === 'challenge' || this.mode === 'practice';
  }
  get limit() {
    return this.live ? this.state.durationMs / 1000 : this.state.level.timeLimit || 0;
  }
  get seconds() {
    return this.live ? this.state.elapsedMs / 1000 : this.state.time;
  }
  get sprint() {
    return !this.live && !this.local ? sprintRemaining(this.state) : 0;
  }
  private starsFor(seconds: number, par: number) {
    return !par || seconds <= par ? 3 : seconds <= par * 1.4 ? 2 : 1;
  }
  stars(mode: string, i: number) {
    return this.c.data.clears[mode + '/' + i] || 0;
  }
  unlocked(mode: string, i: number) {
    return mode !== 'challenge' || i === 1 || !!(this.stars(mode, i) || this.stars(mode, i - 1));
  }
  levelName(mode: string, i: number) {
    return getLevels(mode)[i - 1]?.name;
  }
  previewLevel(b: Box, level: number) {
    const { c } = this,
      v = c.v,
      { t, wide } = v,
      { x, y, w, h, cx } = b;
    const map = getLevels('quick')[level - 1],
      stars = this.stars('quick', level);
    const on = c.level === level || v.pressed === '关卡' + level;
    v.panel(x, y, w, h, t.card, v.radius, on ? t.hot : t.line);
    const tx = wide ? cx : x + w * 0.716,
      ty = wide ? y + 21 : y + h * 0.36;
    v.text(
      '0' + level + '  ' + map.name,
      tx,
      ty,
      wide ? 19 : 17,
      t.ink,
      wide ? w - 24 : w * 0.53,
      true,
    );
    const compact = h < 128 && wide;
    const pw = wide ? w - 44 : w * 0.35,
      ph = wide ? h - 65 : h - 22;
    const my = wide ? y + h / 2 + 1 : y + h / 2;
    const mx = wide ? cx : x + pw * 0.5 + 14;
    const pts = map.nodes.map((p) => ({
      x: mx + ((p.x - 500) * pw) / 1000,
      y: my + ((p.y - 300) * ph) / 600,
    }));
    const r = Math.min(14, pw * 0.09, ph * 0.21);
    for (const [from, to] of map.edges) {
      const a = pts[from],
        b = pts[to];
      v.line(a.x, a.y, b.x, b.y, '#031B33', 7);
      v.line(a.x, a.y, b.x, b.y, '#86D7DD', 3);
    }
    for (const [side, ids] of [map.cops, map.robbers].entries()) {
      for (const id of ids) {
        const p = pts[id];
        v.dot(p.x, p.y, r, '#061C39', side ? '#FC865F' : '#55E7E7', 1.5);
        if (!compact) v.image(side, p.x, p.y - 1, r * 2.3);
        else v.dot(p.x, p.y, r * 0.74, side ? '#FC865F' : '#55E7E7');
      }
    }
    const by = wide ? y + h - 21 : y + h * 0.68;
    if (stars) {
      for (let j = 0; j < 3; j++)
        v.image(12, tx + (j - 1) * 23, by, 23, 23, j < stars ? '#FFFFFF' : '#8E9FAE80');
    } else
      v.text(
        map.cops.length + ' 人协作  ·  ' + map.timeLimit + ' 秒',
        tx,
        by,
        15,
        t.sub,
        wide ? w - 12 : w * 0.54,
        true,
      );
    v.hit('关卡' + level, x, y, w, h, () => this.start('quick', level));
  }
  sharePuzzle() {
    if (this.live || this.local || !this.number) return null;
    const s = this.state;
    return {
      mode: this.mode,
      level: this.number,
      role: s.playerRole,
      rule: s.orderRule,
      first: s.firstRole || 'none',
    };
  }
  resolvePuzzle(q: Record<string, string>) {
    const mode = q.mode || 'challenge',
      level = Number(q.level);
    const meta = this.modes.find((item) => item.id === mode);
    if (q.challenge || !meta || !/^[1-9][0-9]{0,2}$/.test(q.level) || level > meta.count) return;
    if (
      (q.rule && !['standard', 'relay'].includes(q.rule)) ||
      (q.role && !['cop', 'robber'].includes(q.role)) ||
      (q.first && !['none', 'cop', 'robber'].includes(q.first))
    )
      return;
    return {
      mode,
      level,
      start: () => {
        if (!this.unlocked(mode, level)) {
          this.c.open('levels', mode);
          this.c.toast('请先完成前一关');
          return;
        }
        this.rule = q.rule || 'standard';
        this.role = q.role || 'cop';
        this.start(mode, level, false, mode !== 'quick', q.first === 'none' ? undefined : q.first);
      },
    };
  }
  mainLabel() {
    return '开始追捕';
  }
  primary() {
    const i = getLevels('challenge').findIndex((item, k) => !this.stars('challenge', k + 1));
    this.start('challenge', i < 0 ? 1 : i + 1);
  }
  start(
    mode: string,
    level: number,
    local = false,
    custom = this.c.page === 'levels' && this.c.selected === 'custom' && mode === this.setupMode,
    opening?: string,
  ) {
    this.custom = custom;
    this.stop();
    const c = this.c;
    this.mode = mode;
    this.number = level;
    this.live = false;
    this.local = local;
    this.ticks = 0;
    this.orders = [];
    this.acc = 0;
    const map = level === 0 ? PRACTICE : getLevels(mode)[level - 1];
    // The main challenge button always starts the ranked standard route.
    // The setup page also lets the player practise the same map from either side.
    const standard = mode === 'quick' || level === 0 || (mode === 'challenge' && !custom);
    const playerRole = standard ? 'cop' : this.role;
    const orderRule = standard || local ? 'standard' : this.rule;
    const firstRole =
      this.sim || local
        ? null
        : opening
          ? opening
          : this.priority === 'random'
            ? Math.random() > 0.5
              ? 'cop'
              : 'robber'
            : this.priority === 'first'
              ? playerRole
              : opposite(playerRole);
    const state = (this.state = createGame(map, { playerRole, firstRole, orderRule, ai: !local }));
    this.control = playerRole;
    this.selected = 0;
    this.ended = false;
    this.ready = false;
    this.best = c.data.street.best[this.key()] || 0;
    // Do not start the clock or the admission ticket until the player starts.
    c.begin(mode, level, false);
  }
  key() {
    const s = this.state;
    return (
      this.mode +
      '-' +
      s.playerRole +
      '-' +
      this.number +
      (s.orderRule === 'relay' ? ':relay' : '') +
      ':' +
      (s.firstRole || 'simultaneous') +
      ':street-solo-v2'
    );
  }
  launch() {
    const c = this.c,
      s = this.state;
    if (this.ready || this.live || !startGame(s)) return;
    if (!this.local && this.number) {
      const started = startSupport(s, c.trial ? 0 : c.data.street.started);
      if (!c.trial) {
        c.data.street.started = started;
        c.save.write();
      }
    }
    this.ready = true;
    const ranked = !!(this.number && !this.local);
    c.begin(this.mode, this.number, ranked, {
      role: s.playerRole,
      first: s.firstRole || 'simultaneous',
      rule: s.orderRule,
    });
    c.sound('good');
    c.refresh();
  }
  restart() {
    if (!this.live)
      this.start(this.mode, this.number, this.local, this.custom, this.state.firstRole);
  }
  canNext() {
    return (
      this.number > 0 &&
      !this.live &&
      !this.local &&
      this.c.result?.won &&
      this.number < getLevels(this.mode).length &&
      this.unlocked(this.mode, this.number + 1)
    );
  }
  next() {
    this.start(this.mode, this.number + 1, false, this.custom);
  }
  stop() {
    this.cancel();
    this.livePreview = null;
    this.previous = null;
    this.lastFrame = 0;
    this.ready = false;
  }
  cancel() {
    this.drag = null;
    this.preview = [];
  }
  choose(i: number, side = this.control) {
    const actor = (side === 'cop' ? this.state.cops : this.state.robbers)[i];
    if (!actor || actor.caught || actor.escaped || (!this.local && side !== this.control)) return;
    this.control = side;
    this.selected = i;
    this.c.refresh();
  }
  order(point?: Point, screen?: Point) {
    if (!this.ready || this.ended) return;
    const s = this.state,
      c = this.c;
    const actor = this.selected;
    const cmd = point
      ? { type: 'move', actor, x: Math.round(point.x), y: Math.round(point.y) }
      : { type: 'hold', actor };
    if (point && (cmd.x < 0 || cmd.y < 0 || cmd.x > 1000 || cmd.y > 600)) return;
    if (this.live) {
      if (s.openingRemainingMs > 0 && s.role !== s.firstRole) {
        c.toast('等待先手阶段结束');
        return;
      }
      if (point && !this.livePreview?.(s, actor, cmd, this.control)) {
        c.toast(
          this.control === 'robber' ? '这条路走不通，请换条路或切换队员' : '请点在相连的道路上',
        );
        return;
      }
      if (!c.net.roomBusy && screen) c.pulse(screen.x, screen.y);
      c.net.action(cmd);
      return;
    }
    if (point && !canRelayOrder(s, this.control, actor)) {
      c.toast('接力要换人，试试另一名队员');
      return;
    }
    const ok = point
      ? (this.control === 'cop' ? commandCop : commandRobber)(s, actor, cmd)
      : (this.control === 'cop' ? holdCop : holdRobber)(s, actor);
    if (!ok) {
      c.toast(
        s.firstRole !== this.control && s.time < s.openingSeconds
          ? '等待先手阶段结束'
          : '请点在相连的道路上',
      );
      return;
    }
    this.orders.push({ ...cmd, tick: this.ticks });
    if (screen) c.pulse(screen.x, screen.y);
    else c.sound('move');
    c.refresh();
  }
  aim(point: Point) {
    if (!this.ready) return;
    this.drag = point;
    const route = this.live ? this.livePreview : routePreview;
    this.preview = route?.(this.state, this.selected, point, this.control) || [];
    this.c.refresh();
  }
  support(kind: string) {
    const s = this.state,
      c = this.c;
    if (this.live || this.local || !s?.support) return;
    if (kind === 'sprint' && s.firstRole !== s.playerRole && s.time < s.openingSeconds) {
      c.toast('等待先手阶段结束，再使用冲刺');
      return;
    }
    const apply = () => {
      const ok = kind === 'sprint' ? useSprint(s, this.selected) : useRewind(s);
      if (!ok) {
        c.toast('现在不能使用这次支援');
        return;
      }
      c.assist();
      c.sound('good');
      if (kind === 'rewind') {
        this.ended = false;
        c.result = null;
        this.acc = 0;
        c.go('play');
      }
      c.toast(kind === 'sprint' ? '冲刺已开启 · 辅助局' : '已回到 5 秒前 · 辅助局');
    };
    if (s.support[kind]) apply();
    else if (!canRefill(s, kind)) c.toast('本局支援次数已用完');
    else if (c.ads && !c.trial) {
      c.confirm(
        '补充支援',
        '看完激励视频后，立即使用一次' +
          (kind === 'rewind' ? '回溯' : '冲刺') +
          '。使用支援的对局不计排名。',
        '观看视频',
        () =>
          c.reward(kind, () => {
            if (grantSupport(s, kind, { status: 'completed' })) apply();
          }),
      );
    } else if (grantFreeSupport(s, kind)) apply();
  }
  after(): Action | null {
    if (!this.number && !this.live) return ['开始街区挑战', () => this.primary(), 'accent'];
    if (this.live || this.local || this.c.result?.won) return null;
    const count = this.state.support?.rewind;
    if (count || canRefill(this.state, 'rewind'))
      return [
        !count && this.c.ads ? '视频回溯 5 秒' : '回溯 5 秒',
        () => this.support('rewind'),
        'accent',
      ];
    return null;
  }
  canUndo() {
    return false;
  }
  undo() {}

  online(room: any, start: boolean) {
    const state = room.state;
    if (!state) return;
    if (start || !this.live) {
      this.stop();
      this.live = true;
      this.ready = true;
      this.local = false;
      this.ended = false;
      this.mode = state.mode;
      this.number = state.levelId;
      this.selected = 0;
      this.control = state.role === 'runner' ? 'robber' : 'cop';
      this.livePreview = createLivePreview(state.map);
    } else {
      this.previous = this.state;
      this.blend = 0;
    }
    this.state = state;
    if (this.actors[this.selected]?.caught)
      this.selected = Math.max(
        0,
        this.actors.findIndex((a) => !a.caught),
      );
    this.c.refresh();
  }
  private result() {
    this.ended = true;
    const s = this.state,
      c = this.c,
      won = this.local || (s.playerRole === 'cop' ? s.phase === 'won' : s.phase === 'lost');
    const assist = s.support?.assisted;
    const elapsed = s.time.toFixed(2) + ' 秒';
    const timed = s.level.timeLimit && s.time >= s.level.timeLimit;
    const desc = timed
      ? '时间到，逃方守住了最后一条路。'
      : s.phase === 'lost'
        ? '逃方从出口突围。'
        : '所有退路已封锁。';
    if (won && !this.local && !c.trial) {
      if (!this.number) c.data.street.practice = true;
      else {
        const records = assist ? c.data.street.assisted : c.data.street.best;
        records[this.key()] = Math.min(records[this.key()] || Infinity, s.time);
        if (!assist && !c.dev) {
          const safe = c.data.street.verified;
          safe[this.key()] = Math.min(safe[this.key()] || Infinity, s.time);
        }
      }
      c.save.write();
    }
    const stars =
      won &&
      this.sim &&
      !this.local &&
      this.number &&
      !assist &&
      s.playerRole === 'cop' &&
      s.orderRule === 'standard'
        ? this.starsFor(s.time, s.level.par)
        : 0;
    if (!stars && won && c.attempt?.eligible && !assist && !this.local && this.number) {
      void c.attempt.submit({ ticks: this.ticks, orders: this.orders }).catch(() => false);
    }
    c.finish(
      won,
      this.local ? (s.phase === 'won' ? '追方获胜' : '逃方获胜') : won ? '行动成功' : '行动失利',
      elapsed + '  ·  ' + (assist ? '辅助局  ' : '') + desc,
      stars,
      { ticks: this.ticks, orders: this.orders },
    );
  }
  tick(dt: number) {
    if (!this.ready || this.ended) return;
    if (this.live) {
      if (this.blend < 1) {
        this.blend = Math.min(1, this.blend + dt / 0.22);
        this.c.refresh();
      }
      return;
    }
    this.acc += dt;
    const state = this.state;
    while (this.acc >= 1 / 60 && state.phase === 'playing') {
      this.acc -= 1 / 60;
      stepGame(state, 1 / 60);
      this.ticks++;
      for (const event of state.events) {
        if (event.type === 'capture') {
          const at = this.project?.(event);
          if (at) this.c.pulse(at.x, at.y, true);
          else this.c.sound('good');
        }
      }
      state.events.length = 0;
    }
    if (state.phase !== 'playing') this.result();
    if (this.actors[this.selected]?.caught)
      this.selected = Math.max(
        0,
        this.actors.findIndex((a) => !a.caught),
      );
    this.c.refresh();
  }
  setup() {
    const c = this.c,
      v = c.v,
      b = header(c, '行动部署', 0, ['练习', () => this.start('practice', 0), 'accent']);
    const toggle = (fn) => {
      fn();
      if (!c.trial) {
        Object.assign(c.data.options, {
          mode: this.setupMode,
          role: this.role,
          rule: this.rule,
          initiative: this.priority,
        });
        c.save.write();
      }
      c.refresh();
    };
    const choices: Action[] = [
      [
        this.modes.find((m) => m.id === this.setupMode)!.title,
        () =>
          toggle(
            () =>
              (this.setupMode =
                this.setupMode === 'classic'
                  ? 'escape'
                  : this.setupMode === 'escape'
                    ? 'challenge'
                    : 'classic'),
          ),
        'light',
      ],
      [
        roleName[this.role] + '视角',
        () => toggle(() => (this.role = opposite(this.role))),
        'light',
      ],
      [
        this.rule === 'standard' ? '标准指挥' : '换人接力',
        () => toggle(() => (this.rule = this.rule === 'standard' ? 'relay' : 'standard')),
        'light',
      ],
      [
        this.priority === 'random'
          ? '随机先手'
          : this.priority === 'first'
            ? '我方先动'
            : '对方先动',
        () =>
          toggle(
            () =>
              (this.priority =
                this.priority === 'random'
                  ? 'first'
                  : this.priority === 'first'
                    ? 'second'
                    : 'random'),
          ),
        'light',
      ],
    ];
    const grid = area(b.x, b.y, b.w, Math.min(v.wide ? 120 : 162, b.h - 98));
    cards(v, grid, 4, 2, (r, i) => row(v, r, r.y, [choices[i]], r.h), 8);
    if (!v.wide) {
      const size = Math.min((b.h - grid.h - 145) * 0.7, 104);
      v.image(0, b.cx - size * 0.66, grid.bottom + size * 0.62 + 8, size);
      v.image(1, b.cx + size * 0.66, grid.bottom + size * 0.62 + 8, size);
    }
    v.text(
      this.setupMode === 'challenge'
        ? '双方同时出发。无辅助的标准追方胜局可推进主线。'
        : '点击选项切换规则，同屏对战双方同时行动。',
      b.cx,
      b.bottom - 76,
      14,
      v.t.sub,
      b.w,
    );
    row(
      v,
      b,
      b.bottom - 54,
      [
        ['人机对战', () => this.start(this.setupMode, 1, false, true), 'hot'],
        ['同屏对战', () => this.start(this.setupMode, 1, true, true), 'accent'],
        ['指定关卡', () => c.open('levels', this.setupMode, 'custom')],
      ],
      53,
      7,
      v.wide ? 17 : 15,
    );
  }
  draw() {
    if (this.state) draw(this);
  }
  snapshot() {
    const s = this.state;
    const actor = (a) => ({ x: a.x, y: a.y, moving: a.moving, caught: a.caught });
    return {
      mode: this.mode,
      phase: s?.phase,
      level: this.number,
      live: this.live,
      ready: this.ready,
      started: this.c.data.street?.started,
      rule: s?.orderRule,
      support: s?.support?.sprint,
      assisted: s?.support?.assisted,
      ticks: this.ticks,
      selected: this.selected,
      control: this.control,
      points: this.points,
      actors: s ? this.actors.map(actor) : [],
      cops: s?.cops.map(actor),
      robbers: s?.robbers.map(actor),
    };
  }
}
