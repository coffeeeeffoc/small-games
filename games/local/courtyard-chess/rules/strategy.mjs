import { boardFor } from './boards.mjs';
import { legal, play, command, DRAW, copyPosition } from './game.mjs';

// The search has its own copies. It never samples a future hidden hand or
// uses the server RNG. Limit work on wide placement trees on phones.
export { copyPosition } from './game.mjs';
function mobility(s, side) {
  const test = { ...s, turn: side, chain: [], take: 0, verse: 0 };
  return legal(test);
}
function potential(s, side) {
  const b = boardFor(s.mode),
    me = side + 1,
    f = s.family;
  if (f === 'kiln')
    return s.bank[side] * 25 + s.cells.slice(5 * side, 5 * side + 5).reduce((a, n) => a + n, 0);
  const own = s.cells.flatMap((v, i) => (v === me ? [i] : []));
  let score = 0;
  if (f === 'ant') {
    for (const p of own) {
      const [x, y] = b.points[p];
      const distance = Math.min(
        ...b.goals[side].map((i) => Math.hypot(x - b.points[i][0], y - b.points[i][1])),
      );
      score -= distance * 140;
      if (b.goals[side].includes(p)) score += 35;
    }
    return score;
  }
  if (f === 'horn') {
    const bull = s.cells.indexOf(2);
    if (side === 1) return bull * 20 + mobility(s, 1).length * 5;
    return s.roundWins * 350 - own.reduce((sum, p) => sum + Math.abs(p - bull) * 4, 0);
  }
  if (f === 'well' || f === 'cat') {
    const moves = mobility(s, side).length;
    const close = own[0] !== undefined && b.rays[own[0]].some((ray) => ray[0] === own[1]);
    return moves * 16 + (close ? (f === 'cat' ? -22 : 4) : 0);
  }
  if (b.formations.length) {
    score = (own.length + s.reserve[side]) * 190;
    for (const line of b.formations) {
      let n = 0,
        free = true;
      for (const p of line)
        if (s.cells[p] === me) n++;
        else if (s.cells[p]) free = false;
      if (free && n) score += [0, 1, 6, 36, 96, 140][n];
    }
    if (s.take && s.turn === side) score += s.take * 168;
    return score;
  }
  const options = mobility(s, side);
  const captures = options.filter((m) => m.remove >= 0).length;
  const hunter = ['wolf', 'guns', 'siege'].includes(f);
  score = own.length * (hunter && side === 0 ? 430 : 126);
  score += options.length * (hunter && side === 0 ? 5 : 1) + captures * 11;
  if (hunter && side === 1) {
    for (const p of own) if (b.rays[p].some((ray) => s.cells[ray[0]] === 1)) score += 4;
  }
  if (f === 'nail')
    for (const p of own) for (const ray of b.rays[p]) if (s.cells[ray[0]] === me) score += 3;
  return score;
}
function evaluate(s, side) {
  if (s.winner !== -1)
    return s.winner === DRAW ? 0 : s.winner === side ? 100000 - s.ply : s.ply - 100000;
  return potential(s, side) - potential(s, 1 - side);
}
function child(s, m) {
  const next = copyPosition(s);
  play(next, command(m), () => 0);
  return next;
}
// On a short side the two fish have just two exits. Find a blocking
// sequence within the remaining syllables, without looking past the turn.
// The two moving pieces occupy at most C(10, 2) distinct pairs.
function fishTrap(s) {
  const b = boardFor(s.mode);
  const enemy = 2 - s.turn;
  const exits = new Set();
  s.cells.forEach((piece, i) => {
    if (piece === enemy) for (const [j] of b.rays[i]) if (s.cells[j] !== enemy) exits.add(j);
  });
  if (exits.size > 2) return null;
  const queue = [{ state: s, first: null }];
  const seen = new Set([s.cells.join('')]);
  for (const { state, first } of queue) {
    for (const step of legal(state)) {
      const next = child(state, step);
      const move = first || command(step);
      if (next.winner === s.turn) return move;
      if (next.turn !== s.turn || next.winner !== -1) continue;
      const key = next.cells.join('');
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ state: next, first: move });
    }
  }
  return null;
}
export function choose(s, difficulty = 1, rng = Math.random) {
  const choices = legal(s);
  if (!choices.length) return null;
  if (choices.length === 1) return command(choices[0]);
  if (s.family === 'cat') {
    const trap = fishTrap(s);
    if (trap) return trap;
  }
  const me = s.turn;
  const candidates = choices.map((m) => {
    const after = child(s, m);
    return { m, after, score: evaluate(after, me) };
  });
  candidates.sort((a, b) => b.score - a.score);
  if (candidates[0].score >= 90000) return command(candidates[0].m);
  if (difficulty === 0 && rng() < 0.55) return command(choices[Math.floor(rng() * choices.length)]);
  // Two-ply tactical refutations and a deeper endgame for tiny graphs.
  const deep = difficulty >= 2,
    small = ['well', 'horn'].includes(s.family);
  const depth = deep ? (small ? 5 : s.family === 'cat' ? 3 : 1) : small ? 2 : 0;
  const width = Math.min(deep ? 9 : 5, candidates.length);
  let budget = small ? 480 : deep ? 260 : 90;
  function search(node, left, alpha, beta) {
    if (left <= 0 || node.winner !== -1 || budget <= 0) return evaluate(node, me);
    const max = node.turn === me;
    let value = max ? -Infinity : Infinity;
    for (const m of legal(node)) {
      budget--;
      const v = search(child(node, m), left - 1, alpha, beta);
      value = max ? Math.max(value, v) : Math.min(value, v);
      if (max) alpha = Math.max(alpha, v);
      else beta = Math.min(beta, v);
      if (beta <= alpha || budget <= 0) break;
    }
    return value;
  }
  let best = -Infinity,
    move = candidates[0].m;
  for (const { m, after, score } of candidates.slice(0, width)) {
    // Treat a pending capture or jump as the same player's continuation.
    const reply = depth ? search(after, depth, -Infinity, Infinity) : score;
    const echo = s.last && s.last.from === m.to && s.last.to === m.from;
    const utility = reply + score * 0.08 + rng() * (deep ? 2 : 8) - (echo ? 4 : 0);
    if (utility > best) {
      best = utility;
      move = m;
    }
    if (budget <= 0) break;
  }
  return command(move);
}
