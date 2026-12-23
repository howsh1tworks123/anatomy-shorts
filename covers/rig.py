"""How does an oil rig work? One drilling rig, half above and half under the water, its deck cut open. No writing.
1 unit = 1 m. Sizes from our own drawing of Deepsea Atlantic (videos/oil-rig/rig.js): z 0 is the bottom of the pontoons, the sea is at 23."""
import sys; from kit import *; from bpy_extras.object_utils import world_to_camera_view
out, smp, W = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 96, int(sys.argv[3]) if len(sys.argv) > 3 else 1280
S = reset(W, smp); rng = np.random.default_rng(5); WL, DK0, DK1, DF = 23.0, 36.0, 46.0, 54.0; CUTY = -46.5
HULL, HULL2, CREAM_, BLUEM, ORM, STEEL, DARK, CUT, IN, LINE = mat('#2a62b0', 0.45, coat=0.2), mat('#f1ead0', 0.5), mat('#f5ecc2', 0.5), mat('#3f78c4', 0.45), mat(ORANGE, 0.45, emit=0.12), mat('#d5dbe0', 0.35, 0.5), mat('#14264f', 0.5), mat(ORANGE, 0.5, emit=0.75), mat('#ead9a8', 0.6), mat('#cfe8f4', 0.6, emit=0.3)
WIN, HOT_, CYAN = mat('#ffdf9c', 1, emit=3.2), mat('#ffb45c', 1, emit=5), mat('#8fe4ff', 1, emit=2.2)
def nodes(m): t = m.node_tree; return t, t.nodes, t.links
def zgrad(stops, alpha=None, z0=-40, z1=30, shade=True):  # a flat colour that changes with height; alpha: (at z0, at z1)
    m = bpy.data.materials.new('g'); m.use_nodes = True; t, N, L = nodes(m); N.clear(); g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = z0; r.inputs[2].default_value = z1
    c = N.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position, e[0].color = stops[0][0], (*lin(stops[0][1]), 1); e[1].position, e[1].color = stops[-1][0], (*lin(stops[-1][1]), 1)
    for p, h in stops[1:-1]: q = e.new(p); q.color = (*lin(h), 1)
    em = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial'); L.new(g.outputs['Position'], x.inputs[0]); L.new(x.outputs[2], r.inputs[0]); L.new(r.outputs[0], c.inputs[0]); L.new(c.outputs[0], em.inputs[0])
    if alpha is None: L.new(em.outputs[0], o.inputs[0]); return m
    tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); a = N.new('ShaderNodeMapRange'); a.inputs[1].default_value = z0; a.inputs[2].default_value = z1; a.inputs[3].default_value, a.inputs[4].default_value = alpha; L.new(x.outputs[2], a.inputs[0]); L.new(a.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); return m
