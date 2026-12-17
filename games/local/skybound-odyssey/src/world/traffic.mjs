import * as T from 'three';
import { Ink, TAU, shade } from './ink.mjs';
import { LENGTH, smooth } from '../content.mjs';
import { location, cityDepth } from './terrain.mjs';

const sides = [-1, 1];
const brass = 0xffb64e,
  coal = 0x17213b,
  copper = 0xbc4629,
  pine = 0x08505e;
const lamps = 0xffe88d;
function cartFrame(obj, run, d, x, h, backwards = false) {
  const p = location(run, d - 2, x, h),
    q = location(run, d + 2, x, h);
  obj.position.fromArray(location(run, d, x, h));
  obj.rotation.set(
    (backwards ? -1 : 1) * Math.atan2(q[1] - p[1], 4),
    -Math.atan2(q[0] - p[0], 4) + (backwards ? Math.PI : 0),
    0,
    'YXZ',
  );
}

// A steam engine facing +Z, seen rounding the bend on the return track.
function coach(paint, engine) {
  const group = new T.Group(),
    iron = new Ink(),
    light = new Ink();
  iron.box([0, 1.55, 0], [4.28, 0.57, 13], coal);
  iron.box([0, 1.77, 0], [4.46, 0.24, 13.2], copper);
  iron.box([0, 1.92, 0], [4.51, 0.128, 13.27], brass);
  for (const side of sides) {
    for (const z of [-4.8, -2.4, 2.4, 4.8]) {
      const x = side * 1.91;
      iron.rod([x - 0.25, 0.99, z], [x + 0.25, 0.99, z], 1.01, 1.01, coal, 14);
      iron.rod([x, 0.99, z], [x + side * 0.28, 0.99, z], 0.881, 0.881, copper, 14);
      iron.rod([x, 0.99, z], [x + side * 0.327, 0.99, z], 0.39, 0.39, brass);
    }
    iron.box([side * 2.29, 0.72, 0], [0.11, 0.18, 9.85], brass);
    light.box([side * 1.69, 1.37, 6.53], [0.54, 0.42, 0.11], lamps);
  }
  const end = engine ? -2 : 6.3,
    mid = (end - 6.3) / 2,
    length = end + 6.3;
  iron.box([0, 3.54, mid], [4.12, 3.31, length], engine ? copper : pine);
  iron.box([0, 4.033, mid], [4.17, 1.72, length + 0.028], brass);
  iron.box([0, 5.31, mid], [4.57, 0.23, length + 0.33], coal);
  iron.rod([0, 5.26, mid - length * 0.5], [0, 5.26, mid + length * 0.5], 1.38, 1.38, pine, 16);
  if (!engine)
    for (let z = -5.28; z < end; z += 2.06)
      iron.rod([0, 5.26, z - 0.71], [0, 5.26, z - 0.632], 1.405, 1.405, 0xae7543, 16);
  for (const side of sides) {
    for (const y of [2.17, 2.96, 5.05, 5.39]) {
      iron.box([side * (y > 5 ? 2.28 : 2.08), y, mid], [0.075, 0.067, length + 0.05], brass);
    }
    for (let z = -5.28; z < end; z += 2.06) {
      iron.box([side * 2.103, 4.07, z], [0.064, 1.53, 1.83], coal);
      // Lit compartments with a darker valance and sunset on their lower panes.
      const pane = (h, d) => [side * 2.143, 4.07 + h, z + d];
      const amber = shade(0xffae51, 0.84 + 0.16 * Math.sin(z * 4.4));
      light.face(
        [pane(-0.64, -0.78), pane(-0.64, 0.78), pane(0.64, 0.78), pane(0.64, -0.78)],
        [amber, 0xffedaa, 0xffd571, 0xffb04e],
      );
      iron.box([side * 2.165, 4.36, z], [0.061, 0.083, 1.61], coal);
      iron.box([side * 2.175, 3.36, z], [0.166, 0.093, 1.88], brass);
      iron.box([side * 2.122, 2.56, z], [0.04, 0.42, 0.42], brass, [0.785, 0, 0]);
      iron.box([side * 2.161, 2.56, z], [0.048, 0.265, 0.265], pine, [0.785, 0, 0]);
      iron.box([side * 2.12, 4.07, z - 0.98], [0.14, 2.18, 0.131], coal);
      iron.box(
        [side * 1.79, 5.49, z],
        [0.69, 0.14, 1.94],
        shade(0x478880, 0.81 + 0.2 * Math.sin(z)),
      );
      iron.box([side * 2.18, 4.07, z], [0.08, 1.35, 0.092], pine);
    }
    for (const z of [end + 0.045, -6.34]) {
      light.box([side * 1.071, 4.12, z], [1.41, 1.27, 0.065], lamps);
      iron.box([side * 1.071, 4.1, z], [0.075, 1.43, 0.11], pine);
      iron.box([side * 1.071, 4.39, z], [1.53, 0.08, 0.11], pine);
      iron.box([side * 1.79, 2.76, z], [0.23, 0.95, 0.13], coal);
      light.box([side * 1.79, 2.85, z], [0.19, 0.33, 0.16], 0xff5720);
    }
  }
  if (engine) {
    iron.rod([0, 3.36, -2.05], [0, 3.36, 6.27], 1.64, 1.64, pine, 24);
    for (const z of [-1.91, 0.16, 2.23, 4.29, 6.11]) {
      iron.rod([0, 3.36, z], [0, 3.36, z + 0.137], 1.69, 1.69, brass, 24);
    }
    iron.rod([0, 3.36, 6.23], [0, 3.36, 6.58], 1.56, 1.43, coal, 24);
    iron.ring([0, 3.36, 6.59], 1.22, 0.093, brass);
    iron.rod([0, 3.36, 6.52], [0, 3.36, 6.714], 0.57, 0.61, brass, 12);
    light.ball([0, 3.36, 6.711], [0.49, 0.49, 0.21], 0xfff7ac);
    iron.ball([0, 4.71, 0.39], [0.71, 1.4, 0.71], brass);
    iron.rod([0, 4.74, 4.39], [0, 6.79, 4.39], 0.69, 0.557, coal, 14);
    iron.rod([0, 6.58, 4.39], [0, 7.46, 4.39], 0.543, 1.071, copper, 14);
    iron.rod([0, 7.46, 4.39], [0, 7.61, 4.39], 1.13, 1.13, brass, 14);
    for (let i = -5; i <= 5; i++)
      iron.rod([i * 0.347, 1.67, 6.574], [i * 0.42, 0.46, 7.54], 0.081, 0.11, copper, 5);
    for (const side of sides)
      iron.rod([side * 1.69, 3.51, -2], [side * 1.69, 3.51, 6.4], 0.126, 0.126, brass);
  }
  iron.attach(group, paint.porcelain);
  light.attach(group, paint.clear);
  return group;
}

