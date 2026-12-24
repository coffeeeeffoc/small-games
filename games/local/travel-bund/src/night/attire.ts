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
  [0.65, 0.477, 0.37],
  [0.743, 0.577, 0.471],
  [0.667, 0.517, 0.42],
  [0.739, 0.572, 0.489],
  [0.68, 0.509, 0.425],
  [0.747, 0.578, 0.48],
];
const axis = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i * Math.PI * 2) / count;
    return [Math.sin(a), Math.cos(a)];
  });
const hexagon = axis(6).map(([x, z]) => [(x * 2) / Math.sqrt(3), z]);
const sections = [axis(12), axis(8), hexagon, axis(4)];
const small = hexagon;
// Local position, radii, atlas offset, row, UV half-width, shade, rotation,
// longitudinal tilt, slope across the sleeve, rounding across the collar. A plain section uses only the first five entries.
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
  number?,
  number?,
];
export type Pose = (x: number, y: number, z: number, out?: P) => P;
// The shoulder is one surface with three openings underneath. Walk from
// centre front to centre back down each side. The outer half of each
// sleeve joins the shoulder, its inner half returns to the chest at the
// armpit. Precompute this small triangulation once for each ring size.
function pattern(n: number) {
  const half = n / 2,
    cut = Math.floor(n / 6);
  const result: number[] = [];
  for (const side of [1, -1]) {
    const arc = (row: number, start: number, end: number) =>
      Array.from(
        { length: Math.abs(end - start) + 1 },
        (_, i) => row * n + ((n + side * (start + i * Math.sign(end - start))) % n),
      );
    const arm = side > 0 ? 2 : 3;
    const sew = (lower: number[], upper: number[]) => {
      const a = lower.length - 1,
        b = upper.length - 1;
      for (let i = 0, j = 0; i < a || j < b; ) {
        const back = i / a + j / b >= 1 ? 1 : 0;
        const p = lower[i],
          q = upper[j];
        const next = (i + 0.5) * b < (j + 0.5) * a ? lower[++i] : upper[++j];
        for (const v of side > 0 ? [p, next, q] : [p, q, next])
          result.push(Math.floor(v / n), (v % n) * 10, back);
      }
    };
    sew([...arc(0, 0, cut), ...arc(arm, 0, half), ...arc(0, half - cut, half)], arc(1, 0, half));
    sew(arc(0, cut, half - cut), arc(arm, 0, -half));
  }
  return result;
}
const joins = sections.map((circle) => pattern(circle.length));
// A geometry pass finishes one coat before starting the next. Keep its
// two current sections and the two sleeve openings across calls to band,
// rather than allocating ring arrays for every garment in every frame.
const work = new WeakMap<Geometry, Float64Array[]>();
function ringsFor(g: Geometry) {
  let rows = work.get(g);
  if (!rows) {
    rows = Array.from({ length: 4 }, () => new Float64Array(sections[0].length * 10));
    work.set(g, rows);
  }
  return rows;
}
type Seam = { sleeve: number } | { yoke: Ring };
export function tailor(
  g: Geometry,
  point: Pose,
  style: number,
  detail: number,
  yaw: number,
  light: number,
  ghost: boolean,
  dyed = false,
  quilted = false,
) {
  const [cx, back] = styles[style];
  // Reciprocal fabric midtones, calibrated separately for each jacket/leg.
  // Keep the folds of the original photographic garment under any dye.
  const jacketGain = [1.6, 3.33, 5.77, 3.75, 4.12, 1.27][style];
  const legGain = [4.25, 7.56, 7.14, 1.51, 3.2, 3.08][style];
  const lightX = Math.sin(yaw),
    lightZ = Math.cos(yaw);
  const rows = ringsFor(g);
  const scratch: P = [0, 0, 0];
  // A shared ring has continuous illumination on both sides of the UV seam.
  return (
    color: P,
    rings: Ring[],
    cut: 'coat' | 'trousers' | 'shoe' | 'solid' | 'hair' | 'bag' = 'solid',
    fine = false,
    seam?: Seam,
  ) => {
    const circle = fine ? small : sections[detail];
    const n = circle.length;
    const tex = cut !== 'solid' && cut !== 'bag';
    const material =
      dyed && (cut === 'coat' || cut === 'trousers')
        ? 27 + (cut === 'coat' ? jacketGain + (quilted ? 10 : 0) : legGain)
        : tex
          ? 1
          : cut === 'bag'
            ? 26
            : 6;
    const sleeve = seam && 'sleeve' in seam ? seam.sleeve : 0;
    const yoke = seam && 'yoke' in seam ? seam.yoke : undefined;
    // Both tubes run from hem to collar, so every shared edge winds in
    // opposite directions on the two triangles that use it.
    if (sleeve) rings.reverse();
    const red = color[0] * (ghost ? 0.78 : 1);
    const green = color[1] * (ghost ? 1.2 : 1);
    const blue = color[2] * (ghost ? 1.34 : 1);
    const add = (s: Float64Array, at: number, rear: boolean) => {
      const uv = at + (rear ? 8 : 6);
      g.vertex(
        s[at],
        s[at + 1],
        s[at + 2],
        s[at + 3],
        s[at + 4],
        s[at + 5],
        s[uv],
        s[uv + 1],
        material,
      );
    };
    for (let i = 0; i < rings.length; i++) {
      const row = rings[i];
      const x = row[0],
        y = row[1],
        z = row[2],
        rx = row[3],
        rz = row[4];
      const u = row[5] ?? 0,
        v = row[6] ?? 0,
        w = row[7] ?? 0;
      const gain = (row[8] ?? 1) * light,
        twist = row[9] ?? 0,
        slope = row[10] ?? 0;
      const rise = row[11] ?? 0,
        round = row[12] ?? 0;
      const h = rows[sleeve && i === rings.length - 1 ? (sleeve > 0 ? 2 : 3) : i % 2];
      const prev = rows[1 - (i % 2)];
      const spread = v >= 310 && style === 4 ? Math.min(w, 7) : w;
      const faceV = tex ? v / 1024 : cut === 'bag' ? i / (rings.length - 1) : v;
      const backV = tex ? (v + back) / 1024 : faceV;
      // Tilt the normal on shoulders, cuffs and folds towards the sky.
      // The diffuse fill cools in shade while the street-side key stays warm.
      const lo = rings[Math.max(0, i - 1)],
        hi = rings[Math.min(rings.length - 1, i + 1)];
      const up = Math.max(
        -0.74,
        Math.min(1, (lo[3] + lo[4] - (hi[3] + hi[4])) / (0.055 + 2 * Math.abs(hi[1] - lo[1]))),
      );
      const base = 0.606 + 0.098 * y + 0.132 * up;
      const wrap = 0.38 + 0.69 * Math.max(0, light - 0.87);
      const ct = Math.cos(twist),
        st = Math.sin(twist);
      for (let j = 0; j < n; j++) {
        const sx = circle[j][0],
          sz = circle[j][1],
          ux = ct * sx - st * sz,
          uz = ct * sz + st * sx;
        const p = point(
          x + ct * rx * sx - st * rz * sz,
          y + sz * slope + sx * (rise - round * sx),
          z + ct * rz * sz + st * rx * sx,
          scratch,
        );
        const incidence = ux * lightX + uz * lightZ;
        const hemi = Math.max(0, incidence + up * 0.49);
        const key = wrap * hemi;
        const f = (base + 0.053 * sz + 0.064 * incidence) * gain;
        const glint = Math.max(0, incidence) * Math.max(0, incidence);
        const edge = glint * glint * (dyed || cut === 'bag' ? 0.065 : 0.108) * gain;
        const sky = Math.max(0, 0.14 - incidence) * 0.035;
        const at = j * 10;
        h[at] = p[0];
        h[at + 1] = g.offset + p[1];
        h[at + 2] = p[2];
        h[at + 3] = red * (f * 0.929 + key * gain) + edge;
        h[at + 4] = green * (f * 0.982 + key * 0.756 * gain) + edge * 0.73;
        h[at + 5] = blue * (f * 1.098 + key * 0.422 * gain) + edge * 0.435 + sky * 0.29;
        const offset = cut === 'bag' ? 0.5 + 0.5 * sx : u + sx * spread;
        h[at + 6] = tex ? (cx + offset) / 1536 : offset;
        h[at + 7] = faceV;
        h[at + 8] = tex ? (cx - offset) / 1536 : offset;
        h[at + 9] = backV;
      }
      if (!i) continue;
      if (rings[i] === yoke) {
        const pieces = [prev, h, rows[2], rows[3]],
          plan = joins[detail];
        for (let k = 0; k < plan.length; k += 3) add(pieces[plan[k]], plan[k + 1], !!plan[k + 2]);
        continue;
      }
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n;
        const rear = cut === 'hair' || circle[j][1] + circle[k][1] < 0;
        const left = j * 10,
          right = k * 10;
        if (rings[i - 1][3] || rings[i - 1][4]) {
          add(prev, left, rear);
          add(prev, right, rear);
          add(h, right, rear);
        }
        if (rx || rz) {
          add(prev, left, rear);
          add(h, right, rear);
          add(h, left, rear);
        }
      }
    }
  };
}
export type Band = ReturnType<typeof tailor>;
