import type { Geometry, P } from './street.ts';

// Calibrated centres and seams of the six front/back garment pairs. Knowing
// where each cuff and trouser leg ends avoids wrapping the studio backdrop
// around a shin. All dimensions of the animated cross sections are in metres.
export const styles = [
  // centre, back shift, collar, seam, sleeve centre, cuff, knee, ankle, shoe
  [180, 515, 87, 235, 60, 233, 28, 31, 446],
  [416, 511, 91, 216, 54, 242, 22, 20, 454],
  [650, 510, 82, 262, 59, 245, 24, 26, 452],
  [886, 508, 91, 228, 54, 246, 23, 24, 432],
  [1120, 516, 93, 226, 58, 242, 27, 30, 438],
  [1355, 510, 97, 222, 51, 248, 20, 20, 448],
];
export const skin: P[] = [
  [0.64, 0.486, 0.397],
  [0.753, 0.598, 0.505],
  [0.67, 0.503, 0.408],
  [0.741, 0.56, 0.478],
  [0.612, 0.459, 0.38],
  [0.7, 0.536, 0.435],
];
const axis = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i * Math.PI * 2) / count;
    return [Math.sin(a), Math.cos(a)];
  });
const sections = [axis(12), axis(8), axis(8), axis(4), axis(4)];
const small = axis(6);
// Local position, radii, atlas offset, row, UV half-width, shade, rotation,
// longitudinal tilt. A plain section uses only the first five entries.
export type Ring = [
  number,
  number,
  number,
  number,
  number,
  number?,
  number?,
  number?,
  number?,
  number?,
  number?,
];
export type Pose = (x: number, y: number, z: number) => P;
export function tailor(
  g: Geometry,
  point: Pose,
  style: number,
  detail: number,
  yaw: number,
  light: number,
  ghost: boolean,
) {
  const [cx, back] = styles[style];
  const lightX = Math.sin(yaw),
    lightZ = Math.cos(yaw);
  const rows: [number[], number[]] = [[], []];
  // A shared ring has continuous illumination on both sides of the UV seam.
  return (
    color: P,
    rings: Ring[],
    cut: 'coat' | 'solid' | 'hair' | 'bag' = 'solid',
    fine = false,
  ) => {
    const circle = fine ? small : sections[detail];
    const n = circle.length;
    const tex = cut === 'coat' || cut === 'hair';
    for (let i = 0; i < rings.length; i++) {
      const [x, y, z, rx, rz, u = 0, v = 0, w = 0, shade = 1, twist = 0, slope = 0] = rings[i];
      const h = rows[i % 2],
        prev = rows[1 - (i % 2)];
      const ct = Math.cos(twist),
        st = Math.sin(twist);
      for (let j = 0; j < n; j++) {
        const [sx, sz] = circle[j],
          ux = ct * sx - st * sz,
          uz = ct * sz + st * sx;
        const p = point(
          x + ct * rx * sx - st * rz * sz,
          y + sz * slope,
          z + ct * rz * sz + st * rx * sx,
        );
        const f =
          (0.775 + 0.125 * (ux * lightX + uz * lightZ) + 0.083 * y + 0.069 * sz) * shade * light;
        const edge = Math.pow(Math.max(0, ux * lightX - uz * lightZ), 3) * 0.121;
        const at = j * 8;
        h[at] = p[0];
        h[at + 1] = g.offset + p[1];
        h[at + 2] = p[2];
        h[at + 3] = color[0] * (f + edge) * (ghost ? 0.78 : 1);
        h[at + 4] = color[1] * (f + edge * 0.65) * (ghost ? 1.2 : 1);
        h[at + 5] = color[2] * (f + edge * 0.45 + 0.034) * (ghost ? 1.34 : 1);
        const spread = v >= 310 && style === 4 ? Math.min(w, 7) : w;
        h[at + 6] = cut === 'bag' ? 0.5 + 0.5 * sx : u + sx * spread;
        h[at + 7] = cut === 'bag' ? i / (rings.length - 1) : v;
      }
      if (!i) continue;
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n;
        const rear = cut === 'hair' || circle[j][1] + circle[k][1] < 0;
        const offset = rear ? back : 0,
          mirror = rear ? -1 : 1;
        const add = (s: number[], at: number) => {
          g.values.push(
            s[at],
            s[at + 1],
            s[at + 2],
            s[at + 3],
            s[at + 4],
            s[at + 5],
            tex ? (cx + mirror * s[at + 6]) / 1536 : s[at + 6],
            tex ? (s[at + 7] + offset) / 1024 : s[at + 7],
            tex ? 1 : cut === 'bag' ? 26 : 6,
          );
        };
        const left = j * 8,
          right = k * 8;
        add(prev, left);
        add(prev, right);
        add(h, right);
        add(prev, left);
        add(h, right);
        add(h, left);
      }
    }
  };
}
export type Band = ReturnType<typeof tailor>;
