// Original 64-unit art for a single Cocos/H5 button atlas. Outlined
// silhouettes stay distinct when a 72px tile is drawn on a 28px tool.
import { chromium } from '@playwright/test';
import { marks, tilePixels, atlasColumns } from '../creator/Signs.ts';

const ramps = {
  oak: ['ffd391', 'c07632', '87421c'],
  gold: ['fff88b', 'ffc442', 'de7726'],
  rust: ['ffb383', 'e86c3b', 'af351c'],
  ruby: ['ff8d65', 'e34131', '992118'],
  moss: ['def47c', '92c044', '437928'],
  pine: ['9ce697', '4ba463', '287347'],
  blue: ['c4effb', '66b8df', '3e79a8'],
  jade: ['9dedde', '45b6a3', '286c68'],
  slate: ['e9f6ef', '9fb9b8', '627882'],
  cream: ['fffef0', 'fff4ce', 'dfb370'],
  bark: ['cb9252', '9b5827', '743718'],
  violet: ['f8ceea', 'cc83b1', '924487'],
  shadow: ['af9272', '806043', '5c351f'],
};
const outline = '#602f1d',
  white = '#fffce5';
const color = (c) => (ramps[c] ? 'url(#' + c + ')' : c);
const paint = (c, s, w) => ' fill="' + color(c) + '" stroke="' + s + '" stroke-width="' + w + '"';
const path = (d, c = 'none', s = outline, w = 3.1) => '<path d="' + d + '"' + paint(c, s, w) + '/>';
const line = (d, c = white, w = 2) => path(d, 'none', c, w);
const ellipse = (x, y, a, b, c, s = outline, w = 2.7) =>
  '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '"' + paint(c, s, w) + '/>';
const dot = (x, y, r, c = white) => ellipse(x, y, r, r, c, 'none', 0);
const box = (x, y, w, h, c, r = 4, s = outline, b = 3) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '"' +
  paint(c, s, b) +
  '/>';
const group = (data, transform) => '<g transform="' + transform + '">' + data + '</g>';
const move = (data, x, y, k = 1) => group(data, 'translate(' + x + ' ' + y + ') scale(' + k + ')');
const rotate = (data, degrees, x = 32, y = 32) =>
  group(data, 'rotate(' + degrees + ' ' + x + ' ' + y + ')');
const flip = (data) => group(data, 'translate(64 0) scale(-1 1)');
const row = (count, cb) => Array.from({ length: count }, (_, i) => cb(i)).join('');
const leaf =
  path('M31 32Q29 10 54 9Q54 34 31 32Z', 'moss') +
  line('M30 33L47 16', '#51812f', 2) +
  line('M35 21Q39 14 48 13');
const sprig = leaf + move(flip(leaf), 8, 11, 0.76);
const plank = (x, y, w, h, c = 'oak') =>
  box(x, y, w, h, c, 2) +
  line('M' + (x + 5) + ' ' + (y + 3) + 'h' + (w - 13), '#ffe5a6', 1.8) +
  dot(x + w - 5, y + h * 0.57, 1.65, '#7d411e');
const middle = path('M15 24L32 16L50 24L32 35Z', 'oak');
const page =
  box(11, 8, 41, 49, 'cream', 6) + line('M18 20H43M18 28H38M18 36H44M18 44H35', '#ad7540', 3);
const arrow =
  path('M6 32L31 8Q34 6 36 10V22H54Q58 22 58 27V37Q58 42 54 42H36V54Q34 59 30 55Z', 'gold') +
  line('M13 31L30 15M39 26H52');
const check =
  path(
    'M5 35Q4 32 8 28L13 24Q15 22 18 25L26 34L46 10Q48 7 52 10L58 15Q61 18 58 21L30 55Q27 58 23 55Z',
    'moss',
  ) + line('M11 31L15 28L25 39M32 34L49 14', white, 2.6);
