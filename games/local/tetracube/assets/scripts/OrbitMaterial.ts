import { SpriteFrame, Texture2D } from 'cc';

// A single horizontal nine-slice per colour, shared at every button width.
// Keep a continuous specular edge and an extruded foot on compact keys too.
export const tones: Record<string, string[]> = {
  blue: ['#15256e', '#2d50c9', '#5185fa', '#93d6ff', '#f5fbff'],
  quiet: ['#0e174d', '#182e79', '#3055aa', '#71a8ef', '#eef8ff'],
  ocean: ['#093650', '#11667f', '#36a6ad', '#8eefff', '#f4fffe'],
  berry: ['#581e5e', '#922966', '#d04a87', '#fdb8e7', '#fff6fc'],
  mint: ['#065378', '#009aab', '#0bd3b2', '#89ffde', '#f6fffc'],
  amber: ['#823411', '#ef8514', '#ffbd24', '#fff68e', '#fffdf2'],
  violet: ['#361476', '#7531ce', '#a858ff', '#e1acff', '#fffaff'],
  pink: ['#811449', '#d43a76', '#ff729c', '#ffccdf', '#fffaff'],
  muted: ['#0e143b', '#1b2757', '#304274', '#6179ac', '#9eaed3'],
};
const rgb = (hex: string) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16));
const mix = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));
const size = 144;
const distance = (dx: number, dy: number, r: number) => {
  const u = dx + r,
    v = dy + r;
  return Math.sqrt(Math.max(u, 0) ** 2 + Math.max(v, 0) ** 2) + Math.min(Math.max(u, v), 0) - r;
};

export function keySurface(tone: string, card: boolean) {
  const [ink, base, body, high] = (tones[tone] || tones.blue).map(rgb);
  const pixels = new Uint8Array(size * size * 4);
  const muted = tone === 'muted',
    emphasis = tone === 'amber' || tone === 'mint' || tone === 'pink' || tone === 'violet';
  const radius = card ? 19 : emphasis ? 52 : 45;
  const floor = card ? 136 : 126;
  const glint = muted ? 0.25 : emphasis ? 1 : 0.59;
  for (let j = 0; j < size; j++) {
    const y = j + 0.5;
    for (let i = 0; i < size; i++) {
      const x = i + 0.5,
        dx = Math.abs(x - 72) - 70;
      const edge = distance(dx, Math.max(2 - y, y - floor), radius);
      const outer = distance(dx - 0.55, Math.max(4 - y, y - 141), radius);
      const coverage = Math.min(1, Math.max(0, 1 - Math.min(outer, edge) * 0.6));
      if (!coverage) continue;
      const offset = (i + j * size) * 4;
      const t = y / floor;
      const curve = (Math.max(0, Math.abs(x - 72) - 13) / 57) ** 2;
      const rim = Math.max(0, 1 - t * 1.7) * glint;
      const spot = Math.max(0, 1 - ((x - 21) / 12) ** 2 - ((y - 22) / 6) ** 2) * rim;
      const edgeLight = 0.2 * (1 - t) + 0.64 * rim;
      const sheen =
        glint * (card ? 0.06 : 0.114) * Math.max(0, Math.min(1, (0.47 - 0.1 * curve - t) * 50));
      for (let k = 0; k < 3; k++) {
        let v = mix(high[k], body[k], Math.sqrt(t) * 1.17);
        v = mix(v, base[k], Math.max(0, t - 0.57) * 2.45);
        v = mix(v, 255, sheen + 0.46 * spot);
        v = mix(v, base[k], 0.48 * Math.max(0, 1 + edge / 10));
        const ring = mix(mix(body[k], high[k], (1 - t) * 0.86), 255, edgeLight);
        v = mix(v, ring, Math.min(edge + 5, 1 - edge) * 0.8);
        const foot = mix(ink[k], base[k], 0.87 - 0.63 * Math.max(0, (y - floor) / (143 - floor)));
        v = mix(v, foot, edge + 0.6);
        v = mix(v, ink[k] * 0.68, Math.max(outer, Math.min(outer + 3, edge + 1.8)));
        pixels[offset + k] = v;
      }
      pixels[offset + 3] = Math.floor(255 * coverage);
    }
  }
  const texture = new Texture2D();
  texture.reset({ width: size, height: size });
  texture.uploadData(pixels);
  const frame = new SpriteFrame();
  frame.texture = texture;
  frame.packable = false;
  frame.insetLeft = frame.insetRight = 68;
  return { frame, texture };
}
