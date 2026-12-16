import * as T from 'three';
import { Ink, TAU, rgb } from './ink.mjs';
import { clamp, smooth } from '../content.mjs';

const additive = { transparent: true, blending: T.AdditiveBlending, depthWrite: false };
const colors = { fox: 0xff9132, hare: 0x73caff, deer: 0x77ffd0, cat: 0xe675ff };
const amber = 0xffcf55;

// Short, world-space echoes. All lifetimes are relative to the existing
// flight clock. Pausing, losing focus or watching a replay cannot add ticks.
export function aurora(scene, paint) {
  let current, at, spell, life;
  const color = { value: rgb(amber) },
    opacity = { value: 0 };
  const stroke = paint.shader(
    `
    uniform float opacity;
    uniform vec3 tone;
    void main(){
      float v=abs(tex.y-.5)*2.;
      float shimmer=.75+.25*sin(tex.x*18.-clock*4.);
      float amount=(1.-v)*.51+pow(max(0.,1.-v),9.)*.95;
      gl_FragColor=vec4(mix(tone,ink,.43),amount*opacity*shimmer);
    }`,
    additive,
    { tone: color, opacity },
  );
  const curls = new Ink();
  const count = 52;
  for (const side of [-1, 1]) {
    for (let j = 0; j <= count; j++) {
      const k = curls.count;
      for (const u of [-1, 1])
        curls.point(0, 0, 0, side < 0 ? 0xffeba2 : 0xf3faff, j / count, (u + 1) * 0.5);
      if (j) curls.quad(k - 2, k - 1, k + 1, k);
    }
  }
  const mesh = curls.attach(scene, stroke);
  mesh.frustumCulled = false;
  const xyz = mesh.geometry.attributes.position;
  xyz.setUsage(T.DynamicDrawUsage);

  const ring = new Ink();
  for (let i = 0; i <= 72; i++) {
    const f = i / 72,
      angle = TAU * f;
    for (const v of [-1, 1])
      ring.point(
        (1 + 0.19 * v) * Math.sin(angle),
        0,
        (1 + 0.19 * v) * Math.cos(angle),
        0xffebbe,
        f,
        0.5 + 0.5 * v,
      );
    if (i) ring.quad(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2);
  }
  const echoes = Array.from({ length: 3 }, () => {
    const alpha = { value: 0 },
      tone = { value: rgb(amber) };
    const material = stroke.clone();
    material.uniforms = { ...stroke.uniforms, opacity: alpha, tone };
    const wave = ring.attach(scene, material);
    wave.visible = false;
    return { alpha, tone, wave, born: 0 };
  });
  let next = 0;
  function burst(pos, run, hit) {
    const e = echoes[next++ % echoes.length];
    const { wave, alpha, tone } = e;
    wave.visible = true;
    wave.position.copy(pos);
    wave.position.y += 0.044;
    e.born = run.time;
    e.hurt = hit;
    alpha.value = 1;
    tone.value.copy(rgb(hit ? 0xee1b11 : colors[run.stats.hero]));
  }
  function update(run, pos, reduced, slope, roll) {
    if (run !== current || run.time < at) {
      current = run;
      spell = '';
      for (const e of echoes) e.wave.visible = false;
    }
    at = run.time;
    mesh.visible = false;
    if (reduced || run.status !== 'playing') {
      for (const e of echoes) e.wave.visible = false;
      return;
    }
    for (const e of run.events) {
      if (['jump', 'land', 'hit', 'skill', 'revive'].includes(e.type))
        burst(pos, run, e.type === 'hit');
      if (e.type === 'revive' || e.type === 'skill' || e.type === 'rush') {
        spell = e.type === 'skill' ? run.stats.hero : e.type;
        life =
          at + { fox: 1.41, hare: 1.16, deer: 2.99, cat: 2.2, revive: 1.62, rush: 0.72 }[spell];
        color.value.copy(rgb(colors[spell] ?? amber));
      }
    }
    for (const e of echoes) {
      if (!e.wave.visible) continue;
      const t = clamp((at - e.born) / 0.39, 0, 1);
      if (t >= 1) {
        e.wave.visible = false;
        continue;
      }
      e.wave.position.z = pos.z + 0.5 + t * 2.3;
      e.wave.position.y = pos.y + (e.hurt ? 0.6 : 0) + 0.06;
      e.wave.rotation.set(e.hurt ? 1.39 : slope, 0, roll);
      const r = 0.36 + 3.1 * t;
      e.wave.scale.set(r, 1, r * (e.hurt ? 0.71 : 1));
      e.alpha.value = (1 - t) * (1 - t) * 0.89;
    }
    if (!spell || at >= life) return;
    mesh.visible = true;
    mesh.position.copy(pos);
    opacity.value = smooth(0, 0.32, life - at) * 0.92;
    const moon = spell === 'hare',
      wings = spell === 'revive',
      blossom = spell === 'deer';
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1;
      for (let j = 0; j <= count; j++) {
        const u = j / count;
        const twist = at * 3.91 + sign * 0.5 + u * TAU * 0.84;
        const wave = Math.sin(Math.PI * u);
        let x, y, z;
        if (wings) {
          const feather = Math.abs(Math.sin(u * Math.PI * 6));
          x = sign * (0.22 + 1.99 * wave + feather * 0.25 * wave);
          y = 1.13 + 2.17 * u - 0.52 * Math.cos(Math.PI * u) - 0.51 * feather * wave;
          z = 0.4 - 0.27 * wave;
        } else if (blossom) {
          const t = TAU * u,
            petal = Math.sin(t * 3) * 0.22;
          x = sign * (1.32 + petal) * Math.cos(t + at);
          y = 0.97 + 0.56 * Math.sin(t * 3 + at) + 0.33 * sign;
          z = sign * 1.18 * Math.sin(t + at);
        } else if (moon) {
          x = sign * (0.23 + wave * 1.52);
          y = 0.22 + u * 1.23;
          z = 0.18 + u * 3.15;
        } else {
          const r = spell === 'cat' ? 1.18 : 0.83;
          x = sign * (0.31 + u * 1.5 + Math.sin(twist) * wave * r);
          y = 0.32 + r * 0.59 * (1 + Math.cos(twist)) * wave + u * 0.47;
          z = 4.3 * u - 0.21;
        }
        const width = (moon ? 0.31 : wings ? 0.45 : 0.205) * wave;
        const k = (i * (count + 1) + j) * 2;
        xyz.setXYZ(k, x - width * 0.37 * sign, y - width, z);
        xyz.setXYZ(k + 1, x + width * 0.37 * sign, y + width, z);
      }
    }
    xyz.needsUpdate = true;
  }
  return {
    update,
    dispose() {
      for (const e of echoes) e.wave.material.dispose();
    },
  };
}
