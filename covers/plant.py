"""How does a nuclear power plant work? The plant itself cut open: the reactor glowing under its two domes, the turbine hall beside it. No writing.
1 unit = 0.5 m. The layout is our own drawing (videos/nuclear/plant.js, view PL). Everything is cut at y = 0; we look from -y."""
import sys; from kit import *; from bpy_extras.object_utils import world_to_camera_view
out, smp, W = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 96, int(sys.argv[3]) if len(sys.argv) > 3 else 1280
S = reset(W, smp); rng = np.random.default_rng(11)
CONC, INNER, CREAM_, BLUEM, ORM, STEEL, DARK, CUT, LINE = mat('#f4f2e6', 0.6), mat('#5f9bdc', 0.6), mat('#f5ecc2', 0.5), mat('#3f78c4', 0.45), mat(ORANGE, 0.45, emit=0.1), mat('#d8dde2', 0.3, 0.55), mat('#14264f', 0.5), mat(ORANGE, 0.5, emit=0.8), mat('#cfe8f4', 0.6, emit=0.3)
HOTP, COLDP, WARM = mat('#ff7a22', 0.4, emit=0.9), mat('#4fb4f4', 0.35, emit=0.35), mat('#fff3d6', 1, emit=6)
def bx(x0, x1, y0, y1, z0, z1, m, b=0.2): return box(((x0+x1)/2, (y0+y1)/2, (z0+z1)/2), (x1-x0, y1-y0, z1-z0), m, b)
def dome(r, zc, h, z0, n=22): return [(z0, r)]+[(zc+h*math.sin(math.pi/2*i/n), max(0.02, r*math.cos(math.pi/2*i/n))) for i in range(n+1)]
def vl(prof, m, c=(0, 0), a0=0, a1=180, n=72): return lathe(prof, m, a0, a1, n, 'z', (c[0], c[1], 0))
def shell(o, i, mo, mi, c=(0, 0), edge=0.35, n=72):  # a round shell cut in half: outside, inside, orange cut faces
    vl(o, mo, c, n=n); vl(i, mi, c, n=n)
    for e in (-1, 1):
        O_, I_ = [Vector((c[0]+e*r, c[1], z)) for z, r in o], [Vector((c[0]+e*r, c[1], z)) for z, r in i]; k = min(len(O_), len(I_)); mesh(O_[-k:]+I_[-k:], [(q, q+1, k+q+1, k+q) for q in range(k-1)], CUT); edge and tube([p+Vector((0, -0.05, 0)) for p in O_], edge, CUT, 8)
def lamp(x, y, z, sx, sy, p, col='#ffe6bc'): o = light('AREA', (x, y, z), (x, y, 0), p, col, 1); o.data.shape = 'RECTANGLE'; o.data.size, o.data.size_y = sx, sy; return o
# ---- the ground, cut open in front
G = mat('#1f5aa6', 0.9); mesh([(-4000, 0, 0), (4000, 0, 0), (4000, 9000, 0), (-4000, 9000, 0)], [(0, 1, 2, 3)], G)
for k, (z0, z1, c) in enumerate(((0, -9, '#2a5fae'), (-9, -24, '#1d4a92'), (-24, -44, '#173c7c'), (-44, -120, '#112f66'))):
    X = np.linspace(-500, 700, 241); f = lambda z, k_: [Vector((x, 0, z+(0 if z == 0 else 1.4*math.sin(x*0.021+k_)+0.8*math.sin(x*0.057+2*k_)))) for x in X]; A, B = f(z0, k), f(z1, k+1); n = len(X); mesh(A+B, [(i, i+1, n+i+1, n+i) for i in range(n-1)], mat(c, 0.95)); tube([p+Vector((0, -0.2, 0)) for p in A], 0.35 if k else 0.6, LINE if k else CUT, 6, False)
