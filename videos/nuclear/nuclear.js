// Nuclear power plants, part 1 (splitting the atom): blueprint drawings that are always moving. Browser (window.Nuc).
// Every view is a pure function of the time t, the event times in window.EV (story file: which spoken word sets off
// which action) and the eased state o, so every render is identical.
//  N  the nucleus: 236 real nucleons (92 protons, orange; 144 neutrons, cream, the last one flies in). It wobbles,
//     stretches and snaps into Kr-92 + Ba-141 + 3 neutrons. o.sep sorts protons from neutrons, o.push, o.glue: forces
//  A  the atom, electrons in seven shells     D  football stadium and pea (cm)     B  balance scale
//  H  fragments slamming through the fuel's crystal     C  one carbon atom burned / one nucleus split
//  E  a fuel pellet and a tonne of coal (cm)     R  chain reaction     M  fast neutrons missing; target size
//  W  neutrons slowed in water     T  steady chain     K  core, control rods     X  fuel / weapons uranium     V  boiler
(function (root) {
const Pl = root.Plane, Pr = root.Press, St = root.Start;
const { kit, camera, ST, PAL, mix, range, clamp, f, deg, fillFor, norm, cross, add, scl, sub, dot, cone, lerp } = Pl.lib;
const { solids } = Pr, { faceText, ringAt } = St;
const DARK = mix(PAL.ground, '#000000', 0.35), WATER = mix(PAL.ground, PAL.dim, 0.3);
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), TAU = 2 * Math.PI;
const EV = k => { const v = (root.EV || {})[k]; return v === undefined ? 1e9 : v; };
const h1 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };           // hash 0..1
const hv = n => [h1(n) * 2 - 1, h1(n + 0.37) * 2 - 1, h1(n + 0.71) * 2 - 1];
const mod = (a, b) => ((a % b) + b) % b;
const VE = 'vector-effect="non-scaling-stroke"';
const sc = (col, w, op = 1) => `stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${w}" ${VE} stroke-linecap="round" stroke-linejoin="round" fill="none"`;
// painter's list
const paint = L => L.sort((a, b) => a.d - b.d).map(q => q.s).join('');

function tools(C) {
  const K = kit(C), S = solids(K, C);
  const ball = (p, r, g, op = 1) => { const q = K.P ? K.P(p) : C.P(p); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="url(#${g})"${op < 1 ? ` opacity="${f(op)}"` : ''} stroke="#132c5c" stroke-width="1" ${VE}/>`; };
  const glow = (p, r, op = 1, g = 'arcG') => { if (op < 0.01 || r <= 0) return ''; const q = C.P(p); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="url(#${g})" opacity="${f(op)}"/>`; };
  const seg = (a, b, col, w, op = 1) => op < 0.01 ? '' : K.line([a, b], sc(col, w, op));
  // a neutron with a tapering trail along its direction of travel
  const neutron = (p, dir, len, r = 1, op = 1, col = PAL.line) => { let s = ''; for (let i = 5; i > 0; i--) s += seg(add(p, scl(dir, -len * i / 5)), add(p, scl(dir, -len * (i - 1) / 5)), col, 1.5 + (5 - i) * 1.1, op * (0.12 + 0.15 * (5 - i)));
    return s + glow(p, r * 2.6, 0.55 * op) + ball(p, r, 'bN', op); };
  const ring = (c, ax, r, col, w, op) => op < 0.01 || r <= 0 ? '' : K.poly(ringAt(c, ax, r, 56), 'none', sc(col, w, op).replace('fill="none"', ''));
  // the flash of a split: core, two shock rings, sparks. u: seconds since the split; k: size
  const flash = (c, u, k = 1, ax = [1, 0, 0], life = 0.9) => { if (u < 0 || u > life) return ''; const v = u / life, e = 1 - Math.pow(1 - v, 3);
    let s = glow(c, k * (5 + 17 * e), Math.pow(1 - v, 1.5)) + ring(c, ax, k * 20 * e, PAL.lit, 4, (1 - v) * 0.9) + ring(c, ax, k * 13 * e, PAL.line, 2.5, (1 - v) * 0.8);
    for (let i = 0; i < 18; i++) { const d = norm(hv(i * 3.1 + 7)), r0 = k * (3 + 20 * e * (0.5 + h1(i))), r1 = r0 + k * 3.4 * (1 - v); s += seg(add(c, scl(d, r0)), add(c, scl(d, r1)), i % 3 ? PAL.lit : PAL.line, 2.6, 1 - v); }
    return s; };
  return Object.assign({}, K, { P: C.P, K, S, C, ball, glow, seg, neutron, ring, flash });
}

// ==== nucleons ========================================================================================================
function relax(P, it = 220) { const n = P.length; P = P.map(p => p.slice());
  for (let k = 0; k < it; k++) { const pull = 0.03;
    for (let i = 0; i < n; i++) { const L = Math.hypot(...P[i]) || 1; for (let j = 0; j < 3; j++) P[i][j] -= P[i][j] / L * pull * Math.min(1, L); }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = sub(P[i], P[j]), l = Math.hypot(...d) || 1e-3; if (l < 1.86) { const q = (1.86 - l) / l / 2; for (let a = 0; a < 3; a++) { P[i][a] += d[a] * q; P[j][a] -= d[a] * q; } } } }
  return P; }
const NUC = (() => {
  const P = relax(Array.from({ length: 236 }, (_, i) => scl(norm(hv(i + 1)), 7.4 * Math.cbrt(h1(i + 0.13)))));
  const idx = P.map((_, i) => i).sort((a, b) => P[a][0] - P[b][0]), grp = [];                                     // -1 light, 0 loose neutron, 1 heavy
  idx.forEach((i, k) => { grp[i] = k < 92 ? -1 : k < 95 ? 0 : 1; });
  // the one that flies in: a heavy-side neutron on the side the neutron comes from
  const T = P.map(() => 'n'); const pick = (g, n) => { const q = idx.filter(i => grp[i] === g).sort((a, b) => h1(a * 7.7) - h1(b * 7.7)); q.slice(0, n).forEach(i => { T[i] = 'p'; }); }; pick(-1, 36); pick(1, 56);
  const IN = norm([-0.8, -0.55, 0.12]);
  const last = idx.filter(i => T[i] === 'n' && grp[i] !== 0).sort((a, b) => dot(P[b], IN) - dot(P[a], IN))[0];
  const cluster = test => { const I = P.map((_, i) => i).filter(test), c = scl(I.reduce((s, i) => add(s, P[i]), [0, 0, 0]), 1 / I.length), Q = relax(I.map(i => sub(P[i], c)), 260), M = {}; I.forEach((i, k) => { M[i] = Q[k]; }); return M; };
  return { P, grp, T, IN, last, L: cluster(i => grp[i] === -1), H: cluster(i => grp[i] === 1), PR: cluster(i => T[i] === 'p'), NE: cluster(i => T[i] === 'n') };
})();
const FREE = [norm([0.25, -0.75, 0.6]), norm([-0.35, 0.5, 0.8]), norm([0.1, -0.7, -0.62])];
// a small nucleus as a flat sprite: the front-facing nucleons, drawn once per camera
const sprite = (X, r, types) => { const n = 60, P = []; for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - z * z); P.push([q * Math.cos(a) * r * 0.8, q * Math.sin(a) * r * 0.8, z * r * 0.8]); }
  const o = X.P([0, 0, 0]); return paint(P.map((p, i) => ({ d: X.C.D(p), s: X.ball(p, r * 0.27, types(i)) }))); };
const at2 = (X, p, s, k = 1, op = 1) => { const q = X.P(p); return `<g transform="translate(${f(q[0])} ${f(q[1])})${k !== 1 ? ` scale(${k.toFixed(3)})` : ''}"${op < 1 ? ` opacity="${f(op)}"` : ''}>${s}</g>`; };
const Umix = i => h1(i * 1.7) < 0.4 ? 'bP' : 'bN', U8mix = i => h1(i * 1.7) < 0.4 ? 'bB' : 'bG';

// The splitting drop. Two round drops at distance d (in units of their radius), melted together by k, scaled so the
// volume never changes, cut so 92 of 233 parts end on the light side. d = 0 is a ball; it grows into a pear, a
// dumbbell and, at d = DS, a neck of zero width. After that the same formula gives two drops pulling back their tips.
const DS = 2.5, KS = 0.81, R0 = 7.35, FL = 93.5 / 236;
const RANK = (() => { const I = NUC.P.map((_, i) => i).sort((a, b) => NUC.P[a][0] - NUC.P[b][0]), M = []; I.forEach((i, k) => { const p = NUC.P[i]; M[i] = { q: (k + 0.5) / 236, rho: Math.min(1, Math.hypot(p[1], p[2]) / Math.sqrt(Math.max(4, R0 * R0 - p[0] * p[0]))), a: Math.atan2(p[2], p[1]) }; }); return M; })();
const dropShape = (() => { let key = '', val = null; return (d, k) => { const id = d.toFixed(5) + '/' + k.toFixed(5); if (id === key) return val;
  const NG = 90, build = s => { const xs = d > 0.02 ? clamp(s / (2 * d), -d / 2 - 1.6, d / 2 + 1.6) : 0, half = sg => { const c = sg * d / 2, w = 1.9, x0 = sg < 0 ? c - w : Math.max(xs, c - w - 0.6), x1 = sg < 0 ? Math.min(xs, c + w + 0.6) : c + w, X = [], R = [], V = [0]; let mx = 0;
      for (let i = 0; i <= NG; i++) { const x = x0 + (x1 - x0) * i / NG, a = 1 + s / 2 - (x + d / 2) ** 2, b = 1 - s / 2 - (x - d / 2) ** 2, m = Math.max(a, b), r2 = Math.max(0, m + k * Math.log(1 + Math.exp(-Math.abs(a - b) / k))); X.push(x); R.push(r2); if (i) { const dv = (R[i - 1] + r2) / 2 * (x1 - x0) / NG; V.push(V[i - 1] + dv); mx += dv * (x + X[i - 1]) / 2; } }
      return { X, R, V, v: V[NG], mx }; }; return [half(-1), half(1)]; };
  let lo = -3, hi = 3, H; if (d < 0.05) H = build(0); else for (let i = 0; i < 26; i++) { const s = (lo + hi) / 2; H = build(s); if (H[0].v / (H[0].v + H[1].v) < FL) lo = s; else hi = s; }
  const V = H[0].v + H[1].v, sc = Math.cbrt(4 / 3 * R0 ** 3 / V), cm = (H[0].mx + H[1].mx) / V;
  // the place of volume share q (0..1 from the light end): [x, radius there]
  const at = q => { let h, v; if (d < 0.05) { v = q * V; h = v < H[0].v ? H[0] : H[1]; if (h === H[1]) v -= H[0].v; } else if (q < FL) { h = H[0]; v = q / FL * h.v; } else { h = H[1]; v = (q - FL) / (1 - FL) * h.v; }
    let a = 0, b = NG; while (b - a > 1) { const m = (a + b) >> 1; if (h.V[m] <= v) a = m; else b = m; } const w = h.V[b] > h.V[a] ? (v - h.V[a]) / (h.V[b] - h.V[a]) : 0; return [(h.X[a] + (h.X[b] - h.X[a]) * w - cm) * sc, Math.sqrt(Math.max(0, h.R[a] + (h.R[b] - h.R[a]) * w)) * sc]; };
  key = id; return (val = { at, sc, cL: (H[0].mx / H[0].v - cm) * sc, cH: (H[1].mx / H[1].v - cm) * sc }); }; })();
