import type { Game } from './Game';
import { mid, leaf, brown, cream } from './Board';
import { arrange, byId, sections, slotFor, Style, styles } from './Collection';

export class Gallery {
  group = 0;
  page = 0;
  id = 1;
  spot = 0;
  get slot() {
    return slotFor(byId(this.id), this.spot);
  }
  sample(g: Game) {
    const layout = [...g.save.collection.layout];
    layout[this.slot] = this.id;
    return { ...g.save, collection: { ...g.save.collection, layout } };
  }
  private list(g: Game) {
    return styles.filter((item) =>
      this.group === 7 ? g.save.collection.owned.includes(item.id) : item.group === this.group,
    );
  }
  private swatch(g: Game, item: Style, x: number, y: number) {
    const color = '#' + item.color.toString(16).padStart(6, '0');
    g.rect(x, y, 44, 44, '#f0e6c3', 22);
    if (item.group === 0) {
      for (let k = 0; k < 8; k++)
        g.rect(x + 11 * Math.cos(k * 0.785), y + 11 * Math.sin(k * 0.785), 12, 12, color, 6);
      g.rect(x, y, 14, 14, item.id === 1 ? '#844127' : '#ffd144', 7);
    } else if (item.group === 1) {
      for (let k = -1; k <= 1; k++)
        g.rect(x + k * 9, y + 6 * Math.abs(k), 11, 31 - Math.abs(k) * 8, color, 6, '#629141');
    } else if (item.group === 4) {
      for (const d of [-7, 7]) g.rect(x, y + d, 37, 6, color, 2, '#815633');
      for (const d of [-12, 12]) g.rect(x + d, y, 5, 32, color, 2, '#815633');
    } else {
      g.rect(x, y, 36, 36, color, 18, '#ad884d');
      g.text(['', '', '饰', '屋', '', '天', '时'][item.group], x, y, 17, cream, 26, '#6f4d2b');
    }
  }
  show(g: Game) {
    const y = g.panel('花园图鉴', 574, () => g.shop(g.tab)),
      s = g.save;
    const list = this.list(g),
      pages = Math.max(1, Math.ceil(list.length / 8));
    [...sections, '已购'].forEach((name, i) =>
      g.button(
        'section-' + i,
        name,
        mid + ((i % 4) - 1.5) * 81,
        y + 64 + Math.floor(i / 4) * 54,
        74,
        () => {
          this.group = i;
          this.page = 0;
        },
        this.group === i ? 'green' : 'milk',
        41,
        15,
      ),
    );
    g.text('点卡片看实景 · 永久使用　　余额 ' + s.coins, mid, y + 163, 14, brown, 307);
    if (!list.length) {
      g.p.image('spade', mid, y + 289, 110);
      g.text('还没买过，先去花卉里挑一朵吧', mid, y + 384, 15);
    }
    list.slice(this.page * 8, this.page * 8 + 8).forEach((item, i) => {
      const x = mid + (i % 2 ? 82 : -82),
        cy = y + 222 + 80 * Math.floor(i / 2),
        key = 'style-' + item.id;
      const equipped = s.collection.layout.includes(item.id),
        owned = s.collection.owned.includes(item.id);
      const label = equipped ? '使用中' : owned ? '已购买' : item.price + ' 金币';
      g.rect(
        x,
        cy,
        156,
        71,
        g.pressed === key ? '#ffe1a5' : equipped ? '#eaf2c7' : '#fffaeb',
        15,
        equipped ? '#759849' : '#d7af70',
        1.4,
      );
      this.swatch(g, item, x - 46, cy);
      g.text(item.name, x + 24, cy - 12, 15, brown, 92);
      g.text(label, x + 24, cy + 13, 14, owned ? leaf : '#a35b19');
      g.hit(key, item.name + '，' + label, x, cy, 156, 71, () => {
        this.id = item.id;
        if (item.group < 3) {
          const placed = s.collection.layout.indexOf(item.id);
          this.spot =
            placed >= 0 ? placed : Math.max(0, s.collection.layout.slice(0, 16).indexOf(0));
        }
        g.go('sample');
      });
    });
    g.button(
      'prev-page',
      '上一页',
      92,
      y + 525,
      94,
      () => this.page--,
      this.page ? 'milk' : 'off',
      42,
      15,
    );
    g.text(this.page + 1 + ' / ' + pages, mid, y + 525);
    g.button(
      'next-page',
      '下一页',
      298,
      y + 525,
      94,
      () => this.page++,
      this.page + 1 < pages ? 'milk' : 'off',
      42,
      15,
    );
  }
  preview(g: Game) {
    const item = byId(this.id),
      slot = this.slot,
      s = g.save,
      c = s.collection,
      owned = c.owned.includes(this.id),
      current = c.layout[slot];
    const y = g.h - 127;
    g.tag('免费预览 · 不改变果园进度', mid, 43, 228);
    g.rect(mid, y, 350, 199, '#fff1d2f7', 24, '#975c34', 2);
    g.text(item.name, mid - 58, y - 71, 21, brown, 185);
    g.text('余额 ' + s.coins, mid + 98, y - 71, 14, brown, 133);
    const position = slot < 16 ? '草坪 ' + (slot + 1) + '/16' : '全园 · ' + sections[item.group];
    g.text(position, mid, y - 27, 16, leaf, 155);
    for (const d of [-1, 1])
      g.button(
        d < 0 ? 'spot-prev' : 'spot-next',
        d < 0 ? '‹' : '›',
        mid + d * 115,
        y - 28,
        56,
        () => {
          if (slot < 16) this.spot = (this.spot + d + 16) % 16;
          else {
            const list = this.list(g).filter((other) => other.group === item.group);
            this.id = list[(list.indexOf(item) + d + list.length) % list.length].id;
          }
        },
        'milk',
        39,
        21,
      );
    g.text(
      (current ? '原有 ' + byId(current).name + ' · ' : '') +
        (slot < 16 ? '换位置试摆' : '左右换款') +
        ' · 永久',
      mid,
      y + 12,
      14,
      brown,
      317,
    );
    const apply = (remove: boolean) =>
      void g.trade(
        (next) => arrange(next, item.id, this.spot, remove),
        () => {
          g.audio('magic');
          g.go('gallery');
          g.message(remove ? '已收回，随时可以再用' : item.name + ' 已布置到果园');
        },
      );
    g.button('close', '返回', 76, y + 57, 80, () => g.go('gallery'), 'milk', 44, 16);
    if (current)
      g.button('clear-style', '还原', 165, y + 57, 80, () => apply(true), 'milk', 44, 16);
    const affordable = owned || s.coins >= item.price;
    g.button(
      'apply-style',
      current === item.id
        ? '使用中'
        : owned
          ? '使用'
          : (affordable ? '买入使用 ' : '还差 ') +
            (affordable ? item.price : item.price - s.coins) +
            ' 金币',
      current ? 280 : 231,
      y + 57,
      current ? 131 : 211,
      () => apply(false),
      current === item.id || !affordable ? 'off' : 'green',
      44,
      15,
    );
  }
}
