// Record only the rendered game and its live Web Audio bus. The save represents
// prior progress. All steering, dashes, upgrades and casts go through touch input.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { harness, swipePoint, root, snapshot, controlPoint, tap } from './cocos-harness.mjs';
import { createProfile } from '../src/progression.mjs';
import { LEVEL_ORDER } from '../src/config.mjs';
import { verifyPrebuilt } from '../scripts/artifact.mjs';

if (!process.env.BULLET_QA_BUNDLE) await verifyPrebuilt(root);
const output = path.join(root, 'outputs/dew-media', process.env.MEDIA_BATCH || 'current');
const report = {
  creator: JSON.parse(await readFile(path.join(root, 'dist/build-info.json'), 'utf8')).sourceHash,
  captures: [],
};
await mkdir(output, { recursive: true });
const h = await harness({ capture: true });
const plan = {
  garden: ['heartgarden', 'ground', 'honey', 43],
  rain: ['terraces', 'moon', 'ocean', 21],
  sky: ['skyreach', 'rose', 'orchid', 23],
  duel: ['wetland', 'moon', 'honey', 32],
};
function installMix() {
  const taps = new Map();
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...args) {
    const ctx = this.context;
    if (dest === ctx.destination && ctx.createMediaStreamDestination) {
      if (!taps.has(ctx)) taps.set(ctx, ctx.createMediaStreamDestination());
      connect.call(this, taps.get(ctx), ...args);
    }
    return connect.call(this, dest, ...args);
  };
  window.recordGarden = () => {
    const canvas = document.getElementById('GameCanvas');
    const stream = canvas.captureStream(30);
    for (const sink of taps.values()) stream.addTrack(sink.stream.getAudioTracks()[0]);
    const recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp8,opus',
      videoBitsPerSecond: 8500000,
      audioBitsPerSecond: 160000,
    });
    const parts = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    const started = performance.now();
    window.doneGarden = () =>
      new Promise((resolve) => {
        recorder.onstop = async () => {
          const duration = (performance.now() - started) / 1000;
          for (const track of stream.getVideoTracks()) track.stop();
          const input = new Blob(parts, { type: 'video/webm' });
          const reader = new FileReader();
          reader.onload = () => resolve({ duration, url: reader.result });
          reader.readAsDataURL(input);
        };
        recorder.stop();
      });
    recorder.start(500);
    return [canvas.width, canvas.height, stream.getAudioTracks().length];
  };
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const heroMove = ({ player: p, enemies, time: t }) => {
  const target = { x: 720 + 155 * Math.sin(t * 0.66), y: 460 + 190 * Math.cos(t * 0.59) };
  const near = enemies.filter((e) => distance(p, e) < 93);
  for (const e of near) {
    const d = Math.max(10, distance(p, e));
    target.x += ((p.x - e.x) * 16500) / (d * d);
    target.y += ((p.y - e.y) * 16500) / (d * d);
  }
  const l = Math.max(84, distance(p, target));
  return { dx: (target.x - p.x) / l, dy: (target.y - p.y) / l };
};
async function record(name) {
  const [level, scene, trail, seconds] = plan[name];
  const dir = path.join(output, name);
  await mkdir(dir, { recursive: true });
  const result = { name, level, scene, trail, events: [] };
  report.captures.push(result);
  const session = await h.open({
    width: 360,
    height: 640,
    scale: 2,
    sdk: installMix,
    profile: createProfile({
      xp: 10500,
      coins: 384,
      completed: LEVEL_ORDER.slice(0, -1),
      selectedLevelId: level,
      upgrades: {
        health: 12,
        armor: 8,
        attack: 3,
        fireRate: 3,
        pet: 2,
        weaponPierce: 1,
        seedMastery: 2,
      },
      journal: { owned: [scene, trail], equipped: { scene, trail } },
    }),
  });
  const { page: p, touch } = session;
  const shot = (file) => p.screenshot({ path: path.join(dir, file + '.png') });
  await p.waitForTimeout(550);
  const info = await snapshot(p);
  assert.equal(info.controls.developerMode, false);
  assert.equal(info.profile.journal.equipped.scene, scene);
  assert.equal(info.profile.journal.equipped.trail, trail);
  assert.equal(info.storage.warning, '');
  await shot('home');
  await tap(p, 'settings');
  if (!(await snapshot(p)).buttons.some((b) => b.id === 'setting:hints')) await tap(p, 'more');
  await tap(p, 'setting:hints');
  await tap(p, 'back');
  await tap(p, 'levels');
  await shot('levels');
  await tap(p, 'back');
  if (name === 'duel') {
    for (const id of ['contest', 'mode:ai', 'tier:2', 'course:1', 'launch']) await tap(p, id);
  } else await tap(p, 'start');
  await p.waitForFunction(() => window.__bulletGarden.snapshot().state.time >= 1.5);
  assert.equal((await snapshot(p)).state.levelId, level);
  result.format = await p.evaluate(() => window.recordGarden());
  console.log(name, result.format);
  assert.deepEqual(result.format, [720, 1280, 1]);
  const start = Date.now();
  let held = false,
    nextSkill = 3.2,
    nextDash = 5.7,
    nextShot = 3.5,
    round = 0;
  let lastTime = 0;
  while (Date.now() - start < seconds * 1250) {
    const a = await snapshot(p);
    const s = a.state,
      t = s.time;
    if (t > seconds + 1.5) break;
    if (a.screen === 'upgrade') {
      await touch('touchCancel', 1);
      held = false;
      await shot('upgrade' + round++);
      await p.waitForTimeout(830);
      const cards = a.buttons.filter((b) => b.id.startsWith('upgrade:'));
      const pick = cards.find((b) => b.id.startsWith('upgrade:boon-')) || cards[0];
      await tap(p, pick.id);
      result.events.push(['choice', pick.id, t]);
      continue;
    }
    if (a.screen !== 'playing') {
      await p.waitForTimeout(650);
      await shot('outcome');
      await p.waitForTimeout(1400);
      break;
    }
    if (s.time - lastTime > 3) {
      lastTime = s.time;
      console.log(
        name,
        t.toFixed(1),
        s.kills,
        s.enemies.length,
        s.skills.map((x) => x.kind + ':' + Math.floor(x.energy)),
      );
    }
    const j = swipePoint(a);
    if (!j) {
      await p.waitForTimeout(35);
      continue;
    }
    const { dx, dy } = heroMove(s);
    if (!held) {
      await touch('touchStart', 1, j);
      held = true;
    }
    await touch('touchMove', 1, { x: j.x + dx * 18, y: j.y + dy * 18 });
    const next = s.stats.skillCasts % s.skills.length;
    const k =
      s.skills[next]?.energy >= 100 ? next : s.skills.findIndex((slot) => slot.energy >= 100);
    if (k >= 0 && s.enemies.length && t >= nextSkill) {
      const groupScore = (e) =>
        s.enemies.filter((other) => distance(e, other) < 92).length * 120 +
        e.hp * 0.2 -
        distance(s.player, e) * 0.24;
      const e = s.enemies.toSorted((a, b) => groupScore(b) - groupScore(a))[0];
      const { camera: c, battle: b } = a.viewport;
      const aim = {
        x: Math.max(16, Math.min(344, b.w / 2 + (e.x - c.x) * c.zoom)),
        y: Math.max(b.y + 12, Math.min(b.y + b.h - 60, b.y + b.h / 2 + (e.y - c.y) * c.zoom)),
      };
      const icon = controlPoint(a, 'skill:' + k);
      if (!icon) continue;
      await touch('touchStart', 2, icon);
      for (let m = 1; m <= 4; m++) {
        await touch('touchMove', 2, {
          x: icon.x + ((aim.x - icon.x) * m) / 4,
          y: icon.y + ((aim.y - icon.y) * m) / 4,
        });
        await p.waitForTimeout(36);
      }
      await p.waitForTimeout(120);
      await shot('aim' + Math.floor(t));
      await touch('touchEnd', 2);
      await p.waitForTimeout(112);
      await shot('cast' + Math.floor(t));
      const after = await snapshot(p);
      if (after.state.stats.skillCasts > s.stats.skillCasts) {
        result.events.push(['cast', s.skills[k].kind, t]);
        if (s.skills[k].kind === 'blast') {
          await p.waitForTimeout(345);
          await shot('blast' + Math.floor(t));
        }
      }
      nextSkill = t + 4;
    } else if (t >= nextDash && controlPoint(a, 'dash')) {
      await touch('touchStart', 2, controlPoint(a, 'dash'));
      await touch('touchEnd', 2);
      result.events.push(['dash', t]);
      nextDash = t + 6.7;
    }
    if (t > nextShot) {
      await shot('field' + String(Math.floor(t)).padStart(2, '0'));
      nextShot = t + 2.55;
    }
    await p.waitForTimeout(120);
  }
  const { url, duration } = await p.evaluate(() => window.doneGarden());
  await writeFile(path.join(dir, 'raw.webm'), Buffer.from(url.split(',')[1], 'base64'));
  const end = await snapshot(p);
  assert(end.state.stats.skillCasts > 0, 'Recording needs at least one completed drag cast');
  result.runtime = duration;
  result.playing = end.state.time;
  result.screen = end.screen;
  result.kills = end.state.kills;
  result.stats = end.state.stats;
  console.log(name, duration, result.playing, result.kills, end.screen);
  await session.close();
  await writeFile(
    path.join(dir, 'capture.json'),
    JSON.stringify({ creator: report.creator, ...result }, null, 2),
  );
}
try {
  if (process.argv.length === 2 || process.argv.includes('garden')) {
    const opening = await h.open({ width: 360, height: 640, scale: 2 });
    await tap(opening.page, 'start');
    await opening.page.waitForFunction(() => window.__bulletGarden.snapshot().controls.swipeHint);
    await opening.page.waitForTimeout(450);
    await opening.page.screenshot({ path: path.join(output, 'opening.png') });
    await opening.close();
  }
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(plan))
    await record(name);
  assert.deepEqual(h.errors, []);
} finally {
  await h.close();
  await writeFile(
    path.join(output, 'last.json'),
    JSON.stringify({ ...report, errors: h.errors }, null, 2),
  );
}
