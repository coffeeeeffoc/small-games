const games = document.querySelector('#games'),
  invitation = document.querySelector('#invitation');
const districts = { 'old-town': '骑楼街', alley: '居民巷', market: '集市' };
function el(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function play(game, label = '开始试玩', suffix = '') {
  const link = el('a', label);
  link.href = game.path + suffix;
  return link;
}
async function distances() {
  const key = 'chase-thief.progress.v2';
  // Read the same origin's current save on request only. Do not create an
  // empty database for people who have never entered the game.
  const raw = await new Promise((resolve) => {
    const open = indexedDB.open('chase-thief-harbor');
    open.onupgradeneeded = () => open.transaction.abort();
    open.onerror = open.onblocked = () => resolve(null);
    open.onsuccess = () => {
      const db = open.result;
      try {
        const q = db.transaction('progress', 'readonly').objectStore('progress').get(key);
        q.onsuccess = () => resolve(q.result);
        q.onerror = () => resolve(null);
      } catch {
        resolve(null);
      } finally {
        db.close();
      }
    };
  }).catch(() => null);
  const save = JSON.parse(raw || localStorage.getItem(key) || 'null');
  return Object.fromEntries(
    Object.keys(districts).map((id) => [id, Number(save?.best?.[id]?.distance) || 0]),
  );
}
// Reading is opt-in and never opens a new save or writes to an existing one.
async function card() {
  const key = 'my-orchard-v1';
  const raw = await new Promise((ok, fail) => {
    const open = indexedDB.open(key);
    open.onupgradeneeded = () => open.transaction.abort();
    open.onerror = open.onblocked = () => fail(Error('请先进入我的果园，采摘并保存一次。'));
    open.onsuccess = () => {
      const db = open.result;
      try {
        const read = db.transaction('gardens', 'readonly').objectStore('gardens').get(key);
        read.onsuccess = () => ok(read.result);
        read.onerror = () => fail(Error('无法读取果园，请检查浏览器的本地存储权限。'));
      } catch (e) {
        fail(e);
      } finally {
        db.close();
      }
    };
  });
  if (!raw) throw Error('请先进入我的果园，采摘并保存一次。');
  const s = JSON.parse(raw),
    hour = new Date().getHours();
  const dark = s.light === 2 || (!s.light && (hour < 6 || hour >= 18));
  return (
    'v1' +
    s.tree +
    s.outfit +
    s.pets +
    Number(dark) +
    s.fruit.map((n) => (n + 1).toString(36).padStart(3, '0')).join('')
  );
}
async function invite(game, box, button) {
  button.disabled = true;
  try {
    let value;
    if (game.id === 'my-orchard') value = await card();
    else {
      const records = await distances();
      const district = Object.keys(districts).sort((a, b) => records[b] - records[a])[0];
      if (!records[district]) throw Error('先完成一场无尽追逐，再返回这里发起挑战。');
      value = district + ':' + records[district];
    }
    const response = await fetch('/games-test/local/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: game.id, value }),
    });
    if (!response.ok) throw Error('暂时无法生成邀请，请刷新游戏列表。');
    const { code } = await response.json();
    const input = document.createElement('input');
    input.value = location.origin + '/games-test/?invite=' + code;
    input.readOnly = true;
    input.setAttribute('aria-label', '邀请链接');
    const copy = el('button', '复制邀请链接');
    copy.onclick = async () => {
      input.select();
      try {
        await navigator.clipboard.writeText(input.value);
        copy.textContent = '链接已复制';
      } catch {
        copy.textContent = '请手动复制选中内容';
      }
    };
    box.replaceChildren(el('p', '链接有效期 24 小时，仅发给一起玩的朋友。'), input, copy);
  } catch (e) {
    box.textContent = e.message;
  } finally {
    button.disabled = false;
  }
}
async function load() {
  const result = await fetch('/games-test/local/catalog', { cache: 'no-store' });
  if (!result.ok) throw Error();
  const rows = await result.json();
  games.replaceChildren();
  for (const game of rows) {
    const item = el('article', ''),
      actions = el('div', '');
    item.append(el('h2', game.title), el('p', game.feature));
    if (game.notice) item.append(el('strong', game.notice));
    if (!game.open) actions.append(el('strong', '维护中，暂不开放新局'));
    else {
      actions.append(play(game));
      if (game.service === 'invite' || game.id === 'chase-thief') {
        const orchard = game.id === 'my-orchard';
        const button = el('button', orchard ? '邀请串门' : '发起挑战'),
          status = el('span', '');
        status.setAttribute('aria-live', 'polite');
        item.append(
          el(
            'p',
            orchard
              ? '邀请仅分享本机果树、装扮、伙伴和光照的快照。'
              : '实时约战请进入游戏点「竞速」。也可以分享无尽模式的本机距离，挑战同一街区。',
          ),
        );
        actions.append(button, status);
        button.onclick = () => invite(game, status, button);
      }
    }
    item.append(actions);
    games.append(item);
  }
  const code = new URLSearchParams(location.search).get('invite');
  invitation.replaceChildren();
  if (!code) return;
  if (!/^[a-f0-9]{32}$/.test(code)) {
    invitation.textContent = '邀请格式有误';
    return;
  }
  const response = await fetch('/games-test/local/invite/' + code);
  if (!response.ok) {
    invitation.textContent = response.status === 503 ? '这款游戏正在维护' : '邀请已过期或不存在';
    return;
  }
  const { game: id, value } = await response.json(),
    game = rows.find((item) => item.id === id);
  if (!game?.open) return;
  if (id === 'my-orchard') {
    invitation.append(
      el('h2', '朋友邀请你去果园串门'),
      el('p', '试摘只影响访客副本。'),
      play(game, '前往果园', '?visit=' + encodeURIComponent(value)),
    );
  } else {
    const [district, target] = value.split(':');
    invitation.append(
      el('h2', districts[district] + ' · 好友挑战 ' + target + ' 米'),
      el('p', '进入后点「无尽」，选择同一街区，跑完返回本页查看对比。'),
    );
    const compare = el('button', '对比我的本机记录');
    compare.onclick = async () => {
      const best = await distances()
        .then((data) => data[district])
        .catch(() => 0);
      compare.textContent =
        best + ' 米 · ' + (best >= Number(target) ? '挑战达成' : '还差 ' + (target - best) + ' 米');
    };
    invitation.append(play(game, '进入小贼哪里跑'), compare);
  }
}
function refresh() {
  load().catch(() => {
    games.textContent = '试玩服务暂时无法连接，请刷新重试。';
  });
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refresh();
});
refresh();
