// Shared deterministic world and rules. This file also ships by itself in the runtime image.
// Street/path data © OpenStreetMap contributors, ODbL. See docs/design/city/geography.md.
// WGS84 (121.490,31.239), metres east / south. Yaw zero faces east, positive clockwise.
export const VERSION = 'bund-city-v2.1',
  DUEL = 'bund-duel-v2',
  HZ = 120,
  LIMIT = 75;
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const eye = 1.68;
export const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
export const heading = (a, b) => Math.atan2(b.z - a.z, b.x - a.x);
export const mix = (a, b, f) => a + (b - a) * f;
export const between = (a, b, f) => ({ x: mix(a.x, b.x, f), z: mix(a.z, b.z, f) });
const points = (a) => a.map(([x, z]) => ({ x, z }));
// All clients, including the map, use the same abutments and quays.
export const bank = points([
  [-311, -458],
  [-319, -431],
  [-324, -410],
  [-339, -347],
  [-346, -300],
  [-348, -286],
  [-351, -248],
  [-354, -194],
  [-356, -142],
  [-353, -96],
  [-350, -50],
  [-341, 29],
  [-323, 102],
  [-299, 171],
  [-266, 248],
  [-238, 307],
  [-184, 402],
  [-148, 456],
  [-138, 469],
  [-141, 472],
  [-126, 489],
  [-114, 503],
  [-83, 539],
  [-86, 541],
  [-20, 614],
  [66, 695],
  [148, 764],
  [368, 953],
]);
export const southQuay = points([
  [-1250, -454],
  [-885, -712],
  [-795, -752],
  [-731, -763],
  [-664, -760],
  [-633, -755],
  [-578, -733],
  [-537, -720],
  [-496, -704],
  [-475, -696],
  [-461, -687],
  [-452, -677],
  [-444, -664],
  [-427, -654],
  [-409, -648],
  [-396, -639],
  [-395, -645],
  [-342, -623],
  [-321, -614],
  [-327, -590],
  [-320, -589],
  [-316, -600],
  [-306, -609],
  [-292, -613],
  [-279, -610],
  [-268, -599],
  [-264, -589],
  [-265, -576],
  [-271, -565],
  [-281, -558],
  [-296, -557],
  [-305, -559],
  [-308, -553],
  [-288, -542],
  [-295, -528],
  [-290, -526],
  [-311, -458],
]);
export const northQuay = points([
  [-1250, -690],
  [-934, -747],
  [-853, -798],
  [-751, -833],
  [-695, -835],
  [-609, -827],
  [-616, -816],
  [-551, -803],
  [-529, -782],
  [-475, -763],
  [-444, -759],
  [-420, -764],
  [-403, -756],
  [-404, -753],
  [-373, -742],
  [-377, -733],
  [-326, -716],
  [-301, -712],
  [-279, -706],
  [-232, -713],
  [-182, -702],
  [-156, -711],
  [-113, -742],
  [42, -846],
  [110, -987],
  [131, -1321],
  [239, -1703],
]);
export const zhongshan = points([
  [-377, -840],
  [-382, -812],
  [-388, -775],
  [-390.5, -752],
  [-420.5, -648],
  [-426, -620],
  [-426, -581],
  [-417, -554],
  [-405, -519],
  [-399, -491],
  [-394, -456],
  [-394, -433],
  [-396, -405],
  [-400, -381],
  [-408, -332],
  [-415, -295],
  [-421, -257],
  [-424, -228],
  [-424, -211],
  [-423, -190],
  [-421, -165],
  [-414, -109],
  [-411, -84],
  [-402, -3],
  [-399, 24],
  [-392, 88],
  [-388, 115],
  [-383.5, 139],
  [-379.5, 154],
  [-368, 180],
  [-347, 221],
  [-315, 276],
  [-303, 297],
  [-294, 315],
  [-286, 332],
  [-278, 349],
  [-258, 395],
  [-248, 417],
  [-239, 434],
  [-223, 454],
  [-194, 485],
  [-145, 534],
  [-132, 550],
  [-83, 609],
  [-73, 629],
  [66, 790],
  [128, 862],
]);
export const junctions = [
  ['北京东路', -397, -406, -679, -410, 14],
  ['滇池路', -421, -257, -610, -276, 6],
  ['南京东路', -447, -210, -645, -161, 16],
  ['九江路', -413, -96, -595, -44, 10],
  ['汉口路', -401, 8, -569, 49, 10],
  ['福州路', -379, 154, -603, 204, 11],
  ['广东路', -310, 284, -485, 350, 10],
  ['延安东路', -248, 417, -396, 482, 22],
  ['金陵东路', -133, 550, -284, 609, 11],
];
// Cross-streets on the other side of Suzhou Creek meet Daming Road.
export const streets = [
  ...junctions,
  ['北苏州路', -388, -775, -484, -801, 12],
  ['黄浦路', -388, -775, -307, -766, 11],
  ['四川中路', -688, -263, -595, -44, 13],
  ['江西中路', -793, -211, -723, -9, 12],
  ['河南中路', -953, -174, -886, 28, 21],
  ['南苏州路', -472, -619, -429, -563, 10],
  ['南苏州路', -579, -721, -472, -619, 10],
  ['南苏州路', -472, -619, -445, -607, 9],
  ['南苏州路', -445, -607, -426, -620, 9],
];
export function atZ(line, z) {
  let i = 1;
  while (i < line.length - 1 && line[i].z < z) i++;
  const a = line[i - 1],
    b = line[i];
  return mix(a.x, b.x, (z - a.z) / (b.z - a.z));
}
export const shore = (z) => atZ(bank, z);
export const deckWidth = (z) => 15.8 + Math.max(0, z - 130) * 0.007;
export const top = 3.15;
// Street and raised terrace are separated by a retaining wall. Only stair and plaza
// links span the transition. The park tapers towards the south end of the bridge.

export const lip = (z) =>
  z >= -400
    ? shore(z) - deckWidth(z)
    : z >= -480
      ? mix(shore(-400) - deckWidth(-400), -371, (-400 - z) / 80)
      : mix(-371, -396, (-480 - z) / 160);
export const streetGrade = (z) => 0.65 * clamp((-400 - z) / 180, 0, 1);
export function height(p) {
  const { x, z } = p;
  if (z < -646)
    return (
      0.65 +
      0.55 *
        clamp(1 - Math.abs(z + 698) / 52, 0, 1) *
        (Math.abs(x + 420.5 + (z + 648) * 0.288) < 14 ? 1 : 0)
    );
  return mix(streetGrade(z), top, clamp((x - lip(z) + 8) / 8, 0, 1));
}

export const nodes = Object.create(null),
  paths = [];
const graph = new Map(),
  tiles = new Map();
