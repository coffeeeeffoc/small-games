import { clamp } from './content.mjs';

const rad = Math.PI / 180;
// Project gravity instead of subtracting Euler angles. This also handles
// Android's 90 / 270 degree landscape and the CSS-rotated portrait fallback.
export function gravity(beta, gamma, angle) {
  const x = Math.sin(gamma * rad) * Math.cos(beta * rad),
    y = Math.sin(beta * rad),
    z = Math.cos(gamma * rad) * Math.cos(beta * rad);
  const c = Math.cos(angle * rad),
    s = Math.sin(angle * rad);
  return {
    roll: Math.asin(clamp(x * c + y * s, -1, 1)) / rad,
    pitch: Math.atan2(y * c - x * s, z) / rad,
  };
}
function axis(delta, limit) {
  const d = ((delta + 540) % 360) - 180;
  return Math.sign(d) * clamp((Math.abs(d) - 2.2) / (limit - 2.2), 0, 1);
}
export function lean(zero, sample) {
  return {
    steer: axis(sample.roll - zero.roll, 17),
    throttle: axis(zero.pitch - sample.pitch, 19),
  };
}
export function toLocal(rect, x, y, rotated) {
  const u = (x - rect.left) / rect.width,
    v = (y - rect.top) / rect.height;
  return rotated ? { x: v, y: 1 - u } : { x: u, y: v };
}
export function viewport(container, resize, signal) {
  function layout() {
    const w = Math.max(innerWidth, 1),
      h = Math.max(innerHeight, 1),
      rotate = h > w;
    const [width, height] = rotate ? [h, w] : [w, h];
    container.dataset.rotated = String(rotate);
    container.dataset.tablet = String(width / height < 1.67);
    container.style.width = width + 'px';
    container.style.height = height + 'px';
    container.style.setProperty('--u', Math.min(width / 844, height / 390) + 'px');
    resize(width, height);
  }
  window.addEventListener('resize', layout, { signal });
  window.visualViewport?.addEventListener('resize', layout, { signal });
  screen.orientation?.addEventListener('change', layout, { signal });
  layout();
}
export function inputFor(game, preferences, { active, takeOver, notice, changed, signal }) {
  const surface = game.querySelector('#surface');
  const keys = new Set(),
    pointers = new Map();
  const on = (target, event, handler) => target.addEventListener(event, handler, { signal });
  const local = (e) =>
    toLocal(game.getBoundingClientRect(), e.clientX, e.clientY, game.dataset.rotated === 'true');
  const supported = new Set([
    'ArrowLeft',
    'ArrowRight',
    'KeyA',
    'KeyD',
    'KeyS',
    'KeyW',
    'ArrowDown',
    'ArrowUp',
    'Space',
    'KeyJ',
    'KeyK',
    'ShiftLeft',
    'ShiftRight',
  ]);
  const impulses = { jump: false, skill: false };
  const trigger = (id) => {
    if (!active()) return;
    takeOver();
    impulses[id] = true;
  };
  for (const name of Object.keys(impulses)) {
    const button = game.querySelector('#' + name);
    // A long press and a tap have the same takeoff time.
    on(button, 'pointerdown', (e) => {
      if (e.button === 0) {
        e.preventDefault();
        trigger(name);
      }
    });
    on(button, 'click', (e) => {
      if (!e.detail) trigger(name);
    });
  }
  on(window, 'keydown', (e) => {
    if (!active() || !supported.has(e.code) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (!e.repeat) {
      if (e.code === 'Space' || e.code === 'KeyJ') return trigger('jump');
      if (e.code === 'KeyK' || e.code.startsWith('Shift')) return trigger('skill');
      keys.add(e.code);
      takeOver();
    }
  });
  on(window, 'keyup', (e) => keys.delete(e.code));
  on(surface, 'pointerdown', (e) => {
    if (!active() || e.button !== 0) return;
    e.preventDefault();
    const p = local(e);
    surface.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { origin: p, point: p });
    takeOver();
  });
  on(surface, 'pointermove', (e) => {
    const contact = pointers.get(e.pointerId);
    if (contact) contact.point = local(e);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    on(surface, type, (e) => pointers.delete(e.pointerId));
  }

  let pending = false,
    listening = false,
    zero = null,
    last = null,
    sampleTime = 0,
    angle = 0,
    timeout,
    request = 0;
  const tilt = { steer: 0, throttle: 0 };
  const direction = () =>
    (screen.orientation?.angle ?? window.orientation ?? 0) +
    (game.dataset.rotated === 'true' ? 90 : 0);
  function calibrate() {
    zero = null;
    last = null;
    tilt.steer = tilt.throttle = 0;
  }
  function sensor(e) {
    if (!listening || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
    const orientation = direction();
    if (angle !== orientation) {
      angle = orientation;
      calibrate();
    }
    last = gravity(e.beta, e.gamma, angle);
    sampleTime = performance.now();
    if (!zero) {
      zero = last;
      clearTimeout(timeout);
      if (pending) {
        pending = false;
        preferences.tilt = true;
        changed();
        notice('已校准 · 左右倾斜转向');
      }
    }
  }
  function stop(message) {
    request++;
    clearTimeout(timeout);
    window.removeEventListener('deviceorientation', sensor);
    pending = listening = false;
    calibrate();
    if (message) {
      preferences.tilt = false;
      changed();
      notice(message);
    }
  }
  async function enable() {
    if (pending || listening) return;
    const current = ++request;
    pending = true;
    try {
      const D = window.DeviceOrientationEvent;
      if (!D || !window.isSecureContext) return stop('体感需支持传感器的安全页面，仍可拖动');
      const granted =
        typeof D.requestPermission === 'function' ? await D.requestPermission() : 'granted';
      if (request !== current || signal.aborted) return;
      if (granted !== 'granted') return stop('未取得体感权限，可直接拖动');
      listening = true;
      calibrate();
      window.addEventListener('deviceorientation', sensor, { signal });
      timeout = setTimeout(() => {
        if (pending) stop('未收到体感数据，可直接拖动');
      }, 2500);
    } catch {
      if (current === request) stop('无法使用体感，可直接拖动');
    }
  }
  function reset() {
    keys.clear();
    impulses.jump = impulses.skill = false;
    for (const id of pointers.keys())
      if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
    pointers.clear();
    tilt.steer = tilt.throttle = 0;
  }
  on(window, 'blur', reset);
  signal.addEventListener(
    'abort',
    () => {
      stop();
      reset();
    },
    { once: true },
  );
  const pressed = (...codes) => Number(codes.some((code) => keys.has(code)));
  function read(dt) {
    const valid =
      listening && zero && performance.now() - sampleTime < 480 && direction() === angle;
    const goal = valid ? lean(zero, last) : { steer: 0, throttle: 0 };
    const amount = 1 - Math.exp(-dt * 14);
    tilt.steer += (goal.steer - tilt.steer) * amount;
    tilt.throttle += (goal.throttle - tilt.throttle) * amount;
    let steer = tilt.steer,
      throttle = preferences.throttleTilt ? tilt.throttle : 0;
    if (pointers.size) {
      let turn = 0,
        turning = false,
        gas = 0;
      for (const { origin, point } of pointers.values()) {
        const dx = point.x - origin.x,
          dy = origin.y - point.y;
        if (Math.abs(dy) > 0.045) gas = clamp(dy * 5, -1, 1);
        // A vertical swipe can brake without also turning. A second finger
        // has its own origin, and cancelling either finger cannot latch a key.
        if (Math.abs(dx) > 0.018) {
          turn += clamp(dx * 8, -1, 1);
          turning = true;
        } else if (Math.abs(dy) < 0.045 && (origin.x < 0.39 || origin.x > 0.61)) {
          turn += origin.x < 0.39 ? -1 : 1;
          turning = true;
        }
      }
      if (turning) steer = clamp(turn, -1, 1);
      if (gas) throttle = gas;
    }
    if (keys.size) {
      steer = pressed('ArrowRight', 'KeyD') - pressed('ArrowLeft', 'KeyA') || steer;
      throttle = pressed('ArrowUp', 'KeyW') - pressed('ArrowDown', 'KeyS') || throttle;
    }
    const command = { steer: clamp(steer * preferences.sensitivity, -1, 1), throttle, ...impulses };
    impulses.jump = impulses.skill = false;
    return command;
  }
  return {
    read,
    reset,
    calibrate,
    enable,
    stop,
    get ready() {
      return listening && !pending;
    },
    get pending() {
      return pending;
    },
  };
}
