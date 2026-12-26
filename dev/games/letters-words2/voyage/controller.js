import { studyDay, todayPlan, pendingLabel } from './memory-plan.js';
import { Radio } from './radio.js';
import { filterDefaults } from './school.js';
import {
  purposes,
  blankProfile,
  restoreProfile,
  activity,
  shelves,
  recordFor,
  dress,
  localTrade,
  goods,
  dayOf,
  grade,
  complete,
} from './progress.js';
import {
  catalogWithSenior,
  assemble,
  starter,
  verbDeck,
  memoryDeck,
  customEntries,
  titleOf,
  entriesOf,
} from './lexicon.js';
import {
  keyFor,
  modes,
  lesson,
  answer,
  match,
  checkBoard,
  proceed,
  packRun,
  reviveRun,
  finishIntro,
  eligible,
  listening,
  target,
  spelling,
} from './lesson.js';
import { pendingReadings, recording } from './audio.js';
import * as tiles from './tiles.js';
import { drawVoyage, validShortcut } from './screens.js';
import { readArchive, makeArchive } from './backup.js';
import { createCommunity } from './community.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const tabs = ['home', 'learn', 'games', 'me'];
const playPages = ['practice', 'pass', 'paused', 'summary'];
export class Voyage {
  constructor(host) {
    this.host = host;
    this.store = host.store;
    this.records = this.store.records;
    this.live = true;
    this.hidden = false;
    this.page = 'home';
    this.stack = [];
    this.scroll = 0;
    this.revision = 0;
    this.clock = host.clock || Date.now;
    this.pending = Promise.resolve(true);
    this.filter = filterDefaults();
    this.selection = {};
    this.index = 0;
    this.settingMode = 'en';
    this.shopCategory = '主题';
    this.logsKind = 'all';
    this.shortlist = [];
    this.search = '';
    this.difficulty = 0.7;
    this.club = createCommunity(this, host.online);
    this.radio = new Radio(this);
    const { saved } = this.store;
    try {
      this.p = restoreProfile(saved.profile);
    } catch {
      this.p = blankProfile();
      this.readOnly = true;
      this.store.notice = '档案格式异常，未覆盖原存档';
    }
    this.p.favorite = [...new Set(this.p.favorite.filter(validShortcut))].slice(0, 6);
    if (!Object.hasOwn(modes, this.p.lastMode)) this.p.lastMode = 'en';
    this.p.history = this.p.history.filter((r) => r && Object.hasOwn(modes, r.mode));
    this.deck = saved.activeDeck || starter;
    try {
      this.custom = entriesOf(Array.isArray(saved.custom) ? saved.custom : []);
    } catch {
      this.custom = [];
      this.store.notice = '上次的自建词单无法读取，原始数据已保留';
    }
    if (this.p.source.type === 'custom') this.deck = this.custom;
    if (
      !Array.isArray(this.deck) ||
      !this.deck.length ||
      this.deck.some((e) => !e?.word || !e.meaning)
    ) {
      this.deck = starter;
      this.p.source = blankProfile().source;
    }
    if (saved.run)
      try {
        this.bag = saved.bag;
        this.run = reviveRun(saved.run, this.bag);
      } catch {
        this.store.notice = '上次练习无法恢复，单词记录已保留';
      }
    this.profileChanged();
  }
  get wallet() {
    return this.club.useWallet && this.club.wallet ? this.club.wallet : this.p.wallet;
  }
  get look() {
    const equipped = dress(this.wallet, this.clock());
    if (this.host.development && (this.devTry || this.page === 'development'))
      return { ...equipped, ...this.trial };
    return this.preview || equipped;
  }
  get motion() {
    return !this.p.reduce && !this.host.reduced?.();
  }
  get introducing() {
    return this.run?.daily?.intro?.length > 0;
  }
  get current() {
    if (this.introducing) return this.bag[this.run.daily.intro[0]];
    return this.run?.result?.entry || target(this.run, this.bag);
  }
  get canResume() {
    return (
      this.run &&
      !this.run.settled &&
      !this.run.preview &&
      (!this.run.daily || this.run.daily.day === studyDay(this.clock()))
    );
  }
  get busy() {
    return !!(this.wait || this.saving || this.adPending);
  }
  profileChanged() {
    this.calendarCache = null;
    this.today = activity(this.p, this.clock());
    this.due = shelves(this.records, 'due', this.clock()).length;
    this.errors = shelves(this.records, 'errors').length;
  }
  // Never race a previous save or write large vocabulary lists on individual key taps.
  save(extra = {}, entries = [], critical = false) {
    if (this.readOnly || this.devTry || this.run?.preview) return Promise.resolve(false);
    const data = copy({ profile: this.p, run: packRun(this.run) || null, ...extra });
    const updated = copy(entries.map((e) => this.records[e.word]).filter(Boolean));
    if (critical) this.saving = true;
    this.pending = this.pending
      .then(() => this.store.commit(data, updated))
      .catch(() => {
        this.store.notice = '保存失败，本次仅在内存练习';
        return false;
      });
    return this.pending.then((ok) => {
      if (!ok && this.live && !this.hidden)
        this.message(this.store.notice || '保存失败，本次更改仅在内存中生效');
      if (critical) {
        this.saving = false;
        this.paint();
      }
      return ok;
    });
  }
  paint() {
    if (this.live && !this.hidden) this.host.invalidate();
  }
  // Daily questions are generated from current records. If the plan changes,
  // rebuild only that queue and keep every completed answer in the journal.
  resetDailyQueue() {
    this.calendarCache = null;
    if (this.run?.daily && !this.run.settled) {
      this.stack = this.stack.filter((r) => !playPages.includes(r.page) && r.page !== 'how');
      this.run = null;
      this.bag = [];
      this.since = null;
    }
  }
  classic(word, review, finished, ms = 0) {
    const [entry] = entriesOf([word]);
    if (this.run?.daily && this.bag.some((e) => e.word === entry.word)) this.resetDailyQueue();
    const now = this.clock(),
      missed = (w) => review.some((item) => item.word === w.word);
    grade(this.p, this.records, entry, missed(word) ? 0 : 2, now);
    if (finished)
      complete(
        this.p,
        {
          id: 'island-' + now.toString(36) + '-' + Math.floor(Math.random() * 1e6),
          mode: 'stack',
          total: finished.length,
          done: finished.length,
          correct: finished.filter((w) => !missed(w)).length,
          ms,
          assisted: finished.some(missed),
        },
        now,
      );
    this.profileChanged();
    this.save({}, [entry]);
    return entry;
  }
  revealClassic(entry, title, progress, onContinue) {
    this.caught = { entry, title, progress, onContinue };
    this.remember();
    this.transition('catch');
    if (this.p.autoRead && recording(entry)) this.speak(entry);
  }
  advanceCatch() {
    if (this.page !== 'catch' || !this.caught || this.saving) return;
    const { onContinue } = this.caught;
    this.caught = null;
    const from = this.stack.pop();
    this.transition(from?.page || 'home', from?.scroll || 0);
    onContinue();
  }
  draw(ctx, area) {
    return drawVoyage(ctx, area, this);
  }
  message(text, ms = 2600) {
    this.toast = text;
    clearTimeout(this.toastTimer);
    this.paint();
    this.toastTimer = setTimeout(() => {
      this.toast = '';
      this.paint();
    }, ms);
  }
  fx(type = 'wood', forced = false) {
    if (!this.p.fx && !forced) return;
    this.host.sound.fx.play(type);
  }
  animate(kind) {
    this.animation = this.motion ? { kind, start: this.clock() } : null;
    this.paint();
  }
  transition(page, scroll = 0) {
    this.downloadingVoices = false;
    if (this.page === 'radio') this.radio.pause();
    if (this.adPending) {
      this.adPending = null;
      this.delayed = null;
      this.host.ads()?.cancel?.();
    }
    this.revision++;
    this.wait = '';
    this.host.cancelRead?.();
    this.host.sound.stop();
    this.speaking = '';
    this.speechError = '';
    if (page === 'prepare' || page === 'how') this.demoStart = this.clock();
    this.toast = '';
    this.page = page;
    this.scroll = scroll;
    if (page === 'home' || page === 'me' || page === 'learn' || page === 'games')
      this.profileChanged();
    if (page !== 'preview') this.preview = null;
    this.host.changed?.(page);
    this.animate(this.look['转场'] || 'fade');
    this.club.onPage(page);
  }
  settings(exit = null) {
    this.settingsExit = exit;
    this.go('prefs');
  }