for i in range(150): x, z = rng.random()*620-180, -12-46*rng.random(); o = ball((x, -0.1, z), 0.4+1.1*rng.random()**2, mat(('#3f78c4', '#2b5fae', '#5f97d8')[i % 3], 0.9), 1); o.scale = (1.6, 0.3, 0.8)
# ---- two domes, one inside the other
shell([(-2, 56)]+dome(56, 72, 46, 0), [(-2, 52)]+dome(52, 72, 42.4, 0), CONC, mat('#9fc0dc', 0.7), edge=0.7); shell([(0, 48.6)]+dome(48.6, 70, 38.4, 2), [(0, 46)]+dome(46, 70, 35.6, 2), CONC, INNER, edge=0.45)
for z in range(12, 72, 12): tube([(56.1*math.cos(a), 56.1*math.sin(a), z) for a in np.linspace(0, math.pi, 60)], 0.16, LINE, 5, False); tube([(45.8*math.cos(a), 45.8*math.sin(a), z) for a in np.linspace(0, math.pi, 60)], 0.14, mat('#bfe0f4', 0.7, emit=0.15), 5, False)
for a in np.linspace(0, math.pi, 13)[1:-1]: tube([(45.8*math.cos(a), 45.8*math.sin(a), z) for z in (2, 36, 70)]+[(45.8*math.cos(b)*math.cos(a), 45.8*math.cos(b)*math.sin(a), 70+35.4*math.sin(b)) for b in np.linspace(0.1, 1.5, 14)], 0.14, mat('#bfe0f4', 0.7, emit=0.15), 5, False)
bx(-56, 56, 0, 50, -13, 1.6, CONC, 0); mesh([(-58, -0.9, -14), (58, -0.9, -14), (58, -0.9, 1.8), (-58, -0.9, 1.8)], [(0, 1, 2, 3)], mat('#e9dfb8', 0.8)); tube([(-58, -1.1, 1.8), (-58, -1.1, -14), (58, -1.1, -14), (58, -1.1, 1.8)], 0.5, CUT, 8, False)
# the crane under the roof
bx(-43, 43, 13, 17, 76, 80, ORM, 0.4); bx(-5, 7, 12, 18, 80, 84, CREAM_, 0.4); tube([(1, 13, 80), (1, 13, 69)], 0.35, STEEL, 8); bx(-0.6, 2.6, 11.6, 14.4, 66.5, 69.5, DARK, 0.3); [tube([(-44, 14, 75), (44, 14, 75)], 0.5, STEEL, 8)]
# ---- the reactor, bigger than it really is so it reads on a phone
q = 1.5; RP_ = [(2.6, 0.05), (3.0, 3.0), (4.6, 5.0), (7.5, 6.0), (24, 6.0), (24, 6.9), (26, 6.9), (26, 6.0), (28.5, 5.2), (30.6, 3.0), (31.4, 0.05)]; RP_ = [(2+(z-2)*q, r*q) for z, r in RP_]; RI = [(z+(1.2 if z < 20 else -1.2 if z > 38 else 0), max(0.02, r-1.35)) for z, r in RP_]
for i in (5, 6): RI[i] = (RI[i][0], RI[4][1])
shell(RP_, RI, STEEL, mat('#f0a860', 0.6), edge=0.45, n=56)
R1, R2 = mat('#ffe08a', 1, emit=1.5), mat('#ff9428', 1, emit=1.15)
for i in range(-4, 5):
    for j in range(0, 4):
        if i*i+(j+0.4)**2 < 20: bx(i*1.62-0.62, i*1.62+0.62, j*1.62-0.5, j*1.62+0.74, 10.5, 29, R1 if (i+j) % 2 else R2, 0.12)
