import { loadPaintings } from './ui/painting.mjs';
import { createJournal } from './ui/journal.mjs';
import { inviteQuery } from './invites.mjs';
import { $ } from './menu.mjs';

function image(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(Error('未能加载驿站画卷'));
    img.src = window.skyboundImages?.[path] ?? path;
  });
}
export function webJournal(host, signal) {
  const nav = $('lodge-buttons'),
    canvas = $('lodge'),
    section = $('lodge-screen');
  const ctx = canvas.getContext('2d', { alpha: false });
  let animation = 0,
    opening = 0,
    signature = '',
    metrics,
    art,
    loading,
    last = 0,
    revision = -1;
  const form = $('letter-form'),
    input = $('letter');
  const on = (el, name, f) => el.addEventListener(name, f, { signal });
  let done;
  function ask(title, value = '', limit = 16, secret = false) {
    if (done) return Promise.resolve(null);
    $('letter-heading').textContent = title;
    input.value = value;
    input.type = secret ? 'password' : 'text';
    input.maxLength = limit;
    form.hidden = false;
    nav.inert = true;
    input.focus();
    input.select();
    return new Promise((resolve) => {
      done = resolve;
    });
  }
  function end(value) {
    if (!done) return;
    form.hidden = true;
    nav.inert = false;
    input.value = '';
    const fn = done;
    done = null;
    fn(value);
  }
  on(form, 'submit', (e) => {
    e.preventDefault();
    end(input.value.trim());
  });
  on($('letter-cancel'), 'click', () => end(null));
  async function share(entry) {
    const url = location.origin + location.pathname + '?' + inviteQuery(entry);
    if (location.protocol === 'file:') return journal.notify('离线文件不能发送链接');
    try {
      await navigator.clipboard.writeText(url);
      journal.notify('已复制邀请链接');
    } catch {
      await ask('复制邀请链接', url, 2048);
    }
  }
  const journal = createJournal(
    Object.assign(Object.create(host), {
      ask,
      share,
      async rename() {
        const name = await ask('旅人的名字', host.nickname, 16);
        if (name === null) return;
        journal.notify(await host.asyncRename(name));
      },
    }),
  );
  function resize() {
    const width = section.clientWidth,
      height = section.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2600000 / (width * height)));
    const style = getComputedStyle(nav);
    metrics = {
      width,
      height,
      scale,
      safe: {
        tap: $('game').dataset.rotated === 'true' ? undefined : window.SmallGamesTapViewport,
        top: parseFloat(style.paddingTop),
        bottom: parseFloat(style.paddingBottom),
        left: parseFloat(style.paddingLeft),
        right: parseFloat(style.paddingRight),
      },
    };
    canvas.width = Math.round(scale * width);
    canvas.height = Math.round(scale * height);
    signature = '';
    redraw();
  }
  function redraw() {
    if (!art || !metrics || section.hidden) return;
    revision = journal.rev;
    const hot = journal.view(ctx, art, metrics);
    nav.style.transform = journal.offset ? 'translateX(' + journal.offset + 'px)' : '';
    section.dataset.page = journal.active || '';
    section.setAttribute('aria-busy', String(journal.busy));
    const next = JSON.stringify(hot.map((b) => [b.id, b.title, b.x, b.y, b.w, b.h]));
    if (next === signature) return;
    signature = next;
    const active = document.activeElement?.dataset?.act;
    nav.replaceChildren(
      ...hot.map(({ id, title, x, y, w, h }) => {
        const button = document.createElement('button');
        button.dataset.act = id;
        button.type = 'button';
        button.setAttribute('aria-label', title);
        button.style.cssText =
          'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';
        return button;
      }),
    );
    if (active)
      ([...nav.children].find((el) => el.dataset.act === active) || nav.firstChild)?.focus({
        preventScroll: true,
      });
  }
  function loop(now) {
    if (signal.aborted || section.hidden) return;
    if (revision !== journal.rev || now - last >= (host.prefs.reduced ? 160 : 40) || now < last) {
      last = now;
      redraw();
    }
    animation = requestAnimationFrame(loop);
  }
  async function open(id, data = {}) {
    const request = ++opening;
    try {
      art ??= await (loading ??= loadPaintings(image));
      if (signal.aborted || request !== opening) return;
      host.show();
      journal.open(id, data);
      resize();
      cancelAnimationFrame(animation);
      animation = requestAnimationFrame(loop);
    } catch (e) {
      loading = null;
      host.warn(e.message);
    }
  }
  function close() {
    opening++;
    end(null);
    cancelAnimationFrame(animation);
  }
  function back() {
    if (done) {
      end(null);
      return;
    }
    if (!journal.busy) {
      journal.back();
      redraw();
    }
  }
  on(nav, 'pointerdown', (e) => {
    journal.hold(e.target.dataset.act);
    redraw();
  });
  for (const event of ['pointerup', 'pointercancel', 'pointerleave'])
    on(nav, event, () => {
      journal.hold('');
      redraw();
    });
  on(nav, 'click', (e) => {
    if (!e.target.dataset.act || done) return;
    e.stopPropagation();
    void journal.activate(e.target.dataset.act);
    redraw();
  });
  signal.addEventListener('abort', close, { once: true });
  return { open, back, close, resize, journal, ask, share };
}
