import type { CanvasGameTarget, CanvasPointerEvent } from '@coffeeeeffoc/canvas-game-adapter';
import type { GameHost, JsonValue, RewardOutcome } from '@coffeeeeffoc/game-contract';
import { CHAPTERS, LEVELS } from './content.ts';
import {
  createPuzzle,
  placeSeed,
  toggleExclusion,
  markPath,
  blockedBy,
  undo,
  hint,
  restorePuzzle,
  solve,
} from './rules.ts';
import { createSave, parseSave, unlocked, recordCompletion } from './progress.ts';
import { type Level } from './content.ts';
import {
  aliases,
  compare,
  dailyLevel,
  exchange,
  finishDaily,
  finishLocal,
  good,
  periods,
  raceBoard,
  raceLimit,
  slots,
  type Race,
  type Good,
  type Meadow,
} from './meadow.ts';
import { loadArt, tips, type Page, type Pulse } from './view.ts';
import { lesson } from './lesson.ts';
import { renderGame, type View, type HitArea } from './render.ts';

export type MossTarget = CanvasGameTarget & {
  native?: boolean;
  canReward?(): boolean;
  reduceMotion?(): boolean;
  onMusic?(enabled: boolean): void;
  vibrate?(): void;
  challengeLevel?: string;
  challengeGoal?: { hints: number; mistakes: number; elapsedMs: number };
  minimumTouchSize?(): number;
  menu?(): View['menu'];
  naturalBreak?(): Promise<void>;
  shareChallenge?(result: {
    levelId: string;
    levelNumber: number;
    elapsedMs: number;
    hints: number;
    mistakes: number;
  }): Promise<string>;
  cancelHint?(): void;
  dev?: boolean;
  onView?(view: View, hits: HitArea[]): void;
  onAction?(listener: (id: string) => void): () => void;
  feedback?(kind: 'place' | 'mark' | 'win', sound: boolean, vibration: boolean): void;
};

