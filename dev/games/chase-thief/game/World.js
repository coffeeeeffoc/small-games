import * as cc from '../vendor/cocos/cc.js';
import { Batch, rgb, disposeMeshNode } from './Geometry.js';
import { Runner } from './Athlete.js';
import { material } from './Materials.js';
import {
  sampleRoute,
  lanePosition,
  segmentInfo,
  hash,
  waveAt,
  WAVE_SPACING,
  GAP,
} from './core/route.js';
import { visibleObstacles, visibleCoins, RULES } from './core/simulation.js';
                                                

const SKY = new cc.Color(92, 199, 252, 255);
const DISTRICT_STYLE = {
  'old-town': { facades: [0, 1], height: 7, road: '#ecdcc8', tint: [1, 1, 1, 1] },
  alley: { facades: [2, 4], height: 5.6, road: '#ccdae1', tint: [0.94, 1, 0.98, 1] },
  market: { facades: [3, 5], height: 7, road: '#ffd9b2', tint: [1, 0.93, 0.87, 1] },
};
const radians = 180 / Math.PI;
export class World {
  root         ;
  camera           ;
  chunks = new Map                 ();
  objects = new Map                 ();
  meshes = new Map                 ();
  contactMesh         ;
  playerShadow         ;
  thiefShadow         ;
  solid             ;
  facade             ;
  road             ;
  shadow             ;
  backdrop         ;
  sky             ;
  actor             ;
  player        ;
  thief        ;
  thiefLaneVisual = 1;
  rivalOffset = 0;
  struck                                    = null;
  playerStop = 0;
  rivalStop = 0;
  origin = 0;
  seed = 0;
  departure = '';
  cameraReady = false;
  homeTime = 0;
  art     ;
  scene          ;
  constructor(scene          , art     , texture              , horizon              ) {
    this.scene = scene;
    this.art = art;
    this.solid = material('city-solid');
    this.facade = material('city-facade', texture);
    this.road = material('city-road');
    this.shadow = material('city-shadow');
    this.root = new cc.Node('City world');
    scene.addChild(this.root);
    const cam = new cc.Node('Follow camera');
    scene.addChild(cam);
    this.camera = cam.addComponent(cc.Camera);
    this.camera.projection = cc.Camera.ProjectionType.PERSPECTIVE;
    this.camera.fov = 57;
    this.camera.near = 0.15;
    this.camera.far = 190;
    this.camera.visibility = cc.Layers.Enum.DEFAULT;
    this.camera.clearFlags = cc.Camera.ClearFlag.SOLID_COLOR;
    this.camera.clearColor = SKY;
    this.actor = material('city-athlete');
    this.sky = material('city-horizon', horizon);
    this.player = new Runner(this.root, this.actor);
    this.thief = new Runner(this.root, this.actor, 'orange');
    this.backdrop = this.landscape();
    const contact = new Batch();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2,
        b = ((i + 1) / 20) * Math.PI * 2;
      contact.quad(
        [
          [0, 0, 0],
          [Math.cos(a), 0, Math.sin(a)],
          [Math.cos(b), 0, Math.sin(b)],
          [0, 0, 0],
        ],
        [0.055, 0.107, 0.25, 0.35],
        [0, 1, 0],
      );
    }
    this.contactMesh = cc.utils.createMesh(contact.data       , undefined, {
      calculateBounds: true,
    });
    this.playerShadow = this.contact(this.root, 0.48, 0.28);
    this.thiefShadow = this.contact(this.root, 0.48, 0.28);
    for (const [name, data] of Object.entries(art.meshes)) {
      if (name !== 'coin') continue;
      const coin = new Batch();
      coin.add(data       , 0, -0.35, 0, 1, 0, rgb('#ffaf0b'));
      for (const side of [-1, 1]) {
        for (let i = 0; i < 20; i++) {
          const point = (n        , r        , z        ) => [
            Math.cos((n * Math.PI) / 10) * r,
            Math.sin((n * Math.PI) / 10) * r,
            side * z,
          ];
          coin.quad(
            [
              point(i, 0.197, 0.074),
              point(i, 0.235, 0.057),
              point(i + 1, 0.235, 0.057),
              point(i + 1, 0.197, 0.074),
            ],
            rgb(i > 1 && i < 11 ? '#fffba1' : '#ffdb39'),
            [0, 0.6, side * 0.8],
          );
          if (i % 2 === 0)
            coin.quad(
              [
                [0, 0, 0.08 * side],
                point(i + 1, i % 4 ? 0.076 : 0.162, 0.08),
                point(i + 3, i % 4 ? 0.162 : 0.076, 0.08),
                [0, 0, 0.08 * side],
              ],
              rgb(i > 7 && i < 15 ? '#ffda1e' : '#fff594'),
              [0, 0.75, side * 0.65],
            );
        }
      }
      this.meshes.set(
        name,
        cc.utils.createMesh(coin.data       , undefined, { calculateBounds: true }),
      );
    }
  }
  contact(parent         , x        , z        ) {
    const n = new cc.Node('Contact shadow');
    parent.addChild(n);
    n.setScale(x, 1, z);
    n.setPosition(0, 0.028, 0);
    const r = n.addComponent(cc.MeshRenderer);
    r.setMaterial(this.shadow, 0);
    r.mesh = this.contactMesh;
    return n;
  }
  reset(run     ) {
    const player = this.wardrobe['皮肤'] || 'blue';
    const other = run.mode === 'race' ? (player === 'berry' ? 'jade' : 'berry') : 'orange';
    if (this.player.outfit !== player) {
      this.player.destroy();
      this.player = new Runner(this.root, this.actor, player);
    }
    if (this.thief.outfit !== other) {
      this.thief.destroy();
      this.thief = new Runner(this.root, this.actor, other);
    }
    for (const n of this.chunks.values()) disposeMeshNode(n);
    this.chunks.clear();
    for (const n of this.objects.values()) this.releaseObject(n);
    this.objects.clear();
    this.seed = run.seed;
    this.departure = run.departure;
    this.cameraReady = false;
    this.thiefLaneVisual = 1;
    this.rivalOffset = 0;
    this.struck = null;
    this.playerStop = this.rivalStop = 0;
  }
  chunk(index        , run     ) {
    const parent = new cc.Node('Street ' + index);
    this.root.addChild(parent);
    const start = index * 40;
    const gaps = [];
    for (
      let wave = Math.max(0, Math.floor((start - GAP.length - 38) / WAVE_SPACING));
      38 + wave * WAVE_SPACING < start + 40 + GAP.length;
      wave++
    ) {
      gaps.push(
        ...waveAt(wave, run.seed, run.departure, run.mode === 'campaign' ? run.level : 0).filter(
          (o) => o.type === 'gap',
        ),
      );
    }
    const solids = new Batch(),
      facades = new Batch(),
      road = new Batch(),
      shadows = new Batch();
    const point = (s        , offset        , dy = 0) => {
      const p = sampleRoute(s, run.seed, run.departure);
      return [p.x + Math.cos(p.heading) * offset, p.y + dy, p.z - Math.sin(p.heading) * offset];
    };
    for (let s = start; s < start + 40; s += 2) {
      const a = sampleRoute(s, run.seed, run.departure),
        b = sampleRoute(s + 2, run.seed, run.departure);
      const color = rgb(this.light?.road || DISTRICT_STYLE[a.district].road);
      for (const lane of [0, 1, 2]) {
        const hole = gaps.find(
          (o) => o.lane === lane && s >= o.at - GAP.length / 2 && s < o.at + GAP.length / 2,
        );
        const center = 1 - lane,
          left = center - GAP.width / 2,
          right = center + GAP.width / 2;
        const bands = hole
          ? [
              [center - 0.5, left],
              [right, center + 0.5],
            ]
          : [[center - 0.5, center + 0.5]];
        for (const [lo, hi] of bands) {
          road.quad(
            [
              point(s, (lo * a.width) / 3),
              point(s, (hi * a.width) / 3),
              point(s + 2, (hi * b.width) / 3),
              point(s + 2, (lo * b.width) / 3),
            ],
            color,
            [0, 1, 0],
            [
              (lo * a.width) / 3,
              s,
              (hi * a.width) / 3,
              s,
              (hi * b.width) / 3,
              s + 2,
              (lo * b.width) / 3,
              s + 2,
            ],
          );
        }
        if (!hole) continue;
        const edge = (at        , lateral        , depth = 0) =>
          point(at, lateral * sampleRoute(at, run.seed, run.departure).laneWidth, depth);
        solids.quad(
          [
            edge(s, left, -GAP.depth),
            edge(s, right, -GAP.depth),
            edge(s + 2, right, -GAP.depth),
            edge(s + 2, left, -GAP.depth),
          ],
          rgb('#101719'),
          [0, 1, 0],
        );
        for (const side of [left, right]) {
          for (let layer = 0; layer < 3; layer++)
            solids.quad(
              [
                edge(s, side, (-layer * GAP.depth) / 3),
                edge(s + 2, side, (-layer * GAP.depth) / 3),
                edge(s + 2, side, (-(layer + 1) * GAP.depth) / 3),
                edge(s, side, (-(layer + 1) * GAP.depth) / 3),
              ],
              rgb(['#70583f', '#3d332b', '#171d1e'][layer]),
              [side === left ? 1 : -1, 0, 0],
            );
          for (let z = s; z < s + 2; z += 0.5) {
            const lip = edge(z + 0.25, side);
            solids.box(lip[0], lip[1] - 0.04, lip[2], 0.16, 0.17, 0.44, rgb('#b6aa90'), a.heading);
          }
        }
        for (const z of [s, s + 2]) {
          if (Math.abs(z - hole.at) !== GAP.length / 2) continue;
          for (let layer = 0; layer < 3; layer++)
            solids.quad(
              [
                edge(z, left, (-layer * GAP.depth) / 3),
                edge(z, right, (-layer * GAP.depth) / 3),
                edge(z, right, (-(layer + 1) * GAP.depth) / 3),
                edge(z, left, (-(layer + 1) * GAP.depth) / 3),
              ],
              rgb(['#927654', '#4b3b2b', '#1a2020'][layer]),
              [0, 0, z < hole.at ? 1 : -1],
            );
          for (let k = 0; k < 6; k++) {
            const lip = edge(z, left + (GAP.width * (k + 0.5)) / 6);
            const rough = hash(hole.wave * 31 + k, run.seed);
            solids.box(
              lip[0],
              lip[1] - 0.06,
              lip[2],
              (a.laneWidth * GAP.width) / 6 - 0.025,
              0.18 + rough * 0.08,
              0.2 + rough * 0.12,
              rgb(k % 2 ? '#b4a487' : '#c9b99a'),
              a.heading,
            );
          }
          for (const side of [-1, 1]) {
            const marker = edge(z + (z < hole.at ? -0.3 : 0.3), center + side * 0.34);
            solids.box(
              marker[0],
              marker[1] + 0.025,
              marker[2],
              0.45,
              0.04,
              0.24,
              rgb('#e5b63e'),
              a.heading,
            );
            solids.box(
              marker[0],
              marker[1] + 0.049,
              marker[2],
              0.12,
              0.01,
              0.25,
              rgb('#302e26'),
              a.heading,
            );
          }
        }
      }
      for (const side of [-1, 1]) {
        solids.quad(
          [
            point(s, side * (a.width / 2 + 0.02), 0.1),
            point(s, side * (a.width / 2 + 2.15), 0.1),
            point(s + 2, side * (b.width / 2 + 2.15), 0.1),
            point(s + 2, side * (b.width / 2 + 0.02), 0.1),
          ],
          rgb('#d5c3b0'),
          [0, 1, 0],
        );
        solids.quad(
          [
            point(s, (side * a.width) / 2, 0.025),
            point(s, side * (a.width / 2 + 0.1), 0.025),
            point(s + 2, side * (b.width / 2 + 0.1), 0.025),
            point(s + 2, (side * b.width) / 2, 0.025),
          ],
          rgb('#e1d8bc'),
          [0, 1, 0],
        );
      }
      // Pale dashed seams mark the lanes, stopping before a trench or fork.
      if (
        !a.split &&
        !b.split &&
        Math.abs(s % 4) === 0 &&
        !gaps.some((g) => Math.abs(g.at - s) <= 3)
      ) {
        for (const side of [-1, 1]) {
          const x = side * a.laneWidth * 0.5;
          solids.quad(
            [
              point(s, x - 0.036, 0.012),
              point(s, x + 0.036, 0.012),
              point(s + 1.35, x + 0.036, 0.012),
              point(s + 1.35, x - 0.036, 0.012),
            ],
            rgb('#fffef5'),
            [0, 1, 0],
          );
        }
      }
      if (a.split > 0.58) {
        solids.quad(
          [
            point(s, -0.8, 0.38),
            point(s, 0.8, 0.38),
            point(s + 2, 0.8, 0.38),
            point(s + 2, -0.8, 0.38),
          ],
          rgb('#d2c8ae'),
          [0, 1, 0],
        );
        solids.quad(
          [
            point(s, -0.8, 0),
            point(s, -0.8, 0.38),
            point(s + 2, -0.8, 0.38),
            point(s + 2, -0.8, 0),
          ],
          rgb('#8a8c73'),
          [-1, 0, 0],
        );
        solids.quad(
          [point(s, 0.8, 0.38), point(s, 0.8, 0), point(s + 2, 0.8, 0), point(s + 2, 0.8, 0.38)],
          rgb('#8a8c73'),
          [1, 0, 0],
        );
      }
    }
    for (let s = start + 5; s < start + 40; s += 10) {
      const p = sampleRoute(s, run.seed, run.departure),
        info = segmentInfo(p.index, run.seed, run.departure);
      const yaw = p.heading;
      const style = DISTRICT_STYLE[p.district];
      for (const side of [-1, 1]) {
        const r = hash(Math.floor(s) * 7 + side, run.seed),
          variant = style.facades[Math.floor(r * style.facades.length)];
        const height = style.height + hash(Math.floor(s) * 9 + side, run.seed) * 2.8;
        const length = 10.12,
          front = p.width / 2 + 1.75,
          depth = 5.8;
        const q = point(s, side * (front + depth / 2));
        const wall = rgb(
          ['#fff4d8', '#ffc983', '#b9dacc', '#ffcf74', '#dee7f4', '#f69c7a'][variant],
        );
        solids.box(q[0], p.y + height / 2, q[2], depth, height, length, wall, yaw);
        for (const dy of [0.25, height / 3, (height * 2) / 3, height]) {
          const e = point(s, side * (front + depth / 2 - 0.12));
          solids.box(e[0], p.y + dy, e[2], depth + 0.3, 0.16, length + 0.08, rgb('#dbd1b9'), yaw);
        }
        const roof = point(s, side * (front + depth / 2));
        solids.box(
          roof[0],
          p.y + height + 0.18,
          roof[2],
          depth + 0.5,
          0.3,
          length + 0.4,
          rgb(this.light?.roof || '#c65331'),
          yaw,
        );
        for (let k = -2; k <= 2; k++) {
          const tile = point(s + k * 1.9, side * (front + depth / 2));
          solids.box(
            tile[0],
            p.y + height + 0.37,
            tile[2],
            depth + 0.46,
            0.1,
            0.14,
            rgb(this.light?.roof || '#f79658'),
            yaw,
          );
        }
        // Front wall is a true plane on a 3D building, with separate physical trim and props.
        const wallPoint = (along        ) => [
          p.x + Math.cos(yaw) * side * (front - 0.025) + Math.sin(yaw) * along,
          p.y,
          p.z - Math.sin(yaw) * side * (front - 0.025) + Math.cos(yaw) * along,
        ];
        const a = wallPoint(-length / 2),
          b = wallPoint(length / 2);
        const col = variant % 3,
          row = Math.floor(variant / 3);
        const u0 = (col + 0.008) / 3,
          u1 = (col + 1 - 0.008) / 3,
          v0 = (row + 0.992) / 2,
          v1 = (row + 0.008) / 2;
        facades.quad(
          [
            [a[0], p.y, a[2]],
            [b[0], p.y, b[2]],
            [b[0], p.y + height, b[2]],
            [a[0], p.y + height, a[2]],
          ],
          this.light?.walls ? [...this.light.walls, 1] : style.tint,
          [-side * Math.cos(yaw), 0, side * Math.sin(yaw)],
          [u0, v0, u1, v0, u1, v1, u0, v1],
        );
        // Project details in the tangent frame of a single villa, independent
        // of the next turn. Window bays line up with the underlying painted tile.
        const local = (u        , depth        , h        ) => [
          p.x + Math.cos(yaw) * side * (front - depth) + Math.sin(yaw) * u,
          p.y + h,
          p.z - Math.sin(yaw) * side * (front - depth) + Math.cos(yaw) * u,
        ];
        const trim = (
          u        ,
          d        ,
          y        ,
          w        ,
          h        ,
          l        ,
          color        ,
        ) => {
          const t = local(u, d, y);
          solids.box(t[0], t[1], t[2], w, h, l, rgb(color), yaw);
        };
        const tint =
          this.light?.awning ||
          ['#f04b39', '#117bb1', '#39b398', '#f44e40', '#459fe6', '#ff6346'][variant];
        if (p.district !== 'alley' || r > 0.56) {
          const rows = p.district === 'market' ? [-3.19, 0, 3.19] : r > 0.45 ? [-2.76, 2.76] : [0];
          const h = height * 0.315;
          for (const bay of rows)
            for (let i = 0; i < 7; i++) {
              const a = bay + (i - 3.5) * 0.409;
              const col = rgb(i % 2 ? '#fff8de' : tint);
              solids.quad(
                [
                  local(a, 0, h),
                  local(a + 0.41, 0, h),
                  local(a + 0.41, 1.34, h - 0.42),
                  local(a, 1.34, h - 0.42),
                ],
                col,
                [-side * 0.34, 0.9, 0],
              );
              solids.quad(
                [
                  local(a, 1.34, h - 0.42),
                  local(a + 0.41, 1.34, h - 0.42),
                  local(a + 0.41, 1.34, h - 0.6),
                  local(a, 1.34, h - 0.6),
                ],
                col,
                [-side, 0.2, 0],
              );
              solids.quad(
                [
                  local(a, 1.34, h - 0.6),
                  local(a + 0.41, 1.34, h - 0.6),
                  local(a + 0.32, 1.34, h - 0.68),
                  local(a + 0.085, 1.34, h - 0.68),
                ],
                col,
                [-side, 0.2, 0],
              );
            }
        }
        if (p.district === 'market') {
          const v = local(1.6, 1.02, 0.07);
          solids.add(this.art.meshes.stall, v[0], v[1], v[2], 0.75, yaw - (side * Math.PI) / 2);
        }
        if (p.district === 'alley' || r > 0.42) {
          const dy = height * 0.357;
          trim(0, 0.36, dy, 0.88, 0.15, 4.62, '#fff2dc');
          trim(0, 0.73, dy + 0.65, 0.07, 0.085, 4.6, '#166081');
          for (let i = -5; i <= 5; i++)
            trim(i * 0.44, 0.73, dy + 0.33, 0.045, 0.68, 0.045, '#14607c');
        }
        const palm = hash(s * 2 + side * 13, run.seed);
        const pot = local(-3.68, 1.12, 0.12);
        solids.add(this.art.meshes.pot, pot[0], pot[1], pot[2], 1.48, yaw);
        const pink = this.wardrobe?.['主题'] === 'blossom';
        if (palm > 0.51 && p.district !== 'alley') {
          const height = 4.3 + palm * 1.22;
          for (let j = 0; j < 8; j++)
            trim(
              -3.71 + 0.044 * j,
              1.06 + 0.065 * j,
              0.34 + ((j + 0.5) * height) / 8,
              0.19,
              0.04 + height / 8,
              0.22,
              j % 2 ? '#aa6133' : '#c07a3a',
            );
          // Curved, folded palm fronds meet at the top of a tapered trunk.
          for (let j = 0; j < 10; j++) {
            const a = j * Math.PI * 0.2 + palm,
              reach = 1.55 + Math.sin(j * 8) * 0.39;
            const leaf = (t        , offset        ) => {
              const len = t * reach,
                span = offset * 0.29 * Math.sin(t * 3.08);
              return local(
                -3.4 + Math.cos(a) * len + Math.sin(a) * span,
                1.53 + Math.sin(a) * len - Math.cos(a) * span,
                0.34 +
                  height +
                  Math.sin(t * Math.PI) * 0.43 +
                  (j % 2 ? 0.37 : -0.91) * t -
                  Math.abs(span) * 0.54,
              );
            };
            for (let k = 0; k < 5; k++)
              for (const v of [-1, 1]) {
                const color = pink
                  ? ['#ff8bb5', '#ffc3d7', '#f46e9e', '#ffd2e0']
                  : ['#208346', '#6fb23e', '#4ba43e', '#a8d549'];
                solids.quad(
                  [
                    leaf(k * 0.2, 0),
                    leaf(k * 0.2, v),
                    leaf((k + 1) * 0.2, v),
                    leaf((k + 1) * 0.2, 0),
                  ],
                  rgb(color[(j + (v === 1 ? 1 : 0)) % 4]),
                  [Math.cos(a) * 0.38, 0.77, Math.sin(a) * 0.4],
                );
              }
          }
        } else {
          const t = local(3.68, 1.12, 0.11);
          solids.add(
            this.art.meshes[palm > 0.27 ? 'lamp' : 'bench'],
            t[0],
            t[1],
            t[2],
            0.9,
            yaw - (side * Math.PI) / 2,
          );
        }
        // Bright cascading flowers and a few warm lamps break up long straights.
        for (let j = 0; j < 13; j++) {
          const y = height * 0.39 + 0.22 * Math.cos(j * 2.4);
          const u = (r > 0.5 ? 2.37 : -2.6) + Math.cos(j * 2) * 0.74;
          trim(
            u,
            0.32 + 0.09 * Math.sin(j),
            y,
            0.24,
            0.245,
            0.32,
            j % 3 ? ['#fb5083', '#f03152', '#fff2be'][j % 3] : '#239557',
          );
        }
        if (this.wardrobe?.['主题'] === 'dusk') {
          for (const k of [-3.25, 0, 3.25]) {
            trim(k, 0.15, height * 0.55, 0.14, 0.54, 0.47, '#ffdd85');
            trim(k, 0.18, 2.1, 0.13, 0.35, 0.31, '#ffe491');
          }
        }

        const shadeA = point(s - 4, (side * p.width) / 2, 0.012),
          shadeB = point(s + 4, (side * p.width) / 2, 0.012);
        const shadeC = point(s + 5, side * (p.width / 2 - 1.35), 0.012),
          shadeD = point(s - 3, side * (p.width / 2 - 1.35), 0.012);
        if (!gaps.some((o) => Math.abs(o.at - s) < 7))
          shadows.quad([shadeA, shadeB, shadeC, shadeD], [0.08, 0.145, 0.34, 0.15], [0, 1, 0]);
      }
      if (p.split > 0.65) {
        solids.add(this.art.meshes.pot, p.x, p.y + 0.38, p.z, 0.9, yaw);
      }
      // High decorations stay above the obstacle-reading corridor.
      if (Math.floor(s / 10) % 4 === 2) {
        const z = 5.9;
        const cord = (t        , y = 0) =>
          point(s, (t - 0.5) * (p.width + 3.3), z - Math.sin(t * Math.PI) * 0.75 + y);
        for (let j = 0; j < 13; j++) {
          const a = j / 13,
            b = (j + 1) / 13;
          solids.quad(
            [cord(a, 0.025), cord(b, 0.025), cord(b, -0.025), cord(a, -0.025)],
            rgb('#785845'),
            [0, 0, -1],
          );
          solids.quad(
            [cord(a + 0.011), cord(b - 0.011), cord((a + b) / 2, -0.54), cord((a + b) / 2, -0.54)],
            rgb(['#ffae1b', '#27b6dd', '#ff6045', '#fff0ba'][j % 4]),
            [0, 0.45, -1],
          );
        }
      }
      if (info.landmark && Math.floor(s) % 80 < 10) {
        const q = point(s, p.width / 2 + 6);
        solids.box(q[0], p.y + 9, q[2], 3.5, 18, 3.5, rgb('#c9bc98'), yaw);
        for (const h of [12, 15, 18])
          solids.box(q[0], p.y + h, q[2], 5, 0.35, 5, rgb('#875039'), yaw);
      }
    }
    if (run.mode === 'race' && run.limit >= start && run.limit < start + 40) {
      const end = sampleRoute(run.limit, run.seed, run.departure);
      const tile = end.width / 18;
      const post = (x        , h        , w        , height        , d        , color        ) => {
        const q = point(run.limit, x, h);
        solids.box(q[0], q[1], q[2], w, height, d, rgb(color), end.heading);
      };
      for (const side of [-1, 1]) {
        const x = side * (end.width / 2 + 0.12);
        post(x, 2.9, 0.24, 5.8, 0.24, '#0789a6');
        post(x, 0.36, 0.4, 0.72, 0.4, '#ffaf12');
        post(x, 5.85, 0.38, 0.38, 0.38, '#ffd547');
        post(x + side * 0.51, 5.37, 0.87, 0.52, 0.09, '#ffae08');
      }
      post(0, 4.13, end.width, 0.14, 0.16, '#ffaf10');
      post(0, 4.27 + tile * 2, end.width, 0.14, 0.16, '#19c8c4');
      for (let i = 0; i < 18; i++) {
        for (let row = 0; row < 2; row++) {
          const color = (i + row) % 2 ? '#133b61' : '#fffdea';
          const x = (i - 9) * tile;
          const at = run.limit + (row - 1) * tile;
          post(x + tile / 2, 4.2 + (row + 0.5) * tile, tile, tile, 0.12, color);
          solids.quad(
            [
              point(at, x, 0.04),
              point(at, x + tile, 0.04),
              point(at + tile, x + tile, 0.04),
              point(at + tile, x, 0.04),
            ],
            rgb(color),
            [0, 1, 0],
          );
        }
      }
    }
    road.node('Paved road', parent, this.road);
    solids.node('Architecture and props', parent, this.solid);
    facades.node('Shop facades', parent, this.facade);
    shadows.node('Street shadows', parent, this.shadow);
    return parent;
  }
  obstacleMesh(type        , district        , variant        ) {
    const key = `${district}/${type}/${variant}`;
    if (this.meshes.has(key)) return this.meshes.get(key) ;
    const b = new Batch();
    const source = this.art.meshes[type];
    const colors = source.colors.slice();
    const warm = ['#f88c23', '#f36a1a', '#ff9b35'][variant];
    const accent = district === 'alley' ? '#2556b1' : district === 'market' ? '#ff8848' : '#ff6647';
    for (let i = 0; i < colors.length; i += 4) {
      const red = colors[i],
        green = colors[i + 1];
      const replacement =
        type === 'barrier' || type === 'beam'
          ? red > 0.67
            ? '#fafaf2'
            : '#183557'
          : type === 'barrel'
            ? green > 0.2
              ? variant
                ? '#f46a29'
                : '#ff9f2b'
              : '#164874'
            : red > 0.51
              ? warm
              : red > 0.28
                ? '#b95720'
                : '#193450';
      const rgbColor = rgb(replacement);
      for (let j = 0; j < 3; j++) colors[i + j] = rgbColor[j];
    }
    b.add({ ...source, colors }, 0, type === 'barrel' ? -0.35 : 0);
    const box = (x, y, z, w, h, d, color) => b.box(x, y, z, w, h, d, rgb(color));
    if (type === 'barrier') {
      box(0, 0.514, 0, 1.88, 0.47, 0.35, variant ? '#ce2420' : '#fa351d');
      for (const z of [-0.18, 0.18]) {
        for (let k = 0; k < 4; k++) {
          const x = -0.93 + k * 0.436;
          b.quad(
            [
              [x, 0.3, z],
              [x + 0.214, 0.3, z],
              [x + 0.421, 0.73, z],
              [x + 0.207, 0.73, z],
            ],
            rgb('#fff6dd'),
            [0, 0.34, z < 0 ? -1 : 1],
          );
        }
      }
      box(0, 0.738, 0, 1.91, 0.035, 0.377, rgb('#ffb234'));
      for (const x of [-0.795, 0.795]) box(x, 0.117, 0, 0.18, 0.23, 0.43, rgb('#ff8626'));
    } else if (type === 'beam') {
      box(0, 1.708, 0, 2.24, 0.83, 0.294, variant ? '#0058b9' : '#0875d8');
      box(0, 1.31, 0, 2.28, 0.091, 0.36, '#ffffff');
      box(0, 2.08, 0, 2.28, 0.065, 0.36, '#3fcef9');
      for (const x of [-0.776, 0, 0.776]) {
        for (const side of [-1, 1]) {
          b.quad(
            [
              [x, 1.37, -0.166],
              [x + 0.284 * side, 1.665, -0.166],
              [x + 0.284 * side, 1.894, -0.166],
              [x, 1.61, -0.166],
            ],
            rgb('#fff6dc'),
            [0, 0.6, -1],
          );
        }
      }
    } else if (type === 'crate' || type === 'cart') {
      const width = type === 'crate' ? 0.82 : 1.6;
      const front = type === 'crate' ? -0.489 : -0.595;
      box(0, 1.26, front + 0.017, width * 0.95, 0.74, 0.031, '#a82c18');
      for (const sign of [-1, 1]) {
        const w = sign * 0.24;
        b.quad(
          [
            [w - 0.076, 1.01, front],
            [w + 0.076, 1.01, front],
            [-w + 0.076, 1.51, front],
            [-w - 0.076, 1.51, front],
          ],
          rgb('#fff09b'),
          [0, 0.6, -1],
        );
      }
      if (district === 'alley') {
        // Cloth covers reuse the loaded silhouette so parcels still read as dodge-only obstacles.
        box(
          0,
          type === 'crate' ? 0.48 : 1.08,
          0,
          type === 'crate' ? 0.98 : 1.64,
          type === 'crate' ? 0.94 : 0.45,
          0.94,
          variant ? '#b49c7a' : '#809b9b',
        );
        box(0, 1.47, 0, width, 0.91, 0.84, variant ? '#78929b' : '#c6b18c');
      } else if (district === 'market') {
        for (const y of [0.3, 0.65, 1.15, 1.65])
          for (const z of [-0.47, 0.47])
            box(
              0,
              y + (type === 'cart' ? 0.28 : 0),
              z,
              width,
              0.11,
              0.025,
              variant ? '#698c47' : '#ba723c',
            );
      }
      for (const z of [-0.44, 0.44]) {
        box(0, 1.45, z, width, 0.24, 0.035, variant ? accent : '#d5bd8a');
        for (const x of [-width * 0.3, width * 0.3]) box(x, 1.42, z, 0.045, 0.9, 0.045, '#e3cc9b');
      }
      if (district === 'market') {
        for (let i = 0; i < 6; i++)
          box(
            (((i % 3) - 1) * width) / 3,
            type === 'crate' ? 1.88 : 2.06,
            (Math.floor(i / 3) - 0.5) * 0.34,
            width / 4,
            0.14,
            0.25,
            variant ? '#7eac4b' : '#e6a13c',
          );
      }
    }
    const result = cc.utils.createMesh(b.data       , undefined, { calculateBounds: true });
    this.meshes.set(key, result);
    return result;
  }
  object(id        , type        , district = 'old-town', variant = 0) {
    let n = this.objects.get(id);
    if (n) return n;
    n = new cc.Node(type + ' ' + id);
    this.root.addChild(n);
    const r = n.addComponent(cc.MeshRenderer);
    r.setMaterial(this.solid, 0);
    r.mesh = type === 'coin' ? this.meshes.get(type)  : this.obstacleMesh(type, district, variant);
    if (type !== 'coin' && type !== 'barrel') this.contact(n, type === 'beam' ? 1.3 : 0.7, 0.6);
    this.objects.set(id, n);
    return n;
  }
  releaseObject(n         ) {
    n.destroy();
  }
  wardrobe      = {};
  light     ;
  landscape() {
    const b = new Batch();
    b.quad(
      [
        [108, -22, 0],
        [-108, -22, 0],
        [-108, 94, 0],
        [108, 94, 0],
      ],
      this.light?.sky || [1, 1, 1, 1],
      [0, 0, -1],
      [0, 1, 1, 1, 1, 0, 0, 0],
    );
    return b.node('晴港 · 海面与群岛', this.root, this.sky) ;
  }
  dress(gear     ) {
    const changed = this.wardrobe['主题'] !== gear['主题'];
    this.wardrobe = gear;
    if (!changed) return;
    this.light = (
      {
        lagoon: {
          sky: [0.81, 1, 0.94, 1],
          road: '#bcdbd5',
          walls: [0.8, 1, 0.92],
          awning: '#16b49e',
          roof: '#169990',
        },
        citrus: {
          sky: [1, 0.94, 0.84, 1],
          road: '#ffe0b3',
          walls: [1, 0.93, 0.77],
          awning: '#ffa21b',
          roof: '#fb7130',
        },
        dusk: {
          sky: [0.32, 0.29, 0.62, 1],
          road: '#7e82af',
          walls: [0.49, 0.52, 0.79],
          awning: '#6262d4',
          roof: '#564290',
        },
        dawn: {
          sky: [1.6, 0.72, 0.54, 1],
          road: '#e9b091',
          walls: [1, 0.74, 0.61],
          awning: '#e84348',
          roof: '#df4647',
        },
        blossom: {
          sky: [1.58, 0.82, 0.98, 1],
          road: '#f6d5dc',
          walls: [1.07, 0.86, 0.96],
          awning: '#ff69a1',
          roof: '#e87598',
        },
      }       
    )[gear['主题']];
    disposeMeshNode(this.backdrop);
    this.backdrop = this.landscape();
  }
  update(
    run     ,
    dt        ,
    home = false,
    reducedMotion = false,
    rival             ,
    finish = -1,
    verdict = 0,
  ) {
    if (home && !reducedMotion) this.homeTime += dt;
    if (run.seed !== this.seed || run.departure !== this.departure) this.reset(run);
    const first = Math.floor((run.s - 36) / 40),
      last = Math.floor((run.s + 150) / 40);
    for (let i = first; i <= last; i++)
      if (!this.chunks.has(i)) this.chunks.set(i, this.chunk(i, run));
    for (const [i, n] of this.chunks)
      if (i < first || i > last) {
        disposeMeshNode(n);
        this.chunks.delete(i);
      }
    const stopped = (r             ) => r && (r.phase === 'won' || r.phase === 'lost');
    this.playerStop = stopped(run) ? this.playerStop + dt : 0;
    this.rivalStop = stopped(rival) ? this.rivalStop + dt : 0;
    const poseTime = run.elapsed + this.playerStop;
    const active = new Set        ();
    for (const o of visibleObstacles(run)) {
      if (o.type === 'gap') continue; // Trenches belong to the cut road mesh and share its lifetime.
      // Once the player has cleared a beam, keep its back face out of the follow camera.
      if (o.type === 'beam' && o.at < run.s - 1.35) continue;
      active.add(o.id);
      const p = sampleRoute(o.at, run.seed, run.departure);
      const at = lanePosition(
        o.at,
        o.lane + o.offset / (p.laneWidth + p.split * 1.7),
        run.seed,
        run.departure,
      );
      const n = this.object(o.id, o.type, p.district, o.wave % 2);
      // A struck prop tips away before it passes between the player and
      // the camera. Events are transient and absent from race checkpoints.
      const width = o.fullWidth ? (p.laneWidth + 0.08) / (o.type === 'beam' ? 2.3 : 1.9) : 1;
      if (this.struck?.id === o.id && run.s >= o.at) {
        const q = reducedMotion ? 1 : Math.min(1, Math.max(0, (poseTime - this.struck.at) / 0.21));
        n.active = q < 1;
        if (n.active) {
          const size = 1 - q * q;
          const side = o.wave % 2 ? 1 : -1;
          n.setScale(width * size, size, size);
          n.setPosition(at.x + side * q * 0.72, at.y + q * (2.1 - 2.1 * q), at.z + 0.75 + 2 * q);
          n.setRotationFromEuler(24 + 95 * q, at.heading * radians, side * 31 * q);
        }
        continue;
      }
      n.active = true;
      n.setScale(width, 1, 1);
      n.setPosition(at.x, at.y, at.z);
      n.setRotationFromEuler(0, at.heading * radians, 0);
      if (o.type === 'barrel') {
        n.setPosition(at.x, at.y + 0.37, at.z);
        n.setRotationFromEuler(0, at.heading * radians, run.elapsed * 160);
      }
    }
    for (const c of visibleCoins(run)) {
      active.add(c.id);
      const p = lanePosition(c.at, c.lane, run.seed, run.departure),
        n = this.object(c.id, 'coin');
      const lift = run.obstacles.find(
        (o) =>
          o.lane === c.lane &&
          Math.abs(o.at - c.at) < 4 &&
          ['barrier', 'gap', 'barrel'].includes(o.type),
      );
      const arc = lift?.at ? 1.02 * Math.cos((lift.at - c.at) * 0.38) : 0;
      const attract = run.dash > 0 ? Math.max(0, 1 - (c.at - run.s) / 9) : 0;
      const position = attract
        ? lanePosition(c.at, c.lane + (run.laneVisual - c.lane) * attract, run.seed, run.departure)
        : p;
      n.setPosition(
        position.x,
        p.y + 0.92 + arc + Math.sin(run.elapsed * 3 + c.at) * 0.09 + attract * run.jumpHeight,
        p.z,
      );
      n.setRotationFromEuler(
        -7,
        p.heading * radians + 54 * Math.sin(run.elapsed * 3 + c.at * 0.34),
        -6,
      );
      n.setScale(1.32, 1.32, 1.32);
    }
    for (const [id, n] of this.objects)
      if (!active.has(id)) {
        this.releaseObject(n);
        this.objects.delete(id);
      }
    const p = lanePosition(run.s, run.laneVisual, run.seed, run.departure);
    // The simulation stops at the timing line. Ease out of the final
    // jump/slide visually while waiting for both racers' confirmed times.
    const racing = run.mode === 'race';
    const settle = (age        ) => Math.max(0, 1 - age * age * 16);
    const moving = settle(this.playerStop);
    const airborne = run.jumpHeight * moving;
    const finishPose = racing && !verdict ? -1 : finish;
    this.backdrop.setPosition(p.x + 35, p.y - 3, run.s + 136);
    this.playerShadow.setPosition(p.x, p.y + 0.037, p.z - 0.06);
    this.playerShadow.setScale(0.42 / (1 + airborne * 0.26), 1, 0.47 / (1 + airborne * 0.32));
    const lean = run.laneVisual - run.lane;
    const impact = reducedMotion ? 0 : Math.max(0, 1 - (poseTime - run.lastHit) * 3.6);
    this.player.root.setPosition(p.x, p.y + airborne, p.z);
    this.player.root.setRotationFromEuler(0, p.heading * radians + 13 * lean, 0);
    this.player.pose(run.stride, moving ? run.action : 'idle', {
      time: poseTime,
      jump: airborne,
      slide: run.actionRemaining * moving,
      lean: lean * moving,
      dash: run.dash * moving,
      impact: impact * moving,
      end: finishPose,
      win: racing ? verdict > 0 : run.phase === 'won',
    });
    this.thief.root.active = this.thiefShadow.active = run.mode !== 'race' || !!rival;
    if (rival) {
      // Ease the other runner toward the open shoulder when shoulder to
      // shoulder. This is a visual offset in metres, never a lane change.
      const gap = Math.abs(rival.s - run.s);
      const along = Math.min(1, Math.max(0, (5 - gap) / 3));
      const laneDelta = rival.laneVisual - run.laneVisual;
      const separation = Math.max(0, 1 - Math.abs(laneDelta) / 0.48);
      const side = rival.lane > 1 ? -1 : rival.lane < 1 ? 1 : Math.sign(this.rivalOffset) || 1;
      const offset = side * 1.07 * along * separation;
      this.rivalOffset +=
        (offset - this.rivalOffset) * (this.cameraReady ? 1 - Math.exp(-dt * 19) : 1);
      const q = lanePosition(rival.s, rival.laneVisual, run.seed, run.departure);
      q.x -= Math.cos(q.heading) * this.rivalOffset;
      q.z += Math.sin(q.heading) * this.rivalOffset;
      const otherMotion = settle(this.rivalStop);
      this.thief.root.setPosition(q.x, q.y + rival.jumpHeight * otherMotion, q.z);
      this.thiefShadow.setPosition(q.x, q.y + 0.036, q.z);
      this.thief.root.setRotationFromEuler(0, q.heading * radians, 0);
      this.thief.pose(rival.stride + 0.37, otherMotion ? rival.action : 'idle', {
        time: rival.elapsed + this.rivalStop,
        jump: rival.jumpHeight * otherMotion,
        slide: rival.actionRemaining * otherMotion,
        lean: (rival.laneVisual - rival.lane) * otherMotion,
        dash: rival.dash * otherMotion,
        end: finishPose,
        win: verdict < 0,
      });
    } else if (run.mode !== 'race') {
      const ts = run.s + Math.max(0.74, run.thiefDistance),
        tp = sampleRoute(ts, run.seed, run.departure);
      let thiefLane =
        tp.split > 0.4
          ? segmentInfo(tp.index, run.seed, run.departure).riskSide
          : 1 + Math.sin(run.elapsed * 0.6) * 0.55;
      const solidAhead = run.obstacles.find(
        (o) =>
          o.at > ts - 3 &&
          o.at < ts + 12 &&
          ['crate', 'cart'].includes(o.type) &&
          Math.abs(o.lane - thiefLane) < 0.8,
      );
      if (solidAhead && tp.split < 0.1) {
        const safe = [0, 1, 2].find(
          (lane) =>
            !run.obstacles.some((o) => Math.abs(o.at - solidAhead.at) < 1 && o.lane === lane),
        );
        if (safe !== undefined) thiefLane = safe;
      }
      if (run.mode === 'campaign' && run.thiefDistance < 6)
        thiefLane = run.laneVisual + (run.laneVisual >= 1 ? -0.2 : 0.2);
      this.thiefLaneVisual += (thiefLane - this.thiefLaneVisual) * (1 - Math.exp(-dt * 7));
      const t = lanePosition(ts, this.thiefLaneVisual, run.seed, run.departure);
      const next = run.obstacles.find(
        (o) => o.at > ts - 2 && o.at < ts + 3 && Math.abs(o.lane - thiefLane) < 0.7,
      );
      let action = 'run',
        jump = 0;
      if (next && ['barrier', 'gap', 'barrel'].includes(next.type)) {
        action = 'jump';
        jump = Math.max(0, Math.sin(((3 - (next.at - ts)) / 5) * Math.PI)) * 1.4;
      }
      if (next?.type === 'beam') action = 'slide';
      this.thiefShadow.setPosition(t.x, t.y + 0.028, t.z);
      this.thief.root.setPosition(t.x, t.y + jump, t.z);
      this.thief.root.setRotationFromEuler(0, t.heading * radians, 0);
      this.thief.pose(run.stride + 0.95, action, {
        time: run.elapsed,
        jump,
        slide: 0.3,
        end: finish,
        win: run.phase === 'won',
      });
    }
    const origin = Math.floor(run.s / 400) * 400,
      delta = origin - this.origin;
    if (delta && this.cameraReady) {
      const c = this.camera.node.position;
      this.camera.node.setPosition(c.x, c.y, c.z - delta);
    }
    this.origin = origin;
    this.root.setPosition(0, 0, -this.origin);
    const back = sampleRoute(run.s - 5.19, run.seed, run.departure);
    const current = sampleRoute(run.s, run.seed, run.departure);
    const follow = (1 - run.laneVisual) * (current.laneWidth + current.split * 1.7) * 0.88;
    const ahead = sampleRoute(run.s + 10, run.seed, run.departure);
    const sway = reducedMotion ? 0 : Math.sin(run.stride * 2) * 0.029;
    const focus = finish >= 0 && !reducedMotion ? Math.min(1, finish * 2.6) : 0;
    const jolt = impact * Math.sin((poseTime - run.lastHit) * 84);
    const leap = airborne * 0.24;
    const desired = new cc.Vec3(
      back.x + Math.cos(back.heading) * follow + 0.19 * jolt + focus * 1.58,
      back.y + 3.02 + sway + leap + jolt * 0.13 - focus * 0.88,
      back.z - Math.sin(back.heading) * follow - this.origin + focus * 0.93,
    );
    const camera = this.camera.node;
    if (!this.cameraReady) {
      camera.setPosition(desired);
      this.cameraReady = true;
    } else {
      const v = new cc.Vec3();
      cc.Vec3.lerp(v, camera.position, desired, 1 - Math.exp(-dt * 17));
      v.z = desired.z;
      camera.setPosition(v);
    }
    camera.lookAt(
      new cc.Vec3(
        ahead.x + Math.cos(ahead.heading) * follow - focus * 2.5,
        ahead.y + 0.85 + leap - focus * 1.17,
        ahead.z - Math.sin(ahead.heading) * follow - this.origin,
      ),
    );
    const desiredFov = reducedMotion
      ? 57
      : 56 +
        Math.min(4, Math.max(0, run.speed - RULES.startSpeed) * 0.47) +
        Math.min(1, run.dash * 4) * 6 -
        7 * focus;
    this.camera.fov += (desiredFov - this.camera.fov) * (1 - Math.exp(-dt * 10));
  }
  stats() {
    return {
      chunks: this.chunks.size,
      objects: this.objects.size,
      renderers: this.root.getComponentsInChildren(cc.MeshRenderer).length,
    };
  }
  destroy() {
    for (const n of this.chunks.values()) disposeMeshNode(n);
    for (const r of [this.player, this.thief]) r.destroy();
    disposeMeshNode(this.backdrop);
    for (const n of this.objects.values()) {
      this.releaseObject(n);
    }
    this.contactMesh.destroy();
    for (const m of this.meshes.values()) m.destroy();
    this.camera.node.destroy();
    this.root.destroy();
    for (const m of [this.solid, this.facade, this.road, this.shadow, this.sky, this.actor])
      m.destroy();
  }
}
