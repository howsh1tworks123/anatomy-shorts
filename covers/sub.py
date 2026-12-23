"""How does a nuclear submarine work? One submarine cut open under water, the reactor glowing. No writing.
1 unit = 1 m. Bow at +x and nearest to us, the open side faces -y."""
import sys; from kit import *
out, smp, W = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 96, int(sys.argv[3]) if len(sys.argv) > 3 else 1280
reset(W, smp); rng = np.random.default_rng(7); R, T = 5.2, 0.34
HULL, IN, DECK, CUT, LINE = mat('#1b3a7c', 0.38, coat=0.35), mat('#c9dcea', 0.6), mat('#efe6c4', 0.6), mat(ORANGE, 0.5, emit=0.75), mat('#cfe3ee', 0.6, emit=0.12)
STEEL, PALE, BLUEM, ORM, DARK = mat('#d8dde0', 0.32, 0.55), mat('#f5ecc2', 0.5), mat('#3f78c4', 0.45), mat(ORANGE, 0.45), mat('#14264f', 0.5)
def r(x):  # radius of the outer hull at x
    if x > 21: return R*max(0, 1-((x-21)/11)**2.3)**0.5
    if x < -20: u = (-20-x)/20; return R-(R-1.15)*(3*u*u-2*u**3 if u < 1 else 1)
    return R
A0, A1, X0, X1 = 206, 468, -29.0, 28.2   # the kept part of the round runs from A0 to A1 degrees; the rest is open between X0 and X1
xs = [X0+(X1-X0)*i/80 for i in range(81)]
lathe([(x, r(x)) for x in xs], HULL, A0, A1, 72); lathe([(x, r(x)-T) for x in xs], IN, A0, A1, 72)
nose = [28.2+(32-28.2)*(1-math.cos(math.pi/2*i/16)) if 0 else 28.2+3.8*math.sin(math.pi/2*i/16) for i in range(17)]; lathe([(x, r(x)) for x in nose], HULL)
tail = [X0+(-40-X0)*i/24 for i in range(25)]; lathe([(x, r(x)) for x in tail], HULL)
def at(x, a, d=0): a = math.radians(a); q = r(x)+d; return Vector((x, q*math.cos(a), q*math.sin(a)))
for a in (A0, A1): mesh([at(x, a, 0.03) for x in xs]+[at(x, a, -T) for x in xs], [(i, i+1, 82+i, 81+i) for i in range(80)], CUT); tube([at(x, a, 0.02) for x in xs], 0.085, CUT, 8)
for x in (X0, X1): A = [A1-360+(A0-A1+360)*i/40 for i in range(41)]; mesh([at(x, a, 0.03) for a in A]+[at(x, a, -T) for a in A], [(i, i+1, 42+i, 41+i) for i in range(40)], CUT); tube([at(x, a, 0.02) for a in A], 0.085, CUT, 8)
for x in range(-36, 32, 4):  # thin pale lines on the hull, like the drawings
    A = [A0+(A1-A0)*i/48 for i in range(49)] if X0 < x < X1 else [360*i/64 for i in range(65)]; tube([at(x, a, 0.012) for a in A], 0.022, LINE, 5, False)
for a in (125, 150, 215, 240) : tube([at(x, a, 0.012) for x in (xs if a in (215, 240) else [28.4+3*i/20 for i in range(21)])], 0.02, LINE, 5, False)
def chord(z, x): q = r(x)-T; return math.sqrt(max(0.01, q*q-z*z))
def deck(x0, x1, z, front=None, m=DECK, th=0.16):
    n = 16; X = [x0+(x1-x0)*i/n for i in range(n+1)]; yf = [(-min(chord(z, x), front) if front is not None else -chord(z, x)) for x in X]; yb = [chord(z, x) for x in X]
    V = [(x, a, z) for x, a in zip(X, yf)]+[(x, b, z) for x, b in zip(X, yb)]+[(x, a, z-th) for x, a in zip(X, yf)]+[(x, b, z-th) for x, b in zip(X, yb)]; k = n+1
    mesh(V, [(i, i+1, k+i+1, k+i) for i in range(n)]+[(2*k+i, 2*k+i+1, 3*k+i+1, 3*k+i) for i in range(n)], m); mesh([V[i] for i in range(k)]+[V[2*k+i] for i in range(k)], [(i, i+1, k+i+1, k+i) for i in range(n)], CUT)
