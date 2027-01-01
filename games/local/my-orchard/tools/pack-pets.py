"""Offline Blender model conversion. See ../docs/design/prompts.md for sources.

Run blender --background --factory-startup --python pack-pets.py -- <glb-directory>.
No add-ons or saved Blender project required. Input files are the eight individual
CC BY 4.0 GLBs by vinish.dev, in glTF coordinates (+Y up, +Z forward).
"""
from pathlib import Path
import json
import struct
import sys
import hashlib
import bmesh
import bpy
import numpy as np
from mathutils.kdtree import KDTree

BREEDS = ('orange-tabby', 'siamese', 'british-shorthair', 'bengal',
          'corgi', 'golden-retriever', 'border-collie', 'siberian-husky')
OUT = Path(__file__).resolve().parents[1] / 'creator' / 'art'


def load_glb(path):
    b = path.read_bytes()
    off = 20 + struct.unpack_from('<I', b, 12)[0]
    g = json.loads(b[20:off])
    assert g['asset']['extras']['license'] == 'CC BY 4.0'

    def get(i):
        v = g['accessors'][i]
        part = g['bufferViews'][v['bufferView']]
        dtype = np.dtype({5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}[v['componentType']])
        n = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[v['type']]
        offset = off + 8 + part.get('byteOffset',0) + v.get('byteOffset',0)
        data = np.ndarray((v['count'], n), dtype, b, offset,
                          strides=(part.get('byteStride',n*dtype.itemsize),dtype.itemsize))
        if v.get('normalized'):
            return data/np.iinfo(dtype).max
        return data
    return g, get, hashlib.sha256(b).hexdigest()


def decimate(positions, triangles, target):
    # Decimate connected surfaces in Blender. Use a separate primitive for
    # eyes/teeth/whiskers to protect their silhouettes from body decimation.
    dst = bpy.data.meshes.new('Paws')
    dst.from_pydata(positions.tolist(), [], triangles.tolist())
    m = bmesh.new()
    m.from_mesh(dst)
    bmesh.ops.delete(m, geom=[v for v in m.verts if not v.link_faces], context='VERTS')
    bmesh.ops.remove_doubles(m, verts=m.verts[:], dist=.000014)
    m.to_mesh(dst)
    m.free()
    obj = bpy.data.objects.new('Model',dst)
    bpy.context.collection.objects.link(obj)
    mod = obj.modifiers.new('Simplify','DECIMATE')
    mod.ratio=min(1.0,target/max(1,len(dst.polygons)))
    mod.use_collapse_triangulate=True
    mesh=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    mesh.calc_loop_triangles()
    p=np.empty(len(mesh.vertices)*3,np.float32)
    mesh.vertices.foreach_get('co',p)
    faces=np.empty(len(mesh.loop_triangles)*3,np.int32)
    mesh.loop_triangles.foreach_get('vertices',faces)
    faces=faces.reshape(-1,3)
    p=p.reshape(-1,3)
    bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.meshes.remove(dst)
    used=np.unique(triangles)
    tree=KDTree(len(used))
    for i in used:
        tree.insert(positions[i],int(i))
    tree.balance()
    source=np.array([tree.find(pos)[1] for pos in p])
    return p, faces, source


def groom(index, pos, faces):
    # Separate the guide strands from the skin before simplifying it.
    parent=list(range(len(pos)))
    def root(i):
        while parent[i]!=i:
            i=parent[i]
        return i
    for a,b,c in faces.tolist():
        r=root(a)
        parent[root(b)]=parent[root(c)]=r
    roots=np.array([root(i) for i in range(len(pos))])
    sizes=np.bincount(roots)
    skin=(sizes>25)
    return faces[skin[roots[faces[:,0]]]],roots,np.flatnonzero(sizes==15)