const curved =
  path('M23 14C50 2 65 28 54 49Q51 55 45 52L41 49Q48 24 23 28L24 39L5 22L22 4Z', 'gold') +
  line('M29 17Q47 14 51 28M12 22L19 14');
const roof = path('M5 28L31 6L59 28L54 34L31 17L11 34Z', 'rust') + line('M11 27L30 11L48 24');
const base = path('M4 40L29 25L59 39L34 55Z', 'moss') + line('M13 39L29 30L40 35');
const log =
  box(8, 22, 47, 17, 'oak', 7) +
  line('M17 27H45M20 33H33', '#a15625', 2) +
  ellipse(50, 30.5, 8, 8.5, 'cream') +
  ellipse(50, 30.5, 3, 3, 'gold', '#93613a', 1.7);
const lens =
  ellipse(27, 25, 19, 18, 'blue') +
  ellipse(27, 25, 14, 13, 'cream', '#966331', 2) +
  line('M17 21Q24 13 32 18') +
  rotate(box(37, 35, 13, 25, 'oak', 4), -43, 43, 41);
const crate =
  path('M7 23L31 12L57 23V50L31 60L7 49Z', 'oak') +
  path('M7 23L31 33L57 23L31 12Z', 'gold') +
  line('M31 34V59M19 18L44 28V37', outline, 3);
const hammer = rotate(
  box(26, 20, 12, 40, 'oak', 5) +
    line('M30 28V51', '#ffd694', 2) +
    path('M15 9H39Q50 9 56 22Q47 17 41 21L37 27H23L19 22H12V9Z', 'slate') +
    line('M17 13H36', white, 2.5) +
    path('M13 8H20V24H10V8Z', 'slate'),
  37,
);
const nail =
  box(29, 13, 6, 38, 'slate', 3) +
  path('M29 49L32 57L35 49', 'slate') +
  ellipse(32, 13, 10, 5, 'slate') +
  line('M28 12L34 11');
const pencil = rotate(
  path('M23 11Q24 5 31 5H36Q41 5 41 11V43L32 60L23 43Z', 'gold') +
    line('M23 16H41M23 43L29 39L35 43L41 39', outline, 2.8) +
    line('M28 21V35', white, 2.3) +
    path('M28 53L32 60L36 53Z', 'shadow'),
  40,
);
const coin =
  ellipse(31, 32, 24, 24, 'gold') +
  ellipse(31, 31, 18, 18, 'gold', '#9b5218', 2) +
  path('M31 17L35 26L45 28L38 34L40 44L31 39L22 44L24 34L17 28L27 26Z', 'cream', '#ac5e1f', 2.2) +
  line('M16 19Q20 13 30 12');
const cloud =
  path('M15 48C-1 48 0 28 14 28C14 10 40 6 44 24C62 19 67 48 49 48Z', 'cream') +
  line('M19 28Q24 16 34 21M9 36L13 33');
const rain =
  move(cloud, 0, -8) +
  row(
    3,
    (i) =>
      line('M' + (20 + 14 * i) + ' 47l-4 9', '#32688d', 6) +
      line('M' + (20 + 14 * i) + ' 45l-4 8', '#70d9fc', 2.4),
  );
const snow =
  row(3, (i) =>
    rotate(line('M32 7V57M25 12L32 19L39 12M25 52L32 45L39 52', '#3a6b8c', 7), i * 60),
  ) +
  row(3, (i) =>
    rotate(line('M32 7V57M25 12L32 19L39 12M25 52L32 45L39 52', '#abe5ff', 3.2), i * 60),
  );
const sunny =
  row(8, (i) => rotate(line('M32 5V11', '#a9551c', 6) + line('M32 5V11', '#ffd04b', 3), i * 45)) +
  ellipse(32, 32, 16, 16, 'gold') +
  line('M22 29Q25 21 31 21', white, 3);
