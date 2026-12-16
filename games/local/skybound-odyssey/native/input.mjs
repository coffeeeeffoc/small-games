import { clamp } from '../src/content.mjs';
import { lean } from '../src/controls.mjs';
import { pick } from '../src/ui/painting.mjs';
import { now } from './surface.mjs';

export function inputs(sdk, { layout, hot, press, hold, isPlay, prefs, takeOver, notify }) {
  const tracks = new Map(),
    dispose = [];
  let jump = false,
    skill = false,
    origin,
    sample,
    timestamp = 0,
    enabled = false;
  function on(name, fn) {
    sdk['on' + name]?.(fn);
    dispose.push(() => sdk['off' + name]?.(fn));
  }
  function point(t) {
    const { rotated, height } = layout();
    const x = t.clientX ?? t.x,
      y = t.clientY ?? t.y;
    return rotated ? { x: y, y: height - x } : { x, y };
  }
  on('TouchStart', (e) => {
    for (const touch of e.changedTouches ?? e.touches) {
      const id = touch.identifier ?? 0,
        pos = point(touch);
      const button = pick(hot(), pos.x, pos.y);
      if (!button && isPlay()) takeOver();
      if (button?.id === 'jump') jump = true;
      if (button?.id === 'skill') skill = true;
      tracks.set(id, { start: pos, pos, key: button?.id });
      if (button) hold(button.id);
    }
  });
  on('TouchMove', (e) => {
    for (const t of e.changedTouches ?? e.touches) {
      const track = tracks.get(t.identifier ?? 0);
      if (track) track.pos = point(t);
    }
  });
  on('TouchEnd', (e) => {
    for (const touch of e.changedTouches) {
      const id = touch.identifier ?? 0,
        track = tracks.get(id),
        pos = point(touch);
      tracks.delete(id);
      const button = pick(hot(), pos.x, pos.y);
      if (button && track?.key === button.id) {
        if (button.id !== 'jump' && button.id !== 'skill') press(button);
      }
    }
    hold('');
  });
  const reset = () => {
    jump = skill = false;
    tracks.clear();
    hold('');
  };
  on('TouchCancel', (e) => {
    if (!e.changedTouches?.length) return reset();
    for (const t of e.changedTouches) tracks.delete(t.identifier ?? 0);
    hold('');
  });
  on('AccelerometerChange', (v) => {
    if (!enabled) return;
    const sideways = layout().rotated;
    const roll = (Math.asin(clamp(sideways ? -v.y : v.x, -1, 1)) * 180) / Math.PI;
    const pitch = (Math.atan2(sideways ? v.x : v.y, -v.z) * 180) / Math.PI;
    if (Number.isFinite(roll + pitch)) {
      sample = { roll, pitch };
      origin ??= sample;
      timestamp = now();
    }
  });
  function calibrate() {
    origin = undefined;
    notify('自然横握，保持当前角度');
  }
  function motion(value) {
    if (!value) {
      if (enabled) sdk.stopAccelerometer?.({});
      enabled = false;
      return true;
    }
    if (!sdk.startAccelerometer || !sdk.onAccelerometerChange) {
      notify('此设备不支持体感，仍可拖动');
      return false;
    }
    enabled = true;
    origin = sample = undefined;
    sdk.startAccelerometer({
      interval: 'game',
      fail() {
        enabled = false;
        prefs.tilt = false;
        notify('未能启动体感，请拖动滑行');
      },
    });
    return true;
  }
  function read() {
    const { width, height } = layout();
    const gravity =
      enabled && sample && origin && now() - timestamp < 500 ? lean(origin, sample) : null;
    let steer = gravity?.steer || 0,
      throttle = prefs.throttleTilt ? gravity?.throttle || 0 : 0;
    for (const { key, pos, start } of tracks.values()) {
      if (key) continue;
      const x = start.x / width,
        dx = (pos.x - start.x) / width,
        dy = (start.y - pos.y) / height;
      if (Math.abs(dy) > 0.045) throttle = clamp(5 * dy, -1, 1);
      if (Math.abs(dx) > 0.018) steer = clamp(8 * dx, -1, 1);
      else if (Math.abs(dy) < 0.045 && (x < 0.39 || x > 0.61)) steer = x < 0.39 ? -1 : 1;
    }
    const command = { steer: clamp(steer * prefs.sensitivity, -1, 1), throttle, jump, skill };
    jump = skill = false;
    return command;
  }
  return {
    motion,
    calibrate,
    read,
    reset,
    dispose() {
      motion(false);
      for (const fn of dispose) fn();
    },
  };
}
