// Visual feedback is advanced on the presentation clock, never on a replay tick.
import { clamp } from './paint.mjs';
export function rowOf(s, id) {
  const i = s.cages.findIndex((o) => o.person === id || o.id === id);
  const role = s.cages[i]?.role;
  return role === 'medic'
    ? 3
    : role === 'engineer'
      ? 2
      : Math.abs(i + s.endlessWave + Math.max(0, s.levelIndex)) % 2;
}
export class Effects {
  constructor() {
    this.particles = [];
    this.captions = [];
    this.echoes = [];
    this.flash = {};
    this.trail = [];
    this.shake = 0;
    this.punch = 0;
    this.squash = 0;
    this.pop = 0;
    this.clock = 0;
    this.hum = 0;
    this.ding = 0;
  }
  burst(x, y, count, hue, kind = 'spark') {
    for (let i = 0; i < count && this.particles.length < 95; i++) {
      const angle = (2 * Math.PI * (i + Math.random())) / count;
      const speed = 70 + Math.random() * 155;
      this.particles.push({
        kind,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 50,
        hue: i % 3 ? hue : '#fff8d0',
        ttl: 0,
        duration: 0.32 + Math.random() * 0.44,
        spin: Math.random() * 6,
        size: 2 + Math.random() * 3.5,
      });
    }
  }
  caption(msg, x = 195, y = 450, kind = 'yellow') {
    this.captions.unshift({ msg, x: clamp(x, 71, 319), y, life: 0, kind });
    if (this.captions.length > 3) this.captions.length = 3;
  }
  on(a, list) {
    const s = a.game,
      skin = a.outfit['特效'];
    const sound = (id) => a.sound(id);
    const burst = (x, y, n, hue = '#ffa619') => {
      if (!a.settings.reduce)
        this.burst(
          x,
          y,
          skin === 'bloom' ? n + 6 : n,
          skin === 'ice-spark' ? '#7deaff' : hue,
          skin === 'ice-spark' ? 'bubble' : skin === 'bloom' ? 'star' : 'spark',
        );
    };
    const shake = (power) => {
      if (!a.settings.reduce) this.shake = power;
      if (a.settings.vibration && this.clock >= this.hum) {
        a.platform.haptic?.();
        this.hum = this.clock + 0.22;
      }
    };
    for (const e of list) {
      const { x, y, type } = e;
      switch (type) {
        case 'launch':
          sound('launch');
          this.punch = 0.22;
          burst(x, y, 7);
          break;
        case 'wall':
          if (this.clock > this.ding) {
            sound('wall');
            this.ding = this.clock + 0.09;
          }
          burst(x, y, 3);
          break;
        case 'metal':
          sound('metal');
          burst(x, y, 6, '#77e8ff');
          break;
        case 'hit':
          this.flash[e.id] = 0.21;
          if (e.hp || e.kind === 'brick') sound(e.kind === 'brick' ? 'wood' : 'metal');
          burst(x, y, 5);
          break;
        case 'break': {
          const cage = e.kind === 'cage';
          burst(x, y, cage ? 19 : 9, cage ? '#ffc629' : '#78ffde');
          if (cage) {
            shake(3.5);
            sound('break');
            this.echoes.push({ type, x, y, age: 0 });
          }
          break;
        }
        case 'fall':
          sound('chute');
          break;
        case 'rescue':
          this.squash = 1;
          this.pop = 1;
          this.echoes.push({ x, y, type, row: rowOf(s, e.id), age: 0 });
          burst(x, y, 17, '#56ffb9');
          shake(e.perfect ? 4 : 2);
          this.caption(
            (e.perfect ? '正中！' : '接住啦') + ' +' + e.points,
            x,
            548,
            e.perfect ? 'yellow' : 'green',
          );
          sound('rescue' + Math.min(4, s.rescueCombo));
          break;
        case 'rescue-chain':
          this.caption(e.combo + ' 连救 · 展翼！', 195, 408, 'green');
          break;
        case 'engineer':
          this.caption('工程师 · 展翼 8 秒', 195, 364, 'green');
          break;
        case 'medic':
          this.caption(e.gained ? '医疗员 · 补球 +1' : '医疗员归队', 195, 364, 'green');
          break;
        case 'miss':
          this.caption('落入安全网', x, 565, 'red');
          sound('drop');
          break;
        case 'ball-lost':
          this.trail.length = 0;
          this.caption(s.mode === 'rush' ? '自动补球' : '掉球 −1', 195, 485, 'red');
          sound('drop');
          break;
        case 'bounce':
          this.squash = 0.72;
          burst(x, y, 6, '#fff212');
          sound(e.center ? 'center' : 'bounce');
          break;
        case 'slow-motion':
          this.caption('专注时刻', 195, 392, 'blue');
          sound('slow');
          break;
        case 'charged':
          this.caption('雷翼就绪！', 195, 442);
          this.captions[0].charge = true;
          sound('charge');
          break;
        case 'bolt':
          this.captions = this.captions.filter((c) => !c.charge);
          this.caption('雷翼突击！', 195, 442, 'blue');
          this.trail.length = 0;
          shake(4);
          sound('bolt');
          this.punch = 0.42;
          this.echoes.push({ type, x, y, to: e.to, age: 0 });
          break;
        case 'mechanism':
          this.caption(
            { switch: '开启闸门', splitter: '分裂 ×' + e.balls, pulse: '冲击波' }[e.kind],
            x,
            y - 20,
            'blue',
          );
          burst(x, y, 18, '#85efff');
          sound('charge');
          this.echoes.push({ type, x, y, r: e.radius || 55, age: 0 });
          break;
        case 'wave':
          this.caption('第 ' + e.wave + ' 波', 195, 400);
          sound('win');
          break;
        case 'win':
        case 'lose':
          sound(type);
          break;
        case 'revive':
          sound('charge');
          break;
      }
    }
  }
  tick(dt, s, reduce) {
    this.clock += dt;
    this.squash = Math.max(0, this.squash - dt * 6);
    this.pop = Math.max(0, this.pop - dt * 4);
    this.punch = Math.max(0, this.punch - dt);
    this.shake = Math.max(0, this.shake - dt * 25);
    for (const id in this.flash) if ((this.flash[id] -= dt) < 0) delete this.flash[id];
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.ttl += dt;
      p.x += dt * p.vx;
      p.y += dt * p.vy;
      p.vy += dt * 545;
      p.spin += dt * 9;
      if (p.ttl >= p.duration) this.particles.splice(i, 1);
    }
    for (let i = this.captions.length - 1; i >= 0; i--)
      if ((this.captions[i].life += dt) > 1) this.captions.splice(i, 1);
    for (let i = this.echoes.length - 1; i >= 0; i--)
      if ((this.echoes[i].age += dt) > 0.74) this.echoes.splice(i, 1);
    for (let i = this.trail.length - 1; i >= 0; i--)
      if ((this.trail[i].t += dt) > 0.2) this.trail.splice(i, 1);
    if (!reduce && s.phase === 'playing')
      for (const b of [s.ball, ...s.extraBalls])
        if (b.active) this.trail.push({ x: b.x, y: b.y, t: 0, blue: b.boltUntil > s.time });
  }
}