const leafTree =
  path('M26 32L23 57H40L36 31', 'oak') +
  ellipse(21, 31, 15, 13, 'pine') +
  ellipse(44, 30, 14, 14, 'moss') +
  ellipse(31, 21, 16, 16, 'moss') +
  line('M20 17Q23 10 30 10') +
  row(3, (i) => ellipse([16, 33, 47][i], [29, 19, 32][i], 4, 4, 'ruby', outline, 1.4));
const heart =
  path('M32 57C6 42 0 26 9 15Q20 3 32 17Q45 3 56 15C65 26 57 43 32 57Z', 'ruby') +
  line('M12 26Q12 16 21 16', white, 4);
const head = (cat) =>
  (cat
    ? path('M9 28L7 6L25 16Q32 14 39 16L56 6L55 27', 'gold')
    : path('M19 11Q-2 19 6 44Q14 50 23 32M45 11Q66 19 58 44Q50 50 41 32', 'bark')) +
  ellipse(32, 34, cat ? 26 : 21, 22, cat ? 'gold' : 'oak') +
  (cat ? line('M24 15L26 21M32 14V23M40 15L38 21', '#aa581f', 3) : '') +
  ellipse(32, 45, 14, 10, 'cream', 'none') +
  row(2, (i) => dot(21 + 22 * i, 33, 4.5, '#42271d') + dot(20 + 22 * i, 31.4, 1.7)) +
  path('M27 39Q32 36 37 39Q33 48 27 39Z', cat ? 'rust' : 'shadow', outline, 2) +
  line('M32 44Q28 50 25 46M32 44Q36 50 39 46', outline, 2);
const eye =
  path('M3 32Q31 -4 61 32Q32 68 3 32Z', 'cream') +
  ellipse(32, 32, 14, 15, 'jade') +
  dot(32, 32, 8, '#382d25') +
  dot(28, 27, 4);
const pedal = ellipse(32, 18, 8, 13, 'cream');
const bloom = row(6, (i) => rotate(pedal, 60 * i)) + ellipse(32, 32, 10, 10, 'gold');
const handle = box(26, 5, 12, 34, 'oak', 5) + line('M30 12V25');
const music =
  path(
    'M20 43V14L54 6V43Q53 53 43 53C27 53 33 35 46 37V21L28 25V49Q25 58 16 58Q1 56 8 46Q11 41 20 43Z',
    'gold',
  ) + line('M25 17L47 12');
const clock =
  ellipse(32, 32, 26, 26, 'gold') +
  ellipse(32, 32, 20, 20, 'cream') +
  line('M32 19V33L41 38', outline, 4) +
  dot(32, 32, 3.2, '#c75822');
