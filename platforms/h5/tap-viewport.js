// Loaded by the TapTap H5 packager only. Coordinates here are viewport CSS pixels.
// TapTap combines the system cutout and the *local* menu in safe-area-inset-top.
(function () {
  'use strict';
  const root = document.documentElement;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding-top:env(safe-area-inset-top,0px)';
  let geometry, signature, bound, observer;
  const call = (sdk, key) => {
    try {
      return sdk && typeof sdk[key] === 'function' ? sdk[key]() : null;
    } catch {
      return null;
    }
  };
  const pixels = (n) => (Number.isFinite(n) && n > 0 ? n : 0);
  function measure() {
    const sdk = window.tap;
    if (!sdk && !/\bTapTap\b/i.test(navigator.userAgent)) return;
    const width = innerWidth,
      height = innerHeight;
    if (!(width > 0 && height > 0)) return;
    if (!probe.isConnected) {
      root.appendChild(probe);
      if (typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(refresh);
        observer.observe(probe, { box: 'border-box' });
      }
    }
    if (sdk && sdk !== bound) {
      bound = sdk;
      try {
        if (sdk.onWindowResize) sdk.onWindowResize(refresh);
      } catch {
        /* DOM events still work. */
      }
    }
    const info =
      call(sdk, 'getWindowInfo') ||
      call(sdk, 'getWindowInfoSync') ||
      call(sdk, 'getSystemInfoSync') ||
      {};
    const same =
      (!info.windowWidth || Math.abs(info.windowWidth - width) < 2) &&
      (!info.windowHeight || Math.abs(info.windowHeight - height) < 2);
    if (!same && window.parent !== window) return;
    const box = same && call(sdk, 'getMenuButtonBoundingClientRect');
    const raw = box && {
      left: box.left,
      top: box.top,
      right: Number.isFinite(box.right) ? box.right : box.left + box.width,
      bottom: Number.isFinite(box.bottom) ? box.bottom : box.top + box.height,
    };
    const portrait = height >= width;
    const css = pixels(parseFloat(getComputedStyle(probe).paddingTop));
    const valid =
      raw &&
      Number.isFinite(raw.top) &&
      raw.top >= 0 &&
      Number.isFinite(raw.bottom) &&
      raw.bottom - raw.top >= 12 &&
      raw.bottom <= Math.min(160, height / 2);
    const measured =
      valid &&
      Number.isFinite(raw.left) &&
      raw.left >= 0 &&
      Number.isFinite(raw.right) &&
      raw.right - raw.left >= 24 &&
      raw.right <= width &&
      raw.right - raw.left <= width / 2;
    // Older WebViews sometimes expose just an ad bridge, or only the vertical coordinates.
    const status = same && portrait ? pixels(info.statusBarHeight) : 0;
    const bottom = valid
      ? raw.bottom
      : Math.min(
          height / 2,
          Math.max(portrait ? 68 : 56, css <= 132 ? css : 0, status < 70 ? status + 38 : 0),
        );
    const menu = {
      left: measured ? raw.left : Math.max(width / 2, width - 108),
      right: measured ? raw.right : width,
      top: valid ? raw.top : Math.max(0, bottom - 36),
      bottom,
    };
    // A smaller CSS inset can be a genuine cutout. Never subtract two unrelated insets.
    const merged = valid
      ? css >= bottom - 2 && css <= bottom + 16
      : css >= (portrait ? 64 : 44) && css <= bottom + 16;
    const system =
      portrait && same
        ? Math.max(
            ...[status, info.safeArea && info.safeArea.top]
              .map(pixels)
              .filter((n) => n <= menu.top + 1),
            0,
          )
        : 0;
    // The gap above a floating menu is not itself a hardware inset.
    const top = merged ? system : Math.max(css, system);
    return { width, height, top, menu };
  }
  // SHOW_ALL uses a centred letterboxed viewport. Do not apply devicePixelRatio again.
  function project(w, h, scale, x, y) {
    if (!geometry) return;
    const { width, height, top, menu } = geometry;
    const s = scale || Math.min(width / w, height / h);
    const ox = x === undefined ? (width - w * s) / 2 : x,
      oy = y === undefined ? (height - h * s) / 2 : y;
    const local = {
      left: (menu.left - ox) / s,
      right: (menu.right - ox) / s,
      top: (menu.top - oy) / s,
      bottom: (menu.bottom - oy) / s,
    };
    const gap = 6 / s;
    return {
      top: Math.max(0, (top - oy) / s),
      menu: local,
      rightAt(right, y, h) {
        return local.right + gap > 0 &&
          y < local.bottom + gap &&
          y + h > local.top - gap &&
          right > local.left - gap
          ? Math.min(right, local.left - gap)
          : right;
      },
      below(x, y, w, h) {
        return x < local.right + gap &&
          x + w > local.left - gap &&
          y < local.bottom + gap &&
          y + h > local.top - gap
          ? local.bottom + gap
          : y;
      },
    };
  }
  function update() {
    const next = measure();
    // A hidden or rotating WebView can briefly report zero dimensions. Retain the
    // last complete measurement, including its projection, until both axes return.
    if (!next) return false;
    const key = JSON.stringify(next);
    if (signature === key) return false;
    signature = key;
    geometry = next;
    const { width, top, menu } = next;
    root.setAttribute('data-tap-viewport', '');
    for (const [name, n] of Object.entries({
      '--tap-top': top,
      '--safe-top': top,
      '--tap-menu-right': width - menu.left + 6,
      '--tap-menu-bottom': menu.bottom + 6,
    }))
      root.style.setProperty(name, n + 'px');
    window.SmallGamesTapViewport = { top, menu, project };
    return true;
  }
  function refresh() {
    if (update()) window.dispatchEvent(new Event('resize'));
  }
  addEventListener('resize', update, true);
  for (const type of ['pageshow', 'orientationchange', 'focus', 'load'])
    addEventListener(type, refresh);
  document.addEventListener('DOMContentLoaded', refresh);
  document.addEventListener('visibilitychange', refresh);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', refresh);
  update();
})();
