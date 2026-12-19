import { Tree } from './Crops';
import { detached } from './Botany';
import { Frame, Geometry, along, axes, clamp, gray, instance, pi, smooth } from './Geometry';
import type { Target } from './Yard';

export type Flight = { start: number; x: number; y: number; radius: number; mesh: Geometry };
export const flightSeconds = 0.49;

export function pickFlight(f: Target, tree: Tree, now: number, start: number, pad: number): Flight {
  return { start, x: f.x - pad, y: f.y, radius: f.radius, mesh: detached(tree, f.site, now) };
}

// Animate the very same fruit and stalk. The motion is in camera space,
// so a player can continue orbiting and picking while it falls into the basket.
export function carry(
  frame: Frame,
  flights: Flight[],
  time: number,
  dstX: number,
  dstY: number,
  pad: number,
) {
  const { view } = frame;
  const { right, dir, top, focal } = axes(view);
  for (const f of flights) {
    const t = clamp((time - f.start) / flightSeconds);
    const ease = t * t,
      bend = Math.sin(pi * t);
    const x = f.x + (dstX - f.x) * ease + pad - 18 * bend;
    const y = f.y + (dstY - f.y) * ease - Math.min(94, f.y * 0.38) * bend;
    const depth = 0.039;
    const hand = along(view.eye, dir, depth);
    const point = along(
      along(hand, right, ((x - view.width * 0.5) * depth) / focal),
      top,
      ((view.height * 0.5 - y) * depth) / focal,
    );
    const pull = smooth(t * 3.66);
    const pixels =
      (Math.min(f.radius, focal * 0.53) * (1 - pull) + (27 - 15 * t) * pull) *
      (1 + 0.085 * Math.sin(2 * pi * t));
    frame.models.push(instance(f.mesh, point, t * 3.2, gray((depth * pixels) / focal)));
  }
}