for i in range(-2, 3): tube([(i*2.6, 0.8, 27), (i*2.6, 0.8, 58)], 0.36, STEEL, 10); tube([(i*2.6, 0.8, 47), (i*2.6, 0.8, 60)], 0.95, BLUEM if i % 2 else ORM, 14)
for e in (-1, 1): bx(min(e*11.6, e*15.4), max(e*11.6, e*15.4), 0, 20, 1.6, 33, CONC, 0.2); mesh([(e*11.6, -0.1, 1.6), (e*15.4, -0.1, 1.6), (e*15.4, -0.1, 33), (e*11.6, -0.1, 33)], [(0, 1, 2, 3)], mat('#e9dfb8', 0.8)); tube([(e*15.4, -0.2, 1.8), (e*15.4, -0.2, 33), (e*11.6, -0.2, 33), (e*11.6, -0.2, 1.8)], 0.35, CUT, 8, False)
light('POINT', (0, -13, 20), (0, 0, 0), 19000, '#ff9a44', 4); light('POINT', (0, -5, 52), (0, 0, 0), 9000, '#ffb468', 3)
# ---- two of the four steam generators, cut open: hot tubes turn blue on the way
for e in (-1, 1):
    c = (e*32.5, 3.0); P = [(16-3*math.sin(a), 6.4*math.cos(a)+0.02) for a in np.linspace(math.pi/2, 0, 9)]+[(40+5*k/8, 6.4+2.2*(k/8)**2*(3-2*k/8)) for k in range(9)]+[(58+7*math.sin(a), 8.6*math.cos(a)+0.02) for a in np.linspace(0, math.pi/2, 12)]; shell(P, [(z+(1 if z < 30 else -1 if z > 60 else 0), max(0.02, r-1.0)) for z, r in P], STEEL, mat('#8fc4ea', 0.5, emit=0.12), c, 0.36, 44)
    for i in range(5):
        for y in (0.2, 1.8): r = 0.9+i*1.02; tube([(c[0]-e*r, c[1]+y, 16)]+[(c[0]-e*r*math.cos(a), c[1]+y, 37+r*math.sin(a)*1.1) for a in np.linspace(0, math.pi/2, 8)], 0.34, HOTP, 8); tube([(c[0]+e*r*math.sin(a), c[1]+y, 37+r*math.cos(a)*1.1) for a in np.linspace(0, math.pi/2, 8)]+[(c[0]+e*r, c[1]+y, 16)], 0.34, COLDP, 8)
    for i in range(60): a = rng.random(); ball((c[0]+rng.normal()*2.6, c[1]-0.6+rng.random(), 41+15*a), 0.25+0.55*rng.random(), mat('#f4fbff', 0.3, emit=0.6), 2)
    tube([(e*8.6, 1.5, 31), (e*18, 1.5, 31), (e*23, 1.5, 28), (e*26.5, 1.8, 17), (e*30, 2.4, 13.5)], 1.75, HOTP, 18); tube([(e*35.2, 1.6, 15), (e*37, 0.4, 15.6), (e*40.5, 0.4, 16.6), (e*42, 2.6, 17.6)], 1.6, COLDP, 18); tube([(e*42, 7, 19), (e*28, 12, 24), (e*8.4, 9, 26)], 1.6, COLDP, 18)
    lathe([(15, 0.1), (15.4, 3.4), (20, 3.6), (22, 2.4), (22, 2.4), (24, 2.8), (35, 2.8), (35.6, 0.1)], BLUEM, 0, 360, 30, 'z', (e*42, 4.5, 0)); lathe([(35.4, 3.3), (37.2, 3.3), (37.3, 0.1)], ORM, 0, 360, 30, 'z', (e*42, 4.5, 0)); bx(e*42-3.4, e*42+3.4, 2, 9, 1.6, 15, CONC, 0.3)
    bx(e*32.5-7.4, e*32.5+7.4, 1.4, 12, 1.6, 12.6, CONC, 0.3); lamp(e*27, 6, 73, 26, 12, 21000)
