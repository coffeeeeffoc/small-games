import type { Tetracube } from './Tetracube';
import { C, type Rect } from './TetracubeView';

export type Layout = ReturnType<Tetracube['layout']>;
export type Banner = Rect & { land: boolean; bottom: number; cx: number; headerY: number };
export type Tip = [string, string, string?];

export class OrbitPanel {
  g: Tetracube;
  constructor(game: Tetracube) {
    this.g = game;
  }
  get u() {
    return this.g.ui;
  }
  get hub() {
    return this.g.hub;
  }
  get club() {
    return this.hub.club;
  }
  get m() {
    return this.hub.match;
  }
  get float() {
    return Math.sin(this.u.clock * 2.3);
  }
  title(str: string, x: number, y: number, w: number, px: number) {
    const u = this.u;
    const r = Math.min(w / 2 - 7, px * str.length * 0.61 + 20);
    const loop = (a: number) => ({
      x: x - r * Math.cos(a),
      y: y + Math.cos(a) * 0.45 * px + Math.sin(a) * 0.61 * px,
    });
    for (const [from, to, ink, glow] of [
      [-0.74, 1.0, '#ffedb5', '#f8954c76'],
      [2.43, 4.3, '#95eaff', '#435bf354'],
    ] as const) {
      const points = Array.from({ length: 18 }, (_, i) => loop(from + ((to - from) * i) / 17));
      u.path(points, glow, 5, 3);
      u.path(points, ink, 1.8, 3);
    }
    const glint = loop(3.4);
    u.star(glint.x, glint.y, Math.min(12, px * 0.29) + Math.sin(u.clock * 2.6), '#ffe580', 3, 4);
    u.star(glint.x, glint.y, px * 0.14, '#fffce9', 3, 4);
    u.text('heading-shadow', str, x, y + 3, px, w, '#bf6f55', 4, px * 1.68, '#2e1d55', 3);
    u.text('heading', str, x, y, px, w, '#fff7df', 4, px * 1.68, '#713e5b', 1.9);
  }
  coins(id: string, x: number, y: number, w: number, click = true) {
    const u = this.u,
      c = this.club;
    if (click) u.hit(id, '金币与每日任务', x, y, w, 44);
    u.panel(x, y + 6, w, 32, '#0a153bd9', '#596aba', 16);
    u.badge('coin:' + id, 6, x + 16, y + 22, 34);
    u.text(
      'money:' + id,
      c.available ? String(c.wallet.balance) : '···',
      x + w / 2 + 12,
      y + 21,
      18,
      w - 32,
      C.text,
    );
  }
  avatar(id: string, x: number, y: number, size: number, self: boolean, index = 0) {
    const u = this.u;
    const special = self && u.outfit['装饰'];
    u.dot(x, y, size * 0.48, '#101947', special ? C.amber : '#adbbff', 2);
    if (self && u.outfit['头像']) u.cat(id, 6, x, y, size * 0.98);
    else if (index) u.cat(id, index, x, y, size * 0.97);
    else u.badge(id, 0, x, y, size * 1.06);
    if (special) {
      const t = u.clock * 1.75;
      u.star(
        x + size * 0.53 * Math.cos(t),
        y + size * 0.53 * Math.sin(t),
        size * 0.17,
        C.amber,
        4,
        4,
      );
    }
  }
  bounds(l: Layout, max = 480) {
    const w = Math.min(l.w, l.land ? Math.max(710, max) : max),
      h = Math.min(l.h, l.land ? 565 : 925);
    return { x: l.x + (l.w - w) / 2, y: l.y + (l.h - h) * 0.5, w, h, land: l.land };
  }
  head(l: Layout, title: string, back = 'hub-back', right = '', tip?: Tip, max = 480): Banner {
    const { x, y, w, h, land } = this.bounds(l, max),
      u = this.u,
      cx = x + w / 2,
      bottom = y + h;
    const height = land ? 46 : Math.min(83, Math.max(56, h * 0.1)),
      cy = y + height * 0.46;
    if (back) u.key(back, '返回', 'back', x, cy - 21, 44, 44, 'quiet');
    const money = right === 'coins';
    const hint = tip ? this.hub.hint(...tip) : '';
    const notice = u.notice;
    u.notice = '';
    const txt = hint && (notice || hint);
    const dismiss = notice ? 'dismiss-notice' : 'tip';
    const side = money ? 99 : right ? 49 : 0;
    const anchor = back ? 48 : 0;
    const header = this.g.rowWidth(x, cy - 22, w, 45);
    const hw =
      land && txt ? Math.min(233, (header - anchor - side) * 0.46) : header - (money ? 155 : 106);
    if (notice && !hint) {
      // Use the title slot briefly. Reserving another row here would shift
      // the buttons during a purchase, a refresh or a room action.
      const x0 = x + anchor + 4,
        available = header - anchor - side - 8;
      const count = Math.max(1, Math.floor((available - 14) / 14));
      const n = Math.min(2, Math.ceil(notice.length / count));
      const width = Math.min(available, Math.max(118, Math.ceil(notice.length / n) * 15 + 23));
      const center = x0 + available / 2;
      u.panel(center - width / 2, cy - 20, width, 40, '#172258', '#6faeef', 17);
      for (let i = 0; i < n; i++) {
        const length = Math.ceil(notice.length / n);
        u.text(
          'notice' + i,
          notice.slice(i * length, (i + 1) * length),
          center,
          cy + (i - (n - 1) / 2) * 17,
          14,
          width - 12,
          C.amber,
          4,
          19,
        );
      }
    } else
      this.title(
        title,
        land && txt ? x + anchor + hw / 2 : x + header / 2 - (money ? 22 : 0),
        cy,
        hw,
        Math.min(land ? 27 : 36, hw / (title.length + 0.5)),
      );
    if (money) this.coins('wallet-view', x + header - 92, cy - 22, 92, false);
    else if (right)
      u.key(
        right,
        (
          {
            home: '首页',
            help: '帮助',
            network: '刷新连接',
            settings: '设置',
            'dev:panel': '开发工具',
            'rank-refresh': '刷新榜单',
            'refresh-rooms': '刷新房间',
          } as any
        )[right] || '刷新',
        ({ home: 'home', help: 'help', 'dev:panel': 'bag', settings: 'gear' } as any)[right] ||
          'refresh',
        x + header - 44,
        cy - 21,
        44,
        44,
        'quiet',
      );
    let start = y + height + 4;
    if (txt) {
      const tx = x + anchor + hw + 7,
        tw = x + header - tx - side;
      if (land) {
        const iy = cy - 22;
        u.hit(dismiss, '知道了 · ' + txt, tx, iy, tw, 44);
        const chunks = [txt];
        if (txt.length * 13 > tw - 38) {
          const split = txt.search(/[，。·]/);
          const mid = split > 3 && split < txt.length - 4 ? split + 1 : Math.ceil(txt.length / 2);
          chunks.splice(0, 1, txt.slice(0, mid).replace(/[。·，]$/, ''), txt.slice(mid));
        }
        u.panel(tx + 1, iy + 1, tw - 2, 42, '#152866af', '#435792', 18);
        chunks.forEach((line, i) =>
          u.text(
            'tip' + i,
            line,
            tx + tw / 2 - 7,
            cy + (i - (chunks.length - 1) / 2) * 17,
            13,
            tw - 36,
            notice ? C.amber : C.mint,
            4,
            20,
          ),
        );
        u.icon('cross', tx + tw - 16, cy, 13, C.muted);
      } else {
        u.hit(dismiss, '知道了 · ' + txt, x, start, w, 44);
        u.panel(x, start + 4, w, 34, '#192666d9', '#455fb3', 17);
        u.star(x + 17, start + 21, 7, C.amber, 3, 4);
        u.text('tip', txt, cx - 3, start + 20, 14, w - 64, notice ? C.amber : C.mint);
        u.icon('cross', x + w - 19, start + 21, 15, C.muted);
        start += 49;
      }
    }
    return { x, y: start, w, h: bottom - start, land, bottom, cx, headerY: cy };
  }
  row(r: Rect, items: string[][], gap = 8) {
    const w = (r.w - (items.length - 1) * gap) / items.length;
    items.forEach(([id, caption, tone = 'blue', icon = '', disabled = ''], i) => {
      this.u.button(id, caption, r.x + i * (w + gap), r.y, w, r.h, tone, !!disabled, 3, icon);
    });
  }
  pages(
    b: Banner,
    total: number,
    count: number,
    page: number,
    y: number,
    prev = 'prev',
    next = 'next',
  ) {
    const u = this.u,
      last = Math.max(1, Math.ceil(total / count));
    u.key(prev, '上一页', 'back', b.x, y, 50, 44, 'quiet', page <= 0);
    u.text('pagenum', String(page + 1) + ' / ' + last, b.cx, y + 21, 16, b.w - 120, C.muted);
    u.key(next, '下一页', 'forward', b.x + b.w - 50, y, 50, 44, 'quiet', page + 1 >= last);
  }
  empty(r: Rect, label: string, id = '', text = '重试') {
    const u = this.u,
      cy = r.y + r.h * 0.5,
      cx = r.x + r.w / 2;
    const size = Math.max(0, Math.min(216, r.w * 0.7, r.h - (id ? 108 : 49)));
    if (size > 33)
      u.medal(
        'empty',
        this.hub.page === 'mail' ? 2 : 3,
        cx,
        cy - (id ? 51 : 24) + this.float * 4,
        size,
      );
    const y = cy + size / 2 - (id ? 29 : 1);
    u.text('empty-caption', label, cx, y, 16, r.w - 18, C.muted);
    if (id) u.button(id, text, cx - 80, y + 23, 160, 44);
  }
  account(b: Banner) {
    const c = this.club;
    if (c.online) return true;
    this.empty(
      b,
      c.local ? '单机版 · 联机功能需联网包' : c.connecting ? '正在连接星站…' : '星站暂未连接',
      c.local ? 'battle' : c.connecting ? '' : 'network',
      c.local ? '本地对战' : '重新连接',
    );
    return false;
  }
  modal(title: string, detail: string, accept: string, label = '确定', decline = 'cancel-confirm') {
    const u = this.u,
      g = this.g,
      l = g.layout();
    const w = Math.min(364, l.w - 8),
      h = Math.min(l.h - 12, 218),
      x = l.x + (l.w - w) / 2,
      y = l.y + (l.h - h) / 2;
    u.controls = [];
    u.panel(0, 0, u.w, u.h, '#040825ca', '', 0, 5);
    u.sheet(x, y, w, h, 22, 5);
    u.text('confirm-title', title, x + w / 2, y + h * 0.23, 24, w - 24, '#fff2c7', 6);
    u.text('confirm-detail', detail, x + w / 2, y + h * 0.48, 15, w - 30, C.text, 6);
    u.button(decline, '取消', x + 14, y + h - 67, (w - 38) / 2, 50, 'blue', false, 5);
    u.button(
      accept,
      this.hub.busy ? '处理中…' : label,
      x + 24 + (w - 38) / 2,
      y + h - 67,
      (w - 38) / 2,
      50,
      'amber',
      this.hub.busy,
      5,
    );
  }
}
