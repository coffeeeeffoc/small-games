import * as T from 'three';
import { courier } from './courier.mjs';
import { Ink, paints, releaseGeometry } from './ink.mjs';
import { LENGTH, randomFor, sceneAt } from '../content.mjs';
import { chaseRig, frameRival } from './chase.mjs';
import { makeSky, Scenery, library } from './sky.mjs';
import { ground, terrainPaint } from './terrain.mjs';
import { landmarks, wetPaint } from './landmarks.mjs';
import { effects } from './wind.mjs';
import { inhabitants } from './inhabitants.mjs';

export function createWorld(canvas, host = {}) {
  const renderer = new T.WebGLRenderer({
    canvas,
    context: host.context,
    antialias: host.antialias ?? true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x294059);
  const scene = new T.Scene();
  const rig = chaseRig();
  const { camera } = rig;
  const paint = paints();
  const assets = library(renderer, host);
  const sky = makeSky(scene, paint, assets);
  let lead, rival;
  const second = chaseRig();
  const falls = wetPaint(paint),
    fx = effects(scene, paint);
  const mat = terrainPaint(paint, assets);

  let width = 0,
    height = 0,
    ratio = 1,
    quality = 1,
    frames = 0,
    cost = 0;
  let run;
  const loaded = new Map();
  function resize(w, h) {
    width = w;
    height = h;
    ratio =
      Math.min(
        host.dpr || globalThis.devicePixelRatio || 1,
        2,
        Math.sqrt((host.maxPixels || 2370000) / (width * height)),
      ) * quality;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(
      Math.max(2, Math.round((host.rotated ? height : width) * ratio)),
      Math.max(2, Math.round((host.rotated ? width : height) * ratio)),
      false,
    );
  }
  function remove(index) {
    const stage = loaded.get(index);
    if (!stage) return;
    stage.tasks?.return();
    releaseGeometry(stage.group);
    loaded.delete(index);
  }
  function* assemble(index, group) {
    const key = sceneAt(run, index);
    const stage = {
      key,
      base: index * LENGTH,
      group,
      run,
      mat,
      paint,
      rng: randomFor(((index + 1) * 1477) ^ run.seed),
      stone: new Ink(),
      glow: new Ink(),
      art: new Scenery(group, sky.atlasMaterials),
    };
    yield* ground(stage);
    yield;
    yield* landmarks(stage, falls);
    yield;
    const update = yield* inhabitants(stage);
    yield;
    stage.art.finish();
    if (stage.stone.count) stage.stone.attach(group, paint.stone);
    yield;
    if (stage.glow.count) stage.glow.attach(group, paint.clear);
    return update;
  }
  // Build the next landscape a few meshes per frame, outside the far plane.
  // At 100 m the next ridge is still 236 m away. Even on a slow phone finish
  // the remaining work here before the camera could see an incomplete stage.
  function build(index, budget) {
    if (index * LENGTH >= run.length) return;
    let stage = loaded.get(index);
    if (!stage) {
      const group = new T.Group();
      stage = { group, tasks: assemble(index, group) };
      loaded.set(index, stage);
    }
    if (!stage.tasks) return;
    do {
      const result = stage.tasks.next();
      if (result.done) {
        stage.update = result.value;
        stage.tasks = null;
        scene.add(stage.group);
        return;
      }
    } while (--budget > 0);
  }
  async function prepare(key, progress) {
    await assets.ready(key, progress);
    sky.bind();
  }
  function start(flight) {
    for (const index of loaded.keys()) remove(index);
    if (lead) releaseGeometry(lead.root);
    lead = courier(paint, flight.stats, flight.style);
    scene.add(lead.root);
    if (rival) releaseGeometry(rival.root);
    rival = null;
    if (flight.rival) {
      second.reset();
      rival = courier(paint, { ...flight.stats, hero: 'hare' }, { 皮肤: 'moonboard' });
      rival.side = 1;
      scene.add(rival.root);
    }
    run = flight;
    rig.reset();
    frames = cost = 0;
    build(run.index, Infinity);
  }
  function draw(dt, reduced, fall = 0) {
    const {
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
    } = rig.track(run, dt, reduced);
    if (!loaded.has(run.index)) build(run.index, Infinity);
    if (current.s > 25) {
      remove(run.index - 1);
      build(run.index + 1, current.s >= 100 ? Infinity : Math.ceil(20 * dt));
    }
    for (const stage of loaded.values()) stage.update?.(run, dt, reduced);
    // A failed crossing is already final. Let the rider carry on into the
    // ravine on the render clock, leaving the recorded replay untouched.
    if (fall > 0) {
      const drift = 1 - Math.exp(-4 * fall);
      pos.y -= 13.5 * fall * fall + fall;
      pos.z -= drift * 2;
      pos.x += drift * 0.19 * run.vx;
      rotation.x -= fall * 1.61;
      rotation.z += fall * 0.88;
      camera.rotation.x -= 0.49 * fall;
      camera.position.z -= drift * 1.55;
      camera.position.y -= drift * 0.44;
    }
    lead.root.position.copy(pos);
    lead.root.rotation.copy(rotation);
    lead.pose(run, wing, jump, landing, reduced);
    if (rival) {
      const r = run.rival;
      const delta = r.d - run.d;
      rival.root.visible = r.status === 'playing' && delta > -3.6 && delta < 80;
      if (rival.root.visible) {
        const other = second.track(r, dt, reduced);
        const { scale, side } = frameRival(other, run, r, rival.side);
        rival.side = side;
        rival.root.position.copy(other.pos);
        rival.root.scale.setScalar(scale);
        rival.root.rotation.copy(other.rotation);
        rival.pose(r, other.wing, other.jump, 0, reduced);
      }
    }
    const screenHeight = host.rotated ? canvas.width : canvas.height;
    paint.uniforms.viewport.value.set(host.rotated ? canvas.height : canvas.width, screenHeight);
    sky.update(run, camera.aspect, cameraYaw, pitch, bank, boost);
    fx.update(run, dt, pos, roll, wing, screenHeight, reduced, slope, jump, fall);
    if (host.render) host.render(renderer, scene, camera);
    else renderer.render(scene, camera);
    if (dt > 0 && dt < 0.119 && run.time > 1) {
      cost += dt;
      frames++;
      if (frames >= 90) {
        const before = quality;
        if (cost > 3.42) quality = Math.max(0.68, quality - 0.12);
        else if (cost < 1.67) quality = Math.min(1, quality + 0.06);
        if (before !== quality) resize(width, height);
        frames = cost = 0;
      }
    }
  }
  return {
    renderer,
    prepare,
    start,
    resize,
    draw,
    stats() {
      const { render, memory } = renderer.info;
      return {
        calls: render.calls,
        triangles: render.triangles,
        geometries: memory.geometries,
        textures: memory.textures,
        landscapes: loaded.size,
        preparing: [...loaded.values()].some((stage) => stage.tasks),
        pixels: [canvas.width, canvas.height],
      };
    },
    dispose() {
      for (const i of loaded.keys()) remove(i);
      releaseGeometry(scene);
      assets.clear();
      fx.dispose();
      sky.dispose();
      paint.dispose();
      renderer.dispose();
    },
  };
}
