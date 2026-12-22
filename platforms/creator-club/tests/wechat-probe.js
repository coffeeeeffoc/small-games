// Injected ONLY into a temporary development copy by wechat.mjs.
// Replays the registered game callbacks. No touch injection on the host OS.
(function () {
  const request = (data) =>
    new Promise((resolve, reject) =>
      wx.request({
        method: 'POST',
        url: '__CONTROLLER__',
        data,
        success: (r) =>
          r.statusCode === 200 ? resolve(r.data) : reject(Error('controller declined step')),
        fail: () => reject(Error('test controller not reached')),
      }),
    );
  const wait = (t) => new Promise((resolve) => setTimeout(resolve, t));
  const get = () => globalThis.__clubSnapshot && globalThis.__clubSnapshot();
  const callbacks = {};
  for (const name of ['onTouchStart', 'onTouchEnd', 'onShow']) {
    const subscribe = wx[name],
      list = (callbacks[name] = []);
    wx[name] = function (fn) {
      list.push(fn);
      return subscribe.call(wx, fn);
    };
  }
  async function until(predicate, label, ms = 11500) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const s = get();
      if (s && predicate(s)) return s;
      await wait(115);
    }
    throw Error('timed out ' + label + ' on ' + (get() || {}).screen);
  }
  async function capture(name) {
    await wait(285);
    const s = get(),
      file = GameGlobal.canvas.toTempFilePathSync({ fileType: 'jpg', quality: 0.86 });
    const jpeg = wx.getFileSystemManager().readFileSync(file, 'base64');
    await request({
      type: 'stage',
      name,
      screen: s.screen,
      online: s.online,
      art: s.art,
      ads: s.ads,
      saveFailed: s.saveFailed,
      verified: s.text.some((t) => t.includes('成绩已验证')),
      jpeg,
    });
  }
  async function tap(id) {
    const find = (s) =>
      id[0] === '@'
        ? (s.game.points || s.game.nodes)[Number(id.slice(1))]
        : s.hits.find((h) => h.id === id);
    const info = wx.getSystemInfoSync();
    const s = await until(find, id),
      p = find(s);
    const x = (info.windowWidth * (p.x + (p.w || 0) / 2 + s.left)) / s.screenW;
    const y = (info.windowHeight * (p.y + (p.h || 0) / 2 + s.top)) / s.screenH;
    const a = { identifier: 1, clientX: x, clientY: y, pageX: x, pageY: y };
    for (const name of ['onTouchStart', 'onTouchEnd']) {
      for (const cb of callbacks[name])
        cb({
          timeStamp: Date.now(),
          changedTouches: [a],
          touches: name === 'onTouchEnd' ? [] : [a],
        });
      await wait(name === 'onTouchEnd' ? 440 : 76);
    }
  }
  async function test() {
    await request({ type: 'start' });
    const ready = await until(
      (s) => s.ready && s.online && (s.id === 'courtyard-chess' ? !s.dev : s.dev) && !s.hidden,
      'boot',
      43500,
    );
    await capture('home');
    const yard = ready.id === 'courtyard-chess';
    await tap('设置');
    if (yard && get().hits.some((h) => h.id === '跳过引导')) await tap('跳过引导');
    await capture('settings');
    await tap('返回');
    await tap(yard ? '残局挑战' : '关卡挑战');
    if (!yard && ready.id !== 'xiangqi-five') await tap('试炼');
    await capture('levels');
    await tap('关卡1');
    if (yard) {
      await tap('收起教学');
      await until((s) => s.game.input, 'first puzzle');
    }
    await capture('challenge');
    if (yard) {
      await tap('@5');
      await tap('@1');
    } else if (ready.id === 'cops-robbers') {
      await tap('地图-1');
      await tap('地图-4');
      await tap('地图-3');
    } else if (ready.id === 'cops-robbers-realtime') {
      await tap('出发');
      await tap('@1');
      await tap('选人-1');
      await tap('@1');
    } else {
      await tap('棋位-14');
      await tap('棋位-41');
    }
    await until(
      (s) => s.screen === 'result' && s.text.some((t) => t.includes('成绩已验证')),
      'verified result',
      18000,
    );
    await wait(700);
    await capture('result');
    if (yard) {
      await tap('返回');
      await tap('返回');
    } else await tap('返回首页');
    for (const item of [
      ['对局大厅', 'rooms'],
      ['商城', 'shop'],
      ['排行', 'ranking'],
    ]) {
      await tap(item[0]);
      await capture(item[1]);
      await tap('返回');
    }
    let link;
    for (let i = 0; i < 70; i++) {
      link = await request({ type: 'link' });
      if (link.room) break;
      await wait(420);
    }
    if (!link || link.game !== ready.id) throw Error('no room from peer');
    for (const show of callbacks.onShow) show({ query: link, scene: 1007 });
    await until((s) => s.hits.some((h) => h.id === '确认'), 'invitation');
    await capture('invitation');
    await tap('确认');
    await until((s) => s.screen === 'room' && s.room === link.room, 'joined');
    await capture('joined');
    await tap('准备');
    await until((s) => s.screen === 'play' && s.roomState === 'playing', 'playing');
    if (yard) await until((s) => s.game.tutorial === 0, 'teaching');
    await capture('play');
    await tap('表情');
    await tap('你好');
    await until(
      (s) => s.text.some((t) => t.includes('云帆') && t.includes('你好')),
      'other player greeting',
      14000,
    );
    await capture('reply');
    if (yard) {
      const state = await until((s) => s.game.ply === 1 && s.game.input, 'web move');
      const move = state.game.legal[0];
      await tap('@' + move.from);
      await tap('@' + move.to);
      await until((s) => s.game.ply === 2, 'reply move');
      await capture('moved');
    }
    await request({ type: 'done' });
  }
  setTimeout(() => {
    test().catch((error) => request({ type: 'fail', error: String(error.message).slice(0, 96) }));
  }, 420);
})();