const key = (x, z) => (x + 1024) * 4096 + z;
const cell = (n) => Math.floor(n / 16);
function lane(type, radius, ...rows) {
  const chain = [];
  let a;
  for (const row of rows) {
    let b;
    if (typeof row === 'string') {
      b = nodes[row];
      if (!b) throw Error('Unknown place ' + row);
    } else {
      const [id, x, z] = row;
      if (nodes[id]) throw Error('Duplicate place ' + id);
      b = nodes[id] = { id, x, z };
      graph.set(b, []);
    }
    if (a) {
      const length = distance(a, b),
        edge = { a, b, type, radius, length, dx: b.x - a.x, dz: b.z - a.z };
      if (length < 0.01) throw Error('Degenerate path ' + a.id);
      graph.get(a).push([b, length]);
      graph.get(b).push([a, length]);
      paths.push(edge);
      for (
        let x = cell(Math.min(a.x, b.x) - radius - 1);
        x <= cell(Math.max(a.x, b.x) + radius + 1);
        x++
      )
        for (
          let z = cell(Math.min(a.z, b.z) - radius - 1);
          z <= cell(Math.max(a.z, b.z) + radius + 1);
          z++
        ) {
          const k = key(x, z);
          if (!tiles.has(k)) tiles.set(k, []);
          tiles.get(k).push(edge);
        }
    }
    chain.push(b);
    a = b;
  }
  return chain;
}
lane(
  'terrace',
  5.25,
  ['parkLook', -333, -400],
  ['parkBend', -347, -346],
  ['beijing', -354, -300],
  ['garden', -357, -273],
  ['plazaN', -360, -230],
  ['view', -361, -210],
  ['plazaS', -362, -190],
  ['curve', -364, -142],
  ['jiuView', -361, -96],
  ['bay', -358, -50],
  ['hankou', -353, -5],
  ['clock', -348, 30],
  ['dome', -338, 73],
  ['arc', -331, 102],
  ['fuzhou', -319, 137],
  ['bullView', -307, 171],
  ['bund6', -294, 203],
  ['guangdong', -265, 269],
  ['corner', -247, 307],
  ['bund1', -219, 357],
  ['yanan', -193, 402],
  ['signalView', -175, 429],
  ['pier', -158, 455],
);
lane(
  'square',
  3.8,
  ['parkGate', -360, -404],
  ['gardenSlope', -367, -394],
  ['flower', -382, -315],
  ['beds', -389, -278],
  ['gate', -395, -278],
  ['northRail', -398, -248],
  ['chenN', -400, -227],
  ['chen', -400, -210],
  ['chenS', -400, -201],
  ['bench', -398, -178],
  ['jiuN', -394, -112],
  ['jiuS', -392, -85],
  ['jiu', -392, -77],
  ['palm', -377, -76],
  ['customs', -370, -11],
  ['guild', -359, 51],
  ['hsbc', -355, 72],
  ['kiosk', -376, 78],
  ['southBank', -361, 136],
  ['bank', -355, 157],
  ['copper', -347, 166],
  ['bull', -346, 174],
  ['pine', -318, 234],
  ['fork', -300, 224],
  ['gateS', -277, 274],
  'guangdong',
);
const westWalk = lane(
  'walk',
  3.1,
  ['westPark', -461, -594],
  ['turn', -435, -549],
  ['cornerN', -421, -518],
  ['gateWest', -414, -469],
  ['beijingN', -414, -418],
  ['beijingS', -415, -406],
  ['broad', -423, -342],
  ['bankChina', -431, -297],
  ['dianchi', -439, -257],
  ['peace', -442, -231],
  ['hotel', -445, -220],
  ['nanjing', -447, -210],
  ['palace', -445, -198],
  ['no19', -443, -188],
  ['aia', -437, -142],
  ['jiuWestN', -432, -107],
  ['jiuWestS', -428, -81],
  ['no15', -421, -38],
  ['hanN', -416, -1],
  ['hanS', -416, 10],
  ['no13', -412, 41],
  ['no12', -403, 106],
  ['fuN', -398, 142],
  ['fuS', -395, 158],
  ['no7', -382, 188],
  ['no6', -362, 226],
  ['guangN', -329, 283],
  ['guangS', -317, 304],
  ['no3', -302, 330],
  ['no2', -290, 359],
  ['no1', -276, 401],
);
lane(
  'pedestrian',
  6.1,
  'nanjing',
  ['nanjing0', -486, -204],
  ['nanjing1', -537, -193],
  ['nanjing2', -584, -181],
  ['nanjing3', -610, -173],
  ['sichuanEast', -636, -164],
);
lane('crossing', 5.25, 'sichuanEast', ['sichuan', -645, -161], ['sichuanWest', -655, -157]);
lane(
  'pedestrian',
  5.8,
  'sichuanWest',
  ['church', -683, -147],
  ['central', -704, -140],
  ['jiangxiEast', -753, -125],
);
lane('crossing', 5.3, 'jiangxiEast', ['jiangxi', -761, -122], ['jiangxiWest', -769, -119]);
lane(
  'pedestrian',
  6.4,
  'jiangxiWest',
  ['mall', -783, -114],
  ['mallWest', -849, -91],
  ['henan', -900, -69],
);
lane(
  'park',
  2.8,
  'parkGate',
  ['park', -383, -418],
  ['green', -382, -447],
  ['ginkgo', -384, -480],
  ['memorialGate', -390, -510],
  ['pineN', -402, -550],
  ['knot', -412, -585],
  ['west', -419, -617],
  ['south', -418, -635],
  ['bridgeS', -412, -645.5],
);
lane(
  'park',
  2.85,
  'parkLook',
  ['grove', -334, -438],
  ['parkRim', -319, -466],
  ['parkSeat', -315, -476],
  ['gateNorth', -299, -528],
  ['stone', -312, -548],
  ['cross', -322, -566],
  ['bankNorth', -332, -585],
  ['confluence', -328, -612],
  ['suzhou', -392, -640],
  ['quay', -394, -635],
  ['jetty', -403, -638],
  'bridgeS',
);
lane(
  'park',
  2.8,
  'parkGate',
  ['circle', -359, -440],
  ['lawn', -366, -462],
  ['slope', -378, -511],
  ['path', -386, -536],
  ['plum', -393, -558],
  ['ramp', -410, -622],
  'jetty',
);
lane('park', 2.4, 'path', ['shade', -353, -552], 'cross');
lane('park', 2.35, 'shade', ['gardenSeat', -337, -516], 'parkSeat');
lane('park', 2.6, 'circle', ['groveN', -346, -451], 'grove', ['groveS', -347, -429], 'circle');
lane('park', 2.6, 'bridgeS', 'ramp');
lane('park', 2.6, 'memorialGate', 'slope');
lane(
  'park',
  2.5,
  'stone',
  ['arch', -312, -563],
  ['monument', -305, -573],
  ['lookS', -292, -567],
  ['lookE', -277, -574],
  ['lookNE', -274, -590],
  ['lookN', -287, -602],
  ['lookNW', -301, -599],
  ['heroes', -309, -586],
  'monument',
);
lane('park', 2.5, 'heroes', ['neck', -318, -581], 'bankNorth');
lane(
  'bridge',
  1.37,
  'bridgeS',
  ['bridge', -397, -697.5],
  ['bridgeN', -382, -749.5],
  ['north', -380, -760],
  ['astor', -376, -764],
  ['inn', -369, -765.5],
);
lane(
  'bridge',
  1.37,
  ['gardenBridge', -429, -650.5],
  ['bridgeWest', -414, -702.5],
  ['hotelN', -399, -754.5],
  ['mansions', -399, -759],
  ['hotelGate', -411, -765],
);
lane(
  'walk',
  2.55,
  'gardenBridge',
  ['roadBend', -433, -631],
  ['southWest', -436, -622],
  ['bend', -443, -617],
  ['riverside', -458, -617],
  'westPark',
);
lane(
  'walk',
  2.75,
  'gardenBridge',
  ['stroll', -450, -660],
  ['southView', -459, -676],
  ['embassy', -472, -689],
  ['suWest', -490, -697],
);
lane('crossing', 2.1, 'beijingN', 'park');
lane('crossing', 2.25, 'peace', ['roadN', -412, -230], 'chenN');
// Bridge approach links. Keep the banks connected across the intersections,
// never through the trusses. The two signalised crossing nodes on the north
// bank belong to the roadway, not to the hotel entrances.
lane('crossing', 1.82, 'west', ['southSignal', -426, -620], 'southWest');
lane('crossing', 1.88, 'astor', ['huangpuLine', -375, -773], ['astorGate', -373, -782]);
lane('crossing', 1.82, 'hotelGate', ['hotelDoor', -407, -779], ['hotelCorner', -405, -787]);
lane('walk', 1.62, 'astorGate', ['damingEast', -378, -783]);
lane('crossing', 1.88, 'damingEast', ['damingWest', -396, -786]);
lane('walk', 1.62, 'damingWest', 'hotelCorner', ['broadway', -435, -792]);
lane('walk', 1.86, 'astorGate', ['museum', -345, -777], ['museumEast', -322, -773]);
lane('crossing', 2.25, 'no19', ['roadS', -410, -192], 'chenS');
lane('crossing', 2.1, 'jiuWestN', ['roadJ', -403, -111], 'jiuN');
lane('crossing', 2.1, 'jiuWestS', ['jiuE', -399, -86], 'jiuS');
lane('crossing', 2.1, 'hanN', ['hanE', -385, -5], 'customs');
lane('crossing', 2.1, 'fuN', ['fuE', -369, 136], 'southBank');
lane('crossing', 2.1, 'guangN', ['guangE', -302, 267], 'gateS');
lane('crossing', 2.1, 'guangS', ['guangE2', -291, 290], 'gateS');
lane('crossing', 2.1, 'no1', ['yananE', -247, 390]);
lane(
  'square',
  4.5,
  'gateS',
  ['willow', -256, 321],
  ['bund', -229, 368],
  ['rise', -212, 399],
  ['signal', -197, 420],
  ['compass', -184, 441],
  'pier',
);
lane('square', 4.1, 'yananE', ['mast', -239, 392.057], 'rise');
lane('stairs', 4, 'rise', 'yanan');
lane('stairs', 4, 'signal', 'signalView');
lane('stairs', 3.5, 'bund', 'bund1');
lane('stairs', 3.5, 'bull', ['finances', -331, 168], 'bullView');
lane('plaza', 5.2, 'bank', 'finances', 'fuzhou');
lane('stairs', 3.5, 'hsbc', 'dome');
lane('stairs', 3.8, 'customs', 'hankou');
lane('stairs', 3.2, 'palm', 'jiuView');
lane('plaza', 6.0, 'chenN', ['statueN', -381, -232], 'plazaN');
lane('plaza', 6.0, 'chen', ['steps', -383, -210], 'view');
lane('plaza', 6.0, 'chenS', ['statueS', -382, -194], 'plazaS');
lane('plaza', 9.2, 'statueN', 'steps', 'statueS');
lane('stairs', 4.8, 'beds', ['terraceN', -372, -283], 'garden');
lane('park', 5.5, 'parkGate', 'parkLook');

