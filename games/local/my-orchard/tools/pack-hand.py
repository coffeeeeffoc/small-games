"""Bake the 25-joint right hand into grip, cup and release poses.
Input: @webxr-input-profiles/assets 1.0.20 dist/profiles/generic-hand/right.glb
MIT, copyright (c) 2019 Amazon. See hand-LICENSE.md. Needs numpy and scipy.
Usage: python tools/pack-hand.py /path/to/right.glb
"""

import hashlib
import json
import struct
import sys
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation

raw = Path(sys.argv[1]).read_bytes()
end = 20 + struct.unpack_from("<I", raw, 12)[0]
g = json.loads(raw[20:end])


def read(index):
    a = g["accessors"][index]
    v = g["bufferViews"][a["bufferView"]]
    dtype = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]
    return np.frombuffer(
        raw,
        dtype=dtype,
        offset=end + 8 + v.get("byteOffset", 0) + a.get("byteOffset", 0),
        count=v["byteLength"] // np.dtype(dtype).itemsize,
    ).reshape(a["count"], -1)


pp, nn, uv, joints, w, faces = (read(i) for i in range(6))
faces = faces.reshape(-1, 3)
bones = np.array([b["translation"] for b in g["nodes"][:25]], float)

assert (
    hashlib.sha256(raw).hexdigest()
    == "291790c14f7f88a7f9bd35330c47392ed8e8d395ae6728f4bb7089f1bc1f2b96"
)
# Canonical hand: wrist at zero, little finger +X, back +Y, fingertips -Z.
p = ((pp - bones[0]) * 1000)[:, [2, 0, 1]]
bind = ((bones - bones[0]) * 1000)[:, [2, 0, 1]]
# Weld the UV seam, open the cap so the arm shares its boundary.
p, keep, remap = np.unique(p.round(3), axis=0, return_index=True, return_inverse=True)
w = w[keep]
joints = joints[keep]
f = remap.reshape(-1)[faces]
cap = p[:, 2] + p[:, 1] * 0.35 > 15
rim = np.where(cap)[0]
rim = rim[np.argsort(np.arctan2(p[rim, 1], p[rim, 0]))]
f = f[~cap[f].all(1)]
assert len(rim) == 20 and len(f) == 2296


def unit(v):
    return v / np.linalg.norm(v)


def aim(start, end, prev):
    a = unit(prev @ start)
    b = unit(end)
    axis = np.cross(a, b)
    if np.linalg.norm(axis) < 1e-8:
        return prev
    return (
        Rotation.from_rotvec(unit(axis) * np.arccos(np.clip(a @ b, -1, 1))).as_matrix()
        @ prev
    )


def relief():
    # Metacarpals and extensor tendons are progressively more pronounced
    # towards the knuckle. Work in mm in bind space before flexing.
    x, y, z = p.T
    back = np.clip((y + 3) / 11, 0, 1) * np.clip((-z + 3) / 28, 0, 1)
    tendon = np.zeros_like(x)
    bone = np.zeros_like(x)
    for i in (6, 11, 16, 21):
        dx, _, dz = bind[i]
        centre = dx * (0.46 + 0.54 * np.clip(z / dz, 0, 1))
        u = x - centre
        d = (z - dz) / 12.0
        tendon += np.exp(-((u / 3.7) ** 2))
        bone += np.exp(-((u / 7.3) ** 2) - d * d)
    roll = np.clip((z + 94.0) / 24, 0, 1)
    return back, back * roll * tendon, back * bone


back, tendon, knuckle = relief()