// push overlapping nucleons apart, a few passes (a smooth function of where they start, so nothing jumps)
const unstick = (Q, n) => { const M = Q.length, m2 = 1.8 * 1.8; for (let k = 0; k < n; k++) for (let i = 0; i < M; i++) { const a = Q[i]; for (let j = i + 1; j < M; j++) { const b = Q[j], x = a[0] - b[0]; if (x > 1.8 || x < -1.8) continue; const y = a[1] - b[1], z = a[2] - b[2], l2 = x * x + y * y + z * z; if (l2 >= m2 || l2 < 1e-6) continue; const l = Math.sqrt(l2), q = (1.8 - l) / l * 0.35; a[0] += x * q; a[1] += y * q; a[2] += z * q; b[0] -= x * q; b[1] -= y * q; b[2] -= z * q; } } return Q; };

// one splitting nucleus. ev: {go: neutron appears, hit, split}; dt after the split it all flies apart at speed v
function nucleus(X, t, ev, o = {}) {
  const L = [], { hit, split, go } = ev, T0 = split - hit, v = clamp((t - hit) / T0), u = t - split, sep = o.sep || 0, vs = o.v || 24;
  // the ball breathes, the hit sets it wobbling, then the wobble turns into a stretch that never turns back
  const calm = 0.02 + 0.03 * (o.push || 0), SC = 5.9, wv = Math.min(9, 7 / T0 + 3);
  const Ts = Math.min(T0 * 0.8, 1.5), w = clamp((t - (split - Ts)) / Ts), PW = 1.6, v0 = PW * DS / Ts, v1 = vs / SC, tau = 0.3;
  const d = u <= 0 ? DS * Math.pow(w, PW) : DS + (v0 - v1) * tau * (1 - Math.exp(-u / tau)) + v1 * u, k = u <= 0 ? KS : 0.04 + (KS - 0.04) * Math.exp(-u / 0.16);
  const SH = dropShape(d, k), e = t > hit ? 0.17 * sm((t - hit) / 0.25) * Math.sin((t - hit) * wv) * (1 - sm(w * 1.5)) + calm * Math.sin(t * 3.1) * (1 - sm((t - hit) / 0.3)) : calm * Math.sin(t * 3.1);
  const ring2 = u > 0 ? -0.2 * Math.sin(u * 8.5) * Math.exp(-u * 1.5) : 0, hot = u > 0 ? Math.exp(-u * 0.9) : 0;
  const cL = [SH.cL, 0, 0], cH = [SH.cH, 0, 0], jit = 0.045 + 0.05 * (o.push || 0) + 0.03 * hot;
  const place = i => { const m = RANK[i], g = NUC.grp[i]; let [x, r] = SH.at(m.q), ex = e, cx = 0; if (u > 0) { ex = ring2; cx = m.q < FL ? SH.cL : SH.cH; }
    return [cx + (x - cx) * (1 + ex), r * m.rho * Math.cos(m.a) / Math.sqrt(1 + ex), r * m.rho * Math.sin(m.a) / Math.sqrt(1 + ex)]; };
  const BASE = NUC.P.map((_, i) => place(i)); if (d > 0.3) { const n = Math.min(1, (d - 0.3) / 0.7), Q = unstick(BASE.map(p => p.slice()), 5); BASE.forEach((p, i) => { for (let a = 0; a < 3; a++) p[a] += (Q[i][a] - p[a]) * n; }); }
  const pos = i => { const j = scl([Math.sin(t * 8 + i * 1.9), Math.sin(t * 9 + i * 2.7), Math.sin(t * 7 + i * 3.3)], jit); let q = BASE[i];
    if (sep > 0) { const pr = NUC.T[i] === 'p', F = pr ? NUC.PR[i] : NUC.NE[i]; q = add(scl(q, 1 - sep), scl(add(F, [pr ? -9.5 : 9.5, 0, 0]), sep)); q[2] += Math.sin(sep * Math.PI) * 4 * h1(i); }
    return add(q, j); };
  const loose = []; let free = 0;
  for (let i = 0; i < 236; i++) { const isIn = i === NUC.last; if (isIn && t < hit) continue;
    if (NUC.grp[i] === 0 && u > 0) { loose.push(free++); continue; }
    let q = pos(i); if (isIn) q = add(scl(add(scl(NUC.IN, 7.6), [0, 0, 0]), 1 - sm((t - hit) / 0.3)), scl(q, sm((t - hit) / 0.3)));
    const T = NUC.T[i]; let g = T === 'p' ? 'bP' : 'bN'; if (o.dimN && T === 'n') g = 'bG'; if (o.dimP && T === 'p') g = 'bG';
    L.push({ d: X.C.D(q), s: X.ball(q, 1, g), q, i }); }
  L.sort((a, b) => a.d - b.d);
  let s = X.glow([0, 0, 0], 17 + Math.sin(t * 2), 0.16 * (u > 0 ? 0 : 1), 'arcG');
  if (u > 0) for (const c of [cL, cH]) for (let k = 1; k < 7; k++) s += X.glow(add(c, [-Math.sign(c[0]) * k * 2.6, 0, 0]), 5.5 - k * 0.5, hot * 0.28 * (1 - k / 7));
  if (u > 0) for (const [c, r] of [[cL, 5], [cH, 6]]) for (let k = 0; k < 9; k++) { const sg = -Math.sign(c[0]), a = k * 2.4, y = r * 0.9 * Math.sqrt((k + 0.5) / 9), len = Math.min(Math.abs(c[0]) * 1.1, 9 + 9 * h1(k + r)), x = c[0] + sg * (3 + 7 * mod(t * 2.2 + h1(k * 3 + r), 1)); s += X.seg([x, y * Math.cos(a), y * Math.sin(a)], [x + sg * len, y * Math.cos(a), y * Math.sin(a)], k % 2 ? PAL.lit : PAL.line, 2.5, 0.6 * sm(u * 4)); }
  s += L.map(q => q.s).join('');
  // glue: short glowing bonds between neighbours on the near side
  if (o.glue > 0.01) { const F = L.filter(q => q.d > 1.5); let n = 0; for (let a = 0; a < F.length && n < 150; a++) for (let b = a + 1; b < F.length; b++) { const l = Math.hypot(...sub(F[a].q, F[b].q)); if (l < 2.25) { n++; s += X.seg(F[a].q, F[b].q, '#ffffff', 4.5, o.glue * (0.35 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(t * 7 + F[a].i), 2))); } } }
  // push: arrows out of the protons on the rim
  if (o.push > 0.01) for (const q of L) if (NUC.T[q.i] === 'p' && q.d > -2.5 && h1(q.i * 3.3) < 0.62) { const n = norm(q.q), a = 0.5 + 0.5 * Math.sin(t * 9 + q.i), r = Math.hypot(...q.q); if (r > 5.6) s += `<g opacity="${f(o.push)}">` + X.S.arrow(add(q.q, scl(n, 1.1)), add(q.q, scl(n, 2.6 + 2.2 * a)), PAL.lit, 4, 1.1) + '</g>'; }
  // the neutron coming in
  if (t < hit && t > go) { const w = (t - go) / (hit - go), D = o.from || 34, p = scl(NUC.IN, 7.6 + D * (1 - w)); s += X.neutron(p, scl(NUC.IN, -1), 9 * (o.slowIn ? 0.45 : 1), 1.05, sm(w * 6)); }
  s += X.ring(scl(NUC.IN, 7.6), NUC.IN, 9 * sm((t - hit) / 0.45), PAL.line, 4, t > hit ? 1 - sm((t - hit) / 0.45) : 0);
  if (u > 0) { const NK = dropShape(DS, KS), neckP = [0, 1, 2].map(k => [NK.at((92.5 + k) / 236)[0], 0, 0]); s += X.flash(neckP[1], u, 1.25, [1, 0, 0], 1.1);
    loose.forEach(k => { const D = FREE[k], p = add(neckP[k], scl(D, 0.2 + vs * 1.35 * u)); s += X.neutron(p, D, Math.min(9, vs * u), 1.05); }); }
  return s;
}
const CN = camera(-30, 16), XN = tools(CN);
function viewN(t, o = {}) {
  // three splits happen in this drawing: the hook, a second one straight after it, and the one told step by step
  const e = (root.SPLITS || [])[o.e || 0];
  let s = ''; for (let i = 0; i < 26; i++) { const p = [h1(i) * 90 - 45, 18 + h1(i + 0.4) * 20, h1(i + 0.8) * 46 - 23]; p[0] = mod(p[0] + t * (1 + h1(i)) + 45, 90) - 45; s += XN.glow(p, 0.5 + 0.5 * h1(i * 2), 0.35, 'puff'); }
  return s + nucleus(XN, t, e, Object.assign({ v: e.v }, o)); }