vl([(35, 0.05), (36, 2.8), (38, 3.6), (60, 3.6), (62, 2.8), (63, 0.05)], CREAM_, (18.5, 14), 0, 360, 36); [tube([(18.5+3.7*math.cos(a), 14+3.7*math.sin(a), z) for a in np.linspace(0, TAU, 40)], 0.2, ORM, 6, False) for z in (40, 58)]; tube([(18.5, 14, 35), (18.5, 12, 30), (18, 4, 30)], 1.0, HOTP, 14)
box((0, 9, 1.75), (90, 16, 0.3), mat('#e9dfb8', 0.7))
person(-21, -0.0+2.2, 1.9, 0, 'point', ORM, 2.5, 0, CREAM_); person(20.5, 2.2, 1.9, 190, 'stand', CREAM_, 2.5, 1, ORM); person(25, 2.6, 1.9, 150, 'point', ORM, 2.5, 2, CREAM_)
# ---- steam to the turbine hall
SP = mat('#fbfaf2', 0.4, emit=0.12)
for y, P in ((3, [(-32.5, 3, 64.5), (-32.5, 3, 70), (-26, 5, 72.5), (20, 8, 72.5), (44, 8, 71), (60, 6, 66), (74, 5, 58), (88, 4, 52)]), (3, [(32.5, 3, 64.5), (32.5, 2.6, 67), (37, 2.6, 68.6), (54, 2.6, 66), (68, 2.6, 57), (80, 2.6, 50), (92, 2.6, 47)])): tube(P, 1.7, SP, 18)
# ---- the turbine hall, open towards us
HX0, HX1, HY, HZ_ = 70, 208, 42, 76; WALLM, FL = mat('#7fb2e6', 0.7), mat('#efe6c4', 0.6)
bx(HX0, HX1, HY-1, HY, 0, HZ_, WALLM, 0); bx(HX0, HX0+2, 0, HY, 0, HZ_, WALLM, 0); bx(HX1-2, HX1, 0, HY, 0, HZ_, mat('#2a62b0', 0.5), 0); bx(HX0-1, HX1+1, 0, HY+1, HZ_-3, HZ_, mat('#2a62b0', 0.5), 0.2); bx(HX0+2, HX1-2, 0, HY, 30, 33, FL, 0); bx(HX0, HX1, 0, HY, -6, 0.2, CONC, 0)
def edge(x0, x1, z0, z1): mesh([(x0, -0.12, z0), (x1, -0.12, z0), (x1, -0.12, z1), (x0, -0.12, z1)], [(0, 1, 2, 3)], CUT)
edge(HX0-1, HX1+1, HZ_-3, HZ_); edge(HX0, HX0+2, -6, HZ_-3); edge(HX1-2, HX1, -6, HZ_-3); edge(HX0+2, HX1-2, 30, 32); mesh([(HX0, -0.1, -4.2), (HX1, -0.1, -4.2), (HX1, -0.1, 0.3), (HX0, -0.1, 0.3)], [(0, 1, 2, 3)], mat('#e9dfb8', 0.8)); edge(HX0, HX1, -6, -4)
for x in range(82, 206, 12): bx(x-0.6, x+0.6, HY-2.6, HY-1, 33, HZ_-3, BLUEM, 0); box((x+6, HY-1.2, 62), (6, 0.2, 7), mat('#8fd2ff', 1, emit=1.1))
for x in (92, 124, 156, 190): lamp(x, 14, HZ_-3.6, 26, 12, 15000); box((x, 22, HZ_-3.3), (24, 1.2, 0.4), WARM); lamp(x, 12, 29.6, 26, 12, 6000)
bx(HX0+2, HX1-2, 8, 12, 64, 67.5, ORM, 0.3); bx(150, 160, 7, 13, 67.5, 71, CREAM_, 0.3)
def turb(cx, parts, z=46, y=8):  # parts: (x0, r0, x1, r1): rows of blades between, the far half of the casing behind
    for x0, r0, x1, r1 in parts:
        n = 6
        for i in range(n):
            x, r = cx+x0+(x1-x0)*(i+0.5)/n, r0+(r1-r0)*(i+0.5)/n; lathe([(x-0.35, 1), (x-0.35, r*0.55), (x+0.35, r*0.55), (x+0.35, 1)], STEEL, at=(0, y, z), n=36)
            for k in range(24): a = TAU*k/24+i*0.2; d = Vector((0, math.cos(a), math.sin(a))); t = Vector((0, -math.sin(a), math.cos(a))); c = Vector((x, y, z)); s = Vector((0.5, 0, 0))+t*0.35; mesh([c+d*r*0.52-s, c+d*r*0.52+s, c+d*r+s*1.3, c+d*r-s*1.3], [(0, 1, 2, 3)], ORM if i % 2 else CREAM_)
        P = [(cx+x0, r0+0.2), (cx+x0, r0+1.2), (cx+x1, r1+1.2), (cx+x1, r1+0.2)]; P = P if x1 > x0 else P; lathe(P, STEEL, -40, 110, at=(0, y, z), n=40)
        for a in (-40, 110): d = Vector((0, math.cos(math.radians(a)), math.sin(math.radians(a)))); c = Vector((0, y, z)); mesh([c+Vector((x, 0, 0))+d*r for x, r in P], [(0, 1, 2, 3)], CUT); tube([c+Vector((P[1][0], 0, 0))+d*P[1][1], c+Vector((P[2][0], 0, 0))+d*P[2][1]], 0.3, CUT, 8)
