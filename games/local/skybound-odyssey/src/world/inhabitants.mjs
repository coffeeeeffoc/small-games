import * as T from 'three';
import { Ink, TAU, V, shade } from './ink.mjs';
import { LENGTH, landscape, smooth, clamp } from '../content.mjs';
import { traffic } from './traffic.mjs';
import { wishes } from './wishes.mjs';
import { wildlife } from './wildlife.mjs';

function station({ group, run, paint, base, stone, glow, rng }) {
  const hub = new Ink(),
    lights = new Ink();
  const d = base + 226,
    { x, y } = landscape(run, d);
  const steel = 0x91a7cd,
    pearl = 0xeae0dd,
    night = 0x243b6c;
  for (const r of [13.72, 15.8, 19.22]) {
    hub.ring([0, 0, 0], r, r === 15.8 ? 1.64 : 0.21, pearl, [0, 0, 0], 72);
    lights.ring([0, 0, 1.11], r + 0.044, 0.086, 0x64c9ff, [0, 0, 0], 72);
  }
  lights.ring([0, 0, 1.6], 15.8, 0.137, 0x61dfff, [0, 0, 0], 72);
  for (let i = 0; i < 28; i++) {
    const angle = (i * TAU) / 28;
    const at = (r, t = 0, z = 0) => [
      r * Math.cos(angle) - t * Math.sin(angle),
      r * Math.sin(angle) + t * Math.cos(angle),
      z,
    ];
    const rot = [0, 0, angle];
    hub.box(at(15.8), [4.4, 1.41, 3.9], i % 2 ? steel : night, rot);
    hub.rod(at(13), at(19.65), 0.361, 0.39, steel, 8);
    lights.box(at(15.8, 0, 2.02), [2.54, 0.32, 0.11], i % 4 ? 0x55d6ff : 0xff805e, rot);
    if (i % 7 === 0) {
      hub.rod(at(15.55), at(70), 0.94, 0.91, steel);
      for (const side of [-1, 1])
        for (let j = 0; j < 8; j++) {
          const r = 24 + j * 6;
          const t = side * 7;
          hub.box(at(r, t), [5.69, 11, 0.76], steel, rot);
          hub.box(at(r, t, 0.45), [5.31, 10.6, 0.19], 0x1d3988, rot);
          for (let a = 0; a < 5; a++)
            lights.box(at(r, t - 4 + a * 2, 0.55), [5.27, 0.1, 0.032], 0x5172bd, rot);
        }
    }
  }
  const ring = new T.Group();
  group.add(ring);
  hub.attach(ring, paint.stone);
  lights.attach(ring, paint.clear);
  ring.position.set(x, y + 1.68, -d);
  for (let j = 0; j < 73; j++) {
    const s = base + rng() * LENGTH,
      direction = j % 2 ? 1 : -1;
    const { x, y } = landscape(run, s);
    const a = x + direction * (12 + rng() * 54),
      b = y + (rng() - 0.45) * 46,
      r = 0.45 + rng() * 5;
    stone.rock([a, b, -s], [r, r * (0.71 + rng() * 0.6), r * 1.2], j % 2 ? 0x654e69 : 0x8689b2, [
      s,
      0.54,
      r,
    ]);
    if (j % 3 === 0)
      stone.rock(
        [a + direction * r * 0.45, b + 0.25 * r, -s + 0.35 * r],
        [r * 0.38, r * 0.96, r],
        j % 2 ? 0x7e5067 : 0x635981,
        [s, r, 0.46],
      );
  }
  return (run) => {
    ring.rotation.z = 0.29 + run.time * 0.118;
  };
}