// Continue around the ferry entrance and the Jinling Road crossing.
// Neither the pontoon nor the ferry route is walkable water.
lane(
  'terrace',
  4.6,
  'pier',
  ['pierBend', -145, 478],
  ['ferryLook', -137, 489],
  ['ferryGate', -129, 501],
  ['landing', -117, 519],
);
lane('plaza', 3.5, 'pierBend', ['pierPath', -148, 488], ['pierStairs', -133, 502], 'ferryGate');
lane('stairs', 2.9, 'pierStairs', ['ferryRoad', -133, 523], ['jettyS', -121, 523], 'landing');
lane(
  'walk',
  2.6,
  'no1',
  ['westY', -265, 417],
  ['westBridge', -256, 443],
  ['westCurve', -252, 453],
  ['westEnd', -244, 456],
  ['pierW', -236, 465],
);
lane(
  'crossing',
  2.2,
  'pierW',
  ['pierLine', -228, 458],
  ['pierEast', -219, 450],
  ['pierE', -212, 444],
);
lane('square', 3.2, 'pierE', ['towerS', -193, 453], 'compass');
lane(
  'crossing',
  2.3,
  'ferryRoad',
  ['jinE', -139, 528],
  ['jinW', -153, 540],
  ['jinling', -162, 547],
);
lane(
  'walk',
  2.35,
  'jinling',
  ['jinS', -159, 557],
  ['jinSE', -153, 564],
  ['jinSW', -145, 573],
  ['jinCorner', -135, 574],
);
lane(
  'crossing',
  2.2,
  'jinCorner',
  ['jinLine', -127, 569],
  ['jinSide', -111, 557],
  ['jinSouth', -105, 553],
);
lane('square', 3, 'jinSouth', 'landing');

export const fixtures = [
  ['sculpture', -385, -225, 2.4],
  ['bull', -352, 168, 2.65],
  ['obelisk', -291, -585, 9],
  ['tower', -211, 426, 7],
].map(([kind, x, z, r]) => ({ kind, x, z, r }));
export const lamps = [],
  seats = [];
for (const segment of paths.filter((p) => p.type === 'terrace')) {
  const count = Math.max(1, Math.round(segment.length / 23));
  for (let i = 0; i < count; i++) {
    const { z } = between(segment.a, segment.b, (i + 0.5) / count),
      x = shore(z);
    const lamp = { x: x - 2.05, z, r: 0.49, kind: 'lamp' };
    lamps.push(lamp);
    if (lamps.length % 2 === 0)
      seats.push({ x: x - deckWidth(z) + 1.45, z, r: 1.21, kind: 'seat' });
  }
}
// Street furniture belongs to the walkable world. Rendering, collision
// and offline / server replay all consume exactly these positions.
export const streetLights = [],
  parkLights = [],
  trees = [];
