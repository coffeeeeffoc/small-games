import { CameraRig } from './Camera';
import { angleDiff } from './Geometry';
export type Action = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  run: () => void;
  role: 'ui' | 'pet' | 'fruit' | 'tree' | 'stick' | 'plot';
};
type Finger = {
  x: number;
  y: number;
  u: number;
  v: number;
  start?: Action;
  moved: boolean;
  pan: boolean;
};
function pair(a: Finger, b: Finger) {
  return {
    cx: (a.x + b.x) / 2,
    cy: (a.y + b.y) / 2,
    span: Math.hypot(b.x - a.x, b.y - a.y),
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  };
}
export class Controls {
  private gesture?: ReturnType<typeof pair>;
  private zooming = false;
  private fingers = new Map<number, Finger>();
  hits: Action[] = [];
  hover = '';
  private camera?: CameraRig;
  get pressed() {
    for (const t of this.fingers.values())
      if (!t.moved && t.start && t.start.role !== 'stick') return t.start.id;
    return '';
  }
  get adjustingView() {
    return this.scene().some((t) => t.moved);
  }
  get active() {
    return this.fingers.size > 0;
  }
  hit(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    run: () => void,
    role: Action['role'] = 'ui',
  ) {
    const min = role === 'plot' ? 0 : role === 'fruit' ? 42 : 49;
    this.hits.push({ id, label, x, y, w: Math.max(min, w), h: Math.max(min, h), run, role });
  }
  at(x: number, y: number) {
    let best: Action | undefined,
      score = Infinity;
    for (const a of this.hits) {
      const dx = x - a.x,
        dy = y - a.y;
      if (Math.abs(dx) > a.w / 2 || Math.abs(dy) > a.h / 2) continue;
      const d = Math.hypot(dx, dy);
      if (a.role === 'fruit' && d > Math.max(a.w / 2, 22)) continue;
      if (a.role === 'tree' && Math.hypot(dx / a.w, dy / a.h) > 0.54) continue;
      const rank = a.role === 'tree' ? 3 : a.role === 'pet' ? 2 : a.role === 'fruit' ? 1 : 0;
      const next = rank * 10000 + d;
      if (next < score) {
        score = next;
        best = a;
      }
    }
    return best;
  }
  private scene() {
    return Array.from(this.fingers.values()).filter(
      (t) => t.start?.id === 'inspect' || !['ui', 'stick', 'plot'].includes(t.start?.role || ''),
    );
  }
  down(camera: CameraRig | undefined, id: number, x: number, y: number, pan = false) {
    if (this.fingers.has(id)) return;
    const hit = this.at(x, y);
    if (!camera && !hit) return;
    if (
      hit?.role === 'stick' &&
      Array.from(this.fingers.values()).some((f) => f.start?.id === hit.id)
    )
      return;
    this.camera = camera;
    this.fingers.set(id, { x, y, u: x, v: y, start: hit, moved: false, pan });
    if (hit?.role === 'stick') this.joystick(hit, x - hit.x, y - hit.y);
    const scene = this.scene();
    if (scene.length >= 2) {
      for (const t of scene) t.moved = true;
      if (scene.length === 2 && scene.includes(this.fingers.get(id)!)) {
        this.gesture = pair(scene[0], scene[1]);
        this.zooming = false;
      }
    }
  }
  private joystick(hit: Action, x: number, y: number) {
    if (!this.camera) return;
    const d = Math.max(36, Math.hypot(x, y));
    this.camera[hit.id === 'look' ? 'look' : 'stick'] = [x / d, y / d];
  }
  move(id: number, x: number, y: number) {
    const t = this.fingers.get(id);
    if (!t) {
      this.hover = this.at(x, y)?.id || '';
      return;
    }
    const dx = x - t.x,
      dy = y - t.y,
      hit = t.start;
    t.x = x;
    t.y = y;
    if (hit?.role === 'stick') return this.joystick(hit, x - hit.x, y - hit.y);
    if ((hit?.role === 'ui' && hit.id !== 'inspect') || hit?.role === 'plot') {
      if (this.at(x, y)?.id !== hit.id) t.moved = true;
      return;
    }
    if (Math.hypot(t.u - x, t.v - y) > 5) t.moved = true;
    const camera = this.camera;
    if (!camera || !t.moved) return;
    if (this.scene().length > 1) return;
    if (t.pan && camera.mode === 'tree') camera.pan(dx, dy);
    else camera.rotate(dx, dy);
  }
  // Both hosts send one event per finger. Sample the complete pair once
  // per frame, so a parallel drag never looks like a pinch on the first event.
  flushGesture() {
    const prev = this.gesture;
    if (!prev || !this.camera) return;
    const [a, b] = this.scene();
    if (!a || !b) return;
    const next = pair(a, b);
    const dx = next.cx - prev.cx,
      dy = next.cy - prev.cy;
    if (Math.min(prev.span, next.span) < 18) {
      this.gesture = next;
      this.zooming = false;
      return;
    }
    const twist = angleDiff(prev.angle, next.angle);
    const zoom = this.zooming || Math.abs(next.span - prev.span) > Math.max(6, prev.span * 0.035);
    const span = zoom ? next.span : prev.span;
    const angle = Math.abs(twist) > 0.012 ? next.angle : prev.angle;
    this.gesture = { ...next, span, angle };
    if (dx || dy || angle !== prev.angle)
      this.camera.rotate(dx, dy, angle === prev.angle ? 0 : twist);
    if (zoom && span !== prev.span) {
      const first = !this.zooming;
      this.zooming = true;
      return { cx: next.cx, cy: next.cy, ratio: span / prev.span, first };
    }
  }
  up(id: number, x: number, y: number) {
    const t = this.fingers.get(id);
    const hit = this.at(x, y);
    this.cancel(id);
    if (!t || t.moved || t.pan || Math.hypot(t.u - x, t.v - y) > 12) return;
    if (t.start?.role === 'stick') return;
    if (t.start && hit?.id === t.start.id) return t.start;
    if (!t.start && !hit) return null;
  }
  releaseSticks() {
    for (const [id, finger] of this.fingers) if (finger.start?.role === 'stick') this.cancel(id);
  }
  cancel(id?: number) {
    if (id == null) {
      this.gesture = undefined;
      this.fingers.clear();
      this.hover = '';
      this.camera?.stop();
    } else {
      const hit = this.fingers.get(id)?.start;
      if (hit?.role === 'stick') this.joystick(hit, 0, 0);
      const t = this.fingers.get(id);
      if (t && this.gesture && this.scene().includes(t)) {
        this.fingers.delete(id);
        const [a, b] = this.scene();
        this.gesture = a && b ? pair(a, b) : undefined;
        this.zooming = false;
      } else this.fingers.delete(id);
    }
  }
}