function* railroad({ group, paint, run, base, stone, glow }) {
  const lane = 11.51;
  for (const side of sides) {
    for (let s = 0; s < LENGTH; s += 3) {
      if (s % 84 === 0) yield;
      const d = base + s,
        dx = side * lane;
      const at = (x, h, z = 0) => location(run, d + z, dx + x, -3.7 + h);
      const span = (x, width, y, color) => {
        stone.face(
          [at(x - width, y), at(x + width, y), at(x + width, y, 3), at(x - width, y, 3)],
          color,
        );
      };
      span(0, 2.78, -0.32, 0x5b393f);
      for (let i = 0; i < 3; i++)
        stone.face(
          [
            at(-2.47, -0.183, i),
            at(2.47, -0.183, i),
            at(2.47, -0.183, i + 0.477),
            at(-2.47, -0.183, i + 0.477),
          ],
          0x9c5830,
        );
      for (const k of sides) {
        span(k * 1.93, 0.161, 0, brass);
        stone.face(
          [at(k * 2.78, -0.33), at(k * 2.78, -2.1), at(k * 2.78, -2.1, 3), at(k * 2.78, -0.33, 3)],
          0x49313b,
        );
        if (s % 18 === 0) stone.box(at(k * 1.32, -10), [0.69, 17, 0.96], 0x563039);
      }
    }
  }
  yield;
  const engine = coach(paint, true);
  yield;
  const car = coach(paint, false);
  const trains = sides.map((side, i) => {
    const wagons = Array.from({ length: 6 }, (_, j) => (j ? car : engine).clone());
    group.add(...wagons);
    const steam = new T.Group();
    group.add(steam);
    const smoke = (paint.steam ??= paint.shader(
      `
      void main(){
        vec2 uv=tex-.5;
        float eddy=grit(world.xy*.146+uv*.52-vec2(clock*.013,clock*.126));
        float opacity=1.-smoothstep(.18,.49,length(uv)+(eddy-.43)*.48);
        gl_FragColor=vec4(haze(mix(mist,vec3(.941,.862,.807),eddy)),opacity*.68);
      }`,
      { transparent: true, depthWrite: false },
    ));
    const puff = new Ink();
    puff.face(
      [
        [-0.5, -0.5, 0],
        [0.5, -0.5, 0],
        [0.5, 0.5, 0],
        [-0.5, 0.5, 0],
      ],
      0xffffff,
    );
    const cloud = puff.mesh(smoke);
    const puffs = Array.from({ length: 10 }, () => cloud.clone());
    steam.add(...puffs);
    return (s, time) => {
      const top = i ? 184 + s * 0.21 : 193 - s * 0.62;
      for (let j = 0; j < wagons.length; j++) {
        const t = top + (i ? -1 : 1) * j * 13.7,
          o = wagons[j];
        o.visible = t > 0 && t < 331 && t - s > -14 && t - s < 169;
        if (o.visible) cartFrame(o, run, base + t, side * lane, -3.68, !!i);
      }
      steam.visible = top - s > -43 && top - s < 140;
      if (steam.visible)
        for (let j = 0; j < puffs.length; j++) {
          const t = (j * 0.1 + time * 0.66) % 1;
          const d = base + top + (i ? 1 : -1) * (4.4 - t * 22);
          const p = location(run, d, side * lane + Math.sin(t * 6) * 1.17, 4.12 + t * 10.2);
          puffs[j].position.fromArray(p);
          puffs[j].scale.setScalar((3.32 + 15 * t) * (1 - smooth(0.64, 1, t)));
        }
    };
  });
  // Lamps, timber gables and brick chimneys distinguish the roof from the
  // intercity sleeper cars. Clear the entire steering corridor.
  for (let s = 3; s < 69; s += 12)
    for (const side of sides) {
      const [x, y, z] = location(run, base + s, side * 5.61);
      const h = 1.17 + (s % 7) * 0.37;
      stone.box([x, y + h * 0.5 - 0.37, z], [1.19, h + 1, 1.42], 0xb94e32);
      stone.box([x, y + h + 0.02, z], [1.48, 0.36, 1.72], 0x5c3733);
      glow.box([x, y + h - 0.49, z + 0.732], [0.76, 0.42, 0.081], lamps);
    }
  for (let s = 74; s <= 174; s += 5) {
    const d = base + s;
    for (const side of sides) {
      // Diving over a section of bare track in the middle of the roof run.
      const path = (x, t) => location(run, d + t, x * side, 0.069);
      for (const x of [1.77, 4.1]) {
        stone.face(
          [path(x - 0.097, 0), path(x + 0.097, 0), path(x + 0.097, 5), path(x - 0.097, 5)],
          brass,
        );
      }
    }
  }
  return (r) => {
    for (const update of trains) update(r.d - base, r.time);
  };
}

