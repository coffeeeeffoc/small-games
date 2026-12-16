import * as T from 'three';
import { landscape, jumpHeight, wingAt, clamp, mix, smooth } from '../content.mjs';
import { location, floorHeight } from './terrain.mjs';
import { airHeight } from '../flight.mjs';
import { V } from './ink.mjs';

// Non-colliding rivals often share a line. Keep a little room for each
// silhouette in a dead heat, blend back to true position while passing,
// and shrink the trailing ghost before it could obscure the camera.
export function frameRival(view, self, rider, side) {
  const gap = rider.d - self.d,
    lateral = rider.x - self.x;
  if (Math.abs(lateral) > 1.65) side = Math.sign(lateral);
  const overlap = (1 - smooth(0.05, 1.65, Math.abs(lateral))) * (1 - smooth(0, 5.6, Math.abs(gap)));
  const offset = side * 1.66 * overlap * (1 - smooth(3.9, 5.8, rider.x * side));
  view.pos.x += offset;
  view.pos.y += floorHeight(view.current, rider.x + offset) - floorHeight(view.current, rider.x);
  const distance = Math.hypot((lateral + offset) * 2.55, Math.max(0, gap));
  return { side, scale: Math.min(0.88, Math.max(0.06, distance * 0.22)) * smooth(-3.6, -0.8, gap) };
}

// Follow the course's tangent and keep the takeoff independent of camera roll.
// This rig is also exercised without a GPU in the projection tests.
export function chaseRig() {
  const camera = new T.PerspectiveCamera(54, 2, 0.075, 218);
  const rotation = new T.Euler();
  let landing = 0,
    bank = 0,
    boost = 0,
    pan = 0,
    wide = 0;
  function reset() {
    landing = bank = boost = pan = wide = 0;
  }
  function track(run, dt, reduced) {
    const d = run.d,
      current = landscape(run, d),
      jump = jumpHeight(run, d) + airHeight(run) + (run.phase ? Math.min(run.phase, 0.4) * 1.8 : 0);
    const wing = wingAt(run, d);
    const before = landscape(run, d - 3),
      after = landscape(run, d + 3);
    const ahead = landscape(run, d + 17);
    const dx = (after.x - before.x) / 6,
      dy = (after.y - before.y) / 6;
    const yaw = Math.atan(dx),
      slope = Math.atan(dy);
    const roll = clamp(Math.atan(current.bank) - run.vx * 0.019, -0.37, 0.37);
    const pos = V(
      ...location(run, d, run.x, 0.146 + jump + wing * (0.043 * Math.sin(run.time * 3.9) + 0.215)),
    );
    // Follow the ballistic tangent with the board, leaving the horizon steady.
    const air = reduced ? 0 : smooth(0, 1.65, jump);
    const takeoff = air ? Math.atan((jumpHeight(run, d + 1) - jumpHeight(run, d - 1)) * 0.5) : 0;
    const lift = run.air ? (run.air / run.airDuration - 0.5) * 0.58 : 0;
    const carve = smooth(2.4, 7, jump) * (1 - wing) * air;
    rotation.set(
      slope + (takeoff * 0.56 + lift) * air,
      -yaw - carve * 0.36,
      roll + carve * 0.125,
      'YXZ',
    );
    landing = Math.max(0, landing - 5.2 * dt);
    if (run.events.some((e) => e.type === 'land')) landing = 1;
    const ratioMovement = reduced ? 0.17 : 1;
    const bend = (ahead.x - current.x) / 17 - dx;
    const turn = clamp(bend * 0.52 + run.vx * 0.0088, -0.13, 0.13) * ratioMovement;
    bank = mix(bank, turn, 1 - Math.exp(-dt * 5));
    boost = mix(boost, clamp((run.speed - 29) / 21, 0, 1), 1 - Math.exp(-dt * 3.72));
    // In the tour the camera can drift out over the gorge. A handoff blends
    // back behind the rider without a cut or any change in simulated time.
    const touring = run.watch && !reduced;
    const show = {
      snow: -0.12,
      bough: 0.14,
      falls: -0.33,
      cloud: 0.27,
      meadow: -0.22,
      rail: 0.18,
      city: -0.21,
      tide: 0.32,
      rift: 0.16,
      orbit: -0.31,
    }[current.key];
    const dolly = smooth(4, 80, current.s) * smooth(328, 240, current.s);
    const desired = touring ? show * dolly * Math.sin(run.d * 0.015) : 0;
    pan = mix(pan, desired, 1 - Math.exp(-dt * 4));
    wide = mix(wide, touring ? dolly : 0, 1 - Math.exp(-dt * 3.4));
    const cameraYaw = yaw + bend * 0.32 + pan;
    const cameraSlope = clamp(((ahead.y - current.y) / 17) * 0.82, -0.225, 0.26);
    const trailDistance =
      5.86 +
      0.31 * smooth(2.7, 5.4, Math.abs(run.x)) +
      wing * 0.66 +
      jump * 0.072 +
      boost * 0.29 +
      wide * (1.05 + Math.sin(run.d * 0.034) * 0.49);
    const up = 2.91 + wing * 0.32 + jump * 0.108 + wide * (0.432 + 0.29 * Math.cos(run.d * 0.041));
    const jolt = reduced ? 0 : 0.085 * Math.sin(94 * run.hit) * smooth(0.68, 0.95, run.hit);
    const bob = (Math.sin(run.time * 3.3) * 0.037 + landing * 0.061) * ratioMovement + jolt;
    camera.position.set(
      pos.x - Math.sin(cameraYaw) * trailDistance - run.x * 0.261,
      pos.y + up - Math.sin(cameraSlope) * trailDistance + bob,
      pos.z + Math.cos(cameraYaw) * trailDistance,
    );
    const pitch = cameraSlope - 0.199 - jump * 0.0125 - 0.013 * wing;
    camera.rotation.set(pitch, -cameraYaw, bank, 'YXZ');
    camera.fov =
      54 + ratioMovement * (boost * 7 + wing * 1.24) + clamp((1.68 - camera.aspect) * 16, 0, 11);
    camera.updateProjectionMatrix();
    return {
      current,
      wing,
      jump,
      pos,
      rotation,
      slope,
      roll,
      landing,
      cameraYaw,
      pitch,
      bank,
      boost,
    };
  }
  return { camera, reset, track };
}