const streetPosts = [];
function clearWalk(point, minimum) {
  return !paths.some(
    (e) => projection(point, e).d < Math.max(minimum, e.type === 'crossing' ? e.radius + 0.54 : 0),
  );
}
for (const side of [-1, 1]) {
  for (let z = -564; z < 772; z += 7) {
    if (junctions.some((j) => Math.abs(j[2] - z) < 15)) continue;
    const x = atZ(zhongshan, z);
    const slope = (atZ(zhongshan, z + 1) - atZ(zhongshan, z - 1)) * 0.5;
    const light = (z + 564) % 28 === 0;
    if (!light && (z + 564) % 14 === 0) continue;
    for (const margin of [12.6, 14.35, 15.68]) {
      const p = { x: x + side * (margin + 0.9 * Math.abs(slope)), z, r: light ? 0.38 : 0.45 };
      if (!clearWalk(p, 1.48)) continue;
      if (light) streetLights.push(p);
      else trees.push(p);
      break;
    }
  }
}
for (const [i, line] of junctions.entries()) {
  const z = line[2] + (i === 2 ? -16 : 13),
    x = atZ(zhongshan, z);
  streetPosts.push({ x: x + 12.57, z, r: 0.34 });
  for (const side of [-1, 1]) streetPosts.push({ x: x + 11.65 * side, z: z - 1, r: 0.34 });
}
for (let z = -417; z > -616; z -= 6.25) {
  for (const x of [lip(z) + 12 + 6 * Math.sin(z), lip(z) + 26 + 9 * Math.cos(z * 1.43)]) {
    if (x < shore(z) - 3 && clearWalk({ x, z }, 4.15)) trees.push({ x, z, r: 0.47 });
  }
}
for (let i = 0; i < 67; i++) {
  const z = -421 - i * 2.86;
  const x = lip(z) + 9 + (0.5 * Math.sin(i * 18.13) + 0.5) * Math.max(0, shore(z) - lip(z) - 15);
  if (
    clearWalk({ x, z }, 4.2) &&
    trees.every((p) => distance(p, { x, z }) > 3.2) &&
    distance({ x, z }, fixtures[2]) > 21
  )
    trees.push({ x, z, r: 0.44 });
}
for (const edge of paths) {
  if (edge.type !== 'park' && edge.type !== 'pedestrian') continue;
  for (let j = 7; j < edge.length; j += 20) {
    for (const k of [1, -1]) {
      const p = along([edge.a, edge.b], j, k * (edge.radius + 0.26));
      if (
        !clearWalk(p, 1.45) ||
        parkLights.some((o) => distance(o, p) < 8) ||
        trees.some((o) => distance(o, p) < 2) ||
        p.x >= shore(p.z) - 0.8
      )
        continue;
      parkLights.push({ ...p, r: 0.34 });
      break;
    }
  }
}
const obstacleTiles = new Map();
for (const o of [
  ...fixtures,
  ...lamps,
  ...seats,
  ...trees,
  ...streetLights,
  ...parkLights,
  ...streetPosts,
]) {
  for (let i = cell(o.x - o.r - 1); i <= cell(o.x + o.r + 1); i++)
    for (let j = cell(o.z - o.r - 1); j <= cell(o.z + o.r + 1); j++) {
      const k = key(i, j);
      if (!obstacleTiles.has(k)) obstacleTiles.set(k, []);
      obstacleTiles.get(k).push(o);
    }
}
export function projection(p, e) {
  const t = clamp(((p.x - e.a.x) * e.dx + (p.z - e.a.z) * e.dz) / (e.length * e.length), 0, 1);
  const foot = between(e.a, e.b, t);
  return { foot, t, edge: e, d: distance(foot, p) };
}
export function locate(p) {
  let best;
  for (const e of tiles.get(key(cell(p.x), cell(p.z))) || paths) {
    const h = projection(p, e);
    if (!best || h.d < best.d) best = h;
  }
  return best;
}
export function constrain(p) {
  let best = Infinity,
    closest;
  const edges = tiles.get(key(cell(p.x), cell(p.z))) || paths;
  for (const e of edges) {
    const t = clamp(((p.x - e.a.x) * e.dx + (p.z - e.a.z) * e.dz) / (e.length * e.length), 0, 1);
    const x = e.a.x + t * e.dx,
      z = e.a.z + t * e.dz,
      dx = p.x - x,
      dz = p.z - z,
      d2 = dx * dx + dz * dz;
    if (d2 <= e.radius * e.radius) return p;
    const d = Math.sqrt(d2),
      delta = d - e.radius;
    if (delta < best) {
      best = delta;
      closest = { x: x + (dx * e.radius) / d, z: z + (dz * e.radius) / d };
    }
  }
  return closest;
}
// Free exploration includes the full paved apron, not just the route used
// to place clues and score replays. At a junction choose the nearest point
// of the union so walking parallel to the kerb never snaps to a lane end.
export const stairRails = [-235, -217, -199, -186];
export const flights = [-230, -210, -190, 137, -11, 72, 172].map((z) => {
  const half = z > -251 && z < -172 ? 10 : 3.3;
  return { z, half, start: lip(z - half) - 8, end: lip(z + half) - 8 };
});
// The surface is 10.8 m either side of the centre line. Leave 60 cm
// for the kerb and the walker's body, also on the diagonal bends.
export function curbAt(z, side) {
  const slope = (atZ(zhongshan, z + 1) - atZ(zhongshan, z - 1)) * 0.5;
  return atZ(zhongshan, z) + side * 11.4 * Math.hypot(1, slope);
}
function promenadeLimit(p) {
  const nearest = constrain(p);
  if (nearest === p || p.z < -406.1 || p.z > 455.1) return nearest;
  let result = nearest,
    best = distance(p, nearest);
  const band = (minZ, maxZ, lo, hi) => {
    const x = clamp(p.x, lo, hi),
      z = clamp(p.z, minZ, maxZ);
    const d = Math.hypot(x - p.x, z - p.z);
    if (lo <= hi && d < best) {
      best = d;
      result = d ? { x, z } : p;
    }
  };
  const z = clamp(p.z, -406, 455);
  const road = atZ(zhongshan, z);
  if (p.x < road) {
    band(-406, 401, atZ(westWalk, z) - 2.85, curbAt(z, -1));
  } else {
    const wall = lip(z),
      curb = curbAt(z, 1);
    band(-400, 455, wall + 1, shore(z) - 0.68);
    band(-400, 455, curb, wall - 8.7);
    // At the bottom of a flight, use the rendered opening even where the
    // nearest navigation segment meets the steps at an angle.
    for (const f of flights) {
      if (Math.abs(z - f.z) <= f.half + 0.06)
        band(f.z - f.half, f.z + f.half, curb, shore(z) - 0.68);
    }
  }
  return result;
}
function railAt(p) {
  if (p.z <= -236 || p.z >= -185) return;
  for (const z of stairRails) {
    if (Math.abs(p.z - z) >= 0.28) continue;
    const x = lip(z);
    if (p.x >= x - 8.25 && p.x <= x + 0.25) return { x, z };
  }
}
// Check short connector segments from free pavement to the route graph.
// Keep the same 25 cm interval for the entire connector and for the
// 11 m arrow preview. Rescaling the interval to fit the segment can miss
// a corner where the park path joins a wider plaza.
export function walkable(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const lengthSquared = dx * dx + dz * dz;
  const length = Math.sqrt(lengthSquared);
  for (let i = 0; i < length; i += 0.25) {
    const p = between(a, b, Math.min(1, (i + 0.25) / length));
    if (
      distance(p, promenadeLimit(p)) > 0.004 ||
      railAt(p) ||
      (p.z >= -458 && p.x > shore(p.z) - 0.679)
    )
      return false;
    for (const o of obstacleTiles.get(key(cell(p.x), cell(p.z))) || []) {
      if (Math.abs(p.x - o.x) > o.r + 0.17 || Math.abs(p.z - o.z) > o.r + 0.17) continue;
      // Test closest approach, including a grazing contact between samples.
      const t = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / lengthSquared, 0, 1);
      if (Math.hypot(a.x + t * dx - o.x, a.z + t * dz - o.z) < o.r - 0.001) return false;
    }
  }
  return true;
}
export function walk(cam, vx, vz, seconds, sprint = false, roam = false) {
  if (!seconds || (!vx && !vz)) return;
  const stride = (sprint ? 6.2 : 3.45) / Math.max(1, Math.hypot(vx, vz)) / HZ;
  const steps = Math.round(seconds * HZ);
  let barrier;
  for (let i = 0; i < steps; i++) {
    const next = { x: cam.x + stride * vx, z: cam.z + stride * vz };
    const p = roam ? promenadeLimit(next) : constrain(next);
    barrier = p === next ? undefined : 'edge';
    const rail = roam && railAt(p);
    if (rail) {
      if (cam.x <= rail.x - 8.25) p.x = rail.x - 8.25;
      else if (cam.x >= rail.x + 0.25) p.x = rail.x + 0.25;
      else p.z = rail.z + (cam.z < rail.z ? -0.28 : 0.28);
      barrier = 'handrail';
    }
    for (const o of obstacleTiles.get(key(cell(p.x), cell(p.z))) || []) {
      const dx = p.x - o.x,
        dz = p.z - o.z;
      if (Math.abs(dz) >= o.r || Math.abs(dx) >= o.r) continue;
      const d = Math.hypot(dx, dz);
      if (d < o.r && d > 0) {
        barrier =
          o.kind || (trees.includes(o) ? 'tree' : streetPosts.includes(o) ? 'post' : 'lamp');
        p.x = o.x + (dx * o.r) / d;
        p.z = o.z + (dz * o.r) / d;
      }
    }
    cam.x = p.z >= -458 ? Math.min(shore(p.z) - 0.68, p.x) : p.x;
    if (cam.x < p.x) barrier = 'river';
    cam.z = p.z;
  }
  return barrier;
}
export function visible(a, b) {
  const len = distance(a, b);
  if (len < 1) return true;
  const h0 = height(a) + eye,
    h1 = height(b) + 1.2;
  for (let i = 1; i < len; i += 1.2) {
    const p = between(a, b, i / len);
    if (height(p) > mix(h0, h1, i / len) + 0.1 || fixtures.some((o) => distance(p, o) < o.r - 0.25))
      return false;
  }
  return true;
}

