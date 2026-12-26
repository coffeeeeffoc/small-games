import { headerArea } from './insets.js';
import { archiveLimit } from './backup.js';
import { spokenCard } from './word-card.js';
import { Voyage } from './controller.js';
import { invitation } from './community.js';
import { catalogWithSenior } from './lexicon.js';
import { spelling } from './lesson.js';
import { webAudio } from './web-audio.js';
import { offlineKit } from './offline-web.js';
import { cachedBooks, clearBooks, readCatalog, readShelf, downloadBook } from '../library.js';
import atlas from './atlas-id.js';
import { closeScreens } from '../mobile-ui.js';

const element = (name, parent, cls) => {
  const node = document.createElement(name);
  if (cls) node.className = cls;
  parent.append(node);
  return node;
};
const byId = (id) => document.getElementById(id);
const input = ({ title, value, limit, multi, secret }) =>
  new Promise((resolve) => {
    const d = element('dialog', document.body);
    d.id = 'voyage-input';
    const f = element('form', d),
      label = element('label', f);
    f.method = 'dialog';
    label.textContent = title;
    label.htmlFor = 'voyage-value';
    const field = element(multi ? 'textarea' : 'input', f);
    field.id = 'voyage-value';
    if (multi) field.rows = 8;
    else field.type = secret ? 'password' : 'text';
    field.autocomplete = 'off';
    field.maxLength = limit;
    field.value = value;
    field.autofocus = true;
    const buttons = element('footer', f);
    const cancel = element('button', buttons);
    cancel.textContent = '取消';
    cancel.type = 'button';
    cancel.onclick = () => d.close();
    const ok = element('button', buttons);
    ok.type = 'submit';
    ok.value = 'ok';
    ok.textContent = '确定';
    d.onclose = () => {
      const result = d.returnValue === 'ok' ? field.value : null;
      d.remove();
      resolve(result);
    };
    d.showModal();
    field.focus();
  });
