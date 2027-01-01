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
  frustum,
  len,
  project,
  rad,
  sub,
  up,
} from './Geometry';
import { Cabin } from './Cabin';
import { BuiltScene, type BuildView } from './BuildView';
import { physicalPieces, screened } from './Walkways';
import { rise } from './Walkways';
import { paddock } from './Paths';
import { inView } from './Water';
import { HerdLibrary } from './HerdRig';
import { FarmScene } from './FarmScene';
import { Meadow, bounds } from './Meadow';
import { CameraRig } from './Camera';
import { Grove, atPlot, scaffolds, siteAt, trunkHeight } from './Botany';
import { Kennel, PetData } from './Pets';

// Include the rails, grass beyond the fence and the top of the shelter.
const farmCenter: V = [(paddock.left + paddock.right) / 2, 1.5, (paddock.back + paddock.front) / 2];
const farmHalf: V = [
  (paddock.right - paddock.left) / 2 + 2,
  3,
  (paddock.front - paddock.back) / 2 + 2,
];

export type Screen = { x: number; y: number; z: number; w: number; h: number };
export type Target = Screen & { plot: number; site: number; radius: number };
export class Yard {
  readonly grove = new Grove();
  readonly camera: CameraRig;
  private herd: HerdLibrary;
  readonly tour = new CameraRig();
  readonly kennel: Kennel;
  private field?: FarmScene;
  private room?: Cabin;
  private construction = new BuiltScene();
  get farm() {
    return (this.field ??= new FarmScene(this.herd));
  }
  private meadow?: Meadow;
  private cover = fresh();
  private display = new CameraRig();
  private shopId = -1;
  private clock = 0;
  private weather = -1;
  private drops?: Geometry;
  constructor(data: PetData) {
    this.kennel = new Kennel(data);
    this.herd = new HerdLibrary(data);
    this.camera = new CameraRig(this.grove, this.herd);
    this.camera.avoidHerd = (p, r) => this.farm.grazing.avoid(p, r, this.camera.mount?.animal);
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
    this.field = undefined;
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
    resident = -1,
    site?: BuildView,
  ) {
    const camera = demoSlot === 20 ? this.tour : mode === 'shop' ? this.display : this.camera;
    camera.width = w;
    camera.height = h;
    // The work table has daylight even when the player visits at midnight.
    // Leave the simulation clock, forecast and the saved light untouched.
    const workLight = mode === 'shop' || !!site;
    const dark = !workLight && night(s);
    const hour = workLight ? 12 : solarHour(s),
      land = localRegion(s).land;
    const sky = conditions(s).weather;
    let dogZ: number | undefined,
      dogX = 0;
    const actors: Model[] = [];
    let view: View = camera.view;
    if (mode !== 'garden' || camera.area !== 'pond') this.field?.feeding.reset();
    camera.handsBusy = this.field?.feeding.active ?? false;
    let focus = -1;
    if (site) {
      view = site.lens(w, h);
    } else if (mode === 'home') {
      const dog = this.kennel.preview(5, reduced ? 0 : dt, 0, true, reduced);
      if (dog) {
        actors.push(...dog.draw());
        dogZ = dog.pos[2];
        dogX = dog.pos[0];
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
      if (camera.area === 'orchard') actors.push(...this.kennel.step(s, camera, dt, sound));
      const watch = this.kennel.byId(camera.watching);
      const before = camera.stride,
        stroke = Math.floor(camera.vessel.phase / (Math.PI * 2) - 0.05);
      camera.update(s, dt, reduced, watch?.watch);
      if (camera.boat || camera.transferring) {
        if (
          camera.vessel.power > 0.18 &&
          Math.floor(camera.vessel.phase / (Math.PI * 2) - 0.05) !== stroke
        )
          sound('paddle');
      } else if (camera.stride !== before)
        sound((camera.mount ? 'hoof' : 'step') + (camera.stride % 2));
      view = resident >= 0 ? this.farm.portrait(camera.view, resident, this.clock) : camera.view;
      if (camera.mode === 'tree') focus = s.tree;
      if (camera.mount) actors.push(...camera.mount.draw());
      else if (
        render &&
        resident < 0 &&
        !camera.boat &&
        !this.field?.feeding.active &&
        !camera.lying &&
        !camera.sitting &&
        camera.rest === 0 &&
        camera.mode === 'walk' &&
        !camera.turning &&
        view.pitch < -0.4
      ) {
        const body = camera.walker.draw(camera.feet, camera.yaw, s.outfit);
        const lift = camera.area === 'orchard' ? rise(physicalPieces(s.lot), camera.feet) : 0;
        if (lift) for (const piece of body) piece.pos = add(piece.pos, [0, lift, 0]);
        actors.push(...body);
      }
    }
    if (!render) return;
    if (demoSlot >= 0 && demoSlot !== 20) {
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
          ? add(target, [
              0.18,
              Math.min(0.68, 0.32 + size * 0.36),
              Math.max(
                1.39,
                (byId(s.collection.layout[demoSlot]).shape === 11 ? 1.82 : 1.58) * size,
              ),
            ])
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
    const visible = frustum(view);
    if (mode === 'garden' && demoSlot < 0 && camera.area !== 'orchard') {
      // Companions stay in the orchard while the player is away.
      for (const pet of this.kennel.pets)
        if (visible(pet.pos, [1.5, 1.5, 1.5])) actors.push(...pet.draw(camera));
    }
    const indoors = !site && mode === 'garden' && demoSlot < 0 && camera.area === 'cabin';
    const garden = this.meadow.draw(
      view,
      dark,
      s.plots,
      layout,
      land,
      indoors,
      visible,
      site ? [] : physicalPieces(s.lot),
      !!site,
    );
    if (mode === 'garden')
      garden.push(
        ...this.construction.draw(
          s.lot,
          view,
          visible,
          site,
          s.now,
          site || demoSlot >= 0 ? undefined : camera.subject,
        ),
      );
    if (indoors) garden.push(...(this.room ??= new Cabin()).draw(camera.rest > 0.38, s.outfit));
    // Keep local simulation running while riding, feeding or rowing, even
    // if the player turns away. Elsewhere only the actual lens matters.
    const countryside =
      camera.area === 'pasture' || camera.area === 'pond' || visible(farmCenter, farmHalf);
    if (countryside) {
      garden.push(...this.farm.draw(s, camera, view, this.clock, dt, resident, visible));
      if (this.farm.feeding.splash) {
        sound('lap');
        this.farm.feeding.splash = false;
      }
    }
    const weather = workLight ? 1 : sky,
      period = site
        ? 0
        : layout[19]
          ? layout[19] - 138
          : s.light || mode === 'home'
            ? 0
            : timeOfDay(s);
    if (weather !== this.weather) {
      this.drops = precipitation(weather);
      this.weather = weather;
    }
    if (this.drops) garden.push(instance(this.drops));
    const trees = site
      ? this.grove.survey(s.plots, visible)
      : this.grove.draw(
          demoSlot === 16 || demoSlot === 17 ? s.plots.map(() => null) : s.plots,
          s.now,
          view,
          focus,
          this.clock,
          visible,
        );
    const lamp =
      camera.area !== 'orchard' || camera.mount
        ? 1
        : mode !== 'garden' || camera.mode === 'pet'
          ? 2
          : camera.mode === 'tree'
            ? 1
            : 0;
    render({
      models: [...garden, ...trees, ...actors],
      reflectPond: !site && countryside && inView(view, visible),
      // With the lamps off, use the first position for the title dog's grass trail.
      lights:
        dogZ !== undefined
          ? [[dogX, 0, dogZ, 0]]
          : mode === 'garden' && !indoors
            ? this.construction.lights(s.lot, view, this.clock, site)
            : undefined,
      view,
      night: dark,
      weather,
      period,
      hour,
      land,
      dogZ,
      wind: this.clock,
      lamp,
      focus: site || demoSlot >= 0 ? 0 : mode === 'home' ? 2.4 : camera.focus,
    });
  }
  get daytime() {
    return this.clock;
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
      const center = along(base, up, height * 0.51);
      const p = project(view, center);
      const h = height * p.scale,
        w = Math.min(h, 2.75 * p.scale);
      if (
        p.z < 0.02 ||
        p.z > 14 ||
        p.x + w / 2 < 0 ||
        p.x - w / 2 > view.width ||
        p.y + h / 2 < 0 ||
        p.y - h / 2 > view.height ||
        screened(physicalPieces(s.lot), view.eye, center)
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
        if (
          p.z < radius ||
          p.y < 0 ||
          p.y > view.height ||
          p.x < 0 ||
          p.x > view.width ||
          screened(physicalPieces(s.lot), view.eye, center)
        )
          continue;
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