// Routes are resolved against the nearest point of each edge, not the closest landmark.
// A destination can be a pedestrian, a piece of evidence or a named place.
export const resolve = (id) => (typeof id === 'string' ? nodes[id] : id);
export function route(from, to) {
  const start = resolve(from),
    finish = resolve(to),
    s = locate(start),
    e = locate(finish);
  if (s.edge === e.edge) return [start, finish];
  const cost = new Map(),
    prev = new Map(),
    queue = new Set();
  for (const n of [s.edge.a, s.edge.b]) {
    cost.set(n, distance(start, n));
    queue.add(n);
  }
  let end,
    best = Infinity;
  while (queue.size) {
    let u,
      d = Infinity;
    for (const n of queue)
      if (cost.get(n) < d) {
        u = n;
        d = cost.get(n);
      }
    if (d >= best) break;
    queue.delete(u);
    if (u === e.edge.a || u === e.edge.b) {
      const total = d + distance(u, finish);
      if (total < best) {
        best = total;
        end = u;
      }
    }
    for (const [v, length] of graph.get(u)) {
      const next = d + length;
      if (next >= (cost.get(v) ?? Infinity)) continue;
      cost.set(v, next);
      prev.set(v, u);
      queue.add(v);
    }
  }
  if (!end) throw Error('No path between banks');
  const result = [finish];
  for (let n = end; n; n = prev.get(n)) if (distance(n, result.at(-1)) > 0.025) result.push(n);
  if (distance(start, result.at(-1)) > 0.025) result.push(start);
  return result.reverse();
}
export function pathLength(path) {
  let d = 0;
  for (let i = 1; i < path.length; i++) d += distance(path[i - 1], path[i]);
  return d;
}
export function along(path, metres, lateral = 0, walking = false) {
  let a = path[0],
    b = a;
  for (let i = 1; i < path.length; i++) {
    b = path[i];
    const length = distance(a, b);
    if (metres <= length || i === path.length - 1) {
      let yaw = heading(a, b);
      const p = between(a, b, clamp(metres / (length || 1), 0, 1));
      if (walking) {
        // Start the turn on the approach, cross the vertex at the mean
        // tangent and finish on departure. Offset footpaths meet continuously.
        const blend = Math.min(2.4, length * 0.5);
        if (i > 1 && metres < blend)
          yaw += wrap(heading(path[i - 2], a) - yaw) * 0.5 * (1 - metres / blend);
        if (i + 1 < path.length && length - metres < blend)
          yaw += wrap(heading(b, path[i + 1]) - yaw) * 0.5 * (1 - (length - metres) / blend);
      }
      return { x: p.x - Math.sin(yaw) * lateral, z: p.z + Math.cos(yaw) * lateral, yaw };
    }
    a = b;
    metres -= length;
  }
  return { x: a.x, z: a.z, yaw: 0 };
}
export function camera(point = 'view', yaw = 0, pitch = 0.085) {
  const { x, z } = resolve(point);
  return { x, z, yaw, pitch, zoom: 1 };
}
export const places = {
  view: ['陈毅广场', '北接黄浦公园，向西穿过中山东一路就能进入南京东路步行街。', 0, 0.156],
  peace: ['和平饭店北楼', '中山东一路 20 号。铜绿色尖顶立在南京东路北侧。', -2.87, 0.53],
  nanjing: ['南京东路', '从外滩向西，路的两旁分别是和平饭店南楼和北楼。', 2.94, 0.1],
  clock: ['海关大楼', '中山东一路 13 号。钟楼南边紧挨着原汇丰银行大楼。', 3.02, 0.45],
  dome: ['原汇丰银行大楼', '中山东一路 12 号。穹顶与柱廊之间，正对着黄浦江。', 2.71, 0.3],
  bullView: ['金融广场', '下台阶到西侧看铜牛。向北经过福州路口后是穹顶与钟楼。', -3.01, -0.028],
  mast: ['外滩信号台', '延安东路附近的气象信号台，曾用旗帜给往来船只传递天气信息。', 0.881, 0.399],
  parkLook: ['黄浦公园', '沿江北行，在园子尽头可见苏州河汇入黄浦江。', -1.31, 0.03],
  gateNorth: [
    '人民英雄纪念塔',
    '纪念塔位于黄浦公园的北端，沿苏州河向西可以到外白渡桥。',
    -1.43,
    0.38,
  ],
  suzhou: ['苏州河口', '西面是外白渡桥，沿岸往东可以绕到纪念塔。', -2.15, 0.06],
  bridgeS: ['外白渡桥', '钢桁架桥跨越苏州河，南接中山东一路，北通大名路一带。', -1.33, 0.035],
  inn: [
    '浦江饭店',
    '黄浦路上的浦江饭店旧址，如今是中国证券博物馆。隔着大名路可以看到上海大厦。',
    -1.17,
    0.29,
  ],
  statueN: ['陈毅雕像', '广场临江的一侧是亲水平台，雕像对面就是南京东路的东端。', 2.097, 0.26],
  mansions: ['上海大厦', '走外白渡桥西侧的人行道，在桥北转向西即可看到上海大厦。', -2.01, 0.598],
  copper: ['外滩金融牛', '铜牛面向东南，尾巴向上卷曲。转身便可登上亲水平台。', 2.76, -0.047],
  ferryGate: ['金陵东路渡口', '东金线从这一带过江，去往浦东的东昌路渡口。', -0.894, 0.09],
  sichuan: [
    '四川中路口',
    '南京东路步行街从这里向东延伸，穿过和平饭店南北楼之间便到了外滩。',
    -0.321,
    0.106,
  ],
  henan: [
    '河南中路口',
    '南京东路站附近。沿步行街向东，依次经过江西中路、四川中路，便能看见江岸。',
    -0.393,
    0.085,
  ],
};
export const viewpoints = Object.keys(places);
// Shared landing pages start a normal walk, with a destination already set.
export const walks = {
  architecture: ['clock', 'peace'],
  bridges: ['bridgeS', 'inn'],
  skyline: ['view', 'mast'],
  shopping: ['henan', 'view'],
};
export const arrive = (id) => camera(id, places[id][2], places[id][3]);
export function area(p) {
  let nearest = 'view',
    d = Infinity;
  for (const id of viewpoints) {
    const l = distance(nodes[id], p);
    if (l < d) {
      d = l;
      nearest = id;
    }
  }
  if (distance(p, nodes.jiangxi) < 15) return '江西中路口';
  if (p.x < -458 && p.z > -250 && p.z < -49 && d > 15) return '南京东路步行街';
  if (p.z < -775 && p.x > -378) return '黄浦路';
  if (p.z < -780 && p.x < -398) return '北苏州路';
  if (p.z < -645 && p.z > -754 && p.x > -430) return '外白渡桥';
  return places[nearest][0];
}
export const towers = {
  pearl: [501, -321, 468],
  maojin: [1086, 194, 420.5],
  finance: [1242, 269, 492],
  shanghai: [1067, 386, 632],
};
// Three parallel courses bend with the channel. Travel continues around
// the headlands outside the play area before a vessel re-enters view.
const fairway = points([
  [655, -1620],
  [281, -1180],
  [66, -800],
  [-68, -522],
  [-135, -234],
  [-125, -61],
  [-66, 126],
  [32, 303],
  [217, 532],
  [490, 805],
  [925, 1200],
]);
export const ferry = (t, lane = 0) => {
  const z = 1200 - ((t * (lane === 1 ? -4.6 : 5.3) + 1395 + lane * 357 + 282000) % 2820);
  return [atZ(fairway, z) + (lane === 1 ? 68 : lane === 2 ? -54 : 0), -2.48, z];
};

