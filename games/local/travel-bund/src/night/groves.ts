import neighbourhood from './surroundings.json' with { type: 'json' };
import { type Geometry, type Point, type P } from './street.ts';
import { paths, projection, streetGrade } from './trail.mjs';
// Draw plots clipped to their original boundaries. Separate road and lawn
// heights avoid pavement flicker; a grove cannot spawn across a route.
export const groveTrees: Point[] = [];
type Boundary = { a: Point; b: Point };
function spanEdges(ps: Point[], z: number) {
  const x = (e: Boundary) => e.a.x + ((e.b.x - e.a.x) * (z - e.a.z)) / (e.b.z - e.a.z);
  return ps
    .map((a, i) => ({ a, b: ps[(i + 1) % ps.length] }))
    .filter(({ a, b }) => a.z <= z !== b.z <= z)
    .sort((u, v) => x(u) - x(v));
}
const plots = neighbourhood.greens.map(([, wood, ...xy]) => {
  const ps: Point[] = [];
  for (let i = 0; i < xy.length; i += 2) ps.push({ x: xy[i], z: xy[i + 1] });
  const zs = Array.from(new Set(ps.map((p) => p.z))).sort((a, b) => a - b);
  if (wood)
    for (let z = zs[0] + 1; z < zs[zs.length - 1]; z += 6.3) {
      const edges = spanEdges(ps, z);
      const hit = ({ a, b }: Boundary) => a.x + ((b.x - a.x) * (z - a.z)) / (b.z - a.z);
      for (let i = 0; i < edges.length; i += 2)
        for (
          let x = hit(edges[i]) + 1.6 + 1.54 * Math.sin(z);
          x < hit(edges[i + 1]) - 1;
          x += 5.72
        ) {
          const p = { x, z: z + Math.sin(x) * 1.48 };
          if (p.x < -532 && p.z > -610 && p.z < -558) continue;
          if (paths.every((e) => projection(p, e).d > e.radius + 1.8)) groveTrees.push(p);
        }
    }
  return { ps, zs, wood };
});
export function landscapedGround(g: Geometry) {
  for (const { ps, zs, wood } of plots) {
    for (let i = 1; i < zs.length; i++) {
      const z = zs[i - 1],
        end = zs[i],
        edges = spanEdges(ps, (z + end) / 2);
      const point = ({ a, b }: Boundary, k: number): P => [
        a.x + ((b.x - a.x) * (k - a.z)) / (b.z - a.z),
        streetGrade(k) + (wood ? 0.011 : 0.007),
        k,
      ];
      for (let j = 0; j < edges.length; j += 2) {
        const l = edges[j],
          r = edges[j + 1];
        g.quad(point(l, z), point(l, end), point(r, end), point(r, z), [0.07, 0.15, 0.08], 11);
      }
    }
  }
}