const mark = {
  back: arrow,
  next: flip(arrow),
  up: rotate(arrow, 90),
  down: rotate(arrow, -90),
  close: rotate(
    box(24, 4, 16, 56, 'rust', 5) +
      box(4, 24, 56, 16, 'rust', 5) +
      box(26, 22, 12, 22, '#ef793f', 0, 'none') +
      line('M29 10V24H12'),
    45,
  ),
  check,
  play:
    path('M14 11Q14 4 21 8L56 28Q62 32 56 36L21 57Q14 61 14 53Z', 'gold') + line('M19 44V14L39 25'),
  redo: flip(curved),
  undo: curved,
  rotate: flip(curved) + move(middle, 6, 22, 0.66),
  orbit:
    ellipse(32, 33, 19, 21, 'blue') +
    path('M48 16Q14 5 6 25Q-1 46 40 49L38 57L58 43L40 31V38Q2 37 20 22Q29 16 48 16Z', 'gold'),
  above: path('M6 33L30 22L58 33V49L31 60L6 49Z', 'moss') + move(rotate(arrow, -90), 11, -2, 0.66),
  perspective: base + move(eye, 11, -4, 0.67),
  layers: row(3, (i) =>
    move(
      path('M4 20L32 5L60 20L32 35Z', ['oak', 'gold', 'jade'][i]) + line('M12 20L32 10L48 18'),
      0,
      24 - i * 12,
    ),
  ),
  roof: base + roof,
  peel: base + move(roof, 0, -2) + move(rotate(arrow, 90), 33, -1, 0.52),
  select:
    line('M8 22V9H22M42 9H56V22M56 42V55H42M22 55H8V42', outline, 7) +
    line('M8 22V9H22M42 9H56V22M56 42V55H42M22 55H8V42', '#ffbc32', 3.8) +
    move(check, 13, 12, 0.61),
  shift:
    row(4, (i) => rotate(path('M27 32V19H18L32 4L46 19H37V32', 'gold'), i * 90)) +
    dot(32, 32, 6, '#ffc341'),
  paint: rotate(
    handle + box(18, 27, 28, 12, 'slate', 3) + path('M18 39H46V57L35 55L32 48L29 57H16Z', 'jade'),
    42,
  ),
  plan:
    box(10, 7, 43, 48, 'blue', 4) +
    line('M17 31V16H39V34H46V44H17V39M29 17V28H23M46 25H40', white, 3) +
    move(pencil, 24, 24, 0.68),
  work: hammer,
  manual: page + move(leafTree, 20, 22, 0.66),
  store: crate + move(hammer, 20, 0, 0.75),
  eye,
  steps: row(2, (i) =>
    rotate(
      move(
        box(18, 4, 15, 23, 'oak', 7) + box(18, 30, 15, 8, 'bark', 4) + line('M22 10V19'),
        i ? 20 : -7,
        i ? 20 : 0,
      ),
      i ? 12 : -12,
    ),
  ),
  album: move(page, 5, 3) + rotate(page, -12) + move(leaf, 0, 14),
  bag:
    box(7, 19, 50, 36, 'gold', 9) +
    path('M22 19Q32 -6 42 19H35Q32 11 29 19Z', 'bark') +
    box(6, 21, 52, 17, 'oak', 7) +
    box(26, 32, 12, 13, 'cream', 3),
  wood: rotate(
    row(3, (i) => plank(8, 9 + i * 16, 48, 14)),
    -9,
  ),
  pole: rotate(move(log, 0, -15) + log + move(log, 0, 15), -55),
  straw:
    row(7, (i) =>
      rotate(
        line('M32 12V54', '#875120', 6) + line('M32 10V52', i % 2 ? '#ffd65a' : '#ebac30', 3.4),
        i * 8 - 24,
      ),
    ) + box(14, 25, 36, 10, 'oak', 4),
  cement:
    path('M15 10H49L47 18Q61 31 53 55Q32 61 11 55Q4 32 17 18Z', 'cream') +
    box(14, 9, 36, 9, 'slate') +
    box(10, 28, 44, 16, 'slate') +
    path('M25 39L33 31L41 39Z', 'cream', outline, 1.5),
  gravel: row(6, (i) =>
    ellipse(
      [27, 39, 16, 45, 27, 37][i],
      [18, 25, 36, 43, 46, 51][i],
      12,
      9,
      i % 2 ? 'slate' : 'cream',
    ),
  ),
  brick: row(3, (i) =>
    row(2, (j) => box(6 + j * 24 + (i % 2 ? 4 : 0), 10 + i * 14, 24, 14, 'rust', 2)),
  ),
  twine:
    row(6, (i) => ellipse(32, 13 + i * 7, 21, 9, 'gold')) +
    path('M15 26Q20 34 42 33Q51 32 58 48', 'none', outline, 5) +
    line('M15 26Q20 34 42 33Q51 32 58 48', '#eaad50', 2.5),
  nails: rotate(nail, -24) + rotate(nail, 33) + nail,
  cloth: rotate(
    row(4, (i) => box(8, 11 + i * 10, 48, 12, i % 2 ? 'cream' : 'jade', 5)) +
      box(27, 10, 11, 44, 'gold', 3),
    -12,
  ),
  clay:
    ellipse(32, 36, 21, 21, 'rust') +
    ellipse(32, 17, 18, 9, 'rust') +
    ellipse(32, 17, 12, 4, 'bark') +
    line('M17 34Q15 43 22 48'),
  stack:
    row(3, (i) => plank(8, 12 + i * 15, 48, 13)) +
    box(16, 8, 8, 49, 'gold', 2) +
    box(40, 8, 8, 49, 'gold', 2),
  plaster:
    ellipse(32, 32, 26, 20, 'slate') +
    ellipse(32, 26, 23, 14, 'cream') +
    ellipse(32, 26, 18, 9, 'slate') +
    move(hammer, 16, 0, 0.7),
  tile: row(2, (i) =>
    row(3, (j) =>
      path('M' + (8 + 14 * j) + ' ' + (27 - 16 * i) + 'l-4 16q9 12 18 0l4-16Z', 'slate'),
    ),
  ),
  cart:
    path('M6 9H15L24 44H51M20 17H59L50 36H24', 'gold') +
    ellipse(27, 52, 6, 6, 'slate') +
    ellipse(47, 52, 6, 6, 'slate') +
    line('M27 21H51'),
  bill: page + move(coin, 25, 27, 0.62),
  pack: crate + move(rotate(arrow, -90), 18, -3, 0.58),
  draw: pencil,
  bin:
    box(14, 17, 36, 40, 'rust', 6) +
    box(23, 5, 18, 11, 'oak') +
    box(9, 12, 46, 9, 'cream') +
    line('M23 29V46M32 29V46M41 29V46'),
  copy: move(page, -4, -4, 0.93) + move(page, 9, 9, 0.94),
  send:
    path('M5 27L58 6L43 57L29 42L18 51L20 35Z', 'cream') +
    path('M20 35L46 18L29 42L18 51Z', 'gold') +
    line('M10 41L6 45M35 53L29 59', '#ae6f2c', 3),
  heart,
};

