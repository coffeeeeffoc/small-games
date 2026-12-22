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
    if (!['shutter', 'tip-dismiss'].includes(id)) a.sound.play('tap', 0.16);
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
      a.pressed = hit.id;
      a.dirty();
    } else if (a.playing && !a.modal) {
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
    if (p.stick) this.joy = null;
    if (p === this.pinch?.a || p === this.pinch?.b) this.pinch = null;
    if (p.hit) {
      a.pressed = '';
      a.dirty();
      if (!cancel && p.view === a.view && this.hit(x, y)?.id === p.hit) this.trigger(p.hit);
    }
  }
  turn(dx, dy) {
    const a = this.a;
    if (!a.playing || a.modal) return;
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
    if (['Space', 'Enter', 'KeyF'].includes(name)) return a.shoot();
    if (name === 'KeyE') return a.talk();
    if (name === 'KeyM' && a.session.mode === 'free') return a.open('map');
    if (['Digit1', 'Digit2', 'Digit3'].includes(name)) return a.zoom(Number(name.slice(-1)));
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
    return { x, z, yaw: cam.yaw, pitch: cam.pitch, zoom: cam.zoom };
  }
}
