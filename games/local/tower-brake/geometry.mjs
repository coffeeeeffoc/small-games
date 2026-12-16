const TAU = Math.PI * 2;
const norm = (a) => ((a % TAU) + TAU) % TAU;
export const geometry = () => ({ positions: [], normals: [], indices: [] });
export const point = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
function polygon(g, points, normal) {
  const base = g.positions.length / 3;
  for (const p of points) {
    g.positions.push(...p);
    g.normals.push(...normal);
  }
  for (let i = 1; i < points.length - 1; i++) g.indices.push(base, base + i, base + i + 1);
}
export const quad = polygon;

/** Only exposed ends have caps; each cap follows the bevel's six-point profile. */
export function arc(g, start, end, inner, outer, top, bottom, caps = [true, true], capTarget = g) {
  if (end - start < 1e-8) return;
  const count = Math.max(1, Math.ceil((end - start) / 0.07));
  const bevel = Math.min(0.045, (outer - inner) / 3, (top - bottom) / 3);
  for (let i = 0; i < count; i++) {
    const a = start + ((end - start) * i) / count,
      b = start + ((end - start) * (i + 1)) / count,
      m = (a + b) / 2;
    quad(
      g,
      [
        point(inner + bevel, a, top),
        point(inner + bevel, b, top),
        point(outer - bevel, b, top),
        point(outer - bevel, a, top),
      ],
      [0, 1, 0],
    );
    quad(
      g,
      [
        point(outer - bevel, a, top),
        point(outer - bevel, b, top),
        point(outer, b, top - bevel),
        point(outer, a, top - bevel),
      ],
      [Math.cos(m) * Math.SQRT1_2, Math.SQRT1_2, Math.sin(m) * Math.SQRT1_2],
    );
    quad(
      g,
      [
        point(inner, a, top - bevel),
        point(inner, b, top - bevel),
        point(inner + bevel, b, top),
        point(inner + bevel, a, top),
      ],
      [-Math.cos(m) * Math.SQRT1_2, Math.SQRT1_2, -Math.sin(m) * Math.SQRT1_2],
    );
    quad(
      g,
      [
        point(inner, a, bottom),
        point(outer, a, bottom),
        point(outer, b, bottom),
        point(inner, b, bottom),
      ],
      [0, -1, 0],
    );
    quad(
      g,
      [
        point(outer, a, top - bevel),
        point(outer, b, top - bevel),
        point(outer, b, bottom),
        point(outer, a, bottom),
      ],
      [Math.cos(m), 0, Math.sin(m)],
    );
    quad(
      g,
      [
        point(inner, a, bottom),
        point(inner, b, bottom),
        point(inner, b, top - bevel),
        point(inner, a, top - bevel),
      ],
      [-Math.cos(m), 0, -Math.sin(m)],
    );
  }
  if (end - start >= TAU - 1e-8) return;
  for (const [i, a, sign] of [
    [0, start, -1],
    [1, end, 1],
  ]) {
    if (!caps[i]) continue;
    const points = [
      point(inner, a, top - bevel),
      point(inner + bevel, a, top),
      point(outer - bevel, a, top),
      point(outer, a, top - bevel),
      point(outer, a, bottom),
      point(inner, a, bottom),
    ];
    polygon(capTarget, sign < 0 ? points : points.reverse(), [
      -Math.sin(a) * sign,
      0,
      Math.cos(a) * sign,
    ]);
  }
}

// Tile ridges, eave beams and the two faces of each thorn share one mesh per material.
// Rounded, stitched pads. The visual surface ends at the rule cut even for a partial pad.
// Vertex normals round over the seams without additional overlaid or coplanar faces.
function cushion(g, a, b) {
  const base = g.positions.length / 3;
  const seam = [0, 0.07, 0.22, 0.5, 0.78, 0.93, 1];
  const ribs = [1.15, 1.21, 1.36, 2.0, 2.53, 2.66, 2.72];
  const depth = Math.min(1, (b - a) * 4.3);
  for (const [i, r] of ribs.entries()) {
    const inner = 1 - (r - 1.15) / 1.57;
    const lip = [-0.92, -0.33, -0.05, 0.04, 0.18, 0.47, 0.93][i];
    for (const [j, f] of seam.entries()) {
      const angle = a + (b - a) * f,
        c = Math.cos(angle),
        s = Math.sin(angle);
      const across = [-0.026, 0.044, 0.071, 0.083, 0.071, 0.044, -0.026][j] * depth;
      const rise = [-0.04, 0.02, 0.049, 0.067, 0.043, 0.008, -0.045][i];
      const y = 0.027 + (0.172 * inner + rise + 0.064) * Math.min(1, f * 12, (1 - f) * 12) + across;
      const side = [-0.93, -0.42, -0.08, 0, 0.08, 0.42, 0.93][j] * depth;
      const ny = 1 - 0.63 * Math.max(Math.abs(lip), Math.abs(side));
      const norm = Math.hypot(lip, ny, side);
      g.positions.push(r * c, Math.max(0.001, y), r * s);
      g.normals.push((lip * c - side * s) / norm, ny / norm, (lip * s + side * c) / norm);
      if (!i || !j) continue;
      const k = base + i * seam.length + j,
        p = k - seam.length;
      g.indices.push(p - 1, p, k, k, k - 1, p - 1);
    }
  }
}