function car(paint, tint) {
  const root = new T.Group(),
    body = new Ink(),
    bulbs = new Ink(),
    glass = new Ink();
  const trim = 0xd1d8ea;
  // Elliptical corner radii, a rolled fender and a curved rear windscreen.
  // The glass reflects the same sky as the landscape, even during a blend.
  function hull(mesh, rows) {
    const seg = 16;
    for (let k = 0; k < rows.length; k++) {
      const [y, w, z, l, c] = rows[k];
      for (let j = 0; j < seg; j++) {
        const a = (j * TAU) / seg,
          cx = Math.cos(a),
          sz = Math.sin(a);
        const squash = (t) =>
          Math.abs(t) < 0.001 ? 0 : Math.sign(t) * Math.pow(Math.abs(t), 0.307);
        const nx = Math.sign(cx) * Math.pow(Math.abs(cx), 2.3),
          nz = Math.sign(sz) * Math.pow(Math.abs(sz), 2.3);
        const n =
          k === 0 ? -0.5 : k === rows.length - 1 ? 0.99 : k === rows.length - 2 ? 0.45 : 0.09;
        const p = mesh.count;
        mesh.point(w * squash(cx), y, z + l * squash(sz), c, 0, 0, nx, n, nz);
        if (k) {
          const prev = j === 0 ? p + seg - 1 : p - 1;
          mesh.quad(prev - seg, p - seg, p, prev);
        }
      }
    }
  }
  hull(body, [
    [0.271, 0.966, 0, 2.119, coal],
    [0.389, 1.065, 0, 2.223, coal],
    [0.429, 1.076, 0, 2.266, trim],
    [0.47, 1.079, 0, 2.261, shade(tint, 0.61)],
    [0.571, 1.121, 0, 2.297, tint],
    [0.876, 1.13, 0, 2.296, tint],
    [0.968, 1.115, 0, 2.251, shade(tint, 0.89)],
    [1.034, 1.071, -0.021, 2.203, tint],
    [1.107, 1.031, -0.018, 1.722, tint],
    [1.15, 0.127, -0.01, 0.121, tint],
  ]);
  hull(glass, [
    [1.073, 1.029, 0.136, 1.624, 0x172748],
    [1.219, 1.016, 0.146, 1.53, 0x1f4264],
    [1.617, 0.94, 0.17, 1.132, 0x304775],
    [1.66, 0.915, 0.161, 1.05, 0x5786a2],
  ]);
  hull(body, [
    [1.603, 0.959, 0.17, 1.146, 0x382652],
    [1.646, 0.944, 0.17, 1.136, trim],
    [1.694, 0.941, 0.159, 1.079, tint],
    [1.743, 0.87, 0.157, 1.022, tint],
    [1.784, 0.691, 0.146, 0.929, tint],
    [1.79, 0.082, 0.13, 0.11, tint],
  ]);
  for (const side of sides) {
    for (const z of [-1.416, 1.411]) {
      const a = side * 1.143;
      body.rod([a * 0.775, 0.391, z], [a, 0.391, z], 0.402, 0.402, 0x100e21, 12);
      body.rod([a, 0.391, z], [a * 1.018, 0.391, z], 0.276, 0.276, trim, 12);
      body.rod([a * 1.018, 0.391, z], [a * 1.019, 0.391, z], 0.183, 0.183, coal, 10);
      bulbs.rod([a * 1.019, 0.391, z], [a * 1.024, 0.391, z], 0.069, 0.069, 0x8cf6ff, 8);
    }
    body.rod([side * 0.892, 1.648, -0.839], [side * 0.993, 1.061, -1.324], 0.043, 0.067, tint, 5);
    body.rod([side * 0.913, 1.648, 1.19], [side * 0.993, 1.064, 1.609], 0.058, 0.143, tint, 5);
    body.rod([side * 0.952, 1.651, 0], [side * 1.044, 1.046, 0], 0.057, 0.07, coal, 4);
    body.box([side * 1.121, 0.805, 0.142], [0.017, 0.029, 3.72], trim);
    body.ball([side * 1.113, 1.225, -0.994], [0.235, 0.093, 0.15], tint);
    body.box([side * 0.694, 0.76, 2.213], [0.72, 0.198, 0.165], coal);
    for (let i = 0; i < 3; i++)
      bulbs.box(
        [side * (0.476 + i * 0.177), 0.747, 2.31 - i * 0.012],
        [0.135, 0.129, 0.066],
        i === 2 ? 0xff9924 : 0xff222c,
      );
    body.box([side * 0.736, 0.779, -2.215], [0.618, 0.255, 0.22], coal);
    bulbs.box([side * 0.748, 0.816, -2.326], [0.553, 0.106, 0.039], 0xa0faff);
    body.box([side * 0.857, 1.75, 0.169], [0.036, 0.029, 1.723], trim);
  }
  body.box([0, 0.683, 2.303], [0.516, 0.217, 0.057], 0x353353);
  bulbs.box([0, 0.692, 2.339], [0.43, 0.166, 0.032], 0xffd39a);
  body.box([0, 0.604, -2.275], [0.96, 0.3, 0.124], coal);
  for (const z of [-2.35, 2.35]) bulbs.box([0, 0.496, z], [1.6, 0.028, 0.032], 0xff9447);
  const coating = (paint.autoGlass ??= paint.shader(`
    void main(){
      vec3 reflection=distant()*vec3(.52,.65,.86);
      float glint=.46+.34*sin(world.x*.67-world.z*.081+N.y*5.2);
      vec3 c=mix(ink,reflection,.44+glint*.44)+vec3(.1,.168,.252)*glint;
      gl_FragColor=vec4(haze(c),1.);
    }`));
  body.attach(root, paint.porcelain);
  bulbs.attach(root, paint.clear);
  glass.attach(root, coating);
  return root;
}