// Place capabilities. Modes ask for a path between two named places, then
// measure along it. Changing the curve, grade or number of segments is safe.
const lines = new Map();
export function itinerary(a, b) {
  const key = a + '|' + b;
  if (!lines.has(key)) {
    const path = route(a, b),
      length = pathLength(path);
    lines.set(key, { path, length, point: (metres, side = 0) => along(path, metres, side) });
  }
  return lines.get(key);
}
const ahead = (line, d = 0) => {
  const p = line.point(d);
  return camera(p, p.yaw, -0.087);
};
export const modes = {
  detect: ['侦探破案', '翻看物证，回放现场，打开封存箱', '案'],
  tail: ['人群追踪', '辨认行装，避开回头，赶在离开前截住', '踪'],
  odd: ['异常搜寻', '循街找出违背常理的东西', '异'],
  duel: ['瞬间记忆', '记住陈设，抢先点出被换掉的物件', '决'],
  free: ['自由漫游', '认路、听钟、漫步江边', '游'],
};
// Case authors bind a story to names and evidence, never to coordinates.
// Marks are placed on two sides of the token; the last key depends on both.
export const cases = [
  {
    method: 'swap',
    title: '空了的琴箱',
    zone: '陈毅广场',
    start: 'plazaS',
    end: 'northRail',
    lead: '露天演奏散场后，琴箱里只剩一张寄存牌。是谁换走了小提琴？',
    item: '黄铜寄存牌',
    face: '琴行 · 柜 17',
    back: '第 4 排　缺口朝右',
    hint: '排号在前，柜号在后',
    code: '417',
    reasoning: '调包时锁扣断了。谁最后背上了与锁扣同色的包？',
    direction: '沿台阶下到广场，往北走至花坛旁。',
    wrap: '琴箱没有离开外滩。调包的人撬断了锁扣，带着琴从人群边缘溜下了台阶。',
  },
  {
    method: 'watch',
    title: '快了五分钟',
    zone: '海关钟楼',
    start: 'dome',
    end: 'palm',
    lead: '展柜失窃，现场只留下一枚坏掉的怀表。钟楼报时的瞬间，有人穿过了江边。',
    item: '铜壳怀表',
    face: '表针停在 8:17',
    back: '怀表快五分钟',
    hint: '输入正确时间，小时只占一格',
    code: '812',
    invert: true,
    reasoning: '表快五分钟。失窃的整分，谁正经过展柜？拖动时间条核对。',
    direction: '往北过钟楼，从汉口路口下台阶到树荫下。',
    wrap: '怀表的时间制造了不在场假象。扣掉快出的五分钟，调包时刻恰好落在回放里。',
  },
  {
    method: 'seal',
    title: '桥头的假印',
    zone: '黄浦公园',
    start: 'parkSeat',
    end: 'suzhou',
    lead: '展览开幕前，纪念章被换成了赝品。印面还粘着刚印出的倒字。',
    item: '回纹印章',
    face: '印面 · 362',
    back: '从右向左读',
    hint: '将印面上的三位数倒过来',
    code: '263',
    reasoning: '有人踩过印泥。看地面，哪一串脚印和印泥同色？',
    direction: '从纪念塔西侧绕到苏州河口，往桥南走。',
    wrap: '桥头查获了原章。造假者照抄了印面上的数字，忘了盖出的顺序正好相反。',
  },
  {
    method: 'flags',
    title: '消失的旗语',
    zone: '外滩信号台',
    start: 'yanan',
    end: 'gateS',
    lead: '展出的航海日志不见了。铜片上留下了一条被打乱的旗语。',
    item: '航标铜片',
    face: '东 6　西 9　北 2',
    back: '北 → 东 → 西',
    hint: '按背面方位顺序读正面的数',
    code: '269',
    invert: true,
    reasoning: '读三次旗语，找出按照「北、东、西」发信的人。',
    direction: '往北，沿岸线到广东路过街点。',
    wrap: '日志被藏在了广东路口。被故意颠倒的旗序暴露了取走日志的人。',
  },
];
const chases = [
  ['人海中的暗号', '陈毅广场', 'plazaS', 'jiuView', 1.98],
  ['灯下急转', '江畔弯道', 'arc', 'gateS', 2.35],
  ['钢桥背影', '外白渡桥', 'bridgeS', 'inn', 2.66],
  ['绿屋顶之下', '南京东路', 'sichuan', 'chenN', 2.83],
];
const changes = [
  ['倒流的江风', '海关钟楼', 'clock', 'jiuView', 2],
  ['商街怪谈', '南京东路', 'nanjing', 'nanjing2', 3],
  ['静止的风', '江畔弯道', 'bund1', 'guangdong', 3],
  ['午夜巡查', '陈毅广场', 'plazaN', 'curve', 4],
];
export const missions = [
  ...cases.map((c, i) => ({ ...c, mode: 'detect', id: String(i + 1), seconds: 240 })),
  ...chases.map(([title, zone, start, end, speed], i) => ({
    title,
    zone,
    start,
    end,
    speed,
    id: String(i + 5),
    mode: 'tail',
    seconds: 180,
    lead: '三人刚刚分开。认出指定的外套和背包，别让目标发现你，最后一段再冲刺。',
  })),
  ...changes.map(([title, zone, start, end, need], i) => ({
    title,
    zone,
    start,
    end,
    need,
    id: String(i + 9),
    mode: 'odd',
    seconds: 110 - i * 8,
    lead: '沿街放着几件不太对劲的东西。留意它们的方向、位置和运动。三次误判会结束搜寻。',
  })),
];
export const race = (seed) => ({
  id: 'duel',
  mode: 'duel',
  title: '瞬间记忆',
  seconds: LIMIT,
  seed: seed >>> 0,
});
export const unbound = { id: 'free', mode: 'free', title: '自由漫游', seconds: 0 };
export const colors = ['橘红', '湖蓝', '金黄', '紫罗兰'];
export const hues = ['#ff7846', '#5ce4dc', '#ffcd44', '#dd91f5'];
export const outfits = ['卡其夹克', '牛仔外套', '深蓝西服', '枣红外套', '墨绿连帽衫', '米白毛衣'];
const kinds = ['umbrella', 'barrier', 'clock', 'case'];
export const itemNames = { umbrella: '雨伞', barrier: '路锥', clock: '座钟', case: '皮箱' };
export const phenomena = {
  umbrella: '伞面悬空了',
  barrier: '路锥在自己跳动',
  clock: '指针在逆时针走',
  case: '皮箱在空中摇摆',
};
function draw(seed, n) {
  let x = (seed + Math.imul(n + 1, 0x9e3779b9)) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
  return (x ^ (x >>> 15)) >>> 0;
}
function order(seed, n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = draw(seed, i) % (i + 1);
    [a[j], a[i]] = [a[i], a[j]];
  }
  return a;
}
const lineFor = (s) => itinerary(s.def.start, s.def.end);
const actor = (p, id, coat, bag, metres, extra = {}) => ({ ...p, id, coat, bag, metres, ...extra });
function earn(s, points) {
  s.score += points;
  s.count++;
}
function wrong(s) {
  s.misses++;
  s.score = Math.max(0, s.score - 110);
  if (s.misses >= 3 && s.def.mode !== 'duel') s.state = 'mistakes';
  return 'wrong';
}
function complete(s) {
  s.state = 'won';
  s.score += Math.max(0, Math.ceil(3 * (s.def.seconds - s.tick / HZ)));
  return 'won';
}
export const inspectable = (s, p, range = 4.6) => distance(s.cam, p) <= range && visible(s.cam, p);
const clueAt = (s) => lineFor(s).point(5.6);
export function replayFrame(s) {
  return s.freeze !== null ? s.freeze : clamp((s.tick - s.began) / (HZ * 5.4), 0, 1);
}
export const tokenColor = (s) => s.bags[s.answer ^ (s.def.invert ? 1 : 0)];
const minute = (n) => String(n).padStart(2, '0');
const flagOrder = ['北', '东', '西'];
// Each exhibit has its own puzzle. The clue on the object, the action on the
// street and the final code are derived from the same edition of the case.
function prepareCase(s) {
  const { method } = s.def,
    digits = order(s.seed + 4, 9).map((x) => x + 1);
  const edition = {};
  switch (method) {
    case 'watch': {
      const m = 10 + (draw(s.seed, 12) % 44);
      edition.face = '表针停在 8:' + minute(m + 5);
      edition.code = '8' + minute(m);
      edition.minute = m;
      break;
    }
    case 'seal': {
      const [a, b, c] = digits;
      edition.face = '印面 · ' + a + b + c;
      edition.code = '' + c + b + a;
      break;
    }
    case 'flags': {
      const [north, east, west] = digits;
      edition.face = '东 ' + east + '　西 ' + west + '　北 ' + north;
      edition.code = '' + north + east + west;
      break;
    }
  }
  s.def = { ...s.def, ...edition };
}
export function reconstruction(s) {
  const f = replayFrame(s),
    { method, minute: m } = s.def;
  if (method === 'watch') {
    const seconds = Math.floor(f * 5) - 2;
    const clock = '08:' + minute(m + (seconds < 0 ? -1 : 0)) + ':' + minute((seconds + 60) % 60);
    return {
      title: '现场时钟　' + clock,
      labels: [0, 1].map((i) =>
        (i === s.answer ? seconds === 0 : seconds === -1) ? '经过展柜' : '未在柜前',
      ),
      ready: f >= 0.4,
    };
  }
  if (method === 'seal')
    return {
      title: '印泥 · ' + colors[tokenColor(s)],
      labels: ['左侧脚印', '右侧脚印'],
      ready: f >= 0.51,
    };
  if (method === 'flags') {
    const index = Math.min(2, Math.floor(3 * f));
    const wrong = [
      [1, 0, 2],
      [0, 2, 1],
      [2, 1, 0],
    ][draw(s.seed, 21) % 3];
    const flags = [0, 1].map((i) => (i === s.answer ? index : wrong[index]));
    return {
      title: '船旗　第 ' + (index + 1) + ' / 3 组',
      labels: flags.map((d) => '旗语 · ' + flagOrder[d]),
      directions: flags.map((d) => [3, 0, 2][d]),
      ready: f >= 0.72,
    };
  }
  return { title: '锁扣 · ' + colors[tokenColor(s)], ready: f >= 0.56 };
}
function evidenceLayer(s) {
  const line = lineFor(s);
  if (s.phase === 1) {
    const f = replayFrame(s),
      method = s.def.method;
    const handoff = clamp((f - 0.29) / 0.24, 0, 1);
    const transfer = method === 'swap' && handoff > 0 && handoff < 1;
    const props = [{ ...clueAt(s), kind: 'tag' }];
    const people = [0, 1].map((i) => {
      const sign = i === 0 ? -1 : 1;
      const swap = method === 'swap',
        near = swap ? clamp((Math.abs(f - 0.41) - 0.12) * 3.4, 0, 1) : 1;
      const side = sign * (0.45 + (1.14 + f * 0.8) * near);
      const speed = method === 'watch' ? (i === s.answer ? -0.29 : 0.87) : 0;
      const metres = swap ? Math.min(0.29, f) * 6 + Math.max(0, f - 0.53) * 8 : f * 5.8;
      const p = line.point(5.2 + metres + speed, side);
      const bag = swap && handoff < 0.5 ? 1 - i : i;
      if (method === 'seal') {
        for (let j = 0; j < 9 && j * 0.6 < metres - 0.3; j++) {
          props.push({
            ...line.point(5.2 + 0.6 * j, side + (j % 2 ? 0.11 : -0.11)),
            kind: 'print',
            paint: s.bags[1 - i],
          });
        }
      }
      if (method === 'flags')
        props.push({
          ...p,
          kind: 'flag',
          paint: s.bags[i],
          angle: reconstruction(s).directions[i],
        });
      return actor(p, i + 201, i === 0 ? 1 : 4, s.bags[bag], metres, {
        ghost: true,
        passing: transfer,
      });
    });
    if (transfer) {
      for (let i = 0; i < 2; i++) {
        const point = between(people[1 - i], people[i], handoff);
        props.push({
          ...point,
          kind: 'satchel',
          paint: s.bags[i],
          altitude: 0.97 + Math.sin(Math.PI * handoff) * (i ? 0.37 : -0.21),
        });
      }
    }
    if (method === 'watch') props.push({ ...line.point(7.82), kind: 'display' });
    return { clearStage: true, people, props };
  }
  const point = s.phase === 0 ? clueAt(s) : resolve(s.def.end);
  return { props: [{ ...point, kind: s.phase === 0 ? 'case' : 'lock' }], focus: point };
}
const detect = {
  init(s) {
    prepareCase(s);
    Object.assign(s, {
      phase: 0,
      bags: order(s.seed, 4).slice(0, 2),
      answer: draw(s.seed, 7) % 2,
      paper: false,
      flipped: false,
      seen: 0,
      freeze: null,
      began: 0,
      digits: [0, 0, 0],
    });
  },
  layer: evidenceLayer,
  act(s, op, v) {
    const destination = s.phase === 0 ? clueAt(s) : nodes[s.def.end];
    if (op === 'inspect' && s.phase !== 1 && !s.paper) {
      if (!inspectable(s, destination)) return 'far';
      s.paper = true;
      if (!s.phase) s.seen |= 1;
      return 'inspect';
    }
    if (op === 'close' && s.paper) {
      s.paper = false;
      return 'close';
    }
    if (op === 'flip' && s.paper && s.phase === 0) {
      s.flipped = !s.flipped;
      s.seen |= s.flipped ? 2 : 1;
      return 'flip';
    }
    if (op === 'replay' && s.phase === 0 && s.paper) {
      if (s.seen !== 3) return 'turn';
      earn(s, 250);
      s.phase = 1;
      s.began = s.tick;
      s.paper = false;
      s.origin = { ...s.cam };
      s.cam = ahead(lineFor(s));
      return 'replay';
    }
    if (s.phase === 1) {
      if (op === 'scrub' && v >= 0 && v <= 100) {
        s.freeze = v / 100;
        return 'scrub';
      }
      if (op === 'replay') {
        s.freeze = null;
        s.began = s.tick;
        return 'replay';
      }
      if (op === 'pick' && v >= 0 && v <= 1) {
        if (s.tick - s.began < HZ * 1.45 || !reconstruction(s).ready) return 'wait';
        if (v !== s.answer) return wrong(s);
        s.phase = 2;
        earn(s, 400);
        s.cam = s.origin;
        s.cam.yaw = lineFor(s).point(0).yaw;
        delete s.origin;
        return 'trace';
      }
    }
    if (s.phase === 2 && s.paper) {
      if (op === 'wheel' && v >= 0 && v < 6) {
        const n = v % 3;
        s.digits[n] = (s.digits[n] + (v >= 3 ? 9 : 1)) % 10;
        return 'wheel';
      }
      if (op === 'unlock') {
        if (s.digits.join('') !== s.def.code) return wrong(s);
        earn(s, 600);
        return complete(s);
      }
    }
    throw Error('Invalid investigation action');
  },
};

