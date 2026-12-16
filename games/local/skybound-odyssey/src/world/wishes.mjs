import * as T from 'three';
import { Ink, TAU, shade, base } from './ink.mjs';
import { LENGTH, randomFor } from '../content.mjs';
import { location } from './terrain.mjs';

// Moving elements are grouped by landscape. Each vertex carries its pivot,
// a local offset and a phase. No per-frame geometry or disposable textures.
const vertex = `
  attribute vec3 color;
  uniform float clock, motion;
  varying vec3 ink,world,N,E;
  varying vec2 tex;
  varying float range;
  mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  void main(){
    float t=clock*motion;
    float a=uv.y;
    float phase=a+t*(1.1+.3*sin(a));
    vec3 local=normal,center=position;
    ink=color;
    if(uv.x==0.){
      // Curled leaves rock around the midrib and spin in a warm updraft.
      local.xz=turn(phase*2.1)*local.xz;
      local.xy=turn(.7*sin(phase*1.8))*local.xy;
      local.zy=turn(phase*.52)*local.zy;
      center.x+=1.65*cos(phase*.86)+.53*sin(phase*1.48);
      center.y+=1.28*sin(phase*.73)+.26*cos(phase*2.3);
    }else if(uv.x<1.5){
      // Both pairs of wings fold around the same spine.
      float beat=sin(a+t*(21.+3.7*sin(a)));
      local.xy=turn(-uv.x*(.32+.97*beat))*local.xy;
      local.yz=turn(.61)*local.yz;
      local.xz=turn(.65*sin(phase))*local.xz;
      float circle=cos(phase);
      center.x+=1.24*circle;
      center.y+=.55*sin(phase)+.13*sin(2.9*phase);
      center.z+=1.04*sin(phase);
      ink*=1.+.16*beat;
    }else{
      local.xy=turn(.09*sin(phase))*local.xy;
      center+=vec3(.52*cos(phase),2.36*sin(.35*phase),.49*sin(phase));
      ink*=1.+.08*cos(phase*3.7);
    }
    world=center+local;
    vec4 view=modelViewMatrix*vec4(world,1.);
    E=-view.xyz;N=normal;
    tex=normal.xy;range=-view.z;
    gl_Position=projectionMatrix*view;
  }
`;
function material(paint, halo = false) {
  const key = halo ? 'wishAura' : 'wishPaper';
  return (paint[key] ??= paint.shader(
    base +
      (halo
        ? `
    void main(){
      float a=pow(max(0.,1.-length(tex)*.28),3.4);
      gl_FragColor=vec4(ink,a*.47*(1.-smoothstep(100.,167.,range)));
    }`
        : `void main(){gl_FragColor=vec4(haze(ink),1.);}`),
    {
      vertexShader: vertex,
      ...(halo ? { transparent: true, blending: T.AdditiveBlending, depthWrite: false } : {}),
    },
    { motion: { value: 1 } },
  ));
}
function shape(mesh, center, kind, phase, scale) {
  return (vertices, colors) => {
    const k = mesh.count;
    for (let i = 0; i < vertices.length; i++) {
      const [x, y, z = 0] = vertices[i];
      mesh.point(
        ...center,
        Array.isArray(colors) ? colors[i] : colors,
        kind,
        phase,
        x * scale,
        y * scale,
        z * scale,
      );
    }
    if (vertices.length === 4) mesh.quad(k, k + 1, k + 2, k + 3);
    else mesh.indices.push(k, k + 1, k + 2);
  };
}
function maple(mesh, pos, size, a, color) {
  const face = shape(mesh, pos, 0, a, size);
  const gold = 0xffda60;
  for (const s of [-1, 1]) {
    const edge = [
      [0, 1.06, 0],
      [s * 0.16, 0.47, 0.1],
      [s * 0.56, 0.67, 0.15],
      [s * 0.47, 0.28, 0.1],
      [s * 0.84, 0.36, 0.27],
      [s * 0.46, -0.14, 0.21],
      [s * 0.55, -0.3, 0.1],
      [0, -0.25, 0],
    ];
    for (let i = 0; i < edge.length - 1; i++)
      face(
        [[0, 0.03, 0.18], edge[i], edge[i + 1]],
        [shade(color, 0.66), color, i % 2 ? gold : color],
      );
  }
  face(
    [
      [0, 0.11, 0.19],
      [-0.05, -0.25],
      [0.07, -0.63],
    ],
    gold,
  );
}
function butterfly(mesh, pos, size, a, col) {
  for (const s of [-1, 1]) {
    const face = shape(mesh, pos, s, a, size);
    const root = [0, 0, 0.04],
      rim = [s * 0.83, 0.11, 0.59];
    face(
      [root, [s * 0.67, 0.16, 0.72], rim, [s * 0.98, 0.08, 0.37]],
      [0x483466, col, 0xfff6aa, 0x2b2855],
    );
    face(
      [root, [s * 0.98, 0.08, 0.37], [s * 0.86, 0, -0.04], [s * 0.39, 0.04, -0.19]],
      [0xfff3b4, 0x352862, col, 0x633f77],
    );
    face(
      [root, [s * 0.54, 0.03, -0.1], [s * 0.74, -0.04, -0.52], [s * 0.3, 0, -0.41]],
      [0x312963, col, 0xffedb2, col],
    );
    face([root, [s * 0.06, 0.04, -0.32], [0, 0, -0.63]], 0x362348);
  }
}
function lantern(mesh, glow, pos, size, a) {
  const face = shape(mesh, pos, 2, a, size);
  const halo = shape(glow, pos, 3, a, 1);
  halo(
    [
      [-3.55, -3.55],
      [3.55, -3.55],
      [3.55, 3.55],
      [-3.55, 3.55],
    ],
    0xffa638,
  );
  const rows = [
    [-0.54, 0.26, 0x802741],
    [-0.47, 0.29, 0xffba46],
    [-0.37, 0.42, 0xff7236],
    [-0.08, 0.49, 0xffbb49],
    [0.24, 0.52, 0xffe18a],
    [0.49, 0.46, 0xff5650],
    [0.55, 0.4, 0x9b2630],
    [0.62, 0.39, 0xffbb54],
  ];
  for (let i = 0; i < 8; i++) {
    const at = (j, k) => [
      Math.cos((j * TAU) / 8) * rows[k][1],
      rows[k][0],
      Math.sin((j * TAU) / 8) * rows[k][1],
    ];
    for (let k = 1; k < rows.length; k++) {
      const low = rows[k - 1][2],
        high = rows[k][2];
      face(
        [at(i, k - 1), at(i + 1, k - 1), at(i + 1, k), at(i, k)],
        [low, shade(low, 0.84), shade(high, 0.86), high],
      );
    }
  }
  face(
    [
      [-0.1, -0.51],
      [0.1, -0.51],
      [0.06, -0.81],
      [0, -0.99],
    ],
    [0xd6422f, 0xff6726, 0xffbe4f, 0xffda68],
  );
}
export function wishes({ base: distance, key, group, paint, run }) {
  const leaves = key === 'bough',
    wings = key === 'meadow' || key === 'falls';
  const lamps = key === 'rail' || key === 'city';
  if (!leaves && !wings && !lamps) return null;
  const rng = randomFor(run.seed ^ Math.imul(distance + 11, 0x6e2963));
  const paper = new Ink(),
    glow = new Ink();
  const count = leaves ? 308 : wings ? 144 : 106;
  for (let i = 0; i < count; i++) {
    const a = TAU * rng(),
      sign = i % 2 ? 1 : -1;
    const d = distance + 6 + (LENGTH - 14) * rng();
    if (leaves) {
      const x = sign * (2.75 + 8 * rng());
      maple(
        paper,
        location(run, d, x, 1.5 + 7 * rng()),
        0.07 + rng() * 0.17,
        a,
        [0xff641b, 0xffb926, 0xff941d, 0xfc5834][i % 4],
      );
    } else if (wings) {
      const x = sign * (3.81 + rng() * 6);
      butterfly(
        paper,
        location(run, d, x, 1.42 + rng() * (key === 'falls' ? 6 : 2.5)),
        0.14 + 0.34 * rng(),
        a,
        [0x64f6ff, 0x698dff, 0xf7aaff, 0xffca55][i % 4],
      );
    } else {
      const x = sign * (8 + 18 * rng());
      // Float above trains and towers, clear of the playable lane.
      lantern(paper, glow, location(run, d, x, 9 + 19 * rng()), 0.72 + rng() * 0.68, a);
    }
  }
  const mats = [];
  for (const [source, aura] of [
    [paper, false],
    [glow, true],
  ]) {
    if (!source.count) continue;
    const m = material(paint, aura);
    const mesh = source.attach(group, m);
    mesh.geometry.boundingSphere.radius += 8;
    mats.push(m);
  }
  return (_, dt, reduced) => {
    for (const m of mats) m.uniforms.motion.value = reduced ? 0 : 1;
  };
}
