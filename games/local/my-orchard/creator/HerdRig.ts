import { coat } from './Coat';
import { handTemplate, HandTemplate } from './Hands';
import { models } from './Orchard';
import {
  add,
  clamp,
  Geometry,
  gray,
  instance,
  mix,
  Model,
  Shape,
  smooth,
  sub,
  V,
  zero,
} from './Geometry';
import {
  bend,
  blend,
  Bone,
  Clip,
  deform,
  identity,
  Quat,
  rotate,
  skinMatrix,
  spin,
  turn,
} from './Skin';

export const animalFiles = [
  ...models.map((_, i) => 'paw' + i),
  ...Array.from({ length: 7 }, (_, i) => 'herd' + i),
  'hand',
];
type Header = {
  bind: V[];
  names: string[];
  parents: number[];
  count: number;
  indices: number;
  clips: [string, number, number][];
  eye: V;
  nose: V;
};
export type Behaviour = 'rest' | 'walk' | 'trot' | 'graze' | 'drink' | 'call';
// Travel in metres per second, measured at the planted toes/forehooves of
// each imported clip before scaling or extending the birds' steps.
const paces = [[0.165], [0.166], [0.555, 1.171], [0.932, 2.417], [1.194, 3.092], [0.053], [0.063]];
export const animalScale = [1.16, 1.14, 1.16, 1, 1, 1.68, 1.6];
// Extra ground covered in one left/right cycle, in world metres.
const extraStride = [0.064, 0.048, 0, 0, 0, 0.024, 0.022];
const inverse = ([x, y, z, w]: Quat): Quat => [-x, -y, -z, w];

// The thigh, shin and tarsus in the bird clips flex about the local X axis.
// Extend the planted stroke without stretching either link or tipping the toes.
function extendStep(locals: Bone[], foot: number, advance: number) {
  const thigh = locals[foot - 3],
    shin = locals[foot - 2],
    ankle = locals[foot - 1],
    toes = locals[foot];
  const upper = spin(thigh.q, shin.q),
    lower = spin(upper, ankle.q);
  const target = add(rotate(upper, ankle.p), rotate(lower, toes.p));
  target[2] += advance;
  const length = (p: V) => Math.hypot(p[1], p[2]);
  const angle = (p: V) => Math.atan2(-p[2], -p[1]);
  const a = length(ankle.p),
    b = length(toes.p),
    c = length(target);
  const knee = Math.acos(clamp((a * a + c * c - b * b) / (2 * a * c), -1, 1));
  const alpha = angle(target) + knee - angle(ankle.p);
  const beta = angle(sub(target, rotate(bend(alpha), ankle.p))) - angle(toes.p);
  shin.q = spin(inverse(thigh.q), bend(alpha));
  ankle.q = bend(beta - alpha);
  toes.q = spin(bend(-beta), spin(lower, toes.q));
}