// Pursuit. Distances and warning accumulation are advanced on the replay
// clock, so grouping identical frames on the wire cannot change the outcome.
function lineUp(s, i) {
  return { at: i === 1 ? 9.5 : 7.9, side: (i - 1) * s.spacing };
}
function tracked(s) {
  const l = lineFor(s),
    { at, side } = lineUp(s, s.answer);
  const shift = mix(side, Math.sin(s.travel * 0.135) * 0.52, clamp((s.travel - at) / 4.25, 0, 1));
  const p = along(l.path, s.travel, shift, true);
  p.yaw += Math.PI * s.turn;
  return p;
}
export function suspects(s) {
  const l = lineFor(s);
  if (!s.phase)
    return [0, 1, 2].map((i) => {
      const { at, side } = lineUp(s, i);
      const p = along(l.path, at, side, true);
      return actor(p, i + 211, s.coats[i], s.bags[i], 0, { idle: true });
    });
  return [
    actor(
      tracked(s),
      s.answer + 211,
      s.coats[s.answer],
      s.bags[s.answer],
      s.travel - lineUp(s, s.answer).at,
      {
        idle: s.glance || s.travel === l.length,
      },
    ),
  ];
}
// Other members of the initial group carry on down the pavement. Their
// route is decorative and never substitutes for the marked subject.
function pursuitScene(s) {
  const people = suspects(s),
    l = lineFor(s);
  if (s.phase)
    for (const i of [0, 1, 2]) {
      if (i === s.answer) continue;
      const { at, side } = lineUp(s, i);
      const walked = ((s.tick - s.began) / HZ) * (0.81 + i * 0.162);
      const metres = Math.min(l.length, at + walked);
      const lane = mix(
        side,
        Math.sign(i - s.answer) * Math.min(1.44, locate(l.point(metres)).edge.radius * 0.66),
        clamp(walked / 4, 0, 1),
      );
      const p = along(l.path, metres, lane, true);
      people.push(actor(p, i + 211, s.coats[i], s.bags[i], walked, { idle: metres === l.length }));
    }
  return { clearStage: !s.phase, people };
}
export function chaseInfo(s) {
  const p = suspects(s)[s.phase ? 0 : s.answer],
    range = distance(s.cam, p);
  return {
    p,
    range,
    remaining: Math.max(0, lineFor(s).length - s.travel),
    alert: s.glance || s.warning,
    close: range < 4.2,
    far: range > 24,
  };
}
const tail = {
  init(s) {
    const answer = draw(s.seed, 71) % 3,
      bags = order(s.seed, 4).slice(0, 3),
      coats = order(s.seed + 12, 6).slice(0, 3);
    // Both details matter: one decoy shares the jacket, another the bag.
    coats[(answer + 1) % 3] = coats[answer];
    bags[(answer + 2) % 3] = bags[answer];
    Object.assign(s, {
      phase: 0,
      bags,
      coats,
      answer,
      travel: 0,
      spacing: Math.min(1.91, locate(lineFor(s).point(8)).edge.radius * 0.66),
      began: 0,
      exposure: 0,
      lost: 0,
      watch: 0,
      warning: false,
      glance: false,
      hiding: false,
      turn: 0,
      finishAt: 0,
    });
  },
  layer: pursuitScene,
  step(s, input) {
    if (!s.phase) return;
    const elapsed = s.tick - s.began,
      period = HZ * (12 - (Number(s.def.id) - 5) * 0.65),
      t = elapsed % period;
    s.warning = s.phase === 1 && t >= period - HZ * 3.6 && t < period - HZ * 1.9;
    s.glance = s.phase === 1 && t >= period - HZ * 1.9;
    s.hiding = !!input.hide && s.phase === 1;
    s.turn = clamp(s.turn + (s.glance ? 1 : -1) / (0.31 * HZ), 0, 1);
    const l = lineFor(s);
    if (!s.glance)
      s.travel = Math.min(l.length, s.travel + (s.phase === 2 ? 3.1 : s.def.speed) / HZ);
    if (!s.finishAt && s.travel >= l.length) s.finishAt = s.tick;
    const r = distance(s.cam, tracked(s));
    if (s.phase === 1) {
      const exposed = (r < 4.2 && !s.hiding) || (s.glance && !s.hiding && r < 20);
      s.exposure = clamp(s.exposure + (exposed ? (s.glance ? 1.15 : 0.66) : -0.36) / HZ, 0, 1);
      if (s.exposure >= 1) {
        s.state = 'seen';
        return;
      }
      if (!s.glance && r >= 4.2 && r < 19) s.watch++;
      if (l.length - s.travel < 21 || s.travel >= l.length * 0.79) {
        s.phase = 2;
        s.warning = false;
        s.glance = false;
        s.hiding = false;
        earn(s, Math.min(640, Math.round(s.watch / HZ) * 12));
      }
    }
    s.lost = clamp(s.lost + (r > 24 ? 1 : -2) / HZ, 0, 4);
    if (s.lost >= 4 || (s.finishAt && s.tick - s.finishAt > HZ * 5.2)) s.state = 'lost';
  },
  act(s, op, v) {
    if (op === 'pick' && !s.phase && v >= 0 && v < 3) {
      const p = suspects(s)[v];
      if (!inspectable(s, p, 18)) return 'far';
      if (v !== s.answer) return wrong(s);
      s.phase = 1;
      s.began = s.tick;
      s.travel = lineUp(s, v).at;
      earn(s, 275);
      return 'follow';
    }
    if (op === 'catch' && s.phase === 2) {
      if (!inspectable(s, suspects(s)[0], 3.65)) return 'far';
      earn(s, 720);
      return complete(s);
    }
    throw Error('Invalid pursuit action');
  },
};

