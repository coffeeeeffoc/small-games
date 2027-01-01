import { coveredSpot } from './Construction';
import type { Save } from './Orchard';
import { uint } from './Crops';

export const sections = ['花卉', '草木', '庭饰', '小屋', '栅栏', '天气', '时光'];
export type Style = {
  id: number;
  group: number;
  name: string;
  price: number;
  color: number;
  shape: number;
  height: number;
  petals: number;
};
export const styles: Style[] = [];
function series(group: number, shape: number, rows: string) {
  for (const row of rows.split('|')) {
    const [name, hex, height, petals] = row.split(' ');
    const id = styles.length + 1;
    styles.push({
      id,
      group,
      shape,
      name,
      color: parseInt(hex, 16),
      height: Number(height || 100) / 100,
      petals: Number(petals || 0),
      price: [18, 24, 60, 160, 88, 25, 45][group] + ((id * 7) % 5) * 4,
    });
  }
}
// Stable postcard indices, in catalogue order. Height in centimetres, ray or petal count.
series(
  0,
  0,
  '向日葵 ffc01c 155 23|金盏菊 ff8124 46 19|波斯菊 f578b1 84 8|银莲花 e64253 42 6|雏菊 fffdf3 34 21|黑心菊 ffab27 72 14|矢车菊 5c7cff 69 12|松果菊 d66ba3 94 15',
);
series(
  0,
  1,
  '郁金香 f83946 54 6|白水仙 ffffea 41 6|番红花 ac76ff 29 6|冰岛虞美人 ff8554 64 4|花菱草 ffa828 48 4|蓝花亚麻 64acff 62 5|桔梗 8a6cff 77 5|木槿 f7a3cc 103 5',
);
series(
  0,
  2,
  '薰衣草 9964f3 63 7|羽扇豆 7165ff 95 11|毛地黄 ea79ae 114 9|飞燕草 6093fa 107 13|风信子 bb99ff 39 7|鼠尾草 ab45bf 72 10|铃兰 fffdf0 36 5|剑兰 ff5044 118 8',
);
series(
  0,
  3,
  '月季 d8244f 81 7|牡丹 fba4bb 73 12|大丽花 c63546 91 15|康乃馨 f96283 61 11|芍药 ffcfdd 69 9|百日菊 f19c21 57 13|洋牡丹 ffe668 37 12|山茶花 e94465 96 8',
);
series(
  0,
  4,
  '蓝绣球 83aaff 91 16|满天星 fffff1 57 10|繁星花 eb5288 67 8|天竺葵 ef4442 43 9|美女樱 da48a3 35 7|福禄考 fba5c2 88 12|葱兰 fff5e8 39 5|勿忘我 5cbaff 33 6',
);
series(
  0,
  5,
  '百合 fffce9 104 6|紫鸢尾 8e5ada 67 6|萱草 ff8a24 83 6|朱顶红 e83039 75 6|石竹 ec5f9b 37 5|六出花 ffa481 70 6|蓝雪花 87caff 85 5|晚香玉 fffae0 95 6',
);
series(
  1,
  6,
  '芦荟 51906c 48|龙舌兰 629699 72|虎尾兰 98ba37 66|玉簪 8aaa3a 42|吊兰 b2ce60 36|蓝羊茅 83acad 41|朱蕉 b04561 80|菖蒲 76ad34 55',
);
series(
  1,
  7,
  '蒲苇 f8dcb1 148|芒草 ebc790 123|粉黛乱子草 f393ba 88|狼尾草 eece87 96|小麦 ffcd59 74|燕麦 d2b765 92|狗尾草 aac641 56|香蒲 975438 118',
);
series(
  1,
  8,
  '青竹 6baf40 183|紫竹 52784a 167|薄荷 5dba70 43|迷迭香 689b74 65|罗勒 8bc74e 54|紫苏 924767 66|彩叶草 d66562 58|尤加利 77ab92 113',
);
series(
  1,
  9,
  '小叶黄杨 62954c 73|红叶石楠 c1453d 102|金叶女贞 decd44 88|蓝莓灌木 557e45 80|南天竹 9b4938 95|冬青 326443 91|金边卫矛 b5b952 64|枫树苗 cb5437 162',
);
series(2, 10, '圣诞树 1b6948 219|银雪冷杉 bcdede 199|蓝杉 417e87 184|金星雪松 5e9d4e 242');
series(2, 11, '双层雪人 f1fcff 114|小雪娃 cfe9ff 77|胡萝卜雪人 f8ffff 138|冬日雪童 ffffff 95');
series(2, 12, '南瓜灯 ff8321 54|白玉南瓜 f7e4ae 45|青皮南瓜 659568 38|金秋瓜堆 ffa323 66');
series(2, 13, '红伞菇 e54743 58|蜜糖菇 e5a336 39|紫晶菇 a076cf 51|奶油菇 f6e1bf 46');
series(2, 14, '庭院灯 edaa50 165|石灯笼 a6aaa5 86|青铜路灯 5b8378 137|朱红宫灯 d55238 178');
series(
  3,
  15,
  '白桦木屋 fff1d9|红砖农庄 cb7963|蓝莓小屋 709dda|薄荷小筑 7bc7ab|蜂蜜别墅 ffb84f|蔷薇小院 f7a5ad|青石山居 9bacae|松木阁楼 b88957|丁香花房 bca0de|奶油洋房 ffe09e|深林木屋 52886b|海盐小屋 91d2ec',
);
series(
  4,
  16,
  '白木围栏 fffff2|原木围栏 ca8848|青漆围栏 5aafa5|红木围栏 a95031|青石围墙 9ca9b6|红砖围墙 d47456|奶油围墙 ffe4bd|灰岩围墙 6b7674|铁丝网 9bafbb|墨绿网栏 407259|铜丝网 b77b45|白钢网栏 e5e9e9',
);
series(
  5,
  17,
  '晴天 ffd453|多云 cfddeb|小雨 70bdff|大雨 478bcf|暴雨 36539c|冰雹 bce9fa|龙卷风 82808b|沙尘暴 d29a57|彩虹 f77683|大雪 fbfdff|雨夹雪 bfd2ef|台风 66788f|大雾 d6ddd5|丁达尔光束 ffe79b',
);
series(6, 18, '早上 ffd0a1|中午 72caff|傍晚 f58861|晚上 635da7');

