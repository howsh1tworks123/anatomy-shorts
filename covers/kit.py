"""Lit 3D covers for the long videos (Blender as a Python module): deep blue, cream lines, orange on everything cut open.
usage: /home/user/covers/.venv/bin/python atom.py out.png [samples] [width]"""
import bpy, bmesh, math, sys, numpy as np
from mathutils import Vector, Matrix
TAU = 2*math.pi
def lin(h):  # '#rrggbb' -> linear
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]; return tuple((x/12.92 if x <= 0.04045 else ((x+0.055)/1.055)**2.4) for x in c)
NAVY, BLUE, SKY, CREAM, ORANGE, HOT = '#0a1b44', '#1c4286', '#a7d4e4', '#f5ecc2', '#f3812f', '#ff5a1e'
def reset(w=1280, samples=96):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = samples; c.use_denoising = True
    c.max_bounces = 5; c.device = 'CPU'; c.sample_clamp_indirect = 6; s.render.resolution_x = w; s.render.resolution_y = w*9//16; s.render.threads_mode = 'AUTO'; s.view_settings.view_transform = 'Standard'
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; bg = s.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (*lin(BLUE), 1); bg.inputs[1].default_value = 0.35; return s
_m = {}
def mat(col, rough=0.45, metal=0.0, emit=0.0, coat=0.0, alpha=1.0, trans=0.0):
    k = (col, rough, metal, emit, coat, alpha, trans)
    if k in _m and _m[k] in bpy.data.materials.keys(): return bpy.data.materials[_m[k]]
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; I = b.inputs; I['Base Color'].default_value = (*lin(col), 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    I['Coat Weight'].default_value = coat; I['Alpha'].default_value = alpha; I['Transmission Weight'].default_value = trans
    if emit: I['Emission Color'].default_value = (*lin(col), 1); I['Emission Strength'].default_value = emit
    _m[k] = m.name; return m
def link(me, m, name='o', smooth=False):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.update()
    return o
def mesh(V, F, m, smooth=False):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); me.update(); return link(me, m, smooth=smooth)
def bev(o, w=0.03, seg=2):
    d = o.modifiers.new('b', 'BEVEL'); d.width = w; d.segments = seg; d.limit_method = 'ANGLE'; d.angle_limit = 0.6; return o
def box(p, s, m, b=0.0):  # p centre, s size
    x, y, z = (q/2 for q in s); V = [(p[0]+a*x, p[1]+c*y, p[2]+e*z) for a in (-1, 1) for c in (-1, 1) for e in (-1, 1)]
    o = mesh(V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m); return bev(o, b) if b else o
def frame(d):  # two axes square to d
    d = Vector(d).normalized(); u = d.cross(Vector((0, 0, 1))) if abs(d.z) < 0.95 else d.cross(Vector((1, 0, 0))); u.normalize(); return d, u, d.cross(u)
def tube(P, r, m, n=12, cap=True):  # a round bar through the points
    P = [Vector(p) for p in P]; R = r if callable(r) else lambda k: r; V, F = [], []
    for i, p in enumerate(P):
        d = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]); _, u, v = frame(d)
        if i and (u.dot(pu) < 0): u, v = -u, -v
        pu = u; V += [p+(u*math.cos(TAU*k/n)+v*math.sin(TAU*k/n))*R(i/(len(P)-1)) for k in range(n)]
    for i in range(len(P)-1): F += [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for k in range(n)]
    if cap: F += [tuple(range(n-1, -1, -1)), tuple((len(P)-1)*n+k for k in range(n))]
    o = mesh(V, F, m, True); return o
def lathe(prof, m, a0=0, a1=360, n=96, axis='x', at=(0, 0, 0), smooth=True):  # prof: [(s, r)] turned round the axis from a0 to a1 degrees (0 = +y towards the viewer side, 90 = up)
    full = abs(a1-a0) >= 360; N = n if full else n+1; V, F = [], []
    for s, r in prof:
        for k in range(N):
            a = math.radians(a0+(a1-a0)*k/n); q = (s, r*math.cos(a), r*math.sin(a)); V.append(Vector(q if axis == 'x' else (q[1], q[2], q[0]))+Vector(at))
    for i in range(len(prof)-1):
        for k in range(n): k2 = (k+1) % N; F.append((i*N+k, i*N+k2, (i+1)*N+k2, (i+1)*N+k))
    return mesh(V, F, m, smooth)
