import * as cc from '../vendor/cocos/cc.js';
                        
                      
                    
                   
                
                    
  
export function rgb(hex        )           {
  return [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
    1,
  ];
}
// City meshes have exactly four attributes. Interleave into the final aligned
// vertex buffer directly to keep per-block allocations and upload time bounded.
function cityMesh(data          ) {
  const { positions, normals, colors, uvs, indices } = data;
  const count = positions.length / 3;
  const stride = 12 * Float32Array.BYTES_PER_ELEMENT;
  const length = count * stride;
  const bytes = new Uint8Array(length + indices.length * Uint16Array.BYTES_PER_ELEMENT);
  const v = new Float32Array(bytes.buffer, 0, count * 12);
  const lo = new cc.Vec3(Infinity, Infinity, Infinity),
    hi = new cc.Vec3(-Infinity, -Infinity, -Infinity);
  for (let i = 0; i < count; i++) {
    const j = i * 12,
      x = positions[i * 3],
      y = positions[i * 3 + 1],
      z = positions[i * 3 + 2];
    lo.x = Math.min(lo.x, x);
    lo.y = Math.min(lo.y, y);
    lo.z = Math.min(lo.z, z);
    hi.x = Math.max(hi.x, x);
    hi.y = Math.max(hi.y, y);
    hi.z = Math.max(hi.z, z);
    v[j] = x;
    v[j + 1] = y;
    v[j + 2] = z;
    v[j + 3] = normals[i * 3];
    v[j + 4] = normals[i * 3 + 1];
    v[j + 5] = normals[i * 3 + 2];
    v[j + 6] = colors[i * 4];
    v[j + 7] = colors[i * 4 + 1];
    v[j + 8] = colors[i * 4 + 2];
    v[j + 9] = colors[i * 4 + 3];
    v[j + 10] = uvs[i * 2];
    v[j + 11] = uvs[i * 2 + 1];
  }
  new Uint16Array(bytes.buffer, length, indices.length).set(indices);
  const { Format, Attribute, PrimitiveMode } = cc.gfx;
  const mesh = new cc.Mesh();
  mesh.reset({
    struct: {
      vertexBundles: [
        {
          view: { offset: 0, length, count, stride },
          attributes: [
            new Attribute('a_position', Format.RGB32F),
            new Attribute('a_normal', Format.RGB32F),
            new Attribute('a_color', Format.RGBA32F),
            new Attribute('a_texCoord', Format.RG32F),
          ],
        },
      ],
      primitives: [
        {
          vertexBundelIndices: [0],
          primitiveMode: PrimitiveMode.TRIANGLE_LIST,
          indexView: {
            offset: length,
            length: indices.length * 2,
            count: indices.length,
            stride: 2,
          },
        },
      ],
      minPosition: lo,
      maxPosition: hi,
    },
    data: bytes,
  });
  return mesh;
}

