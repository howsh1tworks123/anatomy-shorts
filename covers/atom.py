"""How does a nuclear power plant work? One atom splitting, nothing else."""
import sys; from kit import *
out, smp, W = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 96, int(sys.argv[3]) if len(sys.argv) > 3 else 1280
reset(W, smp); rng = np.random.default_rng(4)
def pack(n, R, stretch, seed):  # balls packed against each other inside an egg that points at the break
    g = np.random.default_rng(seed); P = g.normal(size=(n, 3)); P *= (g.random((n, 1))**(1/3)*R)/np.linalg.norm(P, axis=1, keepdims=True)
    for it in range(500):
        d = P[:, None]-P[None]; l = np.linalg.norm(d, axis=2)+1e-9; push = np.clip(1.92-l, 0, None); np.fill_diagonal(push, 0); P += 0.32*(d/l[..., None]*push[..., None]).sum(1)-0.012*P*[0.75, 1, 1]
    return P
P1, P2 = mat(ORANGE, 0.28, coat=0.6), mat('#ffe9b8', 0.3, coat=0.6)
for sgn, n, R, at, sd in ((-1, 78, 4.4, (-6.6, 0, -1.1), 3), (1, 96, 4.9, (6.9, 0.2, 1.2), 8)):
    Q = pack(n, R, 1, sd); Q[:, 0] += sgn*0; near = -sgn*Q[:, 0]; Q[:, 0] += -sgn*0.05*np.clip(near, 0, None)**2; Q[:, 1:] *= (1-0.035*np.clip(near, 0, None))[:, None]
    c = rng.permutation(n) < n*0.42
    for i, q in enumerate(Q): ball(Vector(q)+Vector(at), 1.0, P1 if c[i] else P2, 4)
# the break: a white-hot heart, a ring of light, neutrons and shards thrown out
ball((0.1, 0, 0), 0.85, mat('#fff1cf', 1, emit=14)); light('POINT', (0.1, -1.2, 0), (0, 0, 0), 1500, '#ff8a34', 0.9); light('POINT', (0.1, 2.5, 0), (0, 0, 0), 1500, '#ff7420', 1.2)
N = mat('#fffdf0', 0.25, coat=0.6, emit=0.35)
for p, r in (((-2.3, -4.0, 4.9), 0.98), ((2.7, -4.4, -4.5), 0.98), ((-3.2, -7.5, -3.1), 0.9)):
    ball(p, r, N, 4); d = Vector(p); _, e1, e2 = frame(d)
    for k in range(9):  # streaks of light behind each neutron
        o = e1*(math.cos(k*2.4)*0.62*(k/9)**0.5)+e2*(math.sin(k*2.4)*0.62*(k/9)**0.5); l = 0.35+0.4*rng.random(); tube([d*(0.9-l)+o*0.5, d*0.9+o], lambda q: 0.01+0.05*q, mat('#ffb050', 1, emit=3.2), 6)
for i in range(46):
    a, e = rng.random()*TAU, rng.normal()*0.35; d = Vector((0.22*rng.normal(), -math.cos(a)*0.8, math.sin(a))).normalized(); r0 = 2.6+5.5*rng.random(); l = 0.5+1.7*rng.random(); tube([d*r0, d*(r0+l)], lambda k: 0.012+0.05*(1-abs(2*k-1)), mat('#ffb050', 1, emit=5), 6)
for R, w, e in ((5.4, 0.075, 7), (3.3, 0.045, 4)):  # the ring of light opens towards us
    M = Matrix.Rotation(math.radians(38), 3, 'Z') @ Matrix.Rotation(math.radians(8), 3, 'Y'); tube([M @ Vector((0, R*math.cos(TAU*k/90), R*math.sin(TAU*k/90))) for k in range(91)], w, mat('#ffa040', 1, emit=e*0.6), 8, False)
light('AREA', (-9, -13, 14), (0, 0, 0), 5200, '#fff4e4', 9); light('AREA', (12, -16, 3), (4, 0, 0), 1500, '#cfe2ff', 8); light('AREA', (15, 8, 7), (3, 0, 0), 2600, '#4d8dff', 8); light('AREA', (-15, 8, -6), (-3, 0, 0), 2200, '#3f7dff', 8)
cam((1.4, -25, 1.4), (0.2, 0, 0.05), 36.5, roll=-3)
shoot(out, sky('#0a2160', '#1a4ba6', '#081a4a', 0.5, 0.5, '#2f86ee', 0.45, 0.55, 0.03, '#ff7a24', 0.17, 0.9), bloom=0.5, thr=1.1, vig=0.55)
