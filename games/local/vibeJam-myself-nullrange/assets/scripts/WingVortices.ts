import { Material, MeshRenderer, Node, primitives, utils } from 'cc';
import { craftById } from './core/content';
import { airframeSamples } from './core/flight-geometry';
import type { Point, State } from './core/rules';

// Both vortices share a single dynamic mesh. Geometry lives relative to this tick's aircraft
// so crossings of a world tile never break a trail or force a mesh allocation.
const LENGTH = 15;
export class WingVortices {
  private tick = -1;
  private track: { tick: number; tips: Point[] }[] = [];
  private geometry: primitives.IDynamicGeometry = {
    positions: new Float32Array(2 * LENGTH * 2 * 3),
    uvs: new Float32Array(2 * LENGTH * 2 * 2),
    indices16: new Uint16Array(2 * (LENGTH - 1) * 6),
    minPos: { x: -128, y: -128, z: -128 },
    maxPos: { x: 128, y: 128, z: 128 },
  };
  private mesh;
  constructor(
    private node: Node,
    private material: Material,
  ) {
    const geo = this.geometry;
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < LENGTH; i++) {
        const j = k * LENGTH + i;
        geo.uvs!.set([0, i / (LENGTH - 1), 1, i / (LENGTH - 1)], 4 * j);
        const v = j * 2;
        if (i < LENGTH - 1) geo.indices16!.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], 6 * (j - k));
      }
    this.mesh = utils.MeshUtils.createDynamicMesh(0, geo, undefined, {
      maxSubMeshes: 1,
      maxSubMeshVertices: 4 * LENGTH,
      maxSubMeshIndices: 12 * (LENGTH - 1),
    });
    const r = node.addComponent(MeshRenderer);
    r.mesh = this.mesh;
    r.setSharedMaterial(material, 0);
    node.active = false;
  }
  update(s: State, visible: boolean) {
    if (!visible || s.tick < this.tick || s.tick - this.tick > 12) {
      this.track.length = 0;
      this.tick = -1;
      this.node.active = false;
    }
    if (!visible || this.tick === s.tick) return;
    this.tick = s.tick;
    const p = s.player;
    this.track.unshift({
      tick: s.tick,
      tips: airframeSamples(p, (craftById(s.craft.id) ?? s.craft).samples.slice(1, 3)),
    });
    while (this.track.length > LENGTH || s.tick - this.track[this.track.length - 1].tick > 15)
      this.track.pop();
    this.node.active = this.track.length >= 2;
    if (!this.node.active) return;
    this.node.setPosition(p.x, p.y, p.z);
    const width = (s.boosting ? 0.95 : 0.41) + Math.abs(p.roll) * 0.73;
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < LENGTH; i++) {
        const item = this.track[Math.min(this.track.length - 1, i)],
          tip = item.tips[k];
        const t = (s.tick - item.tick) / 15;
        const radius = width * (0.25 + t * 1.37);
        const dx = Math.cos(p.yaw) * radius,
          dz = Math.sin(p.yaw) * radius;
        const x = tip.x - p.x,
          y = tip.y - p.y - t * t * 0.45,
          z = tip.z - p.z;
        const j = k * LENGTH + i;
        this.geometry.positions.set([x - dx, y, z - dz, x + dx, y, z + dz], j * 6);
        this.geometry.uvs![j * 4 + 1] = this.geometry.uvs![j * 4 + 3] = t;
      }
    this.mesh.updateSubMesh(0, this.geometry);
  }
  dispose() {
    this.mesh.destroy();
  }
}