// ==== the atom ========================================================================================================
const CA = camera(-28, 24), XA = tools(CA), SHELL = [2, 8, 18, 32, 21, 9, 2];
function viewA(t, o = {}) {
  const L = [], X = XA; let back = '', front = '';
  SHELL.forEach((n, k) => { const R = 20 + k * 11, a0 = k * 1.1, tilt = 0.22 + 0.12 * ((k * 37) % 5) / 5, ax = norm([Math.sin(a0) * tilt, Math.cos(a0) * tilt, 1]), t1 = norm(cross(ax, [0, 1, 0.01])), t2 = cross(ax, t1);
    const P = a => add(scl(t1, R * Math.cos(a)), scl(t2, R * Math.sin(a)));
    const N = 72; for (let i = 0; i < N; i++) { const a = P(i / N * TAU), b = P((i + 1) / N * TAU), d = CA.D(a), g = X.seg(a, b, PAL.dim, 1.6, d < 0 ? 0.28 : 0.6); if (d < 0) back += g; else front += g; }
    for (let i = 0; i < n; i++) { const a = i / n * TAU + t * (2.4 / Math.sqrt(k + 1)) * (k % 2 ? -1 : 1), p = P(a), d = CA.D(p), dir = k % 2 ? -1 : 1; let g = ''; for (let j = 4; j > 0; j--) g += X.seg(P(a - dir * j * 0.05), P(a - dir * (j - 1) * 0.05), PAL.dim, 2.4, 0.16 * (5 - j)); g += X.glow(p, 3, 0.5, 'puff') + X.ball(p, 1.25, 'bE'); if (d < 0) back += g; else front += g; } });
  // the nucleus, real nucleons at a tenth of the drawing's scale (far bigger than the truth: a readout says so)
  const k = 0.42, B = NUC.P.map((p, i) => ({ d: CA.D(p), s: X.ball(scl(add(p, scl(hv(i + Math.floor(0)), 0.06 * Math.sin(t * 16 + i))), k), k, NUC.T[i] === 'p' ? 'bP' : 'bN') }));
  return back + X.glow([0, 0, 0], 11 + Math.sin(t * 4), 0.5) + paint(B) + front; }

// ==== the stadium (cm) and the pea ====================================================================================
const CD = camera(-34, 33), XD = tools(CD);
const oval = (a, rx, ry) => { const c = Math.cos(a), s = Math.sin(a), p = 0.72; return [rx * Math.sign(c) * Math.pow(Math.abs(c), p), ry * Math.sign(s) * Math.pow(Math.abs(s), p)]; };
let BOWL = null;
function viewD(t, o = {}) {
  const X = XD, K = X.K, near = o.near || 0; let s = '';
  if (!BOWL) { const T = [[7000, 5200, 150], [9000, 7100, 1250], [9050, 7150, 1700], [11300, 9300, 3300], [11500, 9500, 0]], N = 56, L = [];
    let g = K.poly(range(0, TAU, 64).map(a => [...oval(a, 12600, 10600), 0]), mix(PAL.ground, '#000000', 0.12), ST('lo', 1.2, 0.5));
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i / N * TAU, b = (i + 1) / N * TAU, q = [[...oval(a, T[k][0], T[k][1]), T[k][2]], [...oval(b, T[k][0], T[k][1]), T[k][2]], [...oval(b, T[k + 1][0], T[k + 1][1]), T[k + 1][2]], [...oval(a, T[k + 1][0], T[k + 1][1]), T[k + 1][2]]];
      const c = scl(q.reduce(add), 0.25); let d = CD.D([c[0], c[1], 0]); let z = K.face(q, k === 3 ? 'mid' : k === 1 ? 'lo' : 'hi', { both: true, sw: 1 });
      if (k === 0 || k === 2) for (let r = 1; r < 6; r++) z += K.line([lerp3(q[0], q[3], r / 6), lerp3(q[1], q[2], r / 6)], ST('lo', 0.7, 0.7));
      L.push({ d, s: z }); }
    // roof ring and masts
    for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, q = [[...oval(a, 9800, 7800), 4300], [...oval(b, 9800, 7800), 4300], [...oval(b, 11900, 9900), 4000], [...oval(a, 11900, 9900), 4000]]; const c = scl(q.reduce(add), 0.25); if (CD.D([c[0], c[1], 0]) < 0) L.push({ d: CD.D([c[0], c[1], 0]) + 300, s: K.face(q, 'hi', { both: true, sw: 1 }) }); }
    L.sort((a, b) => a.d - b.d); const cut = -1500;
    let pitch = K.poly([[-5250, -3400, 0], [5250, -3400, 0], [5250, 3400, 0], [-5250, 3400, 0]].map(p => [p[0] * 1.12, p[1] * 1.16, 0]), mix(PAL.ground, PAL.dim, 0.16), ST('lo'));
    for (let i = 0; i < 10; i += 2) pitch += K.poly([[-5250 + i * 1050, -3400, 0], [-4200 + i * 1050, -3400, 0], [-4200 + i * 1050, 3400, 0], [-5250 + i * 1050, 3400, 0]], mix(PAL.ground, PAL.dim, 0.24), '');
    const W = sc(PAL.line, 2, 0.9), rc = (x0, x1, y) => K.line([[x0, -y, 0], [x1, -y, 0], [x1, y, 0], [x0, y, 0], [x0, -y, 0]], W);
    pitch += rc(-5250, 5250, 3400) + rc(-5250, -3600, 2016) + rc(3600, 5250, 2016) + rc(-5250, -4700, 916) + rc(4700, 5250, 916) + K.line([[0, -3400, 0], [0, 3400, 0]], W) + K.line(range(0, TAU, 48).map(a => [915 * Math.cos(a), 915 * Math.sin(a), 0]), W);
    for (const e of [-1, 1]) pitch += K.line([[e * 5250, -366, 0], [e * 5250, -366, 244], [e * 5250, 366, 244], [e * 5250, 366, 0]], sc(PAL.line, 2.5));
    BOWL = { back: g + L.filter(q => q.d < 0).map(q => q.s).join(''), pitch, front: L.filter(q => q.d >= 0).map(q => q.s).join('') }; }
  s += BOWL.back + BOWL.pitch;
  // blades of grass round the centre spot, seen only once the camera is right down there
  if (near > 0.3) { for (let i = 0; i < 260; i++) { const a = h1(i) * TAU, r = 1.1 + 9 * Math.sqrt(h1(i + 0.5)), p = [r * Math.cos(a), r * Math.sin(a), 0], h = 0.9 + 1.2 * h1(i * 3), w = 0.25 * Math.sin(t * 3 + p[0] * 0.8); if (CD.D(p) > 0 && r < 2.2) continue; s += X.seg(p, [p[0] + w, p[1], h * 0.7], i % 3 ? mix(PAL.ground, PAL.dim, 0.55) : PAL.dim, 3, sm((near - 0.3) / 0.4)); } }
  s += X.glow([0, 0, 0.5], 0.5 * 3.2, 0.7) + X.ball([0, 0, 0.5], 0.5, 'bP');
  if (near < 0.5) { const q = X.P([0, 0, 0]), a = (1 - near * 2); s += X.glow([0, 0, 0], 500 + 160 * Math.sin(t * 6), a) + X.ring([0, 0, 0], [0, 0, 1], 1300 * mod(t, 1.1) / 1.1, PAL.lit, 4, a * (1 - mod(t, 1.1) / 1.1)); }
  s += near > 0.6 ? '' : BOWL.front;
  // electrons racing round the outside, camera flashes in the stands
  const el = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * (1.5 + 0.1 * i), P = b => [...oval(b, 12400, 10400), 1800 + 1700 * Math.sin(b * 2 + i)]; let g = ''; for (let j = 7; j > 0; j--) g += X.seg(P(a - j * 0.045), P(a - (j - 1) * 0.045), PAL.dim, 4, 0.11 * (8 - j)); el.push(g + X.glow(P(a), 700, 0.8, 'puff') + X.ball(P(a), 190, 'bE')); }
  if (near < 0.7) s += el.join('');
  for (let i = 0; i < 40; i++) { const u = mod(t * 1.4 + h1(i) * 9, 3); if (u < 0.16) { const a = h1(i + Math.floor((t * 1.4 + h1(i) * 9) / 3)) * TAU, r = h1(i * 2.2); s += X.glow([...oval(a, 9200 + r * 1900, 7300 + r * 1900), 1800 + r * 1400], 330, 1 - u / 0.16, 'puff'); } }
  return s; }
const lerp3 = (a, b, u) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * u);

