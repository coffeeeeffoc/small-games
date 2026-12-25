import type { Game } from './Game';
import { brown, leaf, mid } from './Board';
const tracks: Record<string, string> = {
  willow: '柳下琴声',
  reed: '溪边竹笛',
  'orchard-waltz': '午后琴曲',
};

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
  const s = g.soundscape;
  const music = g.save.music && s.music,
    chirp = g.save.sound && s.ambience;
  g.button(
    'cabin-music',
    music ? tracks[s.room] || '音乐开' : '音乐关',
    mid - 133,
    y,
    97,
    () => {
      if (!g.save.music) return g.message('请先在设置里打开背景音乐');
      s.music = !s.music;
      g.bg();
    },
    music ? 'green' : 'milk',
    47,
    15,
  );
  g.button(
    'cabin-next',
    '换一首',
    mid - 39,
    y,
    74,
    () => {
      if (!g.save.music) return g.message('请先在设置里打开背景音乐');
      s.nextRoom();
      g.bg();
    },
    'milk',
    47,
    15,
  );
  g.button(
    'insects',
    chirp ? '虫鸣开' : '虫鸣关',
    mid + 46,
    y,
    79,
    () => {
      if (!g.save.sound) return g.message('请先在设置里打开游戏音效');
      s.ambience = !s.ambience;
      g.bg();
    },
    chirp ? 'green' : 'milk',
    47,
    15,
  );
  g.button('diary', '写日记', mid + 139, y, 87, () => g.openDiary(), 'milk', 47, 16);
}
function date(at: number) {
  const d = new Date(at);
  return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
}
export function notebook(g: Game) {
  const d = g.diary,
    op = d.confirm,
    close = () => d.close(g);
  if (d.inputting && g.host.editText?.overlay) return;
  if (op) {
    const del = op === 'delete';
    const y = g.panel(del ? '删除日记' : '放弃草稿', 264, close);
    g.text(del ? '确定删除这一篇日记吗？' : '放弃这次修改吗？', mid, y + 106, 18, brown);
    g.button('no', '取消', mid - 73, y + 194, 114, close, 'milk');
    g.button('yes', del ? '删除' : '放弃', mid + 68, y + 194, 126, () => void d.accept(g), 'green');
    return;
  }
  const entry = d.entries[d.index],
    content = d.editing ? d.draft : entry?.text || '',
    lines = d.lines(content),
    per = d.inputting ? 5 : 7,
    count = Math.ceil(lines.length / per),
    height = d.inputting ? 236 : d.editing ? 476 : 420,
    y = d.inputting ? Math.round(g.h * 0.12) : Math.min(g.h - height - 26, Math.round(g.h * 0.42));
  // Thin laid paper leaves the window and the desk visible above it.
  g.rect(mid, y + height / 2 + 6, 352, height, '#48220c4d', 25);
  g.rect(mid, y + height / 2, 352, height, '#fff2d4db', 23, '#fef8da', 2);
  g.rect(mid, y + height / 2, 340, height - 12, '#fff9e519', 19, '#aa774048');
  g.p.image('pen', mid - 134, y + 32, 38);
  g.text('田 园 日 记', mid, y + 32, 20, brown);
  g.button('close', '×', mid + 139, y + 32, 45, close, 'milk', 44, 23);
  if (d.failed || (d.busy && !d.inputting)) {
    g.text(d.failed ? '这次没能打开日记，原内容已保留' : '请稍候…', mid, y + 173, 16, brown, 294);
    if (d.failed) g.button('retry-diary', '重新读取', mid, y + 260, 162, () => g.openDiary());
    return;
  }
  if (!d.editing && !entry) {
    g.p.image('book', mid, y + 173, 122);
    g.text('今天的田园，有什么想记住的？', mid, y + 266, 16, leaf, 294);
    g.button('diary-write', '写一篇', mid, y + 359, 171, () => d.begin(g, true));
    return;
  }
  const location = g.save.climate.policy.regions.find((r) => r.id === entry?.city)?.name;
  const title =
    d.editing && d.creating ? date(Date.now()) : date(entry.at) + '   ' + (location || '田园');
  g.text(title, mid, y + 83, 16, brown, 223);
  if (!d.editing && d.entries.length > 1) {
    for (const dir of [-1, 1])
      g.button(
        dir < 0 ? 'diary-prev' : 'diary-next',
        dir < 0 ? '‹' : '›',
        mid + dir * 139,
        y + 83,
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
  if (d.inputting) d.sheet = count - 1;
  for (let j = 0; j < per; j++) {
    const row = j + d.sheet * per,
      line = lines[row] || '';
    const top = y + 120 + j * 24;
    g.rect(mid, top + 11, 296, 1, '#98734c63', 0);
    g.p.text(line, mid - 146, top, 16, '#1e3439', 292, false, 'left', '');
    if (d.inputting && row === lines.length - 1) {
      const length = Array.from(line).reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 16 : 9), 0);
      g.p.image('pen', mid - 128 + length, top - 12, 40);
    }
  }
  if (d.inputting) return;
  if (d.editing && !content) g.text('点这里，继续写日记', mid, y + 188, 16, leaf);
  if (d.editing && g.host.editText)
    g.hit('draft', '编辑正文', mid, y + 189, 296, 163, () => void d.input(g));
  if (count > 1)
    g.pager('diary-sheet', d.sheet, count, y + 306, (page) => {
      d.sheet = page;
    });
  else if (!d.editing)
    g.text('第 ' + (d.index + 1) + ' 篇 · 共 ' + d.entries.length + ' 篇', mid, y + 306, 14, leaf);
  const row = y + 369;
  if (d.editing) {
    const keyboard = !!g.host.editText,
      clipboard = !!g.host.pasteNote;
    if (keyboard)
      g.button(
        'input',
        '继续写',
        mid - (clipboard ? 69 : 0),
        row,
        127,
        () => void d.input(g),
        'milk',
      );
    if (clipboard)
      g.button(
        'paste',
        '粘贴',
        mid + (keyboard ? 69 : 0),
        row,
        127,
        () => void d.input(g, true),
        'milk',
      );
    if (!keyboard && !clipboard) g.text('当前设备暂不支持文字输入', mid, row, 16, brown);
    g.button(
      'diary-save',
      '保存日记',
      mid,
      row + 59,
      202,
      () => void d.commit(g),
      content.trim() ? 'green' : 'off',
    );
  } else {
    g.button('diary-write', '写一篇', mid - 100, row, 103, () => d.begin(g, true), 'green', 46, 16);
    g.button('diary-edit', '修改', mid + 5, row, 87, () => d.begin(g, false), 'milk', 46, 16);
    g.button(
      'diary-delete',
      '删除',
      mid + 104,
      row,
      85,
      () => {
        d.confirm = 'delete';
      },
      'milk',
      46,
      16,
    );
  }
}