class Body {
  readonly meta: Header;
  readonly locals: V[];
  readonly clips = new Map<string, Clip>();
  readonly vertices: Float32Array;
  readonly normals: Float32Array;
  readonly vertices4: Float32Array;
  readonly uvs: Float32Array;
  readonly joints: Uint16Array;
  readonly weights: Float32Array;
  readonly indices16: Uint16Array;
  readonly feet: number[];
  readonly head: number;
  readonly neck: number;
  readonly bird: boolean;
  constructor(
    readonly kind: number,
    raw: ArrayBuffer,
  ) {
    const v = new DataView(raw),
      length = v.getUint32(0, true);
    let text = '';
    for (let i = 0; i < length; i++) text += String.fromCharCode(v.getUint8(4 + i));
    const m = (this.meta = JSON.parse(text) as Header);
    const { count, bind, parents, names } = m;
    this.locals = bind.map((p, i) => (i ? sub(p, bind[parents[i]]) : p));
    this.head = names.indexOf('Head');
    this.neck = names.indexOf('Neck1');
    this.feet = names.flatMap((n, i) => (/Hoof_|^Toes_/.test(n) ? [i] : []));
    this.bird = this.feet.length === 2;
    const pos = new Float32Array(count * 3),
      normals = new Float32Array(count * 3),
      colors = new Float32Array(count * 4),
      joints = new Uint16Array(count * 4),
      weights = new Float32Array(count * 4);
    let off = 4 + length;
    for (let i = 0; i < count; i++, off += 21) {
      for (let j = 0; j < 3; j++) {
        pos[i * 3 + j] = v.getInt16(off + j * 2, true) * 0.0001;
        normals[i * 3 + j] = v.getInt8(off + 6 + j) / 127;
        colors[i * 4 + j] = v.getUint8(off + 9 + j) / 255;
      }
      colors[i * 4 + 3] = v.getUint8(off + 20);
      let sum = 0;
      for (let j = 0; j < 4; j++) {
        joints[4 * i + j] = v.getUint8(off + 12 + j) * 12;
        sum += weights[4 * i + j] = v.getUint8(off + 16 + j);
      }
      for (let j = 0; j < 4; j++) weights[4 * i + j] /= sum || 1;
    }
    const indices16 = new Uint16Array(m.indices);
    for (let j = 0; j < m.indices; j++, off += 2) indices16[j] = v.getUint16(off, true);
    // Short, cupped pinnae pivot at the existing poll. The tips on the
    // source model read like horns when viewed from the front.
    if (kind === 4) {
      const ears = new Set([names.indexOf('Ear_L'), names.indexOf('Ear_R')]);
      for (let i = 0; i < count; i++) {
        const j = i * 3;
        for (let k = 4 * i; k < 4 * i + 4; k++) {
          const joint = joints[k] / 12;
          if (!ears.has(joint) || !weights[k]) continue;
          const [x, y, z] = bind[joint],
            t = smooth((pos[j + 1] - y) / 0.15);
          const gain = weights[k] * t;
          pos[j] += (pos[j] - x) * gain * 0.18 + Math.sign(x) * 0.013 * gain;
          pos[j + 1] -= (pos[j + 1] - y) * gain * 0.245;
          pos[j + 2] += (0.016 - 0.19 * (pos[j + 2] - z)) * gain;
          if (normals[j + 2] > 0.1 && colors[4 * i + 3] === 24) {
            colors[4 * i] += gain * 0.19;
            colors[4 * i + 1] += gain * 0.068;
            colors[4 * i + 2] += gain * 0.036;
          }
        }
      }
    }
    const mesh = coat(kind, m.eye, m.nose, {
      vertices: pos,
      normals,
      colors,
      joints,
      weights,
      indices16,
    });
    this.indices16 = mesh.indices16;
    this.vertices = mesh.vertices;
    this.normals = mesh.normals;
    this.vertices4 = mesh.colors;
    this.uvs = mesh.uvs;
    this.weights = mesh.weights;
    this.joints = mesh.joints;
    for (const [name, duration, frames] of m.clips) {
      const values = new Float32Array(frames * bind.length * 4);
      for (let j = 0; j < values.length; j++, off += 2) values[j] = v.getInt16(off, true) / 32767;
      this.clips.set(name, { duration, frames, values });
    }
    if (off !== raw.byteLength || !this.clips.has('Idle')) throw Error('Incomplete pasture asset');
  }
}

// Immutable bind data is shared by siblings. At most one entry per species.
export class HerdLibrary {
  private bodies = new Map<number, Body>();
  constructor(private data: (ArrayBuffer | undefined)[]) {}
  private hands?: HandTemplate;
  get hand() {
    const raw = this.data[animalFiles.indexOf('hand')];
    if (raw) return (this.hands ??= handTemplate(raw));
  }
  create(kind: number, individual = kind) {
    const raw = this.data[models.length + kind];
    if (!raw) return;
    if (!this.bodies.has(kind)) this.bodies.set(kind, new Body(kind, raw));
    return new HerdRig(this.bodies.get(kind)!, individual);
  }
}