// ==== the balance =====================================================================================================
const CB = camera(-24, 15), XB = tools(CB);
let SPB = null;
function viewB(t, o = {}) {
  const X = XB, { S, K } = X, drop = EV('drop'), en = EV('energy'); let s = '';
  if (!SPB) SPB = { U: sprite(X, 9, Umix), H: sprite(X, 7.6, Umix), L: sprite(X, 6.6, Umix) };
  const land = drop + 0.45, u = t - land, set = u < 0 ? 11 : 4.2 + 9 * Math.exp(-u * 1.3) * Math.cos(u * 5.2), th = -(set + 0.7 * Math.sin(t * 2.1)) * deg;   // left (whole nucleus) down
  // table, base, column
  s += S.box(-46, 46, -14, 14, -4, 0, 'lo') + S.box(-20, 20, -9, 9, 0, 5, 'mid') + S.box(-14, 14, -6.5, 6.5, 5, 8, 'hi');
  for (const x of [-42, 42]) s += K.line(range(0, TAU, 14).map(a => [x + 1.4 * Math.cos(a), 1.4 * Math.sin(a), 0]), ST('lo'));
  s += faceText(K, (u, v) => [u, -9.05, v], 0, 1.1, 3.1, 'BEFORE  /  AFTER', { fill: PAL.dim }) + S.tube([0, 0, 8], [0, 0, 58], 2.2, 'mid') + S.tube([0, 0, 40], [0, 0, 43], 3.2, 'hi') + S.tube([0, 0, 11], [0, 0, 14], 3.4, 'hi');
  // dial behind the needle
  const D = a => [22 * Math.sin(a), -3.6, 58 - 22 * Math.cos(a)];
  s += K.poly(range(-28 * deg, 28 * deg, 16).map(D).concat(range(28 * deg, -28 * deg, 16).map(a => [16 * Math.sin(a), -3.6, 58 - 16 * Math.cos(a)])), DARK, ST('mid'));
  for (let i = -5; i <= 5; i++) { const a = i * 5 * deg; s += K.line([D(a), [(i % 5 ? 19.5 : 17.6) * Math.sin(a), -3.6, 58 - (i % 5 ? 19.5 : 17.6) * Math.cos(a)]], sc(i ? PAL.dim : PAL.line, i % 5 ? 1.5 : 3)); }
  const R = (x, z) => [x * Math.cos(th) + z * Math.sin(th), 0, 60 - x * Math.sin(th) * -1 + z * Math.cos(th) - 0], B = (x, y, z) => { const c = Math.cos(th), n = Math.sin(-th); return [x * c - z * n * 0, y, 60 + x * n * -1 * -1 * -1 + z]; };
  const end = x => [x * Math.cos(th), 0, 60 + x * Math.sin(-th)];                                          // th < 0: right end up
  const pan = (x, cont) => { const e = end(x), z = e[2] - 34; let g = ''; const rim = range(0, TAU, 40).map(a => [e[0] + 14 * Math.cos(a), 14 * Math.sin(a), z]);
    const ch = [0.5, 2.6, 4.7].map(a => [e[0] + 14 * Math.cos(a), 14 * Math.sin(a), z]);
    g += K.line([e, ch[1]], sc(PAL.dim, 2, 0.8)) + K.line([e, ch[0]], sc(PAL.dim, 2, 0.8)) + S.tube([e[0], 0, z - 2], [e[0], 0, z], 14, 'hi', false, { n: 48 }) + K.poly(range(0, TAU, 40).map(a => [e[0] + 12.2 * Math.cos(a), 12.2 * Math.sin(a), z]), DARK, ST('lo')) + cont([e[0], 0, z]) + K.line([e, ch[2]], sc(PAL.line, 2.4)); return g; };
  const beam = S.ext([[-37, -1.4], [-8, -2.6], [8, -2.6], [37, -1.4], [37, 0.8], [8, 2.6], [-8, 2.6], [-37, 0.8]], ([a, b], w) => { const e = end(a); return [e[0], w, e[2] + b]; }, -1.5, 1.5, 'hi');
  s += pan(-36, p => at2(X, add(p, [0, 0, 9.5]), SPB.U) + X.glow(add(p, [0, 0, 9]), 14, 0.15 + 0.08 * Math.sin(t * 4)));
  const fall = clamp((t - drop) / 0.45), dz = 44 * (1 - fall * fall);
  s += pan(36, p => t < drop ? '' : at2(X, add(p, [-5.6, 2, 7.6 + dz]), SPB.H) + at2(X, add(p, [7, -1, 6.6 + dz * 1.12]), SPB.L) + [[-1, -9, 1.8], [4, -10, 1.8], [-7, -8, 1.8]].map((q, i) => X.ball(add(p, [q[0], q[1], q[2] + dz * (1.2 + i * 0.1)]), 1.8, 'bN')).join(''));
  s += beam + S.tube([0, -3, 60], [0, 3, 60], 3.4, 'hi') + K.line([[0, -4, 60], [19.5 * Math.sin(-th * 2.2) * -1, -4, 60 - 19.5 * Math.cos(th * 2.2)]], sc(PAL.lit, 5)) + X.ball([0, -4, 60], 1.2, 'bP');
  // the missing mass: a ghost of it over the right pan, that turns into light
  const e = end(36), g0 = [e[0] + 1, 0, e[2] - 14], ap = sm((t - EV('less')) / 0.4), bu = t - en; if (ap > 0 && bu < 1.3) { const op = bu < 0 ? ap : 1 - sm(bu / 0.25);
      s += `<g opacity="${f(op)}">` + X.ring(g0, CB.d, 4 + 0.8 * Math.sin(t * 7), PAL.lit, 4, 1) + X.glow(g0, 7, 0.5) + '</g>'; }
  if (bu > 0) { s += X.flash(g0, bu, 2, CB.d, 1.4); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + 0.2, w = mod(bu * 0.8 + h1(i), 1), d = add(scl(CB.r, Math.cos(a)), scl(CB.u, Math.sin(a))), P = range(0, 6, 24).map(q => add(g0, add(scl(d, 6 + w * 40 + q), scl(cross(d, CB.d), 0.9 * Math.sin(q * 3))))); s += K.line(P, sc(i % 2 ? PAL.lit : PAL.line, 3, sm(bu * 3) * Math.sin(w * Math.PI))); } }
  return s; }

// ==== heat: the fragments in the crystal ==============================================================================
const CH = camera(-36, 27), XH = tools(CH);
function viewH(t, o = {}) {
  const X = XH, sl = EV('slam'), L = [], heat = sm((t - sl) / 3.2), N = 4, a = 6;
  const hits = [[sl, 1, 0], [sl + 1.25, -1, 6], [sl + 2.4, 1, -6], [sl + 3.5, -1, 0], [sl + 4.6, 1, 6]], V = 52;
  const frag = hits.map(([t0, dir, y]) => ({ t0, dir, y, x: dir * (-46 + (t - t0) * V * (t - t0 < 0.9 ? 1 : 1)) }));
  for (let i = -N; i <= N; i++) for (let j = -2; j <= 2; j++) for (let k = -1; k <= 1; k++) for (const ox of [0, 1]) { const id = i * 91 + j * 17 + k * 5 + ox * 0.5, p0 = [i * a + ox * a / 2, j * a + ox * a / 2, k * a + ox * a / 2]; if (ox && k === 1) continue;
      let am = 0.12 + 1.0 * heat, p = p0.slice(), glow = heat * (0.5 + 0.5 * h1(id));
      for (const g of frag) { const tp = g.t0 + (g.dir * p0[0] + 46) / V, u = t - tp; if (u > 0 && u < 2.5) { const dy = p0[1] - g.y, dz = p0[2], r = Math.hypot(dy, dz), w = Math.exp(-r / 4) * Math.exp(-u * 1.6); const n = r > 0.1 ? [0.5 * g.dir, dy / r, dz / r] : [g.dir, 0, 0.4]; p = add(p, scl(n, 5 * w * Math.abs(Math.sin(u * 9 + 0.6)))); glow = Math.max(glow, Math.min(1, w * 1.8)); } }
      p = add(p, scl([Math.sin(t * 23 + id * 3), Math.sin(t * 27 + id * 5), Math.sin(t * 21 + id * 7)], am * 0.55));
      const r = ox ? 1.05 : 1.75; L.push({ d: CH.D(p), s: X.ball(p, r, ox ? 'bE' : 'bB') + (glow > 0.03 ? X.ball(p, r, ox ? 'bN' : 'bP', Math.min(1, glow)) : '') }); }
  for (const g of frag) if (t > g.t0 && g.x * g.dir < 60) { const p = [g.x, g.y, 0]; let q = ''; for (let k = 6; k > 0; k--) q += X.glow([g.x - g.dir * k * 3.2, g.y, 0], 6.5 - k * 0.6, 0.5 * (1 - k / 7)); L.push({ d: CH.D(p) + 3, s: q + X.glow(p, 8, 0.8) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => X.ball(add(p, scl(norm(hv(i + 3)), 1.9)), 1.05, h1(i) < 0.4 ? 'bP' : 'bN')).join('') }); }
  let s = X.glow([0, 0, 0], 46, 0.5 * heat) + paint(L);
  // heat haze rising
  for (let i = 0; i < 12; i++) { const u = mod(t * 0.7 + h1(i), 1), x = h1(i * 5) * 50 - 25, y = h1(i * 7) * 20 - 10; s += X.K.line(range(0, 8, 14).map(q => [x + 0.9 * Math.sin(q * 1.3 + t * 5 + i), y, 11 + u * 13 + q]), sc(PAL.lit, 3.5, heat * 0.75 * Math.sin(u * Math.PI))); }
  return s; }