function roof(batches, start, end, danger, boost) {
  const count = Math.ceil((end - start) / (danger ? 0.18 : 0.435));
  const span = (end - start) / count;
  if (span < 0.00001) return;
  for (let i = 0; i < count; i++) {
    const a = start + (i + 0.004) * span,
      b = a + span * 0.992,
      m = (a + b) / 2;
    const normal = [Math.cos(m), 0, Math.sin(m)];
    quad(
      batches.wood,
      [
        point(2.728, a, -0.044),
        point(2.728, b, -0.044),
        point(2.728, b, -0.36),
        point(2.728, a, -0.36),
      ],
      normal,
    );
    quad(
      batches.gold,
      [
        point(2.734, a, -0.13),
        point(2.734, b, -0.13),
        point(2.734, b, -0.17),
        point(2.734, a, -0.17),
      ],
      normal,
    );
    if (danger) {
      const spike = point(2.12, m, 0.52);
      const base = [
        point(1.78, m, 0.03),
        point(2.12, b, 0.03),
        point(2.44, m, 0.03),
        point(2.12, a, 0.03),
      ];
      for (let j = 0; j < 4; j++) {
        const theta = m + ((j - 1.5) * Math.PI) / 2;
        quad(
          j % 2 ? batches.coral : batches.thorn,
          [base[j], base[(j + 1) % 4], spike],
          [0.8 * Math.cos(theta), 0.6, 0.8 * Math.sin(theta)],
        );
      }
      continue;
    }
    cushion(i % 2 ? batches.tile : batches.floss, a, b);
    if (i % 2 === 0) {
      quad(
        batches.wood,
        [
          point(0.51, a, -0.06),
          point(0.51, b, -0.06),
          point(1.34, b, -0.12),
          point(1.34, a, -0.12),
        ],
        [0, 1, 0],
      );
    }
    if (boost && i % 2 === 0) {
      quad(
        batches.stripe,
        [
          point(1.32, a + 0.1 * span, 0.364),
          point(1.32, b - 0.1 * span, 0.364),
          point(1.87, m, 0.286),
        ],
        [0, 1, 0],
      );
    }
  }
}

export function ringGeometry(layer) {
  const batches = {
    thorn: geometry(),
    tile: geometry(),
    floss: geometry(),
    wood: geometry(),
    jade: geometry(),
    gold: geometry(),
    coral: geometry(),
    stripe: geometry(),
  };
  const cuts = Array.from(
    new Set([
      0,
      TAU,
      ...(layer.gap ? [layer.gap.start, layer.gap.end] : []),
      ...layer.danger.flatMap((a) => [a.start, a.end]),
    ]),
  ).sort((a, b) => a - b);
  const inside = (a, r) => r && norm(a - r.start) < norm(r.end - r.start);
  for (let i = 0; i < cuts.length - 1; i++) {
    const start = cuts[i],
      end = cuts[i + 1],
      middle = (start + end) / 2;
    if (end - start < 1e-8 || inside(middle, layer.gap)) continue;
    const caps = [!!inside(start - 1e-7, layer.gap), !!inside(end + 1e-7, layer.gap)];
    const danger = layer.danger.some((a) => inside(middle, a));
    roof(batches, start, end, danger, layer.gravityScale > 1);
    arc(batches[danger ? 'coral' : 'jade'], start, end, 1.15, 2.72, 0, -0.25, caps, batches.gold);
    // Trim sits above/below the body; it never duplicates the exposed side wall.
    arc(batches.gold, start, end, 2.68, 2.76, 0.035, 0.006, caps);
    arc(batches.gold, start, end, 1.12, 1.19, 0.359, 0.33, caps);
    arc(batches.gold, start, end, 2.68, 2.76, -0.256, -0.285, caps);
    if (danger)
      for (let a = start + 0.04; a < end - 0.03; a += 0.15) {
        const b = Math.min(end, a + 0.05),
          offset = Math.min(0.1, end - b);
        quad(
          batches.stripe,
          [
            point(1.2, a, 0.012),
            point(1.2, b, 0.012),
            point(2.66, b + offset, 0.012),
            point(2.66, a + offset, 0.012),
          ],
          [0, 1, 0],
        );
      }
  }
  arc(batches.gold, 0, TAU, 0.28, 0.43, 0.06, -0.15);
  return batches;
}
