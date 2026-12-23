                                                
import { goods, active, stickers, reason } from './Harbor.js';
import { ask, copyText } from './Archive.js';
import { CASES } from './core/cases.js';
import { DISTRICTS } from './core/route.js';

export const tips = {
  cases: '点选委托后出发。满体力且在九成路程内追回可得三星。',
  districts: '选一个出发点，跑得越远越好。每条街都有独立纪录。',
  shop: '点商品查看效果，换装可免费试跑。所有装扮都不加属性。',
  bag: '点已拥有的装扮穿戴或卸下。限时表情到期后自动停用。',
  tasks: '每天先签到。通关委托或完成有效联网对战可累计任务。',
  wheel: '每日免费一次。点奖池看概率，点记录查最近八次。',
  board: '切换榜单。单关可选关比较，在线榜只计核验成绩。',
  friends: '轻点头像加好友或约战。申请和回信在各自标签页查看。',
  mail: '轻点打开信件。公告补偿需在有效期内领取一次。',
  race: '同路 620 米。先冲线获胜，均出局时比较距离，再比得分。',
  rooms: '可加入公开房，或输入房间码加入好友约战。',
  room: '双方准备后出发。联网竞速切到后台也会继续计时。',
  profile: '昵称在晴港公开显示。金币和装扮分开保存在本机和云端。',
  peer: '可以发送短消息。约战会建房并发出邀请，需对方确认加入。',
  settings: '打开操作按键，可同时用滑动和按键控制角色。',
};
export const shopTabs = ['街景', '穿搭', '特效', '个性'];
export const categories = [
  ['主题'],
  ['皮肤'],
  ['特效', '转场', '音效'],
  ['主题色', '头像', '装饰', '表情'],
];
export function sale(g           ) {
  return goods.filter(
    (x) => categories[g.page.tab].includes(x.slot) && (g.screen !== 'bag' || g.harbor.owned(x.id)),
  );
}

