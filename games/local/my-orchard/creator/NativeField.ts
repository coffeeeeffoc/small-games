import {
  BufferAsset,
  Camera,
  Canvas,
  EffectAsset,
  Layers,
  Material,
  Mesh,
  MeshRenderer,
  Node,
  RenderTexture,
  Texture2D,
  Vec3,
  Vec4,
  resources,
  utils,
} from 'cc';
import { Frame, Geometry, Texture, far, near } from './Geometry';
import { reflection, reflectable, targetSize } from './Water';
import { animalFiles } from './HerdRig';
import { assetsFor } from './Assets';
import { modelBuffer } from './PackagePlan';

const mirrorLayer = 1 << 17;
type Entry = { mesh: Mesh; revision: number; nodes: Node[]; active: number; last: number };
// A separate perspective camera draws the world behind Creator's existing HUD.
// Mesh instances are retained while visible, not recreated on animation ticks.
export class NativeField {
  private root: Node;
  private camera: Camera;
  private mirror?: Camera;
  private target?: RenderTexture;
  private size = { width: 256, height: 512 };
  private mirrorBroken = false;
  private materials = new Map<Texture, Material>();
  private meshes = new Map<Geometry, Entry>();
  private index = 0;
  private shift = new Vec4(0, 0, 1, 0);
  private climate = new Vec4();
  private atmosphere = new Vec4();
  private lights = [new Vec4(), new Vec4(), new Vec4()];
  private constructor(parent: Node) {
    const ui =
      parent.getComponent(Canvas)?.cameraComponent ?? parent.getComponentInChildren(Camera);
    if (!ui) throw Error('Orchard UI camera not available');
    ui.clearFlags = Camera.ClearFlag.DEPTH_ONLY;
    ui.visibility = Layers.Enum.UI_2D;
    ui.priority = 5;
    this.root = new Node('Orchard');
    parent.scene.addChild(this.root);
    const eye = new Node('Eyes');
    this.root.addChild(eye);
    this.camera = eye.addComponent(Camera);
    this.camera.priority = 1;
    this.camera.visibility = Layers.Enum.DEFAULT | mirrorLayer;
    this.camera.projection = Camera.ProjectionType.PERSPECTIVE;
    this.camera.clearFlags = Camera.ClearFlag.SOLID_COLOR;
    this.camera.near = near;
    this.camera.far = far;
  }
  static async load(parent: Node) {
    const [effect, petData, textures] = await Promise.all([
      new Promise<EffectAsset>((resolve, reject) =>
        resources.load('orchard', EffectAsset, (e, r) => (e ? reject(e) : resolve(r))),
      ),
      Promise.all(
        animalFiles.map(async (file) => {
          const pack = await assetsFor(file);
          const data = await new Promise<ArrayBuffer>((resolve, reject) =>
            pack.load(file, BufferAsset, (e, r) => (e ? reject(e) : resolve(r.buffer()))),
          );
          const decoded = modelBuffer(data);
          if (decoded !== data) pack.release(file, BufferAsset);
          return decoded;
        }),
      ),
      Promise.all(
        (['terrain', 'plants', 'fur', 'sunrise', 'starlight', 'horizonA', 'horizonB'] as const).map(
          async (name) => {
            const pack = await assetsFor(name);
            return new Promise<[Texture, Texture2D]>((resolve, reject) => {
              pack.load(name + '/texture', Texture2D, (e, r) =>
                e ? reject(e) : resolve([name, r]),
              );
            });
          },
        ),
      ),
    ]);
    if (!parent.isValid) throw Error('Orchard scene closed');
    const field = new NativeField(parent);
    for (const [name, texture] of textures) {
      const m = new Material();
      m.initialize({ effectAsset: effect });
      m.setProperty('albedo', texture);
      field.materials.set(name, m);
    }
    for (const name of ['solid', 'shadow'] as const) {
      const m = new Material();
      m.initialize({ effectAsset: effect, technique: name === 'shadow' ? 1 : 0 });
      m.setProperty('albedo', textures[0][1]);
      field.materials.set(name, m);
    }
    for (const key of ['horizonA', 'horizonB', 'shadow'] as const) {
      const m = field.materials.get(key)!;
      m.setProperty('clouds', textures[3][1]);
      m.setProperty('nightClouds', textures[4][1]);
    }
    return { field, petData };
  }
  layout(width: number, height: number, left: number, top: number, w: number, h: number) {
    // Centre the 3-D projection on the usable region. The scenery continues
    // behind system insets, but the fruit hit coordinates match the safe HUD.
    this.size = targetSize(width, height);
    this.shift.set(
      (left * 2 + w) / width - 1,
      1 - (top * 2 + h) / height,
      height / h,
      this.shift.w,
    );
    for (const m of this.materials.values()) m.setProperty('viewportShift', this.shift);
  }
  private reflect(frame: Frame) {
    if (!frame.reflectPond || this.mirrorBroken) {
      if (this.mirror) this.mirror.enabled = false;
      return false;
    }
    try {
      if (!this.mirror) {
        const node = new Node('Pond reflection');
        this.root.addChild(node);
        const cam = (this.mirror = node.addComponent(Camera));
        cam.enabled = false;
        cam.priority = 0;
        cam.visibility = mirrorLayer;
        cam.projection = Camera.ProjectionType.PERSPECTIVE;
        cam.clearFlags = Camera.ClearFlag.SOLID_COLOR;
        cam.near = 0.075;
        cam.far = far;
      }
      if (
        !this.target ||
        this.size.width !== this.target.width ||
        this.size.height !== this.target.height
      ) {
        const old = this.target;
        this.target = new RenderTexture();
        this.target.reset(this.size);
        this.mirror.targetTexture = this.target;
        // Only transparent draws sample the target. They never belong
        // to the reflected camera's visibility mask.
        this.materials.get('shadow')!.setProperty('waterMirror', this.target);
        old?.destroy();
      }
      const v = reflection(frame.view);
      this.mirror.node.setPosition(...v.eye);
      this.mirror.node.setRotationFromEuler((v.pitch * 180) / Math.PI, (-v.yaw * 180) / Math.PI, 0);
      this.mirror.fov = this.camera.fov;
      this.mirror.enabled = true;
      return true;
    } catch {
      if (this.mirror) this.mirror.enabled = false;
      this.mirrorBroken = true;
      return false;
    }
  }
  private geometry(g: Geometry) {
    let entry = this.meshes.get(g);
    if (!entry) {
      const mesh = utils.MeshUtils.createDynamicMesh(
        0,
        { ...g, minPos: new Vec3(-156, -156, -156), maxPos: new Vec3(156, 156, 156) },
        undefined,
        {
          maxSubMeshes: 1,
          maxSubMeshVertices: g.positions.length / 3,
          maxSubMeshIndices: g.indices16.length,
        },
      );
      entry = { mesh, revision: g.revision, nodes: [], active: 0, last: this.index };
      this.meshes.set(g, entry);
    }
    if (entry.revision !== g.revision) {
      entry.mesh.updateSubMesh(0, g);
      entry.revision = g.revision;
    }
    if (entry.last !== this.index) {
      entry.last = this.index;
      entry.active = 0;
    }
    let node = entry.nodes[entry.active++];
    if (!node) {
      node = new Node(g.texture);
      this.root.addChild(node);
      node.layer = Layers.Enum.DEFAULT;
      const renderer = node.addComponent(MeshRenderer);
      renderer.mesh = entry.mesh;
      renderer.setMaterial(this.materials.get(g.texture)!, 0);
      entry.nodes.push(node);
    }
    node.active = true;
    return node;
  }
  draw(frame: Frame) {
    this.index++;
    const { view: v } = frame;
    const eye = this.camera.node;
    eye.setPosition(...v.eye);
    eye.setRotationFromEuler((v.pitch * 180) / Math.PI, (-v.yaw * 180) / Math.PI, 0);
    this.camera.near = v.near ?? near;
    this.camera.fov = (360 / Math.PI) * Math.atan(Math.tan(v.fov / 2) * this.shift.z);
    const reflect = Number(this.reflect(frame));
    if (this.shift.w !== reflect) {
      this.shift.w = reflect;
      for (const m of this.materials.values()) m.setProperty('viewportShift', this.shift);
    }
    for (const [i, light] of this.lights.entries()) {
      const [x, y, z, power] = frame.lights?.[i] ?? [0, 0, 0, 0];
      if (light.x === x && light.y === y && light.z === z && light.w === power) continue;
      light.set(x, y, z, power);
      for (const m of this.materials.values()) m.setProperty('lantern' + i, light);
    }
    this.climate.set(Number(frame.night), frame.wind, frame.lamp, frame.focus ?? 0);
    this.atmosphere.set(frame.weather ?? 0, frame.dogZ ?? 100, frame.land ?? 0, frame.hour ?? 12);
    for (const m of this.materials.values()) {
      m.setProperty('climate', this.climate);
      m.setProperty('atmosphere', this.atmosphere);
    }
    for (const model of frame.models) {
      if (!model.mesh.indices16.length) continue;
      const node = this.geometry(model.mesh);
      const layer = reflectable(model) ? mirrorLayer : Layers.Enum.DEFAULT;
      if (node.layer !== layer) node.layer = layer;
      node.setPosition(...model.pos);
      node.setRotationFromEuler(0, (model.yaw * 180) / Math.PI, 0);
      node.setScale(...model.scale);
    }
    for (const [geometry, entry] of this.meshes) {
      if (entry.last !== this.index) entry.active = 0;
      for (let i = entry.active; i < entry.nodes.length; i++) entry.nodes[i].active = false;
      if (this.index - entry.last > 3) {
        for (const n of entry.nodes) n.destroy();
        entry.mesh.destroy();
        this.meshes.delete(geometry);
      }
    }
  }
  dispose() {
    if (this.mirror) {
      this.mirror.enabled = false;
      this.mirror.targetTexture = null;
    }
    if (this.root.isValid) this.root.destroy();
    this.target?.destroy();
    for (const entry of this.meshes.values()) entry.mesh.destroy();
    this.meshes.clear();
    for (const m of this.materials.values()) m.destroy();
  }
}
