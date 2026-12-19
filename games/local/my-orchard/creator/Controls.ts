import { CameraRig } from './Camera';
import { Save } from './Orchard';
import { clamp } from './Geometry';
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
export class Controls {
  private fingers = new Map<number, Finger>();
  hits: Action[] = [];
  hover = '';
  stick = [0, 0];
  private camera?: CameraRig;
  get pressed() {
    for (const t of this.fingers.values()) if (!t.moved && t.start) return t.start.id;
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
    return [...this.fingers.values()].filter(
      (t) => !['ui', 'stick', 'plot'].includes(t.start?.role || ''),
    );
  }
  down(camera: CameraRig | undefined, id: number, x: number, y: number, pan = false) {
    if (this.fingers.has(id)) return;
    const hit = this.at(x, y);
    if (!camera && !hit) return;
    this.camera = camera;
    this.fingers.set(id, { x, y, u: x, v: y, start: hit, moved: false, pan });
    if (hit?.role === 'stick') this.joystick(x - hit.x, y - hit.y);
    const scene = this.scene();
    if (scene.length >= 2) for (const t of scene) t.moved = true;
  }
  private joystick(x: number, y: number) {
    const d = Math.max(36, Math.hypot(x, y));
    this.stick = [x / d, y / d];
    if (this.camera) this.camera.stick = this.stick;
  }
  move(s: Save, id: number, x: number, y: number, pad: number) {
    const t = this.fingers.get(id);
    if (!t) {
      this.hover = this.at(x, y)?.id || '';
      return;
    }
    const dx = x - t.x,
      dy = y - t.y,
      hit = t.start;
    const old = [t.x, t.y];
    t.x = x;
    t.y = y;
    if (hit?.role === 'stick') return this.joystick(x - hit.x, y - hit.y);
    if (hit?.role === 'ui' || hit?.role === 'plot') {
      if (this.at(x, y)?.id !== hit.id) t.moved = true;
      return;
    }
    if (Math.hypot(t.u - x, t.v - y) > 5) t.moved = true;
    const camera = this.camera;
    if (!camera || !t.moved) return;
    const other = this.scene().find((a) => a !== t);
    if (other) {
      const prev = Math.hypot(old[0] - other.x, old[1] - other.y),
        next = Math.hypot(t.x - other.x, t.y - other.y);
      if (prev > 12 && next > 12) {
        const ratio = clamp(next / prev, 0.65, 1.6);
        const cx = (t.x + other.x) / 2,
          cy = (t.y + other.y) / 2;
        if (camera.mode === 'walk' && next > prev) return { cx, cy, ratio };
        camera.zoomBy(s, ratio, pad + cx, cy);
        if (camera.zoom > 2) camera.pan(dx * 0.5, dy * 0.5);
      }
    } else if (t.pan) camera.pan(dx, dy);
    else camera.rotate(dx, dy);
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
  cancel(id?: number) {
    if (id == null) {
      this.fingers.clear();
      this.hover = '';
      this.camera?.stop();
      this.joystick(0, 0);
    } else {
      if (this.fingers.get(id)?.start?.role === 'stick') this.joystick(0, 0);
      this.fingers.delete(id);
    }
  }
}
