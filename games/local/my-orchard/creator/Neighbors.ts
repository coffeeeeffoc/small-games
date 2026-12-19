import type { Game } from './Game';
import { postcard, readCard } from './Invite';
import { mid, brown, leaf } from './Board';

type Row = { owner: string; score: number; rank: number };
type Board = { entries: Row[]; me: string; mine: Row | null; more: boolean };
type Intent =
  | { action: 'visit' | 'like'; owner: string }
  | { action: 'list'; sort: string; page: number }
  | { action: 'publish'; card: string }
  | { action: 'close' };
export type Network = (
  input: Intent,
  expectedMe?: string,
) => Promise<Board & { card?: string; liked?: boolean }>;
const sorts = ['likes', 'guests', 'trips'],
  labels = ['获赞榜', '访客榜', '串门榜'];
const names = (id: string) => '园丁 ' + id.slice(0, 6).toUpperCase();

export class Neighbors {
  board?: Board;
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
    this.owner = '';
    this.topic = topic;
    this.page = page;
    this.board = undefined;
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
    const change = input.action === 'publish' || input.action === 'close';
    this.publishing = change;
    this.busy = true;
    try {
      const result = await g.host.network(
        input,
        input.action === 'list' ? undefined : this.board?.me,
      );
      if (token !== g.token) return;
      if (input.action === 'list') this.board = result;
      else if (input.action === 'visit') {
        const card = readCard(result.card);
        if (!card) throw Error('invalid');
        this.owner = input.owner;
        this.liked = !!result.liked;
        g.card = card;
        g.arrive();
      } else if (input.action === 'like') {
        this.liked = !!result.liked;
        g.audio('heart');
        g.message('已送出一颗爱心');
      } else {
        this.publishing = false;
        this.busy = false;
        this.open(g, this.topic);
        g.message(input.action === 'publish' ? '已公开当前果园明信片' : '已关闭参观，果园不再展示');
      }
    } catch {
      if (token === g.token)
        g.message(input.action === 'visit' ? '暂时无法入园，请刷新榜单' : '连接未确认，请稍后重试');
    } finally {
      if (change) this.publishing = false;
      if (token === g.token) this.busy = false;
      g.dirty = true;
    }
  }
  show(g: Game) {
    const y = g.panel('果园排行榜', 574, () => g.play()),
      board = this.board;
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
      g.text(this.busy ? '正在连接…' : '暂时无法读取榜单', mid, y + 258);
      if (!this.busy)
        g.button('retry', '重新连接', mid, y + 347, 144, () => this.open(g, this.topic));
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
        mine || this.busy ? 'off' : 'green',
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
    g.text('开放后展示此刻的景物和宠物，访客不能摘果', mid, y + 483, 13, brown, 315);
    g.button(
      'publish',
      mine ? '更新明信片' : '开放果园',
      mine ? 121 : mid,
      y + 524,
      146,
      () => void this.request(g, { action: 'publish', card: postcard(g.save) }),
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