function guideFor(g           ) {
  if (g.harbor.serviceClosed) {
    const local = {
      board: '本机保存每关纪录，重玩可以刷新成绩。',
      profile: '金币、装扮和追捕进度保存在这台设备上。',
      tasks: '每天先签到，完成追捕委托还能领取任务奖励。',
    };
    if (local[g.screen]) return local[g.screen];
  }
  return tips[g.screen] || '';
}
export function preparePage(g           , returning = false) {
  const h = g.harbor,
    p = g.page;
  if (tips[p.id] && !g.progress.seen.includes(p.id)) g.guide = guideFor(g);
  if (p.id === 'board') p.level ??= g.selected;
  if (!h.online || (returning && p.loaded)) return;
  if (
    ['rooms', 'board', 'friends', 'mail', 'profile', 'tasks', 'wheel', 'shop', 'bag'].includes(p.id)
  ) {
    const ticket = (p.serial || 0) + 1;
    p.serial = ticket;
    p.loading = true;
    p.error = '';
    const refresh = async () => {
      if (p.id === 'rooms') await h.list();
      else if (p.id === 'board') {
        const board = await h.board(p.tab, p.level);
        if (ticket === p.serial) p.board = board;
      } else if (['friends', 'mail', 'profile'].includes(p.id)) await h.refreshMail();
      else await h.refreshWallet();
    };
    void refresh()
      .then(() => {
        p.loaded = true;
      })
      .catch((e) => {
        if (ticket === p.serial) p.error = reason(e);
      })
      .finally(() => {
        if (ticket === p.serial) {
          p.loading = false;
          g.hud.key = '';
        }
      });
  }
}
function dismiss(g           ) {
  if (!g.guide) return;
  if (!g.progress.seen.includes(g.screen)) g.progress.seen.push(g.screen);
  g.guide = '';
  g.persist();
}
function trade(g           , action        , id = '') {
  const h = g.harbor,
    p = g.page;
  void g.work('正在交易', async (valid) => {
    const pool = h.prizes;
    const res = await h.trade(action, id);
    if (!valid()) return;
    if (res.prize && g.screen === 'wheel') {
      const before = p.angle || 0;
      p.prize = '';
      g.spin = {
        begin: g.ambient,
        end: g.ambient + (g.progress.reducedMotion ? 0.18 : 2.2),
        from: before,
        angle:
          Math.ceil(before / (Math.PI * 2) + 4) * Math.PI * 2 - (res.prize.index * Math.PI) / 4,
        pool,
        message: res.message,
      };
      g.play('charge');
    } else {
      if (['sign', 'claim', 'task', 'purchase'].includes(action)) g.play('coin');
      if (action === 'equip' && id === 'chime') g.play('chime');
      g.say(res.message);
    }
  });
}
function confirm(g           , title        , body        , label        , onAccept            ) {
  g.push('confirm', { title, body, label, onAccept });
}
function roomAction(g           , action        , code = '', password = '') {
  const h = g.harbor;
  void g.work('连接竞速房', async (valid) => {
    try {
      await h.operate(action, code, password);
    } catch (e) {
      if (
        valid() &&
        ['join', 'rematch'].includes(action) &&
        !password &&
        ['INVALID_PASSWORD', 'PASSWORD_REQUIRED'].includes(e.code)
      ) {
        const input = await ask('输入房间口令', 64);
        if (!input || !valid()) return;
        await h.operate(action, code, input);
      } else throw e;
    }
    if (!valid()) return;
    if (action === 'leave' || action === 'forget') {
      if (g.duel) g.home();
      else if (g.screen === 'room') g.pop();
      g.say('已离开房间');
      return;
    }
    if (action === 'rematch') {
      g.cleanRun();
      g.stack = [];
      g.show('race');
    }
    if (g.screen !== 'room') g.push('room');
  });
}
function join(g           , code        , locked         ) {
  if (!/^[0-9A-F]{12}$/.test(code)) {
    g.say('请输入 12 位房间码');
    return;
  }
  if (g.harbor.room?.code === code) {
    g.push('room');
    return;
  }
  if (locked)
    void ask('输入房间口令', 64).then((value) => {
      if (value) roomAction(g, 'join', code, value);
    });
  else
    confirm(g, '加入竞速房', '房间码 ' + code + '。加入后，准备好再出发。', '加入', () =>
      roomAction(g, 'join', code),
    );
}
function send(g           , invite = false, sticker = '') {
  const h = g.harbor,
    peer = g.page.peer;
  void g.work(invite ? '发送约战' : '发送消息', async (valid) => {
    const text = invite
      ? '来晴港跑一场 620 米！'
      : sticker
        ? stickers.find((s) => s.id === sticker)?.text
        : await ask(peer ? '给 ' + peer.name + ' 留言' : '在晴港大厅发言', 120);
    if (!text || !valid()) return;
    if (invite) {
      if (!active(h.room)) await h.operate('create');
      if (h.room.status !== 'waiting' || h.room.quickMatch || h.room.players.length > 1)
        throw Error('请返回竞速房查看对手');
    }
    await h.send(text, peer?.id, invite ? h.room.code : '', sticker);
    if (!valid()) return;
    if (invite) {
      if (g.screen !== 'room') g.push('room');
      g.say('约战已送达 · 等待对方加入');
    } else g.say('消息已发送');
  });
}

