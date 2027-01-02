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
    turn: 0,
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
    if (f === 'guns' && me === 2 && key !== 'air' && a[n] === enemy) add(n, n);
    if (j === undefined) continue;
    if (f === 'ant' && a[n] && !a[j] && !s.chain.includes(j)) add(j);
    const hop = (f === 'wolf' && me === 1) || (f === 'gourd' && key === 'hop');
    if (hop && a[n] === enemy && !a[j]) add(j, n);
    if (f === 'guns' && me === 1 && ['screen', 'cross'].includes(key)) {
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
    if (!row.includes(to)) continue;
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
    else if (!count(s, 0)) end(s, 1, '大炮全部被吃');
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
    if (f === 'horn' && s.turn === 1 && s.cells[0] === 2 && s.key === 'three' && s.roundWins < 2) {
      s.roundWins++;
      s.round++;
      s.cells = create(s.mode).cells;
      s.turn = 0;
      s.positions = [];
      s.last.note = '围住牛角 ' + s.roundWins + ' 次，再赶！';
      return;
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
  if (s.positions.filter((k) => k === position).length >= 3) return end(s, DRAW, '三次相同局面');
  if (s.positions.length > 32) s.positions.shift();
  const limit = f === 'kiln' ? 600 : f === 'cat' ? 24 : 240;
  if (s.serial >= limit) end(s, DRAW, f === 'cat' ? '各唱十二轮，握手言和' : '到达本局手数上限');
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
    const limit = s.key === 'chant' ? 8 : 4;
    s.verse++;
    if (!legal({ ...s, turn: 1 - side, verse: 0 }).length) return end(s, side, '双子被围');
    if (s.verse < limit) return;
  }
  finishTurn(s, b);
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
    const rhyme = s.key === 'chant' ? '鸡毛蒜皮小猫钓鱼' : '小猫钓鱼';
    return rhyme[s.verse] + ' · 本轮还走 ' + (rhyme.length - s.verse) + ' 步';
  }
  if (s.family === 'horn' && s.key === 'three')
    return '已围 ' + s.roundWins + ' / 3 次 · 小牛抢底边';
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
