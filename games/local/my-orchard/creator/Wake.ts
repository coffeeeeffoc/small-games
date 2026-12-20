import {
  Geometry,
  Model,
  Shape,
  Surface,
  V,
  clamp,
  instance,
  len,
  rad,
  smooth,
  sub,
  up,
  zero,
} from './Geometry';
import { lakeLevel } from './Water';
import type { BoatPose } from './Boating';

const rows = 22,
  interval = 0.088;
type Track = { pos: V; yaw: number; speed: number };

// The crests are left behind in the water. Reuse one small ribbon and a
// bounded history instead of spawning a mesh for each frame of the wake.
export class Wake {
  private ribbon: Geometry;
  private shade: Geometry;
  private history: Track[] = [];
  private elapsed = 0;
  private previous?: V;
  private speed = 0;
  constructor() {
    const g = new Shape('shadow');
    for (let i = 0; i < rows; i++) {
      for (let s = 0; s < 2; s++) {
        for (let j = 0; j < 4; j++) {
          const v = g.vertex(zero, up, [0, 0, 0], Surface.Ripple, j / 3, i / (rows - 1));
          if (i && j) g.panel(v - 9, v - 8, v - 1, v);
        }
      }
    }
    this.ribbon = g.finish();
    const shade = new Shape('shadow');
    shade.disk([0, 0, 0], 0.923, 1.83, 0.41);
    this.shade = shade.finish();
  }
  draw(models: Model[], pose: BoatPose, dt: number) {
    const { pos, yaw } = pose;
    models.push(instance(this.shade, [pos[0], lakeLevel + 0.0008, pos[2]], yaw));
    const delta = this.previous ? sub(pos, this.previous) : zero;
    const distance = len(delta);
    this.previous = pos;
    if (distance > 0.75 || pose.seated <= 0) {
      this.speed = 0;
      this.history.length = 0;
      this.elapsed = 0;
      return;
    }
    if (dt > 0)
      this.speed += (clamp(distance / (dt * 1.82)) - this.speed) * (1 - Math.exp(-dt * 5.4));
    if (this.speed < 0.013 && !this.history.length) return;
    const course =
      distance > 0.0005 ? Math.atan2(-delta[0], -delta[2]) : (this.history[0]?.yaw ?? yaw);
    const row = { pos, yaw: course, speed: this.speed };
    if ((this.elapsed += dt) >= interval) {
      this.elapsed %= interval;
      this.history.unshift(row);
      if (this.history.length >= rows) this.history.pop();
    }
    const mesh = this.ribbon;
    let active = false;
    for (let i = 0; i < rows; i++) {
      const track =
        i === 0 ? row : (this.history[i - 1] ?? this.history[this.history.length - 1] ?? row);
      const age = i === 0 ? 0 : (i - 1 + this.elapsed / interval) / (rows - 2);
      const strength = track.speed * (1 - smooth(age));
      if (strength > 0.014) active = true;
      const aft = rad(track.yaw);
      const profile = 0.292 + 0.256 * smooth(age * 4) + 0.82 * age;
      for (let k = 0; k < 8; k++) {
        const side = k < 4 ? -1 : 1;
        const j = k % 4,
          v = i * 8 + k;
        const width = profile + (0.079 + 0.145 * age) * (j / 3 - 0.5);
        mesh.positions[3 * v] = track.pos[0] - 0.92 * aft[0] + side * width * aft[2];
        mesh.positions[3 * v + 1] = lakeLevel + 0.003;
        mesh.positions[3 * v + 2] = track.pos[2] - 0.92 * aft[2] - side * width * aft[0];
        mesh.colors[4 * v] = strength * (j === 0 || j === 3 ? 0 : j === 1 ? 0.29 : 0.53);
      }
    }
    if (!active) {
      this.history.length = 0;
      return;
    }
    mesh.tintRevision = ++mesh.revision;
    models.push(instance(mesh));
  }
}
