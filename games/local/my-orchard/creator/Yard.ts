import { conditions, timeOfDay, localRegion, solarHour } from './Climate';
import { Save, fresh, night } from './Orchard';
import { available, mature, origin } from './Crops';
import { precipitation } from './Weather';
import { spotAt } from './Plantings';
import { byId } from './Collection';
import {
  Frame,
  Model,
  Geometry,
  V,
  add,
  pointAt,
  instance,
  View,
  along,
  dot,
  len,
  project,
  rad,
  sub,
  up,
} from './Geometry';
import { FarmScene } from './FarmScene';
import { Meadow, bounds } from './Meadow';
import { CameraRig } from './Camera';
import { Grove, atPlot, scaffolds, siteAt, trunkHeight } from './Botany';
import { Kennel, PetData } from './Pets';

export type Screen = { x: number; y: number; z: number; w: number; h: number };
export type Target = Screen & { plot: number; site: number; radius: number };
export class Yard {
  readonly grove = new Grove();
  readonly camera = new CameraRig(this.grove);
  readonly tour = new CameraRig();
  readonly kennel: Kennel;
  private farm?: FarmScene;
  private meadow?: Meadow;
  private cover = fresh();
  private display = new CameraRig();
  private shopId = -1;
  private clock = 0;
  private weather = -1;
  private drops?: Geometry;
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
    demoSlot = -1,
  ) {
    const camera = demoSlot === 20 ? this.tour : mode === 'shop' ? this.display : this.camera;
    camera.width = w;
    camera.height = h;
    const dark = mode !== 'shop' && night(s);
    const hour = mode === 'shop' ? 12 : solarHour(s),
      land = localRegion(s).land;
    const sky = conditions(s).weather;
    let dogZ: number | undefined;
    const actors: Model[] = [];
    let view: View = camera.view;
    let focus = -1;
    if (mode === 'home') {
      const dog = this.kennel.preview(5, reduced ? 0 : dt, 0, true, reduced);
      if (dog) {
        actors.push(...dog.draw());
        dogZ = dog.pos[2];
      }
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
    } else if (demoSlot === 20) {
      camera.update(s, dt, reduced);
      view = camera.view;
    } else if (demoSlot < 0) {
      this.shopId = -1;
      actors.push(...this.kennel.step(s, camera, dt, sound));
      const watch = this.kennel.byId(camera.watching);
      const before = camera.stride;
      camera.update(s, dt, reduced, watch?.watch);
      if (camera.stride !== before) sound('step' + (camera.stride % 2));
      view = camera.view;
      if (camera.mode === 'tree') focus = s.tree;
      if (camera.mount) actors.push(camera.mount.draw());
      else if (render && camera.mode === 'walk' && !camera.turning && view.pitch < -0.4)
        actors.push(...camera.walker.draw(camera.feet, camera.yaw, s.outfit));
    }
    if (!render) return;
    if (demoSlot >= 21) {
      this.farm ??= new FarmScene();
      view = this.farm.view(demoSlot - 21, w, h, this.clock);
    } else if (demoSlot >= 0 && demoSlot !== 20) {
      // Position the sample above the bottom sheet without moving the player's camera.
      const b = bounds(s.plots.length);
      const size = demoSlot < 16 ? byId(s.collection.layout[demoSlot]).height : 1;
      const target: V =
        demoSlot < 16
          ? add(spotAt(demoSlot), [0, 0.51 * size, 0])
          : demoSlot === 16
            ? [7.45, 2.6, b.back - 3]
            : demoSlot === 17
              ? [0, 0.65, b.front]
              : [0, 2.5, 0];
      const eye: V =
        demoSlot < 16
          ? add(target, [0.24, 0.71, Math.max(1.68, 1.49 * size)])
          : demoSlot === 16
            ? [7.45, 3.1, b.back + 15]
            : demoSlot === 17
              ? [1.7, 1.43, b.front - 3.6]
              : [0, 1.6, 6.8];
      const direction = pointAt(eye, target);
      view = { eye, ...direction, pitch: direction.pitch - 0.14, width: w, height: h, fov: 1.18 };
      focus = -1;
    }
    if (!reduced) this.clock += dt;
    if (!this.meadow) this.meadow = new Meadow();
    const layout = s.collection.layout;
    const garden = this.meadow.draw(view, dark, s.plots, layout, land);
    if (mode === 'garden' && (demoSlot >= 21 || view.eye[0] < -13)) {
      this.farm ??= new FarmScene();
      garden.push(...this.farm.draw(s, this.clock, demoSlot - 21, camera.mount?.animal));
    }
    const weather = mode === 'shop' ? 1 : sky,
      period = layout[19] ? layout[19] - 138 : s.light || mode === 'home' ? 0 : timeOfDay(s);
    if (weather !== this.weather) {
      this.drops = precipitation(weather);
      this.weather = weather;
    }
    if (this.drops) garden.push(instance(this.drops));
    const trees = this.grove.draw(
      demoSlot === 16 || demoSlot === 17 ? s.plots.map(() => null) : s.plots,
      s.now,
      view,
      focus,
      this.clock,
    );
    const lamp = mode !== 'garden' || camera.mode === 'pet' ? 2 : camera.mode === 'tree' ? 1 : 0;
    render({
      models: [...garden, ...trees, ...actors],
      view,
      night: dark,
      weather,
      period,
      hour,
      land,
      dogZ,
      wind: this.clock,
      lamp,
      focus: demoSlot >= 0 ? 0 : mode === 'home' ? 2.4 : camera.focus,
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
