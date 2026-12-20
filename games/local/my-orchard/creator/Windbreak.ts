import {
  V,
  Shape,
  Surface,
  add,
  along,
  lifeUV,
  mix,
  mul,
  rad,
  random,
  rgb,
  turn,
  unit,
} from './Geometry';
import { gateX, paddock } from './Paths';

// A windbreak has a woody silhouette and many short sprays. A distant tree
// never becomes a single screen-sized leaf card as the player approaches.
export function windbreak(
  land: number,
  b: { back: number; right: number; front: number },
  ridge: (x: number, z: number) => number,
  shadow: (g: Shape, x: number, z: number, r: number) => void,
) {
  const rng = random(42839 + land * 51);
  const wood = new Shape('terrain'),
    foliage = new Shape('plants'),
    shade = new Shape('shadow');
  const cool = rgb(
    [0x789d89, 0x6c8883, 0x93a376, 0xa58f64, 0x64857e, 0x8a998c, 0x739470, 0x939373][land],
  );
  const sunny = rgb(
    [0xa6af6c, 0xa6b574, 0xb6b38d, 0xc9a77d, 0x98a772, 0xa8b184, 0x83b35e, 0xd09b62][land],
  );
  const northern = land === 4 || land === 1;
  function tree(x: number, z: number, h: number, bush: boolean) {
    const p: V = [x, ridge(x, z) - 0.181, z];
    const ash = rgb(0x9e8976, 0.64 + 0.23 * rng());
    const trunk = h * (bush ? 0.095 : 0.38 + rng() * 0.119);
    const a = rng() * turn,
      tilt = 0.029 + rng() * 0.064;
    const conifer = !bush && northern && rng() < 0.63;
    const willow = !bush && (land === 0 || land === 7) && rng() < 0.38;
    const tint = mix(cool, sunny, rng() ** 2);
    const r = h * (bush ? 0.59 : conifer ? 0.255 : willow ? 0.38 : 0.27 + rng() * 0.118);
    const centre = (height: number) => add(p, rad(a, height * tilt, height));
    wood.branch(
      [p, centre(trunk * 0.55), centre(trunk), centre(h * 0.7), centre(h * 0.932)],
      [h * 0.037, h * 0.026, h * 0.021, h * 0.011, 0.009],
      6,
      ash,
    );
    shadow(shade, x + 0.23, z + 0.05, r);
    const forks = bush ? 5 : conifer ? 11 : 9;
    for (let j = 0; j < forks; j++) {
      const t = (j + 0.5) / forks,
        dir = a + j * 2.39996 + rng() * 0.64;
      const foot = centre(trunk * (0.87 + 0.13 * rng()) + (h * 0.793 - trunk) * t);
      const span =
        r *
        (conifer ? 1 - t * 0.85 : bush ? 0.74 : 0.66) *
        (0.81 + rng() * 0.51) *
        (j === forks - 1 ? 0.16 : 1);
      const height = trunk + (h - trunk) * (0.16 + 0.7 * t + 0.06 * rng());
      const end = add(centre(height), rad(dir, span));
      const joint = along(mix(foot, end, 0.53), [0, 1, 0], 0.052 * h);
      if (!bush) wood.branch([foot, joint, end], [h * 0.012, h * 0.008, 0.009], 4, ash);
      const bunch = conifer ? 5 : bush ? 4 : 7;
      for (let k = 0; k < bunch; k++) {
        const angle = dir + 2.4 * k;
        const root = add(end, rad(angle, r * (0.093 + 0.214 * rng()), h * (rng() - 0.5) * 0.187));
        const size =
          Math.min(1.45, h * (conifer ? 0.21 : bush ? 0.475 : 0.264)) * (0.64 + 0.51 * rng());
        const axis = rad(angle + 0.7, size);
        const drop = willow ? 1.42 + rng() * 0.76 : 0.67 + 0.58 * rng();
        const hang: V = willow
          ? rad(angle, 0.09 * size, drop * size)
          : rad(angle, (0.39 + rng() * 0.41) * size, size * drop);
        const normal = unit(rad(angle, 0.7, 0.23 + 0.58 * rng()));
        const light = mul(tint, (0.63 + 0.24 * t + 0.257 * rng()) * (bush ? 0.87 : 0.98));
        const slot = willow ? 7 : conifer ? 9 : ((j + k) % 4) + 6;
        foliage.quad(
          along(along(root, axis, -0.5), hang, willow ? -0.86 : -0.46),
          axis,
          hang,
          lifeUV(slot),
          mul(light, 0.49),
          Surface.Leaf,
          normal,
          light,
        );
      }
    }
  }
  const corner = gateX - paddock.left,
    depth = paddock.front - paddock.back,
    length = 2 * corner + depth;
  const count = land === 3 ? 27 : 68;
  for (let i = 0; i < count; i++) {
    const t = (length * (i + 0.77 * rng())) / count;
    const f = t < corner ? 0 : t < corner + depth ? 1 : 2;
    const d = 1.34 + rng() * 9.62;
    const x = f === 0 ? gateX - t : f === 1 ? paddock.left - d : paddock.left + t - depth - corner;
    const z = f === 0 ? paddock.back - d : f === 1 ? paddock.back + t - corner : paddock.front + d;
    const tall = rng() < 0.61 && land !== 3;
    tree(x, z, tall ? 3.36 + 3.83 * rng() : 0.98 + rng() * 1.79, !tall);
    if (i % 2 === 0) {
      tree(x + (f === 1 ? -1 : 1.02), z + (f === 2 ? 1 : -0.62), 0.82 + 1.45 * rng(), true);
    }
  }
  // Keep the clearings of the orchard, the city and the pond unobstructed.
  for (let i = 0; i < (land === 3 ? 14 : 74); i++) {
    const a = rng() * turn,
      r = 40 + rng() * 13,
      p = rad(a, r);
    if (p[0] < gateX && p[2] > paddock.back - 2 && p[2] < paddock.front + 2) continue;
    if (p[2] < b.back && Math.abs(p[0]) < 22) continue;
    if (p[2] > 0 && p[2] < b.front + 4 && Math.abs(p[0]) < b.right + 3) continue;
    tree(p[0], p[2], 2.18 + rng() * (land === 3 ? 1.71 : 4.72), i % 4 === 0);
  }
  return [wood.finish(), foliage.finish(), shade.finish()];
}
