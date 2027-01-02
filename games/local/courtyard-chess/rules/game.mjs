import { variant } from './catalog.mjs';
import { boardFor } from './boards.mjs';
import { sow } from './special.mjs';

export const PLACE = -1,
  TAKE = -2,
  SOW = -3,
  STOP = -5,
  DRAW = 3;
export const count = (s, side) => s.cells.filter((p) => p === side + 1).length;

export function create(mode) {
  const { family, key } = variant(mode),
    board = boardFor(mode);
  const cells = board.points.map(() => (family === 'kiln' ? 5 : 0));
  board.setup.forEach((pieces, i) => {
    for (const p of pieces) cells[p] = i + 1;
  });
  const hand = family === 'mill' ? 9 : family === 'square' ? (key === 'long' ? 18 : 12) : 0;
  return {
    mode,
    family,
    key,
    cells,
    turn: mode === 'horn-one' ? 1 : 0,
    winner: -1,
    reason: '',
    ply: 0,
    serial: 0,
    round: 1,
    reserve: [hand, hand],
    hot: [],
    take: 0,
    chain: [],
    verse: 0,
    roundWins: 0,
    opening: false,
    hands: [0, 0, 0],
    race: [0, 0, 0],
    bank: [0, 0],
    closed: [],
    last: null,
    positions: [],
  };
}

function removals(s, b) {
  const enemy = 2 - s.turn;
  const list = s.cells.flatMap((v, i) => (v === enemy ? [{ from: TAKE, to: i }] : []));
  if (s.family !== 'mill') return list;
  const open = list.filter(
    ({ to }) => !b.formations.some((t) => t.includes(to) && t.every((p) => s.cells[p] === enemy)),
  );
  return open.length || s.key === 'hot' ? open : list;
}

