import { clamp, wrap } from './trail.mjs';
const len = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const inside = (p, x, y) => x >= p.x && y >= p.y && x <= p.x + p.w && y <= p.y + p.h;

export const pad = (height) => ({ x: 82, y: height - 80, radius: 56, travel: 33 });
function steer(j, x, y) {
  let dx = x - j.cx,
    dy = y - j.cy;
  const distance = Math.hypot(dx, dy);
  // Keep a small centre for a resting thumb. Ease into full speed and
  // suppress vertical drift on a horizontal push (and vice versa).
  const dead = j.onPad ? 6 : 3;
  const magnitude = clamp((distance - dead) / (j.travel - dead), 0, 1);
  if (Math.abs(dy) < Math.abs(dx) * 0.16) dy = 0;
  if (Math.abs(dx) < Math.abs(dy) * 0.16) dx = 0;
  const k = magnitude / (Math.hypot(dx, dy) || 1);
  j.dx = dx * k;
  j.dy = dy * k;
}

export class Controls {
  constructor(a) {
    this.a = a;
    this.keys = new Set();
    this.pointers = new Map();
  }
  reset() {
    this.keys.clear();
    this.tap = null;
    if (this.a.session) this.a.session.barrier = null;
    this.pointers.clear();
    this.joy = null;
    this.hide = false;
    this.pinch = null;
    this.a.pressed = '';
    this.a.dirty();
  }
  hit(x, y) {
    const items = this.a.u.items;
    for (let i = items.length - 1; i >= 0; i--) if (inside(items[i], x, y)) return items[i];
  }
  trigger(id) {
    const b = this.a.u.items.find((row) => row.id === id);
    if (!b || b.disabled || this.a.waiting || this.a.rooms.changing || this.a.disposed) return;
    const a = this.a;
    a.sound.wake();
    if (!['timeline', 'tip-dismiss'].includes(id)) a.sound.play('tap', 0.16);
    if (a.tip && id !== 'tip-dismiss') a.dismiss();
    b.fn();
    a.dirty();
  }
  down(id, x, y, source = 'touch') {
    const a = this.a;
    if (a.waiting || a.hidden || this.pointers.has(id)) return;
    a.sound.wake();
    const hit = this.hit(x, y),
      p = { x, y, startX: x, startY: y, view: a.view };
    const base = pad(a.size.h);
    const onPad = len(p, base) <= base.radius;
    // Projected scene objects can move behind the HUD. Only a tap on
    // their exposed area should inspect them; dragging still walks.
    const object =
      a.playing &&
      !a.modal &&
      !a.session.fixed &&
      (hit?.id === 'case-item' || hit?.id.startsWith('item-')) &&
      (onPad || (source !== 'mouse' && !this.joy));
    if (hit?.id === 'pan') {
      p.look = p.pan = true;
      a.pressed = 'pan';
      a.dirty();
    } else if (hit && !object) {
      if (hit.disabled) return;
      p.hit = hit.id;
      if (hit.id === 'hide') this.hide = true;
      if (hit.id === 'timeline') {
        p.track = hit;
        a.command('scrub', Math.round(clamp((x - hit.x) / hit.w, 0, 1) * 100));
      }
      a.pressed = hit.id;
      a.dirty();
    } else if (a.screen === 'map' && !a.modal && a.view.transform) {
      const t = a.view.transform;
      if (x < t.x || x > t.x + t.w || y < t.y || y > t.y + t.h) return;
      p.map = t;
    } else if (a.playing && !a.modal) {
      if (a.session.run.paper || a.session.run.def.mode === 'duel') return;
      this.tap = null;
      const owner = this.joy;
      const other = [...this.pointers.values()].find((q) => q.look && !q.pan);
      const pinch = !onPad && owner && !owner.onPad && !owner.dx && !owner.dy && !other;
      if (this.pinch) return;
      if (pinch || (other && (owner || a.session.fixed || !onPad))) {
        // A two-finger zoom begun at rest owns both contacts until release.
        // A thumb already walking keeps control when a look finger arrives.
        const q = pinch ? owner : other;
        if (pinch) this.joy = null;
        q.stick = false;
        q.look = p.look = true;
        this.pinch = { a: p, b: q, len: Math.max(6, len(p, q)), zoom: a.session.run.cam.zoom };
      } else if (!owner && !a.session.fixed && (source !== 'mouse' || onPad)) {
        p.stick = true;
        if (object && !onPad) p.item = hit.id;
        p.onPad = onPad;
        p.travel = base.travel;
        p.cx = onPad ? base.x : x;
        p.cy = onPad ? base.y : y;
        p.began = a.clock;
        this.joy = p;
        steer(p, x, y);
      } else p.look = true;
      a.dirty();
    } else return;
    this.pointers.set(id, p);
  }
  move(id, x, y) {
    const p = this.pointers.get(id);
    if (!p || p.view !== this.a.view) return;
    const dx = x - p.x,
      dy = y - p.y;
    p.x = x;
    p.y = y;
    if (p.map) {
      const t = p.map;
      this.a.view.center = {
        x: clamp(t.center.x - (x - p.startX) / t.k, -800, 100),
        z: clamp(t.center.z - (y - p.startY) / t.k, -840, 625),
      };
      this.a.dirty();
      return;
    }
    if (p.track) {
      const t = p.track,
        v = Math.round(clamp((x - t.x) / t.w, 0, 1) * 100);
      if (v !== p.last) {
        p.last = v;
        this.a.command('scrub', v);
      }
      return;
    }
    if (p.hit === 'turn-token' || p.hit === 'hide') return;
    if (p.hit) {
      if (this.hit(x, y)?.id !== p.hit) {
        p.hit = '';
        this.a.pressed = '';
        this.a.dirty();
      }
    } else if (p.stick && p === this.joy) {
      if (p.item && Math.hypot(x - p.cx, y - p.cy) > 5) p.item = null;
      steer(p, x, y);
    } else if (p.look) {
      const pinch = this.pinch;
      if (pinch && (p === pinch.a || p === pinch.b))
        this.a.zoom((pinch.zoom * len(pinch.a, pinch.b)) / pinch.len);
      else if (!p.pan) this.turn(dx, dy);
    }
  }
  up(id, x, y, cancel = false) {
    const p = this.pointers.get(id);
    if (!p) return;
    const a = this.a;
    this.pointers.delete(id);
    if (p.map && !cancel && p.view === a.view && Math.hypot(x - p.startX, y - p.startY) < 6) {
      p.map.select?.(x, y);
    }
    if (p === this.joy) {
      // A tap can start and finish between two renders. Show its location
      // briefly without applying another frame of movement.
      if (!cancel && !p.onPad && a.clock - p.began < 0.16 && !p.dx && !p.dy)
        this.tap = { cx: p.cx, cy: p.cy, dx: 0, dy: 0, until: a.clock + 0.16 };
      this.joy = null;
      a.dirty();
      if (!cancel && p.item && p.view === a.view && this.hit(x, y)?.id === p.item) {
        this.tap = null;
        this.trigger(p.item);
      }
    }
    if (p.pan) {
      a.pressed = '';
      if (!cancel && Math.hypot(x - p.startX, y - p.startY) < 4) this.trigger('pan');
    }
    if (p === this.pinch?.a || p === this.pinch?.b) this.pinch = null;
    if (p.hit === 'hide') this.hide = false;
    if (p.hit === 'turn-token' && !cancel && p.view === a.view) {
      a.pressed = '';
      this.trigger(p.hit);
      return;
    }
    if (p.hit) {
      a.pressed = '';
      a.dirty();
      if (!cancel && p.view === a.view && this.hit(x, y)?.id === p.hit) this.trigger(p.hit);
    }
  }
  turn(dx, dy) {
    const a = this.a;
    if (
      !a.playing ||
      a.modal ||
      a.session.run.paper ||
      a.session.run.def.mode === 'duel' ||
      (a.session.mode === 'detect' && a.session.run.phase === 1)
    )
      return;
    const cam = a.session.run.cam;
    const k = (0.0048 * a.settings.sensitivity) / cam.zoom;
    cam.yaw = wrap(cam.yaw + dx * k);
    cam.pitch = clamp(cam.pitch - dy * k, -0.77, 1.18);
  }
  key(name, down, repeat = false) {
    const a = this.a;
    if (!down) {
      this.keys.delete(name);
      return;
    }
    if (repeat || a.waiting || a.rooms.changing) return;
    a.sound.wake();
    if (name === 'Escape' || name === 'KeyP') return a.back();
    if (a.modal) {
      if (name === 'Enter') this.trigger('confirm');
      return;
    }
    if (!a.playing) return;
    if (['Space', 'Enter', 'KeyF'].includes(name)) return a.act();
    if (name === 'KeyE') return a.act();
    if (name === 'KeyM' && a.session.run.def.mode !== 'duel' && !a.session.run.paper)
      return a.open('map');
    if (/^Digit[1-4]$/.test(name)) {
      const index = Number(name.slice(-1)) - 1,
        g = a.session.run;
      if (g.def.mode === 'detect' && g.phase === 1 && index < 2) return a.command('pick', index);
      return this.trigger('pick-' + index);
    }
    if (name === 'KeyR') return this.trigger('replay');
    if (name === 'KeyG') return this.trigger('modes');
    this.keys.add(name);
  }
  input(dt) {
    // The view handle doubles as a rate control near the right screen
    // edge, where there is little room for a long outward drag.
    for (const p of this.pointers.values()) {
      if (!p.pan) continue;
      const rate = (n) => Math.sign(n) * clamp((Math.abs(n) - 9) / 33, 0, 1);
      this.turn(rate(p.x - p.startX) * dt * 435, rate(p.y - p.startY) * dt * 290);
    }
    const a = this.a,
      cam = a.session.run.cam;
    const n = (k) => (this.keys.has(k) ? 1 : 0);
    this.turn(
      (n('ArrowRight') - n('ArrowLeft')) * 320 * dt,
      (n('ArrowDown') - n('ArrowUp')) * 240 * dt,
    );
    const front = n('KeyW') - n('KeyS') - (this.joy?.dy || 0),
      right = n('KeyD') - n('KeyA') + (this.joy?.dx || 0);
    const size = Math.max(1, Math.hypot(front, right)),
      cy = Math.cos(cam.yaw),
      sy = Math.sin(cam.yaw);
    const x = a.session.fixed ? 0 : clamp((cy * front - sy * right) / size, -1, 1);
    const z = a.session.fixed ? 0 : clamp((sy * front + cy * right) / size, -1, 1);
    return {
      x,
      z,
      yaw: cam.yaw,
      pitch: cam.pitch,
      zoom: cam.zoom,
      sprint: !!(n('ShiftLeft') || n('ShiftRight') || a.session.sprint),
      hide: !!(this.hide || n('KeyQ')),
    };
  }
}