def feather(index, positions, roots, ids, ankles, v, n, c, joints, weights):
    # Reuse the guide strands of the source asset. One tapered triangle
    # follows each selected wisp, with the light and coat colour of its root.
    rng=np.random.default_rng(301+index)
    order=np.argsort(roots,kind='stable')
    sizes=np.bincount(roots)
    start=np.cumsum(sizes)-sizes
    strands=order[start[ids,None]+np.arange(15)]
    pts=positions[strands]
    base=pts[:,[0,1,4],:].mean(axis=1)
    tip=pts[:,-3:,:].mean(axis=1)
    rear=base[:,2]<ankles
    select=(np.linalg.norm(base-tip,axis=1)>.012) & ((rng.random(len(ids))<.54) | rear)
    strands,base,tip,rear=strands[select],base[select],tip[select],rear[select]
    kdt=KDTree(len(v))
    for i,pt in enumerate(v):
        kdt.insert(pt,i)
    kdt.balance()
    near=np.array([kdt.find(o)[1] for o in base])
    norm=n[near]
    tangent=positions[strands[:,4]]-positions[strands[:,0]]
    tangent/=np.maximum(.00001,np.linalg.norm(tangent,axis=1)[:,None])
    scale=np.where(rear,.38,.19)*np.linalg.norm(tip-base,axis=1)
    half=tangent*(.28*scale)[:,None]
    # Keep the end long on feathered tails, closer to the skin at the neck.
    tip=base+(tip-base)*np.where(rear,1.,.78)[:,None]
    base=base-.001*norm
    pts=np.stack([base-half,base+half,tip],axis=1).reshape(-1,3)
    ix=np.arange(len(pts)).reshape(-1,3)
    src=strands[:,[0,4,12]].ravel()
    uv=np.tile([(index%4+.5)*.25,(index//4+.5)*.25],(len(pts),1))
    normals=np.repeat(norm,3,axis=0)
    color=np.repeat(c[near]*rng.uniform(.935,1.082,(len(near),1)),3,axis=0)
    return pts,ix,normals,color,uv,joints[src],weights[src],np.full(len(pts),32,dtype='u1')


def smooth(x):
    t = np.clip(x, 0., 1.)
    return t*t*(3-2*t)


def sculpt(index, vertices, head, eye, nose):
    # A continuous field shared by mouth, eyes, skin and fur keeps accessories
    # attached when reshaping each breed. The input and output are metres.
    p = vertices.copy()
    length = nose[2]-head[2]
    x, y, z = p.T
    front = smooth((z-head[2])/length)
    above = smooth((y-head[1]+length*.67)/length)
    skull = smooth((z-head[2]+length*.46)/length)*above
    if index >= 4:
        j = index-4
        brow = smooth((y-nose[1]+length*.52)/(.71*length))
        cheek = above*smooth((np.abs(x)/length-.14)/.18)
        side = smooth((z-head[2]+length*.67)/(.7*length))
        # Wider cheekbones and chest, a less elongated stop and a fuller muzzle.
        x *= 1 + .066 + above*.08 + side*cheek*[.19,.16,.28,.265][j] + front*[.18,.25,.205,.18][j]
        z -= length*front*[.13,.153,.17,.18][j]
        y += (y-nose[1])*front*.11 - length*skull*.048
        y -= length*.043*brow*side
        # Rotate the ears outwards. The retriever's floppy ears hang down.
        ear = smooth((y-eye[1]+.02*length)/(.42*length))
        x *= 1+ear*side*[.12,0,.18,.11][j]
    else:
        center = np.stack([np.sign(x)*eye[0],np.full(len(p),eye[1]),np.full(len(p),eye[2])],axis=1)
        delta = p-center
        zone = smooth((.025-np.linalg.norm(delta,axis=1))/.013)
        p -= delta*np.array([.205,.35,.38])*(zone[:,None])
        z -= .0035*zone
        x *= 1 + .09*front+.045*skull
        nose_area = smooth((z-eye[2]-.004)/.014)
        x *= 1-.225*nose_area
        z += .004*front
        y += (y-eye[1])*.18*front
        x *= 1-[.06,0,.17,.023][index]*skull
        x *= 1+smooth((y-eye[1]-.012)/.04)*[.132,.06,.21,.15][index]
        # The nose bridge curves in gently between the eyes.
        z -= .0025*front*smooth((y-nose[1])/.019)
    return p


def comb(pos,tri,n):
    # Blend the normals on the separate small locks towards the coat below.
    # Without this the two sides of a wisp flicker between dark and bright.
    owners = np.bincount(tri.ravel(),minlength=len(pos))
    body = np.flatnonzero(owners >= 5)
    tree = KDTree(len(body))
    for i in body:
        tree.insert(pos[i],int(i))
    tree.balance()
    out = n.copy()
    for i in np.flatnonzero(owners < 5):
        close = [k for _,k,_ in tree.find_n(pos[i], 5)]
        avg = n[close].mean(0)
        out[i] = .18*n[i]+.82*avg
    return out/np.maximum(1e-6, np.linalg.norm(out, axis=1)[:,None])


# Eye centre and nose bridge landmarks within each square portrait, px.
# The scale belongs to the source sheet before it is packed into fur.jpg.
LANDMARKS = [
    (320,99,326,446,114), (319,98,324,449,132),
    (319,105,302,405,94), (322,102,309,445,103),
    (321,74,253,348,134), (318,88,183,305,31),
    (331,84,243,359,90), (318,82,268,391,91)
]


def head_uv(i, pos, eye, nose, head, label):
    cx,dx,ey,ny,fy = LANDMARKS[i]
    x,y,z = pos.T
    dog = i>=4
    sx = dx/eye[0]
    length = nose[2]-head[2]
    nose_h = eye[1]-nose[1]
    vertical = (eye[1]-y)/nose_h
    rx = np.abs(x)/eye[0]
    # The whisker pads and snout are wider than the bridge of the nose.
    bx = x*sx
    width = [.0083,.008,.009,.0084,.017,.027,.022,.023][i]
    nasal = smooth((z-eye[2])/(nose[2]-eye[2]))
    scale = ([37,37,33,36,39,50,43,44][i]/width/sx)
    bx *= 1+(scale-1)*nasal
    bx += np.sign(x)*np.maximum(0,eye[2]-z)*sx*smooth((rx-.32)/.79)*.59
    by = ey + vertical*(ny-ey)
    top = [.041,.041,.049,.043,.037,.058,.050,.054][i]
    by = np.where(vertical<0,ey-(y-eye[1])*(ey-fy)/top,by)
    # More room for the chin below the nose on round-faced breeds.
    by -= np.maximum(0,vertical-1)*[45,34,9,52,16,12,15,19][i]
    # Fade the portrait into the vertex-painted coat on the sides of the head.
    weight = smooth((z-head[2]-.11*length)/(.35*length))
    weight *= smooth((1.99-vertical)/.66) if dog else smooth((2.26-vertical)/.49)
    weight *= smooth((by-fy+20)/45)
    weight *= smooth((np.array([260,236,269,242,223,201,238,223])[i]-np.abs(bx))/51)
    if dog:
        # The jaw, teeth and tongue move independently. Avoid projecting
        # the open mouth down the sides of the muzzle.
        weight *= 1-smooth((vertical-1.1)/.38)*smooth((1.65-rx)/.6)
    if label.startswith('Eye') or label.startswith('Nose'):
        weight[:] = 1.
    uv = np.stack((cx+bx,by),axis=1)
    return (np.clip(uv/627.,.006,.994)+[i%4,i//4])*.25, weight


# Ear sections in units of half the interocular distance. Each section
# defines a 3D centre, width/depth and the matching patch of inner-ear fur.
PINNA = [
    (.92,.36,-1.15,.94,.55,150,232,64),
    (1.18,1.16,-1.33,1.02,.58,166,176,87),
    (1.57,2.06,-1.62,.73,.44,195,107,55),
    (1.88,2.67,-1.82,.34,.25,218,57,27),
    (1.94,2.79,-1.86,.017,.014,221,48,1)]
PENDANT = [
    (1.22,1.05,-1.49,.53,.54,125,104,38),
    (1.90,1.20,-1.26,.74,.64,158,131,51),
    (2.47,.42,-1.14,.64,.8,192,213,63),
    (2.71,-.88,-1.33,.74,1.04,203,304,55),
    (2.33,-2.13,-1.60,.6,.81,183,383,32),
    (2.2,-2.42,-1.78,.04,.04,180,395,2)]
FOLDED = [
    (1.01,.63,-1.29,.85,.65,151,203,52),
    (1.65,1.70,-1.39,.97,.75,182,116,58),
    (2.11,2.02,-.98,.89,.58,199,68,52),
    (2.46,1.66,-.27,.74,.32,211,96,43),
    (2.75,1.04,-.18,.4,.2,223,121,26),
    (2.92,.84,-.21,.02,.02,225,125,1)]


def ears(index, eye, names):
    profile = np.array(PENDANT if index==5 else FOLDED if index==6 else PINNA)
    if index==1:
        profile[:,1]*=1.16
    if index==2:
        profile[:,1]*=.88
        profile[:,0]*=1.09
    if index==4:
        profile[:,0]*=1.19
        profile[:,1]*=1.2
        profile[:,3]*=1.14
    if index==7:
        profile[:,1]*=1.05
        profile[:,5]*=.93
    base = np.array([[.84,.46,.22],[.16,.085,.07],[.39,.4,.46],[.62,.41,.2],
                     [.84,.45,.16],[.86,.61,.35],[.09,.085,.084],[.23,.26,.28]])[index]
    n=24
    rows=(len(profile)-1)*4
    positions,indices,colors,uv,mode,bones,weights=[],[],[],[],[],[],[]
    origin=[0,eye[1],eye[2]]
    for side in (1,-1):
        ear=names.index('Ear_L' if side==1 else 'Ear_R')
        for row in range(rows+1):
            k=min(len(profile)-2,row//4)
            t=row/4-k
            a,b,c,d=profile[np.clip([k-1,k,k+1,k+2],0,len(profile)-1)]
            x,y,z,w,h,u,v,r=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(-a+3*b-3*c+d)))
            ratio=row/rows
            for j in range(n):
                angle=2*np.pi*j/n
                ca,sa=np.cos(angle),np.sin(angle)
                # Roll the rim towards the lens and hollow the concha.
                rim=(.92 if index in (5,6) else .61)*ca
                hollow=0 if index in (5,6) else max(sa,0)**4*1.29
                q=x+w*ca
                positions.append(origin+eye[0]*np.array([side*q, y-.14*w*ca, z+h*(sa-rim-hollow)]))
                colors.append(base*(.87+.11*sa))
                uv.append([LANDMARKS[index][0]+side*(u+r*ca),v+ca*8])
                mode.append(32+round(199*smooth((sa+.31)/.68)))
                bones.append([ear,6,0,0])
                val=.1+.9*smooth(ratio/.72)
                weights.append([val,1-val,0,0])
                if row:
                    l=len(positions)-1
                    m=l+(1 if j<n-1 else 1-n)
                    indices.extend([[l-n,m-n,l],[l,m-n,m]] if side==-1 else [[l-n,l,m-n],[l,m,m-n]])
    p=np.array(positions)
    tri=np.array(indices)
    normals=np.zeros_like(p)
    a,b,c=p[tri.T]
    normal=np.cross(b-a,c-a)
    for corner in tri.T:
        np.add.at(normals,corner,normal)
    normals/=np.maximum(1e-10,np.linalg.norm(normals,axis=1)[:,None])
    mapped=(np.array(uv)/627+[index%4,index//4])*.25
    return p,tri,normals,np.array(colors),mapped,np.array(bones,dtype='u1'),np.array(weights),np.array(mode,dtype='u1')


def trim_ears(faces, ids, weights, names):
    tips=np.isin(ids,[names.index('Ear_L'),names.index('Ear_R')])
    ear=(weights*tips).sum(1)>0
    while True:
        previous=ear.sum()
        ear[faces[ear[faces].any(1)]]=True
        if previous==ear.sum():
            break
    assert 0<ear.sum()<900
    return faces[~ear[faces[:,0]]]


def whiskers(xyz):
    # The original has four five-sided tube segments per whisker, with
    # duplicated vertices on UV seams. Taper both copies of each shared ring.
    strips=xyz.reshape(-1,4,5,4,3)
    result=strips.copy()
    for j in range(2):
        p=strips[:,:,:,2*j:2*j+2,:]
        mid=p.mean(axis=(2,3),keepdims=True)
        distance=(np.arange(4)+j)/4
        radius=(.38-.31*distance).reshape(1,4,1,1,1)
        result[:,:,:,2*j:2*j+2,:]=mid+(p-mid)*radius
    q=result.reshape(-1,3)
    q[:,0]*=.94
    q[:,2]-=.0019
    return q


def animation_data(g,read,n):
    metadata=[]
    data=[]
    for anim in g['animations']:
        channels=[]
        length=0
        for channel in anim['channels']:
            sampler=anim['samplers'][channel['sampler']]
            time=read(sampler['input'])[:,0]
            value=read(sampler['output'])
            target=channel['target']
            idx=target['node']
            assert (idx==0 and target['path']=='translation') or (idx>0 and target['path']=='rotation')
            length=max(length,float(time[-1]))
            channels.append((idx,time,value))
        frames=max(8,round(length*20)+1)
        ticks=np.linspace(0,length,frames)
        pose=np.zeros((frames,n,4))
        pose[:,:,3]=1
        for idx,time,value in channels:
            for j in range(value.shape[1]):
                pose[:,idx,j]=np.interp(ticks,time,value[:,j])
        pose[:,1:]/=np.linalg.norm(pose[:,1:],axis=2,keepdims=True)
        metadata.append([anim['name'],round(length,4),frames])
        data.append(np.round(pose*32767).astype('<i2').tobytes())
    return metadata,b''.join(data)


def mend_paws(vertices, indices):
    """Cap tiny closed contours in the retriever's coat, leaving the ankle sockets open."""
    from collections import Counter, defaultdict

    def point(i):
        return struct.unpack_from('<hhh', vertices, i * 25)

    # An edge belonging to just one triangle is on a boundary. Follow it
    # backwards so the added coat faces keep the surrounding winding.
    edges = Counter()
    for a, b, c in struct.iter_unpack('<HHH', indices):
        if vertices[25 * a + 24] < 32:
            continue
        for u, v in ((a, b), (b, c), (c, a)):
            if point(u)[1] < 1750 and point(v)[1] < 1750:
                edges[u, v] += 1

    links = defaultdict(list)
    for (a, b), n in edges.items():
        if n == 1 and not edges[b, a]:
            links[b].append(a)

    def span(a, b):
        return sum((x - y)**2 for x, y in zip(point(a), point(b)))

    # Pinched seams can have two openings sharing a vertex. Do not bridge
    # the ankle itself. Only follow short rings up to 25 mm across.
    def small(path):
        for i in links.get(path[-1], ()):
            if i == path[0] and len(path) >= 3:
                yield path.copy()
            elif (i > path[0] and i not in path and len(path) < 18
                  and all(span(i, j) < 625**2 for j in path)):
                yield from small(path + [i])

    def outward(face):
        a, b, c = map(point, face)
        u = [x - y for x, y in zip(b, a)]
        v = [x - y for x, y in zip(c, a)]
        normals = [struct.unpack_from('<bbb', vertices, i * 25 + 6) for i in face]
        normal = [sum(cs) for cs in zip(*normals)]
        cross = [u[i-2] * v[i-1] - u[i-1] * v[i-2] for i in range(3)]
        return sum(x * y for x, y in zip(cross, normal)) > 0

    caps = bytearray()
    for start in sorted(links):
        for loop in small([start]):
            if min(point(i)[1] for i in loop) < 212:
                continue
            if any(edges[loop[i-1], j] for i, j in enumerate(loop)):
                continue
            # Thin slits close best with short diagonals. Skip existing
            # edges or triangles that would fold into the foot.
            cap = []
            while len(loop) > 2:
                candidates = []
                for i, c in enumerate(loop):
                    a, b = loop[i-2], loop[i-1]
                    if len(loop) > 3 and (edges[a, c] or edges[c, a]):
                        continue
                    if outward((a, b, c)):
                        candidates.append((span(a, c), i))
                if not candidates:
                    break
                _, k = min(candidates)
                cap.append((loop[k-2], loop[k-1], loop[k]))
                loop.pop(k - 1)
            else:
                for a, b, c in cap:
                    edges[a, b] += 1
                    edges[b, c] += 1
                    edges[c, a] += 1
                    caps.extend(struct.pack('<HHH', a, b, c))
    return indices + caps


def make(index, path):
    g,read,sha=load_glb(path)
    skin=g['skins'][0]
    bind=read(skin['inverseBindMatrices'])
    assert np.allclose(bind[:,:12],np.eye(4).flatten()[:12])
    assert skin['joints']==list(range(len(bind)))
    joints=-bind[:,12:15]
    parents=[-1]*len(bind)
    names=[]
    for i,node in enumerate(g['nodes'][:len(bind)]):
        names.append(node['name'])
        for child in node.get('children',[]):
            assert child>i
            parents[child]=i
    clips,animation=animation_data(g,read,len(bind))
    pieces=g['meshes'][0]['primitives']
    def part_points(prefix):
        part=next(p for p in pieces if g['materials'][p['material']]['name'].startswith(prefix))
        return read(part['attributes']['POSITION'])
    eye=part_points('Eye').copy()
    eye[:,0]=np.abs(eye[:,0])
    eye=(eye.min(0)+eye.max(0))/2
    nose=part_points('Nose').mean(0)
    head=joints[names.index('Head')]
    def shape(v):
        return sculpt(index,v,head,eye,nose)
    metadata=dict(credit=g['asset']['copyright'],source=sha,parents=parents,names=names,
                  bind=joints.round(6).tolist(),clips=clips,
                  nose=shape(nose[None,:])[0].tolist(),eye=shape(eye[None,:])[0].tolist())
    vertices=[]
    indices=[]
    count=0
    def append(p,tri,normals,color,uv,joint_ids,weights,mode):
        nonlocal count
        # Fixed 25-byte interleaved vertex records. 40 micrometre positions.
        def pack(x,scale,dtype):
            return np.round(x*scale).astype(dtype).view('u1').reshape(len(p),-1)
        vertices.append(np.concatenate([pack(p,25000,'<i2'),pack(normals,127,'i1'),
            pack(np.clip(color,0,1),255,'u1'),pack(uv,32000,'<i2'),joint_ids,
            pack(weights,255,'u1'),mode[:,None]],axis=1).tobytes())
        indices.append((tri+count).astype('<u2').tobytes())
        count+=len(p)

    for piece in pieces:
        ma=g['materials'][piece['material']]
        attr=piece['attributes']
        v=read(attr['POSITION'])
        faces=read(piece['indices']).reshape(-1,3)
        label=ma['name']
        fur=label=='Fur'
        pupils=label.startswith('Eye')
        if fur:
            faces=trim_ears(faces,read(attr['JOINTS_0']),read(attr['WEIGHTS_0']),names)
            if index>=4:
                faces,roots,guides=groom(index,v,faces)
        if label=='Whisker':
            xyz,tri,k=v,faces,np.arange(len(v))
        else:
            target=(19200 if index>=4 else 15500) if fur else (850 if pupils else 440)
            xyz,tri,k=decimate(v,faces,target)
        p=shape(xyz)
        if label=='Whisker':
            p=whiskers(p)
        data=ma['pbrMetallicRoughness']
        base=np.array(data.get('baseColorFactor',[1.,1.,1.,1.]),dtype=float)[:3]
        color=np.tile(base,(len(p),1))
        if 'COLOR_0' in attr:
            color*=read(attr['COLOR_0'])[k,:3]
        color=np.where(color<.0031308,color*12.92,1.055*color**(1/2.4)-.055)
        if fur:
            height=np.minimum(1.,p[:,1]/joints[1,1])
            color*=np.clip(.78+.29*height[:,None],0,1.1)
        joint_ids=read(attr['JOINTS_0'])[k]
        weights=read(attr['WEIGHTS_0'])[k]
        normals=read(attr['NORMAL'])[k]
        mode=np.zeros(len(p),dtype='u1')
        uv=np.zeros((len(p),2))
        if fur or pupils or label.startswith('Nose'):
            uv,opacity=head_uv(index,p,np.array(metadata['eye']),np.array(metadata['nose']),head,label)
            if fur:
                # Upper 224 values of the type byte encode coat UV blend.
                mode[:]=32+np.round(opacity*223).astype('u1')
                if index>=4:
                    normals=comb(p,tri,normals)
            else:
                mode[:]=4 if pupils else 16
        if label=='Tongue':
            mode[:]=17
            p[:,0]*=1.085
            p[:,1]-=smooth((p[:,2]-head[2])/(nose[2]-head[2]))*(nose[2]-head[2])*.033
        append(p,tri,normals,color,uv,joint_ids,weights,mode)
        if fur and index>=4:
            append(*feather(index,shape(v),roots,guides,joints[8,2]+.02,
                            p,normals,color,read(attr['JOINTS_0']),read(attr['WEIGHTS_0'])))
    append(*ears(index,np.array(metadata["eye"]),names))
    assert count<65536
    vertex,ix=b''.join(vertices),b''.join(indices)
    assert len(vertex)==count*25
    if index == 5:
        ix = mend_paws(vertex, ix)
    metadata.update(count=count,indices=len(ix)//2)
    text=json.dumps(metadata,separators=(',',':')).encode()
    blob=struct.pack('<I',len(text))+text+vertex+ix+animation
    (OUT/f'paw{index}.bin').write_bytes(blob)
    print(index,path.name,count,len(ix)//6,len(blob),flush=True)


if __name__=='__main__':
    source=Path(sys.argv[sys.argv.index('--')+1])
    for i,name in enumerate(BREEDS):
        make(i,source/(name+'.glb'))