  // Only keep the view state of a route. Records and preferences remain live.
  remember() {
    const fields = {
      lookup: [
        'lookupText',
        'lookupIndex',
        'shortlist',
        'lookupScope',
        'scopeName',
        'scopeWrong',
        'lookupFilter',
        'masked',
      ],
      picked: ['picked', 'scopeName'],
      records: ['logsKind', 'search', 'index'],
      library: ['index'],
      matchedBooks: ['index'],
      shop: ['shopCategory'],
      bag: ['shopCategory'],
      detail: ['entry'],
      timeline: ['scheduledWord'],
      calendar: ['selectedDay', 'calendarOffset'],
      prepare: ['request', 'nextDeck', 'nextScope', 'settingMode'],
    };
    const state = Object.fromEntries((fields[this.page] || []).map((k) => [k, this[k]]));
    this.stack.push({ page: this.page, scroll: this.scroll, state });
    if (this.stack.length > 40) this.stack.shift();
  }
  go(page) {
    this.remember();
    this.transition(page);
  }
  back() {
    if (this.saving) return;
    if (this.page === 'catch') return this.advanceCatch();
    if (this.page === 'prefs' && this.settingsExit) {
      const fn = this.settingsExit;
      this.settingsExit = null;
      const previous = this.stack.pop();
      this.transition(previous?.page || 'home', previous?.scroll || 0);
      fn();
      return;
    }
    if (this.page === 'practice') {
      this.pause();
      return;
    }
    if (this.page === 'paused' || this.page === 'summary' || this.page === 'pass') {
      this.stopWatch();
      if (this.devTry) {
        this.devTry = false;
        this.run = this.savedRun;
        this.bag = this.savedBag;
      }
    }
    if (this.page === 'rewarding' && this.adPending) {
      this.cancelReward();
      return;
    }
    if (this.club.back()) return;
    if (this.page === 'shop' || this.page === 'bag') this.shopCategory = '主题';
    const last = this.stack.pop();
    if (last?.state) Object.assign(this, last.state);
    this.transition(last?.page || 'home', last?.scroll || 0);
    if (this.page === 'preview') this.previewItem(this.item, false);
  }
  tab(page) {
    if (this.saving) return;
    if (this.page === 'practice') this.stopWatch();
    if (this.devTry) {
      this.devTry = false;
      this.run = this.savedRun;
      this.bag = this.savedBag;
    }
    this.settingsExit = null;
    if (page === 'home' || ['room', 'battle'].includes(this.page)) this.stack = [];
    else if (page !== this.page) {
      const at = this.stack.map((r) => r.page).lastIndexOf(page);
      if (at >= 0) {
        const [prior] = this.stack.splice(at);
        return this.transition(page, prior.scroll);
      }
      this.remember();
    }
    this.transition(page);
  }
  legacy(id) {
    this.animation = null;
    this.host.legacy(id);
  }