// ==== one carbon atom burned / one nucleus split =======================================================================
const CC = camera(-26, 20), XC = tools(CC); let SPC = null;
function viewC(t, o = {}) {
  const X = XC, { S, K } = X, t0 = EV('compare'), P = 1.9; if (!SPC) SPC = { U: sprite(X, 7, Umix), h: sprite(X, 5.4, Umix) };
  let s = S.box(-52, 52, -16, 16, -5, 0, 'lo');
  for (const x of [-30, 30]) s += S.tube([x, 0, 0], [x, 0, 3], 13, 'mid', false, { n: 48 }) + S.tube([x, 0, 3], [x, 0, 5], 10.5, 'hi', false, { n: 48 });
  s += faceText(K, (u, v) => [u, -16.05, v], -30, -3.7, 3.4, 'BURN ONE CARBON ATOM', { fill: PAL.dim }) + faceText(K, (u, v) => [u, -16.05, v], 30, -3.7, 3.4, 'SPLIT ONE URANIUM ATOM', { fill: PAL.lit });
  const u = mod(t - t0 + 0.6, P), w = sm(u / 0.6), c = [-30, 0, 18];                                         // carbon + O2
  const oz = u < 0.6 ? 14 * (1 - w) : 0, b = u - 0.6;
  s += X.ball(add(c, [-3.1 - oz, 0, 0]), 2.4, 'bE') + X.ball(c, 2.8, 'bC') + X.ball(add(c, [3.1 + oz, 0, 0]), 2.4, 'bE');
  if (b > 0) { const a = Math.exp(-b * 2.2), fl = 1 + 0.15 * Math.sin(t * 31); s += X.glow(add(c, [0, 0, 2]), 7 * fl, a, 'flameG') + K.poly([[-2.4, 0], [-1.6, 3.4], [0, 7.5 * fl], [1.6, 3.4], [2.4, 0]].map(q => add(c, [q[0], -3, q[1] + 1.5])), PAL.lit, `fill-opacity="${f(a * 0.8)}"`); }
  const n = [30, 0, 22], v = mod(t - t0 + 0.6, P), sp = 0.6;                                                       // fission
  if (v < sp) { const q = v / sp; s += at2(X, n, SPC.U, 1 + 0.07 * Math.sin(t * 30) * q) + X.neutron(add(n, [-24 * (1 - q) - 6, -10 * (1 - q), 0]), norm([24, 10, 0]), 7, 1.3); }
  else { const q = v - sp, d = 7 + 40 * q, a = 1 - sm((q - 0.5) / 0.7); s += X.glow(n, 60 * sm(q / 0.35), 0.85 * Math.exp(-q * 1.5)) + X.flash(n, q, 2.4, CC.d, 1.2) + at2(X, add(n, [-d, 0, d * 0.35]), SPC.h, 1, a) + at2(X, add(n, [d, 0, -d * 0.1]), SPC.h, 1, a); }
  // the counter: seven-segment style drum plate
  const cu = clamp((t - t0) / 1.9), num = Math.round(50e6 * Math.pow(cu, 3)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  s += S.box(-22, 22, 9, 12, 42, 57, 'hi') + K.poly([[-20.5, 8.95, 43.5], [20.5, 8.95, 43.5], [20.5, 8.95, 55.5], [-20.5, 8.95, 55.5]], DARK, ST('lo')) + S.tube([-18, 10.5, 0], [-18, 10.5, 42], 0.9, 'mid') + S.tube([18, 10.5, 0], [18, 10.5, 42], 0.9, 'mid') + faceText(K, (a, b) => [a, 8.9, b], 0, 46.6, 8.4, '\u00D7 ' + num, { fill: PAL.lit });
  return s; }

// ==== pellet and coal (cm) =============================================================================================
const CE = camera(-30, 20), XE = tools(CE), CE50 = Object.assign({}, CE, { P: p => CE.P(p).map(v => v * 50) }), XE50 = tools(CE50); let LUMPS = null;
function viewE(t, o = {}) {
  const X = XE, { S, K } = X, t0 = EV('coal'), px = 150, py = -70; let s = '';
  if (!LUMPS) { LUMPS = []; const R = 108, H = 92; for (let lay = 0; lay < 9; lay++) { const z = 7 + lay * 10.4, r = R * (1 - z / H * 0.96), n = Math.max(1, Math.round(r * r / 95)); for (let i = 0; i < n; i++) { const a = i * 2.39996 + lay, q = r * Math.sqrt((i + 0.5) / n); if (q < r - 34 && lay < 7) continue; const c = [q * Math.cos(a), q * Math.sin(a), z + 3 * h1(i + lay * 50)]; LUMPS.push({ c, id: i + lay * 71, r: 8.5 + 4 * h1(i * 3 + lay) }); } } LUMPS.forEach((l, i) => { l.t = i / 380; }); const M = LUMPS.length; LUMPS.forEach((l, i) => { l.t = i / M * 2.7 + 0.12 * h1(i); }); }
  s += K.poly(range(0, TAU, 60).map(a => [150 * Math.cos(a) + 20, 150 * Math.sin(a) - 10, 0]), mix(PAL.ground, '#000000', 0.14), ST('lo', 1.2, 0.5));
  const L = []; for (const l of LUMPS) { const ti = t0 + l.t, u = t - ti; if (u < 0) continue; const fall = 0.55, w = clamp(u / fall), z = l.c[2] + (250 - l.c[2]) * (1 - w * w), k = Math.min(1, w * 1.2), p = [lerp(l.c[0] * 0.15, l.c[0], k), lerp(l.c[1] * 0.15, l.c[1], k), z], rot = l.id + (1 - w) * 6;
    const P = [0, 1, 2, 3, 4, 5].map(i => { const a = rot + i / 6 * TAU, r = l.r * (0.8 + 0.35 * h1(l.id * 7 + i)); return add(add(p, scl(CE.r, r * Math.cos(a))), scl(CE.u, r * Math.sin(a))); }), m = add(add(p, scl(CE.r, -l.r * 0.15)), scl(CE.u, l.r * 0.2)), sh = [0.62, 0.52, 0.34, 0.18, 0.1, 0.3];
    L.push({ d: CE.D(p), s: P.map((q, i) => K.poly([m, q, P[(i + 1) % 6]], mix('#0d1f42', PAL.dim, 0.1 + 0.42 * h1(i * 2.7 + Math.floor(l.id) * 1.3) * (0.5 + 0.5 * Math.sin(rot + i + 1.8))), `stroke="#0d1f42" stroke-width="1" ${VE}`)).join('') + K.poly(P, 'none', `stroke="${PAL.dim}" stroke-opacity="0.65" stroke-width="1.3" ${VE}`) }); }
  s += paint(L);
  for (let i = 0; i < 14; i++) { const u = mod(t * 0.8 + h1(i), 1); if (t > t0 + 0.5 && t < t0 + 3.6) s += X.glow([110 * Math.cos(i * 2.4) * (0.6 + 0.5 * u), 110 * Math.sin(i * 2.4) * (0.6 + 0.5 * u), 8 + 20 * u], 14 + 12 * u, 0.18 * (1 - u), 'puff'); }
  // chute the coal comes from
  s += S.box(-26, 26, -26, 26, 246, 262, 'hi') + S.ext([[-26, 246], [26, 246], [14, 226], [-14, 226]], ([a, b], w) => [a, w, b], -18, 18, 'mid');
  // the pellet on its stand, with a centimetre ruler
  let z = 60; s += '<g transform="scale(0.02)">'; { const { S, K } = XE50, X = XE50;
  s += S.tube([px, py, 0], [px, py, 2], 9, 'mid') + S.tube([px, py, 2], [px, py, z - 1], 1.4, 'mid') + S.box(px - 2.2, px + 2.2, py - 1.5, py + 1.5, z - 0.9, z, 'hi');
  for (let i = 0; i <= 40; i++) s += K.line([[px - 2 + i * 0.1, py - 1.51, z], [px - 2 + i * 0.1, py - 1.51, z - (i % 10 ? i % 5 ? 0.14 : 0.22 : 0.34)]], sc(PAL.line, i % 10 ? 1.4 : 2.6)); for (let i = 0; i < 4; i++) s += faceText(K, (a, b) => [px - 2 + a, py - 1.52, z + b], i + 0.16, -0.62, 0.34, i, { fill: PAL.line });
  const zb = z; { const u = t - EV('pellet'); let h = u < 0 ? 5 : 0; if (u >= 0 && u < 0.3) h = 4.2 * (1 - (u / 0.3) ** 2); else if (u >= 0.3 && u < 1.6) { let v = u - 0.3, T = 0.42, H = 0.75; while (v > T && H > 0.02) { v -= T; T *= 0.6; H *= 0.36; } h = v < T ? 4 * H * (v / T) * (1 - v / T) : 0; } z += h;
    for (let i = 0; i < 7; i++) { const w = mod(t * 0.8 + i / 7, 1), x = px - 1.4 + 2.8 * h1(i * 3); s += K.line(range(0, 0.9, 12).map(q => [x + 0.09 * Math.sin(q * 9 + t * 6 + i), py + 0.5, zb + 0.3 + w * 2 + q]), sc(PAL.lit, 3, 0.7 * Math.sin(w * Math.PI) * (1 - (o.far || 0)))); } }
  s += X.glow([px, py, z + 0.6], 95 + 10 * Math.sin(t * 5), 0.65) + cone(K, CE50, [px, py, z], [px, py, z + 0.06], 0.41, 0.46, 'lit', { solid: PAL.lit }) + S.tube([px, py, z + 0.06], [px, py, z + 0.94], 0.46, 'lit', true, { n: 64 }) + cone(K, CE50, [px, py, z + 0.94], [px, py, z + 1], 0.46, 0.41, 'lit', { solid: PAL.lit }) + K.poly(ringAt([px, py, z + 1.001], [0, 0, 1], 0.26, 30), mix(PAL.lit, PAL.ground, 0.3), `stroke="${PAL.ground}" stroke-width="1" ${VE}`); } s += '</g>';
  if (o.far > 0.2) s += `<g opacity="${f(Math.pow(o.far, 5))}">` + X.glow([px, py, z], 20 + 4 * Math.sin(t * 6), 0.8) + X.ring([px, py, z], CE.d, 13 * mod(t, 1), PAL.lit, 4, 1 - mod(t, 1)) + '</g>';
  return s; }

// ==== chain reaction ===================================================================================================
const CR = camera(-30, 36), XR = tools(CR), GEN = 6;
const TREE = (() => { const T = []; for (let g = 0; g < GEN; g++) { const n = 1 << g, r = [0, 17, 33, 51, 72, 97][g]; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU + (g === 1 ? 0.35 : 0.35) + (g > 2 ? 0.05 * (h1(i + g * 9) - 0.5) : 0), q = r + (g > 1 ? 5 * (h1(i * 3 + g) - 0.5) : 0); T.push({ g, i, p: [g ? q * Math.cos(a) : 0, g ? q * Math.sin(a) : 0, 0], par: g ? (1 << (g - 1)) - 1 + (i >> 1) : -1 }); } } return T; })();
let SPR = null;
const genT = g => (root.EV && root.EV.gen) ? root.EV.gen[g] : 1e9;
const splitCount = t => { let n = 0; for (let g = 0; g < GEN; g++) if (t >= genT(g)) n = 1 << g; return n; };
function viewR(t, o = {}) {
  const X = XR, L = []; if (!SPR) SPR = { U: sprite(X, 4.6, Umix), h: sprite(X, 3.2, Umix), l: sprite(X, 2.8, Umix) }; let top = '';
  for (let r = 0; r < 7; r++) top += X.ring([0, 0, -6], [0, 0, 1], [17, 33, 51, 72, 97, 120, 145][r], PAL.dim, 1.2, 0.22);
  let s = top; top = '';
  const kid = (T, k) => TREE.find(q => q.par === T.id && q.i % 2 === k); TREE.forEach((q, i) => { q.id = i; });
  for (const T of TREE) { const tj = genT(T.g) + (T.g > 2 ? 0.16 * h1(T.i + T.g * 3) : 0); T.t = tj; }
  for (const T of TREE) { const u = t - T.t, p = add(T.p, [0, 0, 1.2 * Math.sin(t * 1.6 + T.id)]), ax = norm([Math.cos(T.id * 1.7), Math.sin(T.id * 1.7), 0.35]);
    if (u < 0) L.push({ d: CR.D(p), s: at2(X, p, SPR.U, u > -0.12 ? 1.12 : 1 + 0.03 * Math.sin(t * 9 + T.id)) });
    else { const d = 3.4 + 9 * (1 - Math.exp(-u * 2.4)) + u * 0.6, a = 1 - 0.55 * sm(u / 1.6); for (const [k, sp] of [[1, 'h'], [-1.2, 'l']]) { const q = add(p, scl(ax, d * k)); L.push({ d: CR.D(q), s: (u < 1 ? X.glow(q, 6, 0.6 * (1 - u)) : '') + at2(X, q, SPR[sp], 1, a) }); }
      top += X.flash(p, u, 0.85, CR.d, 0.9);
      for (const k of [0, 1]) { const c = TREE.find(q => q.par === T.id && q.i % 2 === k), to = c ? c.p : scl(norm(add(T.p, [0.01, 0, 0])), 200), tt = c ? c.t : T.t + 1.4, w = (t - T.t) / (tt - T.t); if (w < 1) { const dir = norm(sub(to, T.p)); top += X.neutron(lerp3(T.p, to, w), dir, Math.min(9, w * 40), 1.15); } }
      if (u < 1.3) { const dir = norm([Math.cos(T.id * 2.9), Math.sin(T.id * 2.9), 0.9]); top += X.neutron(add(T.p, scl(dir, u * 60)), dir, Math.min(9, u * 50), 1, 1 - u / 1.3, PAL.dim); } } }
  { const u = t - genT(0) + 1.1, D = norm([1, 0.45, 0]); if (u > 0 && u < 1.1) top += X.neutron(scl(D, -5 - 62 * (1 - u / 1.1)), D, 9, 1.3, sm(u * 6)); }
  // bystanders, never hit
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 112 + 40 * h1(i), p = [r * Math.cos(a), r * Math.sin(a), 1.4 * Math.sin(t * 1.3 + i)]; L.push({ d: CR.D(p), s: at2(X, p, SPR.U, 1, 0.55) }); }
  return s + paint(L) + top; }

