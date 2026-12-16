import * as T from 'three';
import { aurora } from './aurora.mjs';
import { Ink, V, TAU, rgb, blend } from './ink.mjs';
import { location } from './terrain.mjs';
import { GATE_LIMIT, SCENES, LENGTH, clamp, jumpHeight, randomFor, smooth } from '../content.mjs';

const radiant = `
  void main(){
    vec2 q=tex*2.-1.;
    float l=length(q);
    float a=pow(max(0.,1.-l),2.);
    gl_FragColor=vec4(ink,a*.77);
  }`;
const additive = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
function halo(a, size, color, x = 0, y = 0, z = 0) {
  const k = a.count;
  for (const [u, v] of [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ])
    a.point(x + (u - 0.5) * size, y + (v - 0.5) * size, z, color, u, v);
  a.quad(k, k + 1, k + 2, k + 3);
}
function gem(a, r, glow, points = 4, cx = 0, cy = 0) {
  const hues = glow
    ? [0xfff9dc, 0xffa51f, 0xffe577, 0xfff4b6]
    : [0xff4824, 0xa41333, 0xe60d25, 0x391037];
  for (let i = 0; i < points * 2; i++) {
    const p = (j) => {
      const angle = (j * TAU) / (points * 2),
        s = j % 2 ? r * 0.278 : r;
      return [cx + s * Math.cos(angle), cy + s * Math.sin(angle) * 1.27, 0];
    };
    const a1 = p(i),
      a2 = p(i + 1);
    a.face([a1, a2, [cx, cy, r * 0.244]], [hues[i % 4], hues[i % 4], glow ? 0xffffff : 0xff9719]);
    if (glow) a.rod(a1, a2, r * 0.028, r * 0.028, 0xc4610d, 4);
    a.face([a1, a2, [cx, cy, -r * 0.244]], [hues[i % 4], hues[i % 4], glow ? 0xffffff : 0xff5846]);
  }
}
function token(type, paint, shine) {
  const a = new Ink(),
    b = new Ink();
  const group = new T.Group();
  if (type === 'star') {
    gem(a, 0.526, true);
    b.ring([0, 0, 0], 0.356, 0.012, 0xffae43, [0, 0, 0.41], 16, TAU * 0.79);
    halo(b, 2.18, 0xf68a0d);
  } else if (type === 'meteor') {
    const core = new T.Group();
    const rock = new Ink(),
      fire = new Ink();
    rock.ball([0, 0, 0], [0.86, 0.89, 0.76], 0x621336);
    for (let i = 0; i < 11; i++) {
      const x = Math.cos(i * 2.4) * 0.75,
        z = Math.sin(i * 2.4) * 0.75;
      rock.ball([x, Math.sin(i) * 0.51, z], [0.27, 0.36, 0.28], i % 3 ? 0xe74621 : 0xffad5a);
      rock.rod([x, 0, z], [x * 0.5, 2.8 + Math.cos(i), z * 0.5], 0.19, 0.01, 0xff643a);
    }
    halo(fire, 5.3, 0xff5025);
    rock.attach(core, paint.porcelain);
    fire.attach(core, shine);
    group.add(core);
    a.ring([0, 0.14, 0], 1.35, 0.084, 0xff3616, [1.57, 0, 0]);
    a.ring([0, 0.14, 0], 1.12, 0.05, 0xffad44, [1.57, 0, 0]);
    for (const side of [-1, 1]) a.rod([side, 0.14, 0], [side * 1.7, 0.14, 0], 0.1, 0.03, 0xff925d);
  } else if (type === 'shard' || type === 'spire') {
    for (const [x, h] of [
      [-0.53, 0.87],
      [0, 1.49],
      [0.55, 0.81],
    ]) {
      const p = V(x, h * 0.74 - 0.61, 0),
        tip = V(x * 1.38, h * 1.72 - 0.58, 0);
      for (let i = 0; i < 6; i++) {
        const at = (j) =>
          p
            .clone()
            .add(V(0.46 * Math.cos((j * TAU) / 6), 0, 0.44 * Math.sin((j * TAU) / 6)))
            .toArray();
        a.face(
          [at(i), at(i + 1), tip.toArray()],
          [0x3c153d, i % 2 ? 0xa41432 : 0x65143a, 0xff3919],
        );
        a.face([at(i), at(i + 1), [x * 0.87, -0.73, 0]], [0xf31921, 0x6d1536, 0x340f35]);
        if (i % 2 === 0) a.rod(at(i), tip.toArray(), 0.032, 0.012, 0xff8e28, 4);
      }
    }
    a.ring([0, -0.638, 0], 1.21, 0.047, 0xff3322, [1.57, 0, 0]);
    halo(b, 5.1, 0xef1c0a);
    for (const side of [-1, 1]) {
      a.rod([0, 2.44, 0], [side * 0.45, 1.927, 0], 0.072, 0.062, 0xff3315, 6);
    }
  } else {
    const col = type === 'red' ? 0xff431d : 0xffc250;
    for (const side of [-1, 1]) {
      const tilt = side < 0 ? Math.PI : 0;
      a.ring([0, 0, 0], 2.28, 0.049, col, [0, 0, tilt + 0.085], 32, Math.PI - 0.17);
      a.ring([0, 0, 0], 2.42, 0.017, 0xffeba9, [0, 0, tilt + 0.201], 28, Math.PI - 0.402);
      gem(a, 0.347, true, 4, side * 2.36, 0);
      halo(b, 1.62, col, side * 2.36);
      for (let i = 0; i < 13; i++) {
        const t = tilt + 0.234 + i * 0.221,
          r = i % 3 === 0 ? 2.66 : 2.52;
        a.rod(
          [2.412 * Math.cos(t), 2.412 * Math.sin(t), 0],
          [r * Math.cos(t), r * Math.sin(t), 0],
          0.024,
          0.019,
          col,
          4,
        );
      }
      if (type === 'red')
        for (const y of [0.63, 0.12])
          a.rod([side * 0.65, y, 0], [0, y - 0.32, 0], 0.077, 0.08, 0xff471d, 6);
    }
    gem(a, 0.468, true, 4, 0, 2.41);
    halo(b, 2.11, col, 0, 2.41, 0);
    b.ring([0, 0, 0], 2.28, 0.141, col);
  }
  a.attach(group, paint.clear);
  b.attach(group, shine);
  return group;
}
function pickups(scene, paint) {
  const shine = paint.shader(radiant, additive);
  const prototypes = {},
    pools = {};
  for (const key of ['star', 'shard', 'spire', 'meteor', 'ring', 'red']) {
    prototypes[key] = token(key, paint, shine);
    pools[key] = [];
  }
  function update(run) {
    const counts = { star: 0, ring: 0, shard: 0, spire: 0, meteor: 0, red: 0 };
    for (const o of run.items) {
      if (o.type === 'gap' || o.passed || o.d > run.d + 139) continue;
      const key = o.type === 'gate' ? (run.speed > GATE_LIMIT ? 'red' : 'ring') : o.type;
      const index = counts[key]++;
      if (!pools[key][index]) {
        const mesh = prototypes[key].clone();
        scene.add(mesh);
        pools[key].push(mesh);
      }
      const obj = pools[key][index];
      obj.visible = true;
      const span = o.d - run.d;
      const star = key === 'star';
      if (key === 'meteor') {
        const falling = obj.children[0];
        falling.position.y =
          0.92 + Math.min(32, Math.pow(span / Math.max(14, run.speed), 1.5) * 7.3);
        falling.rotation.y = run.time * 3.9;
      }
      const height =
        key === 'meteor'
          ? 0
          : key === 'spire'
            ? 1.6
            : star
              ? 0.86 + 0.12 * Math.sin(run.time * 3 + o.d)
              : key === 'shard'
                ? 0.769
                : 1.43;
      const crossing =
        star &&
        run.items.find((g) => g.type === 'gap' && o.d >= g.d - 10 && o.d <= g.d + g.width + 8);
      const jump =
        jumpHeight(run, o.d) +
        (crossing
          ? 2.7 * Math.sin((Math.PI * (o.d - crossing.d + 10)) / (crossing.width + 18))
          : 0);
      obj.position.fromArray(location(run, o.d, o.x, jump + height + 0.104));
      obj.rotation.set(
        0,
        Math.sin(run.time * 1.7 + o.d) * 0.175,
        star ? Math.sin(o.d * 4 + run.time * 2) * 0.183 : 0,
      );
      const size = smooth(139, 99, span) * (star ? clamp(0.97 + span * 0.012, 1, 1.75) : 1);
      obj.scale.set(size, key === 'spire' ? size * 2.22 : size, size);
    }
    for (const key of Object.keys(pools))
      for (let j = counts[key]; j < pools[key].length; j++) pools[key][j].visible = false;
  }
  return {
    update,
    dispose() {
      for (const obj of Object.values(prototypes)) obj.traverse((o) => o.geometry?.dispose());
    },
  };
}