export function menuAction(g           , id        ) {
  const h = g.harbor,
    p = g.page,
    r = g.run;
  if (id === 'earn') id = 'tasks';
  if (id === 'show-help') id = 'help';
  if (id === 'add-racer') id = 'friends';
  const [cmd, key, extra] = id.split(':');
  if (g.spin) {
    if (id === 'back') {
      g.spin = null;
      g.pop();
    }
    return;
  }
  if (id === 'hint') {
    dismiss(g);
    return;
  }
  if (id === 'guide') {
    g.guide = guideFor(g);
    return;
  }
  dismiss(g);
  if (id === 'back') {
    g.pop();
    return;
  }
  if (id === 'return') {
    g.returnMenu();
    return;
  }
  if (id === 'confirm') {
    const ok = p.onAccept;
    g.pop();
    ok?.();
    return;
  }
  if (id === 'refresh') {
    preparePage(g);
    return;
  }
  if (id === 'connect') {
    void g.work('正在连接', async () => {
      await g.connect();
      if (!h.online) throw Error('本包未启用联网');
      g.say('已连接晴港');
    });
    return;
  }
  if (id === 'retry-sync') {
    void g.work('正在核验', async () => {
      await h.retry();
      g.say('成绩已确认');
    });
    return;
  }
  if (id === 'reset-guide') {
    g.progress.seen = [];
    g.progress.tutorialSeen = false;
    g.persist();
    g.say('已恢复首次提示');
    return;
  }
  if (id === 'start') {
    if (p.id === 'districts') g.start();
    else if (active(h.room) || h.returning) menuAction(g, 'enter-room');
    else g.pursuit(g.selected);
    return;
  }
  if (id === 'next-case') {
    g.pursuit(Math.min(CASES.length, r.level + 1));
    return;
  }
  if (id === 'map-result') {
    g.returnMenu();
    if (g.screen !== 'cases') g.push('cases');
    else g.page.tab = Math.floor((g.selected - 1) / 6);
    return;
  }
  if (id === 'next-runner') {
    g.localRace('handoff', true);
    return;
  }
  if (cmd === 'tab') {
    p.tab = Number(key);
    p.index = 0;
    p.board = null;
    if (
      g.screen === 'cases' &&
      Math.floor((g.selected - 1) / 6) !== p.tab &&
      p.tab * 6 < h.unlocked
    )
      g.selected = 1 + p.tab * 6;
    preparePage(g);
    return;
  }
  if (cmd === 'page') {
    p.index = Math.max(0, Number(key));
    return;
  }
  if (cmd === 'rank-level') {
    p.level = Number(key);
    p.board = null;
    p.index = 0;
    preparePage(g);
    return;
  }
  if (cmd === 'case') {
    if (Number(key) > h.unlocked) {
      g.say('先完成上一关');
      return;
    }
    g.selected = Number(key);
    return;
  }
  if (cmd === 'choose' && DISTRICTS.includes(key       )) {
    g.progress.selected = key;
    g.preview();
    g.persist();
    return;
  }
  if (
    cmd === 'toggle' &&
    ['sound', 'music', 'haptics', 'touchButtons', 'reducedMotion'].includes(key)
  ) {
    g.progress[key] = !g.progress[key];
    g.persist();
    if (key === 'sound') g.play('coin');
    return;
  }
  if (cmd === 'item') {
    g.push('item', { item: goods.find((x) => x.id === key) });
    return;
  }
  if (id === 'try') {
    g.trial = p.item;
    if (p.item.slot === '音效') g.play('chime');
    g.start(true);
    return;
  }
  if (cmd === 'trade') {
    if (key === 'drawPaid' || key === 'purchase') {
      const x = p.item;
      confirm(
        g,
        key === 'purchase' ? '带走「' + x.name + '」？' : '再转一次？',
        key === 'purchase'
          ? '消耗 ' +
              x.price +
              ' 金币。' +
              (x.days ? '有效期 ' + x.days + ' 天，购买即开始计时。' : '永久拥有，穿戴后生效。')
          : '消耗 30 金币，奖品随机。每日最多用金币转三次。',
        '确认',
        () => trade(g, key, extra),
      );
    } else trade(g, key, extra);
    return;
  }
  if (cmd === 'skill') {
    g.skill = Number(key);
    return;
  }
  if (cmd === 'local') {
    g.localRace(key);
    return;
  }
  if (id === 'lobby' || id === 'lobby-match') {
    g.home();
    g.push('race');
    if (id === 'lobby-match') menuAction(g, h.returning || active(h.room) ? 'enter-room' : 'match');
    return;
  }
  if (id === 'enter-room') {
    if (h.returning) roomAction(g, 'recover');
    else if (active(h.room)) g.push('room');
    else g.push('race');
    return;
  }
  if (id === 'match' || id === 'create' || id === 'ready' || id === 'rematch') {
    roomAction(g, id);
    return;
  }
  if (id === 'leave') {
    confirm(
      g,
      h.room?.quickMatch ? '取消匹配' : '离开房间',
      '离开后将不再等待对手。',
      '确认离开',
      () => roomAction(g, 'leave'),
    );
    return;
  }
  if (id === 'exit-race' || id === 'continue-race') {
    g.page.exit = !g.page.exit;
    return;
  }
  if (id === 'concede') {
    void g.work('正在退出', async () => {
      await h.operate('leave');
      g.home();
      g.say('已退出竞速');
    });
    return;
  }
  if (id === 'private') {
    void ask('设置口令 · 至少 4 位', 64).then((x) => {
      if (!x) return;
      if (x.length < 4) {
        g.say('请至少输入 4 位');
        return;
      }
      roomAction(g, 'create', '', x);
    });
    return;
  }
  if (id === 'by-code') {
    void ask('输入 12 位房间码', 12).then((code) => {
      if (code) g.push('join', { code: code.toUpperCase() });
    });
    return;
  }
  if (cmd === 'join') {
    join(g, key, extra === 'lock');
    return;
  }
  if (id === 'copy') {
    void copyText(h.room.code)
      .then(() => g.say('房间码已复制'))
      .catch(() => g.say('请手动记下房间码'));
    return;
  }
  if (cmd === 'peer') {
    const person = [
      ...h.mail.online,
      ...h.mail.friends,
      ...h.mail.incoming,
      ...h.mail.outgoing,
      ...(p.board?.entries || []),
    ].find((m) => m.id === key);
    if (person && key !== h.owner) g.push('peer', { peer: person });
    else if (key === h.owner) g.push('profile');
    return;
  }
  if (cmd === 'friend') {
    const task = () =>
      void g.work('更新好友', async () => {
        await h.friend(key, p.peer.id);
        g.say(
          {
            request: '申请已发送',
            accept: '已成为好友',
            withdraw: '申请已撤回',
            decline: '已婉拒',
            remove: '已解除好友关系',
          }[key],
        );
      });
    if (key === 'remove')
      confirm(g, '移除好友', '要从好友列表移除 ' + p.peer.name + ' 吗？', '移除', task);
    else task();
    return;
  }
  if (id === 'rename') {
    void g.work('更新昵称', async () => {
      const nickname = await ask('昵称 · 最多 12 字', 12, h.mail.me.name);
      if (nickname) {
        await h.rename(nickname);
        g.say('昵称已更新');
      }
    });
    return;
  }
  if (cmd === 'message') {
    const letter = h.mail[extra].find((m) => m.id === key);
    if (letter) {
      void h.readMessage(letter).catch((e) => g.say(reason(e)));
      g.push('letter', { letter });
    }
    return;
  }
  if (id === 'reply') {
    const m = p.letter;
    g.push('peer', { peer: { id: m.playerId, name: m.name, publicId: m.publicId } });
    return;
  }
  if (id === 'chat') {
    send(g);
    return;
  }
  if (id === 'invite') {
    confirm(
      g,
      '邀请 ' + p.peer.name,
      h.room?.locked
        ? '只发送房间码，口令需要另外告知对方。'
        : '邀请对方加入同一条赛道。双方准备后开始计时。',
      '发送约战',
      () => send(g, true),
    );
    return;
  }
  if (cmd === 'sticker') {
    send(g, false, key);
    return;
  }
  if (
    [
      'cases',
      'districts',
      'shop',
      'bag',
      'board',
      'friends',
      'tasks',
      'wheel',
      'odds',
      'history',
      'mail',
      'settings',
      'profile',
      'help',
      'race',
      'rooms',
    ].includes(id)
  )
    g.push(id);
}