def ghost(o): o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; return o
WV = [(rng.random()*TAU, 0.02+0.16*rng.random()**2, rng.random()*TAU) for _ in range(26)]
def wave(x, y): return WL+sum(0.085/k*np.sin((x*np.cos(a)+y*np.sin(a))*k*1.0+p) for a, k, p in WV)*0.55*(0.35+0.65*np.clip(1-(np.abs(y)+np.abs(x))/900, 0, 1))
# ---- the sea: a surface, sliced open in front of the rig
X = np.concatenate([np.linspace(-2600, -160, 40)[:-1], np.linspace(-160, 200, 361), np.linspace(200, 2600, 40)[1:]]); Y = np.concatenate([np.linspace(CUTY, 120, 168), np.geomspace(121, 5200, 60)]); gx, gy = np.meshgrid(X, Y); gz = wave(gx, gy)
V = np.stack([gx, gy, gz], -1).reshape(-1, 3); nx = len(X); F = [(j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i) for j in range(len(Y)-1) for i in range(nx-1)]
sea = mesh(V, F, mat('#1261b4', 0.22, coat=0.25), True); sea.visible_shadow = False
t, N, L = nodes(sea.data.materials[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.42; nz.inputs['Detail'].default_value = 5; gm = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.45, 1, 1); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.55; bp.inputs['Distance'].default_value = 1.1
L.new(gm.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], nz.inputs['Vector']); L.new(nz.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], N['Principled BSDF'].inputs['Normal'])
front = [Vector((x, CUTY, float(wave(x, CUTY)))) for x in X]
def curtain(y, m): T_ = [Vector((x, y, float(wave(x, y))-0.02)) for x in X]; return ghost(mesh(T_+[Vector((x, y, -160)) for x in X], [(i, i+1, nx+i+1, nx+i) for i in range(nx-1)], m))
curtain(CUTY-0.05, zgrad([(0, '#06265e'), (0.55, '#1160b4'), (1, '#4cb6ee')], (0.34, 0.1), -34, 24)); curtain(-15, zgrad([(0, '#06245a'), (1, '#1c7cc8')], (0.34, 0.2), -34, 24)); curtain(15, zgrad([(0, '#06245a'), (1, '#1a74c0')], (0.6, 0.45), -34, 24)); curtain(75, zgrad([(0, '#041a46'), (0.5, '#0a4490'), (1, '#1e86d0')], None, -34, 24))
FO = mat('#f4fbff', 0.8, emit=0.55); tube([p+Vector((0, -0.12, 0.05)) for p in front[36:404]], 0.24, FO, 6, False)
# ---- the hull
def bx(x0, x1, y0, y1, z0, z1, m, b=0.25): return box(((x0+x1)/2, (y0+y1)/2, (z0+z1)/2), (x1-x0, y1-y0, z1-z0), m, b)
def rim(P, r=0.1, m=LINE): tube(P+[P[0]], r, m, 5, False)
def foam(q): r = 0.12+0.42*rng.random()**2; o = ball((0, 0, 0), 1, FO, 1); o.matrix_world = Matrix.Translation((q[0], q[1], float(wave(*q))+0.03)) @ Matrix.Diagonal((r*1.5, r*1.2, r*0.45, 1))
for y in (-30, 30):
    bx(-58, 58, y-8, y+8, 0, 9, HULL, 1.6)
    for x in range(-48, 50, 12): rim([(x, y-8.05, 0.3), (x, y-8.05, 8.8)], 0.07)
    for x in (-50, -30, 30, 50): tube([(x, y, 0.5), (x, y, -3)], 1.0, STEEL, 16); lathe([(-5.4, 2.3), (-3.0, 2.6), (-3.0, 2.3), (-5.4, 2.0), (-5.4, 2.3)], ORM, axis='z', at=(x, y, 0), n=28)
    for x in (-40, 40):
        bx(x-8, x+8, y-8, y+8, 8.5, DK0+0.2, HULL, 1.4); bx(x-8.08, x+8.08, y-8.08, y+8.08, 26.5, 29.5, HULL2, 1.4)
        for z in (14, 20, 32.5): rim([(x-8.05, y-8.05, z), (x+8.05, y-8.05, z), (x+8.05, y+8.05, z), (x-8.05, y+8.05, z)], 0.07)
        for k in range(620):  # foam where the sea meets the legs
            a = rng.random()*4; e, u = int(a), (a % 1)*2-1; p = [(u, -1), (1, u), (u, 1), (-1, u)][e]; d = 8.2+abs(rng.normal())*1.7; q = (x+p[0]*d, y+p[1]*d); q[1] > CUTY+0.4 and foam(q)
for x in (-22, 22): tube([(x, -30, 14), (x, 30, 14)], 1.5, HULL, 18)
# ---- the deck box, open towards us between X0 and X1
X0, X1, Yf = -44.0, 20.5, -40.0
bx(-46, 46, Yf, 40, DK1-0.45, DK1, HULL2, 0.1); bx(-45.7, 45.7, Yf+0.05, 39.7, DK0+0.02, DK0+0.6, HULL, 0.1); bx(-45.4, 45.4, -24, 39.5, DK0+0.2, DK1-0.5, IN, 0.1); bx(-45.9, 45.9, 38.5, 39.95, DK0+0.05, DK1-0.5, HULL, 0.1); bx(X1, 46, Yf, 39.9, DK0, DK1-0.46, HULL, 0.3); bx(-46, X0, Yf, 39.9, DK0, DK1-0.46, HULL, 0.3); bx(X0, X1, Yf, -24, 40.8, 41.15, IN, 0.0);
for P in ([(X0, Yf, DK0+0.3), (X1, Yf, DK0+0.3)], [(X0, Yf, DK1-0.2), (X1, Yf, DK1-0.2)], [(X0, Yf, DK0+0.3), (X0, Yf, DK1-0.2)], [(X1, Yf, DK0+0.3), (X1, Yf, DK1-0.2)], [(X0, Yf, 41.0), (X1, Yf, 41.0)]): tube([Vector(p)+Vector((0, -0.12, 0)) for p in P], 0.42, CUT, 8)
for x in (-28, -11.5, 5): bx(x-0.25, x+0.25, Yf, -24, DK0, DK1, IN, 0); tube([(x, Yf-0.1, DK0+0.3), (x, Yf-0.1, DK1-0.2)], 0.34, CUT, 8)
for i, x in enumerate((-36, -19.7, -3.2, 12.8)):
    for z in (40.6, 45.3): o = light('AREA', (x, -33, z), (x, -33, 0), 900, '#ffe2b0', 1); o.data.shape = 'RECTANGLE'; o.data.size, o.data.size_y = 13, 5; box((x, -34, z+0.02), (11, 0.5, 0.14), mat('#fff3d6', 1, emit=6))
