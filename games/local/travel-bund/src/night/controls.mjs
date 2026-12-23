import { clamp, wrap } from './trail.mjs';
const len = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const inside = (p, x, y) => x >= p.x && y >= p.y && x <= p.x + p.w && y <= p.y + p.h;

export class Controls {
  constructor(a) {
    this.a = a;
    this.keys = new Set();
    this.pointers = new Map();
  }
  reset() {
    this.keys.clear();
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
  down(id, x, y) {
    const a = this.a;
    if (a.waiting || a.hidden) return;
    a.sound.wake();
    const hit = this.hit(x, y),
      p = { x, y, startX: x, startY: y, view: a.view };
    if (hit) {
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
      if (!this.joy && !a.session.fixed && x < a.size.w * 0.35 && y > a.size.h * 0.45) {
        p.stick = true;
        this.joy = { x, y, dx: 0, dy: 0 };
      } else {
        p.look = true;
        const other = [...this.pointers.values()].find((q) => q.look);
        if (other)
          this.pinch = {
            a: p,
            b: other,
            len: Math.max(6, len(p, other)),
            zoom: a.session.run.cam.zoom,
          };
      }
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
    } else if (p.stick && this.joy) {
      const j = this.joy;
      const n = Math.max(36, Math.hypot(x - j.x, y - j.y));
      j.dx = (x - j.x) / n;
      j.dy = (y - j.y) / n;
    } else if (p.look) {
      const pinch = this.pinch;
      if (pinch) this.a.zoom((pinch.zoom * len(pinch.a, pinch.b)) / pinch.len);
      else this.turn(dx, dy);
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
    if (p.stick) this.joy = null;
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
