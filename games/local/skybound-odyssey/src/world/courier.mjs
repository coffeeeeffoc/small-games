import * as T from 'three';
import { Ink, V, TAU, shade } from './ink.mjs';
import { clamp, mix } from '../content.mjs';

const navy = 0x293458,
  leather = 0x733e2b,
  brass = 0xffb14f,
  gold = 0xffda83,
  red = 0xea3321;
const pair = [-1, 1];
function hood(a) {
  // Hood gathered at the nape, with a stitched raised seam and two dark-tipped ears.
  a.loft(
    [
      [0, 0.39, 0.03, 0.21, 0.17, 0x922127],
      [0, 0.46, 0.025, 0.34, 0.33, 0xc52425],
      [0, 0.59, -0.01, 0.405, 0.38, 0xf34821],
      [0, 0.73, -0.03, 0.375, 0.34, 0xf73821],
      [0, 0.84, -0.02, 0.31, 0.31, 0xe42415],
      [0, 0.93, -0.02, 0.205, 0.21, 0xfc4221],
      [0, 0.971, -0.04, 0.002, 0.002, 0xff6d2b],
    ],
    36,
    0.045,
  );
  for (const side of pair) {
    a.loft(
      [
        [0.2 * side, 0.754, -0.005, 0.17, 0.16, 0xb0191d],
        [0.244 * side, 0.859, 0.012, 0.142, 0.117, 0xf13b1d],
        [0.3 * side, 1.015, 0.035, 0.079, 0.064, 0xff5e22],
        [0.321 * side, 1.05, 0.046, 0.058, 0.047, 0x762129],
        [0.354 * side, 1.139, 0.062, 0.005, 0.005, 0x321732],
      ],
      16,
    );
    a.tube(
      [
        [side * 0.17, 0.87, 0.231],
        [side * 0.246, 0.835, 0.216],
        [side * 0.34, 0.735, 0.129],
        [side * 0.383, 0.585, 0.023],
      ],
      0.008,
      0xab151c,
    );
    a.tube(
      [
        [side * 0.225, 0.882, 0.126],
        [side * 0.283, 0.993, 0.113],
        [side * 0.338, 1.096, 0.091],
      ],
      0.008,
      0xff9950,
    );
  }
  a.tube(
    [
      [0, 0.455, 0.353],
      [0, 0.63, 0.377],
      [0, 0.87, 0.26],
      [0, 0.958, 0.078],
      [0, 0.967, -0.063],
    ],
    0.008,
    0xb72120,
  );
  a.tube(
    [
      [0.015, 0.46, 0.348],
      [0.015, 0.636, 0.371],
      [0.015, 0.87, 0.265],
      [0.015, 0.964, 0.078],
    ],
    0.005,
    0xff8359,
  );
  // Two crescent seams gather the fabric above the scarf.
  for (const side of pair) {
    const lower = [
      [0.022 * side, 0.486, 0.362],
      [0.105 * side, 0.501, 0.349],
      [0.217 * side, 0.536, 0.289],
      [0.308 * side, 0.587, 0.239],
      [0.36 * side, 0.638, 0.139],
    ];
    a.tube(lower, 0.008, 0xa01720, 20, 5);
    for (let j = 0; j < 4; j++) {
      const start = V(...lower[j]),
        end = V(...lower[j + 1]);
      for (const f of [0.1, 0.63]) {
        const p = start.clone().lerp(end, f),
          q = start.clone().lerp(end, f + 0.21);
        p.y += 0.016;
        q.y += 0.016;
        p.z += 0.01;
        q.z += 0.01;
        a.rod(p.toArray(), q.toArray(), 0.005, 0.005, 0xff9e58, 4);
      }
    }
  }
  // Collar
  a.loft(
    [
      [0, 0.304, 0, 0.235, 0.228, 0xb04119],
      [0, 0.353, 0.02, 0.33, 0.29, 0xffac26],
      [0, 0.393, 0.016, 0.324, 0.279, gold],
      [0, 0.448, 0, 0.295, 0.257, 0xffb627],
      [0, 0.49, 0.01, 0.26, 0.26, 0xffe897],
    ],
    32,
    0.043,
  );
}
function backpack(a) {
  for (const side of pair) {
    a.tube(
      [
        [0.15 * side, 0.294, 0.01],
        [0.21 * side, 0.252, 0.123],
        [0.22 * side, 0.195, 0.206],
        [0.188 * side, 0.073, 0.216],
        [0.156 * side, -0.069, 0.188],
      ],
      0.032,
      leather,
    );
    a.box([side * 0.189, 0.1, 0.247], [0.059, 0.08, 0.02], gold);
  }
  a.loft(
    [
      [0, -0.131, 0.222, 0.132, 0.094, 0x412334],
      [0, -0.086, 0.23, 0.222, 0.127, 0x6f3d2a],
      [0, 0.142, 0.223, 0.204, 0.135, 0xad5d2a],
      [0, 0.196, 0.215, 0.183, 0.105, 0xe88f3e],
      [0, 0.227, 0.202, 0.01, 0.01, 0x704130],
    ],
    16,
  );
  a.box([0, 0.12, 0.342], [0.338, 0.134, 0.041], 0x8b4423, [0.11, 0, 0]);
  a.box([0, 0.052, 0.342], [0.333, 0.011, 0.049], gold);
  a.box([0, 0.085, 0.368], [0.046, 0.239, 0.015], leather);
  a.box([0, 0.074, 0.386], [0.061, 0.054, 0.018], brass);
  a.box([0, 0.074, 0.397], [0.033, 0.029, 0.015], leather);
  a.rod([0, -0.041, 0.352], [0, -0.041, 0.408], 0.13, 0.13, 0xae5d1b, 32);
  a.rod([0, -0.041, 0.409], [0, -0.041, 0.413], 0.11, 0.11, 0xffedc5, 32);
  a.ring([0, -0.041, 0.412], 0.119, 0.011, brass);
  for (let i = 0; i < 8; i++) {
    const angle = (i * TAU) / 8;
    a.box(
      [0.092 * Math.cos(angle), -0.041 + 0.092 * Math.sin(angle), 0.417],
      [0.021, 0.006, 0.004],
      leather,
      [0, 0, angle],
    );
  }
  for (const side of pair)
    a.rod(
      [0, -0.041, 0.419],
      [side * 0.036, side * 0.084 - 0.041, 0.419],
      0.027,
      0.001,
      side < 0 ? 0x2a335e : 0xf23c26,
      4,
    );
  a.ball([0, -0.041, 0.432], [0.018, 0.018, 0.018], gold);
}
function body(group, material) {
  const a = new Ink();
  a.loft(
    [
      [0, -0.29, 0, 0.27, 0.217, 0x101936],
      [0, -0.264, 0, 0.301, 0.221, brass],
      [0, -0.247, 0, 0.316, 0.229, navy],
      [0, -0.117, 0, 0.227, 0.178, 0x273257],
      [0, -0.08, 0, 0.212, 0.184, leather],
      [0, -0.025, 0, 0.212, 0.17, 0x41263a],
      [0, 0.01, 0, 0.23, 0.176, 0xa71b26],
      [0, 0.245, 0, 0.32, 0.175, red],
      [0, 0.349, 0, 0.18, 0.16, 0xed381f],
    ],
    22,
    0.04,
  );
  backpack(a);
  hood(a);
  const chest = a.attach(group, material);
  const arms = pair.map((side) => {
    const b = new Ink(),
      elbow = [0.26 * side, -0.177, 0.077],
      hand = [0.478 * side, -0.31, -0.066];
    b.ball([0, 0, 0], [0.125, 0.128, 0.125], red);
    b.rod([0, 0, 0], elbow, 0.12, 0.09, red, 14);
    b.ball(elbow, [0.093, 0.097, 0.094], 0xb52322);
    b.rod(elbow, hand, 0.078, 0.057, navy, 12);
    for (const t of [0.06, 0.12, 0.77, 0.84]) {
      const a = V(...elbow).lerp(V(...hand), t),
        d = V(...elbow).lerp(V(...hand), t + 0.045);
      const s = t > 0.65 ? 0.069 : 0.093;
      b.rod(a.toArray(), d.toArray(), s, s, brass);
    }
    b.ball(hand, [0.082, 0.065, 0.058], 0x391f2a);
    for (let j = 0; j < 4; j++) {
      const c = [hand[0] + 0.072 * side, hand[1] - 0.042, hand[2] + (j - 1.4) * 0.029];
      b.rod(c, [c[0] + (0.063 - 0.006 * j) * side, c[1] - 0.061, c[2]], 0.017, 0.011, leather);
    }
    b.rod(
      [hand[0], hand[1] - 0.015, hand[2] - 0.024],
      [hand[0] + 0.025 * side, hand[1] - 0.07, hand[2] - 0.087],
      0.032,
      0.017,
      leather,
    );
    const arm = b.attach(chest, material);
    arm.position.set(0.246 * side, 0.224, 0);
    return arm;
  });
  return { chest, arms };
}
function boots(group, material) {
  return pair.map((side) => {
    const a = new Ink(),
      shoe = [0.065, 0.106, side * 0.393];
    a.ball([0, 0.12, 0], [0.12, 0.093, 0.18], 0x3f232b);
    a.ball([-0.052, 0.068, 0], [0.203, 0.053, 0.116], 0x1a1930);
    a.ball([-0.066, 0.096, 0], [0.19, 0.031, 0.115], brass);
    a.ball([-0.096, 0.14, 0], [0.153, 0.079, 0.111], leather);
    a.rod([0, 0.112, 0], [0, 0.302, 0], 0.119, 0.129, leather, 12);
    a.rod([0, 0.242, 0], [0, 0.273, 0], 0.131, 0.134, gold, 12);
    a.box([-0.009, 0.254, 0.132], [0.068, 0.058, 0.023], 0xdc853c);
    const boot = a.attach(group, material);
    boot.position.set(shoe[0], 0.035, shoe[2]);
    boot.rotation.y = -side * 0.25;
    const parts = [0, 1].map((k) => {
      const b = new Ink();
      b.loft(
        [
          [0, 0, 0, 0.106, 0.107, navy],
          [0, 0.14, 0, 0.145, 0.129, 0x3b4565],
          [0, 0.34, 0, 0.126, 0.128, 0x1e2547],
          [0, 0.66, 0, 0.148, 0.142, 0x303654],
          [0, 0.85, 0, 0.145, 0.137, 0x3b4367],
          [0, 1, 0, k ? 0.118 : 0.15, 0.12, navy],
        ],
        14,
        0.04,
      );
      return b.attach(group, material);
    });
    const knee = new Ink();
    knee.ball([0, 0, 0], [0.143, 0.169, 0.153], navy);
    const joint = knee.attach(group, material);
    return (height, shift) => {
      const pivot = V(-0.18 - 0.26 * (0.75 - height), 0.494 + (height - 0.7) * 0.58, side * 0.391);
      joint.position.copy(pivot);
      const points = [V(0.069, 0.274, shoe[2]), pivot, V(shift, height, side * 0.113)];
      for (let i = 0; i < 2; i++) {
        const axis = points[i + 1].clone().sub(points[i]);
        parts[i].position.copy(points[i]);
        parts[i].scale.y = axis.length();
        parts[i].quaternion.setFromUnitVectors(V(0, 1, 0), axis.normalize());
      }
    };
  });
}

