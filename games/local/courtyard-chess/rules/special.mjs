// Sowing follows the ring of active pits. Banks are deliberately skipped.
// A capture sweeps the second occupied pit after each gap, never a closed pit.
export function sow(s, pit) {
  const { cells, bank, closed } = s;
  const active = cells.map((_, i) => i).filter((i) => !closed.includes(i));
  let at = active.indexOf(pit);
  const step = () => active[(at = (at + 1) % active.length)];
  const trace = s.last.path;
  // A recurring relay has no first empty stop. End the relay at its first
  // repeated state instead of looping forever or inventing extra seeds.
  const visited = new Set();
  while (cells[active[at]]) {
    const hash = at + '/' + cells.join(',');
    if (visited.has(hash) || visited.size >= 500) {
      s.last.note = '绕回原处，轮到对方';
      return;
    }
    visited.add(hash);
    let count = cells[active[at]];
    cells[active[at]] = 0;
    while (count-- > 0) {
      const next = step();
      cells[next]++;
      if (trace.length < 128) trace.push(next);
    }
    step();
  }
  const before = bank[s.turn];
  while (!cells[active[at]]) {
    const p = step();
    if (!cells[p]) break;
    bank[s.turn] += cells[p];
    cells[p] = 0;
    s.last.removed.push(p);
    step();
  }
  if (bank[s.turn] > before) s.last.note = '隔洞收了 ' + (bank[s.turn] - before) + ' 颗';
  if (cells.slice(0, 5).some(Boolean) && cells.slice(5).some(Boolean)) return;
  cells.forEach((count, i) => {
    bank[i < 5 ? 0 : 1] += count;
    cells[i] = 0;
  });
  s.positions = [];
  if (s.mode === 'kiln-single') {
    if (s.round === 1) {
      s.firstBank = bank.slice();
      s.round++;
      s.last.note = '首盘 ' + bank.join(' 比 ') + ' · 上排先撒';
      s.last.reset = true;
      cells.fill(5);
      bank.fill(0);
      s.turn = 0; // finishTurn alternates to the upper row.
      return;
    }
    const totals = bank.map((n, i) => n + s.firstBank[i]);
    s.winner = totals[0] === totals[1] ? 3 : totals[0] > totals[1] ? 0 : 1;
    s.reason = '两盘合计 ' + totals.join(' 比 ');
    return;
  }
  if (Math.min(...bank) < 5) {
    s.winner = bank[0] === bank[1] ? 3 : bank[0] > bank[1] ? 0 : 1;
    s.reason = bank.join(' 比 ') + ' · ' + '不够五颗开下一盘';
    return;
  }
  s.round++;
  s.closed = [];
  for (let i = 0; i < 10; i++) {
    const side = i < 5 ? 0 : 1;
    if (bank[side] >= 5) {
      cells[i] = 5;
      bank[side] -= 5;
    } else s.closed.push(i);
  }
  s.last.reset = true;
  s.last.note =
    '第 ' +
    s.round +
    ' 盘 · ' +
    (s.closed.length ? '跳过 ' + s.closed.length + ' 个叉洞' : '全部洞开放');
}

export function submitHand(s, seat, value) {
  if (
    s.family !== 'hill' ||
    s.winner !== -1 ||
    ![0, 1, 2].includes(seat) ||
    s.hands[seat] ||
    ![1, 2, 3].includes(value)
  )
    throw new Error('Invalid hidden hand');
  s.hands[seat] = value;
  if (!s.hands.every(Boolean)) return;
  const sum = s.hands.reduce((a, b) => a + b, 0);
  const actor = (sum - 1) % 3;
  s.last = {
    side: actor,
    from: -4,
    to: sum,
    removed: [],
    path: [],
    reveal: s.hands,
    note: ['西家', '南家', '东家'][actor] + '前进一步',
  };
  s.hands = [0, 0, 0];
  s.race[actor]++;
  s.ply++;
  s.serial++;
  s.round++;
  if (s.race[actor] === (s.mode === 'hill-return' ? 10 : 5)) {
    s.winner = actor;
    s.reason = actor === 2 ? '东家率先抵达' : s.mode === 'hill-return' ? '往返夺旗' : '率先登顶';
  }
}

export function hillPoint(lane, distance) {
  return lane[Math.min(distance, 10 - distance)];
}