def ball(p, r, m, sub=3):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); o = link(me, m, smooth=True); o.location = p; return o
def lines(o, r, m, ang=0.5):  # cream lines along the sharp edges of a mesh
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); E = [(e.verts[0].co.copy(), e.verts[1].co.copy()) for e in bm.edges if len(e.link_faces) != 2 or e.calc_face_angle(0) > ang]; bm.free()
    for a, b in E: tube([a, b], r, m, 6)
def person(x, y, z, face=0, pose='stand', shirt=None, k=1.15, sk=0, hat=None):  # 1 unit = 1 m times k; face: degrees, 0 looks along +x
    DARK, BLUEM, STEEL, SKIN = mat('#14264f', 0.5), mat('#3f78c4', 0.45), mat('#d8dde0', 0.32, 0.55), [mat(c, 0.6) for c in ('#f0c8a0', '#8a5a3a', '#d8a47c')]; shirt = shirt or mat(ORANGE, 0.45)
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(face), 4, 'Z') @ Matrix.Scale(k, 4); g = lambda *q: M @ Vector(q); tr = DARK; s = SKIN[sk % 3]; sit = pose == 'sit'; h = 0.46 if sit else 0.86
    for e in (-1, 1):
        if sit: tube([g(0, e*0.1, h), g(0.42, e*0.12, h), g(0.44, e*0.12, 0.06)], 0.085*k, tr, 10)
        else: tube([g(0, e*0.1, h), g(0.02, e*0.12, 0.45), g(0, e*0.13, 0.06)], 0.085*k, tr, 10)
        box(g(0.48 if sit else 0.05, e*0.125, 0.04), (0.2*k, 0.1*k, 0.08*k), DARK)
        hand = g(0.46, e*0.17, h+0.28) if sit or (pose == 'point' and e > 0) else g(0.06, e*0.29, h+0.02)
        if pose == 'point' and e > 0: hand = g(0.6, e*0.2, h+0.52)
        tube([g(0, e*0.21, h+0.52), g(0.1 if sit else -0.02, e*0.29, h+0.26), hand], 0.055*k, shirt, 8); ball(hand, 0.06*k, s, 2)
    tube([g(0, 0, h-0.06), g(0, 0, h+0.3), g(0, 0, h+0.58)], lambda u: (0.17+0.05*u)*k, shirt, 14); ball(g(0, 0, h+0.57), 0.2*k, shirt, 2); tube([g(0, 0, h+0.6), g(0.02, 0, h+0.76)], 0.06*k, s, 8); ball(g(0.03, 0, h+0.86), 0.145*k, s, 3); ball(g(0.005, 0, h+0.9), 0.148*k, hat or DARK, 3)
    if sit: box(g(-0.02, 0, h-0.12), (0.5*k, 0.5*k, 0.08*k), BLUEM, 0.02); box(g(-0.27, 0, h+0.2), (0.08*k, 0.48*k, 0.6*k), BLUEM, 0.02); tube([g(0, 0, 0.05), g(0, 0, h-0.12)], 0.05*k, STEEL, 8)
def light(kind, p, to, power, col, size=2.0):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = lin(col)
    if kind == 'AREA': d.size = size
    elif kind in ('POINT', 'SPOT'): d.shadow_soft_size = size
    o = bpy.data.objects.new('l', d); bpy.context.scene.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(to)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def cam(p, to, lens=50, roll=0, fstop=None, focus=None):
    d = bpy.data.cameras.new('c'); d.lens = lens; o = bpy.data.objects.new('c', d); bpy.context.scene.collection.objects.link(o); o.location = p
    q = (Vector(to)-Vector(p)).to_track_quat('-Z', 'Y'); o.rotation_euler = (q @ Matrix.Rotation(math.radians(roll), 4, 'Z').to_quaternion()).to_euler(); bpy.context.scene.camera = o
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_distance = focus or (Vector(to)-Vector(p)).length
    return o
def shoot(out, back=None, bloom=0.55, thr=0.9, vig=0.35, gain=1.0, sat=1.12):
    """render on a clear ground, then: painted background (back(x, y) -> linear rgb), glow, darker corners, a soft shoulder"""
    s = bpy.context.scene; s.render.film_transparent = back is not None; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'; s.render.image_settings.color_mode = 'RGBA'; tmp = out+'.exr'; s.render.filepath = tmp
    bpy.ops.render.render(write_still=True); im = bpy.data.images.load(tmp); im.colorspace_settings.name = 'Non-Color'; W, H = im.size; A = np.array(im.pixels[:], np.float32).reshape(H, W, 4)[::-1]; np.save(out+'.npy', A.astype(np.float16)); import os; os.remove(tmp)
    finish(A, out, back, bloom, thr, vig, gain, sat)