function walk(s, b, from) {
  const f = s.family,
    key = s.key,
    me = s.turn + 1,
    enemy = 3 - me;
  const a = s.cells,
    actions = [];
  const add = (to, remove = -1) => actions.push({ from, to, remove });
  if (f === 'mill' && key === 'fly' && count(s, s.turn) === 3) {
    a.forEach((v, i) => {
      if (!v) add(i);
    });
    return actions;
  }
  for (const ray of b.rays[from]) {
    const [n, j] = ray;
    if (!a[n] && !s.chain.length) add(n);
    if (j === undefined) continue;
    if (f === 'ant' && a[n] && !a[j] && !s.chain.includes(j)) add(j);
    const hop = (f === 'wolf' && me === 1) || (f === 'gourd' && key === 'hop');
    if (hop && a[n] === enemy && !a[j]) add(j, n);
    if (f === 'guns' && me === 1 && key === 'screen') {
      // Any piece can serve as a screen, but two screens stop the shot.
      const pieces = ray.filter((p) => a[p]);
      if (pieces.length >= 2 && a[pieces[1]] === enemy) add(pieces[1], pieces[1]);
    } else if (
      ((me === 1 && (f === 'siege' || f === 'guns')) || (f === 'gourd' && key === 'air')) &&
      !a[n] &&
      a[j] === enemy
    )
      add(j, j);
  }
  return actions;
}
export function legal(s) {
  if (s.winner !== -1 || s.family === 'hill') return [];
  const b = boardFor(s.mode);
  if (s.family === 'kiln')
    return s.cells.flatMap((v, i) =>
      v && Math.floor(i / 5) === s.turn ? [{ from: SOW, to: i }] : [],
    );
  if (s.take) return removals(s, b);
  if (s.reserve[s.turn])
    return s.cells.flatMap((v, i) => (!v && !s.hot.includes(i) ? [{ from: PLACE, to: i }] : []));
  if (s.chain.length) {
    const from = s.chain[s.chain.length - 1];
    const next = walk(s, b, from);
    if (s.family === 'ant') next.push({ from: STOP, to: from });
    return next;
  }
  const moves = [];
  s.cells.forEach((v, i) => {
    if (v === s.turn + 1) moves.push(...walk(s, b, i));
  });
  // Moving the well-side piece first would immobilize the opponent immediately.
  if (s.mode === 'well-rows' && !s.ply && !s.puzzle) return moves.filter((m) => m.from === 3);
  if (s.verse) {
    const rest = moves.filter((m) => m.from !== s.last.to || m.to !== s.last.from);
    if (rest.length) return rest;
  }
  return moves;
}
export const command = ({ from, to }) => ({ from, to });
function end(s, winner, reason) {
  s.winner = winner;
  s.reason = reason;
}
function remove(s, p) {
  s.cells[p] = 0;
  s.last.removed.push(p);
  if (s.family === 'mill' && s.key === 'hot' && s.reserve.some(Boolean)) s.hot.push(p);
}
function nail(s, b, to) {
  const victim = 2 - s.turn,
    me = 1 + s.turn;
  const targets = new Set();
  for (const row of b.tracks) {
    if (!row.includes(to) || (s.key === 'pair' && row.every((p) => s.cells[p]))) continue;
    for (const path of [row, row.slice().reverse()]) {
      for (let j = 0; j + 2 < path.length; j++) {
        const [a, m, c] = path.slice(j, j + 3);
        if (s.cells[a] !== me) continue;
        if (s.key === 'clamp') {
          if ((a === to || c === to) && s.cells[m] === victim && s.cells[c] === me) targets.add(m);
        } else if ((a === to || m === to) && s.cells[m] === me && s.cells[c] === victim)
          targets.add(c);
      }
    }
  }
  for (const p of targets) remove(s, p);
}
function formed(s, b, to, random) {
  const groups = b.formations.filter(
    (t) => t.includes(to) && t.every((p) => s.cells[p] === s.turn + 1),
  );
  if (!groups.length) return;
  if (s.family === 'dragon') return end(s, s.turn, '四子成龙');
  const dragon = groups.some((t) => t.length === 5);
  const available = removals(s, b);
  s.take = Math.min(available.length, dragon ? 2 : 1);
  s.last.note = s.family === 'mill' ? '三颗连成一排！' : dragon ? '五颗连成一排！' : '围成方块了！';
  if (dragon && s.key === 'long')
    while (s.take) {
      remove(s, available.splice(random(available.length), 1)[0].to);
      s.take--;
    }
}
function material(s) {
  const f = s.family;
  if (['wolf', 'guns', 'siege'].includes(f)) {
    if (count(s, 1) < 3)
      end(s, 0, f === 'wolf' ? '羊只剩两只' : f === 'siege' ? '小兵只剩两人' : '小炮只剩两门');
  }
  if (f === 'nail' && count(s, 1 - s.turn) < 2) end(s, s.turn, '吃掉了对方三颗棋');
  // In the hot-point game even a lone piece may escape or block a path.
  // finishTurn adjudicates an empty or immobile side after resolving captures.
  if (f === 'mill' && s.key === 'fly' && count(s, 1 - s.turn) + s.reserve[1 - s.turn] < 3)
    end(s, s.turn, '对方的棋不到三颗');
  if (f === 'square') {
    const totals = s.reserve.map((n, i) => n + count(s, i));
    if (Math.min(...totals) <= 3)
      end(
        s,
        totals[0] === totals[1] ? DRAW : totals[0] > totals[1] ? 0 : 1,
        '一方的棋只剩三颗或更少',
      );
  }
}
function resetHorn(s, note) {
  const next = create(s.mode);
  s.cells = next.cells;
  s.turn = next.turn;
  s.positions = [];
  s.last.note = note;
  s.last.reset = true;
}
function finishTurn(s, b) {
  const f = s.family;
  s.turn = 1 - s.turn;
  s.serial++;
  s.chain = [];
  s.verse = 0;
  if (f === 'square' && !s.cells.includes(0)) {
    s.reserve = [0, 0];
    s.opening = true;
    s.take = 1;
    s.last.note = '棋盘满了，双方各拿一颗';
    return;
  }
  if (!s.reserve.some(Boolean)) s.hot = [];
  if (!legal(s).length) {
    if (f === 'horn' && s.turn === 1 && s.cells[0] === 2) {
      s.roundWins++;
      if (s.key === 'one' || s.roundWins === 3)
        return end(s, 0, s.key === 'one' ? '小牛被封在尖角' : '三次封住牛角尖');
      if (s.serial >= 240) return end(s, DRAW, '已走满 240 手，未封尖三次');
      s.round++;
      return resetHorn(s, '第 ' + s.roundWins + ' 次封尖成功');
    }
    if (f === 'kiln') return end(s, DRAW, '无洞可撒');
    return end(s, 1 - s.turn, count(s, s.turn) ? '无路可走' : '棋子已被吃光');
  }
  const position = [
    s.turn,
    s.cells.join(','),
    s.reserve.join(','),
    s.closed.join(','),
    s.bank.join(','),
    s.hot.join(','),
  ].join('/');
  s.positions.push(position);
  const repetitions = s.positions.filter((k) => k === position).length;
  if (repetitions === 2)
    s.last.warning = f === 'horn' ? '再重复一次，本轮重摆' : '再重复这个局面将和棋';
  if (repetitions >= 3) {
    if (f === 'horn' && s.serial < 240) {
      s.last.repeated = true;
      return resetHorn(s, '三次重复，本轮重摆');
    }
    return end(s, DRAW, '同一方走棋时，局面重复三次');
  }
  if (s.positions.length > 32) s.positions.shift();
  const limit = f === 'kiln' ? 600 : f === 'cat' ? 24 : 240;
  if (s.serial >= limit)
    end(s, DRAW, f === 'cat' ? '各唱十二轮，握手言和' : '已走满 ' + limit + ' 手');
  else if (limit - s.serial <= (f === 'cat' ? 2 : 10))
    s.last.warning = '再走 ' + (limit - s.serial) + ' 回合未胜则和棋';
}