def engine(x, z, m, k=1.0):
    bx(x-3.4*k, x+3.4*k, -34.5, -30, z+0.5, z+2.4*k, m, 0.2); bx(x-3.0*k, x+3.0*k, -33.6, -31, z+2.4*k, z+3.3*k, STEEL, 0.15); [tube([(x+e*k, -34.7, z+1.5*k), (x+e*k, -34.2, z+1.5*k)], 0.55*k, DARK, 14) for e in (-2.4, -0.8, 0.8, 2.4)]
for x, m in ((-40, ORM), (-32.2, ORM)): engine(x, DK0+0.6, m)
for x in (-24, -16): tube([(x-3, -32, DK0+2.4), (x+3, -32, DK0+2.4)], 1.7, BLUEM, 24); tube([(x+3, -32, DK0+2.4), (x+3.7, -32, DK0+2.4)], 1.1, ORM, 20)
for i, x in enumerate((-8.6, -5.4, -2.2, 1.0)): tube([(x, -31.5, DK0+0.6), (x, -31.5, DK0+4.3)], 1.25, (CREAM_, ORM)[i % 2], 20)
for x in (8.5, 13, 17.4): engine(x, DK0+0.6, BLUEM, 0.6)
for i in range(6): bx(-43+i*2.5, -41+i*2.5, -30, -27, 41.2, 44.6, (BLUEM, CREAM_)[i % 2], 0.1); bx(-42.8+i*2.5, -41.3+i*2.5, -30.12, -30, 42.9, 44.0, (CYAN, HOT_)[i % 3 == 1], 0)
for i in range(5): bx(-26.4+i*3, -23.8+i*3, -29, -27, 41.2, 44.8, DARK, 0.1); bx(-26.1+i*3, -24.1+i*3, -29.15, -29, 42.2, 44.4, CYAN if i != 2 else HOT_, 0)
for i in range(4): bx(-10+i*3.6, -7.4+i*3.6, -33, -29.5, 41.6, 42.4, CREAM_, 0.1); bx(-10+i*3.6, -7.4+i*3.6, -33, -29.5, 43.4, 43.9, CREAM_, 0.1); bx(-9.4+i*3.6, -7.5+i*3.6, -32.8, -29.8, 42.4, 42.8, ORM, 0.1)
bx(7, 19, -33.5, -30.5, 42.2, 42.6, CREAM_, 0.1); [tube([(x, -34.4, 41.2), (x, -34.4, 42.6), (x, -34.4, 43.1)], 0.5, (ORM, BLUEM)[i % 2], 10) or ball((x, -34.4, 43.7), 0.42, mat('#d8a47c', 0.6), 3) for i, x in enumerate((8, 10.4, 12.8, 15.2, 17.6))]
for x in np.arange(23, 45, 4.4): rim([(x, Yf-0.08, DK0+0.8), (x, Yf-0.08, DK1-0.4)], 0.07)
rim([(X1+0.6, Yf-0.08, 41), (45.4, Yf-0.08, 41)], 0.07)
# ---- on deck: pipe racks, pump house, living quarters with lit windows, helicopter deck, cranes
for r in range(5):
    for k in range(10): y = -17+k*2.4+(r % 2)*1.2; tube([(-43, y, DK1+1+r*0.95), (-15, y, DK1+1+r*0.95)], 0.52, CREAM_ if (r+k) % 5 else ORM, 10)
