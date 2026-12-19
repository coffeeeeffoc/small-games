import { Shape, Surface, random, V } from './Geometry';

// Fixed buffers. Both renderers integrate the drops in the shared vertex shader.
export function precipitation(weather: number) {
  const count = [0, 0, 0, 900, 2400, 4750, 1800, 0, 2200, 0, 3800, 2400, 5100][weather] || 0;
  if (!count) return;
  const g = new Shape('solid'),
    rng = random(112);
  for (let i = 0; i < count; i++) {
    const p: V = [rng() * 12 - 6, rng() * 12 - 6, rng() * 12 - 6],
      seed: V = [rng(), 1, 0],
      tint: V = [rng(), 1, 1];
    for (const v of [-0.5, 0.5])
      for (const u of [-1, 1]) g.vertex(p, seed, tint, Surface.Drop, u, v);
    g.panel(g.size - 4);
  }
  return g.finish();
}