// Comets travel down and across the flight path. The changing angle reveals
// the hot core, translucent coma and two distinct tails as the player passes.
function meteors({ group, run, base, paint, rng, key }) {
  const ember = key === 'rift';
  const bodies = [];
  const plume = (paint.plume ??= paint.shader(
    `
    void main(){
      float u=tex.x*2.-1.,v=tex.y;
      float cloud=grit(vec2(u*.57,v*2.4-clock*.77));
      float edge=smoothstep(.19,.94,cloud*.58+.68*(1.-abs(u)));
      float a=pow(max(0.,1.-abs(u)),1.8)*(1.-v);
      vec3 c=ink*(edge+.13+smoothstep(.8,1.,1.-abs(u))*.386);
      gl_FragColor=vec4(c,a*(1.-smoothstep(71.,173.,range)));
    }`,
    { blending: T.AdditiveBlending, transparent: true, depthWrite: false },
  ));
  for (let i = 0; i < (ember ? 11 : 13); i++) {
    const rock = new Ink(),
      tail = new Ink();
    const side = i % 2 ? 1 : -1;
    const cold = !ember && i % 3 === 0;
    const c = cold ? 0x97edff : 0xffbd6b;
    const size = ember ? 0.44 + rng() * 0.81 : 0.51 + rng() * 1.63;
    const m = new T.Group();
    group.add(m);
    rock.rock([0, 0, 0], [0.86, 0.928, 1], ember ? 0xff8134 : cold ? 0xd5efff : 0xffdaa3, [
      0,
      rng(),
      1.7,
    ]);
    for (let j = 0; j < 10; j++) {
      const a = (TAU * j) / 10;
      const p = [Math.cos(a) * 0.742, Math.sin(a) * 0.741, 0.637];
      rock.rock(p, [0.37, 0.37, 0.54], shade(ember ? 0x82334b : 0x674361, 0.7 + rng() * 0.65), [
        j,
        1.6,
        -j,
      ]);
    }
    rock.attach(m, paint.porcelain);
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      const reach = (ember ? 4.4 : 20.2) * (0.74 + 0.51 * rng());
      const end = [
        (ember ? 0.69 : 1.03) * side * reach,
        reach * (0.39 + t * 0.56),
        -reach * (0.68 + t * 0.48),
      ];
      const w = k === 1 ? 5 : 1.6;
      const q = tail.count;
      tail.point(1.18, -1.04 * side, 0, 0xffdaa2, 0, 0);
      tail.point(-1.18, 1.04 * side, 0, 0xfff9ee, 1, 0);
      // Both sides need width even when a tail travels diagonally leftward.
      tail.point(end[0] - w, end[1] + w * side, end[2], c, 1, 1);
      tail.point(end[0] + w, end[1] - w * side, end[2], cold ? 0x457bf2 : 0xff4c24, 0, 1);
      tail.quad(q, q + 1, q + 2, q + 3);
    }
    tail.attach(m, plume);
    const lead = 36 + i * (ember ? 29 : 23);
    const d = base + lead;
    const frame = landscape(run, d);
    bodies.push({ m, lead, d, frame, size, side, offset: 9 + rng() * 21, rise: rng() * 11 });
  }
  return (r) => {
    for (const { m, d, lead, frame, size, side, offset, rise } of bodies) {
      const s = r.d - base;
      const phase = (s - lead + 23) / 87;
      const x = frame.x + side * (offset + Math.max(0, -phase) * 33);
      const y =
        frame.y +
        (ember
          ? -15 + (rise + 11) * Math.sin(Math.PI * clamp(phase + 0.32, 0, 1))
          : rise - 5 - phase * 22);
      m.position.set(x, y, -d + phase * (ember ? 3 : 13));
      m.scale.setScalar(size * (0.82 + 0.19 * Math.sin(r.time * 5 + lead)));
      m.visible = phase > -1.45 && phase < 0.61 && (!ember || phase > -0.32);
    }
  };
}

function compass({ run, group, base, paint }) {
  const a = new Ink(),
    light = new Ink();
  const d = base + LENGTH + 9;
  for (let j = 0; j < 3; j++) {
    const radius = 9 + j * 0.677;
    const color = j === 1 ? 0xffdd7c : 0xff9c40;
    a.ring([0, 0, 0], radius, j === 1 ? 0.083 : 0.039, color, [0, 0, 0], 96);
    for (let i = 0; i < 36; i++) {
      const angle = (TAU * i) / 36;
      const x = Math.cos(angle),
        y = Math.sin(angle);
      if (j === 1)
        a.rod(
          [x * (radius - 0.286), y * (radius - 0.286), 0],
          [x * (radius + 0.29), y * (radius + 0.29), 0],
          0.041,
          0.041,
          0xffdd9a,
          4,
        );
      if (j === 2 && i % 3 === 0) {
        const p = [x * radius, y * radius, 0];
        const at = (n, z) => [n * x - y * z, n * y + x * z, 0];
        for (const side of [-1, 1]) {
          light.face([at(8.42, 0), at(radius, 0.428 * side), p], [0xffc66a, 0xffc766, 0xffffff]);
          light.face(
            [p, at(radius, 0.428 * side), at(i % 9 === 0 ? 14.36 : 12.23, 0)],
            [0xffffff, 0xffbe4a, 0xffda5e],
          );
        }
      }
    }
  }
  const wheel = new T.Group();
  a.attach(wheel, paint.clear);
  light.attach(wheel, paint.clear);
  wheel.position.set(0, 1.15, -d);
  group.add(wheel);
  return (r) => {
    wheel.rotation.z = (r.time * 0.13) % TAU;
  };
}

