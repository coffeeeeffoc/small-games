import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  logicalInsets,
  lockCaption,
  navigationCaption,
  safeBounds,
  homeRail,
  splitHeader,
  ZERO_INSETS,
  radarContacts,
  salvageContacts,
  wheelAngle,
  previewAngle,
  PREVIEW_MS,
  SPIN_MS,
  missionRating,
  objectiveText,
  campaignNotice,
  engagementHint,
  navigationTarget,
  distanceText,
} from '../assets/scripts/core/presentation.ts';
import { createRun } from '../assets/scripts/core/rules.ts';

import { MISSIONS } from '../assets/scripts/core/content.ts';
import { dogfight } from '../assets/scripts/core/duel.ts';
import { readCue, cues } from '../scripts/sound-bank.mjs';
test('first patrol teaches the gunsight, supply choice and interrupt without covering warnings', () => {
  const s = createRun(MISSIONS[0]);
  assert.match(campaignNotice(s), /十字.*按住开火/);
  s.wave = 1;
  s.notice = '穿门二选一 · 高门补弹，低门回盾清热';
  assert.equal(campaignNotice(s), s.notice);
  s.wave = 2;
  s.notice = '3/3 · ' + s.mission.waves[2].label;
  assert.match(campaignNotice(s), /连中两炮打断齐射/);
  for (const warning of ['导弹来袭', '齐射已打断 · 追击反攻', '俯冲突袭 · 拉起，6 秒内 6 发强化弹']) {
    s.notice = warning;
    assert.equal(campaignNotice(s), warning);
  }
});
test('the flight label clears both the projectile sight and the altitude / dive readouts', () => {
  for (const width of [690, 710, 844, 932]) {
    const a = safeBounds(width, 390, { left: 31, top: 7, right: 13, bottom: 19 }, ZERO_INSETS);
    for (let x = 20; x < width; x += 17)
      for (let y = 5; y < 390; y += 11)
        for (const offset of [-90, -49, 0, 43, 87]) {
          const sight = { visible: true, x: x + offset, y: y + Math.sign(offset) * 32 };
          const c = lockCaption(a, x, y, sight);
          assert.ok(c.labelX >= a.left + 99 && c.labelX + 140 <= a.right);
          assert.ok(c.labelY >= a.top + 103 && c.labelY <= a.bottom - 82);
          assert.ok(Math.abs(c.labelY - y) >= 28);
          assert.ok(
            Math.abs(c.labelX + 70 - sight.x) >= 87.9 || Math.abs(c.labelY - sight.y) >= 25.9,
            JSON.stringify({ c, x, y, sight }),
          );
        }
  }
});
test('transport guidance clears an overlapping enemy range, target ring and cannon lead', () => {
  // Heavy charging at the transport at the start of Valley Escort, 844 x 390.
  const sight = { x: 422, y: 153, visible: true };
  const lock = { x: 422, y: 182, labelX: 352, labelY: 214 };
  const a = safeBounds(844, 390, ZERO_INSETS, ZERO_INSETS);
  const escort = navigationCaption(a, 390, 424, sight, lock);
  assert.ok(escort?.pointer && escort.y + escort.h < sight.y - 16);
  for (const width of [520, 690, 844, 932]) {
    const safe = safeBounds(width, 390, { left: 25, top: 7, right: 12, bottom: 19 }, ZERO_INSETS);
    for (let y = 70; y <= 295; y += 7)
      for (const dx of [-150, -39, 0, 75, 145]) {
        const aim = { x: width / 2 + dx, y, visible: true };
        const marker = { x: width / 2, y: y + 29, ...lockCaption(safe, width / 2, y + 29, aim) };
        const nx = width / 2 + dx / 2;
        const box = navigationCaption(safe, 390, nx, aim, marker);
        if (!box) {
          assert.ok(width < 690);
          continue;
        }
        assert.ok(box.x >= safe.left + 121 && box.x + box.w <= safe.right - 163);
        assert.ok(box.y >= safe.top + 98 && box.y + box.h <= 234);
        for (const [cx, cy, rx, ry] of [
          [aim.x, aim.y, 16, 16],
          [marker.x, marker.y, 21, 21],
          [marker.labelX + 70, marker.labelY, 73, 13],
        ]) {
          assert.ok(Math.abs(box.x + 73 - cx) >= 73 + rx || Math.abs(box.y + 10 - cy) >= 10 + ry);
          if (box.pointer)
            assert.ok(Math.abs(nx - cx) >= 6 + rx || Math.abs(box.y - 8 - cy) >= 6 + ry);
        }
      }
  }
});
test('wheel preview coasts through one turn and returns to the original slot', () => {
  const angle = (t) => previewAngle(PREVIEW_MS * (1 - t), false);
  assert.equal(angle(0), 0);
  assert.equal(angle(1), 2 * Math.PI);
  assert.ok(angle(0.25) > 0 && angle(0.25) < angle(0.75));
  assert.ok(angle(0.25) > angle(1) - angle(0.75));
  assert.ok(previewAngle(PREVIEW_MS / 2, true) <= 0.12);
  assert.ok(Math.abs(previewAngle(0, true)) < 1e-9);
});
test('TapTap menu segments keep account, wallet and actions usable on compact frames', () => {
  for (const [width, height] of [
    [568, 320],
    [640, 360],
    [800, 366],
    [920, 430],
    [1024, 768],
  ]) {
    const w = Math.max(Math.min(710, width), (390 * width) / height);
    const scale = width / w;
    const touch = Math.max(46, 44 / scale);
    for (const notch of [0, 40])
      for (const centered of [false, true]) {
        const safe = safeBounds(
          w,
          height / scale,
          { ...ZERO_INSETS, left: notch / scale, right: (40 - notch) / scale },
          ZERO_INSETS,
        );
        const leftEnd = ((centered ? width / 2 - 50 : width - 93) - 6) / scale;
        const menuEnd = ((centered ? width / 2 + 50 : width - 12) + 6) / scale;
        const split = splitHeader(leftEnd, safe.right, menuEnd, touch);
        const right = split ? safe.right : leftEnd;
        const { account, coinEnd, coins, presence } = homeRail(safe.left, right, touch, split);
        assert.ok(account >= touch && safe.left + account <= leftEnd);
        assert.ok(safe.left + account <= coinEnd - coins + 1e-5);
        assert.ok(coinEnd <= leftEnd || coinEnd - coins >= menuEnd - 1e-5);
        assert.ok(presence >= touch);
        assert.ok(coinEnd <= right - 2 * touch - presence);
        if (split) assert.ok(right - 2 * touch - presence >= menuEnd - 1e-5);
        assert.ok(right <= leftEnd || right - 3 * touch >= menuEnd);
      }
  }
});
test('asymmetric physical safe areas rotate once into Cocos logical space', () => {
  const physical = { left: 31, top: 7, right: 13, bottom: 19 };
  assert.deepEqual(logicalInsets(physical, false, 0.5), {
    left: 62,
    top: 14,
    right: 26,
    bottom: 38,
  });
  assert.deepEqual(logicalInsets(physical, true, 0.5), {
    left: 14,
    top: 26,
    right: 38,
    bottom: 62,
  });
  for (const [width, height] of [
    [667, 375],
    [844, 390],
    [932, 430],
    [390, 844],
  ]) {
    const scale = Math.min(width, height) / 390;
    const inset = logicalInsets(physical, width < height, scale);
    const bounds = safeBounds(Math.max(width, height) / scale, 390, inset, ZERO_INSETS);
    assert.ok(bounds.left >= inset.left && bounds.top >= inset.top);
    assert.ok(
      bounds.right <= Math.max(width, height) / scale - inset.right &&
        bounds.bottom <= 390 - inset.bottom,
    );
    assert.ok(bounds.width > 570 && bounds.height > 300);
  }
  const a = safeBounds(844, 390, physical, physical),
    b = safeBounds(844, 390, physical, ZERO_INSETS);
  assert.deepEqual(a, b, 'native and Web safe areas are merged, never double-counted');
});
test('radar follows real relative enemy coordinates, heading and live targets', () => {
  const s = createRun();
  s.enemies = [
    { id: 1, x: 0, y: 95, z: -450, hp: 1 },
    { id: 2, x: 1800, y: 95, z: 0, hp: 1 },
    { id: 3, x: 0, y: 95, z: 0, hp: 0 },
  ];
  assert.deepEqual(radarContacts(s, 900), [
    { id: 1, x: 0, y: -0.5, distance: 450, outside: false },
    { id: 2, x: 1, y: -0, distance: 1800, outside: true },
  ]);
  s.player.yaw = Math.PI / 2;
  const r = radarContacts(s, 900);
  assert.ok(Math.abs(r[0].x + 0.5) < 1e-12);
  assert.ok(Math.abs(r[1].y + 1) < 1e-12);
});
test('dogfight navigation identifies the opposing pilot on both sides of the merge', () => {
  const arena = dogfight.initial(17);
  for (const seat of [0, 1]) {
    const s = dogfight.seat(arena, seat);
    const nav = navigationTarget(s);
    assert.equal(nav.label, '对手');
    assert.equal(nav.point, s.enemies[0]);
  }
});
test('interception distinguishes beacon progress, enemy range and required action', () => {
  const s = createRun(MISSIONS[1]);
  s.noticeTime = 0;
  assert.match(objectiveText(s), /^信标 0\/3/);
  assert.equal(navigationTarget(s).label, '主目标·信标机');
  const point = { ...s.player, z: s.player.z - 13201 };
  assert.equal(distanceText(13201), '13.2km');
  assert.match(engagementHint(s, point), /超出射程.*长按加速/);
  point.z = s.player.z - 2500;
  assert.match(engagementHint(s, point), /导弹射程内/);
  s.missileCooldown = 2;
  assert.match(engagementHint(s, point), /导弹冷却/);
  s.missileCooldown = 0;
  s.missiles = 0;
  assert.match(engagementHint(s, point), /导弹耗尽.*机炮/);
  s.notice = '地形迫近 · 立即拉升';
  s.noticeTime = 1;
  assert.equal(engagementHint(s, point), s.notice);
  s.noticeTime = 0;
  point.z = s.player.z - 1200;
  assert.match(engagementHint(s, point), /机炮射程内/);
  point.z = s.player.z + 1200;
  assert.match(engagementHint(s, point), /目标在后方/);
  s.enemies = s.enemies.filter((e) => !e.priority);
  assert.match(objectiveText(s), /^信标 1\/3 · 剩余护航 2$/);
});

