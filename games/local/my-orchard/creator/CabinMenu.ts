import type { Game } from './Game';
import { brown, leaf, mid } from './Board';
import { linesOf, maxEntries, maxText } from './Diary';
const tracks = ['音乐关', '柳下琴声', '溪边竹笛'];

export function cabinActions(g: Game) {
  const y = g.h - 60;
  g.button(
    'rest',
    g.camera.lying ? '起身' : '躺下',
    g.right - 58,
    g.h - 160,
    93,
    () => {
      g.camera.lie(g.save.reduced);
      g.message(g.camera.lying ? '轻轻拖动，看看窗外' : '可以走动了');
    },
    'green',
    48,
    16,
  );
  g.button(
    'cabin-music',
    tracks[g.cabinTrack] + ' ›',
    mid - 116,
    y,
    114,
    () => {
      g.cabinTrack = (g.cabinTrack + 1) % tracks.length;
      g.bg();
      g.message(g.cabinTrack ? tracks[g.cabinTrack] + ' · 再点换曲' : '音乐已关闭');
    },
    g.cabinTrack ? 'green' : 'milk',
    47,
    15,
  );
  g.button(
    'birds',
    g.birds ? '鸟鸣开' : '鸟鸣关',
    mid,
    y,
    92,
    () => {
      g.birds = !g.birds;
      g.bg();
    },
    g.birds ? 'green' : 'milk',
    47,
    15,
  );
  g.button('diary', '写日记', mid + 113, y, 102, () => g.openDiary(), 'milk', 47, 16);
}
function date(at: number) {
  const d = new Date(at);
  return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
}
export function notebook(g: Game) {
  const d = g.diary,
    op = d.confirm;
  const close = () => d.close(g);
  if (op) {
    const titles = {
      discard: '放弃草稿',
      delete: '删除日记',
      backup: '备份到云端',
      restore: '取回日记',
      clear: '清空云端',
    };
    const y = g.panel(titles[op], 344, close);
    if (op === 'discard' || op === 'delete') {
      g.text(
        op === 'delete' ? '删除本机的这一篇日记？' : '放弃这次修改？',
        mid,
        y + 107,
        19,
        brown,
        306,
      );
      g.text(op === 'delete' ? '不会改动云端备份' : '尚未保存的文字会丢失', mid, y + 158, 15, leaf);
    } else {
      g.text('当前账号 · ' + d.cloud!.me.slice(0, 6).toUpperCase(), mid, y + 72, 17, brown);
      g.text(
        '本机 ' + d.entries.length + ' 篇     云端 ' + d.cloud!.entries.length + ' 篇',
        mid,
        y + 114,
        18,
        brown,
      );
      g.text(
        op === 'restore'
          ? '会替换本机全部日记'
          : op === 'clear'
            ? '会清空云端日记，本机不变'
            : '会将本机日记上传并替换云端备份',
        mid,
        y + 162,
        16,
        brown,
        309,
      );
      g.text('访客不可见 · 请勿记录敏感信息', mid, y + 199, 14, leaf);
    }
    g.button('no', '取消', mid - 73, y + 272, 114, close, 'milk');
    g.button('yes', titles[op], mid + 68, y + 272, 142, () => void d.accept(g), 'green', 48, 16);
    return;
  }
  const y = g.panel('田园日记', 566, close);
  if (d.busy || d.failed) {
    g.text(d.failed ? '无法读取本机日记，原内容已保留' : '请稍候…', mid, y + 223, 17, brown, 294);
    if (d.failed) g.button('retry-diary', '重新读取', mid, y + 322, 162, () => g.openDiary());
    return;
  }
  const entry = d.entries[d.index],
    content = d.editing ? d.draft : entry?.text || '';
  const pages = linesOf(content);
  const count = Math.ceil(pages.length / 9);
  const location = g.save.climate.policy.regions.find((r) => r.id === entry?.city)?.name;
  const title = d.editing
    ? (d.creating ? '新日记' : '修改日记') + '   ' + Array.from(d.draft).length + ' / ' + maxText
    : entry
      ? date(entry.at) + '   ' + (location || '田园')
      : '本机日记';
  g.text(title, mid, y + 69, 16, brown, 241);
  if (!d.editing && d.entries.length > 1) {
    for (const dir of [-1, 1])
      g.button(
        dir < 0 ? 'diary-prev' : 'diary-next',
        dir < 0 ? '‹' : '›',
        mid + dir * 133,
        y + 69,
        46,
        () => {
          d.index = (d.index + dir + d.entries.length) % d.entries.length;
          d.sheet = 0;
        },
        'milk',
        44,
        23,
      );
  }
  if (!d.editing && !entry) {
    g.p.image('book', mid, y + 184, 108);
    g.text('今天的田园，有什么想记住的？', mid, y + 271, 16, leaf, 293);
  } else {
    g.rect(mid, y + 207, 307, 218, '#fff9eb', 13, '#dac198', 1);
    for (let j = 0; j < 9; j++) {
      g.rect(mid, y + 127 + j * 22, 273, 1, '#bea68362', 0);
      g.text(pages[d.sheet * 9 + j] || '', mid, y + 117 + j * 22, 15, brown, 276);
    }
    if (d.editing && !content) g.text('点下方输入文字，写完再保存', mid, y + 185, 15, leaf);
    if (d.editing && g.host.editText)
      g.hit('draft', '编辑正文', mid, y + 205, 290, 202, () => void d.input(g));
  }
  if (count > 1) {
    g.button(
      'diary-sheet',
      '翻页   ' + (d.sheet + 1) + ' / ' + count,
      mid,
      y + 345,
      136,
      () => {
        d.sheet = (d.sheet + 1) % count;
      },
      'milk',
      42,
      15,
    );
  } else if (!d.editing) {
    g.text(
      entry
        ? '第 ' + (d.index + 1) + ' 篇 · 共 ' + d.entries.length + ' 篇'
        : '最多 ' + maxEntries + ' 篇，每篇 ' + maxText + ' 字',
      mid,
      y + 342,
      14,
      leaf,
    );
  }
  if (d.editing) {
    const keyboard = !!g.host.editText,
      clipboard = !!g.host.pasteNote;
    if (keyboard)
      g.button(
        'input',
        '输入文字',
        mid - (clipboard ? 69 : 0),
        y + 403,
        127,
        () => void d.input(g),
        'milk',
        44,
        16,
      );
    if (clipboard)
      g.button(
        'paste',
        '粘贴',
        mid + (keyboard ? 69 : 0),
        y + 403,
        127,
        () => void d.input(g, true),
        'milk',
        44,
        16,
      );
    if (!keyboard && !clipboard) g.text('当前设备暂不支持文字输入', mid, y + 403, 16, brown);
    g.button(
      'diary-save',
      g.trial ? '存入试用副本' : '保存到本机',
      mid,
      y + 489,
      212,
      () => void d.commit(g),
      content.trim() ? 'green' : 'off',
    );
    return;
  }
  g.button(
    'diary-write',
    '写一篇',
    entry ? mid - 94 : mid,
    y + 406,
    entry ? 102 : 165,
    () => d.begin(g, true),
    'green',
    47,
    16,
  );
  if (entry) {
    g.button('diary-edit', '修改', mid + 9, y + 406, 84, () => d.begin(g, false), 'milk', 44, 15);
    g.button(
      'diary-delete',
      '删除',
      mid + 103,
      y + 406,
      82,
      () => {
        d.confirm = 'delete';
      },
      'milk',
      44,
      15,
    );
  }
  if (g.host.network && !g.trial) {
    g.text('默认仅本机 · 访客不可见', mid, y + 455, 14, leaf);
    g.button(
      'backup',
      '备份',
      mid - 99,
      y + 507,
      88,
      () => void d.prepare(g, 'backup'),
      'milk',
      44,
      15,
    );
    g.button(
      'restore',
      '取回',
      mid,
      y + 507,
      88,
      () => void d.prepare(g, 'restore'),
      'milk',
      44,
      15,
    );
    g.button(
      'clear-cloud',
      '清空云端',
      mid + 100,
      y + 507,
      99,
      () => void d.prepare(g, 'clear'),
      'milk',
      44,
      14,
    );
  } else
    g.text(
      g.trial ? '试用副本 · 不保存到设备或云端' : '当前离线，仅保存在这台设备',
      mid,
      y + 487,
      15,
      leaf,
    );
}