function* highway({ run, base, group, paint, stone, glow }) {
  const fleet = [];
  for (const color of [0xff3a39, 0xffad1f, 0x3c7cdd, 0x5af5eb, 0xee76aa]) {
    fleet.push(car(paint, color));
    yield;
  }
  const cars = [];
  for (const side of sides) {
    for (let j = 0; j < 11; j++) {
      const obj = fleet[(j + (side > 0 ? 0 : 3)) % 5].clone();
      group.add(obj);
      obj.scale.setScalar(1.64);
      cars.push({
        side,
        obj,
        x: side * (j % 2 ? 10.04 : 13.14),
        start: j * 36.461 + (side > 0 ? -87 : 38),
      });
    }
    for (let s = 0; s < LENGTH; s += 21) {
      const [x, y, z] = location(run, base + s, side * 15.2, -2.4);
      stone.box([x, y + 3.6, z], [0.23, 9.1, 0.231], 0x537894);
      stone.rod([x, y + 8, z], [x - side * 3, y + 9, z], 0.18, 0.11, 0x839ac5, 5);
      glow.box([x - side * 3, y + 8.94, z], [1.46, 0.211, 0.61], 0xffaf78);
    }
  }
  // A toy-scale convoy below the second jump. Tracking the centre spline
  // keeps the crown of each roof tangent to the board's landing plane.
  const convoy = [1, 0, 3].map((i) => {
    const obj = fleet[i].clone();
    obj.scale.set(4.68, 3.09, 4.97);
    group.add(obj);
    return obj;
  });
  // Vary the lane with the run's star line. The three roof centres meet
  // the board halfway through the short landing windows between jumps.
  const landings = [194, 220, 245].map((s) => {
    const star = run.items.find((item) => item.type === 'star' && Math.abs(item.d - base - s) <= 6);
    return { s, x: (star?.x ?? 0) * 0.54 };
  });
  for (let j = 0; j < 22; j++) {
    const d = base + 107 + j * 1.447;
    for (const side of sides) {
      const p = location(run, d, side * 6.4, -0.13);
      const q = location(run, d + 1.49, side * 6.4, -0.13);
      stone.face([p, q, [q[0], q[1] - 0.67, q[2]], [p[0], p[1] - 0.67, p[2]]], 0xbc7b8f);
    }
  }
  return (r) => {
    const s = r.d - base;
    for (const { side, obj, x, start } of cars) {
      const t = start + s * (side > 0 ? 0.47 : -0.392);
      obj.visible = t - s > -9 && t - s < 144 && t >= 4 && t <= 332;
      if (obj.visible) {
        const drop = cityDepth(t);
        cartFrame(obj, run, base + t, x, drop - 0.019, side < 0);
      }
    }
    for (let i = 0; i < convoy.length; i++) {
      const obj = convoy[i],
        roof = landings[i],
        d = base + roof.s + (s - roof.s) * 0.124;
      obj.visible = s > 32 && s < 269;
      if (obj.visible) cartFrame(obj, run, d, roof.x, -5.675);
    }
  };
}