function deck(group, material) {
  const a = new Ink(),
    edge = [];
  const N = 42;
  for (let i = 0; i <= N; i++) {
    const theta = (i * TAU) / N,
      x = 0.367 * Math.cos(theta),
      z = 1.238 * Math.sin(theta);
    const y = 0.151 * Math.pow(z / 1.24, 6);
    edge.push([x, y, z]);
    a.point(x, y, z, gold);
    a.point(0.945 * x, y + 0.008, 0.965 * z, 0xffecaa);
    a.point(0.89 * x, y + 0.011, 0.93 * z, 0x19858e);
    a.point(0, 0.013, 0, 0x095778);
    a.point(x, y - 0.067, z, 0xb36119, 0, 0, x, 0, z / 3);
    a.point(x * 0.95, y - 0.111, z * 0.99, 0x064469, 0, 0, 0, -1, 0);
    a.point(0, -0.09, 0, 0x44b9b6, 0, 0, 0, -1, 0);
    if (i)
      for (const [j, k] of [
        [0, 1],
        [1, 2],
        [2, 3],
        [0, 4],
        [4, 5],
        [5, 6],
      ]) {
        const v = (i - 1) * 7;
        a.quad(v + j, v + k, v + 7 + k, v + 7 + j);
      }
  }
  a.tube(edge, 0.015, gold, 58);
  for (const side of pair) {
    const swirl = Array.from({ length: 22 }, (_, i) => {
      const u = i / 21,
        angle = u * TAU * 1.25,
        r = (1 - u) * 0.16,
        z = (0.827 + Math.sin(angle) * r) * side;
      return [Math.cos(angle) * r, 0.041 + 0.161 * (z / 1.24) ** 6, z];
    });
    a.tube(swirl, 0.014, gold, 27);
    a.tube(
      [
        [0.28 * side, 0.042, 0.51],
        [0.18 * side, 0.065, 0.81],
        [0.07 * side, 0.129, 1.074],
      ],
      0.012,
      brass,
    );
  }
  a.attach(group, material);
}
function gullWing(group, material, side) {
  const a = new Ink();
  for (let i = 0; i < 7; i++) {
    const t = i / 7,
      root = [0.18 * side, 0.035, -0.62 + t * 0.84];
    const tip = [side * (2.5 - t * 1.32), 0.397 - t * 0.34, 0.58 + t * 0.82];
    const edge = [tip[0] - 0.38 * side, tip[1] - 0.06, tip[2] + 0.141];
    const rib = [root[0], root[1], root[2] + 0.49];
    const m = V(...root)
        .lerp(V(...tip), 0.63)
        .toArray(),
      n = V(...rib)
        .lerp(V(...edge), 0.63)
        .toArray();
    const mid = [m[0], m[1] + 0.05, m[2] + 0.04];
    a.face([root, mid, n, rib], [0x13758e, 0x32c2c4, 0xffebaf, 0x14506b], side < 0);
    a.face([mid, tip, edge, n], [0x2196ab, 0xfff1ba, 0xffc05d, 0x22c7c2], side < 0);
    a.rod(root, tip, 0.026, 0.011, brass, 6);
    a.rod(tip, edge, 0.027, 0.009, gold, 5);
  }
  a.tube(
    [
      [0.15 * side, 0.05, -0.81],
      [0.77 * side, 0.21, -0.57],
      [1.66 * side, 0.341, -0.06],
      [2.5 * side, 0.397, 0.58],
    ],
    0.039,
    gold,
  );
  a.face(
    [
      [0.15 * side, 0.05, -0.81],
      [0.77 * side, 0.21, -0.57],
      [1.66 * side, 0.341, -0.06],
      [2.5 * side, 0.397, 0.58],
      [0.18 * side, 0.035, -0.48],
    ],
    0xffda8e,
  );
  return a.attach(group, material);
}

