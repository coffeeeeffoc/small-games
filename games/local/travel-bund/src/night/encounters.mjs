import { paper, quiet, mint, crop } from './paint.mjs';
import { people } from './trail.mjs';

export const encounters = [
  {
    title: '相机暗号',
    action: '给燕子递照片',
    intro: '有一张底片印反了。',
    ask: '站在江边面朝西，哪张才是眼前的外滩？',
    reveal: '燕子翻转底片。面朝西，左边是十二号穹顶，右边是十三号钟楼。',
    sound: 'snap',
  },
  {
    title: '夜曲余音',
    action: '和老周合奏',
    intro: '老周吹了一段只有四个音的夜曲。',
    ask: '留意音符亮起的顺序，再弹给他听。',
    reveal: '夜曲终于完整了。老周在明信片背后画了一枚高音谱号。',
  },
  {
    title: '苏州来信',
    action: '接过旧明信片',
    intro: '阿申递来的明信片上只有半个地址。',
    ask: '「外白渡桥下，寄给这条河」',
    answers: ['黄浦江', '长江', '苏州河'],
    reveal: '阿申盖上桥形邮戳。在外白渡桥东边，苏州河流入黄浦江。',
    sound: 'bell',
  },
  {
    title: '金伞之约',
    action: '看看伞上的画',
    intro: '雨桐的伞上画着三座高楼。',
    ask: '面向浦东，按从左到右的顺序点照片。',
    reveal: '金茂、环球金融中心、上海中心。雨桐举起金伞，对岸闪了一下光。',
    sound: 'horn',
  },
];
const clues = [
  '钟楼北，穹顶南。朝西看时南方在左。',
  '再听一次，按音符亮起的顺序来。',
  '桥下的水在这里汇入黄浦江。',
  '先宝塔，再天窗，最后是旋转的玻璃。',
];
const melody = [0, 2, 3, 1];
export function meeting(index) {
  const flip = Math.random() < 0.5;
  return { index, flip, order: [[flip ? 1 : 0], melody, [2], [1, 2, 0]][index], step: 0 };
}
export function playLine(app) {
  const v = app.view;
  v.step = 0;
  v.heard = -1;
  v.start = app.clock + 0.2;
  v.listening = true;
  app.notice = null;
  app.dirty();
}
export function metronome(app) {
  const v = app.view;
  if (!v?.listening || v.solved) return;
  const i = Math.floor((app.clock - v.start) / 0.58);
  if (i === v.heard) return;
  v.heard = i;
  v.listening = i < melody.length;
  if (v.listening && i >= 0) app.sound.play('key' + melody[i], 0.6);
  app.dirty();
}
export function answer(a, i) {
  const v = a.view;
  if (v.solved || v.listening) return;
  if (v.index === 1) a.sound.play('key' + i, 0.6);
  if (v.order[v.step] !== i) {
    v.step = 0;
    a.sound.play('miss', 0.28);
    a.toast(clues[v.index]);
    return;
  }
  a.notice = null;
  v.step++;
  if (v.step < v.order.length) {
    if (v.index !== 1) a.sound.play('focus', 0.39);
    return;
  }
  v.solved = true;
  a.sound.play('win', 0.49);
  a.spark = a.clock + 0.77;
  if (!a.data.secrets.includes(String(v.index))) {
    a.data.secrets.push(String(v.index));
    a.save();
  }
}
function proof(a, u, x, y, w, h, flip) {
  const c = u.c;
  c.save();
  c.translate(x + w / 2, y);
  if (flip) c.scale(-1, 1);
  u.fill('#eadbc2', -w / 2, 0, w, h);
  crop(c, a.art.customs, -w / 2 + 5, 5, w - 10, h - 10, 0.51, 0.37, 1.19);
  c.restore();
}
function negatives(a, u, v, cx, y) {
  const w = Math.min(220, u.w * 0.239);
  for (let i = 0; i < 2; i++) {
    const x = cx + (i ? 6 : -6 - w),
      flip = i === 1 ? !v.flip : v.flip;
    proof(a, u, x, y, w, 100, flip);
    const label = i ? '右边这张' : '左边这张';
    const pressed = u.hot('answer-' + i, label, x, y, w, 138, () => answer(a, i));
    u.text(label, x + w / 2, y + 124, 16, pressed ? mint : u.gold);
  }
}
function keys(a, u, v, cx, y) {
  const pace = v.listening ? v.heard : v.step - 1;
  for (let i = 0; i < 4; i++) {
    u.diamond(cx + (i - 1.5) * 26, y, 5, i <= pace ? mint : quiet, i <= pace);
    const x = cx + (i - 1.5) * 77;
    const hot = u.hot(
      'answer-' + i,
      '琴键 ' + (i + 1),
      x - 33,
      y + 21,
      66,
      73,
      () => answer(a, i),
      !!v.listening,
    );
    const lit = hot || (v.listening && melody[v.heard] === i);
    u.panel(
      x - 33,
      y + 21 + (lit ? 3 : 0),
      66,
      73,
      lit ? mint : '#fff2d6',
      lit ? '#affbce' : '#ad895a',
      4,
    );
    u.text(['1', '3', '5', '6'][i], x, y + 60, 25, '#1a262c', 'center', 35, 'bs');
  }
  u.button('again', '再听一次', cx - 77, y + 103, 154, 39, () => playLine(a), 'bare', 'music');
}
function towers(a, u, v, cx, y) {
  const list = [
    ['tower', '上海中心'],
    ['jinmao', '金茂'],
    ['financial', '环球金融'],
  ];
  const w = Math.min(131, u.w * 0.15);
  for (const [i, [id, label]] of list.entries()) {
    const x = cx + (i - 1) * (w + 12),
      n = v.order.slice(0, v.step).indexOf(i);
    const hot = u.hot('answer-' + i, label, x - w / 2, y, w, 144, () => answer(a, i), n >= 0);
    u.fill(hot || n >= 0 ? mint : '#f1dec0', x - w / 2, y, w, 136);
    const [ox, oy] = [
      [0.648, 0.201],
      [0.531, 0.37],
      [0.581, 0.331],
    ][i];
    crop(u.c, a.art.east, x - w / 2 + 5, y + 5, w - 10, 99, ox, oy, 3.86);
    u.text(label, x, y + 120, 14, '#193030');
    if (n >= 0) {
      u.circle(x, y + 49, 19, '#0b2f31');
      u.text(String(n + 1), x, y + 49, 20, mint);
    }
  }
}
export function encounter(a, u, v) {
  const data = encounters[v.index],
    person = people[v.index],
    { w, h, y } = u;
  u.header(data.title, () => a.back(), '江边奇遇  ·  ' + a.data.secrets.length + ' / 4');
  const width = w * 0.29;
  u.image(['dome', 'salon', 'peace', 'hotel'][v.index], 34, 79, width, h - 110, 1.2);
  // Crop each portrait at the waist, within the print.
  u.c.save();
  u.c.beginPath();
  u.c.rect(34, 79, width, h - 110);
  u.c.clip();
  const size = Math.min((h - 117) * 1.54, width * 1.96);
  u.person(person[2], 34 + width / 2, 98 + size, size);
  u.c.restore();
  u.fade(34, h - 120, width, 89, ['rgba(5,20,21,0)', 'rgba(5,20,21,.91)']);
  u.text(person[3], 34 + width / 2, h - 48, 18, paper, 'center', 125, 'bs');
  const cx = w * 0.661;
  u.wrap(v.solved ? data.reveal : data.intro, cx, y - 96, w * 0.496, 16, paper, 'center', 2);
  if (v.solved) {
    u.circle(cx, y - 6, 34, u.gold, 1);
    u.circle(cx, y - 6, 30, u.gold, 0.6);
    u.icon(['cam', 'music', 'mail', 'gift'][v.index], cx, y - 6, 34, u.gold);
    u.text('已获得「' + data.title + '」邮戳', cx, y + 52, 17, u.gold);
    if (a.data.secrets.length === 4) {
      u.button('return', '继续漫游', cx - 180, y + 86, 148, 45, () => a.back());
      u.button('show', '拍江上烟花', cx - 22, y + 86, 202, 45, () => a.celebrate(), 'gold');
    } else {
      u.button('return', '继续漫游', cx - 184, y + 86, 159, 45, () => a.back());
      u.button('find', '找下一位旅人', cx - 14, y + 86, 197, 45, () => a.findGuest(), 'gold');
    }
    return;
  }
  u.wrap(
    v.index === 1 && !v.listening ? '轮到你了，按顺序弹出四个音。' : data.ask,
    cx,
    y - 52,
    w * 0.515,
    17,
    u.gold,
    'center',
    2,
  );
  const top = y - 6;
  if (v.index === 0) negatives(a, u, v, cx, top);
  if (v.index === 1) keys(a, u, v, cx, top);
  if (v.index === 2)
    for (const [i, label] of data.answers.entries())
      u.button(
        'answer-' + i,
        '寄往' + label,
        cx - 149,
        top + i * 48,
        298,
        40,
        () => answer(a, i),
        '',
        'mail',
      );
  if (v.index === 3) towers(a, u, v, cx, top);
}