export class Batch {
  data           = { positions: [], normals: [], colors: [], uvs: [], indices: [] };
  quad(points            , color          , normal          , uvs = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const d = this.data,
      start = d.positions.length / 3;
    for (let i = 0; i < 4; i++) {
      const p = points[i];
      d.positions.push(p[0], p[1], p[2]);
      d.normals.push(normal[0], normal[1], normal[2]);
      d.colors.push(color[0], color[1], color[2], color[3]);
      d.uvs.push(uvs[i * 2], uvs[i * 2 + 1]);
    }
    d.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  box(x        , y        , z        , w        , h        , d        , color          , yaw = 0) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    const p = (a, b, e) => [x + c * a + s * e, y + b, z - s * a + c * e];
    const n = (a, b, e) => [c * a + s * e, b, -s * a + c * e];
    w /= 2;
    h /= 2;
    d /= 2;
    this.quad([p(-w, -h, d), p(w, -h, d), p(w, h, d), p(-w, h, d)], color, n(0, 0, 1));
    this.quad([p(w, -h, -d), p(-w, -h, -d), p(-w, h, -d), p(w, h, -d)], color, n(0, 0, -1));
    this.quad([p(w, -h, d), p(w, -h, -d), p(w, h, -d), p(w, h, d)], color, n(1, 0, 0));
    this.quad([p(-w, -h, -d), p(-w, -h, d), p(-w, h, d), p(-w, h, -d)], color, n(-1, 0, 0));
    this.quad([p(-w, h, d), p(w, h, d), p(w, h, -d), p(-w, h, -d)], color, n(0, 1, 0));
    this.quad([p(-w, -h, -d), p(w, -h, -d), p(w, -h, d), p(-w, -h, d)], color, n(0, -1, 0));
  }
  add(mesh          , x = 0, y = 0, z = 0, scale = 1, yaw = 0, tint           ) {
    const d = this.data,
      start = d.positions.length / 3,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    for (let i = 0; i < mesh.positions.length / 3; i++) {
      const a = mesh.positions[i * 3] * scale,
        b = mesh.positions[i * 3 + 1] * scale,
        e = mesh.positions[i * 3 + 2] * scale;
      d.positions.push(x + c * a + s * e, y + b, z - s * a + c * e);
      const nx = mesh.normals[i * 3],
        ny = mesh.normals[i * 3 + 1],
        nz = mesh.normals[i * 3 + 2];
      d.normals.push(c * nx + s * nz, ny, -s * nx + c * nz);
      const k = tint ? 0 : i * 4,
        colors = tint || mesh.colors;
      d.colors.push(colors[k], colors[k + 1], colors[k + 2], colors[k + 3]);
      d.uvs.push(mesh.uvs[i * 2] || 0, mesh.uvs[i * 2 + 1] || 0);
    }
    for (let i = 0; i < mesh.indices.length; i++) d.indices.push(mesh.indices[i] + start);
  }
  node(name        , parent         , mat             ) {
    if (!this.data.positions.length) return null;
    const node = new cc.Node(name);
    parent.addChild(node);
    // Keep each draw under 65,535 vertices for 16-bit element buffers.
    const source = this.data;
    // A street block or a character joint normally fits a single 16-bit mesh.
    // Keep the remap below for larger batches, avoid doubling every small one.
    if (source.positions.length / 3 < 65535) {
      const renderer = node.addComponent(cc.MeshRenderer);
      renderer.setMaterial(mat, 0);
      renderer.mesh = cityMesh(source);
      return node;
    }
    let data           = { positions: [], normals: [], colors: [], uvs: [], indices: [] };
    const mapping = new Uint16Array(source.positions.length / 3);
    let part = 0;
    const flush = () => {
      if (!data.indices.length) return;
      const child = new cc.Node('batch ' + part++);
      node.addChild(child);
      const renderer = child.addComponent(cc.MeshRenderer);
      renderer.setMaterial(mat, 0);
      renderer.mesh = cityMesh(data);
      data = { positions: [], normals: [], colors: [], uvs: [], indices: [] };
      mapping.fill(0);
    };
    for (let i = 0; i < source.indices.length; i += 3) {
      if (data.positions.length > 65531 * 3) flush();
      for (let j = 0; j < 3; j++) {
        const old = source.indices[i + j];
        let index = mapping[old] - 1;
        if (index < 0) {
          index = data.positions.length / 3;
          mapping[old] = index + 1;
          const a = old * 3,
            b = old * 4,
            c = old * 2;
          data.positions.push(
            source.positions[a],
            source.positions[a + 1],
            source.positions[a + 2],
          );
          data.normals.push(source.normals[a], source.normals[a + 1], source.normals[a + 2]);
          data.colors.push(
            source.colors[b],
            source.colors[b + 1],
            source.colors[b + 2],
            source.colors[b + 3],
          );
          data.uvs.push(source.uvs[c], source.uvs[c + 1]);
        }
        data.indices.push(index);
      }
    }
    flush();
    return node;
  }
}
export function disposeMeshNode(node         ) {
  for (const r of node.getComponentsInChildren(cc.MeshRenderer)) {
    const mesh = r.mesh;
    r.mesh = null;
    mesh?.destroy();
  }
  node.destroy();
}