function pickArchive() {
  return new Promise((resolve, reject) => {
    const picker = element('input', document.body);
    picker.type = 'file';
    picker.accept = 'application/json,.json';
    picker.hidden = true;
    picker.oncancel = () => {
      picker.remove();
      resolve(null);
    };
    picker.onchange = () => {
      const file = picker.files?.[0];
      picker.remove();
      if (!file) return resolve(null);
      if (file.size > archiveLimit) return reject(new Error('文件过大'));
      file.text().then(resolve, reject);
    };
    picker.click();
  });
}
async function backup(data) {
  const file = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const link = element('a', document.body);
  link.href = url;
  link.download = '词屿-' + new Date().toISOString().slice(0, 10) + '.json';
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
async function shareRoom(room) {
  const url = new URL(location.pathname, location.href);
  url.search = new URLSearchParams({ game: 'letters-words2', room }).toString();
  if (navigator.share) {
    try {
      await navigator.share({ title: '词屿 · 同题赛', url: url.href });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  if (globalThis.__ciyuPrivacy) return '请将房号 ' + room + ' 告诉伙伴';
  await navigator.clipboard.writeText(url.href);
  return '已复制邀请链接';
}

// One scrollable native button layer follows the same geometry as the canvas.
// Real controls keep browser focus, keyboard activation and touch inertia.
export function mountVoyage(store, notify) {
  const root = element('main', document.body);
  root.id = 'voyage';
  root.setAttribute(
    'aria-label',
    globalThis.__ciyuPrivacy ? '词屿，适合 12 周岁及以上用户' : '词屿',
  );
  const canvas = element('canvas', root);
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  const controlsArea = element('section', root, 'voyage-controls');
  const scroller = element('div', controlsArea, 'scroll-page');
  const sheet = element('div', scroller, 'scroll-sheet');
  const fixed = element('div', controlsArea);
  const reader = element('div', root, 'voyage-reader');
  reader.setAttribute('role', 'status');

  let layout,
    signature,
    press,
    ticket,
    activeRead,
    competition = false,
    pointer;
  const kit = offlineKit();
  const host = {
    store,
    kit,
    offline: document.documentElement.dataset.offline === 'true',
    sound: webAudio(store),
    ask: input,
    backup,
    pickArchive,
    shareRoom,
    development: globalThis.SmallGamesDev?.isEnabled() === true,
    privacy: globalThis.__ciyuPrivacy,
    gameSound: () => byId('sound-button').getAttribute('aria-pressed') === 'true',
    toggleSound: () => byId('sound-button').click(),
    ads: () =>
      globalThis.__ciyuPrivacy?.allowed === false ? undefined : globalThis.SmallGamesRewardAds,
    online: () =>
      globalThis.__ciyuPrivacy?.allowed === false
        ? undefined
        : globalThis.SmallGamesServices?.services,
    hasFriend: () => !byId('friend-button').hidden,
    classicLabel: () => byId('focus-button').textContent,
    legacy: (id) => byId(id).click(),
    changed: () => {
      notify();
      syncBack();
    },
    invalidate: paint,
    reduced: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    vibrate: () => navigator.vibrate?.(12),
    catalog: readShelf,
    read: (book) => {
      activeRead = new AbortController();
      return downloadBook(book, activeRead.signal);
    },
    cancelRead: () => activeRead?.abort(),
    voiceKeys: () => store.voiceKeys(),
    async cacheInfo() {
      const info = await store.info();
      if (kit) info.kit = await kit.status().catch(() => undefined);
      try {
        const keys = await cachedBooks();
        info.books = keys.length
          ? [atlas, ...catalogWithSenior(await readCatalog())].filter((b) => keys.includes(b.id))
          : [];
      } catch {
        info.books = [];
      }
      return info;
    },
    async clearCache(id) {
      await clearBooks(id);
      if (!id) await store.clearSound();
    },
  };
  const a = new Voyage(host);
  // One browser entry guards the live view stack. Keep filters, note text
  // and room credentials out of the URL and browser history.
  const topLevel = window === window.top;
  let unwinding = false;
  function syncBack() {
    if (!topLevel || unwinding) return;
    try {
      if (a.page !== 'home' && !history.state?.ciyuRoute) {
        history.pushState({ ciyuRoute: true }, '');
      } else if (a.page === 'home' && history.state?.ciyuRoute) {
        unwinding = true;
        history.back();
      }
    } catch {
      /* Some embedded browsers disable the History API. */
    }
  }
  if (topLevel)
    window.addEventListener('popstate', () => {
      if (!unwinding && !history.state?.ciyuRoute && a.active() && !a.competition) {
        const modal = document.querySelector('dialog[open]');
        if (modal) {
          const close = modal.querySelector('[data-close],.policy-back,.policy-link:last-child');
          if (close) close.click();
          else if (modal.id === 'voyage-input') modal.close();
        } else if (document.body.classList.contains('is-playing')) byId('pause-button').click();
        else a.back();
      }
      unwinding = false;
      syncBack();
    });
  Promise.resolve(globalThis.__ciyuIdentityReady)
    .then(() => globalThis.SmallGamesServices?.ready)
    .then((info) => {
      if (a.live) {
        if (info?.game === 'letters-words2' && info.capabilities) a.club.info = info;
        a.club.resumeOrder();
        if (a.club.available && !a.club.pending) {
          if (['community', 'people', 'mail', 'rooms'].includes(a.page)) a.club.refresh();
          else if (a.page === 'rank') a.club.rank(a.club.board);
        }
        a.paint();
      }
    })
    .catch(() => {});
  a.club.invite = invitation(Object.fromEntries(new URLSearchParams(location.search)));
  if (a.club.invite) {
    const invited = a.club.invite;
    // Keep a pending invite reloadable, but don't let an old URL hijack a later match.
    a.club.consumeLink = () => {
      const url = new URL(location.href);
      if (
        url.searchParams.get('game') !== 'letters-words2' ||
        url.searchParams.get('room') !== invited
      )
        return;
      url.searchParams.delete('game');
      url.searchParams.delete('room');
      try {
        history.replaceState(history.state, '', url);
      } catch {
        /* Some embedded hosts own navigation. */
      }
    };
  }
  const legacyParent = document.querySelector('.home-screen');
  const parked = element('div', legacyParent);
  parked.hidden = true;
  function controls(w, h) {
    const { hits, start, limit, max } = layout;
    if (a.page === 'prefs') {
      controlsArea.id = 'settings-dialog';
      controlsArea.setAttribute('aria-label', '设置');
    } else {
      controlsArea.removeAttribute('id');
      controlsArea.removeAttribute('aria-label');
    }
    const size = Math.max(0, limit - start);
    const key = [
      a.revision,
      w,
      h,
      start,
      limit,
      max,
      ...hits.map((t) =>
        [t.id, t.x, t.y + (t.fixed ? 0 : a.scroll), t.w, t.h, t.fixed, t.pressed].join('|'),
      ),
    ].join('\n');
    if (key !== signature) {
      signature = key;
      const focus = document.activeElement?.dataset?.voyage;
      for (const el of root.querySelectorAll('button[id]')) {
        delete el.dataset.voyage;
        parked.append(el);
      }
      fixed.replaceChildren();
      sheet.replaceChildren();
      scroller.style.top = start + 'px';
      scroller.style.height = size + 'px';
      sheet.style.height = size + max + 'px';
      for (const [i, t] of hits.entries()) {
        const parent = t.fixed ? fixed : sheet;
        let b;
        if (
          t.legacy &&
          (a.page === 'home' || (a.page === 'prefs' && t.legacy === 'sound-button'))
        ) {
          b = byId(t.legacy);
          parent.append(b);
        } else {
          b = element('button', parent);
          b.type = 'button';
          b.addEventListener('click', () => {
            const hit = layout.hits[i];
            if (hit && t.id === hit.id && !competition) hit.action();
          });
        }
        b.classList.add('voyage-key');
        if (a.page === 'prefs' && t.id === '返回') b.dataset.close = '';
        if (t.pressed !== undefined) b.setAttribute('aria-pressed', String(t.pressed));
        b.dataset.voyage = t.id;
        b.setAttribute('aria-label', t.id);
        const y = t.y + (t.fixed ? 0 : a.scroll - start);
        Object.assign(b.style, {
          left: t.x + 'px',
          top: y + 'px',
          width: t.w + 'px',
          height: t.h + 'px',
        });
        if (focus === t.id) b.focus({ preventScroll: true });
      }
    }
    if (Math.abs(scroller.scrollTop - a.scroll) > 0.7) scroller.scrollTop = a.scroll;
    const status =
      a.wait ||
      a.toast ||
      (a.page === 'confirm' && a.confirming.label + '。' + a.confirming.detail) ||
      (a.page === 'catch' && spokenCard(a.caught?.entry)) ||
      (a.page === 'detail' && spokenCard(a.entry)) ||
      (a.page === 'practice' && spokenCard(a.run?.result?.entry)) ||
      layout.spoken ||
      '';
    if (reader.textContent !== status) reader.textContent = status;
  }
  function paint() {
    if (!a.live || a.hidden || competition || document.body.classList.contains('is-playing'))
      return;
    const w = root.clientWidth,
      h = root.clientHeight;
    if (!w || !h) return;
    const density = Math.min(3, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * density) || canvas.height !== Math.round(h * density)) {
      canvas.width = Math.round(w * density);
      canvas.height = Math.round(h * density);
    }
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    const css = getComputedStyle(root);
    root.dataset.page = a.page;
    const area = headerArea({
      tap: globalThis.tap,
      platform: globalThis.SmallGamesPublishingConfig?.platform,
      cssTop: parseFloat(css.getPropertyValue('--top')) || 0,
      box: root.getBoundingClientRect(),
      width: innerWidth,
      height: innerHeight,
    });
    if (globalThis.SmallGamesPublishingConfig?.platform === 'taptap-h5') {
      document.documentElement.classList.add('ciyu-tap');
      document.documentElement.style.setProperty('--ciyu-top', area.top + 'px');
      document.documentElement.style.setProperty('--ciyu-corner', area.right + 'px');
    }
    layout = a.draw(ctx, {
      w,
      h,
      top: area.top,
      corner: area.right,
      bottom: Math.max(2, parseFloat(css.getPropertyValue('--foot')) || 0),

      press,
    });
    controls(w, h);
    if (layout.animated && !ticket)
      ticket = requestAnimationFrame(() => {
        ticket = null;
        paint();
      });
  }
  function sync() {
    competition = !!a.competition;
    root.hidden = competition;
    if (!competition) paint();
  }
  a.sync = sync;
  a.active = () => a.page !== 'home';
  document.body.classList.add('has-voyage');
  const onscroll = () => {
    if (Math.abs(a.scroll - scroller.scrollTop) < 0.7) return;
    press = null;
    a.scroll = scroller.scrollTop;
    paint();
  };
  scroller.addEventListener('scroll', onscroll, { passive: true });
  root.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button) return;
    const rect = root.getBoundingClientRect();
    press = { x: e.clientX - rect.x, y: e.clientY - rect.y };
    pointer = {
      id: e.pointerId,
      y: e.clientY,
      scroll: a.scroll,
      canDrag: e.pointerType === 'mouse' && scroller.contains(e.target),
    };
    paint();
  });
  root.addEventListener('pointermove', (e) => {
    if (pointer?.id !== e.pointerId || !pointer.canDrag) return;
    if (Math.abs(e.clientY - pointer.y) < 6 && !pointer.dragging) return;
    if (!pointer.dragging) {
      pointer.dragging = true;
      scroller.setPointerCapture(e.pointerId);
    }
    press = null;
    scroller.scrollTop = pointer.scroll + pointer.y - e.clientY;
    onscroll();
  });
  const release = () => {
    if (pointer) {
      pointer = press = null;
      paint();
    }
  };
  for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, release);
  document.addEventListener('keydown', (e) => {
    if (
      root.hidden ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      document.querySelector('dialog[open]') ||
      document.body.classList.contains('is-playing')
    )
      return;
    if (e.key === 'Escape' && a.active()) {
      e.preventDefault();
      a.back();
      return;
    }
    if (a.page !== 'practice' || !spelling.includes(a.run.type) || a.run.result) return;
    const key =
      e.key === 'Backspace'
        ? 'undo'
        : e.key === 'Enter'
          ? 'submit'
          : /^[A-Za-z .?!'\-]$/.test(e.key)
            ? e.key
            : null;
    if (key) {
      e.preventDefault();
      a.enter(key);
    }
  });
  new ResizeObserver(paint).observe(root);
  window.addEventListener('resize', paint);
  window.addEventListener('load', paint);
  new MutationObserver(paint).observe(byId('friend-button'), {
    attributes: true,
    attributeFilter: ['hidden'],
  });
  new MutationObserver(sync).observe(document.body, {
    attributes: true,
    attributeFilter: ['class'],
  });
  window.addEventListener('competition-visibility', (e) => {
    a.competition = !!e.detail?.open;
    sync();
  });
  window.addEventListener('smallgames-rewards-ready', paint);
  document.addEventListener('visibilitychange', () => (document.hidden ? a.hide() : a.show()));
  window.addEventListener('pagehide', () => a.hide());
  window.addEventListener('pageshow', () => a.show());
  byId('voyage-guide').onclick = () => {
    closeScreens();
    a.go('handbook');
  };
  byId('voyage-library').onclick = () => {
    closeScreens();
    a.library();
  };
  byId('voyage-learn').onclick = () => {
    closeScreens();
    a.tab('learn');
  };
  sync();
  if (a.club.invite) a.go('invite');
  host.privacy?.mount();
  return a;
}