bx(-44, -20, 12, 38, DK1, DK1+11, BLUEM, 0.3); bx(-18, -8, 14, 26, DK1, DK1+5, HULL2, 0.3); bx(-44, -33, -38, -24, DK1, DK1+5, HULL2, 0.3)
bx(22, 46, -40, -12, DK1, DK1+13, HULL2, 0.4); bx(26, 46, -40, -18, DK1+13, DK1+17.5, HULL2, 0.4)
for fl in range(4):
    for k in range(10):
        x = 23.6+k*2.2
        if fl == 3 and x < 27: continue
        box((x+0.7, -40.05, DK1+2.4+fl*3.4+(0.9 if fl == 3 else 0)), (1.35, 0.14, 1.5), WIN if rng.random() < 0.72 else DARK)
    for k in range(9): y = -38+k*2.8; (fl < 3) and box((21.95, y, DK1+2.4+fl*3.4), (0.14, 1.4, 1.5), WIN if rng.random() < 0.6 else DARK)
hc = Vector((38, -27, DK1+22)); lathe([(0, 0.01), (0, 12.6), (-0.9, 12.6), (-1.4, 11)], mat('#2f6cc0', 0.5), axis='z', at=hc, n=8, smooth=False); lathe([(0.06, 7.2), (0.06, 6.2)], ORM, axis='z', at=hc, n=48); lathe([(0.08, 12.5), (0.08, 11.9)], CREAM_, axis='z', at=hc, n=8, smooth=False)
for e in (-1.6, 1.6): box(hc+Vector((e, 0, 0.1)), (0.9, 5.4, 0.1), CREAM_)
box(hc+Vector((0, 0, 0.1)), (3.2, 0.9, 0.1), CREAM_); [tube([hc+Vector((a*9, b*9, -1)), Vector((38+a*5, -28+b*5, DK1+17))], 0.4, STEEL, 8) for a in (-1, 1) for b in (-1, 1)]
for k in range(3):  # free-fall lifeboats
    M = Matrix.Translation((27.4+k*7, -42.6, DK1+2.4)) @ Matrix.Rotation(math.radians(24), 4, 'Y')
    for p, z, m, b in (((0, 0, 0), (6.2, 2.5, 1.9), mat(ORANGE, 0.45, emit=0.1), 0.85), ((-0.9, 0, 1.0), (2.6, 1.9, 1.1), mat(ORANGE, 0.45, emit=0.1), 0.4), ((-0.9, 0, 1.15), (2.0, 1.96, 0.4), DARK, 0), ((0, 0, -0.1), (5.0, 2.56, 0.22), CREAM_, 0)): box((0, 0, 0), z, m, b).matrix_world = M @ Matrix.Translation(p)
def lat(p, q, w0, w1, n, r, m, up=(0, 0, 1)):  # a lattice beam or tower from p to q
    p, q = Vector(p), Vector(q); d = (q-p).normalized(); u = d.cross(Vector(up)); u = u.normalized() if u.length > 0.1 else Vector((1, 0, 0)); v = d.cross(u); C = lambda i, k: p+(q-p)*(i/n)+(u*[-1, 1, 1, -1][k % 4]+v*[-1, -1, 1, 1][k % 4])*(w0+(w1-w0)*i/n)/2
    for k in range(4): tube([C(0, k), C(n, k)], r*1.7, m, 8)
    for i in range(n+1):
        for k in range(4): tube([C(i, k), C(i, k+1)], r, m, 6); (i < n) and (tube([C(i, k), C(i+1, k+1)], r, m, 6), tube([C(i, k+1), C(i+1, k)], r, m, 6))
for x, y, a, el in ((-38, -33, math.pi*0.86, 0.95), (14, 34, 0.5, 0.8)):
    b = Vector((x, y, DK1+(5 if x < 0 else 0))); tube([b, b+Vector((0, 0, 9))], 1.9, HULL2, 24); bx(x-2.6, x+2.6, y-2.6, y+2.6, b.z+9, b.z+13, ORM, 0.3); box((x+1.0, y-2.65, b.z+11.4), (2.2, 0.12, 1.6), WIN)
    tp = b+Vector((26*math.cos(a), 26*math.sin(a), 11+26*math.tan(el)*0.75)); lat(b+Vector((0, 0, 11)), tp, 2.4, 0.9, 11, 0.13, CREAM_); tube([b+Vector((0, 0, 13)), b+Vector((-3*math.cos(a), -3*math.sin(a), 19)), tp], 0.12, STEEL, 6); tube([tp, tp-Vector((0, 0, 15))], 0.1, STEEL, 6); box(tp-Vector((0, 0, 16)), (1, 1, 1.8), ORM)