turb(0, [(80, 6, 90, 3.6), (103, 4, 95, 9.5), (104, 4, 112, 9.5), (125, 4, 117, 9.5), (126, 4, 134, 9.5), (147, 4, 139, 9.5), (148, 4, 156, 9.5)]); tube([(76, 8, 46), (200, 8, 46)], 1.5, STEEL, 18)
lathe([(166, 1), (166, 10), (192, 10), (192, 1)], BLUEM, at=(0, 8, 46), n=48); [lathe([(x, 10.05), (x, 10.6), (x+1.6, 10.6), (x+1.6, 10.05)], CREAM_, at=(0, 8, 46), n=48) for x in (168, 174, 180, 186)]; [tube([(x, 8, 56), (x, 8, 61)], 0.9, ORM, 12) for x in (182, 186, 190)]; bx(164, 194, 1, 15, 33, 37.5, DARK, 0.3); [bx(x-2, x+2, 3, 13, 33, 40, CONC, 0.2) for x in (93, 114.5, 136.5, 159)]
person(162, 1.5, 33, 0, 'point', CREAM_, 2.5, 1, ORM); person(98, 1.5, 33, 20, 'stand', ORM, 2.5, 0, CREAM_)
bx(96, 178, 6, 34, 2, 27, mat('#1b4b94', 0.5), 0.3); [tube([(97, 3+(j % 2), z), (177, 3+(j % 2), z)], 0.75, COLDP, 10) for j, z in enumerate(np.arange(5, 25, 2.6))]; [bx(x0, x1, 1.2, 8, 2, 27, STEEL, 0.4) for x0, x1 in ((93, 97), (177, 181))]; tube([(181, 5, 8), (188, 5, 8), (190, 5, -10), (260, 5, -12)], 2.4, COLDP, 18); tube([(181, 5, 21), (194, 5, 21), (197, 5, -3), (260, 5, -5)], 2.4, mat('#ffb070', 0.4, emit=0.4), 18)
# ---- the cooling tower behind, and its steam
T0 = Vector((770, 860, 0)); H, RB, RT, zt = 262, 104, 62, 196; pr = lambda z: RT*math.sqrt(1+((z-zt)/(zt/math.sqrt((RB/RT)**2-1)))**2)
lathe([(z, pr(z)) for z in np.linspace(14, H, 30)], mat('#dfe7ea', 0.7), 0, 360, 96, 'z', T0); lathe([(z, pr(z)-2.5) for z in np.linspace(180, H, 8)], mat('#9fb6c8', 0.7), 0, 360, 96, 'z', T0)
for z in np.linspace(14, H, 9): tube([T0+Vector((pr(z)*1.002*math.cos(a), pr(z)*1.002*math.sin(a), z)) for a in np.linspace(0, TAU, 97)], 0.5 if z < H else 1.6, LINE if z < H else CUT, 6, False)
for k in range(28): a, b = TAU*k/28, TAU*(k+0.5)/28; tube([T0+Vector((RB*1.03*math.cos(a), RB*1.03*math.sin(a), 0)), T0+Vector((pr(14)*math.cos(b), pr(14)*math.sin(b), 15))], 1.4, CONC, 8)
tx = bpy.data.textures.new('c', 'CLOUDS'); tx.noise_scale = 22; tx.noise_depth = 3; STM = mat('#ffffff', 1.0, emit=0.5)
for i in range(64):
    u = i/63; r = 34+58*u**0.8; p = T0+Vector((-420*u**1.25+rng.normal()*(12+26*u), 40*u+rng.normal()*14, H+8+95*u**0.72+rng.normal()*(5+16*u))); o = ball(p, r*(0.6+0.55*rng.random()), STM, 4); d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = 20; d.mid_level = 0.5; d.texture_coords = 'GLOBAL'
for i in range(46):  # trees
    x, y = rng.random()*900-420, 70+520*rng.random()
    if -72 < x < 225 and y < 95 or (Vector((x, y, 0))-T0).length < 125: continue
    h = 12+12*rng.random(); lathe([(1, 0.5), (3, h*0.3), (h, 0.05)], mat(('#2f8f8a', '#2a7f92', '#3aa08c')[i % 3], 0.9), 0, 360, 10, 'z', (x, y, 0), False)
# ---- evening light: cool from the left, a warm edge from the right, the inside lit by its own lamps
light('SUN', (-150, -190, 210), (0, 0, 40), 2.1, '#d8e8ff', 0.05); light('SUN', (300, 60, 120), (0, 0, 60), 1.5, '#ffdcb8', 0.06); light('AREA', (20, -190, 60), (20, 0, 40), 210000, '#cfe2ff', 130)
if __name__ == '__main__':
    import json, os; CAMS = json.loads(os.environ.get('CAMS', '[{}]'))
    def back(u, v):
        P_ = [(0, '#081c50'), (0.45, '#144a9c'), (0.8, '#3f96de'), (1, '#a8dcf6')]; k = np.clip(v/HZ, 0, 1); C = np.stack([np.interp(k, [p for p, _ in P_], [lin(h)[q] for _, h in P_]) for q in range(3)], -1); r = np.random.default_rng(3)
        for _ in range(130): x, y, a = r.random(), r.random()**1.6*HZ*0.55, 0.25+0.9*r.random()**3; C = C+(a*np.exp(-(((u-x)*1280)**2+((v-y)*720)**2)/(2*0.8**2)))[..., None]
        return C
    for k, c in enumerate(CAMS):
        o = cam(c.get('p', (-70, -235, 74)), c.get('to', (43, 0, 52)), c.get('lens', 34.5), c.get('roll', 0)); bpy.context.view_layer.update(); q = o.location; HZ = 1-world_to_camera_view(S, o, Vector((q.x+0.4e5, q.y+1e5, q.z))).y; o.data.clip_end = 20000
        shoot(out if len(CAMS) == 1 else out.replace('.png', f'-{k}.png'), back, bloom=0.42, thr=1.05, vig=0.42)
