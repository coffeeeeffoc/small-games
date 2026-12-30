export function nativeSdk(host) {
  return host.__COMPETITION_CONFIG__?.platform === 'bilibili' ? host.bl : host.wx;
}

// Both visible controls and touch projection use this same Cocos layer.
export function tableBounds(sdk, width, height) {
  const full = { w: width, h: height, dx: 0, dy: 0 };
  if (!sdk) return full;
  let win;
  try {
    win = sdk.getWindowInfo?.() || sdk.getSystemInfoSync?.();
  } catch {
    return full;
  }
  if (!(win?.windowWidth > 0 && win.windowHeight > 0)) return full;
  const { windowWidth, windowHeight } = win;
  const safe = win.safeArea || { left: 0, top: 0, right: windowWidth, bottom: windowHeight };
  let top = safe.top;
  try {
    const bottom = sdk.getMenuButtonBoundingClientRect?.()?.bottom;
    if (bottom > top && bottom < safe.bottom) top = bottom;
  } catch {
    // Older clients may only expose the physical insets.
  }
  if (!(safe.right > safe.left && safe.bottom > top)) return full;
  const sx = width / windowWidth, sy = height / windowHeight;
  return {
    w: (safe.right - safe.left) * sx,
    h: (safe.bottom - top) * sy,
    dx: ((safe.right + safe.left - windowWidth) * sx) / 2,
    dy: ((windowHeight - top - safe.bottom) * sy) / 2,
  };
}