/** The same controller and renderer run in browser and platform Canvas runtimes. */
export async function createMossGame(target: MossTarget, host: GameHost) {
  const context = target.canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is unavailable');
  const art = await loadArt(target.loadImage);
  let save = createSave(),
    readOnly = false;
  try {
    const record = await host.storage.read('progress');
    if (record) {
      save = parseSave(record.value);
      if (
        record.version === 'legacy-readonly' ||
        (typeof record.value === 'object' &&
          record.value &&
          'version' in record.value &&
          record.value.version !== 1)
      )
        readOnly = true;
    }
  } catch {
    readOnly = true;
  }
  let m = save.meadow;
  let lastQueued = JSON.stringify(save);
  let level = LEVELS.find((l) => l.id === save.active?.levelId) ?? LEVELS[0];
  let puzzle = save.active ? restorePuzzle(level, save.active.puzzle) : createPuzzle(level);
  let elapsedMs = save.active?.elapsedMs ?? 0;
  let page: Page = 'home',
    stack: Page[] = [];
  let levelChapter = 1,
    mode: View['mode'] = 'seed';
  let suspended = false,
    disposed = false,
    practice = false,
    challenge = false,
    publicationBusy = false;
  let hintBusy = false,
    hintToken = 0,
    hintResult: RewardOutcome | undefined;
  let lessonStep = 0,
    replayStep = 0;
  let jumpNumber = '',
    invitation = LEVELS.find((l) => l.id === target.challengeLevel);
  let notice = '',
    hits: HitArea[] = [],
    lastTime = Date.now(),
    pendingWrite = Promise.resolve();
  let race: Race | undefined,
    raceKind: Race['kind'] = 'bot',
    daily = '',
    gain = 0;
  let item: Good | undefined,
    category: Good['slot'] = '兔子',
    itemPage = 0,
    bag = false,
    busy = false;
  let personalBest = false;
  let pulse: Pulse | undefined, frame: ReturnType<typeof setTimeout> | undefined;
  let pointer: {
    id: number;
    start: HitArea;
    x: number;
    y: number;
    lastX: number;
    lastY: number;
    moved: boolean;
    cells: Set<number>;
  } | null = null;
  const callbacks: Array<() => void> = [];
  const campaign = () => !practice && !challenge && !daily && !race;
  const reduce = () => !m.motion || !!target.reduceMotion?.();
  const guide = () => {
    if (target.dev || practice || challenge || m.guides.includes(page)) return;
    if (page === 'play' && (!campaign() || level.number !== 1)) return;
    if ((page === 'result' || page === 'pause') && !campaign()) return;
    return tips[page];
  };
  const feedback = (kind: 'place' | 'mark' | 'win') => {
    if (!disposed && !suspended) target.feedback?.(kind, save.sound, save.vibration);
  };
  const emitMusic = () => target.onMusic?.(m.music && !suspended && !disposed && !hintBusy);
  function checkpoint() {
    if (campaign() && !puzzle.completed && ['play', 'pause', 'hint'].includes(page))
      save.active = { levelId: level.id, puzzle, elapsedMs };
    if (readOnly || busy) return;
    const serialized = JSON.stringify(save);
    if (serialized === lastQueued) return;
    lastQueued = serialized;
    const copy = JSON.parse(serialized) as JsonValue;
    pendingWrite = pendingWrite
      .then(async () => {
        if (!readOnly) await host.storage.write('progress', copy);
      })
      .catch(() => {
        readOnly = true;
        notice = '存档未写入，本次仍可游玩';
        draw();
      });
  }
  function flash(kind: Pulse['kind'], index = -1, other?: number) {
    pulse = { kind, index, other, start: Date.now() };
  }
  function go(next: Page, push = true) {
    if (push && page !== next) stack.push(page);
    if (page !== next) flash(next === 'help' ? 'demo' : 'page');
    page = next;
    pointer = null;
    notice = '';
    lastTime = Date.now();
  }
  function back() {
    const prev = stack.pop() ?? 'home';
    go(prev, false);
  }
  function resetModes() {
    invitation = undefined;
    practice = false;
    challenge = false;
    daily = '';
    race = undefined;
    gain = 0;
  }
  function main() {
    resetModes();
    stack = [];
    go('home', false);
  }
  function continueLevel() {
    return (
      LEVELS.find((l) => l.id === save.active?.levelId) ??
      LEVELS[Object.keys(save.completed).length] ??
      LEVELS[0]
    );
  }
  function openLevels() {
    checkpoint();
    levelChapter = continueLevel().chapter;
    resetModes();
    stack = ['home'];
    go('levels', false);
  }
  function start(selected: Level, resume = false, developer = false, shared = false) {
    level = selected;
    practice = developer;
    challenge = shared;
    invitation = undefined;
    gain = 0;
    personalBest = false;
    if (resume && save.active?.levelId === level.id) {
      puzzle = restorePuzzle(level, save.active.puzzle);
      elapsedMs = save.active.elapsedMs;
    } else {
      puzzle = createPuzzle(level);
      elapsedMs = 0;
    }
    stack = ['home'];
    mode = 'seed';
    go('play', false);
    checkpoint();
  }
  function finishRound() {
    if (page !== 'play') return;
    const now = Date.now();
    if (race) {
      const limit = raceLimit(race);
      elapsedMs = Math.min(limit, elapsedMs);
      if (race.kind === 'duo' && race.player === 1) {
        race = { ...race, first: elapsedMs, player: 2 };
        puzzle = createPuzzle(level);
        elapsedMs = 0;
        go('handoff', false);
        return;
      }
      if (race.kind === 'bot') {
        m.races++;
        if (puzzle.completed) m.wins++;
      }
    } else if (daily) {
      gain = finishDaily(m, daily, elapsedMs, now);
    } else if (campaign()) {
      const first = save.completed[level.id];
      save = recordCompletion(save, level, puzzle, elapsedMs);
      const score = { hints: puzzle.hints, mistakes: puzzle.mistakes, timeMs: elapsedMs };
      personalBest = !!first && compare(score, m.best[level.id] ?? first) < 0;
      gain = finishLocal(m, level, first ?? score, score, now, !first);
      save.active = null;
    }
    go('result', false);
    if (puzzle.completed) {
      flash('finish');
      feedback('win');
    }
    if (daily && daily !== periods(now).day) notice = '新一天已开始，本局不重复发放奖励';
    if (campaign() && personalBest) notice = '刷新个人最佳！';
    checkpoint();
  }
  function tick() {
    const now = Date.now();
    if (page === 'play' && !suspended && !disposed) {
      elapsedMs += Math.max(0, Math.min(race ? Number.MAX_SAFE_INTEGER : 1500, now - lastTime));
      if (race && elapsedMs >= raceLimit(race)) finishRound();
    }
    lastTime = now;
  }
  function draw() {
    if (disposed || suspended) return;
    const now = Date.now(),
      reduced = reduce();
    const duration = pulse
      ? {
          demo: 4000,
          page: m.transition === 1 ? 300 : 190,
          place: 260,
          mark: 150,
          finish: 1350,
          spin: 1400,
          conflict: 1200,
        }[pulse.kind]
      : 0;
    if (pulse && now - pulse.start >= duration) pulse = undefined;
    const view: View = {
      width: target.canvas.width,
      height: target.canvas.height,
      page,
      level,
      levels: LEVELS,
      puzzle,
      completed: save.completed,
      unlocked: Math.min(LEVELS.length, Object.keys(save.completed).length + 1),
      elapsedMs,
      mode,
      sound: save.sound,
      vibration: save.vibration,
      hasActive: !!save.active,
      activeLevelId: save.active?.levelId,
      continueLevel: continueLevel(),
      levelChapter,
      dev: !!target.dev,
      practice,
      hintBusy,
      jumpNumber,
      native: !!target.native,
      notice,
      challenge,
      challengeGoal: target.challengeGoal,
      invitationNumber: invitation?.number,
      canShare: !practice && !!target.shareChallenge,
      minimumTouchSize: target.minimumTouchSize?.(),
      menu: target.menu?.(),
      meadow: m,
      now,
      daily,
      race,
      raceKind,
      gain,
      art,
      busy,
      item,
      category,
      itemPage,
      bag,
      pulse,
      pressed: pointer && !pointer.moved ? pointer.start.id : undefined,
      drag: mode === 'mark' && pointer?.moved ? pointer.cells : undefined,
      guide: guide(),
      lessonStep,
      replayStep,
      canReward: target.canReward?.() ?? true,
      readOnly,
      reduced,
    };
    hits = renderGame(context!, view);
    target.onView?.(view, hits);
    if (pulse && frame === undefined && (!reduced || pulse.kind === 'conflict')) {
      frame = setTimeout(
        () => {
          frame = undefined;
          draw();
        },
        reduced ? 1205 : pulse.kind === 'demo' ? 160 : 33,
      );
    }
  }
  function afterMove(previous: typeof puzzle, kind: 'place' | 'mark', index = -1) {
    if (puzzle.mistakes > previous.mistakes) {
      const other = previous.placed.find((o) => blockedBy(level, index, o));
      flash('conflict', index, other);
      if (save.vibration) target.vibrate?.();
    } else if (puzzle.history !== previous.history) {
      flash(kind, index);
      if (!puzzle.completed) feedback(kind);
    }
    if (puzzle.completed) finishRound();
    else checkpoint();
  }
  function applyHint() {
    const previous = puzzle;
    puzzle = hint(level, puzzle);
    notice = '';
    page = 'play';
    lastTime = Date.now();
    afterMove(
      previous,
      'place',
      puzzle.placed.find((i) => !previous.placed.includes(i)),
    );
  }
  function cancelHint() {
    hintToken++;
    hintBusy = false;
    emitMusic();
    hintResult = undefined;
    try {
      target.cancelHint?.();
    } catch {
      /* Optional host cleanup. */
    }
  }
  function finishHint() {
    if (!hintResult || suspended || disposed || page !== 'hint') return;
    const result = hintResult;
    hintResult = undefined;
    hintBusy = false;
    emitMusic();
    if (result.status === 'completed') applyHint();
    else
      notice =
        result.status === 'dismissed'
          ? '视频未看完，未获得提示'
          : result.status === 'unavailable'
            ? '暂时没有可用视频，请稍后再试'
            : '视频加载失败，请重试';
    draw();
  }
  function requestHint() {
    if (hintBusy) return;
    hintBusy = true;
    emitMusic();
    notice = '';
    const token = ++hintToken;
    const requestedPuzzle = puzzle;
    const requestedLevel = level;
    void Promise.resolve()
      .then(() => {
        if (disposed || token !== hintToken) return { status: 'dismissed' as const };
        return host.ads.offer({
          id: 'moss-garden.hint',
          reward: { kind: 'hint', count: 1, levelId: level.id },
        });
      })
      .catch(() => ({ status: 'failed' as const }))
      .then((result) => {
        if (
          disposed ||
          token !== hintToken ||
          page !== 'hint' ||
          puzzle !== requestedPuzzle ||
          level !== requestedLevel
        )
          return;
        hintResult = result;
        finishHint();
      });
  }
  function trade(action: Parameters<typeof exchange>[1], id = '') {
    if (busy || practice || challenge || target.dev) {
      notice = '试玩不改变资产';
      return;
    }
    if (readOnly) {
      notice = '无法保存，请重新打开游戏再试';
      return;
    }
    const proposed = JSON.parse(JSON.stringify(m)) as Meadow;
    const shuffled = proposed.wallet;
    const message = exchange(shuffled, action, id, Date.now());
    const spinning = action === 'draw' || action === 'drawPaid';
    const success = JSON.stringify(shuffled) !== JSON.stringify(m.wallet);
    if (!success) {
      notice = message;
      return;
    }
    busy = true;
    notice = '正在保存…';
    pendingWrite = pendingWrite.then(async () => {
      if (readOnly) {
        busy = false;
        notice = '未保存，未扣款。请重新打开游戏';
        draw();
        return;
      }
      try {
        await host.storage.write(
          'progress',
          JSON.parse(JSON.stringify({ ...save, meadow: proposed })),
        );
      } catch {
        readOnly = true;
        busy = false;
        notice = '未保存，未扣款。请重新打开游戏';
        draw();
        return;
      }
      m = proposed;
      save.meadow = m;
      lastQueued = JSON.stringify(save);
      busy = false;
      if (disposed) return;
      if (page === 'buy' || page === 'confirm-spin') back();
      if (spinning) flash('spin');
      notice = message;
      feedback(spinning ? 'win' : 'place');
      draw();
    });
  }
  function handlePages(id: string) {
    if (id.startsWith('home:')) {
      const name = id.slice(5);
      if (name === 'levels') {
        openLevels();
        return true;
      }
      if (name === 'help') {
        go('help');
        return true;
      }
      if (name === 'shop' || name === 'bag') {
        category = '兔子';
        itemPage = 0;
        bag = name === 'bag';
      }
      if (
        [
          'daily',
          'race',
          'shop',
          'bag',
          'tasks',
          'wheel',
          'profile',
          'log',
          'balance',
          'settings',
        ].includes(name)
      ) {
        go(name === 'log' ? 'profile' : name === 'balance' ? 'tasks' : (name as Page));
        return true;
      }
    }
    if (id === 'result:review') {
      replayStep = 0;
      go('replay');
    } else if (id === 'replay:prev' || id === 'replay:next') {
      replayStep = Math.max(
        0,
        Math.min(puzzle.history.length, replayStep + (id === 'replay:prev' ? -1 : 1)),
      );
      const before = puzzle.history[replayStep - 1];
      const current = puzzle.history[replayStep] ?? puzzle;
      const index = current.placed.find((i) => !before?.placed.includes(i));
      if (index !== undefined) flash('place', index);
    } else if (id === 'help:study' || id === 'study:reset') {
      if (page !== 'study') go('study');
      lessonStep = 0;
    } else if (id === 'help:demo') {
      flash('demo');
    } else if (id.startsWith('study:')) {
      const index = Number(id.slice(6));
      if (index === lesson[lessonStep]?.index) {
        lessonStep++;
        flash('place', index);
        feedback(lessonStep === lesson.length ? 'win' : 'place');
      } else {
        notice = '先试试金框标出的格子。';
        flash('conflict', index);
      }
    } else if (id === 'settings:style') go('style');
    else if (id.startsWith('accent:')) {
      m.accent = Number(id.slice(7));
      checkpoint();
    } else if (id.startsWith('transition:')) {
      m.transition = Number(id.slice(11));
      flash('page');
      checkpoint();
    } else if (id === 'daily:play' || id === 'daily:play-bottom') {
      resetModes();
      daily = periods(Date.now()).day;
      start(dailyLevel(daily));
    } else if (id === 'race:bot' || id === 'race:duo') {
      raceKind = id === 'race:bot' ? 'bot' : 'duo';
      go('choose');
    } else if (id === 'race:invite' || id.startsWith('tasks:play:')) openLevels();
    else if (id.startsWith('pace:')) {
      const pace = Number(id.slice(5));
      resetModes();
      race = { kind: raceKind, pace, player: 1 };
      level = raceBoard(pace);
      if (race.kind === 'duo') go('handoff');
      else start(level);
    } else if (id === 'handoff:play') start(level);
    else if (id === 'result:race' || id === 'result:daily') {
      main();
      go(id === 'result:race' ? 'race' : 'daily');
    } else if (id === 'profile:badges') go('badges');
    else if (id === 'profile:name') go('nickname');
    else if (id.startsWith('alias:')) {
      m.nickname = aliases[Number(id.slice(6))] ?? m.nickname;
      back();
      checkpoint();
    } else if (id.startsWith('task:')) {
      const name = id.slice(5);
      trade(name === 'sign' ? 'sign' : 'claim', name);
    } else if (id === 'tasks:wheel') go('wheel');
    else if (id === 'wheel:odds') go('odds');
    else if (id === 'wheel:history') go('history');
    else if (id === 'wheel:draw') {
      if (m.wallet.lastDraw === periods(Date.now()).day) go('confirm-spin');
      else trade('draw');
    } else if (id === 'wheel:confirm') trade('drawPaid');
    else if (id === 'shop:switch') {
      bag = !bag;
      itemPage = 0;
      go(bag ? 'bag' : 'shop', false);
    } else if (id === 'shop:page') itemPage = 1 - itemPage;
    else if (id.startsWith('category:')) {
      category = slots.find((s) => s === id.slice(9)) ?? '兔子';
      itemPage = 0;
    } else if (id === 'shop:reset') trade('unequip', m.wallet.equipped[category]);
    else if (id.startsWith('item:')) {
      item = good(id.slice(5));
      if (item) go('preview');
    } else if (id === 'preview:apply' && item) {
      if (!m.wallet.owned.includes(item.id)) go('buy');
      else trade(m.wallet.equipped[item.slot] === item.id ? 'unequip' : 'equip', item.id);
    } else if (id === 'buy:yes' && item) trade('purchase', item.id);
    else if (id === 'levels:jump') {
      jumpNumber = '';
      go('jump');
    } else if (id.startsWith('settings:')) {
      const key = id.slice(9);
      if (key === 'guide') {
        m.guides = [];
        notice = '指引已重新开启，原有进度不变';
      } else if (key === 'sound' || key === 'vibration') save[key] = !save[key];
      else if (key === 'motion' || key === 'music' || key === 'symbols' || key === 'assist')
        m[key] = !m[key];
      emitMusic();
      checkpoint();
    } else return false;
    return true;
  }
  function act(id: string, afterBreak = false) {
    if (disposed || suspended || publicationBusy || busy) return;
    if (
      !hits.some((h) => h.id === id) &&
      !(target.dev && ['dev:select', 'dev:solve', 'dev:next'].includes(id))
    )
      return;
    const previousPage = page;
    tick();
    pointer = null;
    if (page !== previousPage) {
      draw();
      return;
    }
    emitMusic();
    if (
      guide() &&
      id !== 'guide:skip' &&
      !id.startsWith('nav:') &&
      id !== 'play:pause' &&
      id !== 'play:help' &&
      id !== 'dev:select'
    ) {
      if (page !== 'play' || id.startsWith('cell:') || id === 'play:hint') {
        m.guides.push(page);
        if (page !== 'play') checkpoint();
      }
    }
    if (
      page === 'result' &&
      ['result:next', 'result:replay', 'result:home', 'result:levels', 'result:select'].includes(
        id,
      ) &&
      target.naturalBreak &&
      !afterBreak &&
      !practice &&
      !daily &&
      !race
    ) {
      publicationBusy = true;
      void target
        .naturalBreak()
        .catch(() => {})
        .finally(() => {
          publicationBusy = false;
          if (!disposed && page === 'result') act(id, true);
        });
      return;
    }
    if (id === 'result:share' && page === 'result' && !practice && target.shareChallenge) {
      const sharedPuzzle = puzzle;
      void target
        .shareChallenge({
          levelId: level.id,
          levelNumber: level.number,
          elapsedMs,
          hints: puzzle.hints,
          mistakes: puzzle.mistakes,
        })
        .then((message) => {
          if (!disposed && page === 'result' && puzzle === sharedPuzzle) {
            notice = message;
            draw();
          }
        })
        .catch(() => {
          if (!disposed) {
            notice = '分享暂不可用，可继续解题';
            draw();
          }
        });
      return;
    }
    if (page === 'hint') {
      if (id === 'hint:cancel' || id === 'nav:back') {
        cancelHint();
        go('play', false);
      } else if (id === 'hint:watch') requestHint();
      draw();
      return;
    }
    notice = '';
    if (id === 'guide:skip') {
      if (guide()) {
        m.guides.push(page);
        checkpoint();
      }
    } else if (id === 'dev:select' && target.dev) {
      checkpoint();
      jumpNumber = '';
      go('dev-levels');
    } else if ((page === 'dev-levels' || page === 'jump') && id.startsWith('jump:')) {
      const key = id.slice(5);
      if (/^\d$/.test(key)) jumpNumber = (jumpNumber + key).replace(/^0+/, '').slice(0, 4);
      else if (key === 'clear') jumpNumber = '';
      else if (key === 'backspace') jumpNumber = jumpNumber.slice(0, -1);
      else if (key === 'start') {
        const index = Number(jumpNumber) - 1;
        if (page === 'jump') {
          if (CHAPTERS[index]) {
            levelChapter = index + 1;
            back();
          } else notice = '请输入 1–' + CHAPTERS.length + ' 的章节号';
        } else if (target.dev && LEVELS[index]) {
          resetModes();
          start(LEVELS[index], false, true);
        } else notice = '请输入 1–' + LEVELS.length + ' 的关卡号';
      }
    } else if (id.startsWith('cell:') && page === 'play') {
      const index = Number(id.slice(5)),
        previous = puzzle;
      puzzle =
        mode === 'mark' ? toggleExclusion(level, puzzle, index) : placeSeed(level, puzzle, index);
      afterMove(previous, mode === 'mark' ? 'mark' : 'place', index);
    } else if (id.startsWith('level:') && page === 'levels') {
      const selected = LEVELS.find((l) => l.id === id.slice(6));
      if (selected && (target.dev || unlocked(save, selected))) {
        resetModes();
        start(selected, !target.dev && save.active?.levelId === selected.id, !!target.dev);
      }
    } else if (id === 'home:start' && invitation) {
      const selected = invitation;
      resetModes();
      start(selected, false, false, true);
    } else if (id === 'home:start' || id === 'levels:continue') {
      resetModes();
      start(continueLevel(), !!save.active);
    } else if (['pause:levels', 'result:levels', 'result:select'].includes(id)) {
      openLevels();
    } else if ((id === 'levels:prev' || id === 'levels:next') && page === 'levels') {
      const chapter = CHAPTERS[levelChapter - 1 + (id === 'levels:next' ? 1 : -1)];
      if (chapter) levelChapter = chapter.id;
    } else if (['nav:back', 'help:back', 'nav:back-bottom'].includes(id)) back();
    else if (id === 'play:help') {
      checkpoint();
      go('help');
    } else if (id === 'play:pause') {
      go('pause', false);
      checkpoint();
    } else if (id === 'pause:settings') go('settings');
    else if (id === 'pause:resume') go('play', false);
    else if (id === 'pause:restart' || id === 'result:replay')
      start(level, false, practice, challenge);
    else if (id === 'pause:home' || id === 'result:home') {
      checkpoint();
      main();
    } else if (id === 'result:next') {
      if (race) {
        race = { kind: race.kind, pace: race.pace, player: 1 };
        level = raceBoard(race.pace);
        if (race.kind === 'duo') go('handoff', false);
        else start(level);
      } else if (daily) {
        daily = periods(Date.now()).day;
        start(dailyLevel(daily));
      } else if (challenge) start(level, false, false, true);
      else {
        const next = LEVELS[level.number];
        if (next && (practice || unlocked(save, next))) start(next, false, practice);
        else openLevels();
      }
    } else if (id === 'play:seed' || id === 'play:mark') {
      mode = id === 'play:seed' ? 'seed' : 'mark';
      puzzle = { ...puzzle, message: '' };
    } else if (id === 'play:undo' && page === 'play') {
      puzzle = undo(level, puzzle);
      pulse = undefined;
      checkpoint();
    } else if (id === 'play:hint' && page === 'play' && !race && !daily) {
      if (practice || puzzle.hints === 0) applyHint();
      else {
        checkpoint();
        go('hint', false);
      }
    } else if (id === 'dev:solve' && target.dev && page === 'play') {
      resetModes();
      practice = true;
      const answer = solve(level, 1)[0];
      if (answer) {
        puzzle = { ...puzzle, placed: answer, completed: true };
        go('result', false);
      }
    } else if (id === 'dev:next' && target.dev) {
      resetModes();
      start(LEVELS[level.number % LEVELS.length], false, true);
    } else handlePages(id);
    draw();
  }
  const find = (x: number, y: number) =>
    hits.find((hit) => x >= hit.x && y >= hit.y && x < hit.x + hit.width && y < hit.y + hit.height);
  function handlePointer(event: CanvasPointerEvent) {
    if (disposed || suspended || publicationBusy || busy) return;
    if (event.phase === 'down') {
      if (pointer) return;
      const hit = find(event.x, event.y);
      if (hit)
        pointer = {
          id: event.pointerId,
          start: hit,
          x: event.x,
          y: event.y,
          lastX: event.x,
          lastY: event.y,
          moved: false,
          cells: new Set(hit.id.startsWith('cell:') ? [Number(hit.id.slice(5))] : []),
        };
      if (pointer) draw();
    } else if (pointer?.id === event.pointerId) {
      if (event.phase === 'cancel') {
        pointer = null;
        draw();
        return;
      }
      const active = pointer;
      if (
        Math.hypot(event.x - active.x, event.y - active.y) >
        (12 * (target.minimumTouchSize?.() ?? 44)) / 44
      )
        active.moved = true;
      const hit = find(event.x, event.y);
      if (mode === 'mark' && active.start.id.startsWith('cell:')) {
        if (hit?.id.startsWith('cell:')) {
          // Touch events can skip cells on a fast sweep. Sample the segment in board coordinates.
          const dx = event.x - active.lastX,
            dy = event.y - active.lastY;
          const count = Math.min(
            32,
            Math.max(1, Math.ceil((2 * Math.max(Math.abs(dx), Math.abs(dy))) / active.start.width)),
          );
          for (let i = 1; i <= count; i++) {
            const step = find(active.lastX + (dx * i) / count, active.lastY + (dy * i) / count);
            if (step?.id.startsWith('cell:')) active.cells.add(Number(step.id.slice(5)));
          }
        }
        active.lastX = event.x;
        active.lastY = event.y;
      }
      if (event.phase === 'move' && active.moved) draw();
      if (event.phase === 'up') {
        pointer = null;
        if (
          mode === 'mark' &&
          page === 'play' &&
          active.start.id.startsWith('cell:') &&
          hit?.id.startsWith('cell:')
        ) {
          tick();
          if (page !== 'play') {
            draw();
            return;
          }
          const previous = puzzle;
          puzzle = markPath(level, puzzle, active.cells);
          afterMove(previous, 'mark');
          draw();
        } else if (!active.moved && hit?.id === active.start.id) act(hit.id);
        else draw();
      }
    }
  }
  if (target.onPointer) callbacks.push(target.onPointer(handlePointer));
  else
    callbacks.push(
      target.onTap((x, y) => {
        const hit = find(x, y);
        if (hit) act(hit.id);
      }),
    );
  if (target.onAction) callbacks.push(target.onAction(act));
  const interval = setInterval(() => {
    const previousPage = page,
      second = Math.floor(elapsedMs / 1000),
      oldDay = periods(lastTime).day;
    tick();
    if (
      previousPage !== page ||
      (page === 'play' && Math.floor(elapsedMs / 1000) !== second) ||
      oldDay !== periods(lastTime).day
    )
      draw();
  }, 250);
  draw();
  return {
    act,
    redraw() {
      pointer = null;
      draw();
    },
    isSuspended: () => suspended,
    cancelPendingHint() {
      if (page === 'hint') {
        cancelHint();
        page = 'play';
        notice = '';
        lastTime = Date.now();
        draw();
      }
    },
    snapshot: () => ({
      page,
      levelId: level.id,
      puzzle,
      elapsedMs,
      practice,
      challenge,
      hintBusy,
      daily,
      race,
      readOnly,
      busy,
    }),
    pause() {
      tick();
      suspended = true;
      emitMusic();
      pointer = null;
      checkpoint();
    },
    resume() {
      if (disposed) return;
      suspended = false;
      emitMusic();
      finishHint();
      lastTime = Date.now();
      draw();
    },
    async dispose() {
      if (disposed) return;
      tick();
      checkpoint();
      disposed = true;
      cancelHint();
      pointer = null;
      clearInterval(interval);
      if (frame !== undefined) clearTimeout(frame);
      emitMusic();
      callbacks.forEach((stop) => stop());
      await pendingWrite;
    },
  };
}