const globe =
  ellipse(32, 32, 26, 26, 'blue') +
  path(
    'M14 14L26 8L38 11L30 21L19 24L17 33L8 29Q7 19 14 14ZM21 31L35 33L38 40L28 54L26 42L20 39ZM48 17L55 27L51 42L43 37L39 24Z',
    'moss',
    '#376655',
    1.8,
  ) +
  line('M12 24Q14 15 25 12', white, 3);
const pin =
  path('M32 59Q27 56 13 35Q0 6 32 5Q64 6 51 35Z', 'ruby') + ellipse(32, 25, 11, 11, 'cream');
const gift =
  box(10, 25, 44, 32, 'rust') +
  box(6, 19, 52, 14, 'ruby') +
  box(26, 19, 12, 38, 'gold', 1) +
  path('M32 20Q0 22 14 6Q25 2 32 20Q39 2 50 6Q64 22 32 20Z', 'gold');
const speaker = path('M6 24H17L32 10V54L17 40H6Z', 'gold') + line('M13 28L19 28L27 20');
const hills =
  box(5, 10, 54, 44, 'blue', 9) +
  dot(40, 23, 8, '#fffdb1') +
  path('M7 43Q19 22 35 36Q48 30 57 43V48L50 53H14L7 49Z', 'moss') +
  path('M25 53Q45 48 28 39Q56 43 40 53Z', 'cream', outline, 1.5);
const play = mark.play;
const toggle = (active) =>
  box(4, 17, 56, 31, active ? 'moss' : 'slate', 16) +
  ellipse(active ? 44 : 20, 32, 12, 12, 'cream') +
  line(active ? 'M40 27L44 26' : 'M16 27L21 26');