// Keep the gilding in cloth coordinates. The compass and seams move and
// foreshorten with the fabric, including on the far side of a fold.
function fabric(paints) {
  return paints.shader(`
    float stitch(float dist,float width) {
      float aa=max(fwidth(dist)*.68,.0015);
      return 1.-smoothstep(width-aa,width+aa,abs(dist));
    }
    void main() {
      bool scarf=tex.x>1.5;
      float u=tex.x-(scarf?2.:0.), v=tex.y;
      float edge=min(min(v,1.-v),1.-u);
      vec3 n=normalize(N);
      n*=dot(n,E)<0.?-1.:1.;
      float thread=grit(tex*vec2(1.7,2.3));
      float sheen=pow(max(0.,dot(n,normalize(vec3(.31,.81,.41)))),8.);
      float outline=stitch(edge-.029,.012)+.81*stitch(edge-.073,.005);
      vec3 baseInk=ink*(.82+thread*.32+sheen*.14);
      if(scarf){
        baseInk=mix(baseInk,vec3(1.,.56,.06),.52*stitch(v-.29-.15*sin(u*12.),.048));
        outline+=.7*stitch(v-.61-.18*sin(u*10.),.023);
      } else {
        vec2 p=vec2(abs(v-.5), (u-.664)*1.27);
        float radius=length(p);
        float border=stitch(radius-.17,.009)+stitch(radius-.202,.004);
        float star=min(p.x,abs(p.y))+.283*max(p.x,abs(p.y));
        float points=stitch(star,.058);
        vec2 side=p-vec2(.293,.006);
        float feather=stitch(side.y+.11*cos(side.x*11.+.58),.018)*smoothstep(.16,.265,p.x)*(1.-smoothstep(.33,.407,p.x));
        feather+=stitch(side.y+.11*cos(side.x*11.+.58)-.061,.01)*smoothstep(.17,.256,p.x)*(1.-smoothstep(.27,.39,p.x));
        outline+=max(border,points)+feather;
        float grain=stitch(abs(v-.5)-.396,.011)*smoothstep(.24,.50,sin(u*112.));
        outline+=grain;
        baseInk*=.86+.14*smoothstep(.12,.75,u);
      }
      vec3 metallic=mix(vec3(.99,.56,.16),vec3(1.,.945,.61),clamp(sheen+thread*.96,0.,1.));
      vec3 silk=lit(baseInk,n,.58);
      if(scarf) silk+=vec3(.19,.111,.039);
      vec3 c=mix(silk,metallic,clamp(outline,0.,1.));
      gl_FragColor=vec4(c,1.);
    }`);
}