const sections = 32;
function trailColor(run) {
  if (run.ward > 0) return 0xaaffbc;
  if (run.style?.特效 === 'ice-spark') return 0x71deff;
  return { fox: 0xffae28, hare: 0x8deaff, deer: 0xff8625, cat: 0xee5aff }[run.stats.hero];
}
function trace(scene, paint) {
  const bands = [],
    tone = { value: V(1, 1, 1) };
  const trailMaterial = paint.shader(
    `
    uniform vec3 tone;
    void main(){
      float w=pow(1.-abs(2.*tex.x-1.),1.6);
      float streak=grit(vec2(tex.x*4.1,tex.y*1.7-clock*.9));
      gl_FragColor=vec4(mix(ink,tone,.8),w*(1.-tex.y)*(.22+.45*streak));
    }`,
    additive,
    { tone },
  );
  for (const offset of [-1, 1, 0]) {
    const a = new Ink();
    for (let i = 0; i <= sections; i++) {
      const k = a.count;
      const color = offset === 0 ? 0xf77912 : 0xffdf8d;
      a.point(0, 0, 0, color, 0, i / sections);
      a.point(0, 0, 0, color, 1, i / sections);
      if (i) a.quad(k - 2, k - 1, k + 1, k);
    }
    const mesh = a.attach(scene, trailMaterial);
    mesh.frustumCulled = false;
    bands.push({ offset, mesh, p: mesh.geometry.attributes.position });
  }
  const path = [];
  return (run, pos, wing, lean) => {
    tone.value.copy(rgb(trailColor(run)));
    if (!path.length || path[0].d > run.d || path[0].d + 16 < run.d) path.length = 0;
    if (!path.length || path[0].d + 0.22 < run.d)
      path.unshift({ pos: pos.clone(), lean, d: run.d, wing });
    if (path.length > sections + 1) path.length = sections + 1;
    for (const { offset, p } of bands) {
      for (let i = 0; i <= sections; i++) {
        const t = i / sections;
        const point = i === 0 ? { pos, wing, lean } : path[Math.min(path.length - 1, i - 1)];
        const l = offset * (0.217 + point.wing * 2.176);
        const w = (offset === 0 ? 0.438 : 0.089) * (1 + t * 0.41 + (run.boost ? 0.51 : 0));
        const v = point.pos;
        const x = v.x + l - 0.176 + Math.sin(run.time * 5 + t * 9) * t * 0.14;
        const y =
          v.y +
          0.104 +
          l * point.lean +
          point.wing * Math.abs(offset) * 0.28 +
          0.043 * Math.sin(t * 9);
        const z = v.z + (point.wing && offset ? 0.52 : 0.563);
        p.setXYZ(i * 2, x - w, y, z);
        p.setXYZ(i * 2 + 1, x + w, y, z);
      }
      p.needsUpdate = true;
    }
  };
}

