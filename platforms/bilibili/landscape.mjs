// IDE 2.0.11 positions the menu 10px from the landscape right edge, but the
// API can return the previous portrait right edge. Never adjust physical hosts.
export function alignSimulatorMenu(sdk) {
  const getMenu = sdk.getMenuButtonBoundingClientRect;
  if (typeof getMenu !== 'function') return;
  const info = sdk.getSystemInfoSync();
  if (info.platform !== 'devtools' || info.windowWidth <= info.windowHeight) return;
  try {
    sdk.getMenuButtonBoundingClientRect = function () {
      const rect = getMenu.call(sdk);
      const { windowWidth: w, windowHeight: h } = sdk.getSystemInfoSync();
      if (w <= h || rect?.right !== h - 10 || rect.left !== rect.right - rect.width) return rect;
      return { ...rect, left: rect.left + w - h, right: rect.right + w - h };
    };
  } catch {
    // Read-only APIs keep their original geometry.
  }
}