def wall(x, w=0.3, m=PALE, y0=-0.4):  # a bulkhead, cut off a little on our side of the middle
    q = r(x)-T; A = [math.degrees(math.asin(max(-1, min(1, 0))))]; pts = [(q*math.cos(math.radians(a)), q*math.sin(math.radians(a))) for a in np.linspace(-90, 90, 41)]; pts = [(y0, -math.sqrt(q*q-y0*y0))]+[p for p in pts]+[(y0, math.sqrt(q*q-y0*y0))]
    V = [(x-w/2, y, z) for y, z in pts]+[(x+w/2, y, z) for y, z in pts]; n = len(pts); mesh(V, [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+1, n+i+1, n+i) for i in range(n-1)], m); mesh([V[0], V[n-1], V[2*n-1], V[n]], [(0, 1, 2, 3)], CUT)
def lampstrip(x0, x1, y, z, p, col='#ffe9c4'): o = light('AREA', ((x0+x1)/2, y, z), ((x0+x1)/2, y, z-1), p, col, 1); o.data.shape = 'RECTANGLE'; o.data.size = x1-x0; o.data.size_y = 1.4; box(((x0+x1)/2, y+0.9, z+0.03), (x1-x0-0.6, 0.18, 0.06), mat('#fff3d6', 1, emit=6))
SKIN = [mat(c, 0.6) for c in ('#f0c8a0', '#8a5a3a', '#d8a47c')]
def person(x, y, z, face=0, pose='stand', shirt=ORM, k=1.15, sk=0):  # face: degrees, 0 looks along +x
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(face), 4, 'Z') @ Matrix.Scale(k, 4); g = lambda *q: M @ Vector(q); tr = DARK; s = SKIN[sk % 3]; sit = pose == 'sit'; h = 0.46 if sit else 0.86
    for e in (-1, 1):
        if sit: tube([g(0, e*0.1, h), g(0.42, e*0.12, h), g(0.44, e*0.12, 0.06)], 0.085*k, tr, 10)
        else: tube([g(0, e*0.1, h), g(0.02, e*0.12, 0.45), g(0, e*0.13, 0.06)], 0.085*k, tr, 10)
        box(g(0.48 if sit else 0.05, e*0.125, 0.04), (0.2*k, 0.1*k, 0.08*k), DARK)
        hand = g(0.46, e*0.17, h+0.28) if sit or (pose == 'point' and e > 0) else g(0.06, e*0.29, h+0.02)
        if pose == 'point' and e > 0: hand = g(0.6, e*0.2, h+0.52)
        tube([g(0, e*0.21, h+0.52), g(0.1 if sit else -0.02, e*0.29, h+0.26), hand], 0.055*k, shirt, 8); ball(hand, 0.06*k, s, 2)
    tube([g(0, 0, h-0.06), g(0, 0, h+0.3), g(0, 0, h+0.58)], lambda u: (0.17+0.05*u)*k, shirt, 14); ball(g(0, 0, h+0.57), 0.2*k, shirt, 2); tube([g(0, 0, h+0.6), g(0.02, 0, h+0.76)], 0.06*k, s, 8); ball(g(0.03, 0, h+0.86), 0.145*k, s, 3); ball(g(0.005, 0, h+0.9), 0.148*k, DARK, 3)
    if sit: box(g(-0.02, 0, h-0.12), (0.5*k, 0.5*k, 0.08*k), BLUEM, 0.02); box(g(-0.27, 0, h+0.2), (0.08*k, 0.48*k, 0.6*k), BLUEM, 0.02); tube([g(0, 0, 0.05), g(0, 0, h-0.12)], 0.05*k, STEEL, 8)
SCR = [mat('#8fe4ff', 1, emit=2.2), mat('#5fc4f4', 1, emit=1.8), mat('#ffb45c', 1, emit=2.2)]
# ---- bow: the sonar ball
wall(20.2, 0.4)
ball((24.9, -0.2, 0.2), 3.25, mat('#2b5cae', 0.35, coat=0.5), 4)
for i in range(230):  # hydrophones all over it
    z = 1-2*(i+0.5)/230; a = i*2.39996; q = math.sqrt(1-z*z); p = Vector((q*math.cos(a), q*math.sin(a), z)); c = Vector((24.9, -0.2, 0.2)); tube([c+p*3.2, c+p*3.42], 0.17, PALE, 10)
