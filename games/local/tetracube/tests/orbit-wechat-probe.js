// Injected into a throwaway DevTools copy only. No tokens, nicknames,
// chat history or storage data are sent to the test controller.
(function () {
  const post = (data) =>
    new Promise((resolve, reject) =>
      wx.request({
        url: '__CONTROLLER__',
        method: 'POST',
        data,
        success: (r) =>
          r.statusCode === 200 ? resolve(r.data) : reject(Error('Controller rejected step')),
        fail: () => reject(Error('Controller unavailable')),
      }),
    );
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));
  const callbacks = {};
  for (const name of ['onTouchStart', 'onTouchEnd', 'onShow']) {
    const f = wx[name],
      entries = (callbacks[name] = []);
    wx[name] = function (listener) {
      entries.push(listener);
      return f.call(wx, listener);
    };
  }
  wx.onError(function (e) {
    post({ type: 'error', message: String(e).split('\n')[0].slice(0, 100) }).catch(() => {});
  });
  const snapshot = () => globalThis.__tetracube && globalThis.__tetracube.snapshot();
  async function until(fn, label, ms = 11000) {
    const due = Date.now() + ms;
    while (Date.now() < due) {
      const s = snapshot();
      if (s && fn(s)) return s;
      await delay(120);
    }
    const s = snapshot() || {};
    throw Error(
      label +
        ' at ' +
        s.page +
        ' ' +
        s.recordStatus +
        ' online ' +
        s.online +
        ' ready ' +
        s.ready +
        ' hidden ' +
        s.hidden +
        ' hooks ' +
        callbacks.onTouchStart.length,
    );
  }
  async function tap(id) {
    const find = (s) => !s.busy && s.controls.find((c) => c.id === id && !c.disabled);
    const s = await until(find, 'tap ' + id);
    const info = wx.getSystemInfoSync(),
      c = find(s);
    const x = ((c.x + c.w / 2) * info.windowWidth) / s.viewport.width,
      y = ((c.y + c.h / 2) * info.windowHeight) / s.viewport.height;
    const point = { identifier: 12, clientX: x, clientY: y, pageX: x, pageY: y, x, y };
    for (const name of ['onTouchStart', 'onTouchEnd']) {
      const active = name === 'onTouchStart' ? [point] : [];
      for (const handler of callbacks[name])
        handler({
          timeStamp: Date.now(),
          touches: active,
          changedTouches: [point],
          targetTouches: active,
        });
      await delay(name === 'onTouchStart' ? 80 : 410);
    }
  }
  async function capture(name) {
    await delay(380);
    const s = snapshot();
    const file = GameGlobal.canvas.toTempFilePathSync({ fileType: 'jpg', quality: 0.92 });
    const jpeg = wx.getFileSystemManager().readFileSync(file, 'base64');
    const { viewport, controls } = s;
    await post({
      type: 'page',
      name,
      page: s.page,
      online: s.online,
      ads: s.adsAvailable,
      save: s.saveWritable,
      record: s.recordStatus,
      guide: s.guide,
      level: s.levelId,
      viewport,
      controls: controls.map(({ id, x, y, w, h }) => ({ id: id.split(':')[0], x, y, w, h })),
      jpeg,
    });
  }
  async function playTeams() {
    // This guest copy only: omit room polls for a short outage and vary response
    // times. The controller connection is independent of the simulated loss.
    const request = wx.request;
    let offline = false,
      polls = 0;
    wx.request = function (options) {
      if (options.method === 'GET' && /\/rooms\/[0-9A-F]{12}(?:$|\?)/.test(options.url)) {
        if (offline) {
          setTimeout(() => options.fail({ errMsg: 'request:fail simulated offline' }), 45);
          return {};
        }
        const success = options.success,
          jitter = [30, 130, 0, 65][polls++ % 4];
        options = { ...options, success: (value) => setTimeout(() => success(value), jitter) };
      }
      return request.call(wx, options);
    };
    let id = 0,
      last = Date.now();
    await post({ type: 'waiting' });
    while (Date.now() - last < 70000) {
      const task = await post({ type: 'poll' });
      if (!task.id || task.id <= id) {
        await delay(55);
        continue;
      }
      id = task.id;
      const { kind, input, screen } = task;
      if (kind === 'stop') {
        await post({ type: 'done' });
        return;
      }
      if (kind === 'join') {
        for (const fn of callbacks.onShow)
          fn({ query: { game: 'tetracube', room: task.code }, scene: 1007 });
        await until((s) => s.page === 'join', 'invitation');
        await tap('join');
        await until((s) => s.page === 'room' && s.room.code === task.code, 'join');
        await tap('ready');
      } else if (kind === 'live') {
        await until(
          (s) =>
            s.page === 'playing' &&
            s.room.synced &&
            s.room.ms > 2800 &&
            s.room.stars[0] === task.stars,
          'live turn ' + task.stars,
          18000,
        );
      } else if (kind === 'disconnect') {
        offline = true;
        const lost = await until((s) => !s.room.synced, 'pause prediction');
        await capture('relayloss');
        await delay(2100);
        if (
          lost.room.ms !== snapshot().room.ms ||
          snapshot().controls.some((c) => c.id === 'drop' && !c.disabled)
        )
          throw Error('Outage did not stop the clock');
        offline = false;
        await until((s) => s.room.synced && s.room.ms > lost.room.ms, 'automatic catchup');
      } else if (kind === 'input') {
        const seq = snapshot().room.seq;
        if (input.action === 'move') {
          if (task.cells)
            await until(
              (s) => JSON.stringify(s.game.active.cells) === JSON.stringify(task.cells),
              'rotation propagated',
            );
          if (snapshot().drawer !== 'nudge') await tap('nudge-open');
          await tap('nudge-' + input.axis + (input.direction > 0 ? '-p' : '-m'));
        } else if (input.action === 'rotate') await tap('rotate-' + input.plane + '-plus');
        else throw Error('Unknown move');
        await until((s) => s.room.seq > seq, 'acknowledge ' + input.action);
      } else if (kind === 'aligned') {
        await until((s) => s.onTarget, 'target');
      } else if (kind === 'drop') {
        await until((s) => s.onTarget, 'gold shadow');
        await tap('drop');
      } else if (kind === 'end') {
        await until((s) => s.page === 'result' && s.room.winner === 0, 'winner');
      } else if (kind === 'leave') {
        await tap('hub-back');
        await until((s) => s.page === 'battle', 'exit');
        await tap('hub-back');
      } else throw Error('Unknown phase');
      if (screen) await capture(screen);
      const s = snapshot(),
        r = s.room || {};
      await post({
        type: 'ack',
        id,
        result: {
          seat: r.seat,
          ms: r.ms,
          role: r.role,
          seed: r.seed,
          stars: r.stars,
          winner: r.winner,
          harmony: r.harmony,
          cells: s.game && s.game.active && s.game.active.cells,
          polls,
        },
      });
      last = Date.now();
    }
    throw Error('No controller');
  }
  async function run() {
    await post({ type: 'start' });
    await until((s) => s.ready && !s.hidden, 'launch', 44000);
    if ('__TEAM_RUN__' === 'yes') {
      await until((s) => s.online, 'team login', 24000);
      return playTeams();
    }
    await capture('home');
    await until((s) => s.online, 'login', 24000);
    await tap('settings');
    await capture('settings');
    await tap('reset-hints');
    await tap('tip');
    await tap('back');
    await tap('settings');
    if (snapshot().guide === 'settings') throw Error('Dismissed settings hint returned');
    await tap('back');
    await tap('help');
    await capture('help');
    await tap('help-next');
    const initial = JSON.stringify(snapshot().demo);
    await tap('rotate-XZ-plus');
    if (initial === JSON.stringify(snapshot().demo)) throw Error('No demo rotation');
    await capture('rotate');
    await tap('reverse');
    await tap('rotate-XZ-minus');
    if (initial !== JSON.stringify(snapshot().demo))
      throw Error('Demo reverse did not restore pose');
    await tap('back');
    await tap('levels');
    await capture('levels');
    await tap('level-space-01');
    await until((s) => s.page === 'playing', 'challenge');
    await capture('challenge');
    await tap('drop');
    await until((s) => s.page === 'result' && s.recordStatus === 'finished', 'verified', 18000);
    await capture('result');
    await tap('home-result');
    await tap('start');
    await until((s) => s.page === 'playing', 'classic', 18000);
    await tap('more-open');
    await capture('classic');
    await tap('hold');
    await tap('view-open');
    await tap('view-top');
    await capture('top');
    await tap('view-iso');
    await tap('layer-open');
    await capture('layers');
    await tap('pause');
    await capture('pause');
    await tap('home');
    const has = (id) => snapshot().controls.some((c) => c.id === id && !c.disabled);
    for (const id of [
      'profile',
      'daily',
      'wheel',
      'shop',
      'bag',
      'social',
      'mail',
      'ranking',
      'battle',
    ]) {
      await tap(id);
      await until((s) => s.page === id, id);
      await capture(id);
      if (id === 'daily') {
        if (has('sign')) await tap('sign');
        await until((s) => !s.busy, 'sign');
        if (has('daily-claim')) await tap('daily-claim');
        await until((s) => !s.busy, 'daily');
        if (has('task:first')) await tap('task:first');
        await until((s) => !s.busy, 'first task');
        await capture('signed');
      } else if (id === 'wheel') {
        await tap('page:odds');
        await capture('odds');
        await tap('hub-back');
        if (has('draw')) {
          await tap('draw');
          await until((s) => !s.busy, 'wheel');
          await delay(3460);
          // The guest tests use the mounted local test service and virtual coins only.
          if (snapshot().balance >= 75 && has('confirm:spin')) {
            const balance = snapshot().balance;
            await tap('confirm:spin');
            if (snapshot().balance !== balance) throw Error('charged before confirmation');
            await capture('spinprice');
            await tap('drawPaid');
            await until((s) => !s.busy, 'paid wheel');
            await delay(3460);
            if (snapshot().balance < balance - 30) throw Error('extra charge');
          }
        }
        await tap('page:history');
        await capture('history');
        await tap('hub-back');
      } else if (id === 'shop') {
        await tap('goods:4');
        await tap('preview');
        await capture('theme');
        await tap('preview');
        if (!snapshot().owned.includes('dawn')) {
          const before = snapshot().balance;
          if (before < 45) throw Error('test guest needs 45 coins');
          await tap('confirm:purchase');
          if (snapshot().balance !== before) throw Error('charged during preview');
          await capture('purchase');
          await tap('trade:purchase');
          await until((s) => !s.busy && s.owned.includes('dawn'), 'purchase');
          if (snapshot().balance !== before - 45) throw Error('incorrect debit');
        }
        if (has('trade:equip')) await tap('trade:equip');
        await until((s) => !s.busy && s.equipped['主题'] === 'dawn', 'equipped');
        await capture('equipped');
        await tap('trade:unequip');
        await until((s) => !s.busy && !s.equipped['主题'], 'unequipped');
        await tap('hub-back');
        await tap('goods:0');
        await tap('preview');
        await capture('supply');
        await tap('hub-back');
      } else if (id === 'social') {
        await tap('social-tab:friends');
        await capture('friends');
        await tap('chat-public');
        await capture('chat');
        await tap('hub-back');
      } else if (id === 'mail') {
        await tap('mail-tab:invite');
        await capture('letters');
        await tap('mail-tab:bonus');
        await capture('bonus');
      } else if (id === 'ranking') {
        await until((s) => s.rankState === 'ready' && !!s.myRank, 'campaign leaderboard', 16000);
        await capture('progress');
        await tap('rank-level-time');
        await until((s) => s.rankState === 'ready', 'level leaderboard', 16000);
        await capture('times');
        await tap('rank-points');
        await until((s) => s.rankState === 'ready', 'points leaderboard', 16000);
        await capture('points');
      } else if (id === 'battle') {
        await tap('match');
        await until((s) => s.page === 'room', 'quick match');
        await capture('queue');
        await tap('quit');
        await until((s) => s.page === 'battle' && !s.room, 'cancel quick match');
        await tap('create-room');
        await tap('mode:pair');
        await capture('pair');
        await tap('mode:relay');
        await capture('relay');
        await tap('hub-back');
        await tap('lobby');
        await capture('lobby');
        await tap('hub-back');
      }
      await tap(id === 'ranking' ? 'home' : 'hub-back');
    }
    let link;
    for (let k = 0; k < 75; k++) {
      link = await post({ type: 'link' });
      if (link.room) break;
      await delay(330);
    }
    if (!link.room) throw Error('No room offered');
    for (const fn of callbacks.onShow) fn({ query: link, scene: 1007 });
    await until((s) => s.page === 'join', 'invitation');
    await capture('invite');
    await tap('join');
    await until((s) => s.page === 'room' && s.room.code === link.room, 'join');
    await capture('room');
    await tap('ready');
    await until((s) => s.page === 'playing' && s.room && s.room.ms > 2800, 'playing', 22000);
    await capture('race');
    await tap('drop');
    await until((s) => s.room.seq > 0, 'ack');
    await tap('more-open');
    await tap('emote:0');
    await post({ type: 'sent' });
    await delay(2200);
    await until((s) => s.room.emote === 0, 'reply', 15000);
    await capture('reply');
    await until((s) => s.page === 'result' && s.room.winner === 0, 'settlement', 44000);
    await capture('defeat');
    await tap('hub-back');
    await until((s) => s.page === 'battle', 'leave');
    await post({ type: 'done' });
  }
  setTimeout(
    () => run().catch((e) => post({ type: 'fail', message: String(e.message).slice(0, 145) })),
    420,
  );
})();