const bed =
  box(5, 30, 54, 17, 'rust', 4) +
  box(4, 15, 8, 39, 'oak', 2) +
  box(52, 27, 8, 27, 'oak', 2) +
  box(12, 21, 17, 11, 'cream', 4) +
  path('M28 22H49Q53 22 53 32H22L25 25Z', 'blue');
const fruit =
  path('M32 20Q13 9 7 28Q4 50 25 57L32 55L40 57Q58 55 57 27Q52 9 32 20Z', 'ruby') +
  move(leaf, 10, -5, 0.72) +
  line('M32 21L27 8', outline, 4) +
  line('M15 34Q15 25 22 24', white, 3.5);
const sat =
  path('M22 22L23 34H38L43 55H51L45 28H32V20Z', 'jade') +
  ellipse(26, 11, 7, 7, 'gold') +
  line('M8 18L10 45H34M14 46V56M31 46V56', outline, 4);
const toePrint =
  path('M5 23Q14 8 23 23C29 33 19 30 14 29C9 30 0 33 5 23Z', 'cream', outline, 2.2) +
  ellipse(4, 14, 3, 4, 'gold', outline, 2) +
  ellipse(10, 7, 3.1, 4.3, 'gold', outline, 2) +
  ellipse(18, 7, 3.1, 4.3, 'gold', outline, 2) +
  ellipse(24, 14, 3, 4, 'gold', outline, 2);