# ---- front: control room, bunks and mess, torpedoes
D3, D2, D1 = 1.75, -0.95, -3.3
deck(-2.2, 20.0, D3); deck(-2.2, 20.0, D2); deck(-2.2, 20.0, D1)
for x in (9.0,): wall(x, 0.2)
lampstrip(-1.5, 8.5, -0.8, 4.35, 260); lampstrip(9.5, 19.5, -0.8, 4.35, 300); lampstrip(-1.5, 8.5, -1.6, D3-0.24, 190); lampstrip(9.5, 19.5, -1.6, D3-0.24, 190); lampstrip(-1.5, 8.5, -1.8, D2-0.24, 170); lampstrip(9.5, 19.5, -1.8, D2-0.24, 170)
for i in range(5): box((10.6+i*2.0, 3.0, D3+1.45), (1.75, 0.12, 1.15), SCR[(0, 1, 0, 2, 1)[i]], 0.03); box((10.6+i*2.0, 2.3, D3+0.45), (1.8, 0.9, 0.9), BLUEM, 0.05); box((10.6+i*2.0, 2.0, D3+0.95), (1.3, 0.5, 0.08), SCR[(1, 0, 0, 1, 0)[i]])
for i, x in enumerate((10.6, 12.6, 14.6, 16.6, 18.6)): person(x, 0.9, D3, 90, 'sit', (ORM, PALE, ORM, PALE, ORM)[i], sk=i)
box((14.0, -1.7, D3+0.45), (3.0, 1.3, 0.9), DARK, 0.06); box((14.0, -1.7, D3+0.93), (2.7, 1.05, 0.06), SCR[0]); person(11.6, -1.6, D3, 0, 'point', PALE, sk=1); person(16.6, -1.8, D3, 180, 'stand', ORM, sk=2)
for i in range(4): box((-0.9+i*2.3, 3.0, D3+1.0), (1.9, 0.9, 1.9), (BLUEM, PALE, BLUEM, BLUEM)[i], 0.05); box((-0.9+i*2.3, 2.52, D3+1.35), (1.3, 0.06, 0.6), SCR[(1, 2, 0, 1)[i]])
person(1.2, 0.4, D3, 90, 'stand', ORM, sk=0); person(5.4, 0.2, D3, 150, 'stand', PALE, sk=2)
for bx in (10.6, 13.6, 16.6):  # bunks, three high
    for j in range(3): z = D2+0.35+j*0.72; box((bx+0.2, 1.9, z), (2.35, 1.5, 0.1), PALE, 0.02); box((bx+0.2, 1.9, z+0.14), (2.2, 1.3, 0.18), mat('#9fc6e4', 0.8), 0.05); box((bx-0.62, 1.9, z+0.27), (0.42, 0.9, 0.14), mat('#ffffff', 0.8), 0.05); (rng.random() < 0.75) and (box((bx+0.55, 1.75, z+0.33), (1.4, 0.72, 0.28), ORM, 0.12), ball((bx-0.52, 1.75, z+0.45), 0.16, SKIN[j], 3))
    for e in (-1.05, 1.45): tube([(bx+e, 1.15, D2), (bx+e, 1.15, D2+2.3)], 0.045, STEEL, 8)
box((3.6, 0.3, D2+0.72), (5.6, 1.2, 0.1), PALE, 0.04); [tube([(x, 0.3, D2), (x, 0.3, D2+0.7)], 0.08, STEEL, 8) for x in (1.6, 5.6)]
for i, x in enumerate((1.5, 3.2, 4.9, 6.2)): person(x, 1.45, D2, -90, 'sit', (PALE, ORM, PALE, ORM)[i], sk=i); box((x, 0.55, D2+0.8), (0.4, 0.3, 0.05), ORM if i % 2 else SCR[0])
def torp(x0, y, z, L=6.6, q=0.42):
    lathe([(x0, 0.02), (x0+0.1, 0.16), (x0+0.7, q*0.8), (x0+1.2, q), (x0+L-0.7, q)], mat('#f0ead2', 0.3, 0.1, coat=0.5), at=(0, y, z), n=28); lathe([(x0+L-0.7, q), (x0+L-0.35, q*0.9), (x0+L-0.12, q*0.62), (x0+L, 0.02)], mat(ORANGE, 0.3, coat=0.5), at=(0, y, z), n=28); lathe([(x0+1.9, q+0.012), (x0+2.3, q+0.012)], ORM, at=(0, y, z), n=28)
for j, z in enumerate((D1+0.62, D1+1.62)):
    for y in (-1.75, -0.5, 0.75): torp(11.6, y, z)
    for x in (12.9, 16.6): box((x, -0.5, z-0.47), (0.28, 3.6, 0.12), STEEL, 0.02)