function airfield({ group, run, base, paint, art }) {
  const wreck = new Ink(),
    wing = 0xf8d19a,
    dusk = 0x9d422b,
    glass = 0x173454;
  // An abandoned mail plane, half sunk in the flowers. A broken propeller,
  // bent starboard wing and chipped fuselage catch the late light.
  wreck.rod([0, 0, -9.2], [0, 0, 3], 0.824, 2, wing, 21);
  wreck.rod([0, 0, 2], [0, 0, 5.73], 2.06, 1.62, wing, 21);
  wreck.rod([0, 0, 5.53], [0, 0, 6.07], 1.7, 1.48, dusk, 21);
  wreck.rod([0, 0, 6.04], [0, 0, 6.51], 1.48, 1.32, coal, 21);
  wreck.ball([0, 1.46, 2.61], [1.55, 1.348, 2.141], glass);
  wreck.ball([0, 1.798, 2.25], [1.61, 1.087, 1.09], dusk);
  wreck.ball([0, 0, 6.67], [0.67, 0.67, 0.68], brass);
  for (const sign of sides) {
    wreck.rod([0, 0.093, 6.72], [sign * 2.51, sign * 2.972, 6.94], 0.191, 0.367, coal, 7);
    wreck.rod(
      [sign * 2.31, sign * 2.81, 6.94],
      [sign * 2.649, sign * 3.124, 6.96],
      0.399,
      0.247,
      brass,
      7,
    );
    wreck.box([sign * 3.151, 0.1, -8.39], [6.28, 0.27, 2.37], dusk, [0, sign * 0.26, 0]);
    const bend = sign > 0 ? -0.24 : 0.146;
    wreck.box([sign * 5.22, 0.32, 1.26], [10.28, 0.513, 3.58], wing, [0, sign * 0.147, bend]);
    wreck.box([sign * 8.61, 0.32 + bend * sign * 3.39, 0.76], [1.7, 0.58, 3.63], dusk, [
      0,
      sign * 0.147,
      bend,
    ]);
    for (let j = 0; j < 5; j++) {
      const z = 0.63 - j * 1.519;
      wreck.ball([sign * (1.64 + 0.099 * z), 0.571, z], [0.14, 0.393, 0.428], glass);
    }
  }
  wreck.face(
    [
      [0, 0, -10],
      [0, 4.84, -10],
      [0, 5.08, -9.26],
      [0, 0, -5.26],
    ],
    dusk,
  );
  wreck.box([0, 3.426, -9.3], [0.207, 0.38, 1.77], wing);
  wreck.rod([0, 0, -6.25], [0, 0, -5.48], 1.217, 1.299, dusk, 21);
  const obj = wreck.attach(group, paint.stone);
  const position = location(run, base + 289, -16, 0.55);
  obj.position.fromArray(position);
  obj.rotation.set(-0.08, 0.95, -0.28);
  obj.scale.setScalar(1.39);
  for (let j = 0; j < 4; j++)
    art.put('foliage', 3, position[0] - 12 + j * 3, position[1] + 2, base + 294, 14, 12, j * 0.12);
}
export function* traffic(scene) {
  if (scene.key === 'rail') return yield* railroad(scene);
  if (scene.key === 'city') return yield* highway(scene);
  if (scene.key === 'meadow') airfield(scene);
}
