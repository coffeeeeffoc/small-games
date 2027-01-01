import { residents, pondCount, care, careStatus } from './Husbandry';
import { duration } from './Crops';
import type { Game } from './Game';
import { mid, brown } from './Board';

const habits = [
  '常带着雏鸡，在草根和落叶间找食。',
  '喜欢沿浅岸散步，低头啜水，再抬起头。',
  '跟着草香慢慢走，偶尔抖抖耳朵。',
  '去饮水槽边等一等，它会自己走过来。',
  '鬃毛随步伐起伏，可以骑着它沿小路兜风。',
];
export function farmPage(g: Game) {
  const s = g.save,
    i = g.animal,
    pool = i < pondCount,
    item = residents[i];
  const { action, cost, remaining } = careStatus(s, i);
  const y = g.h - 107;
  g.button('close', '继续逛', g.left + 62, g.safeY(40), 96, () => g.leaveAlbum(), 'milk', 44, 16);
  const coinY = g.belowMenu(g.right - 77, 40, 116, 31);
  g.rect(g.right - 77, coinY, 116, 32, '#2d261be0', 16, '#fff3b590');
  g.p.image('art9', g.right - 115, coinY, 24);
  g.text(s.coins, g.right - 65, coinY, 15, '#fffaf0', 75);
  g.rect(mid, y, 352, 181, '#fff4dcf5', 24, '#b48647', 2);
  const start = pool ? 0 : pondCount,
    total = pool ? pondCount : residents.length - pondCount;
  for (const d of [-1, 1]) {
    g.button(
      d < 0 ? 'animal-prev' : 'animal-next',
      d < 0 ? '‹' : '›',
      mid + d * 139,
      y - 52,
      47,
      () => g.observe(start + ((i - start + d + total) % total)),
      'milk',
      45,
      25,
    );
  }
  g.text(item.name + '   ' + (i - start + 1) + ' / ' + total, mid, y - 57, 19, brown, 219);
  const line = pool
    ? i >= 12
      ? '喜欢躲在水草间，细看触须和尾扇。'
      : '轻点水面撒鱼食，等它摆着尾巴游过来。'
    : habits[i - pondCount];
  g.caption(line, mid, y - 13, 14, 317);
  const label =
    action === 'buy'
      ? (pool ? '放养' : '领养') + '  −' + cost
      : action === 'feed'
        ? '喂食  −' + cost
        : action === 'collect'
          ? item.yieldName + '  +' + item.revenue
          : duration(remaining) + ' 后再来';
  g.button(
    'care',
    s.coins < cost ? '差 ' + (cost - s.coins) + ' 金币' : label,
    mid + 79,
    y + 41,
    146,
    () =>
      void g.trade(
        (n) => care(n, i, action),
        () => {
          g.audio(action === 'collect' ? 'coin' : 'magic');
          if (action === 'feed') {
            if (pool) g.yard.farm.sprinkle(g.yard.farm.swim(i, g.yard.daytime).pos);
            else g.yard.farm.grazing.find(i).eat();
          }
          g.message(
            action === 'buy'
              ? '已留在你的田园'
              : action === 'feed'
                ? '喂好了，慢慢逛一会儿吧'
                : item.yieldName + '换得 ' + item.revenue + ' 金币',
          );
        },
      ),
    s.coins < cost || action === 'wait' || g.saving ? 'off' : 'milk',
    46,
    15,
  );
  if (i >= pondCount + 2 && s.livestock[i] >= 0)
    g.button('ride', '骑上' + item.name, mid - 79, y + 41, 141, () => g.ride(), 'green', 46, 16);
  else
    g.button(
      'befriend',
      pool ? '一起看鱼' : '唤过来',
      mid - 79,
      y + 41,
      141,
      () => {
        g.play();
        if (pool) g.sprinkle();
        else {
          g.yard.farm.grazing.find(i).approach(g.camera.feet);
          g.message('稍等一下，它听见了');
        }
      },
      'green',
      46,
      16,
    );
}