for y in (-1.75, -0.5, 0.75):
    for z in (D1+0.62, D1+1.62): lathe([(18.7, 0.5), (18.8, 0.62), (19.2, 0.62), (19.3, 0.52), (20.1, 0.52)], STEEL, at=(0, y, z), n=28)
person(10.2, -1.5, D1, 0, 'point', ORM, sk=1)
for i in range(6): box((-1.2+i*1.7, 1.2, D1+0.85), (1.35, 1.6, 1.7), (BLUEM, PALE)[i % 3 == 1], 0.05); [box((-1.2+i*1.7, 0.37, D1+0.4+k*0.42), (1.0, 0.05, 0.1), SCR[(i+k) % 3]) for k in range(3)]
person(6.9, -1.2, D1, 180, 'stand', PALE, sk=0)
# ---- the reactor room
wall(-2.6, 0.7, mat('#e7dcb4', 0.6), -0.9); wall(-11.6, 0.7, mat('#e7dcb4', 0.6), -0.9); deck(-11.2, -3.0, -4.0)
cx, cy = -6.4, -0.9; ax = 'z'
def vlathe(prof, m, a0=0, a1=360, at_=(cx, cy), n=56): return lathe([(z, q) for z, q in prof], m, a0, a1, n, 'z', (at_[0], at_[1], 0))
VS = [(-3.8, 0.1), (-3.7, 1.0), (-3.2, 1.65), (-2.4, 1.85), (1.4, 1.85), (1.4, 2.12), (1.9, 2.12), (1.9, 1.85), (2.6, 1.5), (3.05, 0.8), (3.15, 0.05)]
vlathe(VS, mat('#dfe5e8', 0.3, 0.5), -35, 215); vlathe([(z, max(0.02, q-0.24)) for z, q in VS if not (z > 1.3 and z < 1.95)], mat('#ff9a4a', 0.7), -35, 215)
for a in (-35, 215): a_ = math.radians(a); d = Vector((math.cos(a_), math.sin(a_), 0)); P = [Vector((cx, cy, z))+d*q for z, q in VS]; Q = [Vector((cx, cy, z))+d*max(0.02, q-0.24) for z, q in VS]; n = len(P); mesh(P+Q, [(i, i+1, n+i+1, n+i) for i in range(n-1)], CUT); tube(P, 0.05, CUT, 8)
HOTR = mat('#ffb046', 1, emit=9)
for i in range(-3, 4):
    for j in range(-3, 4):
        if i*i+j*j <= 10: box((cx+i*0.38, cy+j*0.38, -1.15), (0.27, 0.27, 3.0), HOTR)
for i in range(-1, 2): tube([(cx+i*0.7, cy-0.1, 0.2), (cx+i*0.7, cy-0.1, 4.2)], 0.09, STEEL, 10)
light('POINT', (cx, cy-2.6, -1.0), (0, 0, 0), 520, '#ff8a34', 0.8); light('POINT', (cx+1.5, cy-2.2, 2.6), (0, 0, 0), 160, '#ffc890', 0.6)
for sx in (-3.35, 2.75):  # a steam generator on each side
    vlathe([(-3.4, 0.05), (-3.3, 0.55), (-2.9, 0.78), (0.8, 0.78), (1.4, 1.02), (3.0, 1.02), (3.5, 0.6), (3.6, 0.05)], mat('#cfe0ea', 0.3, 0.4), at_=(cx+sx, cy+1.2), n=36)
    tube([(cx+(1.7 if sx > 0 else -1.7), cy+0.2, 0.75), (cx+sx*0.8, cy+0.5, 0.75), (cx+sx*0.8, cy+0.7, -2.4), (cx+sx, cy+1.0, -2.6)], 0.27, mat('#ff6a26', 0.4, emit=0.55), 14); tube([(cx+(1.7 if sx > 0 else -1.7), cy+0.6, 0.0), (cx+sx*0.62, cy+1.3, -0.4), (cx+sx*0.62, cy+1.3, -3.0), (cx+sx, cy+1.3, -3.1)], 0.25, mat('#58b4ee', 0.4, emit=0.15), 14)
