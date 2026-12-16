import { Material, Mesh, MeshRenderer, Node, Quat, Vec3, Vec4, gfx, primitives, utils } from 'cc';
import { companion, samplePose, scarfColor, type Action, type Pose } from './Companions';

const rad = Math.PI / 180;
const up = new Vec3(0, 1, 0);
type Triple = [number, number, number];
const point = (n: Node, x: number, y: number, z: number) => n.setPosition(x, y, z);
function link(n: Node, a: Triple, b: Triple, width: number) {
  const axis = new Vec3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  n.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  n.setScale(width, axis.length() + width * 0.8, width);
  n.setRotation(Quat.rotationTo(new Quat(), up, axis.normalize()));
}
function curl() {
  const points: Vec3[] = [];
  for (let i = 0; i <= 52; i++) {
    const f = i / 52;
    if (i < 10) points.push(new Vec3(-i * 0.034, -0.073 * Math.sin(i * 0.21), 0));
    else {
      const a = 1.23 + (f - 10 / 52) * 7.72,
        r = 0.194 - (f - 10 / 52) * 0.153;
      points.push(new Vec3(-0.412 + r * Math.cos(a), 0.118 - r * Math.sin(a), 0));
    }
  }
  const positions: number[] = [],
    normals: number[] = [],
    indices: number[] = [];
  points.forEach((p, i) => {
    const before = points[Math.max(0, i - 1)],
      after = points[Math.min(i + 1, points.length - 1)];
    const a = Math.atan2(after.y - before.y, after.x - before.x);
    for (let j = 0; j < 12; j++) {
      const v = (j * Math.PI) / 6,
        dx = -Math.sin(a) * Math.cos(v),
        dy = Math.cos(a) * Math.cos(v),
        dz = Math.sin(v);
      const radius = (0.059 - i * 0.00034) * (i === 52 ? 0.2 : 1);
      positions.push(p.x + radius * dx, p.y + radius * dy, p.z + radius * dz);
      normals.push(dx, dy, dz);
      const k = i * 12 + j,
        l = i * 12 + ((j + 1) % 12);
      if (i) indices.push(k - 12, l - 12, k, l - 12, l, k);
    }
  });
  return utils.createMesh({ positions, normals, indices });
}
// A five-pointed padded toy, convex front and back with a raised centre seam.
function starMesh() {
  const g = { positions: [] as number[], normals: [] as number[], indices: [] as number[] };
  for (const side of [1, -1]) {
    const start = g.positions.length / 3;
    g.positions.push(0, 0, side * 0.228);
    g.normals.push(0, 0, side);
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * 0.5 + (i * Math.PI) / 5;
      const r = i % 2 ? 0.28 : 0.54,
        x = Math.cos(a),
        y = Math.sin(a);
      g.positions.push(r * x, r * y, 0);
      g.normals.push(0.81 * x, 0.81 * y, 0.58 * side);
      const b = start + 1 + i,
        c = start + 1 + ((i + 1) % 10);
      g.indices.push(start, side > 0 ? b : c, side > 0 ? c : b);
    }
  }
  return utils.createMesh(g);
}
function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return new Vec4((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1);
}
export class Velvet {
  sphere = utils.createMesh(primitives.sphere(0.5, { segments: 24 }));
  smooth = utils.createMesh(primitives.sphere(0.5, { segments: 48 }));
  curl = curl();
  star = starMesh();
  tip: Mesh;
  base: Material;
  dyes = new Map<string, Material>();
  constructor(base: Material) {
    this.base = base;
    const pointy = primitives.sphere(0.5, { segments: 32 });
    for (let i = 0; i < pointy.positions.length; i += 3) {
      const k = 0.84 - pointy.positions[i + 1] * 1.08;
      pointy.positions[i] *= k;
      pointy.positions[i + 2] *= k;
    }
    this.tip = utils.createMesh(pointy);
  }
  create(hex: string, kind = 0, species = 0, close = false) {
    const m = new Material();
    m.initialize({
      effectAsset: this.base.effectAsset!,
      states: kind >= 6 ? { rasterizerState: { cullMode: gfx.CullMode.NONE } } : undefined,
    });
    m.setProperty('tint', rgb(hex));
    m.setProperty('detail', new Vec4(kind, species, close ? 0.008 : 0.019, 0));
    return m;
  }
  get(hex: string, kind = 0) {
    const key = hex + ':' + kind;
    if (!this.dyes.has(key)) this.dyes.set(key, this.create(hex, kind));
    return this.dyes.get(key)!;
  }
  dispose() {
    for (const mesh of [this.sphere, this.smooth, this.curl, this.tip, this.star]) mesh.destroy();
    for (const m of this.dyes.values()) m.destroy();
  }
}