# ---- drill floor and derrick
bx(-12, 12, -12, 12, DK1, DF, HULL2, 0.3); bx(-13.5, 13.5, -13.5, 13.5, DF, DF+0.5, HULL, 0.1); bx(-13, -6, -14.5, -9, DF, DF+4.5, BLUEM, 0.2); box((-9.5, -14.55, DF+2.8), (6, 0.12, 2.0), WIN); box((-13.05, -11.7, DF+2.8), (0.12, 4.4, 2.0), WIN)
for z in (DK1+2.7, DK1+5.4): rim([(-12.05, -12.05, z), (12.05, -12.05, z), (12.05, 12.05, z), (-12.05, 12.05, z)], 0.08)
lat((0, 0, DF), (0, 0, DF+52), 18, 7, 8, 0.27, mat(ORANGE, 0.42, emit=0.28), (0, 1, 0)); bx(-4.4, 4.4, -4.4, 4.4, DF+52, DF+54, HULL2, 0.2); [tube([(x, 0, DF+54), (x, 0, DF+61)], 1.0, STEEL, 16) for x in (-2.6, 2.6)]; bx(-4, 4, -1.4, 1.4, DF+61, DF+62.6, ORM, 0.2)
for i in range(30): tube([(-5+(i % 6)*2, 4+(i//6)*1.1, DF+0.4), (-5+(i % 6)*2+0.3, 4+(i//6)*1.1, DF+28)], 0.3, CREAM_, 8)
bx(-2.2, 2.2, -2.8, 1.4, DF+33, DF+36, HULL2, 0.2); bx(-1.9, 1.9, -2.6, 1.4, DF+27.5, DF+33, BLUEM, 0.2); [tube([(x, -0.6, DF+36), (x, -0.6, DF+52)], 0.14, STEEL, 6) for x in (-0.8, 0.8)]; tube([(0, -0.6, DF+28), (0, -0.6, DF)], 0.5, STEEL, 12)
for z in (DF+17, DF+34, DF+50):  # work lights on the tower
    for x, y in ((-1, -1), (1, -1), (-1, 1), (1, 1)): h = (9-5.5*(z-DF)/52)+0.4; ball((x*h, y*h, z), 0.55, HOT_, 2)
light('POINT', (0, -7, DF+9), (0, 0, 0), 16000, '#ffc27a', 3); light('POINT', (-1, -5, DF+42), (0, 0, 0), 7000, '#ffb468', 2); light('POINT', (-30, -22, DK1+14), (0, 0, 0), 9000, '#ffd09a', 3)
# ---- the drill pipe goes down through the sea, glowing
tube([(0, 0, DK0), (0, 0, -150)], 1.5, mat('#f5ecc2', 0.5, emit=0.35), 20)
for z in np.arange(-140, 34, 9): tube([(0, 0, z), (0, 0, z+1.3)], 2.1, mat('#ff8a1e', 0.6, emit=3.0), 20)
c = Vector((-14, -43.2, 13.2)); bx(c.x-2.6, c.x+2.6, c.y-1.8, c.y+1.8, c.z+0.4, c.z+2.6, mat('#ffb12e', 0.4, emit=0.25), 0.4); [tube([c+Vector((-2.4, e*1.6, -1.6)), c+Vector((2.4, e*1.6, -1.6))], 0.2, DARK, 8) for e in (-1, 1)]; [tube([c+Vector((a*2, e*1.6, -1.6)), c+Vector((a*2, e*1.6, 0.6))], 0.18, DARK, 8) for e in (-1, 1) for a in (-1, 1)]; [ball(c+Vector((2.7, e*0.9, 0.9)), 0.42, mat('#fff6da', 1, emit=14), 3) for e in (-1, 1)]; tube([c+Vector((-1, 0, 2.6)), c+Vector((-6, 0.5, 3.6)), c+Vector((-12, 1.5, 8.5)), c+Vector((-14, 2, 16))], 0.12, mat('#ffb12e', 0.5, emit=0.4), 6)
light('SPOT', c+Vector((3, 0, 1)), (14, -40, 5), 26000, '#fff0cc', 0.4)
for i in range(120): p = (rng.normal()*30, -44+abs(rng.normal())*4, 20-34*rng.random()); ball(p, 0.1+0.25*rng.random()**2, mat('#dff4ff', 0.3, emit=0.5), 2)
# ---- a helicopter coming in
h = Vector((66, -40, DK1+41)); o = ball((0, 0, 0), 1.0, HULL2, 4); o.matrix_world = Matrix.Translation(h) @ Matrix.Diagonal((4.6, 1.7, 2.0, 1)); o = ball((0, 0, 0), 1.0, DARK, 4); o.matrix_world = Matrix.Translation(h+Vector((-2.5, 0, 0.25))) @ Matrix.Diagonal((2.3, 1.55, 1.5, 1)); tube([h+Vector((3, 0, 0.6)), h+Vector((11, 0, 1.6))], lambda k: 0.8-0.5*k, ORM, 14); bx(h.x+10.2, h.x+11.6, h.y-0.15, h.y+0.15, h.z+1.2, h.z+4.4, ORM, 0.1); tube([h, h+Vector((0, 0, 3))], 0.3, STEEL, 8)
for a in (0.3, 0.3+TAU/4, 0.3+TAU/2, 0.3+TAU*0.75): tube([h+Vector((0, 0, 3)), h+Vector((8*math.cos(a), 8*math.sin(a), 2.8))], 0.22, DARK, 6)
[tube([h+Vector((-2.6, e*1.4, -2.4)), h+Vector((2.6, e*1.4, -2.4))], 0.16, DARK, 6) for e in (-1, 1)]
# ---- light: a low warm sun behind to the right, cool sky from the left, light coming down into the water
s = light('SUN', (-120, -160, 150), (0, 0, 40), 2.6, '#fff0d8', 0.05); s = light('SUN', (190, 130, 62), (0, 0, 50), 4.2, '#ff9a4c', 0.06); s.visible_glossy = False; light('AREA', (-160, -60, 120), (0, 0, 40), 90000, '#7db6ff', 90); light('AREA', (-20, -120, 0), (0, -30, 6), 330000, '#a8e0ff', 60)
for o in bpy.data.objects:
    if o.type == 'LIGHT' and o.data.type == 'AREA' and o.data.energy > 5000: o.visible_glossy = False
if __name__ == '__main__':
    import json, os; CAMS = json.loads(os.environ.get('CAMS', '[{}]'))
    def back(u, v):  # evening sky down to the horizon
        d = np.sqrt((u-SX)**2+((v-HZ)*0.5625)**2)/0.42; g = np.exp(-d*d*2)  # the light from the sun shifts the sky towards the colours of the horizon, so nothing turns brown
        P_ = [(0, '#0b2f7e'), (0.4, '#1f69c2'), (0.66, '#5fb2ea'), (0.86, '#ffeabc'), (1, '#ffc070'), (1.2, '#ff9a40')]; k = np.clip(v/HZ, 0, 1); k = k+0.2*g*k; C = np.stack([np.interp(k, [p for p, _ in P_], [lin(h)[q] for _, h in P_]) for q in range(3)], -1)
        cl = sum(a*np.sin(u*f*6+v*g+p) for a, f, g, p in ((0.5, 1.1, 30, 0), (0.3, 2.3, 55, 2), (0.2, 4.1, 90, 4))); band = np.exp(-((v/HZ-0.72)/0.16)**2); return C*(1+0.16*(cl*band)[..., None])
    for k, c in enumerate(CAMS):
        o = cam(c.get('p', (-84, -176, 48)), c.get('to', (5, 0, 50.5)), c.get('lens', 33.5), c.get('roll', 0)); bpy.context.view_layer.update(); q = o.location; HZ = 1-world_to_camera_view(S, o, Vector((q.x+0.4e5, q.y+1e5, q.z))).y; SX = 0.86
        shoot(out if len(CAMS) == 1 else out.replace('.png', f'-{k}.png'), back, bloom=0.4, thr=1.05, vig=0.42)