function silk(group, material, scarf) {
  const a = new Ink(),
    steps = 28,
    strips = 10;
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= strips; j++) {
      const k = i * (strips + 1) + j;
      const c = scarf ? (j < 4 ? 0xffb023 : 0xffda50) : j < 4 ? 0xb71222 : 0xde291e;
      a.point(
        0,
        0,
        0,
        shade(c, 0.94 + 0.08 * Math.cos(j * 1.1 + i * 0.23)),
        i / steps + (scarf ? 2 : 0),
        j / strips,
      );
      if (i && j) a.quad(k - strips - 2, k - 1, k, k - strips - 1);
    }
  }
  const mesh = a.attach(group, material);
  mesh.frustumCulled = false;
  const p = mesh.geometry.attributes.position;
  p.setUsage(T.DynamicDrawUsage);
  return (t, lean, distance) => {
    for (let i = 0; i <= steps; i++) {
      const w = i / steps,
        amplitude = Math.min(1, w * 4);
      // Distance integrates speed, so braking never resets the wave phase.
      const phase = w * 8 - t * 7 - distance * 0.08;
      const sideWind = (Math.sin(phase) * 0.083 + Math.sin(phase * 0.51 + 0.5) * 0.064) * amplitude;
      const x = (scarf ? -0.203 : 0.198) + w * ((scarf ? -2.31 : 0.02) - lean * 0.51) + sideWind;
      const y =
        (scarf ? 0.397 : -0.021) +
        w * (scarf ? 0.105 : -0.389) +
        Math.sin(phase - 1.6) * (scarf ? 0.162 : 0.113) * amplitude;
      const z = 0.137 + w * (scarf ? 0.843 : 1.147);
      const width =
        (scarf ? 0.18 + 0.014 * Math.sin(phase) : 0.436 + w * 0.367) * (1 - 0.18 * w ** 10);
      for (let j = 0; j <= strips; j++) {
        const v = j / strips - 0.5;
        const fold = Math.sin(v * 6 + phase) * 0.037 + 0.013 * Math.sin(v * 13 + phase * 1.6);
        const notch = w ** 7 * (1 - Math.abs(v) * 2);
        p.setXYZ(
          i * (strips + 1) + j,
          x + v * width * (scarf ? 0.58 : 1) + (scarf ? 0.16 * notch : 0),
          y + fold + v * width * (scarf ? 0.89 : 0.27 * Math.sin(phase)) + 0.04 * notch,
          z + v * width * (scarf ? 0.39 : 0.09) - (scarf ? 0.045 : 0.14) * notch,
        );
      }
    }
    p.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  };
}

