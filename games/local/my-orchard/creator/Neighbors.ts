import type { Game } from './Game';
import { postcard, readCard, publicCard } from './Invite';
import { mid, brown, leaf } from './Board';
import type { Bulletin, BulletinResponse } from './Bulletins';

type Row = { owner: string; score: number; rank: number };
type Board = { entries: Row[]; me: string; mine: Row | null; more: boolean };
type Intent =
  | { action: 'weather'; version: number }
  | { action: 'announcements' }
  | { action: 'claim-announcement'; id: string }
  | { action: 'visit' | 'like'; owner: string }
  | { action: 'list'; sort: string; page: number }
  | { action: 'publish'; card: string; cultivars?: string; yard?: string }
  | { action: 'close' };
export type Network = (
  input: Intent,
  expectedMe?: string,
) => Promise<
  Board & {
    cultivars?: string;
    yard?: string;
    yardVersion?: number;
    card?: string;
    liked?: boolean;
    policy?: import('./Climate').Policy;
    version?: number;
    time?: number;
    announcements?: Bulletin[];
    receipt?: BulletinResponse['receipt'];
  }
>;
const sorts = ['likes', 'guests', 'trips'],
  labels = ['获赞榜', '访客榜', '串门榜'];
const names = (id: string) => '园丁 ' + id.slice(0, 6).toUpperCase();