Object.assign(mark, {
  globe,
  pin,
  sunny,
  cloud,
  rain,
  storm: cloud + path('M32 26H45L34 38H44L23 60L28 46H17Z', 'gold'),
  snow,
  mist: move(cloud, 3, -4, 0.93) + line('M9 46H40M25 54H56', '#5899a7', 5),
  wind:
    line('M8 26H44Q60 25 54 14Q49 8 43 14M7 36H45Q60 38 53 49Q48 55 41 50M6 46H27', '#305e7b', 7) +
    line('M8 25H44Q60 24 54 14Q49 8 43 14M7 35H45Q60 37 53 49Q48 55 41 50M6 45H27', '#b8eef8', 3),
  sunbeam: move(sunny, 11, 0, 0.86) + move(cloud, 0, 24, 0.72),
  lock:
    box(16, 6, 32, 44, 'slate', 15) +
    box(24, 14, 16, 35, 'cream', 10) +
    box(9, 24, 46, 32, 'gold', 5) +
    dot(32, 37, 5, outline) +
    line('M32 39V45', outline, 5),
  time: clock,
  calendar:
    box(6, 12, 52, 45, 'cream', 6) +
    box(6, 11, 52, 15, 'rust', 5) +
    line('M18 6V16M46 6V16', outline, 5) +
    move(check, 15, 22, 0.55),
  gift,
  video: box(5, 11, 54, 42, 'jade', 8) + move(play, 11, 11, 0.64),
  notes: page + move(pencil, 14, 17, 0.79),
  sound: speaker + line('M41 24Q50 31 41 40M48 16Q65 31 48 48', outline, 4),
  silent: speaker + move(mark.close, 34, 17, 0.47),
  motion: move(mark.steps, 12, -2, 1) + line('M6 26H19M4 36H16M9 46H28', outline, 3.5),
  vibrate:
    box(19, 7, 26, 50, 'slate', 6) +
    box(22, 11, 20, 34, 'blue', 3) +
    dot(32, 51, 2.3) +
    line('M12 19L6 28L12 37L7 45M52 19L58 28L52 37L57 45', outline, 4),
  switch: toggle(true),
  off: toggle(false),
  sliders: row(
    3,
    (i) =>
      line('M8 ' + (15 + i * 17) + 'H56', outline, 4) +
      ellipse([38, 20, 44][i], 15 + i * 17, 7, 7, 'gold'),
  ),
  info: ellipse(32, 32, 25, 25, 'blue') + line('M32 30V46', white, 7) + dot(32, 19, 4.6),
  sprout: ellipse(32, 50, 23, 8, 'bark') + line('M32 47V26', '#4a7024', 5) + sprig,
  seeds: row(3, (i) => rotate(ellipse(32, 17, 10, 12, 'gold') + line('M28 14L32 10'), i * 120)),
  orchard: leafTree,
  cat: head(true),
  dog: head(false),
  coat:
    path('M6 16L22 6Q32 22 42 6L58 16L52 31L45 27V56H19V27L12 31Z', 'jade') +
    line('M22 10Q32 25 42 10M25 50H40'),
  flower: bloom,
  bug:
    ellipse(32, 17, 13, 12, 'shadow') +
    ellipse(32, 37, 22, 21, 'ruby') +
    line('M32 18V57', outline, 3) +
    row(2, (i) => dot(20 + i * 24, 31, 4, outline) + dot(23 + i * 18, 46, 4, outline)) +
    dot(26, 11, 2) +
    dot(38, 11, 2),
  fish:
    ellipse(27, 32, 22, 16, 'rust') +
    path('M44 31L59 19V46Z', 'gold') +
    dot(18, 29, 5, outline) +
    dot(17, 28, 2) +
    line('M31 24Q39 30 31 37'),
  horse:
    path('M9 56Q17 25 39 10L50 8L48 18L58 37L51 44L36 36L33 56Z', 'oak') +
    path('M6 44L15 17L38 8L37 18Q23 23 15 46Z', 'bark') +
    dot(42, 24, 3, outline) +
    dot(52, 37, 2, outline),
  boat:
    path('M5 33H59L49 50H15Z', 'oak') +
    path('M31 8L11 29H31Z', 'cream') +
    path('M36 11L50 29H36Z', 'rust') +
    line('M14 55Q23 49 32 55Q41 49 50 55', '#4aa4ba', 4),
  bed,
  sit: sat,
  stand:
    ellipse(23, 12, 7, 7, 'gold') +
    line('M23 23V39M11 28L23 23L35 30M14 55L23 39L32 55', outline, 7) +
    move(mark.up, 34, 2, 0.5),
  view: eye,
  music,
  skip: move(play, 0, 6, 0.8) + box(45, 14, 8, 35, 'gold', 2),
  light:
    ellipse(32, 25, 19, 19, 'gold') +
    box(23, 41, 18, 13, 'slate', 4) +
    line('M26 28L32 39L38 28', white, 3),
  flame:
    path('M29 6Q18 18 24 33Q15 33 14 22Q-5 49 27 58Q61 61 52 25L45 32Q46 16 29 6Z', 'ruby') +
    path('M33 30Q15 52 32 57Q48 55 33 30Z', 'gold', outline, 1.5),
  fruit,
  coins: coin,
  trowel: rotate(
    handle + path('M16 33H48Q48 53 32 60Q16 53 16 33Z', 'slate') + line('M32 37V51'),
    41,
  ),
  fence:
    plank(4, 24, 56, 12) +
    plank(4, 39, 56, 10) +
    row(3, (i) => path('M' + (8 + 18 * i) + ' 18l6 -11l6 11v38h-12Z', 'oak')),
  chair:
    box(11, 8, 42, 27, 'oak') +
    box(8, 34, 48, 11, 'gold') +
    box(11, 44, 10, 13, 'bark') +
    box(43, 44, 10, 13, 'bark') +
    line('M17 17H46M17 25H46', '#ffdb9a', 3),
  save:
    box(7, 7, 50, 50, 'jade') +
    box(17, 8, 28, 18, 'cream', 1) +
    box(18, 34, 28, 23, 'cream', 2) +
    line('M24 41H40M24 48H40', outline, 2.5) +
    box(34, 12, 6, 10, 'oak', 0),
  wet: move(leafTree, -2, 10, 0.82) + move(rain, 25, -2, 0.62),
  expand: rotate(move(arrow, -1, 13, 0.6) + move(flip(arrow), 25, 13, 0.6), -45),
  catsit:
    path('M22 48C8 50 15 36 9 34C1 31 2 61 26 56Z', 'oak') +
    path('M41 25L43 50Q53 52 50 58H20C11 56 12 43 22 36L29 23Z', 'gold') +
    path('M33 28L37 48L43 50L41 28Z', 'cream', 'none', 0) +
    line('M20 43C25 38 34 42 31 51Q38 51 37 57M37 39V51', outline, 2.8) +
    path('M25 19L25 5L36 12L43 11L52 4L51 18Q62 31 41 33Q19 33 25 19Z', 'gold') +
    line('M35 13L36 18M42 13L41 17', '#b56328', 3) +
    ellipse(43, 27, 8, 4.5, 'cream', 'none', 0) +
    dot(35, 22, 2.2, outline) +
    dot(48, 21, 2.2, outline) +
    path('M40 25H46L43 28Z', outline, 'none', 0) +
    line('M34 26L21 24M34 29L22 30M51 25L60 23M51 28L60 29', outline, 1.9),
  help:
    ellipse(32, 32, 25, 25, 'gold') +
    path('M23 22Q29 11 40 19Q46 26 36 31Q32 33 32 37', 'none', outline, 6) +
    dot(32, 46, 3.6, outline),
  portrait: rotate(hills, 90),
  landscape: hills,
  trail:
    move(rotate(toePrint, 10, 14, 16), 3, 28, 1.06) +
    move(rotate(toePrint, 24, 14, 16), 31, 2, 1.04),
  door:
    box(12, 5, 41, 53, 'cream', 4) + path('M14 8L39 13V57L14 53Z', 'oak') + dot(32, 36, 3, outline),
  search: lens,
  axe: rotate(handle + path('M17 25L48 22L54 38L14 49Z', 'slate') + line('M21 43L47 35'), -26),
  market:
    box(8, 24, 48, 30, 'oak', 3) +
    box(15, 29, 34, 13, 'bark') +
    row(5, (i) => path('M' + (7 + 10 * i) + ' 12h10l1 15q-6 9 -12 0Z', i % 2 ? 'cream' : 'rust')),
});