export function courier(paints) {
  const root = new T.Group(),
    board = new T.Group();
  root.add(board);
  const mat = paints.shader(`
    void main(){
      vec3 n=normalize(N);
      float fleck=grit(tex*vec2(3.1,2.1));
      float brush=grit(tex*vec2(9.4,3.8));
      vec3 color=lit(ink,n,.61)*(.79+.31*fleck+.126*brush);
      float gloss=pow(max(0.,dot(reflect(normalize(-E),n),normalize(vec3(.7,.74,.22)))),18.);
      color+=vec3(1.,.78,.35)*gloss*(.092+.18*ink.g);
      gl_FragColor=vec4(haze(color),1.);
    }`);
  deck(board, mat);
  const legs = boots(board, mat);
  const { chest, arms } = body(board, mat);
  const cloth = fabric(paints);
  const tail = silk(chest, cloth, false),
    scarf = silk(chest, cloth, true);
  const wings = pair.map((side) => gullWing(root, mat, side));
  function pose({ time, d, vx, braking, hit }, wing, jump, landing, reduced) {
    const lean = clamp(vx / 10, -1, 1),
      air = clamp(jump / 3, 0, 1);
    const bounce = reduced ? 0 : Math.sin(time * 5.2) * 0.018;
    const height =
      0.69 +
      bounce +
      wing * 0.045 -
      air * 0.108 -
      landing * 0.164 +
      (braking ? 0.079 : 0) -
      Math.abs(lean) * 0.088;
    const shift = 0.1 + lean * 0.118;
    board.rotation.set(
      0.022 + air * 0.076,
      mix(-0.412, -0.09, wing) - lean * 0.19,
      -lean * 0.206 + air * 0.108,
    );
    chest.position.set(shift, height + 0.135, 0.023);
    chest.rotation.set(
      -0.298 - air * 0.147,
      0.659 - 0.28 * wing,
      0.216 - lean * 0.293 + hit * 0.18,
    );
    for (let i = 0; i < 2; i++) {
      legs[i](height, shift);
      const side = pair[i];
      arms[i].rotation.set(
        -0.174 * side + lean * 0.3,
        0.17 + side * 0.21 + air * 0.187,
        side * (0.075 + 0.28 * wing + 0.41 * air) + lean * 0.369,
      );
      const joint = wings[i];
      joint.visible = wing > 0.005;
      joint.scale.set(wing, wing, wing);
      joint.rotation.z = side * (0.05 + bounce * 2) - lean * 0.26;
      joint.rotation.x = braking ? 0.24 : 0;
    }
    scarf(time, lean, d);
    tail(time, lean, d);
  }
  return { root, pose };
}