const odd = {
  init(s) {
    const n = s.def.need + 4,
      indices = order(s.seed, n).slice(0, s.def.need);
    s.items = Array.from({ length: n }, (_, i) => {
      const p = lineFor(s).point(
        6 + i * 6.55,
        ((i % 2) * 2 - 1) * (1.17 + (draw(s.seed, i + 43) % 12) / 10),
      );
      return {
        ...p,
        kind: kinds[(draw(s.seed, 22) + i) % 4],
        turned: indices.includes(i),
        found: false,
      };
    });
  },
  layer(s) {
    return {
      props: s.items
        .filter((p) => !p.found)
        .map((p) => {
          const phase = (s.tick / HZ) * 3.05;
          return {
            ...p,
            angle: phase * (p.turned ? -1 : 1),
            altitude: p.turned
              ? p.kind === 'umbrella'
                ? 1.31 + 0.14 * Math.sin(phase)
                : p.kind === 'barrier'
                  ? 0.94 * Math.abs(Math.sin(phase * 1.22))
                  : p.kind === 'case'
                    ? 0.87 + 0.37 * Math.sin(phase)
                    : 0
              : 0,
          };
        }),
    };
  },
  act(s, op, v) {
    const p = s.items[v];
    if (op !== 'pick' || !p || p.found) throw Error('Invalid anomaly selection');
    if (!inspectable(s, p, 9)) return 'far';
    if (!p.turned) return wrong(s);
    p.found = true;
    earn(s, 410);
    return s.count === s.def.need ? complete(s) : 'found';
  },
};

// The duel uses independent lanes with the same six arrangements. The server
// advances the observation clock even while a tab is backgrounded.
const stages = [
  ['view', 'jiuView'],
  ['dome', 'clock'],
  ['nanjing', 'sichuan'],
  ['hankou', 'dome'],
  ['plazaN', 'beijing'],
  ['guangdong', 'corner'],
];
function setupRound(s) {
  const pair = stages[order(s.seed, stages.length)[s.round]],
    l = itinerary(...pair);
  s.cam = ahead(l);
  s.cam.pitch = -0.107;
  const seed = draw(s.seed, s.round + 35);
  s.answer = draw(seed, 7) % 4;
  s.sequence = order(seed, 4);
  s.began = s.tick;
  s.alt = (s.sequence[s.answer] + 1 + (draw(seed, 9) % 3)) % 4;
  s.items = s.sequence.map((type, i) => ({
    ...l.point(6.45, (i - 1.5) * 2.36),
    kind: kinds[type],
  }));
}
export const memoryTime = (s) => Math.max(0, (s.began + HZ * 3 - s.tick) / HZ);
const duel = {
  init(s) {
    s.round = 0;
    setupRound(s);
  },
  layer(s) {
    if (s.display) return { clearStage: true, props: s.display };
    const changed = !memoryTime(s);
    return {
      clearStage: true,
      props: s.items.map((p, i) => ({
        ...p,
        kind: changed && i === s.answer ? kinds[s.alt] : p.kind,
        angle: 0.68,
      })),
    };
  },
  act(s, op, v) {
    if (op !== 'pick' || v < 0 || v > 3) throw Error('Invalid memory choice');
    if (memoryTime(s) > 0) return 'wait';
    const correct = v === s.answer;
    if (correct) earn(s, 300 + Math.max(0, Math.round(190 - 25 * ((s.tick - s.began) / HZ - 3))));
    else wrong(s);
    s.round++;
    if (s.round >= 6) s.state = 'won';
    else setupRound(s);
    return correct ? 'found' : 'wrong';
  },
};
const rules = { free: { layer: () => ({}) }, detect, tail, odd, duel };
export function start(def, seed = def.seed || 0) {
  const s = {
    def,
    seed: seed >>> 0,
    tick: 0,
    state: 'playing',
    count: 0,
    misses: 0,
    last: -1,
    score: 0,
    cam:
      def.mode === 'free' || def.mode === 'duel'
        ? arrive('view')
        : ahead(itinerary(def.start, def.end)),
  };
  rules[def.mode].init?.(s);
  return s;
}
export function scene(s) {
  return rules[s.def.mode].layer(s);
}
export const operations = [
  'inspect',
  'flip',
  'close',
  'replay',
  'scrub',
  'wheel',
  'unlock',
  'pick',
  'catch',
];
export function inputOK(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return false;
  if ('op' in p)
    return (
      Object.keys(p).length === 2 &&
      operations.includes(p.op) &&
      Number.isInteger(p.value) &&
      p.value >= 0 &&
      p.value <= 100
    );
  return (
    Object.keys(p).every((k) => ['x', 'z', 'yaw', 'pitch', 'zoom', 'sprint', 'hide'].includes(k)) &&
    ['x', 'z', 'yaw', 'pitch', 'zoom'].every((k) => Number.isFinite(p[k])) &&
    Math.abs(p.x) <= 1 &&
    Math.abs(p.z) <= 1 &&
    Math.abs(p.yaw) <= Math.PI &&
    p.pitch >= -0.77 &&
    p.pitch <= 1.18 &&
    p.zoom >= 1 &&
    p.zoom <= 3 &&
    (p.sprint === undefined || typeof p.sprint === 'boolean') &&
    (p.hide === undefined || typeof p.hide === 'boolean')
  );
}
export function run(s, input, ticks) {
  if (s.state !== 'playing') throw Error('Run ended');
  if (
    !inputOK(input) ||
    !Number.isInteger(ticks) ||
    ticks < 0 ||
    ticks > 600 ||
    !ticks !== 'op' in input
  )
    throw Error('Invalid input');
  const mode = s.def.mode,
    rule = rules[mode];
  if (!ticks) {
    const outcome = rule.act(s, input.op, input.value);
    if (outcome !== 'wait' && outcome !== 'far') s.last = s.tick;
    return outcome;
  }
  const c = s.cam;
  if (mode !== 'duel') {
    c.yaw = input.yaw;
    c.pitch = input.pitch;
    c.zoom = input.zoom;
  }
  const fixed =
    mode === 'duel' ||
    (mode === 'detect' && (s.paper || s.phase === 1)) ||
    (mode === 'tail' && (s.phase === 0 || (input.hide && s.phase === 1)));
  let barrier;
  const deadline = s.def.seconds ? s.def.seconds * HZ : Infinity;
  if (rule.step && s.phase > 0) {
    for (let i = 0; i < ticks && s.state === 'playing' && s.tick < deadline; i++) {
      if (!fixed || s.phase === 2) barrier = walk(c, input.x, input.z, 1 / HZ, !!input.sprint);
      s.tick++;
      rule.step(s, input);
    }
  } else {
    ticks = Math.min(deadline - s.tick, ticks);
    if (!fixed) barrier = walk(c, input.x, input.z, ticks / HZ, !!input.sprint, mode === 'free');
    s.tick += ticks;
  }
  if (s.tick >= deadline && s.state === 'playing') s.state = 'time';
  return barrier;
}
export function compare(a, b) {
  if (!!a.withdrawn !== !!b.withdrawn) return a.withdrawn ? -1 : 1;
  return a.count - b.count || a.score - b.score || b.misses - a.misses || b.tick - a.tick;
}
export function validate() {
  if (missions.length !== 12 || new Set(missions.map((m) => m.id)).size !== missions.length)
    throw Error('Invalid missions');
  for (const [i, m] of missions.entries()) {
    if (
      +m.id !== i + 1 ||
      !rules[m.mode] ||
      !nodes[m.start] ||
      !nodes[m.end] ||
      !(m.seconds > 0) ||
      itinerary(m.start, m.end).length < 36
    )
      throw Error('Missing mission capability: ' + m.id);
  }
  for (const id of Object.keys(nodes)) route(id, 'view');
}