def blur(x, s):
    n = int(3*s)+1; k = np.exp(-np.arange(-n, n+1)**2/(2*s*s)); k /= k.sum(); H, W, _ = x.shape
    f = lambda a, ax: np.apply_along_axis(lambda v: np.convolve(np.pad(v, n, 'edge'), k, 'valid'), ax, a); return f(f(x, 0), 1)
def finish(A, out, back=None, bloom=0.55, thr=0.9, vig=0.35, gain=1.0, sat=1.12):
    from PIL import Image
    A = A.astype(np.float32); H, W, _ = A.shape; y, x = np.mgrid[0:H, 0:W]; u, v = (x+0.5)/W, (y+0.5)/H; C = A[..., :3]
    if back is not None: C = C+back(u, v)*(1-A[..., 3:4])
    C = C*gain; hot = np.maximum(C-thr, 0); hot = np.minimum(hot, 6); q = max(1, W//640); small = hot[:H//q*q, :W//q*q].reshape(H//q, q, W//q, q, 3).mean((1, 3)); g = sum(k*blur(small, s) for s, k in ((3, 0.5), (12, 0.35), (40, 0.3)))
    g = np.stack([np.asarray(Image.fromarray(g[..., i]).resize((W, H), Image.BICUBIC)) for i in range(3)], -1); g = bloom*g; C = C*(1-0.9*np.clip(g.max(-1, keepdims=True)*1.6, 0, 1)*(1-A[..., 3:4]*0.7))+g  # the glow takes over from the blue behind it, so orange stays orange
    C = C*(1-vig*np.clip(((u-0.5)**2*1.5+(v-0.5)**2*1.7)*2.0, 0, 1))[..., None]; L = (C*[0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True); C = np.maximum(L+(C-L)*sat, 0)
    m = C.max(-1, keepdims=True)+1e-6; t = np.where(m < 0.6, m, 0.6+0.4*(1-np.exp(-(m-0.6)/0.55))); K = C/m*t; w = np.clip((m-1.5)/4, 0, 1)**0.9; Y = np.array([1.0, 0.80, 0.42]); C = K+(np.maximum(K, Y*t)-K)*np.clip(w*2, 0, 1)*np.clip(C[..., :1]/m, 0, 1); C = C+(1-C)*np.clip(w*2-1, 0, 1)*0.95;  # bright colours keep their colour, hot orange goes yellow first, and only the very hottest goes white
    S = np.where(C <= 0.0031308, 12.92*C, 1.055*np.maximum(C, 1e-6)**(1/2.4)-0.055)
    rng = np.random.default_rng(1); S = S+(rng.random(S.shape)-0.5)/255; Image.fromarray((np.clip(S, 0, 1)*255+0.5).astype(np.uint8)).save(out)
def sky(top, mid, low, cx=0.5, cy=0.5, glow=None, gr=0.5, gk=1.0, grid=0.0, glow2=None, gr2=0.2, gk2=1.0):  # a background: three tones from top to bottom, a round light, a faint blueprint grid
    T, M, B = (np.array(lin(c)) for c in (top, mid, low)); G = np.array(lin(glow)) if glow else None; G2 = np.array(lin(glow2)) if glow2 else None
    def f(u, v):
        a = v[..., None]; C = np.where(a < 0.5, T+(M-T)*(a*2), M+(B-M)*(a*2-1))
        if G is not None: d = np.sqrt((u-cx)**2+((v-cy)*0.5625)**2)/gr; C = C+G*gk*np.exp(-d*d*2.2)[..., None]
        if G2 is not None: d = np.sqrt((u-cx)**2+((v-cy)*0.5625)**2)/gr2; C = C*(1-0.75*np.exp(-d*d*2.2)[..., None])+G2*gk2*np.exp(-d*d*2.2)[..., None]
        if grid: W = u.shape[1]; px, py = u*W, v*W*0.5625; st = W/21.33; l = ((px % st) < W/900) | ((py % st) < W/900); C = C+np.array(lin(SKY))*grid*l[..., None]
        return C
    return f