export class Neighbors {
  private yardSupported = false;
  private offerBasic = false;
  board?: Board;
  private lastPlayer = '';
  private failed = '';
  private retrying = false;
  private cache = new Map<string, Board>();
  private explain(g: Game, code?: string) {
    if (code === 'RATE_LIMITED') return '查看太频繁，请稍后再试';
    if (code === 'SESSION_CHANGED' || code === 'SESSION_EXPIRED' || code === 'REFRESH_EXPIRED')
      return '登录状态已变化，请重新连接';
    if (code === 'IDENTITY_SCOPE_MISMATCH' || code === 'WRONG_GAME')
      return '当前身份不属于果园，请重新进入';
    if (code === 'SERVICE_UNAVAILABLE' && g.host.debug) return '请检查测试服和请求域名设置';
    return '未能连接果园，请检查网络后重试';
  }
  busy = false;
  private publishing = false;
  topic = 0;
  page = 0;
  owner = '';
  liked = false;
  open(g: Game, topic = 0, page = 0) {
    if (!g.host.network || g.trial || g.visitor) return;
    if (this.publishing) {
      g.message('正在更新开放状态，请稍候');
      return;
    }
    if (g.page === 'rank' && this.busy && this.topic === topic && this.page === page) return;
    this.failed = '';
    this.offerBasic = false;
    this.retrying = false;
    this.owner = '';
    this.topic = topic;
    this.page = page;
    this.board = this.cache.get(topic + '/' + page);
    g.go('rank');
    void this.request(g, { action: 'list', sort: sorts[topic], page });
  }
  async request(g: Game, input: Intent) {
    if (
      !g.host.network ||
      g.trial ||
      this.busy ||
      (input.action === 'like'
        ? !g.visitor || input.owner !== this.owner
        : g.page !== 'rank' || !!g.visitor)
    )
      return;
    const token = g.token;
    if (input.action === 'publish' && (g.store.failed || g.store.conflict)) {
      g.message('请先恢复存档，再开放果园');
      return;
    }
    const change = input.action === 'publish' || input.action === 'close';
    this.publishing = change;
    this.busy = true;
    try {
      const request = g.host.network;
      const load = async () => {
        if (input.action !== 'list') return request(input, this.board?.me);
        try {
          return await request(input);
        } catch (e) {
          const code = (e as { code?: string })?.code;
          if (
            token !== g.token ||
            (code &&
              ![
                'SERVICE_UNAVAILABLE',
                'SESSION_EXPIRED',
                'REFRESH_EXPIRED',
                'SESSION_CHANGED',
              ].includes(code))
          )
            throw e;
          // Only reads can be replayed. An interrupted visit or publication may already have succeeded.
          this.retrying = true;
          g.dirty = true;
          await new Promise((resolve) => setTimeout(resolve, 480));
          if (token !== g.token) throw e;
          return request(input);
        }
      };
      const result = await load();
      if (token !== g.token) return;
      if (input.action === 'list') {
        if (!result?.me || !Array.isArray(result.entries)) throw Error('invalid board');
        this.yardSupported = result.yardVersion === 1;
        if (this.lastPlayer !== result.me) this.cache.clear();
        this.lastPlayer = result.me;
        this.board = result;
        const key = this.topic + '/' + this.page;
        if (this.cache.size >= 6) this.cache.delete(Array.from(this.cache.keys())[0]);
        this.cache.set(key, result);
      } else if (input.action === 'visit') {
        const card = readCard(
          (result.card ?? '') +
            (result.cultivars ? '~' + result.cultivars : '') +
            (result.yard ? '.' + result.yard : ''),
        );
        if (!card) throw Error('invalid');
        this.cache.clear();
        this.owner = input.owner;
        this.liked = !!result.liked;
        g.card = card;
        g.arrive();
      } else if (input.action === 'like') {
        this.liked = !!result.liked;
        g.audio('heart');
        g.message('已送出一颗爱心');
      } else {
        this.cache.clear();
        this.publishing = false;
        this.busy = false;
        const basic = this.offerBasic;
        this.open(g, this.topic);
        g.message(
          input.action === 'publish'
            ? basic
              ? '已公开简版明信片'
              : '已公开当前果园明信片'
            : '已关闭参观，果园不再展示',
        );
      }
    } catch (e) {
      if (token !== g.token) return;
      const code = (e as { code?: string })?.code;
      if (input.action === 'list') {
        this.failed = this.explain(g, code);
        if (code?.includes('SESSION') || code?.includes('REFRESH') || code?.includes('IDENTITY')) {
          this.cache.clear();
          this.board = undefined;
        }
      } else if (
        input.action === 'publish' &&
        code === 'INVALID_INPUT' &&
        !this.yardSupported &&
        !input.yard &&
        input.cultivars &&
        readCard(input.card, g.save.now)
      ) {
        // Servers predating the expanded nursery only accept the v2 base.
        // Let the player opt in: the low three bits select a different tree.
        this.offerBasic = true;
        g.message('旧榜单只支持基础树种，尚未发布');
      } else
        g.message(input.action === 'visit' ? '暂时无法入园，请刷新榜单' : '连接未确认，请稍后重试');
    } finally {
      if (change) this.publishing = false;
      if (token === g.token) {
        this.busy = false;
        this.retrying = false;
      }
      g.dirty = true;
    }
  }
  show(g: Game) {
    const y = g.panel('果园排行榜', 574, () => g.play()),
      board = this.board;
    const offline = !!this.failed;
    labels.forEach((label, i) =>
      g.button(
        'rank-' + i,
        label,
        mid + (i - 1) * 106,
        y + 67,
        98,
        () => this.open(g, i),
        i === this.topic ? 'green' : 'milk',
        42,
        16,
      ),
    );
    g.text(
      ['每位访客限赞一次', '同一位访客只计一次', '同一家果园只计一次'][this.topic] +
        ' · 点参观进园',
      mid,
      y + 111,
      14,
      brown,
      317,
    );
    if (!board) {
      g.p.image('book', mid, y + 209, 87);
      g.text(
        this.busy ? (this.retrying ? '正在重新连接…' : '正在读取榜单…') : this.failed,
        mid,
        y + 282,
        16,
        brown,
        312,
      );
      if (!this.busy)
        g.button('retry', '重新连接', mid, y + 347, 144, () => this.open(g, this.topic, this.page));
      return;
    }
    if (!board.entries.length) g.text('这里还没有果园', mid, y + 241, 17);
    board.entries.forEach((entry, i) => {
      const row = y + 153 + 52 * i;
      const mine = entry.owner === board.me;
      g.rect(mid, row, 318, 47, mine ? '#e5efc1' : '#fff9e9', 15, '#dfbf89');
      g.text(entry.rank, 62, row, 16, entry.rank < 4 ? '#ac5b0c' : brown, 42);
      g.text(names(entry.owner), 145, row, 14, brown, 113);
      g.text(entry.score, 234, row, 15, leaf, 50);
      g.button(
        'visit-' + i,
        mine ? '自己' : '参观',
        303,
        row,
        80,
        () => void this.request(g, { action: 'visit', owner: entry.owner }),
        mine || this.busy || offline ? 'off' : 'green',
        37,
        14,
      );
    });
    const mine = board.mine;
    g.text(
      names(board.me) +
        ' · 我的排名 ' +
        (mine ? '第 ' + mine.rank + ' 名 · ' + mine.score : '未开放'),
      mid,
      y + 402,
      15,
      leaf,
    );
    g.button(
      'rank-prev',
      '上一页',
      91,
      y + 443,
      92,
      () => this.open(g, this.topic, this.page - 1),
      this.page ? 'milk' : 'off',
      39,
      15,
    );
    g.button(
      'rank-refresh',
      '刷新 ' + (this.page + 1),
      mid,
      y + 443,
      90,
      () => this.open(g, this.topic, this.page),
      'milk',
      39,
      15,
    );
    g.button(
      'rank-next',
      '下一页',
      299,
      y + 443,
      92,
      () => this.open(g, this.topic, this.page + 1),
      board.more && this.page < 999 ? 'milk' : 'off',
      39,
      15,
    );
    if (offline || this.busy) {
      g.text(
        this.busy ? '正在更新排名…' : '上次排名 · ' + this.failed,
        mid,
        y + 483,
        13,
        brown,
        316,
      );
      g.button(
        'retry',
        this.busy ? '更新中…' : '重新连接',
        mid,
        y + 524,
        146,
        () => this.open(g, this.topic, this.page),
        this.busy ? 'off' : 'green',
      );
      return;
    }
    g.text(
      this.offerBasic
        ? '简版替换新树种、隐藏搭建物，完整分享请用邀请'
        : !this.yardSupported && g.save.lot.pieces.length
          ? '榜单暂不展示搭建物，可用邀请链接分享'
          : '开放后展示果树、宠物和完工的庭院，访客只能参观',
      mid,
      y + 483,
      13,
      brown,
      315,
    );
    g.button(
      this.offerBasic ? 'publish-basic' : 'publish',
      this.offerBasic ? '公开简版' : mine ? '更新明信片' : '开放果园',
      mine ? 121 : mid,
      y + 524,
      146,
      () => {
        const fields = publicCard(postcard(g.save, this.yardSupported));
        void this.request(g, {
          action: 'publish',
          ...(this.offerBasic ? { card: fields.card } : fields),
        });
      },
      this.busy ? 'off' : 'green',
      45,
      16,
    );
    if (mine)
      g.button(
        'unpublish',
        '关闭参观',
        277,
        y + 524,
        142,
        () => void this.request(g, { action: 'close' }),
        this.busy ? 'off' : 'milk',
        45,
        16,
      );
  }
}