// A small point pool for sparks, sea spray, snow, and the wisps that make
// relative air speed readable when there is no ground above the clouds.
function particles(scene, paint) {
  const n = 680,
    ambient = 360,
    rng = randomFor(1702);
  const points = Array.from({ length: n }, () => ({
    x: 0,
    y: 0,
    z: 0,
    v: V(),
    color: V(),
    age: 0,
    life: 0,
    size: 0,
  }));
  let next = ambient;
  const geom = new T.BufferGeometry(),
    xyz = new Float32Array(n * 3),
    data = new Float32Array(n * 4);
  geom.setAttribute('position', new T.BufferAttribute(xyz, 3));
  geom.setAttribute('shine', new T.BufferAttribute(data, 4));
  const mat = paint.shader(
    `
    varying vec4 tint;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float r=length(p);
      float a=pow(clamp(1.-r,0.,1.),2.);
      float star=max(0.,1.-min(abs(p.x),abs(p.y))*17.);
      gl_FragColor=vec4(tint.rgb,(a*1.8+star*.47*(1.-r))*.76);
    }`,
    {
      ...additive,
      vertexShader: `
      attribute vec4 shine;
      uniform float height;
      varying vec4 tint;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(height*shine.a/max(1.,-mv.z),0.,42.);
        tint=shine;
      }`,
    },
    { height: { value: 600 } },
  );
  const sparks = new T.Points(geom, mat);
  sparks.frustumCulled = false;
  scene.add(sparks);
  function puff(pos, count, spread, color, size, velocity) {
    for (let j = 0; j < count; j++) {
      const p = points[next++];
      if (next === n) next = ambient;
      p.x = pos.x + (rng() - 0.5) * spread;
      p.y = pos.y + 0.111;
      p.z = pos.z + 0.528;
      p.v.set((rng() - 0.5) * velocity, rng() * velocity * 0.69, -(1.9 + rng() * 7));
      p.life = 0.17 + rng() * 0.53;
      p.age = 0;
      p.size = size * (0.6 + rng() * 0.88);
      p.color.copy(color);
    }
  }
  return (run, pos, dt, screen, reduced, wing) => {
    mat.uniforms.height.value = screen;
    const tint = rgb(SCENES[run.key].dust);
    const gold = rgb(trailColor(run));
    if (!reduced) {
      puff(pos, Math.min(10, Math.ceil(dt * (run.boost ? 148 : 76))), 0.56, gold, 0.124, 3.4);
      if (wing < 0.15 && (run.key === 'snow' || run.key === 'meadow' || run.key === 'tide'))
        puff(pos, Math.ceil(dt * 165), 1.28, tint, 0.16, 4.96);
      for (const e of run.events) {
        if (e.type === 'star' || e.type === 'skim' || e.type === 'ring')
          puff(
            pos.clone().add(V(0, 0.73, -0.61)),
            e.type === 'star' ? 12 : 47,
            0.54,
            gold,
            0.193,
            8.7,
          );
        if (['revive', 'jump', 'skill'].includes(e.type))
          puff(
            pos,
            e.type === 'jump' ? 32 : 84,
            1.42,
            e.type === 'revive' ? rgb(0xffefa6) : gold,
            0.248,
            11,
          );
        if (e.type === 'hit' || e.type === 'land')
          puff(pos, 63, 0.64, e.type === 'hit' ? rgb(0xff3818) : tint, 0.262, 10.7);
      }
    }
    for (let i = 0; i < n; i++) {
      const p = points[i];
      if (i < ambient) {
        if (!p.life || p.z > pos.z + 2 || p.z < pos.z - 83) {
          p.x = pos.x + (rng() - 0.5) * 52;
          p.y = pos.y - 4 + rng() * 22;
          p.z = pos.z - (p.life ? 63 + rng() * 18 : rng() * 78);
          p.color.copy(tint);
          p.size = 0.031 + rng() * 0.185;
          p.life = 1;
        }
        p.x += 0.68 * dt * Math.sin(i + run.time);
        p.y += dt * (run.key === 'rift' ? 4 : run.key === 'orbit' ? 0.04 : -1.63);
      } else if (p.age < p.life) {
        p.age += dt;
        p.x += p.v.x * dt;
        p.y += p.v.y * dt;
        p.z += p.v.z * dt;
        p.v.y -= dt * 10;
      }
      const live = i < ambient ? !reduced || i < 83 : p.age < p.life;
      xyz[3 * i] = p.x;
      xyz[3 * i + 1] = p.y;
      xyz[3 * i + 2] = live ? p.z : pos.z + 30;
      data.set([p.color.x, p.color.y, p.color.z, p.size * (1 - p.age / (p.life || 1))], 4 * i);
    }
    geom.attributes.position.needsUpdate = true;
    geom.attributes.shine.needsUpdate = true;
  };
}

