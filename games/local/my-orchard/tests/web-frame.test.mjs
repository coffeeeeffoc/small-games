import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WebFrame } from '../WebFrame.ts';
import { Target } from '../Lens.ts';
import { instance, Shape, Surface } from '../creator/Geometry.ts';

function setup() {
  const shape = new Shape('plants');
  for (const [u, v] of [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]) {
    shape.vertex([u, 2 + v, -3], [0, 0, 1], [1, 1, 1], Surface.Leaf, u, v);
  }
  shape.panel(0);
  const mesh = shape.finish();
  const a = instance(mesh, [0, 0, 0], 0, [1, 1, 1]);
  const b = instance(mesh, [-1, 0, -1]);
  const view = { eye: [0, 2, 0], yaw: 0, pitch: 0, fov: 1, width: 390, height: 844 };
  const frame = { view, models: [a, b], wind: 0, night: false, lamp: 2, lights: [[1, 2, 3, 4]] };
  const cache = new WebFrame();
  const repeat = () => cache.repeat(frame, 243, 526);
  const redraw = () => {
    assert.equal(repeat(), false);
    assert.equal(repeat(), true);
  };
  redraw();
  return { a, b, cache, frame, repeat, redraw };
}

test('a resized or restored canvas always receives a fresh garden', () => {
  const { a, b, frame, cache, repeat, redraw } = setup();
  frame.view = { ...frame.view, eye: [...frame.view.eye] };
  frame.models = [a, b];
  assert(repeat());
  assert(!cache.repeat(frame, 526, 243));
  redraw();
  frame.view.near = 0.38;
  redraw();
  cache.reset();
  redraw();
});

test('software rendering follows light, weather, reflections and camera changes', () => {
  const { frame, redraw } = setup();
  for (const prop of ['wind', 'lamp', 'weather', 'hour', 'period', 'land', 'dogZ', 'focus']) {
    frame[prop] = 7;
    redraw();
  }
  for (const prop of ['night', 'reflectPond']) {
    frame[prop] = true;
    redraw();
  }
  for (const prop of ['yaw', 'pitch', 'fov', 'width', 'height']) {
    frame.view[prop] += 0.001;
    redraw();
  }
  for (const vector of [frame.lights[0], frame.view.eye]) {
    for (let i = 0; i < vector.length; i++) {
      vector[i] += 0.001;
      redraw();
    }
  }
  frame.lights.push([1, 2, 3, 4], [3, 4, 5, 6]);
  redraw();
  frame.lights[2][3] = 0;
  redraw();
  frame.lights.length = 0;
  redraw();
});

test('shared meshes, pose mutations and draw order invalidate a still camera', () => {
  const { a, frame, redraw } = setup();
  for (const vector of [a.pos, a.scale]) {
    for (let i = 0; i < vector.length; i++) {
      vector[i] += 0.001;
      redraw();
    }
  }
  a.yaw += 0.001;
  redraw();
  a.mesh.revision++;
  redraw();
  a.mesh.tintRevision = 4;
  redraw();
  a.mesh.texture = 'solid';
  redraw();
  a.mesh = { ...a.mesh };
  redraw();
  frame.models.reverse();
  redraw();
  frame.models.pop();
  redraw();
  frame.models.push(a);
  redraw();
});

test('the garden depth buffer prefers packed depth and can resize after falling back', () => {
  const calls = [];
  let bound;
  const gl = {
    DEPTH_STENCIL: 1,
    DEPTH_STENCIL_ATTACHMENT: 2,
    DEPTH_COMPONENT16: 3,
    DEPTH_ATTACHMENT: 4,
    FRAMEBUFFER_COMPLETE: 5,
    COLOR_ATTACHMENT0: 6,
    createFramebuffer: () => ({}),
    createTexture: () => ({}),
    createRenderbuffer: () => ({}),
    bindFramebuffer(_, target) {
      bound = target;
    },
    bindRenderbuffer() {},
    bindTexture() {},
    texImage2D() {},
    texParameteri() {},
    framebufferTexture2D() {},
    renderbufferStorage(_, format, w, h) {
      calls.push([format, w, h]);
    },
    framebufferRenderbuffer(_, point, __, buffer) {
      calls.push([point, !!buffer]);
    },
    checkFramebufferStatus: () => gl.FRAMEBUFFER_COMPLETE,
  };
  const target = new Target(gl);
  assert(target.start(243, 526));
  assert(bound);
  assert(target.start(243, 526));
  assert.deepEqual(calls, [
    [gl.DEPTH_STENCIL, 243, 526],
    [gl.DEPTH_STENCIL_ATTACHMENT, true],
  ]);
  calls.length = 0;
  // A driver may fail only when a larger attachment is requested.
  let attempts = 0;
  gl.checkFramebufferStatus = () => (attempts++ === 0 ? 0 : gl.FRAMEBUFFER_COMPLETE);
  assert(target.start(526, 243));
  assert(target.start(240, 360));
  assert.deepEqual(calls, [
    [gl.DEPTH_STENCIL, 526, 243],
    [gl.DEPTH_STENCIL_ATTACHMENT, true],
    [gl.DEPTH_STENCIL_ATTACHMENT, false],
    [gl.DEPTH_COMPONENT16, 526, 243],
    [gl.DEPTH_ATTACHMENT, true],
    [gl.DEPTH_COMPONENT16, 240, 360],
    [gl.DEPTH_ATTACHMENT, true],
  ]);
  gl.checkFramebufferStatus = () => 0;
  assert.equal(new Target(gl).start(32, 32), false);
  assert.equal(bound, null);
});
