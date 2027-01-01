import type { Game, Page } from './Game';
import { freePoint, nearestPlot } from './Camera';
import { atPlot } from './Botany';
import { BuildView, baseOf, pinAt } from './BuildView';
import { onBench } from './BenchScene';
import {
  drawBox,
  stamp,
  storeSketch,
  sizeOf,
  type Point,
  type Selection,
  type SketchPiece,
} from './Blueprint';
import { type V, add, clamp, len, pi, pointAt, project, rad, sub } from './Geometry';
import { type Save } from './Orchard';
import { rowName } from './Crops';
import {
  cancelWork,
  collectDried,
  drawWell,
  dryFruit,
  limits,
  packPiece,
  placementError,
  purchaseSupply,
  relocateGroup,
  removalError,
  square,
  startWork,
  wellRow,
  workStep,
  yardMarkers,
} from './Construction';
import {
  designs,
  dirs,
  draft,
  lighting,
  quote,
  sets,
  stages,
  stockItems,
  tile,
  type Lot,
  type Method,
  type Piece,
  type Plan,
} from './Joinery';
import { mid } from './Board';
import { Workbench } from './Workbench';
import { avoidBuildings, screened, physicalPieces, walkOut } from './Walkways';
type Screen =
  | 'guide'
  | 'catalog'
  | 'supply'
  | 'item'
  | 'site'
  | 'bill'
  | 'stop'
  | 'dryer'
  | 'sketch'
  | 'slots'
  | 'replace'
  | 'erase';