# ---- the engine room: steam turns two turbines, the gear turns the shaft
deck(-27.5, -12.0, -2.35); lampstrip(-19.5, -12.5, -1.2, 4.3, 330); lampstrip(-26.5, -20, -1.0, 3.6, 200)
def turbine(x0, x1, q0, q1, y, z):
    n = 7
    for i in range(n):
        x = x0+(x1-x0)*(i+0.5)/n; q = q0+(q1-q0)*(i+0.5)/n; lathe([(x-0.09, 0.3), (x-0.09, q*0.62), (x+0.09, q*0.62), (x+0.09, 0.3)], STEEL, at=(0, y, z), n=40)
        for k in range(26): a = TAU*k/26+i*0.2; d = Vector((0, math.cos(a), math.sin(a))); t = Vector((0, -math.sin(a), math.cos(a))); c = Vector((x, y, z)); s = Vector((0.13, 0, 0))+t*0.07; mesh([c+d*q*0.6-s, c+d*q*0.6+s, c+d*q+s*1.2, c+d*q-s*1.2], [(0, 1, 2, 3)], PALE if i % 2 else ORM)
    P = [(x0-0.2, q0+0.02), (x0-0.2, q0+0.22), (x1+0.2, q1+0.22), (x1+0.2, q1+0.02)]; lathe(P, mat('#dfe5e8', 0.3, 0.45), -60, 120, at=(0, y, z), n=40); lathe([(x0-0.2, q0+0.03), (x1+0.2, q1+0.03)], IN, -60, 120, at=(0, y, z), n=40)
    for a in (-60, 120): d = Vector((0, math.cos(math.radians(a)), math.sin(math.radians(a)))); c = Vector((0, y, z)); mesh([c+Vector((x, 0, 0))+d*q for x, q in P], [(0, 1, 2, 3)], CUT); tube([c+Vector((x0-0.2, 0, 0))+d*(q0+0.22), c+Vector((x1+0.2, 0, 0))+d*(q1+0.22)], 0.05, CUT, 8)
turbine(-13.0, -17.6, 1.1, 1.85, -0.9, 0.2); tube([(-39.8, -0.0, 0.0), (-24.0, 0, 0)], 0.34, STEEL, 20); tube([(-24, -0.4, 0.0), (-12.4, -0.9, 0.2)], 0.3, STEEL, 20)
lathe([(-18.5, 0.3), (-18.5, 1.5), (-20.6, 1.5), (-20.6, 0.3)], BLUEM, at=(0, -0.75, 0.1), n=40); [lathe([(x, 1.55), (x-0.12, 1.55)], STEEL, at=(0, -0.75, 0.1), n=40) for x in (-18.8, -19.4, -20.0)]
for x, q, nt, m in ((-22.0, 2.15, 44, ORM), (-22.7, 2.15, 44, PALE)):
    lathe([(x, 0.3), (x, q), (x-0.5, q), (x-0.5, 0.3)], m, at=(0, -0.35, 0.0), n=60)
    for k in range(nt): a = TAU*k/nt; box((0, 0, 0), (0.5, 0.15, 0.16), m).matrix_world = Matrix.Translation((x-0.25, -0.35+(q+0.05)*math.cos(a), (q+0.05)*math.sin(a))) @ Matrix.Rotation(a, 4, 'X')
