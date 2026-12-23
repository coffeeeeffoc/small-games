import * as cc from '../vendor/cocos/cc.js';
import { Batch, disposeMeshNode } from './Geometry.js';
                                           
import { material } from './Materials.js';

// A tiny alpha mask unions projected limbs, so the shadow cannot darken itself
// as feet cross. One quad per runner, with no extra pass over the character mesh.
export class Silhouette {
  node         ;
          canvas     ;
          tex              ;
          mat             ;
          last = -100;
          owner         ;

  constructor(root         ) {
    const host = globalThis       ;
    this.canvas = host.wx?.createCanvas?.() || host.document.createElement('canvas');
    this.canvas.width = 160;
    this.canvas.height = 128;
    this.tex = new cc.Texture2D();
    this.tex.reset({ width: 160, height: 128, format: cc.Texture2D.PixelFormat.RGBA8888 });
    this.tex.setFilters(cc.Texture2D.Filter.LINEAR, cc.Texture2D.Filter.LINEAR);
    this.mat = material('city-silhouette', this.tex);
    const b = new Batch();
    b.quad(
      [
        [-1.25, 0, -2.8],
        [3.75, 0, -2.8],
        [3.75, 0, 1.2],
        [-1.25, 0, 1.2],
      ],
      [0.047, 0.13, 0.28, 0.39],
      [0, 1, 0],
    );
    this.node = b.node('Sun shadow', root, this.mat) ;
  }

  draw(runner        , ground        , slope        , clock        , overGap         ) {
    const at = runner.root.position;
    this.node.active = runner.root.active && !overGap;
    if (!this.node.active) return;
    this.node.setPosition(at.x, ground + 0.027, at.z);
    this.node.setRotationFromEuler((-Math.atan(slope) * 180) / Math.PI, 0, 0);
    if (runner === this.owner && clock >= this.last && clock - this.last < 1 / 36) return;
    this.owner = runner;
    this.last = clock;
    const c = this.canvas.getContext('2d');
    c.clearRect(0, 0, 160, 128);
    const origin = runner.root.worldPosition;
    const points                           = {};
    const add = (key        , v         ) => {
      const y = Math.max(0, v.y - ground);
      points[key] = [
        (v.x - origin.x + 1.25 + y * 0.76) * 32,
        (v.z - origin.z + 2.8 - y * 0.45) * 32,
      ];
    };
    const j = runner.joints;
    for (const key in j) add(key, j[key].worldPosition);
    c.lineCap = 'round';
    c.strokeStyle = '#fff';
    c.fillStyle = '#fff';
    const link = (a        , b        , d        ) => {
      const u = points[a],
        v = points[b];
      c.beginPath();
      c.lineWidth = d * 32;
      c.moveTo(u[0], u[1]);
      c.lineTo(v[0], v[1]);
      c.stroke();
    };
    const cap = (a        , r        ) => {
      c.beginPath();
      c.arc(points[a][0], points[a][1], r * 32, 0, Math.PI * 2);
      c.fill();
    };
    link('spine', 'head', 0.338);
    link('arm-1', 'arm1', 0.242);
    cap('hips', 0.197);
    cap('bag', 0.157);
    cap('head', 0.241);
    for (const s of [-1, 1]) {
      for (const [joint, tip, y, z] of [
        ['fore', 'hand', -0.355, 0],
        ['foot', 'toe', -0.057, 0.207],
      ]         ) {
        const v = new cc.Vec3(0, y, z);
        add(tip + s, cc.Vec3.transformMat4(v, v, j[joint + s].worldMatrix));
      }
      link('arm' + s, 'fore' + s, 0.183);
      link('fore' + s, 'hand' + s, 0.135);
      link('thigh' + s, 'shin' + s, 0.196);
      link('shin' + s, 'foot' + s, 0.136);
      link('foot' + s, 'toe' + s, 0.174);
    }
    this.tex.uploadData(this.canvas);
  }
  destroy() {
    disposeMeshNode(this.node);
    this.mat.destroy();
    this.tex.destroy();
    this.canvas.width = this.canvas.height = 1;
  }
}
