"""Blender --background --factory-startup --python pack-herd.py -- <glb-directory>

CC BY 4.0 meshes and animations by vinish.dev. See docs/design/prompts.md.
Keep the skinned silhouettes (including wing fingers, manes and eyelashes)
and vertex pigments. No image data, textures or billboards in the output.
"""
from pathlib import Path
import json
import struct
import sys
import runpy
import numpy as np

pets = runpy.run_path(str(Path(__file__).with_name("pack-pets.py")))
OUT = pets["OUT"]
species = ("hen", "pekin-duck", "sheep", "dairy-cow", "bay-horse", "chick", "duckling")


def make(index, path):
    g, read, sha = pets["load_glb"](path)
    skin = g['skins'][0]
    bind = read(skin['inverseBindMatrices'])
    assert np.allclose(bind[:, :12], np.eye(4).flatten()[:12])
    assert skin['joints'] == list(range(len(bind)))
    joints = -bind[:, 12:15]
    parents = [-1] * len(bind)
    names = []
    for i, node in enumerate(g['nodes'][:len(bind)]):
        names.append(node['name'])
        for child in node.get('children', []):
            assert child > i
            parents[child] = i
    baby = index >= 5
    bird = index < 2 or baby
    # Swimming, drinking and head turns are driven by the same joints at runtime.
    g['animations'] = [a for a in g['animations'] if a['name'] in
                       ('Idle', 'Walk', 'Peck', 'Call', 'Graze', 'Trot', 'Gallop')]
    clips, animation = pets['animation_data'](g, read, len(bind))
    pieces = g['meshes'][0]['primitives']
    meta = dict(credit=g['asset']['copyright'], source=sha, parents=parents, names=names,
                bind=joints.astype(float).round(6).tolist(), clips=clips)
    vertices, indices = [], []
    count = 0
    for piece in pieces:
        ma = g['materials'][piece['material']]
        attr = piece['attributes']
        v = read(attr['POSITION'])
        faces = read(piece['indices']).reshape(-1, 3)
        label = ma['name']
        eye = label.startswith('Eye_')
        coat = label in ('Plumage', 'Coat', 'Feather', 'Hair')
        target = {'Plumage': 8100, 'Coat': 18100, 'Feather': 6500,
                  'Hair': 8400 if index == 4 else 1240, 'Beak': 640, 'Leg': 1030,
                  'Comb': 735, 'Lash': 190, 'Sole': 160, 'Shoe': 182}.get(label, 560)
        xyz, tri, k = pets["decimate"](v, faces, round(target * (.32 if baby else 1)))
        data = ma['pbrMetallicRoughness']
        base = np.array(data.get('baseColorFactor', [1., 1., 1., 1.]), dtype=float)[:3]
        color = np.tile(base, (len(xyz), 1))
        if 'COLOR_0' in attr:
            color *= read(attr['COLOR_0'])[k, :3]
        color = np.where(color < .0031308, color*12.92, 1.055*color**(1/2.4)-.055)
        x, y, z = xyz.T
        if baby and label == 'Plumage':
            # Clear the juvenile down from the base of the bill.
            head = joints[names.index('Head')]
            front = pets["smooth"]((z-head[2])/(.016 if index == 5 else .025))
            crown = pets["smooth"]((y-head[1]+.017)/.019)
            z -= (.006 if index == 5 else .004)*front*crown
        if eye:
            # Paint a recessed iris, pupil and pinlight on each separate eyeball.
            eye_coords = np.stack((np.abs(x), y, z), axis=1)
            center = (eye_coords.max(0) + eye_coords.min(0)) * .5
            radius = (y.max()-y.min()) * .5
            meta['eye'] = center.astype(float).round(6).tolist()
            if baby:
                x += np.sign(x)*radius*.85
                z += radius*.25
            d = (eye_coords-center)/radius
            front = d[:, 2] * .8 - d[:, 0] * .60
            vert = d[:, 1] + .08
            rr = np.hypot(front, vert*(1 if bird else 1.38))
            color[:] = np.array([.72, .35, .09] if index == 0 else [.29, .14, .052])
            color *= (.45+.55*np.clip(1-vert, 0, 1))[:, None]
            color[(rr < .56) | (rr > .83)] = [.07, .049, .032]
            color[np.hypot(front-.18, vert-.29) < .168] = [.99, .98, .91]
        if coat:
            height = y/joints[1, 1]
            color *= np.clip(.78 + .24*height[:, None], 0, 1.12)
            if label in ('Hair', 'Feather'):
                color *= np.clip(1.02+read(attr['NORMAL'])[k, 1:2]*.1, .7, 1.2)
            if index == 0:
                color *= np.array([1.16, 1.33, 1.19])
        if (label == 'Beak' if bird else label == 'Coat'):
            meta['nose'] = [0., float(v[v[:, 2].argmax(), 1]), float(v[:, 2].max())]
        p = np.round(xyz*10000)
        assert np.abs(p).max() < 32767
        joints4 = read(attr['JOINTS_0'])[k]
        weights = np.round(read(attr['WEIGHTS_0'])[k]*255)
        assert (weights.sum(axis=1) > 0).all()
        normals = read(attr['NORMAL'])[k]
        parts = [p.astype('<i2').view('u1'), np.round(normals*127).astype('i1').view('u1'),
                 np.round(np.clip(color, 0, 1)*255), joints4, weights,
                 np.full((len(xyz), 1), 24 if coat else 28 if eye else 0)]
        vertices.append(np.concatenate(parts, axis=1).astype('u1').tobytes())
        indices.append((tri+count).astype('<u2').tobytes())
        count += len(xyz)
    assert count < 65536
    vertex, ix = b''.join(vertices), b''.join(indices)
    assert len(vertex) == count*21
    meta.update(count=count, indices=len(ix)//2)
    text = json.dumps(meta, separators=(',', ':')).encode()
    blob = struct.pack('<I', len(text))+text+vertex+ix+animation
    (OUT/f'herd{index}.bin').write_bytes(blob)
    print(index, path.name, count, len(ix)//6, len(blob), flush=True)


if __name__ == '__main__':
    source = Path(sys.argv[sys.argv.index('--')+1])
    for i, name in enumerate(species):
        make(i, source/(name+'.glb'))