// Only canonical legal moves perform captures. Never trust a client-supplied
// victim, chain, elapsed time, random outcome or score.
export function play(s, input, random = (n) => Math.floor(Math.random() * n)) {
  if (
    !input ||
    typeof input !== 'object' ||
    Object.keys(input).length !== 2 ||
    !Number.isInteger(input.from) ||
    !Number.isInteger(input.to)
  )
    throw new Error('Invalid move');
  const choice = legal(s).find((a) => a.from === input.from && a.to === input.to);
  if (!choice) throw new Error('Illegal move');
  const { from, to } = choice,
    b = boardFor(s.mode),
    f = s.family,
    side = s.turn;
  s.ply++;
  s.last = { side, from, to, removed: [], path: [], note: '' };
  if (from === SOW) sow(s, to);
  else if (from === TAKE) {
    remove(s, to);
    s.take--;
    if (s.opening) {
      s.opening = false;
      s.turn = 1 - side;
      s.serial++;
      s.take = 1;
      s.last.note = '再拿走一颗棋，腾出空位';
      return;
    }
  } else if (from !== STOP) {
    if (from === PLACE) s.reserve[side]--;
    else s.cells[from] = 0;
    if (choice.remove >= 0) remove(s, choice.remove);
    s.cells[to] = side + 1;
    if (f === 'nail') nail(s, b, to);
    if (b.formations.length) formed(s, b, to, random);
    if (f === 'horn' && side === 1 && b.setup[0].includes(to)) end(s, 1, '小牛闯进家门');
    if (f === 'ant' && b.goals[side].every((p) => s.cells[p] === side + 1))
      end(s, side, '四蚁全部到家');
  }
  if (s.winner !== -1) return;
  material(s);
  if (s.winner !== -1 || s.take) return;
  const jumpAgain = f === 'wolf' && s.key !== 'plain' && choice.remove >= 0;
  const carry =
    f === 'ant' && s.key === 'relay' && from !== STOP && !b.rays[from].some((ray) => ray[0] === to);
  if (jumpAgain || carry) {
    if (!s.chain.length) s.chain.push(from);
    s.chain.push(to);
    if (walk(s, b, to).length) {
      s.last.note = '连跳';
      return;
    }
  }
  if (f === 'cat') {
    const limit = chant(s).length;
    s.verse++;
    if (!legal({ ...s, turn: 1 - side, verse: 0 }).length) return end(s, side, '双子被围');
    if (s.verse < limit) return;
  }
  finishTurn(s, b);
}

export function chant(s) {
  return s.key === 'chant' ? '鸡毛蒜皮小猫钓鱼' : '小猫钓鱼';
}
// Each short edge has exactly two exits, one for each stone.
export function fishExits(s, side) {
  for (const [a, b, c, d] of [
    [0, 7, 1, 6],
    [3, 4, 2, 5],
    [8, 9, 1, 2],
    [10, 11, 6, 5],
  ]) {
    if (s.cells[a] === side + 1 && s.cells[b] === side + 1) return [c, d];
  }
  return [];
}
export function instruction(s) {
  if (s.winner !== -1) return s.reason;
  if (s.take)
    return s.opening ? '拿走对方一颗棋，腾出空位' : '点对方的棋 · 还能拿走 ' + s.take + ' 颗';
  if (s.reserve[s.turn]) return '点空位放棋 · 还剩 ' + s.reserve[s.turn] + ' 颗';
  if (s.chain.length) return s.family === 'ant' ? '接着跳，或点「结束连跳」' : '用这只狼接着跳吃';
  if (s.family === 'hill') return '选 1 到 3 颗，等大家一起亮出来';
  if (s.family === 'kiln') return '点自己一排有籽的小洞';
  if (s.family === 'cat') {
    const length = chant(s).length;
    const hint = fishExits(s, 1 - s.turn).length
      ? '封住圈出的出口'
      : fishExits(s, s.turn).length
        ? '快离开短边'
        : '可换棋，堵两子';
    return '第 ' + (s.verse + 1) + '/' + length + ' 步 · ' + hint;
  }
  if (s.family === 'horn')
    return '第 ' + s.round + ' 轮 · ' + (s.turn ? '小牛抢底角' : '封住尖角两侧');
  if (s.family === 'mill')
    return s.key === 'fly' && count(s, s.turn) === 3
      ? '飞子 · 可跳到任意空点'
      : '走子 · 选棋再沿线挪一步';
  if (s.family === 'guns' || s.family === 'siege')
    return s.turn
      ? '贴住封路，围到大炮无路可走'
      : s.key === 'screen'
        ? '隔一颗棋，打第二颗小炮'
        : '中间空一格，跳过去吃子';
  return '点自己的棋，再点亮起的位置';
}

export function copyPosition(s) {
  const next = { ...s };
  for (const key of [
    'cells',
    'reserve',
    'chain',
    'hot',
    'bank',
    'closed',
    'positions',
    'hands',
    'race',
  ])
    next[key] = s[key].slice();
  return next;
}