def pose(mode):
    tgt = bind.copy()
    rot = np.tile(np.eye(3), (25, 1, 1))
    # A fist closes against a 38 mm diameter handle. Set the proximal joints
    # in an arch then rotate each phalanx, preserving anatomical bone lengths.
    if mode == 0:
        tgt[1:5] = [[-24, -22, -29], [-40, -39, -53], [-42, -64, -76], [-32, -70, -86]]
    elif mode == 1:
        tgt[1:5] = [[-22, -21, -30], [-39, -43, -53], [-51, -62, -78], [-48, -72, -90]]
    for j in range(1, 4):
        rot[j] = aim(bind[j + 1] - bind[j], tgt[j + 1] - tgt[j], rot[j - 1])
    for n, j in enumerate([5, 10, 15, 20]):
        if mode == 0:
            tgt[j + 1] = [[-26, -5, -85], [-5, -4, -88], [14, -6, -86], [31, -9, -79]][
                n
            ]
            angles = [[47, 116, 170], [46, 115, 174], [46, 123, 183], [44, 116, 175]][n]
            spread = [0.01, 0.0, -0.02, -0.032][n]
        elif mode == 1:
            tgt[j + 1] = [[-25, -8, -87], [-4, -5, -91], [14, -8, -85], [28, -17, -76]][
                n
            ]
            angles = [[29, 59, 82], [26, 52, 73], [29, 57, 77], [36, 64, 83]][n]
            spread = [0.006, 0.028, 0.019, 0.055][n]
        else:
            angles = [[4, 13, 15], [2, 12, 16], [7, 20, 24], [13, 25, 30]][n]
            spread = [-0.134, 0.008, 0.164, 0.33][n]
        rot[j] = aim(bind[j + 1] - bind[j], tgt[j + 1] - tgt[j], rot[0])
        for i, deg in enumerate(angles, start=j + 1):
            a = np.deg2rad(deg)
            direction = unit(np.array([spread, -np.sin(a), -np.cos(a)]))
            rest = bind[i + 1] - bind[i]
            tgt[i + 1] = tgt[i] + direction * np.linalg.norm(rest)
            rot[i] = aim(rest, direction, rot[i - 1])
    out = np.zeros_like(p)
    for k in range(w.shape[1]):
        j = joints[:, k]
        out += w[:, k, None] * (tgt[j] + np.einsum("nij,nj->ni", rot[j], p - bind[j]))
    out[:, 1] += (1.62 * tendon + 3.75 * knuckle) * [1.0, 0.64, 0.56][mode]
    if mode == 0:
        # Contact constraint only on the grip (avoid pressure dents through
        # the wooden shaft under the finger pads).
        delta = out[:, 1:] + [39, 86]
        radius = np.linalg.norm(delta, axis=1)
        out[:, 1:] += (
            delta * np.maximum(19.35 / np.maximum(0.1, radius) - 1, 0)[:, None]
        )
    return out


poses = np.stack([pose(i) for i in range(3)])
# Colour gradients follow the hand. Soft creases at the flexion joints,
# slightly pinker fingertips, and nail beds on the dorsal distal phalanges.
tint = np.tile(np.array([218.0, 155.0, 116.0]), (len(p), 1))
tint += knuckle[:, None] * [0, -20, -11] + tendon[:, None] * [2, -5, -7]
tint -= back[:, None] * [14, 15, 12]
tint += np.clip((-p[:, 1, None] - 6) / 22.0, 0.0, 1.0) * [6, 9, 11]
for j in [3, 8, 13, 18, 23]:
    a = bind[j]
    axis = unit(bind[j + 1] - a)
    along = (p - a) @ axis
    offset = p - a - along[:, None] * axis
    r = np.linalg.norm(offset, axis=1)
    influence = np.clip(1 - r / 12, 0, 1) * np.clip((along + 16) / 19, 0, 1)
    tint += influence[:, None] * [22, 1, 7]
    dorsal = offset[:, 1] if j != 3 else -offset[:, 0]
    nail = (dorsal > 3.45) & (along > 2.6) & (along < 19.1) & (r < 10.2)
    tint[nail] = [239, 182, 155]
for j in range(1, 25):
    d = np.linalg.norm(p - bind[j], axis=1)
    tint -= np.clip(1 - d[:, None] / 20, 0, 1) * [3, 14, 9]


# Short-range soft contact shadows in the webs, on the palms and under
# folded fingers. Store one byte per vertex/pose and blend with the motion.
def contact(v):
    tri = v[f]
    face = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    normal = np.zeros_like(v)
    area = np.zeros(len(v))
    for k in range(3):
        np.add.at(normal, f[:, k], face)
        np.add.at(area, f[:, k], np.linalg.norm(face, axis=1) / 6)
    normal /= np.maximum(0.001, np.linalg.norm(normal, axis=1, keepdims=True))
    out = []
    for i, n in enumerate(normal):
        delta = v - v[i]
        dist = np.sum(delta**2, axis=1) + 7
        facing = np.maximum(delta @ n, 0) * np.maximum(
            -np.sum(delta * normal, axis=1), 0
        )
        shade = np.sum(area * facing * np.exp(-dist / 625) / (np.pi * dist**2))
        out.append(np.clip(1 - 0.67 * shade, 0.53, 1))
    return np.rint(np.array(out) * 255).astype("u1")


blob = struct.pack("<4sHHHH", b"GRP1", len(p), len(f) * 3, len(rim), 0)
blob += rim.astype("<u2").tobytes() + f.astype("<u2").tobytes()
blob += np.rint(poses * 100).astype("<i2").tobytes()
blob += np.rint(tint).astype("u1").tobytes()
for points in poses:
    blob += contact(points).tobytes()
blob += b"\n" + Path(__file__).with_name("hand-LICENSE.md").read_text(
    encoding="utf-8"
).encode("utf-8")
dest = Path(__file__).resolve().parents[1] / "creator/art/hand.bin"
dest.write_bytes(blob)
print(f"{len(p)} wrist and finger vertices, {len(blob)} bytes")
