import { residents, pondCount, care, careStatus } from './Husbandry';
import { duration } from './Crops';
import type { Game } from './Game';
import { mid, leaf, brown } from './Board';

export function farmPage(g: Game) {
  const s = g.save,
    i = g.animal,
    pool = i < pondCount,
    item = residents[i];
  const { action, cost, remaining } = careStatus(s, i);
  const y = g.h - 130;
  g.button('close', '回园', g.left + 54, 39, 84, () => g.play(), 'milk', 43, 16);
  g.tag('余额 ' + s.coins, g.right - 77, 39, 116);
  g.rect(mid, y, 350, 233, '#fff4dcf5', 24, '#b48647', 2);
  g.button('pond', '鱼塘', 116, y - 82, 141, () => (g.animal = 0), pool ? 'green' : 'milk', 42, 17);
  g.button(
    'pasture',
    '小牧场',
    274,
    y - 82,
    141,
    () => (g.animal = pondCount),
    pool ? 'milk' : 'green',
    42,
    17,
  );
  const start = pool ? 0 : pondCount,
    total = pool ? pondCount : residents.length - pondCount;
  for (const d of [-1, 1])
    g.button(
      d < 0 ? 'animal-prev' : 'animal-next',
      d < 0 ? '‹' : '›',
      mid + d * 135,
      y - 25,
      47,
      () => {
        g.animal = start + ((i - start + d + total) % total);
      },
      'milk',
      45,
      25,
    );
  g.text(item.name + '  ' + (i - start + 1) + ' / ' + total, mid, y - 30, 19, brown, 207);
  g.text(
    action === 'wait'
      ? duration(remaining) + '后可收取' + item.yieldName
      : (action === 'buy' ? '试养预览 · ' : '') +
          '投喂后 ' +
          item.hours +
          ' 小时 · ' +
          item.yieldName +
          ' +' +
          item.revenue,
    mid,
    y + 13,
    14,
    leaf,
    318,
  );
  const label =
    action === 'buy'
      ? (pool ? '放养' : '领养') + ' −' + cost
      : action === 'feed'
        ? '投喂 −' + cost
        : action === 'collect'
          ? '收取' + item.yieldName + ' +' + item.revenue
          : '正在生长';
  g.button(
    'care',
    s.coins < cost ? '还差 ' + (cost - s.coins) + ' 金币' : label,
    mid,
    y + 70,
    216,
    () =>
      void g.trade(
        (n) => care(n, i, action),
        () => {
          g.audio(action === 'collect' ? 'coin' : 'magic');
          g.message(
            action === 'buy'
              ? '已入住，投喂后开始生长'
              : action === 'feed'
                ? '已投喂，离开果园也会生长'
                : item.yieldName + '收入 +' + item.revenue + ' 金币',
          );
        },
      ),
    s.coins < cost || action === 'wait' || g.saving ? 'off' : 'green',
  );
  if (i >= pondCount + 2 && s.livestock[i] >= 0)
    g.button(
      'ride',
      '骑上' + item.name,
      mid,
      g.h - 280,
      145,
      () => {
        if (g.visitor || s.livestock[i] < 0) return;
        g.camera.ride(i, s);
        g.play();
        g.message('摇杆移动，拖动看风景，点地面前往');
      },
      'green',
      46,
      17,
    );
  const ready = s.livestock.map((_, j) => j).filter((j) => careStatus(s, j).action === 'collect');
  if (ready.length)
    g.button(
      'ready',
      '待收取 ' + ready.length,
      g.left + 72,
      90,
      118,
      () => (g.animal = ready[0]),
      'milk',
      41,
      15,
    );
}
