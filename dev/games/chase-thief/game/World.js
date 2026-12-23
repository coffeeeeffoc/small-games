import * as cc from '../vendor/cocos/cc.js';
import { Batch, rgb, disposeMeshNode } from './Geometry.js';
import { waterfront } from './Waterfront.js';
import { Silhouette } from './Silhouette.js';
import { cargoMesh, cargoShadow } from './Cargo.js';
                                                              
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
const PAVERS = { 'old-town': '#e8d9cb', alley: '#cedadf', market: '#f5d4af' };
const radians = 180 / Math.PI;
export class World {
  root         ;
  camera           ;
  chunks = new Map                 ();
          upcoming                                                     ;
  objects = new Map                 ();
  meshes = new Map                 ();
  contactMesh         ;
  playerCast            ;
  thiefCast            ;
  playerShadow         ;
  thiefShadow         ;
  solid             ;
  facade             ;
  port             ;
  hardware             ;
  road             ;
  water             ;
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
  constructor(
    scene          ,
    art     ,
    texture              ,
    horizon              ,
    port              ,
    quay              ,
  ) {
    this.scene = scene;
    this.art = art;
    this.solid = material('city-solid');
    this.facade = material('city-facade', texture);
    this.port = material('city-facade', port);
    this.hardware = material('city-hardware');
    this.road = material('city-road', quay);
    this.shadow = material('city-shadow');
    this.water = material('city-sea');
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
        [0.055, 0.107, 0.25, 0.38],
        [0, 1, 0],
      );
      const colors = contact.data.colors;
      colors[colors.length - 9] = colors[colors.length - 5] = 0;
    }
    this.contactMesh = cc.utils.createMesh(contact.data       , undefined, {
      calculateBounds: true,
    });
    this.playerShadow = this.contact(this.root, 0.48, 0.28);
    this.thiefShadow = this.contact(this.root, 0.48, 0.28);
    this.playerCast = new Silhouette(this.root);
    this.thiefCast = new Silhouette(this.root);
    this.meshes.set(
      'coin',
      cc.utils.createMesh(cargoMesh('coin')       , undefined, { calculateBounds: true }),
    );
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
    this.upcoming = undefined;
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
  // Build ahead in small slices, but fill the visible area synchronously on
  // entry or a replay seek. No GPU objects are allocated until the last slice.
  chunk(index        , run     ) {
    const parts = this.assemble(index, run);
    let piece = parts.next();
    while (!piece.done) piece = parts.next();
    return piece.value;
  }
  ;       *assemble(index        , run     )                           {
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
    const solids = new Batch();
    const facings          = [];
    const facades = new Batch(),
      harbor = new Batch(),
      water = new Batch(),
      road = new Batch(),
      shadows = new Batch();
    const point = (s        , offset        , dy = 0) => {
      const p = sampleRoute(s, run.seed, run.departure);
      return [p.x + Math.cos(p.heading) * offset, p.y + dy, p.z - Math.sin(p.heading) * offset];
    };
    for (let s = start; s < start + 40; s += 2) {
      const a = sampleRoute(s, run.seed, run.departure),
        b = sampleRoute(s + 2, run.seed, run.departure);
      const color = rgb(this.light?.road || PAVERS[a.district]);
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
          // Staggered blocks give the recessed quay wall a visible scale.
          const inner = z < hole.at ? 1 : -1;
          for (let layer = 0; layer < 4; layer++) {
            for (let k = 0; k < 6; k++) {
              const u = (k + (layer % 2) * 0.5) / 6;
              const t = Math.min(1, u + 1 / 6);
              const mid = edge(
                z + inner * 0.016,
                left + (GAP.width * (u + t)) / 2,
                -0.193 - 0.26 * layer,
              );
              const color = ['#88715a', '#665344', '#493f35', '#313036'][layer];
              solids.box(
                mid[0],
                mid[1],
                mid[2],
                a.laneWidth * GAP.width * (t - u) - 0.018,
                0.226,
                0.068,
                rgb(color),
                a.heading,
              );
            }
          }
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
          for (let k = 0; k < 12; k++) {
            const lip = edge(z - inner * 0.086, left + (GAP.width * (k + 0.5)) / 12);
            solids.box(
              lip[0],
              lip[1] + 0.049,
              lip[2],
              (a.laneWidth * GAP.width) / 12,
              0.039,
              0.125,
              rgb(k % 2 ? '#222a37' : '#ffc729'),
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
        const edge = (t        , offset        , y        ) => {
          const width = t === 0 ? a.width : b.width;
          return point(s + t, side * (width * 0.5 + offset), y);
        };
        // A continuous face closes the exposed strip between the two grades.
        solids.quad(
          [edge(0, 0, -0.13), edge(2, 0, -0.13), edge(2, 0, 0.09), edge(0, 0, 0.09)],
          rgb('#ac967e'),
          [-side, 0, 0],
        );
        solids.quad(
          [edge(0, 0, 0.09), edge(2, 0, 0.09), edge(2, 0.031, 0.125), edge(0, 0.031, 0.125)],
          rgb('#ffedc4'),
          [-side, 0.83, 0],
        );
        solids.quad(
          [
            edge(0, 0.031, 0.125),
            edge(2, 0.031, 0.125),
            edge(2, 0.235, 0.123),
            edge(0, 0.235, 0.123),
          ],
          rgb(s % 4 ? '#e3d6c3' : '#edd5ab'),
          [0, 1, 0],
        );
        road.quad(
          [
            edge(0, 0.235, 0.111),
            edge(2, 0.235, 0.111),
            edge(2, 2.64, 0.111),
            edge(0, 2.64, 0.111),
          ],
          rgb('#f5e5cc'),
          [0, 1, 0],
          [0, s, 0, s + 2, 2.405, s + 2, 2.405, s],
        );
        solids.quad(
          [edge(0, 2.61, 0.111), edge(2, 2.61, 0.111), edge(2, 2.61, -2.21), edge(0, 2.61, -2.21)],
          rgb('#d5b078'),
          [side, 0, 0],
        );
        const coast = [
          edge(0, 2.46, -1.54),
          edge(2, 2.46, -1.54),
          [side * 111, b.y - 1.54, s + 2],
          [side * 111, a.y - 1.54, s],
        ];
        water.quad(
          coast,
          this.light?.sky || [1, 1, 1, 1],
          [0, 1, 0],
          coast.flatMap(([x, _, z]) => [x, z]),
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
        const begins = sampleRoute(s - 2, run.seed, run.departure).split <= 0.58;
        if (begins || b.split <= 0.58) {
          const z = begins ? s : s + 2;
          solids.quad(
            [point(z, -0.8, 0), point(z, 0.8, 0), point(z, 0.8, 0.38), point(z, -0.8, 0.38)],
            rgb('#575a53'),
            [0, 0, begins ? -1 : 1],
          );
          for (let i = 0; i < 8; i++) {
            const x = -0.8 + i * 0.2;
            const at = point(z + (begins ? -0.025 : 0.025), x + 0.1, 0.203);
            solids.box(
              at[0],
              at[1],
              at[2],
              0.183,
              0.213,
              0.044,
              rgb(i % 2 ? '#2f2b29' : '#ffae26'),
              a.heading,
            );
          }
        }
        for (const side of [-1, 1]) {
          const x = side * 0.733;
          solids.quad(
            [
              point(s, x - 0.064, 0.4),
              point(s, x + 0.064, 0.4),
              point(s + 2, x + 0.064, 0.4),
              point(s + 2, x - 0.064, 0.4),
            ],
            rgb(s % 4 ? '#fff2cc' : '#d8ae77'),
            [0, 1, 0],
          );
        }
        solids.quad(
          [
            point(s, -0.8, 0.38),
            point(s, 0.8, 0.38),
            point(s + 2, 0.8, 0.38),
            point(s + 2, -0.8, 0.38),
          ],
          rgb(s % 4 ? '#b49270' : '#c69b70'),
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
    const block = {
      run,
      gaps,
      solids,
      facades,
      harbor,
      water,
      shadows,
      point,
      meshes: this.art.meshes,
      theme: this.wardrobe?.['主题'],
      light: this.light,
    };
    for (let s = start + 5; s < start + 40; s += 10) {
      yield;
      if (block.solids.data.positions.length > 41500 * 3) {
        block.solids = new Batch();
        facings.push(block.solids);
      }
      waterfront(block, s);
    }
    yield;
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
    const parent = new cc.Node('Street ' + index);
    this.root.addChild(parent);
    road.node('Paved road', parent, this.road);
    solids.node('Architecture and props', parent, this.solid);
    for (const mesh of facings) mesh.node('Market stalls', parent, this.solid);
    facades.node('Shop facades', parent, this.facade);
    harbor.node('Waterfront villas', parent, this.port);
    water.node('Bay', parent, this.water);
    shadows.node('Street shadows', parent, this.shadow);
    return parent;
  }
  obstacleMesh(type                              , district          , variant        ) {
    const key = district + '/' + type + '/' + variant;
    if (this.meshes.has(key)) return this.meshes.get(key) ;
    const data = cargoMesh(type, district, variant);
    const result = cc.utils.createMesh(data       , undefined, { calculateBounds: true });
    this.meshes.set(key, result);
    return result;
  }
  object(
    id        ,
    type                                       ,
    district           = 'old-town',
    variant = 0,
  ) {
    let n = this.objects.get(id);
    if (n) return n;
    n = new cc.Node(type + ' ' + id);
    this.root.addChild(n);
    const body = type === 'barrel' ? new cc.Node('Drum') : n;
    if (body !== n) n.addChild(body);
    const r = body.addComponent(cc.MeshRenderer);
    r.setMaterial(this.hardware, 0);
    r.mesh = type === 'coin' ? this.meshes.get(type)  : this.obstacleMesh(type, district, variant);
    if (type !== 'coin') {
      const name = 'Cast ' + type;
      if (!this.meshes.has(name))
        this.meshes.set(
          name,
          cc.utils.createMesh(cargoShadow(type)       , undefined, { calculateBounds: true }),
        );
      const cast = new cc.Node('Shade');
      n.addChild(cast);
      const shadow = cast.addComponent(cc.MeshRenderer);
      shadow.setMaterial(this.shadow, 0);
      shadow.mesh = this.meshes.get(name) ;
    }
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
    const first = Math.floor((run.s - 10) / 40),
      last = Math.floor((run.s + 150) / 40);
    if (this.upcoming && (this.upcoming.index < first || this.upcoming.index > last))
      this.upcoming = undefined;
    for (let i = first; i <= last; i++) {
      if (this.chunks.has(i)) continue;
      if (i * 40 < run.s + 76) {
        if (this.upcoming?.index === i) this.upcoming = undefined;
        this.chunks.set(i, this.chunk(i, run));
        continue;
      }
      if (this.upcoming?.index !== i) this.upcoming = { index: i, parts: this.assemble(i, run) };
      const part = this.upcoming.parts.next();
      if (part.done) {
        this.chunks.set(i, part.value);
        this.upcoming = undefined;
      }
      break;
    }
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
      if (o.type === 'gap' || !this.chunks.has(Math.floor(o.at / 40))) continue; // Trenches belong to the cut road mesh and share its lifetime.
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
      const n = this.object(
        o.id,
        o.type,
        p.district,
        Math.floor(hash(o.wave * 13 + o.lane, run.seed) * 3),
      );
      // A struck prop tips away before it passes between the player and
      // the camera. Events are transient and absent from race checkpoints.
      const width = o.fullWidth ? (p.laneWidth + 0.08) / (o.type === 'beam' ? 2.3 : 1.9) : 1;
      const shadow = n.getChildByName('Shade') ;
      shadow.active = this.struck?.id !== o.id || run.s < o.at;
      shadow.setRotationFromEuler(-Math.atan(p.slope) * radians, 0, 0);
      if (!shadow.active) {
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
        const drum = n.getChildByName('Drum') ;
        drum.setPosition(0, 0.344, 0);
        drum.setRotationFromEuler(-run.elapsed * 160, 0, 0);
      }
    }
    for (const c of visibleCoins(run)) {
      if (!this.chunks.has(Math.floor(c.at / 40))) continue;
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
    const current = sampleRoute(run.s, run.seed, run.departure);
    const aboveGap = (s        , lane        ) =>
      run.obstacles.some(
        (o) =>
          o.type === 'gap' &&
          Math.abs(o.at - s) < GAP.length * 0.5 &&
          Math.abs(lane - o.lane) < GAP.width * 0.5,
      );
    this.backdrop.setPosition(p.x + 16, p.y - 8.5, run.s + 136);
    this.playerShadow.setPosition(p.x, p.y + 0.037, p.z - 0.06);
    this.playerShadow.setScale(0.57 / (1 + airborne * 0.69), 1, 0.54 / (1 + airborne * 0.65));
    this.playerShadow.setRotationFromEuler(-Math.atan(current.slope) * radians, 0, 0);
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
    this.playerCast.draw(
      this.player,
      p.y,
      current.slope,
      poseTime,
      aboveGap(run.s, run.laneVisual),
    );
    this.playerShadow.active = this.playerCast.node.active;
    this.thief.root.active = run.mode !== 'race' || !!rival;
    if (!this.thief.root.active) this.thiefCast.node.active = false;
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
      const ground = sampleRoute(rival.s, run.seed, run.departure);
      this.thiefCast.draw(
        this.thief,
        q.y,
        ground.slope,
        rival.elapsed + this.rivalStop,
        aboveGap(rival.s, rival.laneVisual),
      );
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
      this.thiefCast.draw(this.thief, t.y, tp.slope, poseTime, aboveGap(ts, this.thiefLaneVisual));
    }
    this.thiefShadow.active = this.thiefCast.node.active;
    const origin = Math.floor(run.s / 400) * 400,
      delta = origin - this.origin;
    if (delta && this.cameraReady) {
      const c = this.camera.node.position;
      this.camera.node.setPosition(c.x, c.y, c.z - delta);
    }
    this.origin = origin;
    this.root.setPosition(0, 0, -this.origin);
    const back = sampleRoute(run.s - 5.86, run.seed, run.departure);
    const follow = (1 - run.laneVisual) * (current.laneWidth + current.split * 1.7) * 0.88;
    const ahead = sampleRoute(run.s + 10, run.seed, run.departure);
    const sway = reducedMotion ? 0 : Math.sin(run.stride * 2) * 0.029;
    const focus = finish >= 0 && !reducedMotion ? Math.min(1, finish * 2.6) : 0;
    const jolt = impact * Math.sin((poseTime - run.lastHit) * 84);
    const leap = airborne * 0.24;
    const desired = new cc.Vec3(
      back.x + Math.cos(back.heading) * follow + 0.19 * jolt + focus * 1.58,
      back.y + 3.16 + sway + leap + jolt * 0.13 - focus * 0.88,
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
    this.upcoming = undefined;
    for (const n of this.chunks.values()) disposeMeshNode(n);
    for (const r of [this.player, this.thief]) r.destroy();
    disposeMeshNode(this.backdrop);
    for (const n of this.objects.values()) {
      this.releaseObject(n);
    }
    this.playerCast.destroy();
    this.thiefCast.destroy();
    this.contactMesh.destroy();
    for (const m of this.meshes.values()) m.destroy();
    this.camera.node.destroy();
    this.root.destroy();
    for (const m of [
      this.solid,
      this.facade,
      this.port,
      this.hardware,
      this.road,
      this.water,
      this.shadow,
      this.sky,
      this.actor,
    ])
      m.destroy();
  }
}
