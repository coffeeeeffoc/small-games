// A short activity inside free roam. It only needs the public landmark
// index and the current heading, and never changes scored replay inputs.
import { nodes, places, distance, heading, wrap } from './trail.mjs';
export const calls = [
  { id: 'clock', origin: 'no13', sound: 'bell', name: '报时钟声', clue: '找一找海关钟楼的方向' },
  { id: 'suzhou', origin: 'suzhou', sound: 'gull', name: '江鸥鸣叫', clue: '江鸥在苏州河口盘旋' },
  {
    id: 'ferryGate',
    origin: 'ferryGate',
    sound: 'horn',
    name: '渡轮汽笛',
    clue: '船刚刚驶离金陵东路渡口',
  },
];
export function beginListening(cam, seed) {
  const order = calls.filter((c) => places[c.id] && nodes[c.origin]);
  if (!order.length) return null;
  const first = seed % order.length;
  const rounds = [...order.slice(first), ...order.slice(0, first)];
  // Start with something the player needs to turn towards.
  rounds.sort((a, b) => Number(listen(cam, a).aligned) - Number(listen(cam, b).aligned));
  return { rounds, index: 0, misses: 0, next: 0, solved: false };
}
export function listen(cam, call) {
  const point = nodes[call.origin],
    angle = wrap(heading(cam, point) - cam.yaw);
  const aligned = distance(cam, point) < 5 || Math.abs(angle) < 0.218;
  const side = angle < 0 ? '左' : '右';
  const caption = aligned
    ? '正前方'
    : Math.abs(angle) > 2.1
      ? side + '后方'
      : Math.abs(angle) > 0.87
        ? side + '侧'
        : side + '前方';
  return { aligned, caption, angle, pan: Math.sin(angle), volume: 0.48 + 0.165 * Math.cos(angle) };
}
export function advanceListening(s) {
  if (!s.solved) return false;
  if (s.index + 1 >= s.rounds.length) return true;
  s.index++;
  s.solved = false;
  s.next = 0;
  return false;
}