  async choosePurpose(key) {
    if (!Object.hasOwn(purposes, key) || this.saving) return;
    this.p.purpose = key;
    this.calendarCache = null;
    if (!this.p.guides.includes('purpose')) this.p.guides.push('purpose');
    const ok = await this.save({}, [], true);
    if (this.page === 'purpose') this.back();
    if (!ok) this.message('学习用途暂未保存，本次打开有效');
    else this.paint();
  }
  seen(key) {
    if (!this.p.guides.includes(key)) {
      this.p.guides.push(key);
      this.save();
      this.paint();
    }
  }
  change(key, value) {
    if (
      this.p[key] !== value &&
      ['plan', 'goal', 'learnHits', 'reviewHits', 'reviewLimit'].includes(key)
    )
      this.resetDailyQueue();
    this.p[key] = value;
    this.save();
    this.paint();
  }
  toggle(list, item) {
    const i = list.indexOf(item);
    if (i < 0) list.push(item);
    else list.splice(i, 1);
    this.paint();
  }
  fold(key) {
    this.toggle(this.p.fold, key);
    this.save();
  }
  async input(title, value, apply, limit = 70, multi = false, secret = false) {
    const revision = this.revision;
    try {
      const result = await this.host.ask({ title, value, limit, multi, secret });
      if (this.live && this.revision === revision && typeof result === 'string') {
        await apply(result);
        this.paint();
      }
    } catch (e) {
      this.message(e.message || '当前设备无法输入');
    }
  }
  async busyRead(label, load, apply) {
    if (this.busy) return;
    const revision = this.revision;
    this.wait = label;
    this.problem = '';
    this.paint();
    try {
      const value = await load();
      if (this.live && revision === this.revision && !this.hidden) {
        this.wait = '';
        await apply(value);
      }
    } catch (e) {
      if (this.live && revision === this.revision) {
        this.problem = e.message || '读取失败，请重试';
        this.message(this.problem);
      }
    } finally {
      if (this.live && revision === this.revision) {
        this.wait = '';
        this.paint();
      }
    }
  }
  loadBooks() {
    return this.busyRead(
      '正在读取目录…',
      () => this.host.catalog(),
      (catalog) => {
        this.books = catalogWithSenior(catalog);
        this.schoolIssue = catalog.schoolIssue;
      },
    );
  }
  library() {
    this.selection = copy(this.p.selection);
    this.problem = '';
    this.onlySelected = false;
    this.index = 0;
    this.go('library');
    if (!this.books) this.loadBooks();
  }
  saveSet() {
    if (!Object.keys(this.selection).length) return this.message('请先勾选整册或单元');
    if (this.p.savedSets.length >= 12) return this.message('可保存 12 个组合，请先移除一个');
    this.input(
      '给这个选词组合取名',
      '',
      (value) => {
        const name = value.trim();
        if (!name || this.p.savedSets.some((s) => s.name === name))
          throw new Error('请输入未用过的组合名称');
        this.p.savedSets.unshift({ name, selection: copy(this.selection) });
        this.save();
        this.message('已保存 · ' + name);
      },
      20,
    );
  }
  applySet(set) {
    this.selection = copy(set.selection);
    this.onlySelected = true;
    this.index = 0;
    this.back();
    this.scroll = 0;
    this.paint();
  }
  lookup(deck = null, name = '', filter = 'all', wrong = null) {
    this.remember();
    this.scopeName = name;
    this.scopeWrong = wrong;
    this.masked = false;
    this.lookupFilter = filter;
    this.lookupText = '';
    this.lookupIndex = 0;
    this.shortlist = [];
    this.lookupScope = deck;
    this.transition('lookup');
  }
  selectBooks() {
    const snapshot = copy(this.selection);
    const count = Object.keys(snapshot).length;
    if (!count) return this.message('先点选整册或具体单元');
    let volatile = false;
    const revision = this.revision;
    let refreshed = 0;
    this.busyRead(
      '正在检查词条…',
      () =>
        assemble(
          snapshot,
          this.books,
          async (book) => {
            if (!this.live || revision !== this.revision) throw new Error('已取消加载');
            const value = await this.host.read(book);
            if (value.volatile) volatile = true;
            return value;
          },
          (i, n, title) => {
            if (revision !== this.revision || (i !== n && Date.now() - refreshed < 80)) return;
            refreshed = Date.now();
            this.wait = i + ' / ' + n + ' · ' + title;
            this.paint();
          },
        ),
      async (deck) => {
        const name =
          count === 1
            ? this.books.find((b) => b.id === Object.keys(snapshot)[0]).title
            : '自选 ' + count + ' 册';
        this.p.selection = snapshot;
        await this.useDeck(deck, { name, type: 'books' });
        if (volatile) this.message('下载缓存未写入，仍可练习');
      },
    );
  }
  async useDeck(deck, source) {
    this.deck = deck;
    if (this.run) {
      this.run.continueSerial = false;
      this.run.detached = true;
    }
    this.resetDailyQueue();
    this.p.source = source;
    this.p.offset = 0;
    const extra = { activeDeck: deck };
    if (source.type === 'custom') extra.custom = this.custom = deck;
    await this.save(extra, [], true);
    // A completed selection returns to its caller, without resurrecting an old preparation.
    while (
      ['library', 'matchedBooks', 'sources', 'prepare', 'lookup', 'picked', 'units'].includes(
        this.stack.at(-1)?.page,
      )
    )
      this.stack.pop();
    if (this.stack.at(-1)?.page === 'learn') this.back();
    else this.transition('learn');
    this.message('已选 ' + deck.length + ' 个不同词，选择练习方式');
  }
  editWords() {
    this.input(
      '我的词单 · 每行英文 空格 中文',
      this.custom.map((e) => titleOf(e) + '\t' + e.meaning).join('\n'),
      async (text) => {
        const items = customEntries(text);
        await this.useDeck(items, { type: 'custom', name: '我的词单' });
      },
      40000,
      true,
    );
  }
  exportArchive() {
    return this.host
      .backup(makeArchive(this))
      .then(() => this.message('已导出学习资料'))
      .catch(() => this.message('导出取消或文件不可用'));
  }
  async importArchive() {
    if (this.busy) return;
    const rev = this.revision;
    try {
      const text = await this.host.pickArchive();
      if (!text || !this.live || rev !== this.revision) return;
      const { records, deck, custom, preferences } = readArchive(text, this.records);
      const count = Object.keys(records).length;
      this.confirm(
        '导入 ' + count + ' 条记录和 ' + deck.length + ' 个词',
        '保留较新的复习进度和本机笔记，合并收藏。替换当前学习范围、计划和自建词单。金币、排名、对局与原有练习不变。',
        async () => {
          if (this.saving || this.busy) return;
          const p = this.p,
            previous = this.records;
          this.p = {
            ...p,
            ...preferences,
            source: { type: 'imported', name: '导入词库' },
            offset: 0,
          };
          this.records = Object.assign(Object.create(null), previous, records);
          const previousRun = this.run;
          if (previousRun) this.run = { ...previousRun, continueSerial: false, detached: true };
          const ok = await this.save(
            { activeDeck: deck, custom },
            Object.values(records).map((r) => r.entry),
            true,
          );
          if (ok) {
            Object.assign(previous, records);
            this.records = previous;
            this.custom = custom;
            this.deck = deck;
            this.profileChanged();
            this.stack.pop();
            this.transition('learn');
            this.message('学习资料已导入');
          } else {
            this.run = previousRun;
            this.p = p;
            this.records = previous;
            this.back();
            this.message('保存失败，未导入');
          }
        },
      );
    } catch {
      this.message('无法读取这份词屿学习备份，原档未变动');
    }
  }
  cache() {
    this.cacheInfo = null;
    this.go('cache');
    this.refreshCache();
  }
  refreshCache() {
    if (this.busy) return;
    this.cacheInfo = null;
    this.busyRead(
      this.kitJob ? '正在处理离线包…' : '检查本机存储…',
      async () => {
        if (this.kitJob) await this.kitJob.catch(() => {});
        return this.host.cacheInfo();
      },
      (v) => {
        this.cacheInfo = v;
      },
    );
  }
  async clearCache(id) {
    return this.busyRead(
      '正在清理下载…',
      async () => {
        await this.host.clearCache(id);
        return this.host.cacheInfo();
      },
      (info) => {
        this.cacheInfo = info;
        this.back();
        this.message(id ? '已移除下载副本' : '已清理下载缓存，学习记录仍在');
      },
    );
  }
  setKit(enable) {
    if (!this.host.kit || this.busy || this.kitJob) return;
    this.kitJob = enable ? this.host.kit.enable() : this.host.kit.remove();
    this.busyRead(
      enable ? '正在保存离线练习包…' : '正在移除离线练习包…',
      async () => {
        try {
          await this.kitJob;
        } finally {
          this.kitJob = null;
        }
        return this.host.cacheInfo();
      },
      (info) => {
        this.cacheInfo = info;
        this.message(enable ? '已保存，断网也能重新打开此网页' : '已移除离线练习包，学习记录仍在');
      },
    );
  }
  previewVoices() {
    const { sound } = this.host;
    if (this.busy || !sound.plan) return;
    const deck = this.deck;
    return this.busyRead(
      '正在估算流量…',
      async () => {
        const stored = await this.host.voiceKeys();
        const keys = Array.from(pendingReadings(deck, stored), (r) => r.key);
        const plan = sound.plan(keys);
        if (keys.length && !plan.bytes) throw Error('当前读音资源不可用，请稍后重试');
        return { ...plan, count: keys.length };
      },
      (plan) => {
        if (!plan.count) return this.message('可用读音均已保存');
        const size = (n) =>
          n < 1048576 ? Math.ceil(n / 1024) + ' KB' : Math.ceil((n * 10) / 1048576) / 10 + ' MB';
        this.confirm(
          '缓存全部可用读音',
          '当前词单还需保存 ' +
            plan.count +
            ' 条。预计下载 ' +
            size(plan.transfer) +
            '，保留的录音约 ' +
            size(plan.bytes) +
            '。建议用无线网络。离开页面会暂停，下次可继续。',
          () => {
            this.back();
            return this.cacheVoices(plan);
          },
        );
      },
    );
  }
  cacheVoices(plan) {
    const sound = this.host.sound;
    if (this.downloadingVoices) {
      sound.stop();
      this.downloadingVoices = false;
      this.wait = '';
      this.revision++;
      this.refreshCache();
      return;
    }
    if (this.busy) return;
    const deck = this.deck;
    const page = this.revision;
    this.downloadingVoices = true;
    return this.busyRead(
      '正在检查已存读音…',
      async () => {
        try {
          if (plan) {
            let n = 0,
              error = '';
            try {
              n = await sound.savePlan(plan, (ready) => {
                if (page !== this.revision) return;
                this.wait = '已保存 ' + ready + ' / ' + plan.count + ' 条读音';
                this.paint();
              });
            } catch (e) {
              error = e.message || '保存中断，可继续下载';
            }
            if (page !== this.revision) return;
            return { info: await this.host.cacheInfo(), n, count: plan.count, error };
          }
          const stored = await this.host.voiceKeys();
          if (page !== this.revision) return;
          const todo = [];
          for (const voice of pendingReadings(deck, stored)) {
            todo.push(voice);
            if (todo.length === 50) break;
          }
          const n = await sound.preload(todo, (i, len) => {
            if (page !== this.revision) return;
            this.wait = '已检查 ' + i + ' / ' + len + ' 条读音';
            this.paint();
          });
          return { info: await this.host.cacheInfo(), n, count: todo.length };
        } finally {
          if (page === this.revision) this.downloadingVoices = false;
        }
      },
      ({ info, n, count, error }) => {
        this.cacheInfo = info;
        if (error) return this.message(error, 4200);
        this.message(
          count
            ? '新增 ' +
                n +
                ' / ' +
                count +
                ' 条读音' +
                (n < count ? '，再次下载可补齐' : '，已存内容可离线使用')
            : '可用读音均已保存',
        );
      },
    );
  }
  calendar(day = studyDay(this.clock())) {
    if (this.page === 'plan' && this.stack.at(-1)?.page === 'calendar') return this.back();
    this.selectedDay = day;
    this.calendarOffset = 0;
    this.go('calendar');
  }
  scheduleWord(entry) {
    if (
      this.page === 'detail' &&
      this.stack.at(-1)?.page === 'timeline' &&
      this.scheduledWord?.word === entry.word
    )
      return this.back();
    this.scheduledWord = entry;
    this.go('timeline');
  }
  focusWords() {
    const now = this.clock();
    if (this.p.purpose === 'preview')
      return this.deck.filter((e) => !this.records[e.word]?.attempts);
    const missed = [],
      due = [];
    for (const e of this.deck) {
      const r = this.records[e.word];
      if (r?.mistake) missed.push(e);
      else if (r?.attempts && r.due <= now) due.push(e);
    }
    return missed.concat(due);
  }
  startDay() {
    if (this.busy) return;
    if (
      this.canResume &&
      !this.run.detached &&
      this.run.daily &&
      (this.run.purpose || 'daily') === this.p.purpose
    )
      return this.resume();
    const start = () => {
      const deck = todayPlan(this)
        .tasks.slice(0, 6)
        .map((t) => t.entry);
      if (!deck.length) {
        if (this.page !== 'calendar') this.calendar();
        return this.message(
          pendingLabel(todayPlan(this), this.clock()) || '今天的计划已完成，可以自由练习或换词库',
        );
      }
      this.request = { mode: 'mix', deck, daily: true, name: '今日学习' };
      this.nextScope = deck;
      return this.begin();
    };
    if (this.canResume)
      return this.confirm(
        '开始今日学习？',
        '当前练习会结束，已答过的题和单词进度都会保留。',
        start,
      );
    return start();
  }
  plan(mode, override) {
    if (!Object.hasOwn(modes, mode) || (override?.preview && !this.host.development)) return;
    this.remember();
    this.request = { mode, ...override };
    this.demoStart = this.clock();
    this.settingMode = mode;
    this.nextDeck = this.request.deck || this.deck;
    this.nextScope = eligible(this.nextDeck, mode, recording);
    if (!override?.deck && ['cloze', 'forms'].includes(mode)) {
      const deck = mode === 'cloze' ? memoryDeck : verbDeck;
      this.request.reference = { deck, name: mode === 'cloze' ? '海岛例句集' : '常用动词集' };
    }
    this.transition('prepare');
  }
  async begin() {
    if (this.busy) return;
    const q = this.request;
    const options = {
      ...this.p,
      offset: q.deck || this.nextScope.length !== this.deck.length ? 0 : this.p.offset,
    };
    if (q.quick) Object.assign(options, { amount: 5, sequence: 'serial', offset: 0 });
    if (q.level || q.all) Object.assign(options, { amount: 'all', sequence: 'serial', offset: 0 });
    if (q.duel)
      Object.assign(options, { sequence: 'random', amount: Math.min(10, this.nextScope.length) });
    if (options.offset >= this.nextScope.length) options.offset = 0;
    try {
      let online;
      if (q.level && q.online && !q.preview) {
        const rev = this.revision;
        this.wait = '正在创建在线挑战…';
        this.paint();
        try {
          online = await this.club.startLevel(q.level);
        } catch (e) {
          if (this.revision === rev) this.message(e.message);
          return;
        } finally {
          if (this.revision === rev) {
            this.wait = '';
            this.paint();
          }
        }
        if (!this.live || this.revision !== rev || this.hidden) return;
      }
      const s = lesson(this.nextScope, q.mode, options, this.records, {
        now: this.clock(),
        duel: q.duel,
        daily: q.daily,
        level: q.level,
        online,
        formChoice: this.p.formChoice,
        reverse: this.p.reverse,
      });
      if (q.preview) {
        if (!this.host.development) return;
        this.savedRun = this.run;
        this.savedBag = this.bag;
        this.devTry = true;
        s.preview = true;
      }
      s.purpose = this.p.purpose;
      s.quick = !!q.quick;
      this.run = s;
      this.bag = this.nextScope;
      s.name = q.name || this.p.source.name;

      s.continueSerial =
        options.sequence === 'serial' && !q.deck && this.nextScope.length === this.deck.length;
      s.offset = options.offset;
      if (q.deck && !q.daily && !q.duel && !q.level) {
        s.scoped = true;
        if (q.follow?.deck.length) {
          const { deck, ...follow } = q.follow;
          s.follow = { ...follow, from: this.bag.length };
          this.bag = this.bag.concat(deck);
        }
      }
      if (!q.deck && !q.preview) this.p.lastMode = q.mode;
      const saved = await this.save({ bag: this.bag }, [], true);
      if (online && !saved) {
        delete s.online;
        this.store.notice = '挑战无法存档，已切换为本机练习';
      }
      if (!this.live) return;
      if (this.page !== 'prepare' && this.page !== 'confirm' && !playPages.includes(this.page))
        this.remember();
      // A new run replaces the previous question/result, never restore it with a different bag.
      this.stack = this.stack.filter(
        (r) => !playPages.includes(r.page) && !['prepare', 'how', 'confirm'].includes(r.page),
      );
      if (this.hidden) {
        this.page = 'paused';
        return;
      }
      this.resume(false);
    } catch (e) {
      this.message(e.message);
    }
  }
  stopWatch() {
    if (this.since != null && this.run) this.run.ms += Math.max(0, this.clock() - this.since);
    this.since = null;
  }
  resume(record = true) {
    if (!this.run) return;
    if (record && !playPages.includes(this.page) && this.page !== 'prepare') this.remember();
    if (this.run.settled) {
      this.transition('summary');
      return;
    }
    if (this.run.daily && !this.canResume) return this.startDay();
    this.transition(this.run.duel?.passing ? 'pass' : 'practice');
    this.since = this.run.duel?.passing ? null : this.clock();
    this.autoRead();
  }
  pause() {
    if (!this.run) return;
    this.stopWatch();
    this.save();
    this.transition('paused');
  }
  async speak(e, slow = this.p.slow) {
    const rec = recording(e);
    if (!rec) return this.message('暂无可用录音');
    const rev = this.revision;
    const request = (this.speechRequest = {});
    this.speechError = '';
    this.speaking = e.word;
    this.paint();
    try {
      await this.host.sound.speak(rec, slow);
    } catch {
      if (rev === this.revision && this.speechRequest === request) {
        this.speechError = e.word;
        this.message('朗读失败，重试或换成文字题');
      }
    } finally {
      if (rev === this.revision && this.speechRequest === request) {
        this.speaking = '';
        this.paint();
      }
    }
  }
  nextIntro(skip = false) {
    if (this.page !== 'practice' || this.busy || !finishIntro(this.run, skip)) return;
    this.host.sound.stop();
    this.speaking = '';
    this.speechRequest = null;
    this.scroll = 0;
    this.toast = '';
    this.save();
    this.animate('fade');
    this.autoRead();
  }
  autoRead() {
    const s = this.run;
    if (this.introducing && this.page === 'practice') {
      if (this.p.autoRead && recording(this.current)) this.speak(this.current);
      return;
    }
    if (!s?.result && this.page === 'practice' && listening.includes(s.type)) {
      if (this.p.autoRead) this.speak(this.current);
      return;
    }
    if (
      this.p.autoRead &&
      this.page === 'practice' &&
      (s.result || s.type === 'en' || (s.type === 'cards' && (!s.reverse || s.flipped))) &&
      recording(this.current)
    )
      this.speak(this.current);
  }
  feedback(ok) {
    if (ok) {
      this.fx(this.look['音效'] || 'wood');
      this.animate(this.look['特效'] || 'tick');
    } else this.animate('miss');
    if (this.p.haptic) this.host.vibrate?.();
  }
  submit(value) {
    const s = this.run;
    if (this.busy || this.introducing || this.page !== 'practice' || s.result || s.settled) return;
    this.stopWatch();
    let changed;
    if (s.type === 'pair') {
      changed = match(s, this.p, this.records, this.bag, value.side, value.i, this.clock());
    } else if (s.board) {
      const status = checkBoard(s, this.p, this.records, this.bag, value, this.clock());
      if (status === 'incorrect' || status === 'incomplete') {
        this.feedback(false);
        this.message(status === 'incorrect' ? '拼写和词义还不匹配，点字母可撤回' : '还差几个字母');
      }
      changed = !!status;
    } else changed = answer(s, this.p, this.records, this.bag, value, this.clock());
    if (!s.settled) this.since = this.clock();
    if (!changed) return;
    if (s.duel?.passing) {
      this.since = null;
      this.transition('pass');
      this.save();
      return;
    }
    if (s.result) {
      this.host.sound.stop();
      this.speaking = '';
      this.speechError = '';
      this.scroll = 0;
      if (s.settled && s.continueSerial && !s.preview)
        this.p.offset = (s.offset + s.total) % this.bag.length;
      this.calendarCache = null;
      this.feedback(s.result.rating >= 2);
      if (!s.result.repeat) this.autoRead();
    }
    const reviewed = s.result && !s.duel && !s.result.repeat ? [s.result.entry] : [];
    const anotherPair = s.type === 'pair' && s.result?.more;
    if (anotherPair) proceed(s, this.bag);
    this.save({}, reviewed, !!s.result).then((ok) => {
      if (ok && s.online && this.live && !this.hidden) {
        if (s.settled) this.club.submitLevel(s);
        else this.club.checkpointLevel(s);
      }
    });
    this.paint();
  }
  next() {
    if (this.page !== 'practice' || this.busy || !this.run.result) return;
    this.host.sound.stop();
    this.speaking = '';
    this.speechRequest = null;
    if (this.run.settled) {
      this.transition('summary');
      return;
    }
    proceed(this.run, this.bag);
    this.scroll = 0;
    this.toast = '';
    this.speechError = '';
    this.save();
    this.animate('fade');
    this.autoRead();
  }
  enter(char) {
    const s = this.run;
    if (
      this.page !== 'practice' ||
      this.introducing ||
      s.result ||
      !spelling.includes(s.type) ||
      this.busy
    )
      return;
    if (char === 'submit') return this.submit(s.input);
    if (char === 'undo') s.input = s.input.slice(0, -1);
    else if (char === 'clear') s.input = '';
    else if (s.input.length < 100) s.input += char.toLowerCase();
    this.paint();
  }
  pick(key, tile) {
    const s = this.run,
      b = s.board;
    if (!b || s.result || this.busy) return;
    if (!tiles.pick(b, key, tile)) {
      this.message('先拼上面的字母，或撤回后再试');
      return;
    }
    this.fx();
    if (b.ordered && b.draft.length === b.entries[b.target].word.replace(/\s/g, '').length)
      this.submit(b.target);
    else this.paint();
  }
  help() {
    const s = this.run;
    if (s.online) return;
    s.hint = true;
    s.assisted = true;
    if (spelling.includes(s.type)) {
      const key = keyFor(s, this.current);
      this.message('开头是 ' + key.slice(0, s.input.length + 1) + ' · 本题按辅助记忆');
    }
    if (s.board) {
      const b = s.board;
      const entry = b.entries[b.target];
      (s.tipWords ??= []).push(entry.word);
      this.message('下一个字母 · ' + (tiles.hint(b) || entry.word).toUpperCase());
    }
    this.save();
    this.paint();
  }
  note(e) {
    this.input(
      '我的记忆线索',
      this.records[e.word]?.note || '',
      (t) => {
        recordFor(this.records, e).note = t.trim();
        this.save({}, [e]);
        this.message(t.trim() ? '笔记已更新' : '已清空笔记');
      },
      240,
      true,
    );
  }
  star(e) {
    const r = recordFor(this.records, e);
    r.star = !r.star;
    this.save({}, [e]);
    this.message(r.star ? '已加入收藏' : '已取消收藏');
  }
  detail(e) {
    this.remember();
    this.entry = e;
    this.transition('detail');
  }
  log(kind) {
    this.remember();
    this.logsKind = kind;
    this.index = 0;
    this.search = '';
    this.transition('records');
  }