test('debrief stars derive only from actual completion and remaining hull', () => {
  const s = createRun();
  assert.equal(missionRating(s), 0);
  s.status = 'won';
  for (const [h, stars] of [
    [100, 3],
    [80, 3],
    [79, 2],
    [50, 2],
    [49, 1],
  ]) {
    s.player.hull = h;
    assert.equal(missionRating(s), stars);
  }
  s.status = 'lost';
  assert.equal(missionRating(s), 0);
  assert.equal(s.score, 0);
});
test('original sound bank is deterministic, finite and normalized without clipping', () => {
  const sizes = {
    shoot: 15038,
    hit: 18566,
    kill: 62226,
    damage: 44144,
    pickup: 25622,
    missile: 77660,
    scan: 17244,
    won: 33560,
    lost: 63990,
    wind: 258912,
  };
  assert.deepEqual(cues, Object.keys(sizes));
  for (const name of cues) {
    const a = readCue(name),
      b = readCue(name);
    assert.deepEqual(a.wav, b.wav);
    assert.ok(a.rms > 0.01 && a.rms < 0.6);
    assert.ok(a.peak <= 0.8);
    assert.equal(a.wav.length, sizes[name]);
    if (name === 'wind')
      assert.ok(Math.abs(a.wav.readInt16LE(44) - a.wav.readInt16LE(a.wav.length - 2)) < 100);
  }
});