tube([(-11.2, 1.2, 3.0), (-13.0, 1.0, 3.3), (-14.0, 0.0, 3.1), (-14.0, -0.7, 1.4)], 0.3, mat('#fff0d8', 0.45), 14); tube([(-11.2, 2.4, 3.2), (-21, 2.4, 3.2), (-22.5, 2.4, 2.0)], 0.22, mat('#ff8a3c', 0.45), 12)
person(-16.2, -3.05, -2.35, 90, 'point', ORM, sk=2); person(-24.8, -1.9, -2.35, 60, 'stand', PALE, sk=0)
# ---- sail, masts, planes, tail fins, the ring around the propeller
def foil(c, L, th, n=20): return [(c[0]+L*(0.5-u), c[1]+s*th*2.6*(0.2969*math.sqrt(u)-0.126*u-0.3516*u*u+0.2843*u**3-0.1036*u**4)) for s, U in ((1, np.linspace(0, 1, n)), (-1, np.linspace(1, 0, n)[1:-1])) for u in U]
def loft(P0, P1, m, cap=True): n = len(P0); return mesh(P0+P1, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n, 2*n)), tuple(range(n-1, -1, -1))], m)
B, Tp = foil((12.6, 0), 9.2, 2.3), foil((12.3, 0), 8.0, 1.9); s = loft([Vector((x, y, 4.6)) for x, y in B], [Vector((x, y, 10.0)) for x, y in Tp], HULL); bev(s, 0.12, 3); tube([Vector((x, y*1.004, 10.0)) for x, y in Tp]+[Vector((*Tp[0], 10.0))], 0.035, LINE, 6); tube([Vector((x, y*1.01, 7.2)) for x, y in [((a[0]+b[0])/2, (a[1]+b[1])/2) for a, b in zip(B, Tp)]], 0.022, LINE, 5)
for x, h, q in ((13.6, 14.2, 0.2), (12.2, 13.0, 0.26), (11.0, 15.0, 0.15)): tube([(x, 0, 9.8), (x, 0, h)], q, STEEL, 16); box((x, 0, h), (q*2.8, q*2.2, 0.7), DARK, 0.06)
def fin(p, d, L0, L1, h, th=0.5): d = Vector(d); u = Vector((1, 0, 0)); v = d.cross(u); p = Vector(p); f0, f1 = foil((0, 0), L0, th), foil((-0.5, 0), L1, th*0.6); return bev(loft([p+u*a+v*b for a, b in f0], [p+d*h+u*a+v*b for a, b in f1], HULL), 0.05)
for d in ((0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)): fin((-33.2, 0, 0), d, 4.2, 2.8, 6.0); D = Vector(d)*6.0; tube([Vector((-33.2-0.5+1.4, 0, 0))+D, Vector((-33.2-0.5-1.4, 0, 0))+D], 0.04, LINE, 6)
for e in (-1, 1): fin((18.2, e*4.9, 1.2), (0, e, 0), 2.6, 1.8, 3.0, 0.35)
RG = [(-39.0, 2.55), (-41.9, 2.2), (-41.9, 2.05), (-39.0, 2.35)]; lathe(RG+[RG[0]], HULL, n=72); [tube([(x, q*math.cos(TAU*k/72), q*math.sin(TAU*k/72)) for k in range(73)], 0.05, LINE, 6, False) for x, q in ((-39.0, 2.45), (-41.9, 2.12))]
lathe([(-40, 1.15), (-41.4, 0.8), (-42.4, 0.05)], HULL, n=40)
for k in range(9): a = TAU*k/9; d = Vector((0, math.cos(a), math.sin(a))); t = Vector((0, -math.sin(a), math.cos(a))); mesh([Vector((-40.3, 0, 0))+d*q+t*(0.45*(w-0.5)+0.35*(q-1))+Vector((0.8*(w-0.5), 0, 0)) for q in (0.9, 1.4, 2.05) for w in (0, 0.5, 1)], [(0, 1, 4, 3), (1, 2, 5, 4), (3, 4, 7, 6), (4, 5, 8, 7)], mat('#f0b070', 0.3, 0.7), True)
for i in range(150): u = rng.random(); ball((-41.5-16*u, rng.normal()*(0.9+1.6*u), rng.normal()*(0.9+1.5*u)+1.5*u*u), 0.05+0.16*rng.random()**2, mat('#e8f6fc', 0.2, emit=0.35), 2)
# ---- light: daylight from the surface, cool light from behind along the edges, a soft front light
light('AREA', (6, 14, 40), (0, 0, 0), 26000, '#bfe4ff', 26); light('AREA', (-30, 42, 16), (-4, 0, 2), 15000, '#59b0ff', 18); light('AREA', (46, -36, 6), (12, 0, 0), 7000, '#7db4ec', 16); light('AREA', (-20, -40, 4), (-20, 0, 0), 4200, '#6ea4e0', 16)
if __name__ == '__main__':
    import json, os; c = json.loads(os.environ.get('CAM', '{}')); cam(c.get('p', (43, -46, 13)), c.get('to', (-1.5, 0, 0.2)), c.get('lens', 41), c.get('roll', 0))
    base = sky('#2f9ad6', '#1250a4', '#06163e', 0.62, -0.1, '#8fdcff', 0.6, 0.55)
    def back(u, v):  # daylight falling in shafts
        C = base(u, v); a = np.arctan2(u-0.66, (v+0.55)*0.5625); s = sum(k*np.clip(np.sin(a*f+p), 0, 1)**3 for f, p, k in ((23, 0.4, 0.5), (41, 1.9, 0.35), (67, 4.0, 0.22))); return C*(1+(s*np.clip(1.05-v, 0, 1)*0.75)[..., None])
    shoot(out, back, bloom=0.42, thr=1.15, vig=0.5)
