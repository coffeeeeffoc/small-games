// TapTap supplies viewport CSS pixels. Its CSS top inset may already include
// the capsule. Only reserve the part of the header it actually overlaps.
export function headerArea({ tap, platform, cssTop, box, width, height }) {
  const normal = { top: Math.max(7, cssTop), right: 0 };
  if (platform !== 'taptap-h5' || width > height) return normal;
  let menu, info;
  try {
    menu = tap?.getMenuButtonBoundingClientRect?.();
  } catch {}
  try {
    info = tap?.getWindowInfo?.() || tap?.getSystemInfoSync?.();
  } catch {}
  const valid = (n) => Number.isFinite(n) && n >= 0;
  const system = Math.max(
    ...[0, info?.statusBarHeight, info?.safeArea?.top].filter((n) => valid(n) && n < height / 3),
  );
  const left = menu?.left,
    top = menu?.top,
    bottom = menu?.bottom ?? top + menu?.height;
  const known =
    valid(left) &&
    left > width * 0.45 &&
    left < width &&
    valid(top) &&
    valid(bottom) &&
    bottom > top &&
    bottom < height / 3;
  if (!known) {
    // Without geometry, keep the complete CSS safety margin. Hosts without
    // env() still need a clear corner on older Android WebViews.
    return {
      top: Math.max(normal.top, system),
      right: cssTop > system + 24 ? 0 : Math.max(0, box.right - (width - 102)),
    };
  }
  const merged = cssTop >= bottom - 1 && cssTop <= bottom + 12;
  const real = merged ? system || top : Math.max(system, cssTop) || top;
  const y = Math.max(7, real - box.top);
  const right =
    bottom > box.top + y && top < box.top + y + 48 ? Math.max(0, box.right - left + 6) : 0;
  return { top: y, right };
}