// ==== too fast to hit / the size of the target ==========================================================================
const CM = camera(-32, 40), XM = tools(CM); let SPM = null;
function viewM(t, o = {}) {
  const X = XM, L = []; if (!SPM) SPM = { U: sprite(X, 5, Umix), h: sprite(X, 3.6, Umix) }; const tg = o.tg || 0, one = sm(o.one || 0);
  const N = []; for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) N.push([i * 25 + (j & 1) * 12, j * 24, 0]);
  const hit = EV('slowhit'), u = t - hit; let top = '';
  for (const p of N) { const mid = p[0] === 0 && p[1] === 0; const q = add(p, [0, 0, Math.sin(t * 1.5 + p[0])]); const op = mid ? 1 : 1 - 0.8 * one;
    if (mid && u > 0) { const d = 4 + 19 * (1 - Math.exp(-u * 1.3)) + 1.2 * u, a = 1 - 0.35 * sm((u - 1) / 2); for (const k of [-1, 1]) L.push({ d: CM.D(p), s: X.glow(add(p, [0, k * d, k * d * 0.4]), 8, 0.6 * a) + at2(X, add(p, [0, k * d, k * d * 0.4]), SPM.h, 1, a) }); top += X.flash(p, u, 1.5, [1, 0, 0], 1.1); for (let k = 0; k < 3; k++) { const D = norm([1, k - 1, 0.5 - k * 0.5]); top += X.neutron(scl(D, 34 * u), D, 8, 1.2); } }
    else L.push({ d: CM.D(q), s: at2(X, q, SPM.U, 1 + (mid && u > -1.2 && u < 0 ? 0.05 * Math.sin(t * 40) : 0), op) }); }
  // fast ones: straight streaks between the nuclei
  const fast = 1 - one; for (let k = 0; k < 9; k++) { const P = 0.75 + 0.3 * h1(k), n = Math.floor(t / P + h1(k * 3)), w = mod(t / P + h1(k * 3), 1), y = [-12, 12, -36, 36][Math.floor(h1(k + n * 1.3) * 4)] + 5 * (h1(n) - 0.5), z = 5 * (h1(n * 2.1 + k) - 0.5), p = [-110 + 220 * w, y, z]; if (fast > 0.01) L.push({ d: CM.D(p), s: X.neutron(p, [1, 0, 0], 34, 1.6, fast) }); }
  // the target: how big the nucleus looks to a fast and to a slow neutron (radius ratio 22, area ratio ~500)
  if (one > 0.01 && u < 0.2) { const r = lerp(0.72, 15.8, sm(tg)), a = one * (1 - sm(u / 0.2)), c = [-6, 0, 0]; L.push({ d: 99, s: X.K.poly(ringAt(c, [1, 0, 0], r, 60), PAL.lit, `fill-opacity="${f(0.22 * a)}"`) + X.ring(c, [1, 0, 0], r, PAL.lit, 5, a) + X.ring(c, [1, 0, 0], r * 0.66, PAL.lit, 2.5, a * 0.8) + X.ring(c, [1, 0, 0], r * 0.33, PAL.lit, 2.5, a * 0.8) + X.glow(c, 2.5, a) }); }
  if (one > 0.01 && u < 0 && t > hit - 2.6) { const w = (t - hit + 2.6) / 2.6; top += X.neutron([-52 + 46 * w, -9 * (1 - w), 3 * (1 - w)], [1, 0.18, 0], 4, 1.5, sm(w * 5) * one); }
  return paint(L) + top; }

// ==== water: slowing down ==============================================================================================
const CW = camera(-28, 20), XW = tools(CW);
const PATH = (() => { const P = [[-34, 0, 4], [-20, -5, 10], [-6, 7, 4], [-11, -7, -7], [3, -8, -12], [1, 4, -2], [11, 7, 7], [8, -4, 11], [17, -6, 4], [15, 3, -2], [21, 0, 2], [31, 0, 2]]; const sp = P.map((_, i) => 1 / Math.pow(1.32, i)); let T = [0]; for (let i = 1; i < P.length; i++) T.push(T[i - 1] + Math.hypot(...sub(P[i], P[i - 1])) / sp[i - 1]); const M = T[T.length - 1]; return { P, T: T.map(x => x / M) }; })();
const pathAt = w => { w = clamp(w); let i = 1; while (i < PATH.T.length - 1 && PATH.T[i] < w) i++; const q = (w - PATH.T[i - 1]) / (PATH.T[i] - PATH.T[i - 1]); return { p: lerp3(PATH.P[i - 1], PATH.P[i], q), i, dir: norm(sub(PATH.P[i], PATH.P[i - 1])) }; };
const speedAt = t => { const w = clamp((t - EV('water')) / (EV('slowed') - EV('water'))), { i } = pathAt(w); return Math.round(20000 * Math.pow(3 / 20000, clamp((i - 1) / (PATH.P.length - 2)))); };
function viewW(t, o = {}) {
  const X = XW, { K, S } = X, L = [], t0 = EV('water'), t1 = EV('slowed'), w = (t - t0) / (t1 - t0); let s = '';
  const x0 = -44, x1 = 44, y0 = -16, y1 = 16, z0 = -24, z1 = 24, fill = o.fill === undefined ? 1 : o.fill, zw = lerp(z0, z1 - 4, sm(fill));
  s += S.box(x0 - 3, x1 + 3, y0 - 3, y1 + 3, z0 - 5, z0, 'mid') + K.poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], mix(PAL.ground, PAL.dim, 0.06), ST('lo')) + K.poly([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], mix(PAL.ground, PAL.dim, 0.1), ST('lo'));
  if (zw > z0 + 0.5) { s += K.poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, zw], [x0, y1, zw]], PAL.dim, 'fill-opacity="0.12"') + K.poly(range(x0, x1, 40).map(x => [x, y0, zw + 0.7 * Math.sin(x * 0.4 + t * 4)]).concat(range(x1, x0, 40).map(x => [x, y1, zw + 0.7 * Math.sin(x * 0.4 + t * 4 + 1)])), PAL.dim, `fill-opacity="0.3" ${sc(PAL.dim, 2, 0.9).replace('fill="none"', '')}`); }
  // fuel rods left and right: pellets in a cut tube
  const rod = (x, y, lit) => { let g = ''; for (let k = 0; k < 11; k++) { const z = z0 + 1 + k * 4.2; g += S.tube([x, y, z], [x, y, z + 3.9], 3, 'hi', false) ; } g += X.glow([x, y, 2], 10, lit) ; for (const e of [-1, 1]) g += K.line([add([x, y, z0], scl(CW.r, e * 3.7)), add([x, y, z1 + 5], scl(CW.r, e * 3.7))], sc(PAL.line, 2.6)); g += S.tube([x, y, z1 + 3], [x, y, z1 + 6], 3.8, 'hi'); return g; };
  for (const y of [9, 0, -9]) { L.push({ d: CW.D([-36, y, 0]), s: rod(-36, y, y === 0 ? 0.3 + 0.2 * Math.sin(t * 5) : 0.12) }); L.push({ d: CW.D([36, y, 0]), s: rod(36, y, y === 0 ? (t > t1 ? 0.9 : 0.15) : 0.12) }); }
  // water molecules drifting; the ones on the path get knocked
  for (let i = 0; i < 62; i++) { const seed = i < 10; let p = seed ? PATH.P[i + 1].slice() : [h1(i) * 60 - 30, h1(i + 0.3) * 26 - 13, h1(i + 0.6) * 42 - 22], a = i + t * (0.6 + h1(i)), kick = 0;
    if (seed) { const tk = t0 + PATH.T[i + 1] * (t1 - t0), u = t - tk; if (u > 0) { kick = Math.exp(-u * 1.5); p = add(p, scl(pathAt(PATH.T[i + 1] - 0.001).dir, 4.5 * (1 - Math.exp(-u * 3)))); a += 9 * (1 - kick); } }
    p = add(p, [1.2 * Math.sin(t * 0.9 + i), 1.2 * Math.sin(t * 0.8 + i * 2), 1.2 * Math.sin(t * 1.1 + i * 3)]); if (p[2] > zw - 1.5) continue;
    const d1 = [Math.cos(a), Math.sin(a) * 0.6, Math.sin(a) * 0.8], d2 = [Math.cos(a + 1.82), Math.sin(a + 1.82) * 0.6, Math.sin(a + 1.82) * 0.8];
    L.push({ d: CW.D(p), s: X.ball(p, 1.5, 'bE', seed ? 1 : 0.75) + X.ball(add(p, scl(d1, 1.7)), 0.95, 'bN', seed ? 1 : 0.75) + X.ball(add(p, scl(d2, 1.7)), 0.95, 'bN', seed ? 1 : 0.75) + (kick > 0.02 ? X.glow(p, 6, kick) + X.ring(p, CW.d, 6 * (1 - kick) + 1, PAL.lit, 3, kick) : '') }); }
  s += paint(L);
  // the neutron we follow: its past path, itself
  if (w > 0) { const wc = Math.min(1, w), q = pathAt(wc), done = PATH.P.slice(0, q.i).concat([q.p]); done.forEach((p, i) => { if (i) s += X.seg(done[i - 1], p, mix(PAL.lit, PAL.dim, i / 11), 4, 0.85); }); if (w < 1) s += X.glow(q.p, 6, 0.8) + X.neutron(q.p, q.dir, Math.max(1.5, 11 / Math.pow(1.3, q.i)), 1.5); }
  // others, all the time
  for (let k = 0; k < 7; k++) { const P = 2.4 + h1(k), n = Math.floor(t / P + h1(k)), a = mod(t / P + h1(k), 1), sd = k * 11 + n, A = [-32, h1(sd) * 20 - 10, h1(sd + 0.2) * 30 - 15], B = [h1(sd + 0.4) * 30 - 10, h1(sd + 0.5) * 20 - 10, h1(sd + 0.6) * 34 - 18], D = [32, h1(sd + 0.8) * 20 - 10, h1(sd + 0.9) * 30 - 15], c = a < 0.3 ? lerp3(A, B, a / 0.3) : lerp3(B, D, (a - 0.3) / 0.7), dr = norm(a < 0.3 ? sub(B, A) : sub(D, B)); s += X.neutron(c, dr, a < 0.3 ? 9 : 3, 0.9, 0.55 * Math.sin(a * Math.PI)); }
  if (t > t1) { const c = [33, 0, 2]; s += X.flash(c, t - t1, 1.1, CW.d, 1); }
  for (const [a, b] of [[[x0, y0, z0], [x1, y0, z0]], [[x0, y0, z0], [x0, y0, z1]], [[x1, y0, z0], [x1, y0, z1]], [[x0, y0, z1], [x1, y0, z1]], [[x0, y1, z1], [x1, y1, z1]], [[x0, y0, z1], [x0, y1, z1]], [[x1, y0, z1], [x1, y1, z1]]]) s += X.seg(a, b, PAL.line, 2.2, 0.9);
  return s; }

