import type { Point } from './street.ts';

// The two deck halves meet at the crown. Share this frame with walking,
// lamp strips and shadow receivers, including points that straddle the seam.
export const bridgeLength = Math.hypot(30, 104);
export const bridgeCos = 30 / bridgeLength,
  bridgeSin = -104 / bridgeLength;
export const bridgeGrade = (s: number) =>
  0.65 + (Math.min(s, bridgeLength - s) * 1.1) / bridgeLength;
export const bridgeAt = (x: number, z: number) => (x + 420.5) * bridgeCos + (z + 648) * bridgeSin;
export const bridgeSide = (x: number, z: number) => (z + 648) * bridgeCos - (x + 420.5) * bridgeSin;
export const bridgeDeck = (x: number, z: number) => bridgeGrade(bridgeAt(x, z)) + 0.083;
export function onDeck(p: Point) {
  if (p.z >= -642 || p.z <= -761) return false;
  const d = bridgeAt(p.x, p.z),
    k = Math.abs(bridgeSide(p.x, p.z));
  return d >= 0 && d <= bridgeLength && k >= 7 && k <= 10.6;
}