function* funnel({ run, group, base, paint, rng }) {
  // Streaks slide around a warped tube. The core is colder on the unlit
  // side, with gold on the lip where the updraft meets the evening sun.
  const mist = (paint.funnel ??= paint.shader(
    `
    void main(){
      float u=tex.x,t=tex.y;
      vec2 st=vec2(u+t*2.4-clock*.063,t*3.52);
      float bulk=grit(st+vec2(clock*.037,t*.55));
      float eddies=grit(vec2(u*2.+t*3.68-clock*.178,bulk*.37+t*9.));
      float streaks=grit(vec2(u*3.+t*1.7-clock*.113,t*23.+bulk*.89));
      float veil=smoothstep(.25,.62,.47*bulk+.34*eddies+.23*streaks);
      float rim=abs(dot(normalize(N),normalize(E)));
      float lit=clamp(.43+.46*N.x+.62*(streaks-.33),0.,1.);
      vec3 c=mix(vec3(.229,.336,.635),vec3(1.,.914,.86),lit);
      c+=vec3(.2,.192,.152)*smoothstep(.44,.78,.61*streaks+.39*eddies);
      float alpha=(.07+.82*veil)*smoothstep(.021,.55,rim)*smoothstep(0.,.18,t)*(1.-smoothstep(.79,1.,t));
      gl_FragColor=vec4(haze(c),alpha*ink.r);
    }`,
    { transparent: true, depthWrite: false },
  ));
  const whirls = [];
  let vortex;
  for (const [s, side] of [
    [99, -1],
    [219, 1],
  ]) {
    const d = base + s,
      { x, y } = landscape(run, d);
    const clouds = new Ink(),
      dust = new Ink();
    const point = (u, t, factor) => {
      const theta = TAU * u;
      const r = (2.13 + Math.pow(t, 2.97) * 31.72) * factor;
      const drift = 0.67 * Math.cos(t * 19.54 + theta * 3) + 0.31 * Math.sin(t * 59 + theta * 5);
      return [
        (r + drift) * Math.cos(theta) + 2.83 * Math.sin(t * 7.3),
        t * 76 - 39,
        (r + drift) * Math.sin(theta) + 1.72 * Math.sin(t * 11.6),
      ];
    };
    if (!vortex)
      for (const factor of [0.82, 1, 1.31]) {
        yield;
        for (let i = 0; i <= 70; i++)
          for (let j = 0; j <= 48; j++) {
            const t = i / 70,
              u = j / 48,
              k = clouds.count;
            clouds.point(
              ...point(u, t, factor),
              factor === 1 ? 0xffffff : factor < 1 ? 0xcecece : 0x9a9a9a,
              u,
              t,
              Math.cos(u * TAU),
              -0.63 * t * t,
              Math.sin(u * TAU),
            );
            if (i && j) clouds.quad(k - 50, k - 49, k, k - 1);
          }
      }
    yield;
    for (let j = 0; j < 236; j++) {
      const t = 0.12 + rng() * 0.76,
        u = rng(),
        ratio = 1.1 + 0.99 * rng();
      const p = point(u, t, ratio),
        q = point(u + 0.003, t + 0.009, ratio + 0.027),
        end = point(u + 0.007 + rng() * 0.05, t + 0.004, ratio);
      dust.face([p, q, end], [0xa282bd, j % 4 ? 0xffebcb : 0xf38b20, 0xd5ecff]);
    }
    const obj = new T.Group();
    group.add(obj);
    // Share the funnel mesh. Each twister still has independent debris and rotation.
    if (!vortex) vortex = clouds.mesh(mist);
    obj.add(vortex.clone());
    dust.attach(obj, paint.clear);
    obj.position.set(x + side * 24, y, -d);
    whirls.push(obj);
  }
  return (run, dt, reduced) =>
    whirls.forEach((o, i) => {
      o.rotation.y += dt * (i ? 1.32 : 1.52) * (reduced ? 0.25 : 1);
    });
}

export function* inhabitants(scene) {
  const updates = yield* wildlife(scene);
  yield;
  const breeze = wishes(scene);
  if (breeze) {
    updates.push(breeze);
    yield;
  }
  const roads = yield* traffic(scene);
  if (roads) updates.push(roads);
  if (scene.key === 'orbit' || scene.key === 'rift') updates.push(meteors(scene));
  if (scene.key === 'orbit') {
    yield;
    updates.push(station(scene));
    if (scene.base + LENGTH >= scene.run.length) updates.push(compass(scene));
  }
  if (scene.key === 'cloud') updates.push(yield* funnel(scene));
  return (...args) => updates.forEach((tick) => tick(...args));
}