export class HerdRig {
  readonly geometry: Geometry;
  readonly shadow: Geometry;
  private palette: Float32Array;
  private previous: Bone[] = [];
  private from: Bone[] = [];
  private phase = 0;
  private changed = 0;
  private blendTime = 0;
  private clock = 0;
  private last = '';
  private bones: Bone[] = [];
  muzzle: V = zero;
  constructor(
    readonly body: Body,
    private individual = body.kind,
  ) {
    const { vertices, normals, vertices4, uvs, indices16, meta, feet } = body;
    this.geometry = {
      positions: vertices.slice(),
      normals: normals.slice(),
      colors: vertices4,
      uvs,
      indices16,
      texture: 'solid',
      revision: 1,
    };
    this.palette = new Float32Array(meta.bind.length * 12);
    const g = new Shape('shadow'),
      r = meta.bind[1][1];
    for (const i of feet) g.disk(meta.bind[i], r * 0.11, r * 0.13, 0.63);
    g.disk([0, 0.006, 0], r * 0.55, r * 0.93, 0.66);
    g.disk([r * 0.23, 0.005, -r * 0.14], r * 0.66, r, 0.36);
    this.shadow = g.finish();
    this.shadow.revision = 1;
  }
  get stride() {
    return Math.floor(this.phase * 2);
  }
  // Socket coordinates are local to a bone and remain in model metres.
  socket(name: string, offset: V = zero) {
    const i = this.body.meta.names.indexOf(name),
      b = this.bones[i];
    return b ? add(b.p, rotate(b.q, offset)) : add(this.body.meta.bind[i], offset);
  }
  private sample(name: string, phase: number, clock: number, look: number, action: Behaviour) {
    const { meta, clips } = this.body,
      { bind, names } = meta;
    const { frames, values } = clips.get(name)!;
    const pos = (phase % 1) * (frames - 1),
      index = Math.floor(pos),
      f = pos - index,
      stride = bind.length * 4;
    const read = (k: number): Quat => [values[k], values[k + 1], values[k + 2], values[k + 3]];
    const locals: Bone[] = [];
    const time = clock + this.individual * 1.683;
    const { kind, bird } = this.body;
    for (let i = 0; i < bind.length; i++) {
      const j = index * stride + i * 4;
      let q = i ? blend(read(j), read(j + stride), f) : identity();
      const p = i
        ? this.body.locals[i]
        : mix(
            [values[j], values[j + 1], values[j + 2]],
            [values[j + stride], values[j + stride + 1], values[j + stride + 2]],
            f,
          );
      const joint = names[i];
      if (joint === 'Neck1' || joint === 'Head')
        q = spin(turn(look * (joint === 'Head' ? 0.51 : 0.49)), q);
      if (joint.startsWith('Ear')) {
        const side = joint.endsWith('_L') ? 1 : -1;
        const flick = Math.max(0, Math.cos(time * (1.81 + 0.195 * side) + i * 1.7)) ** 35;
        q = spin(turn(look * 0.39 + side * 0.266 * flick), spin(bend(-0.298 * flick), q));
      }
      if (joint === 'Tail1') {
        const swing = Math.max(0, Math.cos(time * 1.27 + 0.51 * Math.sin(time * 0.39))) ** 3;
        const whisk = Math.sin(time * 6.14) * swing;
        q = spin(turn(0.044 * Math.sin(time * 2.3) + (kind === 2 ? 0.207 : 0.684) * whisk), q);
      }
      if (joint === 'Jaw') {
        if (bird && (action === 'drink' || action === 'graze')) {
          const contact = 1 - smooth(Math.abs((phase % 1) - 0.555) * 6.1);
          q = spin(bend(contact * (0.033 + 0.044 * Math.cos(time * 15))), q);
        } else if (!bird && (action === 'drink' || action === 'graze' || action === 'rest')) {
          const chew =
            time * (kind === 4 ? 7.4 : kind === 3 ? 5.63 : 6.37) + 0.42 * Math.sin(time * 1.19);
          const active =
            action === 'rest'
              ? kind === 4
                ? 0
                : 0.49 * smooth(Math.sin(time * 0.83))
              : action === 'drink'
                ? 0.61
                : 1;
          const side =
            action === 'drink' ? 0 : Math.cos(chew) * active * (kind === 4 ? 0.009 : 0.025);
          q = spin(turn(side), spin(bend((0.046 + 0.043 * Math.sin(chew)) * active), q));
        }
      }
      locals.push({ p, q });
    }
    return locals;
  }
  private birdWalk(locals: Bone[], look: number) {
    const { kind, neck, head, feet } = this.body;
    // Each foot swings from 34% to 80% of its cycle. During stance the
    // added reach retreats at precisely the extra speed of the body.
    for (let side = 0; side < 2; side++) {
      const t = (this.phase + side * 0.5) % 1;
      const reach = 0.06 - t + smooth((t - 0.34) / 0.46);
      extendStep(locals, feet[side], (reach * extraStride[kind]) / animalScale[kind]);
    }
    // Let the body catch up, then reach forward. Counter-rotate the head
    // so the bill remains level, even as the duck shifts between its feet.
    const chicken = kind === 0 || kind === 5;
    const step = (this.phase * 2 + 0.75) % 1;
    const reach = (chicken ? 0.32 : 0.055) * (0.26 - step + smooth((step - 0.52) / 0.48));
    const chest = spin(locals[1].q, locals[2].q);
    locals[neck].q = spin(inverse(chest), spin(turn(look * 0.49), bend(reach)));
    for (let i = neck + 1; i < head; i++) locals[i].q = identity();
    locals[head].q = spin(bend(-reach), turn(look * 0.51));
  }
  private resolve(locals: Bone[]) {
    const bones: Bone[] = [];
    for (let i = 0; i < locals.length; i++) {
      const { p, q } = locals[i],
        parent = bones[this.body.meta.parents[i]];
      bones.push(
        parent ? { p: add(parent.p, rotate(parent.q, p)), q: spin(parent.q, q) } : { p, q },
      );
    }
    return bones;
  }
  // A dip follows the actual level of the stone trough/pond. Rotate the whole
  // neck chain about its first joint, then blend locally to preserve limb lengths.
  private dip(locals: Bone[], targetY: number) {
    const { neck, head, meta } = this.body;
    const { kind } = this.body;
    if (kind === 2 || kind === 3) {
      // In the source graze the muzzle curls back between the knees. Unfold
      // the three cervical links and lower the poll forward of the forelegs.
      const wobble = 0.023 * Math.sin(this.clock * 2.4);
      const angles = kind === 2 ? [1.8, 1.98, 2.19, 0.41] : [1.61, 1.9, 2.01, 0.35];
      for (let j = 0; j < 4; j++) {
        const a = angles[j] - (j ? angles[j - 1] : 0.1);
        locals[neck + j].q = bend(a + (j === 0 ? wobble : 0));
        if (j && kind === 2) {
          const d = locals[neck + j].p;
          locals[neck + j].p = [d[0], d[1] * 1.086, d[2] * 1.086];
        }
      }
    }
    const pose = this.resolve(locals),
      pivot = pose[neck].p;
    const tip = add(pose[head].p, rotate(pose[head].q, sub(meta.nose, meta.bind[head])));
    const d = sub(tip, pivot),
      reach = Math.hypot(d[1], d[2]);
    const angle = Math.atan2(d[1], d[2]) - Math.asin(clamp((targetY - pivot[1]) / reach, -1, 1));
    locals[neck].q = spin(bend(clamp(angle, -1.1, 0.45)), locals[neck].q);
  }
  animate(action: Behaviour, dt: number, distance = 0, look = 0, water = 0.217) {
    if (!dt && this.previous.length) return;
    const { meta, kind, bird, clips, head } = this.body;
    const name =
      action === 'walk'
        ? 'Walk'
        : action === 'trot' && !bird
          ? 'Trot'
          : action === 'graze' || action === 'drink'
            ? bird
              ? 'Peck'
              : 'Graze'
            : action === 'call' && bird
              ? 'Call'
              : 'Idle';
    const moving = name === 'Walk' || name === 'Trot';
    const duration = clips.get(name)!.duration;
    this.clock += dt;
    if (action !== this.last) {
      this.changed = 0;
      this.from = this.previous;
      const stopping = action === 'rest' && (this.last === 'walk' || this.last === 'trot');
      this.blendTime = moving || stopping ? 0.17 : bird ? 0.26 : 0.69;
      this.last = action;
    }
    this.changed += dt;
    if (moving) {
      const stride = animalScale[kind] * paces[kind][name === 'Trot' ? 1 : 0] * duration;
      this.phase += distance / (stride + extraStride[kind]);
    }
    const cadence = 1 + 0.074 * Math.sin(this.individual * 4.18);
    const sip = 0.5 - 0.5 * Math.cos(this.changed * 3.2 * cadence);
    const phase = moving
      ? this.phase
      : action === 'drink' && bird
        ? 0.555
        : action === 'graze' && bird
          ? (this.changed * cadence) / duration + ((this.individual * 0.386) % 1)
          : this.clock / duration;
    const locals = this.sample(name, phase, this.clock, look, action);
    if (moving && bird) this.birdWalk(locals, look);
    else if (action === 'drink') {
      this.dip(
        locals,
        (water + 0.012 + Math.pow(sip, 5) * (bird ? 0.095 : 0.061)) / animalScale[kind],
      );
    } else if (action === 'graze' && !bird)
      this.dip(
        locals,
        (kind === 2 ? 0.081 : kind === 3 ? 0.099 : 0.076) + 0.01 * Math.sin(this.clock * 7.8),
      );
    const f = smooth(this.changed / this.blendTime);
    if (this.from.length && f < 1) {
      for (let i = 0; i < locals.length; i++) {
        locals[i].q = blend(this.from[i].q, locals[i].q, f);
        locals[i].p = mix(this.from[i].p, locals[i].p, f);
      }
    }
    this.previous = locals;
    const bones = (this.bones = this.resolve(locals));
    this.muzzle = add(bones[head].p, rotate(bones[head].q, sub(meta.nose, meta.bind[head])));
    for (let i = 0; i < bones.length; i++) skinMatrix(this.palette, i * 12, bones[i], meta.bind[i]);
    this.contact();
    const beat = 3.47 + 0.77 * Math.sin(this.individual * 5.36);
    const blink = smooth(
      1 -
        Math.abs(((this.clock + this.individual * 0.721) % beat) - beat * 0.85) * (bird ? 17 : 8.2),
    );
    const { vertices, normals, weights, joints } = this.body;
    deform(
      this.geometry,
      this.palette,
      vertices,
      normals,
      weights,
      joints,
      blink,
      meta.eye[1],
      meta.bind[1][1] * 0.32,
      28,
    );
  }
  private contact() {
    const { feet, meta } = this.body,
      { positions, colors } = this.shadow;
    const h = meta.bind[1][1];
    feet.forEach((id, i) => {
      const b = this.bones[id],
        sole = meta.bind[id][1];
      const [x, y, z] = add(b.p, rotate(b.q, [0, -sole, sole * 0.32]));
      const lift = clamp(y / (h * 0.22)),
        width = h * (0.112 + 0.063 * lift);
      for (let j = 0; j < 4; j++) {
        const k = i * 4 + j;
        positions[k * 3] = x + (j % 2 ? 1 : -1) * width;
        positions[k * 3 + 1] = 0.008;
        positions[k * 3 + 2] = z + (j < 2 ? -1 : 1) * width * 1.3;
        colors[k * 4] = 0.8 * (1 - lift) ** 2;
      }
    });
    this.shadow.tintRevision = ++this.shadow.revision;
  }
  draw(pos: V, yaw: number): Model[] {
    const scale = gray(animalScale[this.body.kind]);
    return [instance(this.shadow, pos, yaw, scale), instance(this.geometry, pos, yaw, scale)];
  }
}