test('wheel advances from any old sector and settles on the receipt without a final jump', () => {
  for (let old = 0; old < 8; old++)
    for (let stop = 0; stop < 8; stop++) {
      const start = (-Math.PI * old) / 4,
        angle = (t) => wheelAngle(start, stop, t);
      assert.equal(angle(0) - start, 0);
      assert.ok(angle(600) > angle(300));
      assert.ok(angle(1300) - angle(1200) < angle(500) - angle(400));
      assert.ok(angle(200) - angle(100) > angle(100) - start);
      assert.ok(angle(SPIN_MS) - start >= Math.PI * 8 - 1e-8);
      assert.ok(Math.abs(Math.cos(angle(SPIN_MS) + (Math.PI * stop) / 4) - 1) < 1e-10);
      assert.equal(angle(SPIN_MS), angle(SPIN_MS + 500));
    }
});
test('radar salvage is local to heading and distinguishes vertical separation from pickup range', () => {
  const s = createRun(),
    p = s.player;
  p.yaw = Math.PI / 2;
  s.pickups = [
    { ...p, x: p.x + 400 },
    { ...p, x: p.x + 400, y: p.y + 1000 },
    { ...p, x: p.x + 6200 },
  ];
  const dots = salvageContacts(s);
  assert.equal(dots.length, 2);
  assert.ok(Math.abs(dots[0].x) < 1e-10 && dots[0].y < 0);
  assert.deepEqual(
    dots.map((d) => d.near),
    [true, false],
  );
});