type Mode = 'place' | 'move' | 'edit' | 'work' | 'finish' | 'box';
export const singles: Plan[] = designs.map((a, k) => ({
  name: a.name,
  icon: a.icon,
  cells: [[0, 0, k]],
}));
export const plans = singles.concat(sets);
export const groups = [
  { name: '铺地', ids: [0, 1, 2, 3, 4, 5] },
  { name: '围墙', ids: [6, 7, 8, 9, 10, 11] },
  { name: '屋架', ids: [12, 13, 14, 15, 16] },
  { name: '生活', ids: [17, 18, 19, 20, 21, 24, 22, 23, 25, 26, 27] },
  { name: '组合', ids: sets.map((_, i) => i + singles.length) },
  { name: '我的', ids: [] },
];
const useLabels: Record<number, string> = {
  17: '坐下',
  19: '熄灯',
  20: '摆摊卖果',
  21: '打水',
  23: '招呼伙伴',
  24: '晒果干',
  27: '熄火',
};
type Draft = {
  recipe: number;
  slot: number;
  sketch?: SketchPiece[];
  x: number;
  z: number;
  r: number;
  c: number;
  count: number;
  width: number;
  method: Method;
};
export class Builder {
  screen: Screen = 'catalog';
  funding = false;
  // A draft belongs to a garden within one play session. No money or
  // inventory can be restored from a draft, including after a city change.
  private parked = new WeakMap<Save, Map<number, Draft>>();
  canResume(s: Save) {
    return !s.lot.job && !!this.parked.get(s)?.has(s.climate.city);
  }
  earn(g: Game) {
    if (this.screen !== 'bill' || this.mode !== 'place' || g.saving || g.visitor) return;
    if (g.save.basket.some(Boolean)) {
      this.funding = true;
      g.go('basket');
    } else {
      // Until the player returns to this garden's builder, keep the
      // unpaid cursor in memory. No lot is reserved and nothing is spent.
      const safe = this.parked.get(g.save) ?? new Map<number, Draft>();
      const { recipe, slot, sketch, x, z, r, c, count, width, method } = this;
      safe.set(g.save.climate.city, {
        recipe,
        slot,
        sketch: sketch?.map((p) => ({ ...p })),
        x,
        z,
        r,
        c,
        count,
        width,
        method,
      });
      this.parked.set(g.save, safe);
      this.history = [];
      g.play();
      g.message('先去摘果，点「继续备料」回到原方案', 3);
    }
  }
  mode: Mode = 'place';
  view = new BuildView();
  backPage: Page = 'play';
  supplyBack: Screen = 'catalog';
  tab = 4;
  page = 0;
  shelf = 0;
  supplyPage = 0;
  item = 0;
  qty = 1;
  recipe = 0;
  x = 0;
  z = 0;
  r = 0;
  c = 0;
  count = 1;
  width = 1;
  method: Method = 0;
  billPage = 0;
  fruit = 0;
  rack = -1;
  pulse = -5;
  last: Piece[] = [];
  selection?: Selection;
  corner?: Point;
  sketch?: SketchPiece[];
  slot = 0;
  private savedView?: { yaw: number; overhead: boolean; layersHidden: boolean };
  bench = new Workbench();
  private finger?: number;
  private table?: ReturnType<typeof onBench>;
  private benchPoint(g: Game, x: number, y: number) {
    const t = this.table;
    return t ? [mid + ((x - mid - t.x) * 120) / t.span, (y - t.y) * 0.33] : [x, y - (g.h - 130)];
  }
  private handStep = -1;
  private nextToolSound = 0;
  private contact(g: Game) {
    if (g.clock < this.nextToolSound) return;
    const sound = this.bench.sound;
    this.nextToolSound = g.clock + (sound === 'stitch' ? 0.073 : sound === 'clay' ? 0.1 : 0.15);
    g.audio(sound);
  }
  private continuous = false;
  get canRepeat() {
    return this.continuous && this.recipe < singles.length;
  }
  grab(g: Game, id: number, x: number, y: number) {
    const job = g.save.lot.job;
    if (this.screen !== 'site' || this.mode !== 'work' || !job || !this.view.bench) return false;
    const step = stages(job)[job.step];
    if (step.items.length) return false;
    if (this.finger === undefined) {
      const strip = Math.abs(y - (g.h - 130)) <= 33 && Math.abs(x - mid) <= 155;
      const t = onBench(this.view.view);
      if (
        !strip &&
        (!Number.isFinite(t.span) ||
          t.span <= 0 ||
          Math.abs(x - mid - t.x) > 1.47 * t.span ||
          Math.abs(y - t.y) > t.span * 1.02 ||
          y < g.safeY(39) + 56 ||
          y >= g.h - 249)
      )
        return false;
      this.table = strip ? undefined : t;
      this.finger = id;
      this.handStep = job.step;
      const [u, v] = this.benchPoint(g, x, y);
      const before = this.bench.effort;
      this.bench.begin(step.label, u, v);
      if (this.bench.effort > before) this.contact(g);
      g.dirty = true;
    }
    return true;
  }
  stroke(g: Game, id: number, x: number, y: number) {
    if (this.finger !== id) return false;
    const before = this.bench.effort;
    const [u, v] = this.benchPoint(g, x, y);
    this.bench.drag(u, v);
    if (this.bench.effort > before) this.contact(g);
    g.dirty = true;
    return true;
  }
  release(g: Game, id: number, x: number, y: number) {
    if (!this.stroke(g, id, x, y)) return false;
    this.finger = undefined;
    if (this.bench.effort === 1) this.work(g, this.handStep);
    return true;
  }
  cancel(id?: number) {
    if (id == null || id === this.finger) this.finger = undefined;
  }
  private seat?: { feet: V; yaw: number; pitch: number };
  private history: Pick<Lot, 'pieces' | 'stock' | 'drying'>[] = [];
  get scene() {
    return this.screen === 'site' || this.screen === 'bill' || this.screen === 'stop';
  }
  get editable() {
    return this.mode === 'place' || this.mode === 'move';
  }
  get repeat() {
    return !this.sketch && this.mode === 'place' && this.recipe < 12;
  }
  get name() {
    return this.sketch
      ? this.mode === 'move'
        ? '整组搬移'
        : '图纸 ' + (this.slot + 1)
      : plans[this.recipe].name;
  }
  private leaveBox() {
    if (this.savedView) Object.assign(this.view, this.savedView);
    this.savedView = undefined;
    this.view.framing = false;
    this.corner = undefined;
    this.selection = undefined;
  }
  reset() {
    this.funding = false;
    this.leaveBox();
    this.sketch = undefined;
    this.finger = undefined;
    this.continuous = false;
    this.bench = new Workbench();
    this.view = new BuildView();
    this.history = [];
    this.last = [];
    this.seat = undefined;
    this.pulse = -5;
  }
  show(g: Game, screen: Screen) {
    this.screen = screen;
    g.go('build');
  }
  private start(g: Game) {
    this.reset();
    this.view.size = g.save.plots.length;
    this.backPage = g.page === 'shop' ? 'shop' : 'play';
    this.view.focusPoint = add(g.camera.feet, rad(-g.camera.yaw, -4.1));
    this.view.focusPoint[1] = 0;
  }
  enter(g: Game) {
    if (g.visitor || g.save.welcome || g.saving) return;
    this.start(g);
    if (g.save.lot.job) return this.resume(g);
    const safe = this.parked.get(g.save),
      draft = safe?.get(g.save.climate.city);
    if (draft) {
      safe!.delete(g.save.climate.city);
      Object.assign(this, draft);
      this.mode = 'place';
      this.billPage = 0;
      this.continuous = !draft.sketch;
      this.update(g, true);
      return this.show(g, this.view.error ? 'site' : 'bill');
    }
    this.show(g, g.save.buildGuide ? 'catalog' : 'guide');
  }
  guide(g: Game, tryFloor: boolean) {
    if (!g.save.buildGuide) {
      g.save.buildGuide = true;
      void g.persist();
    }
    if (tryFloor) this.choose(g, 0);
    else this.show(g, 'catalog');
  }
  market(g: Game) {
    if (g.visitor || g.save.welcome) return;
    if (g.page !== 'build') this.start(g);
    this.supplyBack = g.page === 'build' ? this.screen : 'supply';
    this.shelf = 0;
    this.supplyPage = 0;
    this.show(g, 'supply');
  }
  back(g: Game) {
    if (g.saving) return;
    switch (this.screen) {
      case 'guide':
        return this.guide(g, false);
      case 'dryer':
        return g.play();
      case 'item':
        return this.show(g, 'supply');
      case 'sketch':
        return this.show(g, 'catalog');
      case 'slots':
        return this.show(g, 'site');
      case 'replace':
        return this.show(g, 'slots');
      case 'erase':
        return this.show(g, 'sketch');
      case 'supply':
        if (this.supplyBack !== 'supply') return this.show(g, this.supplyBack);
        break;
      case 'stop':
      case 'bill':
        return this.show(g, 'site');
      case 'site':
        if (this.mode === 'move') return this.edit(g, this.view.omit[0]);
        if (this.mode === 'box') return this.edit(g, this.view.selected);
        if (this.mode !== 'work') return this.show(g, 'catalog');
        break;
    }
    this.close(g);
  }
  close(g: Game) {
    const page = this.backPage;
    this.reset();
    let moved = false;
    if (g.camera.area === 'orchard' && g.camera.mode === 'walk') {
      const built = physicalPieces(g.save.lot),
        safe = walkOut(built, g.save.plots.length);
      const target = safe(g.camera.feet);
      moved = target !== g.camera.feet;
      g.camera.feet = freePoint(target, g.save, 0.32);
      for (const pet of g.yard.kennel.pets) pet.pos = avoidBuildings(safe(pet.pos), built, 0.27);
    }
    g.go(page);
    if (moved) g.message('原地已围住，已移到旁边的空地');
  }
  private transaction(g: Game, change: (s: Save) => boolean, receipt: () => void) {
    if (g.visitor || g.busy || g.saving || g.hidden) return;
    const city = g.save.climate.city;
    void g.trade((n) => n.climate.city === city && change(n), receipt, true);
  }
  buy(g: Game, craft = false) {
    const id = this.item,
      n = this.qty;
    this.transaction(
      g,
      (s) => purchaseSupply(s, id, n, craft),
      () => {
        this.history = [];
        g.audio(craft ? 'drop' : 'coin');
        g.message((craft ? '已加工' : '已入库') + ' · ' + stockItems[id].name + ' × ' + n);
      },
    );
  }
  private parts() {
    if (this.sketch) return stamp(this.sketch, this.x, this.z, this.r, this.c);
    const cells = plans[this.recipe].cells;
    if (!this.repeat || this.count * this.width === 1)
      return draft(cells, this.x, this.z, this.r, this.c);
    return draft(
      Array.from({ length: this.count * this.width }, (_, i) => [
        i % this.count,
        Math.floor(i / this.count),
        this.recipe,
      ]),
      this.x,
      this.z,
      this.r,
      this.c,
    );
  }
  update(g: Game, center = false) {
    const v = this.view;
    v.preview = this.parts();
    if (v.preview.length === 1) this.reveal(g, v.preview[0]);
    else if (this.repeat && designs[this.recipe].layer === 'ground')
      for (const p of v.preview) this.reveal(g, p);
    if (this.mode === 'move')
      v.preview.forEach((p, j) => {
        const old = g.save.lot.pieces[v.omit[j]];
        if (old?.off !== undefined) p.off = old.off;
      });
    v.error = placementError(g.save, v.preview, v.omit);
    v.invalid.clear();
    if (v.error) {
      const groups = new Map<number, Piece[]>();
      for (const p of v.preview) {
        const key = square(p);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(p);
      }
      for (const [key, pieces] of groups)
        if (placementError(g.save, pieces, v.omit)) v.invalid.add(key);
      if (!v.invalid.size) for (const key of groups.keys()) v.invalid.add(key);
    }
    if (center) v.aim(v.preview);
    g.dirty = true;
  }
  choose(g: Game, index: number, sketch?: SketchPiece[]) {
    if (g.save.lot.job) return this.resume(g);
    const v = this.view;
    this.mode = 'place';
    this.sketch = sketch;
    this.continuous = !sketch;
    v.range = Math.min(10, v.range);
    v.omit = [];
    v.selected = -1;
    v.grid = true;
    this.count = this.width = 1;
    this.recipe = index;
    this.r = 0;
    this.c = sketch ? -1 : 0;
    this.method = 0;
    v.layersHidden = false;
    const x = Math.round(v.focusPoint[0] / tile),
      z = Math.round(v.focusPoint[2] / tile);
    this.x = x;
    this.z = z;
    // Find an actually usable spot, including a matching post for a roof.
    let best = Infinity;
    if (!sketch && index < singles.length && designs[index].layer === 'roof') {
      for (const p of g.save.lot.pieces)
        if (p.k === 12) {
          const score = Math.hypot(p.x - x, p.z - z);
          if (score < best && !placementError(g.save, [{ ...p, k: index }])) {
            this.x = p.x;
            this.z = p.z;
            this.r = p.r;
            best = score;
          }
        }
    } else {
      for (let i = -6; i <= 6; i++)
        for (let j = -6; j <= 6; j++) {
          const score = Math.hypot(i, j);
          if (score >= best) continue;
          const sample = sketch
            ? stamp(sketch, x + i, z + j, 0)
            : draft(plans[index].cells, x + i, z + j);
          if (!placementError(g.save, sample)) {
            best = score;
            this.x = x + i;
            this.z = z + j;
          }
        }
    }
    if (!sketch && index === 17) {
      // Point a newly placed chair towards a clear view. The player can
      // always rotate it, including to face a nearby table or campfire.
      const list = physicalPieces(g.save.lot);
      const eye: V = [this.x * tile, 1.22, this.z * tile];
      for (let r = 0; r < 4; r++) {
        const [dx, dz] = dirs[r];
        if (screened(list, eye, add(eye, rad((r * pi) / 2, 2.3)))) continue;
        if (
          list.some(
            (p) =>
              designs[p.k].layer === 'furniture' &&
              designs[p.k].height > 1 &&
              [1, 2].some((n) => p.x === this.x + dx * n && p.z === this.z + dz * n),
          )
        )
          continue;
        this.r = r;
        break;
      }
    }
    this.update(g, true);
    this.show(g, 'site');
  }
  again(g: Game) {
    if (!this.canRepeat || this.mode !== 'finish' || !this.last.length || g.save.lot.job) return;
    const [dx, dz] = dirs[this.r];
    const { left, right, back, front } = limits(g.save.plots.length);
    // Extend the same row first, then try the two adjoining rows. A free
    // first tile is not enough for a rotated deck or a run of shared edges.
    const neighbours = [
      [dz * this.count, -dx * this.count],
      [-dz * this.count, dx * this.count],
      [dx * this.width, dz * this.width],
      [-dx * this.width, -dz * this.width],
    ]
      .map(([x, z]) => this.last.map((p) => ({ ...p, x: p.x + x, z: p.z + z })))
      .filter((row) =>
        row.every((p) => p.x >= left && p.x <= right && p.z >= back && p.z <= front),
      );
    // If boxed in, keep the nearest attempted extension editable with the
    // normal placement error. Never jump to a distant site or start work here.
    const next =
      neighbours.find((row) => !placementError(g.save, row)) ?? neighbours[0] ?? this.last;
    this.x = next[0].x;
    this.z = next[0].z;
    this.mode = 'place';
    this.view.grid = true;
    this.update(g, true);
    this.show(g, 'site');
  }
  get canUndo() {
    return this.history.length > 0;
  }
  private remember(lot: Lot) {
    this.history.push({ pieces: lot.pieces, stock: lot.stock, drying: lot.drying });
    if (this.history.length > 18) this.history.shift();
  }
  undo(g: Game) {
    const prior = this.history[this.history.length - 1];
    if (!prior || g.save.lot.job) return;
    this.transaction(
      g,
      (s) => {
        s.lot.pieces = prior.pieces;
        s.lot.stock = prior.stock;
        s.lot.drying = prior.drying;
        return true;
      },
      () => {
        this.history.pop();
        this.edit(g, -1);
        g.audio('drop');
        g.message('已撤销上次整理');
      },
    );
  }
  private reveal(g: Game, p?: Piece) {
    if (!p) return;
    const layer = designs[p.k].layer;
    if (layer === 'roof') this.view.layersHidden = false;
    else if (
      layer !== 'edge' &&
      g.save.lot.pieces.some((q) => square(p) === square(q) && designs[q.k].layer === 'roof')
    )
      this.view.layersHidden = true;
  }
  edit(g: Game, i = -1) {
    if (g.save.lot.job) return this.resume(g);
    this.leaveBox();
    this.sketch = undefined;
    const v = this.view,
      list = g.save.lot.pieces;
    this.mode = 'edit';
    v.selected = list[i] ? i : -1;
    this.reveal(g, list[i]);
    v.omit = [];
    v.preview = [];
    v.error = '';
    v.grid = true;
    if (i >= 0 && list[i]) v.aim([list[i]]);
    this.show(g, 'site');
  }
  openSketch(g: Game, slot: number) {
    this.slot = slot;
    if (g.save.blueprints[slot]) this.show(g, 'sketch');
    else this.frame(g, slot);
  }
  frame(g: Game, slot = -1) {
    const all = g.save.lot.pieces;
    if (!all.length) return g.message('先搭好一处庭院，再来框选图纸');
    const v = this.view;
    this.slot = slot;
    this.mode = 'box';
    this.savedView = { yaw: v.yaw, overhead: v.overhead, layersHidden: v.layersHidden };
    v.yaw = 0;
    v.framing = v.overhead = v.layersHidden = v.grid = true;
    v.preview = [];
    v.error = '';
    v.omit = [];
    v.range = 10;
    const { left, back, w, d } = sizeOf(all);
    const area = drawBox(all, { x: left, z: back }, { x: left + w - 1, z: back + d - 1 });
    this.corner = undefined;
    this.selection = area.error ? undefined : area;
    v.aim(this.selection ? all : [all[v.selected] ?? all[all.length - 1]]);
    this.show(g, 'site');
  }
  moveBox(g: Game) {
    const selection = this.selection;
    if (!selection || selection.error) return;
    this.leaveBox();
    const v = this.view;
    this.mode = 'move';
    v.omit = selection.ids;
    v.selected = -1;
    this.sketch = selection.sketch;
    this.x = selection.origin.left;
    this.z = selection.origin.back;
    this.r = 0;
    this.c = -1;
    this.update(g, true);
  }
  saveBox(g: Game, slot: number) {
    const selection = this.selection;
    if (!selection || selection.error) return;
    if (slot < 0) return this.show(g, 'slots');
    this.slot = slot;
    if (g.save.blueprints[slot] && this.screen !== 'replace') return this.show(g, 'replace');
    this.transaction(
      g,
      (s) => storeSketch(s, slot, selection.sketch),
      () => {
        this.leaveBox();
        this.tab = 5;
        this.page = 0;
        this.show(g, 'catalog');
        g.message('图纸 ' + (slot + 1) + ' 已保存，各园都能用');
      },
    );
  }
  erase(g: Game) {
    if (this.screen !== 'erase') return;
    this.transaction(
      g,
      (s) => storeSketch(s, this.slot, null),
      () => {
        this.show(g, 'catalog');
        g.message('图纸已删除，院子里的实物保留');
      },
    );
  }
  move(g: Game) {
    const v = this.view,
      p = g.save.lot.pieces[v.selected];
    if (!p) return;
    v.omit = [v.selected];
    v.selected = -1;
    this.x = p.x;
    this.z = p.z;
    this.r = p.r;
    this.c = p.c;
    this.mode = 'move';
    this.recipe = p.k;
    this.count = this.width = 1;
    this.update(g, true);
  }
  applyEdit(g: Game, pack = false) {
    const v = this.view,
      i = pack ? v.selected : v.omit[0],
      lot = g.save.lot;
    if (i < 0 || !lot.pieces[i]) return;
    const reason = pack ? removalError(g.save, i) : v.error;
    if (reason) return g.message(reason);
    this.transaction(
      g,
      (s) => (pack ? packPiece(s, i) : relocateGroup(s, v.omit, v.preview)),
      () => {
        this.remember(lot);
        g.audio('drop');
        this.edit(g, pack ? -1 : i);
        g.message(pack ? '已收回成品，随时免费再放' : '位置与配色已更新');
      },
    );
  }
  touch(g: Game, x: number, y: number) {
    if (
      this.screen !== 'site' ||
      g.visitor ||
      y > g.h - 243 ||
      y < g.belowMenu(195, g.safeY(39), 365, 54) + 26
    )
      return;
    const v = this.view;
    if (this.mode === 'box') {
      const cell = v.ground(x, y);
      if (!cell) return;
      this.selection = drawBox(g.save.lot.pieces, this.corner ?? cell, cell);
      this.corner = this.corner ? undefined : cell;
      g.audio('tap');
    } else if (this.editable) {
      const cell = v.ground(x, y);
      if (!cell) return;
      this.x = cell.x;
      this.z = cell.z;
      this.update(g);
      g.audio('tap');
    } else if (this.mode === 'edit') {
      const i = v.pick(x, y, g.save.lot);
      const list = g.save.lot.pieces;
      v.selected = i >= 0 && v.selected === i ? this.nextLayer(g) : i;
      this.reveal(g, list[v.selected]);
      if (i >= 0) g.audio('tap');
    }
  }
  nextLayer(g: Game) {
    const list = g.save.lot.pieces,
      i = this.view.selected;
    if (!list[i]) return -1;
    for (let n = 1; n < list.length; n++) {
      const j = (n + i) % list.length;
      if (
        square(list[i]) === square(list[j]) &&
        (!this.view.layersHidden || designs[list[j].k].layer !== 'roof')
      )
        return j;
    }
    return i;
  }
  locate(g: Game, plot: number, work = false) {
    const marker = yardMarkers(g.garden).get(plot);
    if (!marker) return;
    if (!g.visitor && work && marker.work && g.save.lot.job) {
      this.start(g);
      return this.resume(g);
    }
    const match = marker.piece;
    if (match < 0) return;
    if (g.visitor || g.save.lot.job) return this.look(g, [g.garden.lot.pieces[match]]);
    this.start(g);
    this.edit(g, match);
  }
  private resume(g: Game) {
    const job = g.save.lot.job!;
    this.mode = 'work';
    this.view.omit = [];
    this.view.selected = -1;
    this.bench = new Workbench();
    const current = stages(job)[job.step];
    this.bench.action = current.label;
    this.view.bench = current.items.length ? undefined : this.bench;
    this.view.grid = false;
    this.view.layersHidden = current.items.some((p) => designs[p.k].layer === 'furniture');
    this.view.preview = [];
    this.view.error = '';
    this.view.aim(job.pieces);
    this.show(g, 'site');
  }
  bill(s: Save, method = this.method) {
    return quote(
      this.view.preview.map((p) => p.k),
      s.lot.stock,
      method,
    );
  }
  private finish(g: Game, pieces: Piece[]) {
    this.view.bench = undefined;
    this.last = pieces;
    this.mode = 'finish';
    this.view.preview = [];
    this.view.omit = [];
    this.view.selected = -1;
    this.view.layersHidden = this.view.grid = false;
    this.view.aim(pieces);
    this.show(g, 'site');
    this.feedback(g, true);
  }
  confirm(g: Game, price: number) {
    if (this.screen !== 'bill' || g.visitor || this.mode !== 'place') return;
    const add = this.view.preview,
      method = this.method;
    const err = placementError(g.save, add);
    if (err || this.bill(g.save).cost !== price) return g.message(err || '用量有变化，请重新确认');
    this.transaction(
      g,
      (s) => startWork(s, add, method, price),
      () => {
        this.history = [];
        if (g.save.lot.job) {
          this.resume(g);
          g.audio('drop');
        } else {
          if (!g.save.reduced) this.view.animate(add, g.clock);
          this.finish(g, add);
        }
      },
    );
  }
  private feedback(g: Game, done = false, fit = true) {
    if (done || fit) g.audio(done ? 'magic' : 'knock');
    if (!g.save.reduced) this.pulse = g.clock;
    if (g.save.buzz)
      try {
        g.host.buzz?.();
      } catch {}
  }
  work(g: Game, step: number, part?: number) {
    const j = g.save.lot.job;
    if (this.mode !== 'work' || !j || j.step !== step || this.screen !== 'site') return;
    const seq = stages(j),
      stage = seq[step];
    const batch =
      part === undefined ? stage.items.filter((_, i) => !j.built.includes(i)) : [stage.items[part]];
    this.transaction(
      g,
      (s) => workStep(s, step, part),
      () => {
        if (!stage.items.length) this.contact(g);
        this.bench = new Workbench();
        this.finger = undefined;

        if (!g.save.reduced) this.view.animate(batch, g.clock);
        const current = g.save.lot.job;
        if (!current) return this.finish(g, j.pieces);
        this.bench.action = seq[current.step].label;
        this.view.bench = seq[current.step].items.length ? undefined : this.bench;
        this.view.layersHidden = seq[current.step].items.some(
          (p) => designs[p.k].layer === 'furniture',
        );
        this.feedback(g, false, stage.items.length > 0);
        if (current.step !== step) g.message(stage.label + '完成', 1.2);
      },
    );
  }
  stop(g: Game) {
    this.transaction(g, cancelWork, () => {
      this.view.bench = undefined;
      this.show(g, 'catalog');
      g.message('用料已回本园仓库，金币不退还');
    });
  }
  look(g: Game, items = this.last) {
    if (!items.length || !items[0]) return;
    const s = g.garden,
      gate = items.find((p) => p.k === 10),
      p = gate ?? items.find((p) => useLabels[p.k]) ?? items[0];
    const xx = items.map((q) => q.x * tile),
      zz = items.map((q) => q.z * tile);
    const width = Math.max(...xx) - Math.min(...xx) + tile,
      depth = Math.max(...zz) - Math.min(...zz) + tile;
    const center: V = [
      (Math.max(...xx) + Math.min(...xx)) / 2,
      0,
      (Math.max(...zz) + Math.min(...zz)) / 2,
    ];
    const h = Math.max(...items.map((q) => designs[q.k].height));
    const target = add(center, [0, Math.max(0.16, h * 0.46), 0]);
    const span = p.r % 2 ? depth : width,
      length = p.r % 2 ? width : depth;
    const distance = clamp(
      length * 0.5 + span * Math.max(1.33, (g.h / g.w) * (gate ? 0.99 : 0.81)),
      2.64,
      p.k === 27 && items.length <= 5 ? 4.74 : 14,
    );
    const list = physicalPieces(s.lot);
    // Favour a clear sight line to a new doorway or hearth. An older
    // chair, lamp or tree at the lens shouldn't fill the entire view.
    const obstruction = (eye: V, goal: V) => {
      const dx = goal[0] - eye[0],
        dz = goal[2] - eye[2];
      const length2 = Math.max(0.01, dx * dx + dz * dz);
      const covers = (at: V, r: number, height: number) => {
        const x = at[0] - eye[0],
          z = at[2] - eye[2];
        const f = (x * dx + z * dz) / length2;
        return (
          f >= -0.04 &&
          f < 0.97 &&
          eye[1] + (goal[1] - eye[1]) * f < height &&
          (x - dx * f) ** 2 + (z - dz * f) ** 2 < r * r
        );
      };
      for (const item of list) {
        const d = designs[item.k];
        if (
          d.layer === 'furniture' &&
          covers(baseOf(item), item.k === 19 ? 0.22 : 0.51, d.height + 0.17)
        )
          return 3;
      }
      for (let i = 0; i <= 10; i++) {
        const slot = nearestPlot(
          [eye[0] + (dx * i) / 10, 0, eye[2] + (dz * i) / 10],
          s.plots.length,
        );
        if (s.plots[slot] && covers(atPlot(slot), 0.98, 2.4)) return 3;
      }
      return 0;
    };
    const entrance = gate ? pinAt(gate) : target;
    entrance[1] = Math.min(entrance[1], 1.23);
    const safe = walkOut(list, s.plots.length);
    let best = Infinity,
      feet: V = center;
    for (const offset of [-0.21, 0.24, 0, -0.53, 0.69, -0.93, 1.1, 1.65, -1.65, pi]) {
      const ideal = add(center, rad((p.r * pi) / 2 + offset, distance));
      const q = freePoint(safe(ideal), s, 0.36);
      const eye = add(q, [0, 1.55, 0]);
      const score =
        len(sub(q, ideal)) +
        Math.abs(offset + 0.21) * 0.32 +
        (screened(list, eye, entrance) ? 8 : obstruction(eye, entrance));
      if (score < best) {
        feet = q;
        best = score;
      }
    }
    const { yaw, pitch } = pointAt(add(feet, [0, 1.54, 0]), target);
    g.camera.place('orchard', feet, yaw, pitch - 0.037);
    this.reset();
    g.go('play');
  }
  stand(g: Game) {
    if (!this.seat) return;
    const { feet, yaw, pitch } = this.seat;
    g.camera.place('orchard', feet, yaw, pitch);
    this.seat = undefined;
    g.go('play');
  }
  dry(g: Game, collect: boolean) {
    this.transaction(
      g,
      (s) => (collect ? collectDried(s, this.rack) : dryFruit(s, this.fruit, this.rack)),
      () => {
        if (collect) g.audio('coin');
        else g.audio('drop');
        g.play();
        g.message(collect ? '果干已售出，金币到账' : '已上架晾晒，一分半后可取');
      },
    );
  }
  actions(g: Game) {
    const s = g.save,
      c = g.camera;
    if (g.visitor || c.sitting || g.quiet || c.area !== 'orchard' || c.mode !== 'walk') return;
    const things = s.lot.pieces
      .flatMap((p, i) => {
        if (!useLabels[p.k]) return [];
        const d = len(sub(baseOf(p), c.feet));
        if (d >= 5.25) return [];
        const center = pinAt(p);
        center[1] = clamp(center[1] * 0.71, 0.28, 1.46);
        const pt = project(c.view, center);
        if (
          pt.z <= 0.12 ||
          pt.x < -38 ||
          pt.x > g.w + 38 ||
          pt.y <= 0 ||
          pt.y > g.h * 1.23 ||
          screened(physicalPieces(s.lot), c.view.eye, center)
        )
          return [];
        return [
          {
            p,
            i,
            pt,
            score: d * 0.064 + Math.abs(pt.x - g.w / 2) / g.w + 0.7 * Math.abs(pt.y / g.h - 0.475),
          },
        ];
      })
      .sort((a, b) => a.score - b.score);
    if (!things.length) return;
    const { p, i } = things[0];
    const batch = s.lot.drying.find((d) => d.rack === i);
    const label =
      lighting(p.k) && p.off
        ? p.k === 27
          ? '点火'
          : '开灯'
        : batch
          ? batch.until <= s.now
            ? '收果干'
            : '看晾架'
          : useLabels[p.k];
    const marks: { x: number; y: number }[] = [];
    for (const { p, i, pt } of things) {
      const x = pt.x - g.pad,
        y = pt.y;
      if (
        y < 144 ||
        y > g.h - 229 ||
        x < g.left + 78 ||
        x > g.right - 78 ||
        marks.some((m) => Math.hypot(x - m.x, y - m.y) < 59)
      )
        continue;
      marks.push({ x, y });
      if (!p.off) g.p.image('halo', x, y, 42, 19);
      g.hit('interact-' + i, designs[p.k].name, x, y, 53, 52, () => this.use(g, i));
      if (marks.length === 4) break;
    }
    g.button('use-piece', label, mid, g.h - 139, 126, () => this.use(g, i), 'green', 44, 16);
  }
  private use(g: Game, i: number) {
    if (g.visitor) return;
    const s = g.save,
      p = s.lot.pieces[i];
    if (!p) return;
    if (p.k === 17) {
      const camera = g.camera;
      this.seat = { feet: camera.feet, yaw: camera.yaw, pitch: camera.pitch };
      camera.place(
        'orchard',
        add(baseOf(p), rad((p.r * pi) / 2, 0.12)),
        pi - (p.r * pi) / 2,
        -0.078,
      );
      camera.sitting = true;
      return g.go('play');
    }
    if (p.k === 20) return g.go('basket');
    if (p.k === 23) {
      if (!s.pets) return g.message('领养一只小猫或小狗，再来这里招呼它');
      const door = baseOf(p),
        yaw = (p.r * pi) / 2;
      const pets = g.yard.kennel.pets
        .slice()
        .sort((a, b) => len(sub(a.pos, door)) - len(sub(b.pos, door)));
      pets.forEach((pet, i) => {
        const side = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.3;
        pet.bedtime(s, add(add(door, rad(yaw, 1.27)), rad(yaw + pi / 2, side)));
      });
      g.message('伙伴正走向小窝，准备打个盹');
      return g.audio('heart');
    }
    if (p.k === 24) {
      this.rack = i;
      this.fruit = Math.max(
        0,
        s.basket.findIndex((n) => n >= 3),
      );
      return this.show(g, 'dryer');
    }
    if (p.k === 21) {
      const row = wellRow(s, p);
      if (!row.length) return g.message('没有待浇水的种子，先去地图播种');
      return this.transaction(
        g,
        (n) => drawWell(n, i),
        () => {
          g.audio('water');
          g.message('打水浇好 ' + rowName(row[0])[0] + ' 排 ' + row.length + ' 棵树');
        },
      );
    }
    if (lighting(p.k))
      this.transaction(
        g,
        (n) => {
          n.lot.pieces[i].off = !p.off;
          return true;
        },
        () => {
          g.audio(p.off ? 'magic' : 'tap');
          g.message(p.off ? '已点亮，夜里更好看' : '已熄灭');
        },
      );
  }
}
