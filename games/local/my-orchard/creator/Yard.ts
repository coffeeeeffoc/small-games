import { Save, fresh, night } from './Orchard';
import { available, mature, origin } from './Crops';
import { Frame, Model, View, along, dot, len, project, rad, sub, up } from './Geometry';
import { Meadow } from './Meadow';
import { CameraRig } from './Camera';
import { Grove, atPlot, scaffolds, siteAt, trunkHeight } from './Botany';
import { Kennel, PetData } from './Pets';

export type Screen = { x: number; y: number; z: number; w: number; h: number };
export type Target = Screen & { plot: number; site: number; radius: number };
export class Yard {
  readonly grove = new Grove();
  readonly camera = new CameraRig(this.grove);
  readonly kennel: Kennel;
  private meadow?: Meadow;
  private cover = fresh();
  private display = new CameraRig();
  private shopId = -1;
  private clock = 0;
  constructor(data: PetData) {
    this.kennel = new Kennel(data);
    for (const [i, k] of [
      [origin + 1, 1],
      [origin - 12, 3],
      [origin - 11, 0],
      [origin - 24, 4],
      [origin - 23, 2],
    ]) {
      this.cover.plots[i] = mature(k, this.cover.now, i);
    }
  }
  reset() {
    this.camera.reset();
    this.kennel.clear();
  }
  render(
    s: Save,
    dt: number,
    w: number,
    h: number,
    reduced: boolean,
    mode: 'home' | 'shop' | 'garden',
    petId: number,
    sound: (name: string) => void,
    render?: (frame: Frame) => void,
  ) {
    const camera = mode === 'shop' ? this.display : this.camera;
    camera.width = w;
    camera.height = h;
    const dark = night(s);
    const actors: Model[] = [];
    let view: View = camera.view;
    let focus = -1;
    if (mode === 'home') {
      const dog = this.kennel.preview(5, reduced ? 0 : dt, 0, true, reduced);
      if (dog) actors.push(...dog.draw());
      view = { eye: [2.35, 1.08, 2.67], yaw: 0.016, pitch: -0.105, fov: 1.18, width: w, height: h };
      s = this.cover;
    } else if (mode === 'shop') {
      const pet = this.kennel.preview(petId, reduced ? 0 : dt, 0, false, reduced);
      if (pet) {
        if (this.shopId !== petId) {
          camera.watch(petId, 0, true);
          this.shopId = petId;
        }
        camera.update(s, dt, reduced, pet.watch, true);
        view = { ...camera.view, pitch: camera.view.pitch - 0.076 };
        actors.push(...pet.draw());
      }
      s = this.cover;
    } else {
      this.shopId = -1;
      actors.push(...this.kennel.step(s, camera, dt, sound));
      const watch = this.kennel.byId(camera.watching);
      const before = camera.stride;
      camera.update(s, dt, reduced, watch?.watch);
      if (camera.stride !== before) sound('step' + (camera.stride % 2));
      view = camera.view;
      if (camera.mode === 'tree') focus = s.tree;
      if (render && camera.mode === 'walk' && !camera.turning && view.pitch < -0.4)
        actors.push(...camera.walker.draw(camera.feet, camera.yaw, s.outfit));
    }
    if (!render) return;
    if (!reduced) this.clock += dt;
    if (!this.meadow) this.meadow = new Meadow();
    const garden = this.meadow.draw(view, dark, s.plots);
    const trees = this.grove.draw(s.plots, s.now, view, focus, this.clock);
    const lamp = mode !== 'garden' || camera.mode === 'pet' ? 2 : camera.mode === 'tree' ? 1 : 0;
    render({
      models: [...garden, ...trees, ...actors],
      view,
      night: dark && mode !== 'shop',
      wind: this.clock,
      lamp,
      focus: mode === 'home' ? 2.4 : camera.focus,
    });
  }
  get preview() {
    return this.display;
  }
  trees(s: Save) {
    const visible: Target[] = [];
    const view = this.camera.view;
    if (this.camera.mode !== 'walk') return visible;
    for (let i = 0; i < s.plots.length; i++) {
      const tree = s.plots[i];
      if (!tree) continue;
      const base = atPlot(i),
        height = trunkHeight(tree, s.now);
      const p = project(view, along(base, up, height * 0.51));
      const h = height * p.scale,
        w = Math.min(h, 2.75 * p.scale);
      if (
        p.z < 0.02 ||
        p.z > 14 ||
        p.x + w / 2 < 0 ||
        p.x - w / 2 > view.width ||
        p.y + h / 2 < 0 ||
        p.y - h / 2 > view.height
      )
        continue;
      visible.push({ ...p, w, h, site: -1, radius: 0, plot: i });
    }
    return visible.sort((a, b) => a.z - b.z);
  }
  berries(s: Save, trees: Target[]) {
    const view = this.camera.view;
    const targets: Target[] = [];
    if (this.camera.mode === 'pet') return targets;
    const indexes =
      this.camera.mode === 'tree' ? [s.tree] : trees.filter((t) => t.z < 9).map((t) => t.plot);
    for (const i of indexes) {
      const tree = s.plots[i]!;
      const mask = available(tree, s.now);
      if (!mask) continue;
      const layout = scaffolds(tree);
      for (let j = 0; j < 12; j++) {
        if (!(mask & (1 << j))) continue;
        const { center, radius, angle } = siteAt(tree, i, j, s.now, layout);
        const toEye = sub(view.eye, center);
        if (len(toEye) > 0.58 && dot(rad(angle), toEye) < -0.1) continue;
        const p = project(view, center),
          r = p.scale * radius;
        if (p.z < radius || p.y < 0 || p.y > view.height || p.x < 0 || p.x > view.width) continue;
        if (
          trees.some(
            (t) =>
              t.plot !== i &&
              t.z < p.z - 0.65 &&
              Math.hypot((t.x - p.x) / t.w, (t.y - p.y) / t.h) < 0.41,
          )
        )
          continue;
        targets.push({ ...p, w: r * 2.15, h: r * 2.15, site: j, plot: i, radius: r });
      }
    }
    return targets.sort((a, b) => a.z - b.z);
  }
}