export function effects(scene, paint) {
  const items = pickups(scene, paint),
    magic = aurora(scene, paint);
  const trail = trace(scene, paint),
    dust = particles(scene, paint);
  const patch = new T.Mesh(
    new T.PlaneGeometry(3.66, 4.71),
    paint.shader(
      `
    uniform float strength;
    void main(){
      float t=length(tex-.5)*2.;
      gl_FragColor=vec4(.03,.05,.20,.67*strength*pow(max(0.,1.-t),1.85));
    }`,
      { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 },
      { strength: { value: 1 } },
    ),
  );
  scene.add(patch);
  return {
    update(run, dt, pos, roll, wing, height, reduced, slope, jump, fall) {
      items.update(run);
      magic.update(run, pos, reduced, slope, roll);
      trail(run, pos, wing, roll);
      if (!fall) dust(run, pos, dt, height, reduced, wing);
      const onCar = run.key === 'city' && run.d % LENGTH > 147 && run.d % LENGTH < 282;
      patch.visible =
        wing < 0.98 &&
        !onCar &&
        !run.items.some((o) => o.type === 'gap' && o.d <= run.d && o.d + o.width > run.d);
      patch.position.fromArray(location(run, run.d, run.x, 0.104));
      patch.material.uniforms.strength.value = (1 - wing) * clamp(1 - jump * 0.19, 0, 1);
      patch.rotation.set(-Math.PI / 2 + slope, 0, 0);
      patch.rotateY(0.01);
    },
    dispose() {
      items.dispose();
      magic.dispose();
    },
  };
}