export async function renderSigns() {
  const defs = Object.entries(ramps)
    .map(
      ([id, [a, b, c]]) =>
        '<linearGradient id="' +
        id +
        '" x1="0%" y1="0%" x2="15%" y2="100%"><stop stop-color="#' +
        a +
        '"/><stop offset=".54" stop-color="#' +
        b +
        '"/><stop offset="1" stop-color="#' +
        c +
        '"/></linearGradient>',
    )
    .join('');
  const columns = atlasColumns;
  const rows = Math.ceil(marks.length / columns);
  const w = tilePixels * columns,
    h = tilePixels * rows;
  const body = marks
    .map((id, i) => {
      if (!mark[id]) throw Error('Missing ' + id);
      return move(
        mark[id],
        (i % columns) * tilePixels + 3,
        Math.floor(i / columns) * tilePixels + 3,
        (tilePixels - 6) / 64,
      );
    })
    .join('');
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w * 2 +
    '" height="' +
    h * 2 +
    '" viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '" stroke-linecap="round" stroke-linejoin="round"><defs>' +
    defs +
    '</defs>' +
    body +
    '</svg>';
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || process.env.CHROMIUM_PATH,
  });
  try {
    const p = await browser.newPage();
    return Buffer.from(
      await p.evaluate(
        async ({ w, h, svg }) => {
          const img = new Image();
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
          await img.decode();
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, w, h);
          const pixels = ctx.getImageData(0, 0, w, h).data;
          const parts = [];
          for (let i = 0; i < pixels.length; i += 8192)
            parts.push(String.fromCharCode(...pixels.subarray(i, i + 8192)));
          return btoa(parts.join(''));
        },
        { w, h, svg },
      ),
      'base64',
    );
  } finally {
    await browser.close();
  }
}
