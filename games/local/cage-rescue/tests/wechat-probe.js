// Runs only in a temporary guest test project, never in a distribution.
(function () {
  const checkRewards = __REWARD_PROBE__;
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
  for (const method of ['onTouchStart', 'onTouchMove', 'onTouchEnd']) {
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
    throw Error('timeout ' + id + ' at ' + get().screen);
  }
  async function shot(key) {
    await delay(330);
    const s = get();
    const file = canvas.toTempFilePathSync({ fileType: 'jpg', quality: 0.91 });
    const jpeg = wx.getFileSystemManager().readFileSync(file, 'base64');
    await notify({ key, jpeg, screen: s.screen, online: s.online, phase: s.game && s.game.phase });
  }
  function input(method, x, y, id = 1) {
    const { left, top, scale } = get().size;
    const p = { clientX: left + x * scale, clientY: top + y * scale, identifier: id };
    events['onTouch' + method]({ changedTouches: [p], touches: method === 'End' ? [] : [p] });
  }
  async function tap(id, identifier = 1) {
    const s = await until((s) => s.buttons.some((b) => b.id === id && !b.disabled), id);
    const b = s.buttons.find((t) => t.id === id);
    const x = b.x + b.w / 2,
      y = b.y + b.h / 2;
    input('Start', x, y, identifier);
    input('End', x, y, identifier);
    await delay(115);
  }
  async function test() {
    await notify({ step: 'controller' });
    for (let i = 0; i < 520 && !globalThis.__cageRescue; i++) await delay(80);
    client = globalThis.__cageRescue;
    if (!client) throw Error('Game not loaded');
    await until((s) => s.screen === 'home', 'home');
    if (checkRewards) return checkRewards({ notify, delay, get, until, shot, input, tap });
    await shot('home');
    for (const id of [
      'levels',
      'store',
      'bag',
      'tasks',
      'wheel',
      'mail',
      'leaderboard',
      'friends',
      'versus',
      'rooms',
    ]) {
      if (id === 'rooms') await tap('mode-4');
      else await tap(id);
      await shot(id);
      if (!['store', 'versus'].includes(id)) await tap('back');
      if (['bag', 'rooms'].includes(id)) await tap('back');
    }
    await tap('start');
    await until((s) => !s.starting, 'run prepared');
    input('Start', 154, 240);
    input('End', 154, 240);
    await shot('aim');
    const [x, y, w, h] = get().control;
    input('Start', x + w * 0.5, y + h / 2);
    await tap('launch', 2);
    input('Move', x + w * 0.82, y + h / 2);
    await until((s) => s.game.phase === 'playing' && s.game.paddle.x > 212, 'steering');
    input('End', x + w * 0.82, y + h / 2);
    await shot('play');
    await tap('pause');
    await shot('pause');
    const fixed = JSON.stringify(get().game);
    await tap('pause-settings');
    await shot('settings');
    await tap('back');
    if (get().screen !== 'pause' || fixed !== JSON.stringify(get().game))
      throw Error('paused state changed');
    await tap('resume');
    await delay(60);
    await tap('pause');
    await tap('home');
    await tap('endless');
    await until((s) => !s.starting && s.game.mode === 'endless', 'endless');
    await tap('launch');
    await shot('endless');
    await tap('pause');
    await tap('home');
    await until((s) => s.online, 'test backend', 17000);
    await notify({ step: 'done' });
  }
  setTimeout(() => test().catch((e) => notify({ failure: message(e) })), 100);
})();