  remaining() {
    const s = this.run;
    if (!s.scoped) return [];
    if (s.follow) return this.bag.slice(s.follow.from);
    const used = new Set(s.order);
    return this.bag.filter((_, i) => !used.has(i));
  }
  nextGroup() {
    const s = this.run,
      rest = this.remaining(),
      source = s.follow || s;
    if (!rest.length) return;
    this.plan(source.mode === 'pair' && rest.length === 1 ? 'cards' : source.mode, {
      deck: rest,
      name: source.name,
      quick: source.quick,
    });
  }
  replay(errors = false) {
    const s = this.run;
    const deck = errors
      ? this.bag.filter((e) => s.wrong.includes(e.word))
      : s.order.map((i) => this.bag[i]);
    const rest = this.remaining();
    const mode = errors && s.mode === 'pair' && deck.length < 2 ? 'cards' : s.mode;
    this.plan(mode, {
      deck: !errors && s.level ? this.bag : deck,
      name: errors ? '本轮错词' : s.name,
      follow: rest.length
        ? {
            deck: rest,
            name: s.follow?.name || s.name,
            mode: s.follow?.mode || s.mode,
            quick: s.follow?.quick ?? s.quick,
          }
        : null,
      all: true,
      level: errors ? 0 : s.level,
      online: !errors && !!s.online,
      duel: s.duel && { kind: s.duel.kind, skill: s.duel.skill },
    });
  }
  previewItem(item, enter = true) {
    this.item = item;
    this.preview = { ...dress(this.wallet), [item.slot]: item.id };
    if (enter) this.go('preview');
    if (item.slot === '音效') this.fx(item.id, true);
    this.animate(['特效', '转场'].includes(item.slot) ? item.id : 'fade');
  }
  confirm(label, detail, fn) {
    this.confirming = { label, detail, fn };
    this.go('confirm');
  }
  async trade(action, id = '') {
    if (this.busy || (this.club.useWallet && this.club.pending))
      return this.message('正在保存，请稍后再试');
    if (this.club.useWallet) return this.club.trade(action, id);
    const next = copy(this.p.wallet);
    const result = localTrade(next, action, id, this.clock());
    const changed = JSON.stringify(next) !== JSON.stringify(this.p.wallet);
    if (!changed) {
      this.message(result);
      return;
    }
    const previous = this.p.wallet;
    this.p.wallet = next;
    const ok = await this.save({}, [], true);
    if (!ok) {
      this.p.wallet = previous;
      this.message('保存未完成，未更改金币与装扮');
      return;
    }
    if (this.page === 'confirm') this.back();
    if (action.startsWith('draw')) this.roll(result);
    else {
      this.animate('tick');
      this.message(result);
    }
  }
  roll(text) {
    this.prize = this.wallet.lastPrize?.index;
    this.fx('drop');
    this.animate('spin');
    this.message(text, 3600);
  }
  reward() {
    const session = this.run;
    if (!this.rewardAllowed()) return;
    this.confirm(
      '领取额外 10 金币',
      '完整观看一次激励视频，给本次个人练习再加 10 枚本机金币。跳过不影响已得奖励。',
      () => this.offer(session),
    );
  }
  rewardAllowed() {
    const s = this.run;
    return (
      s?.settled &&
      !s.preview &&
      !s.duel &&
      !s.level &&
      !this.club.useWallet &&
      this.host.ads?.()?.available &&
      this.p.wallet.receipts.includes('finish/' + s.id) &&
      !this.p.wallet.receipts.includes('bonus/' + s.id)
    );
  }
  async offer(session) {
    if (this.adPending || !this.rewardAllowed() || this.run !== session) return;
    this.back();
    this.go('rewarding');
    const token = { session };
    this.adPending = token;
    const settle = (outcome) => {
      if (
        !this.live ||
        token !== this.adPending ||
        session !== this.run ||
        this.page !== 'rewarding'
      )
        return;
      if (this.hidden) {
        this.delayed = () => settle(outcome);
        return;
      }
      this.adPending = null;
      this.back();
      if (outcome?.status === 'completed') this.trade('bonus', session.id);
      else
        this.message(
          outcome?.status === 'dismissed' ? '已取消，未发放额外金币' : '视频不可用，原奖励已保留',
        );
    };
    try {
      settle(await this.host.ads().offer({ id: 'letters-words2:lesson-bonus' }));
    } catch {
      settle(null);
    }
  }
  cancelReward() {
    if (!this.adPending) return;
    this.adPending = null;
    this.delayed = null;
    this.host.ads()?.cancel?.();
    this.back();
    this.message('已取消，未发放额外金币');
  }
  hide() {
    if (this.hidden) return;
    this.downloadingVoices = false;
    this.radio.pause();
    this.hidden = true;
    this.speaking = '';
    this.host.sound.stop();
    this.host.sound.fx.stop();
    this.host.cancelRead?.();
    this.wait = '';
    this.revision++;
    if (this.page === 'practice' || this.page === 'pass') this.pause();
    this.club.hide();
  }
  show() {
    this.hidden = false;
    if (this.page === 'cache') this.refreshCache();
    const resume = this.delayed;
    this.delayed = null;
    resume?.();
    this.profileChanged();
    this.club.show();
    this.paint();
  }
  dispose() {
    this.live = false;
    this.radio.pause();
    this.revision++;
    clearTimeout(this.toastTimer);
    this.stopWatch();
    this.cancelReward();
    this.host.cancelRead?.();
    this.club.dispose();
    this.host.sound.dispose();
  }
}