// ==== one split, one split, one split ===================================================================================
const CT = camera(-28, 26), XT = tools(CT); let SPT = null;
function viewT(t, o = {}) {
  const X = XT, L = [], T0 = EV('steady'), P = 0.85, D = 26; if (!SPT) SPT = { U: sprite(X, 5, Umix), h: sprite(X, 3.6, Umix), B: sprite(X, 4.4, U8mix) }; let top = '', s = '';
  const c = (t - T0) / P, X0 = c * D, i0 = Math.floor(c) - 4, W = p => [p[0] - X0, p[1], p[2]];
  for (const y of [-24, 24]) s += K0(X, W, y, X0);
  for (let i = i0; i < i0 + 10; i++) { const ti = T0 + i * P, u = t - ti, p = [i * D, 0, 0];
    for (const y of [-19, 19]) { const q = [i * D + 13, y, 0], h = t - (ti + 0.6), g = h > 0 ? Math.exp(-h * 2.5) : 0; L.push({ d: CT.D(W(q)), s: at2(X, W(q), SPT.B, 1 + 0.12 * g) + (g > 0.02 ? X.ring(W(q), CT.d, 5 + 5 * (1 - g), PAL.dim, 4, g) : '') }); }
    if (u < 0) L.push({ d: CT.D(W(p)), s: at2(X, W(p), SPT.U, 1 + (u > -0.2 ? 0.1 : 0.02) * Math.sin(t * 25)) });
    else { const d = 4 + 15 * (1 - Math.exp(-u * 2)), a = 1 - 0.75 * sm(u / 1.5); for (const k of [-1, 1]) { const q = W([p[0] - 3 * k, k * d * 0.5, k * d]); L.push({ d: CT.D(q), s: X.glow(q, 7, 0.6 * Math.exp(-u * 2)) + at2(X, q, SPT.h, 1, a) }); } top += X.flash(W(p), u, 1, CT.d, 0.7);
      if (u < P) { const w = u / P; top += X.glow(W([p[0] + D * w, 0, 0]), 6, 0.7) + X.neutron(W([p[0] + D * w, 0, 0]), [1, 0, 0], Math.min(8, w * 30), 1.5); }
      if (u < 0.6) for (const y of [-19, 19]) { const q = lerp3(p, [p[0] + 13, y, 0], u / 0.6); top += X.neutron(W(q), norm([13, y, 0]), Math.min(7, u * 40), 1.2, 0.9, PAL.dim); } } }
  return s + paint(L) + top; }
const K0 = (X, W, y, X0) => { let s = X.seg([-140, y, -7], [140, y, -7], PAL.dim, 2, 0.5); for (let i = Math.floor((X0 - 140) / 6.5); i < (X0 + 140) / 6.5; i++) s += X.seg(W([i * 6.5, y, -7]), W([i * 6.5, y + (y > 0 ? 1 : -1) * (i % 4 ? 1.6 : 3.4), -7]), PAL.dim, 1.6, 0.6); return s; };

// ==== the core, with its control rods ===================================================================================
const CK = camera(-32, 21), XK = tools(CK);
function viewK(t, o = {}) {
  const X = XK, { K, S } = X, L = [], out = o.rod === undefined ? 0.5 : o.rod, pw = clamp(o.pow === undefined ? 0.5 : o.pow, 0, 1.15), g = 11, n = 5, H = 62, lift = 6 + 50 * out; let s = '';
  s += S.box(-36, 36, -36, 36, -6, 0, 'mid') + K.poly([[-34, 34, 0], [34, 34, 0], [34, 34, H + 12], [-34, 34, H + 12]], mix(PAL.ground, PAL.dim, 0.16), ST('lo')) + K.poly([[-34, -34, 0], [-34, 34, 0], [-34, 34, H + 12], [-34, -34, H + 12]], mix(PAL.ground, PAL.dim, 0.2), ST('lo')) + X.glow([0, 0, 28], 66, 0.75 * pw);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i - 2) * g, y = (j - 2) * g, ctl = i % 2 === 1 && j % 2 === 1;
    if (ctl) { const z = lift; L.push({ d: CK.D([x, y, 0]) + 0.2, s: cone(K, CK, [x, y, z], [x, y, z + H + 4], 2.6, 2.6, 'hi', { n: 24, solid: '#0e2145' }) + K.line([add([x, y, z], scl(CK.r, -2.6)), add([x, y, z + H + 4], scl(CK.r, -2.6))], sc(PAL.line, 2.2)) + K.line([add([x, y, z], scl(CK.r, 2.6)), add([x, y, z + H + 4], scl(CK.r, 2.6))], sc(PAL.line, 2.2)) + S.tube([x, y, z + H + 4], [x, y, z + H + 6], 3.4, 'hi') + S.tube([x, y, z + H + 6], [x, y, 150], 0.8, 'mid') }); }
    else { const c = mix(mix(PAL.ground, PAL.line, 0.22), PAL.lit, clamp(pw * (0.75 + 0.25 * Math.sin(t * 7 + i * 3 + j * 5)))); L.push({ d: CK.D([x, y, 0]), s: cone(K, CK, [x, y, 0], [x, y, H], 2.9, 2.9, 'hi', { n: 24, solid: c }) + [1, 2, 3].map(k => S.tube([x, y, H * k / 4 - 1], [x, y, H * k / 4 + 1], 3.5, 'hi')).join('') + S.tube([x, y, H], [x, y, H + 2], 3.3, 'hi') }); } }
  // neutrons between the rods: more of them, the higher the power
  const M = 90; for (let k = 0; k < M; k++) { const a = clamp(pw * M * 0.85 - k + 4); if (a <= 0) continue; const P = 0.5 + 0.35 * h1(k), nn = Math.floor(t / P + h1(k)), w = mod(t / P + h1(k), 1), sd = k * 13.7 + nn * 3.1, A = [h1(sd) * 52 - 26, h1(sd + 0.2) * 52 - 26, 5 + h1(sd + 0.4) * 52], D = norm(hv(sd + 0.6)), p = add(A, scl(D, (w - 0.5) * 22)); L.push({ d: CK.D([p[0], p[1], 0]) + 1.5, s: X.neutron(p, D, 7, 1, a * Math.sin(w * Math.PI)) + (w > 0.86 ? X.glow(p, 7 * (w - 0.86) / 0.14, a * 0.8) : '') }); }
  s += paint(L);
  s += K.poly([[-34, -34, H + 12], [34, -34, H + 12], [34, 34, H + 12], [-34, 34, H + 12]], PAL.dim, `fill-opacity="${0.13}" ${sc(PAL.dim, 1.5, 0.7).replace('fill="none"', '')}`);
  for (const [a, b] of [[[-34, -34], [34, -34]], [[34, -34], [34, 34]]]) s += X.seg([...a, H + 12], [...b, H + 12], PAL.line, 2.4) + X.seg([...a, 0], [...a, H + 12], PAL.line, 2.4) + X.seg([...b, 0], [...b, H + 12], PAL.line, 2.4);
  // the drive plate the rods hang from
  s += S.box(-22, 22, -22, 22, lift + H + 26, lift + H + 30, 'hi') + S.tube([0, 0, lift + H + 30], [0, 0, 190], 2, 'mid');
  // the power gauge
  const G = [72, -34, 46], gp = (a, r) => [G[0] + r * Math.cos(a), G[1], G[2] + r * Math.sin(a)], A = v => (210 - 240 * v) * deg, nd = clamp(pw / 1.15 + 0.012 * Math.sin(t * 13));
  s += S.box(G[0] - 9, G[0] + 9, G[1] - 6, G[1] + 6, -6, -2, 'mid') + S.tube([G[0], G[1] + 2, -2], [G[0], G[1] + 2, 30], 1.8, 'mid') + S.tube([G[0], G[1] + 5, G[2]], [G[0], G[1] + 0.2, G[2]], 19, 'hi', false, { n: 60 }) + K.poly(range(0, TAU, 60).map(a => gp(a, 17)), DARK, ST('lo'));
  s += K.line(range(A(0), A(0.72), 40).map(a => gp(a, 14.4)), sc(PAL.dim, 6)) + K.line(range(A(0.74), A(1), 16).map(a => gp(a, 14.4)), sc(PAL.lit, 6)); for (let i = 0; i <= 10; i++) s += K.line([gp(A(i / 10), 12.6), gp(A(i / 10), i % 5 ? 11 : 9.6)], sc(PAL.line, i % 5 ? 1.8 : 3));
  s += faceText(K, (u, v) => [G[0] + u, G[1] - 0.1, G[2] + v], 0, -10, 4.6, 'POWER', { fill: PAL.line }) + K.line([gp(A(nd), -3), gp(A(nd), 12)], sc(PAL.lit, 6)) + X.ball(G, 1.7, 'bP');
  return s; }

