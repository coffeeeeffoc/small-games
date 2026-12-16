// Runs only in a temporary guest test project, never in a distribution.
(function () {
  const online = __ONLINE__;
  const notify = (data) =>
    new Promise((resolve, reject) =>
      wx.request({ url: '__CONTROLLER__', method: 'POST', data, success: resolve, fail: reject }),
    );
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));
  const events = {},
    original = wx.createCanvas;
  let canvas, client;
  wx.createCanvas = function () {
    const c = original.call(wx);
    if (!canvas) canvas = c;
    return c;
  };
  for (const method of ['onTouchStart', 'onTouchEnd']) {
    const register = wx[method];
    wx[method] = function (cb) {
      events[method] = cb;
      return register.call(wx, cb);
    };
  }
  const message = (e) =>
    String((e && e.message) || e)
      .split('\n')
      .slice(0, 5)
      .join(' ')
      .slice(0, 355);
  wx.onError((e) => notify({ failure: message(e) }));
  const get = () => client.snapshot();
  async function until(test, id, ms = 12000) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const s = get();
      if (s.error) throw Error(s.error);
      if (test(s)) return s;
      await delay(50);
    }
    throw Error('timeout ' + id + ' at ' + get().state);
  }
  async function shot(key) {
    await delay(200);
    const s = get();
    const file = canvas.toTempFilePathSync({ fileType: 'jpg', quality: 0.91 });
    const jpeg = wx.getFileSystemManager().readFileSync(file, 'base64');
    await notify({
      key,
      jpeg,
      state: s.state,
      page: s.page,
      drawn: s.drawn,
      d: s.d,
      hero: s.hero,
      jumps: s.jumps,
      skills: s.skills,
      reason: s.reason,
      saved: s.saved,
    });
  }
  async function tap(id) {
    const r = await until((s) => s.active.some((b) => b.id === id), id);
    const b = r.active.find((v) => v.id === id);
    const x = b.x + b.w / 2,
      y = b.y + b.h / 2;
    const info = wx.getSystemInfoSync(),
      side = info.windowHeight > info.windowWidth;
    const point = {
      identifier: 1,
      clientX: side ? info.windowWidth - y : x,
      clientY: side ? x : y,
    };
    events.onTouchStart({ changedTouches: [point], touches: [point] });
    events.onTouchEnd({ changedTouches: [point], touches: [] });
    await delay(160);
  }
  async function test() {
    await notify({ step: 'controller' });
    await delay(250);
    if (!globalThis.__skyboundDebug) throw Error('Game not loaded');
    client = await globalThis.__skyboundDebug;
    await until((s) => s.state === 'home' && s.dev === !online, 'home');
    await shot('home');
    if (online) {
      await tap('race');
      if (!get().synced) await tap('sync');
      await until((s) => s.synced, 'cloud');
      await shot('race');
      await tap('rooms');
      await shot('rooms');
      await tap('back');
      await tap('back');
      await tap('inbox');
      await shot('inbox');
      await tap('bulletin');
      await tap('compensation');
      await tap('back');
    }
    await tap('hub');
    await shot('hub');
    for (const key of ['gear', 'runes', 'talents', 'tasks', 'wheel', 'inventory', 'shop']) {
      await tap(key);
      await until((s) => s.page === key, key);
      if (key === 'tasks') {
        await tap('weekly');
        await tap('career');
      }
      if (key === 'shop') {
        await tap('cat3');
        await tap('portrait');
        await tap('preview');
      }
      await shot(key);
      if (key === 'shop') await tap('preview');
      if (key === 'wheel') {
        await tap('odds');
        await tap('history');
        await tap('back');
        await tap('back');
      }
      await tap('back');
      await until((s) => s.page === 'hub', 'return to hub');
    }
    await tap('heroes');
    await tap('cat');
    await shot('hero');
    await tap('trial');
    await tap('skill');
    await until((s) => s.hero === 'cat' && s.skills, 'skill');
    await shot('trial');
    await tap('pause');
    await tap('home');
    await until((s) => s.page === 'heroes', 'return');
    await tap('back');
    await tap('play');
    await until((s) => s.state === 'result', 'idle');
    if (get().reason.indexOf('坠入云隙') === -1) throw Error('idle must fall');
    await shot('fall');
    await until((s) => s.active.some((b) => b.id === 'retry'), 'settle');
    await tap('retry');
    await until((s) => s.state === 'play' && s.d > 74, 'approach');
    await tap('jump');
    await until((s) => s.jumps === 1 && s.d > 101, 'clear');
    await shot('jump');
    await tap('pause');
    await shot('pause');
    await tap('home');
    await delay(450);
    await notify({ step: 'done' });
  }
  setTimeout(() => test().catch((e) => notify({ failure: message(e) })), 100);
})();
