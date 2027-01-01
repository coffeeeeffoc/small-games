import type { Frame, Geometry } from './creator/Geometry';

// WebGL and the HUD live on separate canvases. Software rasterizers can take
// longer to paint a tree than a whole menu transaction. Compare the renderer's
// inputs after simulation, never the page name: even a stationary camera may
// still be adding grass, changing weather, or animating a single companion.
type Value = Geometry | number | string | undefined | boolean;

export class WebFrame {
  // Flat snapshots also cover in-place camera, position and mesh mutations.
  private values: Value[] = [];
  reset() {
    this.values.length = 0;
  }
  repeat(frame: Frame, width: number, height: number) {
    const last = this.values;
    let i = 0,
      same = true;
    const check = (value: Value) => {
      if (last[i] !== value) {
        last[i] = value;
        same = false;
      }
      i++;
    };
    const v = frame.view;
    check(width);
    check(height);
    check(v.near);
    check(v.width);
    check(v.height);
    check(v.eye[0]);
    check(v.eye[1]);
    check(v.eye[2]);
    check(v.yaw);
    check(v.pitch);
    check(v.fov);
    check(frame.wind);
    check(frame.night);
    check(frame.weather);
    check(frame.period);
    check(frame.hour);
    check(frame.land);
    check(frame.dogZ);
    check(frame.lamp);
    check(frame.focus);
    check(frame.reflectPond);
    for (let n = 0; n < 3; n++) {
      const light = frame.lights?.[n];
      check(light?.[0]);
      check(light?.[1]);
      check(light?.[2]);
      check(light?.[3]);
    }
    check(frame.models.length);
    for (const m of frame.models) {
      check(m.mesh);
      check(m.mesh.revision);
      check(m.mesh.tintRevision);
      check(m.mesh.texture);
      check(m.pos[0]);
      check(m.pos[1]);
      check(m.pos[2]);
      check(m.yaw);
      check(m.scale[0]);
      check(m.scale[1]);
      check(m.scale[2]);
    }
    last.length = i;
    return same;
  }
}