export const byId = (n: number) => styles[n - 1];
export const slotFor = (item: Style, spot: number) => (item.group < 3 ? spot : 13 + item.group);
export function validLayout(layout: number[]) {
  return (
    Array.isArray(layout) &&
    layout.length === 20 &&
    layout.every((n, i) => uint(n, styles.length) && (n === 0 || slotFor(byId(n), i % 16) === i))
  );
}
export function blankCollection() {
  return { owned: [] as number[], layout: Array<number>(20).fill(0) };
}
export function validCollection(c: ReturnType<typeof blankCollection>) {
  return (
    !!c &&
    Array.isArray(c.owned) &&
    c.owned.length <= styles.length &&
    new Set(c.owned).size === c.owned.length &&
    c.owned.every((n) => uint(n, styles.length) && n > 0) &&
    validLayout(c.layout) &&
    c.layout.every((n) => !n || c.owned.includes(n))
  );
}
export function buyWeather(s: Save, id: number) {
  const item = byId(id);
  if (!item || item.group !== 5 || s.coins < item.price) return false;
  s.coins -= item.price;
  s.climate.tickets[id - 125]++;
  return true;
}
export function arrange(s: Save, id: number, spot: number, remove = false) {
  const item = byId(id);
  if (!item || !uint(spot, 15)) return false;
  const { layout, owned } = s.collection,
    slot = slotFor(item, spot);
  if (item.group === 5) {
    if (remove || layout[slot] || !s.climate.tickets[id - 125]) return false;
    s.climate.tickets[id - 125]--;
    s.climate.until = s.now + 86400000;
    owned.push(id);
    layout[slot] = id;
    return true;
  }
  if (remove) {
    if (!layout[slot]) return false;
    layout[slot] = 0;
    return true;
  }
  if (layout[slot] === id || (slot < 16 && coveredSpot(s.lot, slot))) return false;
  if (!owned.includes(id)) {
    if (s.coins < item.price) return false;
    s.coins -= item.price;
    owned.push(id);
  }
  layout[slot] = id;
  return true;
}