// ==== reactor fuel / weapons uranium ====================================================================================
const CX = camera(-30, 40), XX = tools(CX);
function viewX(t, o = {}) {
  const X = XX, { S, K } = X, L = []; let s = '', top = '';
  const T = [['bomb', -34, EV('bombU'), i => h1(i * 5.3 + 2) < 0.9], ['fuel', 34, EV('fuelU'), null]], four = [23, 47, 68, 91];
  const b90 = [...Array(100).keys()].sort((a, b) => h1(a * 9.1) - h1(b * 9.1)).slice(0, 10);
  for (const [k, cx, t0] of T) { s += S.box(cx - 29, cx + 29, -29, 29, -6, -2.6, 'lo') + K.poly([[cx - 27, -27, -2.55], [cx + 27, -27, -2.55], [cx + 27, 27, -2.55], [cx - 27, 27, -2.55]], DARK, ST('lo'));
    for (let i = 0; i < 100; i++) { const a = i % 10, b = Math.floor(i / 10), p = [cx + (a - 4.5) * 5.3, (b - 4.5) * 5.3, 0], hot = k === 'bomb' ? !b90.includes(i) : four.includes(i), ti = t0 - 0.35 + (a + b) * 0.035 + 0.08 * h1(i), u = clamp((t - ti) / 0.35); if (u <= 0) continue; const bz = t - ti - 0.35; p[2] = 46 * (1 - u * u) + (bz > 0 ? 3 * Math.exp(-bz * 5) * Math.abs(Math.sin(bz * 12)) : 0);
      const pulse = hot ? 0.5 + 0.5 * Math.sin(t * 5 + i) : 0; L.push({ d: CX.D(p), s: (hot ? X.glow(p, 4.6, 0.35 + 0.35 * pulse) : '') + X.ball(p, 2.35, hot ? 'bP' : 'bB') }); } }
  // in the 90% tray nearly every neutron finds another U-235: quick hops, a flash at each
  { const t1 = T[0][2] + 1.1, at = n => { let j = Math.floor(h1(n) * 100); while (b90.includes(j)) j = (j + 1) % 100; return [-34 + (j % 10 - 4.5) * 5.3, (Math.floor(j / 10) - 4.5) * 5.3, 2.5]; }; if (t > t1) for (let k = 0; k < 5; k++) { const a = (t - t1) / 0.42 + k * 0.21, n = Math.floor(a), w = a - n, A = at(n * 7.3 + k * 31), B = at((n + 1) * 7.3 + k * 31), p = lerp3(A, B, w); p[2] += 7 * Math.sin(w * Math.PI); top += X.flash(A, w * 0.42, 0.42, [0, 0, 1], 0.42) + X.neutron(p, norm(sub(B, A)), 5, 1, 1); } }
  // neutrons in the fuel tray, swallowed by U-238
  const sw = EV('swallow'); for (let k = 0; k < 6; k++) { const P = 1.1, a = (t - sw) / P + k * 0.37; if (t < sw) break; const n = Math.floor(a), w = a - n, id = Math.floor(h1(n * 3.7 + k * 9) * 100), j = four.includes(id) ? id + 1 : id, q = [34 + (j % 10 - 4.5) * 5.3, (Math.floor(j / 10) - 4.5) * 5.3, 2], A = add(q, [-30 * (h1(n + k) - 0.2), -34, 22]); if (w < 0.55) top += X.neutron(lerp3(A, q, w / 0.55), norm(sub(q, A)), 7, 1.1, sm(w * 8)); else { const v = (w - 0.55) / 0.45; top += X.ball([q[0], q[1], 0], 2.35 + 0.7 * Math.sin(v * Math.PI), 'bE') + X.ring(q, [0, 0, 1], 2 + 6 * v, PAL.dim, 4, 1 - v); } }
  return s + paint(L) + top; }

// ==== heat boils water ===================================================================================================
const CV = camera(-30, 17), XV = tools(CV);
function viewV(t, o = {}) {
  const X = XV, { S, K } = X, bo = o.boil || 0, L = []; let s = '';
  const R = 26, H = 58; s += S.box(-34, 96, -30, 30, -6, 0, 'lo');
  // the vessel, back half
  s += S.half([0, 0, 0], [0, 0, H], R, 'mid', { cap: false }) + K.poly(ringAt([0, 0, 0.1], [0, 0, 1], R, 60), DARK, ST('mid'));
  const zw = 38; s += K.poly(range(0, Math.PI, 40).map(a => [R * Math.cos(a), R * Math.sin(a), 0]).concat(range(Math.PI, 0, 40).map(a => [R * Math.cos(a), R * Math.sin(a), zw])), PAL.dim, 'fill-opacity="0.16"');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const p = [(j - 2) * 9, (1 - i) * 9 + 3]; const c = mix(PAL.lit, '#fff3d6', 0.25 + 0.25 * Math.sin(t * 6 + i * 2 + j * 3)); L.push({ d: CV.D([...p, 0]), s: X.glow([...p, 14], 12, 0.5) + cone(K, CV, [...p, 0.2], [...p, 29], 1.9, 1.9, 'lit', { n: 20, solid: c }) }); }
  for (let i = 0; i < 90; i++) { const sp = 0.5 + 0.5 * h1(i), u = mod(t * sp + h1(i * 3), 1), a = h1(i * 7) * TAU, r = 22 * Math.sqrt(h1(i * 11)), p = [r * Math.cos(a) + 0.8 * Math.sin(t * 5 + i), r * Math.sin(a) * 0.9, 3 + u * (zw - 3)]; L.push({ d: CV.D([p[0], p[1], 0]) + 0.5, s: `<g opacity="${f((0.3 + 0.7 * bo) * Math.min(1, u * 5))}">` + X.ball(p, 0.5 + 1.5 * u * (0.5 + h1(i)), 'bW') + '</g>' }); }
  s += paint(L) + K.poly(range(0, TAU, 60).map(a => [R * Math.cos(a), R * Math.sin(a), zw + 0.9 * bo * Math.sin(a * 7 + t * 9)]), PAL.dim, `fill-opacity="0.4" ${sc(PAL.line, 2, 0.8).replace('fill="none"', '')}`);
  for (let i = 0; i < 26; i++) { const u = mod(t * 0.9 + h1(i), 1), a = h1(i * 5) * TAU, r = 19 * h1(i * 9) * (1 - 0.6 * u); s += X.glow([r * Math.cos(a), r * Math.sin(a), zw + 2 + u * 24], 5 + 4 * u, 0.42 * Math.sin(u * Math.PI) * (0.4 + 0.6 * bo), 'puff'); }
  for (const e of [-1, 1]) s += K.line([add([0, 0, 0], scl(CV.r, e * R)), add([0, 0, H], scl(CV.r, e * R))], sc(PAL.line, 3)); s += X.ring([0, 0, H], [0, 0, 1], R, PAL.line, 2.4, 1);
  // dome (outline), steam pipe, turbine
  const dome = range(0, Math.PI, 30).map(a => add(add([0, 0, H], scl(CV.r, R * Math.cos(a))), [0, 0, 13 * Math.sin(a)])); s += K.poly(dome, PAL.dim, 'fill-opacity="0.08"') + K.line(dome, sc(PAL.line, 3));
  const pipe = St.spline([[0, 0, H + 13], [0, 0, H + 21], [6, 0, H + 26], [30, 0, H + 26], [50, 0, H + 25], [58, 0, H + 18], [60, 0, 44]], 8); s += K.line(pipe, sc(PAL.line, 26)) + K.line(pipe, sc(mix(PAL.ground, PAL.dim, 0.3), 21));
  for (let i = 0; i < 16; i++) { const u = mod(t * 0.75 + i / 16, 1), q = pipe[Math.min(pipe.length - 1, Math.floor(u * pipe.length))]; s += X.glow(q, 3.6, 0.85, 'puff'); }
  // turbine: housing ring, blades turning
  const c = [62, 0, 26], ax = [0, 1, 0], sp = t * 7; s += S.box(48, 76, -8, 8, 0, 5, 'mid') + S.tube([62, 9, 26], [62, 6, 26], 22, 'mid', false, { n: 60 }) + K.poly(range(0, TAU, 60).map(a => [62 + 19.5 * Math.cos(a), 5.9, 26 + 19.5 * Math.sin(a)]), DARK, ST('lo'));
  for (let i = 0; i < 22; i++) { const a = sp + i / 22 * TAU, P = (r, d, y) => [62 + r * Math.cos(a + d), y, 26 + r * Math.sin(a + d)]; s += K.poly([P(6, -0.05, 4), P(18.5, -0.07, 4), P(18.5, 0.1, 0), P(6, 0.17, 0)], mix(PAL.ground, PAL.line, 0.25 + 0.3 * Math.max(0, Math.sin(a + 0.8))), ST('hi', 1.2)); }
  s += S.tube([62, 4, 26], [62, -3, 26], 6, 'hi', true) + S.tube([62, -3, 26], [62, -9, 26], 2.2, 'hi'); for (let i = 0; i < 6; i++) { const a = sp + i / 6 * TAU; s += X.ball([62 + 4.3 * Math.cos(a), -3.05, 26 + 4.3 * Math.sin(a)], 0.55, 'bC'); }
  for (let i = 0; i < 10; i++) { const u = mod(t * 1.2 + h1(i), 1), a = Math.PI / 2 - u * 4; s += X.glow([62 + 17 * Math.cos(a), -2, 26 + 17 * Math.sin(a)], 5, 0.4 * (1 - u), 'puff'); }
  return s; }

const api = { viewN, viewO: viewN, viewA, viewD, viewB, viewH, viewC, viewE, viewR, viewM, viewW, viewT, viewK, viewX, viewV, splitCount, speedAt, lib: { tools, sm, h1, hv, mod, lerp3, sc, paint, EV, nucleus, at2, sprite, relax } };
const XS = { N: CN, O: CN, A: CA, D: CD, B: CB, H: CH, C: CC, E: CE, R: CR, M: CM, W: CW, T: CT, K: CK, X: CX, V: CV }; for (const k in XS) api['K' + k] = { P: XS[k].P };
root.Nuc = api;
})(window);
