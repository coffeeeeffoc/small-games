import { Summer } from './Summer';
import type { Club } from '../../../../platforms/creator-club/src/Club';
import { screen, type Action } from '../../../../platforms/creator-club/src/Layout';
import type { Point } from '../../../../platforms/creator-club/src/Paint';
import { variants, version } from '../rules/catalog.mjs';
import { puzzles, puzzleVersion } from '../rules/problems.mjs';
import { Match } from './Match';
import { playPage } from './Play';
import { home, pickFamily, pickVariant, tryBoard } from './Menus';
import { meeting, settlement, tips, help } from './Lobby';
import { actor, stone } from './Stones';

// The 16 existing star slots remain compatible across rules versions.
const progressVersion = 'yard-puzzles-v1';
const validate = (value: any) => {
  if (
    !value ||
    value.version !== progressVersion ||
    Object.keys(value).length !== 2 ||
    !Array.isArray(value.stars) ||
    value.stars.length !== puzzles.length ||
    value.stars.some((n, i) => ![0, 1, 2].includes(n) || (n && i > 0 && !value.stars[i - 1]))
  )
    throw Error('棋谱进度无法识别');
  return { version: progressVersion, stars: [...value.stars] };
};
const score = (value: any) => validate(value).stars.filter((n) => n === 2).length;
export class Game extends Match {
  id = 'courtyard-chess';
  style = 'yard' as const;
  title = '童年石子棋';
  art = [
    'mates',
    'scenes',
    'hero',
    'alternate',
    'scene',
    'themes',
    'emote',
    'sprites',
    'actors',
    'friends',
    'boards',
    'pieces',
    'signs',
    'mascots',
    'letters',
    'marks',
    'tools',
  ];
  sounds = [
    'wood',
    'chime',
    'boom',
    'seeds',
    'leap',
    'paw',
    'hoof',
    'earth',
    'porcelain',
    'marble',
    'button',
    'leaf',
    'brass',
    'hill',
    'hop',
    'fish',
    'tick',
    'start',
    'match',
    'summer',
  ];
  multiplayerVersion = version;
  puzzleVersion = puzzleVersion;
  calendarTasks = true;
  modes = [
    {
      id: 'tactics',
      name: '残局挑战',
      title: '一步破局',
      count: puzzles.length,
      rank: true,
      hint: '一回合里赢下这盘棋，不用提示得两颗星。',
    },
  ];
  duels = variants.map((r) => ({ id: r.id, name: r.title + ' · ' + r.label }));
  help = help;
  tapPort = {
    validate,
    score,
    summary: (a: any) => '独立破局 ' + score(a) + ' / ' + puzzles.length,
  };
  first = 0;
  nodes: Point[] = [];
  recipient = '';
  lessonAt = 0;
  private frame = 0;
  private waitingRoom = '';
  private arrivals = 0;
  constructor(c: Club) {
    super(c);
  }
  ui: Summer;
  init() {
    this.ui ??= new Summer(this);
    this.c.v.controls = this.ui;
    const data = this.c.data;
    if (!data.options.yard || typeof data.options.yard !== 'object') data.options.yard = {};
    const saved = data.options.yard;
    this.skill = [0, 1, 2].includes(saved.skill) ? saved.skill : 1;
    this.first = saved.first === 1 ? 1 : 0;
    if (variants.some((v) => v.id === saved.mode)) this.mode = saved.mode;
  }
  remember() {
    if (this.c.trial) return;
    Object.assign(this.c.data.options.yard, {
      mode: this.mode,
      skill: this.skill,
      first: this.first,
    });
    this.c.save.write();
  }
  mainLabel() {
    return '和电脑下';
  }
  primary() {
    this.c.open('setup', 'ai');
  }
  invitePlayer(id: string) {
    this.recipient = id;
    this.c.open('create', 'invite');
  }
  previewBoard(item: any) {
    this.c.menu = { board: item.id, mode: this.mode };
    this.c.refresh();
  }
  previewGood(item: any, x: number, y: number, size: number) {
    const v = this.c.v;
    if (item.slot === '棋盘') v.image('boards' + item.id.slice(-1), x, y, size * 0.92);
    else if (item.slot === '头像')
      v.image(item.id.startsWith('face-') ? 'mates' + item.id.slice(5) : 'friends10', x, y, size);
    else if (item.slot === '音效') v.image('speaker', x, y, size * 0.93);
    else if (item.slot === '皮肤') {
      if (item.id.startsWith('cast-')) {
        const set = Number(item.id.slice(-1));
        const expanded = this.c.page === 'item';
        const list = expanded ? ['wolf', 'guns', 'cat', 'horn'] : ['wolf'];
        const w = expanded ? size * 0.53 : size * 0.66;
        for (const [index, f] of list.entries())
          for (let i = 0; i < 2; i++) {
            const sx = x + (expanded ? (index % 2) * 2 + i - 1.5 : i - 0.5) * w * 0.91;
            const sy = y + (expanded ? (Math.floor(index / 2) - 0.5) * w : 0);
            v.image(
              actor(f === 'horn' && !i ? 'ant' : f, i, set),
              sx,
              sy,
              w,
              w,
              '#FFFFFF',
              this.c.motion ? Math.sin(this.now * 3 + i + index) * 5 : 0,
            );
          }
      } else if (this.c.page === 'item') {
        // Compare both sides at once, before trying the set on a full board.
        const sway = this.c.motion ? Math.sin(this.now * 2.2) : 0;
        const gap = size * 0.36;
        stone(
          v,
          'well',
          1,
          item.id,
          x + gap,
          y - size * 0.175 + sway * 2.3,
          size * 0.82,
          0,
          12 - sway * 4,
        );
        stone(
          v,
          'well',
          0,
          item.id,
          x - gap,
          y + size * 0.144 - sway * 2.3,
          size * 0.88,
          0,
          -10 + sway * 4,
        );
      } else stone(v, 'well', 0, item.id, x, y, size, 0, 0);
    } else return false;
    return true;
  }
  exportProgress() {
    return validate({
      version: progressVersion,
      stars: puzzles.map((_, i) => this.stars('tactics', i + 1)),
    });
  }
  restoreProgress(input: any) {
    const data = validate(input);
    data.stars.forEach((n, i) => {
      const key = 'tactics/' + (i + 1);
      this.c.data.clears[key] = Math.max(n, this.c.data.clears[key] || 0);
    });
  }
  sharePuzzle() {
    return this.kind === 'puzzle' ? { level: String(this.level), mode: 'tactics' } : null;
  }
  resolvePuzzle(q: Record<string, string>) {
    const n = Number(q.level);
    if (!Number.isInteger(n) || n < 1 || n > puzzles.length || q.mode !== 'tactics') return null;
    return { mode: 'tactics', level: n, start: () => this.start('tactics', n) };
  }
  stars(_mode: string, i: number) {
    return this.c.data.clears['tactics/' + i] || 0;
  }
  unlocked(_mode: string, i: number) {
    return i === 1 || this.stars('tactics', i - 1) > 0;
  }
  levelName(_mode: string, i: number) {
    return String(puzzles[i - 1][0]);
  }
  canNext() {
    return this.kind === 'puzzle' && this.c.result?.won && this.level < puzzles.length;
  }
  next() {
    this.start('tactics', this.level + 1);
  }
  after(): Action | null {
    return null;
  }
  pageTick(dt: number) {
    const c = this.c;
    this.moveTime += dt;
    this.now += dt;
    this.ui.step();
    const room = c.net.room;
    if (room?.status === 'waiting' && !room.quickMatch) {
      if (this.waitingRoom !== room.code || room.players.length > this.arrivals) {
        c.sound('match');
        c.toast(
          this.waitingRoom !== room.code ? '已进入房间 · ' + room.code : '棋友到啦，准备开局',
        );
      }
      this.waitingRoom = room.code;
      this.arrivals = room.players.length;
    } else this.waitingRoom = '';
    if (c.page === 'create' && c.tab !== 'invite') this.recipient = '';
    if (c.online && c.frozen && this.intro > 0)
      this.intro = Math.max(0, c.net.room.startedAt - c.net.now);
    c.audio.loop(
      c.data.sound &&
        c.data.options.music !== false &&
        !c.rewarding &&
        ['home', 'setup', 'room', 'variant', 'matching', 'shop', 'bag', 'item'].includes(c.page)
        ? 'summer'
        : '',
    );
    const active = [
      'home',
      'setup',
      'create',
      'variant',
      'play',
      'room',
      'matching',
      'celebrate',
      'item',
      'result',
    ].includes(c.page);
    const fps = c.motion ? (this.moveTime < 0.7 || this.intro > 0 ? 45 : 22) : 5;
    if ((active || c.online) && (this.frame += dt) >= 1 / fps) {
      this.frame = 0;
      c.refresh();
    }
  }
  renderPage() {
    const c = this.c,
      p = c.page;
    switch (p) {
      case 'home':
        home(this);
        break;
      case 'item':
        if (!c.menu?.board) return false;
        screen(c);
        tryBoard(this);
        break;
      case 'create':
        screen(c);
        pickFamily(this);
        break;
      case 'variant':
        screen(c);
        pickVariant(this);
        break;
      case 'room':
      case 'matching':
        meeting(this);
        break;
      case 'result':
        screen(c);
        if (this.state) playPage(this);
        settlement(this);
        break;
      case 'play':
        if (!this.reveals) return false;
        meeting(this);
        break;
      default:
        return false;
    }
    if (p === 'create' || p === 'variant') tips(this);
    return true;
  }
  showHints() {
    tips(this);
  }
  setup() {
    pickFamily(this);
  }
  draw() {
    playPage(this);
  }
  snapshot() {
    const s = this.state;
    return {
      variant: s?.mode || this.mode,
      kind: this.kind,
      skill: this.skill,
      side: this.side,
      waiting: this.c.page === 'matching' || this.c.net.room?.status === 'waiting',
      reveal: this.reveals,
      tutorial: this.intro,
      notice: this.notice,
      reserve: s?.reserve,
      round: s?.round,
      roundWins: s?.roundWins,
      verse: s?.verse,
      take: s?.take,
      details: this.details,
      curtain: this.curtain,
      nodes: this.nodes,
      selected: this.selected,
      advice: this.advice,
      assisted: this.assisted,
      ply: s?.ply,
      turn: s?.turn,
      board: s?.cells,
      winner: s?.winner,
      reason: s?.reason,
      input: !!this.input,
      legal: this.input ? this.moves : [],
      remaining: s ? this.remaining : null,
      saved: !!this.c.data?.options?.yard?.local,
      visible: this.c.net.available,
      disconnected: this.c.net.room?.players.map((p) => !!p.disconnected),
    };
  }
}
