// The Cocos viewport and its input targets use the same safe rectangle.
// Reading computed CSS requires a layout pass, so cache it until a resize.
(() => {
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText =
    'position:fixed;opacity:0;pointer-events:none;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  let value;
  const invalidate = () => {
    value = undefined;
  };
  window.addEventListener('resize', invalidate);
  window.visualViewport?.addEventListener('resize', invalidate);
  globalThis.__clubInsets = () => {
    if (!value && document.body) {
      if (!probe.isConnected) document.body.appendChild(probe);
      const p = getComputedStyle(probe);
      value = {
        left: parseFloat(p.paddingLeft) || 0,
        right: parseFloat(p.paddingRight) || 0,
        top: globalThis.SmallGamesTapViewport?.top ?? (parseFloat(p.paddingTop) || 0),
        bottom: parseFloat(p.paddingBottom) || 0,
      };
    }
    return value;
  };
})();