// The origin of the rig is the midpoint between the toes. No input or collision nodes are moved.
export class Sprout {
  root: Node;
  body: Node;
  head: Node;
  tail: Node;
  ribbon: Node;
  bell: Node;
  sprig: Node;
  toy: Node;
  ears: Node[] = [];
  tears: Node[] = [];
  hands: Node[] = [];
  arms: Node[] = [];
  legs: Node[] = [];
  feet: Node[] = [];
  face: Material;
  pose: Action = 'idle';
  skin = '';
  id: string;
  private current?: Pose;
  get placement() {
    return this.current;
  }
  private lastTime = 0;
  private cloth: MeshRenderer[] = [];
  private friend: ReturnType<typeof companion>;
  constructor(parent: Node, fabric: Velvet, id: string, close = false, layer = 1 << 30) {
    const node = (name: string, holder: Node) => {
      const n = new Node(name);
      n.layer = layer;
      holder.addChild(n);
      return n;
    };
    const oval = (
      holder: Node,
      name: string,
      mat: string | Material,
      xyz: Triple,
      size: Triple,
      kind = 0,
      mesh = fabric.sphere,
    ) => {
      const n = node(name, holder);
      const r = n.addComponent(MeshRenderer);
      r.mesh = mesh;
      r.setMaterial(typeof mat === 'string' ? fabric.get(mat, kind) : mat, 0);
      n.setPosition(...xyz);
      n.setScale(...size);
      if (name === 'Scarf') this.cloth.push(r);
      return n;
    };
    this.root = node(close ? 'CloudGuest' : 'Traveler', parent);
    this.id = id;
    const f = (this.friend = companion(id)),
      fur = f.fur,
      cream = '#ffe9d1';
    const light = f.ears === 'bear' ? '#fff3f0' : fur;
    this.body = node('Belly', this.root);
    this.head = node('Head', this.body);
    this.face = fabric.create(light, 1, f.row, close);
    oval(this.body, 'Suit', light, [0, 0, 0], [0.45, 0.5, 0.395]);
    oval(
      this.body,
      'Bib',
      f.ears === 'bear' ? '#fff7f3' : cream,
      [0, -0.046, 0.104],
      [0.364, 0.372, 0.229],
    );
    oval(this.head, 'VelvetFace', this.face, [0, 0, 0], [1, 0.9, 0.84], 1, fabric.smooth);
    this.sprig = node('Crown', this.head);
    point(this.sprig, 0, 0.425, 0);
    for (const side of [-1, 1]) {
      const ear = node('Ear', this.head);
      this.ears.push(ear);
      switch (f.ears) {
        case 'round':
          point(ear, side * 0.48, -0.018, -0.062);
          oval(ear, 'Round', fur, [side * 0.055, 0, 0], [0.444, 0.475, 0.255], 3, fabric.smooth);
          oval(
            this.sprig,
            'Leaf',
            side === 1 ? '#bbd94b' : '#94ce41',
            [side * 0.078, 0.07, 0.007],
            [0.142, 0.247, 0.102],
          ).setRotationFromEuler(0, 0, -side * 53);
          break;
        case 'bear':
          point(ear, side * 0.341, 0.305, -0.076);
          oval(ear, 'Bear', fur, [side * 0.02, 0.019, 0], [0.319, 0.322, 0.225]);
          break;
        case 'point':
          point(ear, side * 0.312, 0.305, -0.052);
          oval(ear, 'Tip', '#814032', [0, 0.115, 0], [0.351, 0.483, 0.245], 0, fabric.tip);
          oval(ear, 'Shell', fur, [0, 0.076, 0.024], [0.36, 0.415, 0.24], 3, fabric.tip);
          oval(
            this.head,
            'Whisker',
            cream,
            [side * 0.442, -0.167, 0.051],
            [0.12, 0.193, 0.11],
            0,
            fabric.tip,
          ).setRotationFromEuler(0, 0, -side * 77);
          break;
        case 'flop':
          point(ear, side * 0.237, 0.332, -0.059);
          oval(ear, 'Bunny', fur, [0, 0.156, 0], [0.27, 0.56, 0.23], 3, fabric.smooth);
          oval(this.sprig, 'Tuft', fur, [side * 0.05, 0.011, 0], [0.147, 0.119, 0.176]);
          break;
      }
      const drop = node('Teardrops', this.head);
      this.tears.push(drop);
      oval(drop, 'Drop', '#9eeaff', [0, 0, 0], [0.085, 0.173, 0.069], 5, fabric.tip);
      oval(drop, 'Shine', '#ffffff', [-0.017, -0.019, 0.03], [0.015, 0.032, 0.012]);
      const arm = oval(this.body, 'Sleeve', fur, [0, 0, 0], [1, 1, 1]);
      this.arms.push(arm);
      const hand = node('Mitten', this.body);
      this.hands.push(hand);
      oval(hand, 'Palm', f.paw, [0, 0, 0], [0.205, 0.203, 0.149], 4);
      oval(hand, 'Thumb', f.paw, [-side * 0.082, 0.017, 0], [0.065, 0.088, 0.098]);
      this.legs.push(oval(this.body, 'Leg', fur, [0, 0, 0], [1, 1, 1]));
      this.feet.push(oval(this.body, 'Foot', f.paw, [0, 0, 0], [0.199, 0.178, 0.222], 4));
    }
    this.toy = oval(this.body, 'StolenStar', '#ffcd3c', [0, 0, 0], [1, 1, 1], 11, fabric.star);
    this.toy.active = false;
    this.tail = node('Tail', this.body);
    point(this.tail, -0.115, -0.121, -0.144);
    switch (f.tail) {
      case 'curl':
        oval(this.tail, 'Spiral', fur, [0, 0, 0], [1, 1, 1], 0, fabric.curl);
        break;
      case 'brush':
        oval(
          this.tail,
          'Brush',
          fur,
          [-0.283, 0.093, 0],
          [0.32, 0.619, 0.297],
        ).setRotationFromEuler(0, 0, 54);
        oval(
          this.tail,
          'IvoryTip',
          cream,
          [-0.523, 0.279, 0],
          [0.257, 0.328, 0.254],
          0,
          fabric.tip,
        ).setRotationFromEuler(0, 0, 36);
        break;
      case 'tuft':
      case 'puff':
        oval(
          this.tail,
          'Pompom',
          f.tail === 'tuft' ? '#fffaff' : fur,
          [-0.173, 0.055, 0.011],
          [0.223, 0.215, 0.235],
        );
        break;
    }
    this.ribbon = node('Knot', this.body);
    point(this.ribbon, -0.118, 0.111, -0.112);
    oval(this.ribbon, 'Scarf', f.scarf, [-0.17, 0, 0], [0.427, 0.119, 0.122]);
    oval(
      this.ribbon,
      'Scarf',
      f.scarf,
      [-0.276, -0.048, 0],
      [0.293, 0.102, 0.085],
    ).setRotationFromEuler(0, 0, 17);
    oval(this.body, 'Scarf', f.scarf, [0, 0.123, 0.01], [0.565, 0.154, 0.539]).setRotationFromEuler(
      0,
      0,
      -7,
    );
    oval(
      this.body,
      'Scarf',
      f.scarf,
      [0, 0.104, 0.028],
      [0.508, 0.097, 0.528],
    ).setRotationFromEuler(0, 0, 7);
    this.bell = node('CollarBell', this.body);
    point(this.bell, 0.018, 0.097, 0.293);
    oval(this.bell, 'Ring', '#ffd35c', [0, -0.007, 0], [0.072, 0.073, 0.068], 2);
    oval(this.bell, 'Jingle', '#ffb627', [0, -0.071, 0], [0.159, 0.151, 0.152], 2);
  }
  setDye(fabric: Velvet, skin: string) {
    if (this.skin === skin) return;
    this.skin = skin;
    const mat = fabric.get(scarfColor(this.id, skin));
    for (const part of this.cloth) part.setMaterial(mat, 0);
  }
  animate(act: Action, seconds: number, reduced: boolean, overhead = false) {
    const f = this.friend;
    this.pose = act;
    const target = samplePose(act, seconds, reduced, f.pace);
    // Ease joints across action boundaries, but keep eyelids and impact cues snappy.
    const p = this.current || target;
    if (p !== target) {
      const dt = seconds >= this.lastTime ? seconds - this.lastTime : 1 / 60;
      const ease = reduced
        ? 1
        : 1 - Math.exp(-Math.min(dt, 0.12) * (act === 'land' || act === 'crouch' ? 42 : 18));
      for (const k of Object.keys(target) as (keyof Pose)[]) p[k] += (target[k] - p[k]) * ease;
      p.eyes = target.eyes;
      p.wink = target.wink;
      if (act === 'clap' || act === 'sob') p.fold = target.fold;
    }
    this.current = p;
    this.lastTime = seconds;
    const beat = reduced ? 0 : Math.sin(seconds * 7 * f.pace);
    this.face.setProperty('eyes', new Vec4(p.eyes, p.wink, p.gaze, p.brow));
    this.face.setProperty('lips', new Vec4(p.mouth, p.smile, p.blush, p.twinkle));
    this.body.setPosition(p.x, 0.366 + p.y - 0.098 * p.bend - 0.107 * p.sit, 0);
    this.body.setScale(1 + 0.048 * p.bend, 1 - 0.081 * p.bend + p.puff, 1);
    this.body.setRotationFromEuler((overhead ? -31 : 0) + p.bend * 10, p.twist, p.roll);
    this.head.setPosition(0, 0.565 - 0.038 * p.bend, 0.015);
    this.head.setRotationFromEuler(p.nod + (overhead ? -8 : 0), p.look, p.lean);
    this.tail.setRotationFromEuler(beat * 5, 0, -p.tail);
    this.ribbon.setRotationFromEuler(0, 0, -p.flap - 2 * beat);
    this.bell.setRotationFromEuler(0, 0, -p.roll * 0.88 + beat * 8);
    this.sprig.setRotationFromEuler(0, 0, -p.flap * 0.56 + beat * 5);
    this.toy.active = p.toy > 0.041;
    if (this.toy.active) {
      const held = act === 'gift',
        v = p.toy * (held ? 0.359 : 0.257);
      this.toy.setScale(v, v, v);
      this.toy.setPosition(held ? 0 : 0.466, held ? 0.091 : 0.433, 0.431);
      this.toy.setRotationFromEuler(5, beat * 10, -9 + beat * 6);
    }
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const angle =
        f.ears === 'flop'
          ? (i === 0 ? 104 : 33) + p.sit * 18 + 10 * Math.sin(seconds * 4 + i) * (reduced ? 0 : 1)
          : f.ears === 'point'
            ? 18
            : 4;
      this.ears[i].setRotationFromEuler(
        0,
        side * 8,
        -side * (angle + beat * 4 + p.flap * 0.55 + p.bend * 12 + p.tears * 14),
      );
      const drop = this.tears[i],
        phase = reduced ? 0.27 : (seconds * 1.9 + 0.36 * i) % 1;
      drop.active = p.tears > 0.08;
      if (drop.active) {
        const size =
          p.tears *
          (0.95 + 0.34 * Math.sin(phase * Math.PI)) *
          (1 - Math.max(0, phase - 0.72) * 3.4);
        drop.setPosition(
          side * (0.214 + 0.078 * phase),
          -0.053 - phase * phase * 0.489,
          0.386 - phase * 0.024,
        );
        drop.setScale(size, size, size);
        drop.setRotationFromEuler(0, 0, side * 9);
      }
      const lift = (i === 0 ? p.left : p.right) * rad;
      const shoulder: Triple = [side * 0.161, 0.053, 0.018];
      const reach = 0.287 + p.reach * 0.036;
      const rub = act === 'sob' || act === 'ouch' || act === 'guard';
      const hand: Triple = [
        side *
          (0.165 +
            Math.sin(lift) * reach * (1 - 0.49 * p.reach) -
            p.fold * (rub ? 0.205 : 0.226) +
            (lift > 1.7 && !rub ? 0.065 : 0)),
        0.059 - Math.cos(lift) * reach + p.reach * 0.044 + (rub ? 0.251 : 0),
        0.114 +
          p.reach * 0.191 +
          p.fold * 0.109 +
          (rub ? 0.098 : 0) +
          Math.max(0, -Math.cos(lift)) * 0.297,
      ];
      if (act === 'clap') {
        hand[0] = side * (0.346 - 0.248 * p.fold);
        hand[1] = 0.116 + 0.033 * p.fold;
        hand[2] = 0.34 + 0.073 * p.fold;
      }
      if (i === 1 && p.wipe > 0.001) {
        hand[0] += (0.167 - hand[0]) * p.wipe;
        hand[1] += (0.473 + 0.041 * beat - hand[1]) * p.wipe;
        hand[2] += (0.456 - hand[2]) * p.wipe;
      }
      link(this.arms[i], shoulder, hand, 0.152);
      this.hands[i].setPosition(...hand);
      this.hands[i].setRotationFromEuler(
        10,
        side * (18 - p.fold * (rub ? 65 : 91)),
        side * (83 - lift / rad),
      );
      const hip: Triple = [side * 0.105, -0.118, 0];
      const step = side * p.step * rad;
      const foot: Triple = [
        side * (0.107 + p.spread * 0.002 + p.sit * 0.09 + p.bend * 0.048),
        -0.277 + 0.074 * p.bend + 0.092 * p.sit + 0.166 * (1 - Math.cos(step)),
        0.066 + Math.sin(step) * 0.201 + p.sit * 0.159,
      ];
      if (act === 'waddle') {
        foot[0] -= 0.041 * Math.sin(step);
        foot[1] += Math.max(0, Math.sin(step)) * 0.084;
      }
      link(this.legs[i], hip, foot, 0.192);
      this.feet[i].setPosition(...foot);
      this.feet[i].setRotationFromEuler(58 - 59 * p.sit + p.step * side, side * 8, side * 11);
    }
  }
  dispose() {
    this.root.destroy();
    this.face.destroy();
  }
}
