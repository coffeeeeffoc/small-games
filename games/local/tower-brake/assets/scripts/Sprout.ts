import { Mesh, MeshRenderer, Node } from 'cc';
import type { TowerWorld } from './TowerWorld';

// Local origin is the landing point. Face and shoulders tilt towards the overhead camera.
export class Sprout {
  root: Node;
  body: Node;
  head: Node;
  tail: Node;
  scarf: Node[] = [];
  eyes: Node[] = [];
  arms: Node[] = [];
  legs: Node[] = [];
  pose = 'ready';
  skin = '';
  constructor(
    private world: TowerWorld,
    mesh: Mesh,
    rival = false,
  ) {
    this.root = world.node(rival ? 'Rival' : 'Sprout', world.root);
    this.body = world.node('Torso', this.root);
    this.head = world.node('Head', this.body);
    const brown = rival ? '#d69c62' : '#974c2e',
      cream = '#ffdfba';
    const oval = (parent: Node, name: string, mat: string, pos: number[], size: number[]) =>
      world.shape(name, parent, mesh, mat, pos, size);
    oval(this.body, 'Coat', brown, [0, 0, 0], [0.45, 0.51, 0.4]);
    oval(this.body, 'Belly', cream, [0, -0.03, 0.1], [0.32, 0.39, 0.24]);
    oval(this.head, 'Fur', brown, [0, 0, 0], [0.86, 0.75, 0.72]);
    oval(this.head, 'Cheeks', cream, [0, -0.1, 0.26], [0.65, 0.45, 0.28]);
    oval(this.head, 'Smile', '#69212a', [0, -0.15, 0.398], [0.116, 0.112, 0.034]);
    oval(this.head, 'Tongue', '#ff7979', [0, -0.177, 0.412], [0.074, 0.045, 0.018]);
    oval(this.head, 'Nose', '#a24429', [0, -0.053, 0.416], [0.072, 0.046, 0.039]);
    for (const side of [-1, 1]) {
      oval(this.head, 'Ear', brown, [side * 0.425, 0.005, 0], [0.33, 0.34, 0.21]);
      oval(this.head, 'EarInside', '#fba589', [side * 0.446, 0.008, 0.067], [0.21, 0.215, 0.106]);
      oval(this.head, 'Mask', cream, [side * 0.134, 0.014, 0.267], [0.391, 0.466, 0.281]);
      oval(this.head, 'Blush', '#ff927b', [side * 0.224, -0.102, 0.364], [0.09, 0.046, 0.035]);
      const eye = world.node('Lid', this.head);
      eye.setPosition(side * 0.14, 0.005, 0.405);
      this.eyes.push(eye);
      oval(eye, 'Pupil', '#281725', [0, 0, 0], [0.091, 0.129, 0.058]);
      oval(eye, 'Gleam', 'star', [0.012, 0.022, 0.028], [0.03, 0.034, 0.018]);
      oval(
        this.head,
        'Sprig',
        side === 1 ? '#a2e857' : '#5bcd70',
        [side * 0.095, 0.461, 0],
        [0.13, 0.258, 0.095],
      ).setRotationFromEuler(0, 0, -side * 52);
      const arm = world.node('Shoulder', this.body);
      arm.setPosition(side * 0.178, 0.07, 0.014);
      oval(arm, 'Arm', brown, [0, -0.123, 0], [0.15, 0.32, 0.16]);
      oval(arm, 'Palm', cream, [0, -0.264, 0.027], [0.167, 0.162, 0.155]);
      this.arms.push(arm);
      const leg = world.node('Hip', this.body);
      leg.setPosition(side * 0.104, -0.13, 0);
      oval(leg, 'Thigh', brown, [0, -0.08, 0], [0.18, 0.23, 0.18]);
      oval(leg, 'Paw', cream, [0, -0.17, 0.048], [0.164, 0.148, 0.21]);
      this.legs.push(leg);
    }
    this.scarf.push(oval(this.body, 'Collar', 'jade', [0, 0.138, 0.016], [0.56, 0.147, 0.55]));
    this.scarf.push(oval(this.body, 'Ribbon', 'jade', [-0.31, 0.13, -0.16], [0.56, 0.143, 0.133]));
    this.scarf.push(oval(this.body, 'Tip', 'jade', [-0.6, 0.14, -0.168], [0.31, 0.164, 0.122]));
    oval(this.body, 'Clasp', 'gold', [0, 0.116, 0.28], [0.109, 0.109, 0.067]);
    this.tail = world.node('CurledTail', this.body);
    this.tail.setPosition(0.14, -0.13, -0.115);
    const curl: [number, number][] = [
      [0.01, 0],
      [0.13, -0.035],
      [0.26, -0.012],
      [0.334, 0.05],
    ];
    for (let i = 0; i <= 13; i++) {
      const a = -2.6 + i * 0.43,
        r = 0.183 - i * 0.008;
      curl.push([0.52 + Math.cos(a) * r, 0.16 + Math.sin(a) * r]);
    }
    for (let i = 1; i < curl.length; i++) {
      const [x, y] = curl[i],
        [u, v] = curl[i - 1];
      oval(
        this.tail,
        'Curl',
        brown,
        [(x + u) / 2, (y + v) / 2, 0],
        [Math.hypot(x - u, y - v) + 0.08, 0.091, 0.091],
      ).setRotationFromEuler(0, 0, (Math.atan2(y - v, x - u) * 180) / Math.PI);
    }
  }
  animate(s: any, t: number, reduced: boolean, skin: string, windup: number, impact: number) {
    if (this.skin !== skin) {
      this.skin = skin;
      const dye = this.world.material(
        skin === 'amber' ? '#ff9936' : skin === 'ice' ? '#609dff' : '#16c79e',
      );
      for (const n of this.scarf) n.getComponent(MeshRenderer)!.setMaterial(dye, 0);
    }
    const frozen = s.brakeLeft > 0,
      rising = s.v < -45,
      dive = s.v > 310;
    this.pose =
      s.status !== 'playing'
        ? s.status
        : windup > 0.25
          ? 'ready'
          : windup > 0
            ? 'crouch'
            : frozen
              ? 'hover'
              : impact > 0.09
                ? 'land'
                : rising
                  ? 'leap'
                  : s.v < 65
                    ? 'float'
                    : dive
                      ? 'dive'
                      : 'fall';
    const beat = reduced ? 0 : Math.sin(t * 11);
    const bend = reduced ? 0 : windup > 0 ? Math.min(1, (0.44 - windup) * 4) : impact / 0.18;
    const tilt = this.pose === 'dive' ? 18 : this.pose === 'leap' ? -14 : 0;
    this.body.setPosition(0, 0.38 - bend * 0.113, 0);
    this.body.setRotationFromEuler(-16 + tilt + bend * 21, 0, reduced ? 0 : beat * 4);
    this.head.setPosition(0, 0.48 - bend * 0.06, 0.02);
    this.head.setRotationFromEuler(-22 - tilt * 0.55, beat * 7, -beat * 5);
    for (const eye of this.eyes) eye.setScale(1, t % 3.1 < 0.104 ? 0.13 : 1, 1);
    this.arms.forEach((n, i) => {
      const side = i ? 1 : -1;
      const lift =
        windup > 0
          ? 27 - bend * 24
          : frozen
            ? 89 + beat * 13
            : rising
              ? 119 + side * 24
              : dive
                ? 149
                : 74;
      n.setRotationFromEuler(-19 + beat * 12, 0, side * lift);
      this.legs[i].setRotationFromEuler(
        28 * bend + (rising ? side * 38 : beat * side * 19),
        0,
        side * (14 + bend * 23),
      );
    });
    this.tail.setRotationFromEuler(beat * 9, 0, 12 + beat * 15 + (dive ? 29 : 0));
    const wave = beat * 12 - (dive ? 41 : 0);
    this.scarf[1].setRotationFromEuler(0, 0, wave);
    this.scarf[2].setPosition(
      -0.31 - 0.29 * Math.cos((wave * Math.PI) / 180),
      0.14 - 0.31 * Math.sin((wave * Math.PI) / 180),
      -0.168,
    );
    this.scarf[2].setRotationFromEuler(0, 0, wave - beat * 27);
  }
}
