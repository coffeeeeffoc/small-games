import { CameraRig } from './Camera';
import { square, limits, layerKey } from './Construction';
import { type Lot, type Piece, designs, dirs, lighting, tile } from './Joinery';
import {
  type V,
  type Geometry,
  type Model,
  type View,
  Shape,
  Surface,
  add,
  along,
  axes,
  clamp,
  instance,
  near,
  pi,
  rad,
  ray,
  rgb,
  sub,
} from './Geometry';
import { carpentry, driedSlices } from './Timber';
import { BenchScene, benchLens } from './BenchScene';
import type { Workbench } from './Workbench';
import { rise, physicalPieces, furnitureSize } from './Walkways';

export const baseOf = (p: Piece): V => [p.x * tile, 0, p.z * tile];
export const pinAt = (p: Piece): V => {
  const edge = designs[p.k].layer === 'edge' ? tile / 2 : 0;
  const [x, z] = dirs[p.r];
  return add(baseOf(p), [x * edge, designs[p.k].height, z * edge]);
};
// Using an unnormalised eye-to-subject vector gives a hit in [0,1] for
// occlusion. The editor passes a unit ray to compare distances in metres.
function hitDistance(p: Piece, eye: V, dir: V, pieces: Piece[], padding = 0) {
  const { layer, height } = designs[p.k];
  const max = pinAt(p),
    h = layer === 'roof' ? height - 2.13 : height;
  if (layer !== 'ground') max[1] += rise(pieces, max);
  const size = furnitureSize(p);
  const half: V =
    layer === 'edge'
      ? p.r % 2
        ? [0.108, h / 2, 0.59]
        : [0.59, h / 2, 0.108]
      : layer === 'furniture'
        ? [size.w + 0.024, h / 2, size.d + 0.024]
        : [0.597, h / 2, 0.597];
  const midpoint = add(max, [0, -h / 2, 0]);
  let enter = 0,
    exit = Infinity;
  for (let j = 0; j < 3; j++) {
    const offset = midpoint[j] - eye[j],
      u = dir[j],
      extent = half[j] + padding;
    if (Math.abs(u) < 1e-7) {
      if (Math.abs(offset) > extent) return Infinity;
      continue;
    }
    const lo = (offset - extent) / u,
      hi = (offset + extent) / u;
    enter = Math.max(enter, Math.min(lo, hi));
    exit = Math.min(exit, Math.max(lo, hi));
    if (exit < enter) return Infinity;
  }
  return enter;
}
// A dedicated lens receives the existing two-finger gesture and cancellation
// events. Its only movement is a pan over the orchard, never a player step.
export class BuildView extends CameraRig {
  bench?: Workbench;
  focusPoint: V = [0, 0, 0];
  range = 9;
  overhead = false;
  layersHidden = false;
  size = 120;
  preview: Piece[] = [];
  omit: number[] = [];
  framing = false;
  selected = -1;
  error = '';
  invalid = new Set<number>();
  grid = true;
  // The authoritative layout changes once. A short settling motion is
  // purely visual, including when an entire row is finished in one tap.
  time = 0;
  landing = new Map<string, number>();
  animate(pieces: Piece[], now: number) {
    this.landing.clear();
    pieces.forEach((p, i) =>
      this.landing.set(layerKey(p), now + i * Math.min(0.061, 0.56 / pieces.length)),
    );
  }
  constructor() {
    super();
    this.yaw = -0.29;
  }
  aim(p: Piece[]) {
    if (!p.length) return;
    const points = p.map(baseOf);
    const min = (i: number) => Math.min(...points.map((a) => a[i])),
      max = (i: number) => Math.max(...points.map((a) => a[i]));
    this.focusPoint = [(min(0) + max(0)) / 2, 0, (min(2) + max(2)) / 2];
    this.range = clamp(
      Math.max(this.range, (Math.max(max(0) - min(0), max(2) - min(2)) + 1.6) * 2.45),
      5,
      27,
    );
  }
  rotate(dx: number, dy: number, twist = 0) {
    if (this.bench) return;
    const { right, focal } = axes(this.view);
    const scale = this.range / focal;
    const q = along(
      along(this.focusPoint, right, -dx * scale),
      rad(-this.yaw),
      (-dy * scale) / (this.overhead ? 1 : 0.81),
    );
    const b = limits(this.size);
    this.focusPoint = [
      clamp(q[0], b.left * tile, b.right * tile),
      0,
      clamp(q[2], b.back * tile, b.front * tile),
    ];
    if (!this.framing) this.yaw -= twist;
  }
  magnify(ratio: number) {
    if (this.bench) return;
    this.range = clamp(this.range / ratio, 4.8, 27);
  }
  lens(width: number, height: number): View {
    if (this.bench) return (this.view = benchLens(width, height));
    const pitch = this.overhead ? -pi / 2 : -0.91;
    const fov = 1.055;
    const d = this.range * clamp((height / width) * 0.47, 0.91, 1.53);
    // Aim just above the lower sheet. Tall roofs keep a clear silhouette.
    const offset = d * (Math.cos(pitch) + 0.1);
    const eye = add(this.focusPoint, rad(-this.yaw, offset, -Math.sin(pitch) * d));
    // Keep the near plane well above the 3 m roof line, while resolving
    // the 12 mm gap between boards and backing even at full zoom out on
    // a 16-bit depth buffer. The workbench retains its macro lens.
    const clip = Math.max(near, (eye[1] - 3) * 0.2);
    return (this.view = { eye, yaw: this.yaw, pitch, fov, width, height, near: clip });
  }
  ground(x: number, y: number) {
    const v = this.view,
      d = ray(v, x, y);
    if (d[1] > -0.04) return;
    const p = along(v.eye, d, -v.eye[1] / d[1]);
    return { x: Math.round(p[0] / tile), z: Math.round(p[2] / tile) };
  }
  // Test the roof, wall and furniture volumes before the ground behind them.
  pick(x: number, y: number, lot: Lot) {
    const v = this.view,
      d = ray(v, x, y);
    let found = -1,
      nearest = Infinity;
    lot.pieces.forEach((p, i) => {
      const { layer, height } = designs[p.k];
      if (this.layersHidden && layer === 'roof') return;
      let enter = hitDistance(p, v.eye, d, lot.pieces);
      // Open frames have no invisible roof blocking a chair inside.
      if (layer === 'frame') enter += height;
      if (enter < nearest) {
        found = i;
        nearest = enter;
      }
    });
    return found;
  }
}
function mark(bad: boolean) {
  const g = new Shape('solid');
  const colour = rgb(bad ? 0xff4f32 : 0xffdc63);
  const line = (p: V, q: V, w = 0.019) => g.rod(p, q, w, w, colour, 5, undefined, Surface.Mark);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const p: V = [i * 0.568, 0, j * 0.568];
      line(p, [i * 0.3, 0, j * 0.568]);
      line(p, [i * 0.568, 0, j * 0.3]);
      line(p, [i * 0.568, 0.134, j * 0.568], 0.013);
      if (bad) line([0, 0.43, 0], [i * 0.451, 0.43, j * 0.451], 0.042);
    }
  for (const i of [-1, 1]) line([i * 0.139, 0.031, 0.61], [0, 0.031, 0.74], 0.028);
  return g.finish();
}
function guides() {
  const g = new Shape('solid');
  for (let i = -8; i <= 8; i++)
    for (let j = -8; j <= 8; j++) {
      const p: V = [(i - 0.5) * tile, 0, (j - 0.5) * tile];
      for (const v of [
        [0.08, 0, 0],
        [0, 0, 0.08],
      ] as V[])
        g.rod(sub(p, v), add(p, v), 0.009, 0.009, rgb(0xffefba), 4, undefined, Surface.Mark);
    }
  return g.finish();
}
function staging() {
  const g = new Shape('terrain');
  for (let i = 0; i < 4; i++)
    g.block(
      [0.03 * (i % 2), i * 0.057, 0],
      0.92,
      0.056,
      0.282,
      [0.752, 0.01, 0.24, 0.45],
      rgb(i % 2 ? 0xd7a55f : 0xe6b976),
      Surface.Bark,
    );
  for (const side of [-1, 1]) {
    g.block([0.32 * side, 0, 0], 0.033, 0.236, 0.289, [0, 0, 1, 1], rgb(0x75452b));
    g.rod([side * 0.524, 0, 0.38], [side * 0.524, 0.51, 0.38], 0.033, 0.033, rgb(0xb6794e), 6);
    g.quad([side * 0.524, 0.487, 0.38], [0.16, 0, 0], [0, -0.099, 0], [0, 0, 1, 1], rgb(0xe16932));
  }
  return g.finish();
}
export class BuiltScene {
  private cache?: { pieces: Piece[]; preview?: Piece[]; omit?: number[]; visible: Piece[] };
  // Work and valid previews clear the same grass as the final pieces. Keep
  // the array stable while panning so the spatial index can be reused.
  footprint(lot: Lot, site?: BuildView) {
    const pieces = physicalPieces(lot);
    const preview = site?.error ? undefined : site?.preview,
      omit = site?.omit;
    if (!preview?.length && !omit?.length) return pieces;
    const prev = this.cache;
    if (prev && prev.pieces === pieces && prev.preview === preview && prev.omit === omit)
      return prev.visible;
    const visible = pieces.filter((_, i) => !omit?.includes(i));
    if (preview) visible.push(...preview);
    this.cache = { pieces, preview, omit, visible };
    return visible;
  }
  // A bounded set of local lights for both renderers. Even when a yard is
  // filled with lanterns the shader never needs more than three samples.
  lights(lot: Lot, view: View, time: number, site?: BuildView) {
    const pieces = this.footprint(lot, site);
    const [x, , z] = site?.focusPoint ?? view.eye;
    const nearby: { p: Piece; d: number }[] = [];
    for (const p of pieces) {
      if (p.off || !lighting(p.k)) continue;
      const d = (p.x * tile - x) ** 2 + (p.z * tile - z) ** 2;
      if (d > 144 || (nearby.length === 3 && nearby[2].d <= d)) continue;
      nearby.push({ p, d });
      nearby.sort((a, b) => a.d - b.d);
      if (nearby.length > 3) nearby.pop();
    }
    return nearby.map(({ p, d }): [number, number, number, number] => {
      const at = baseOf(p),
        fire = p.k === 27;
      const t = time + p.x * 0.41 + p.z * 0.23;
      const power = fire ? 1.62 + 0.095 * Math.sin(t * 7.31) + 0.058 * Math.sin(t * 17.3) : 2.12;
      return [at[0], rise(pieces, at) + (fire ? 0.51 : 1.52), at[2], power * clamp((144 - d) / 69)];
    });
  }
  private models = new Map<number, Geometry[]>();
  private fruit = new Map<number, Geometry>();
  private guide?: Geometry;
  private marks?: Geometry[];
  private boards?: Geometry;
  private tools?: BenchScene;
  draw(
    lot: Lot,
    view: View,
    visible: (center: V, half: V | number) => boolean,
    site?: BuildView,
    now = 0,
    subject?: V,
  ) {
    if (site?.bench && lot.job) return (this.tools ??= new BenchScene()).draw(site.bench);
    const result: Model[] = [];
    if (!lot.pieces.length && !lot.job && !site) return result;
    const support = this.footprint(lot, site);
    const physical = physicalPieces(lot);
    const direction = subject && sub(subject, view.eye);
    const batches = new Map(lot.drying.map((d) => [d.rack, d]));
    const placed = (p: Piece, i?: number, preview = false) => {
      const pos = baseOf(p),
        item = designs[p.k];
      if (!visible(add(pos, [0, item.height / 2, 0]), [0.93, item.height / 2 + 0.23, 0.93])) return;
      if (item.layer === 'roof' && site?.layersHidden && (!preview || site.preview.length !== 1))
        return;
      if (
        direction &&
        item.layer !== 'ground' &&
        hitDistance(p, view.eye, direction, support, 0.26) <= 1
      )
        return;
      const dy = item.layer === 'ground' ? 0 : rise(support, pos);
      const start = site?.landing.get(layerKey(p)),
        elapsed = site && start !== undefined ? site.time - start : 1;
      if (elapsed < 0) return;
      const drop = 0.23 * clamp(1 - elapsed / 0.238) ** 2;
      const dist = Math.hypot(pos[0] - view.eye[0], pos[2] - view.eye[2]);
      const detail = dist < 12;
      const key = p.k * 32 + p.c * 8 + Number(detail) * 4 + Number(!!p.off);
      let meshes = this.models.get(key);
      if (!meshes) {
        meshes = carpentry(p.k, p.c, !p.off, detail);
        this.models.set(key, meshes);
      }
      const batch = i === undefined ? undefined : batches.get(i);
      if (batch && dist < 18 && !site?.framing) {
        const done = batch.until <= now,
          id = batch.kind * 4 + Number(done) * 2 + Number(detail);
        let slices = this.fruit.get(id);
        if (!slices) {
          slices = driedSlices(batch.kind, done, detail);
          this.fruit.set(id, slices);
        }
        result.push(instance(slices, add(pos, [0, dy + drop, 0]), (p.r * pi) / 2));
      }
      for (const mesh of meshes) {
        if (dist > 23 && mesh.texture === 'shadow') continue;
        // A low relief keeps wall tops over their footprints when choosing
        // two ground cells. Leave the real geometry and collision untouched.
        const relief = site?.framing && item.layer !== 'ground' ? ([1, 0.065, 1] as V) : undefined;
        result.push(
          instance(
            mesh,
            add(pos, [0, dy + (mesh.texture === 'shadow' ? 0 : drop), 0]),
            (p.r * pi) / 2,
            relief,
          ),
        );
      }
    };
    for (const [i, p] of physical.entries()) if (!site?.omit.includes(i)) placed(p, i);
    if (lot.job && physical.length === lot.pieces.length)
      result.push(instance((this.boards ??= staging()), baseOf(lot.job.pieces[0])));
    if (site) {
      if (site.grid) {
        const [x, , z] = site.focusPoint;
        result.push(
          instance((this.guide ??= guides()), [
            Math.round(x / tile) * tile,
            0.073,
            Math.round(z / tile) * tile,
          ]),
        );
      }
      const items = site.preview.length
        ? site.preview
        : site.selected >= 0
          ? [lot.pieces[site.selected]]
          : (lot.job?.pieces ?? []);
      const shown = new Set<number>();
      for (const [i, p] of site.preview.entries())
        if (!site.invalid.has(square(p))) placed(p, site.omit[i], true);
      this.marks ??= [mark(false), mark(true)];
      for (const p of items) {
        if (!p || shown.has(square(p))) continue;
        shown.add(square(p));
        result.push(
          instance(
            this.marks[Number(!!site.error && site.invalid.has(square(p)))],
            add(baseOf(p), [0, 0.089, 0]),
            (p.r * pi) / 2,
          ),
        );
      }
    }
    return result;
  }
}
