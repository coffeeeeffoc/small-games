import type { Geometry, Lens, Walker, P } from './street.ts';
import { scale, benchTop } from './street.ts';
import { distantFaces } from './portrait.ts';
import type { Visitor } from './wardrobe.ts';

// At phone resolution a person past 32 m spans about 21 pixels. Draw the
// moving joints as tapered spans with their own depth rather than extruding
// each sleeve into a tube. All positions are still in metres along the route.
export function distant(
  g: Geometry,
  camera: Lens,
  p: Walker,
  v: Visitor,
  dist: number,
  ground: number,
) {
  const rx = (p.z - camera.z) / dist,
    rz = (camera.x - p.x) / dist;
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw);
  const facing = rz * c - rx * s,
    side = c * rx + s * rz;
  const phase = (p.metres / (v.size * v.length) + v.phase) * Math.PI * 2;
  const walk = p.idle ? 0 : (p.pace ?? 1);
  const turn = Math.cos(phase - 0.35) * walk;
  const k = v.size,
    w = v.build * k;
  const hip = p.seated ? benchTop / k + 0.088 : 0.927 - 0.024 * turn * turn;
  const top = hip + 0.507;
  const width = 0.156 + 0.062 * Math.abs(facing);
  const hem = hip - (v.hem ?? (v.outfit === 2 ? 0.128 : 0.039));
  const arm = turn * v.armSwing;
  const light = 0.814 + 0.084 * facing;
  const jacket = scale(v.coat, light),
    pants = scale(v.pants, light * 0.91);
  g.offset = ground + 0.047;
  function strip(
    x: number,
    y: number,
    z: number,
    r: number,
    u: number,
    h: number,
    d: number,
    l: number,
    col: P,
    material = 53,
    left = 0,
    right = 1,
    v0 = 0,
    v1 = 1,
  ) {
    const ax = p.x + w * x * s + k * z * c,
      az = p.z - w * x * c + k * z * s;
    const bx = p.x + w * u * s + k * d * c,
      bz = p.z - w * u * c + k * d * s;
    const a = w * r,
      b = w * l;
    g.quad(
      [ax - a * rx, y * k, az - a * rz],
      [ax + a * rx, y * k, az + a * rz],
      [bx + b * rx, h * k, bz + b * rz],
      [bx - b * rx, h * k, bz - b * rz],
      col,
      material,
      left,
      right,
      v0,
      v1,
    );
  }
  if (dist / camera.zoom > 119) {
    // Less than six pixels tall on the target handset. The same phase
    // opens and closes the stride, retaining colour and a head silhouette.
    strip(0, hip, 0, 0.169, 0, 0, 0, 0.11 + Math.abs(side * turn) * 0.27, pants, 52);
    strip(0, top + 0.289, 0.043, width + 0.058, 0, hem, 0, width + 0.042, jacket, 51);
    return;
  }
  const shoulder = v.outfit % 2 ? 0.183 : 0.207;
  for (const sign of [-1, 1]) {
    const z = p.seated ? 0.469 : sign * turn * v.length * 0.246;
    const y = Math.max(0, -sign * Math.sin(phase + 1.58)) * 0.084;
    const knee = p.seated ? 0.396 : z * 0.5 + 0.047 + y;
    strip(sign * 0.085, hip, 0, 0.099, sign * 0.083, 0.493, knee, 0.078, pants);
    strip(sign * 0.083, 0.493, knee, 0.078, sign * 0.08, y, z, 0.066, pants);
    const across = shoulder * sign,
      reach = -arm * sign;
    const elbowZ = reach * 0.128;
    const held = p.seated || (v.phone && sign === 1);
    strip(
      across * 0.86,
      top - 0.011,
      0.027,
      0.07,
      across * 1.11,
      top - 0.337,
      elbowZ,
      0.058,
      jacket,
    );
    strip(
      across * 1.11,
      top - 0.337,
      elbowZ,
      0.058,
      across,
      top - (held ? 0.32 : 0.661),
      held ? 0.3 : 0.103 + reach * 0.218,
      0.039,
      jacket,
    );
  }
  if (v.skirt)
    strip(0, hip, 0, 0.176, 0, hip - 0.448, 0.071, 0.246 + 0.071 * Math.abs(side * turn), pants);
  strip(0, top + 0.066, 0.048, width * 0.43, 0, top - 0.058, 0.043, width, jacket);
  strip(0, top - 0.058, 0.043, width, 0, hem, 0, width * 0.925, jacket);
  const views = distantFaces[v.face];
  const view =
    facing < -0.49 ? views.back : facing > 0.5 ? views.front : side > 0 ? views.left : views.right;
  const lightFace: P = [0.82, 0.797, 0.801];
  strip(
    0,
    top + 0.172,
    0.062,
    0.094,
    0,
    top + 0.041,
    0.066,
    0.061,
    lightFace,
    54,
    view.right,
    view.left,
    view.middle,
    view.bottom,
  );
  if (v.hat === 'none')
    strip(
      0,
      top + 0.281,
      0.048,
      0.059,
      0,
      top + 0.172,
      0.062,
      0.094,
      lightFace,
      54,
      view.right,
      view.left,
      view.top,
      view.middle,
    );
  else strip(0, top + 0.32, 0.048, 0.065, 0, top + 0.157, 0.055, 0.101, v.accent);
  if (v.carry === 'pack')
    strip(0, top - 0.061, -0.157, 0.118, 0, hip + 0.033, -0.204, 0.147, scale(v.accent, 0.71));
}
