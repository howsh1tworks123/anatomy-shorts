// Boeing 737-800 and its main-wheel carbon brake, blueprint palette. Runs in the browser (window.Plane) or Node.
// World units are millimetres. View A: the whole airplane on the runway; x aft from the nose, y to the right wing,
// z up from the ground. View B: a main wheel cut in half through its axle, axle along y (inboard at y < 0).
// Sizes: length 39.5 m, span 34.3 m (+ blended winglets), fuselage 3.76 m wide, wheelbase 15.6 m, track 5.72 m,
// main tyres H44.5x16.5-21 (1130 mm across, 420 wide, 21 in rim), four carbon rotors per brake, CFM56-7B engines.
(function (root) {
const PAL = { ground: '#1c4286', line: '#f5ecc2', dim: '#a7d4e4', lit: '#f3a257' };
const deg = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = v => { const n = Math.hypot(...v); return v.map(c => c / n); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function camera(a, e) {
  a *= deg; e *= deg;
  const d = [Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)], r = [Math.cos(a), Math.sin(a), 0], u = cross(d, r);
  return { d, r, u, P: p => [dot(p, r), -dot(p, u)], D: p => dot(p, d) };
}
// rotate vector v about unit axis a by angle th (Rodrigues)
const rotV = (v, a, th) => { const c = Math.cos(th), s = Math.sin(th), k = dot(a, v), x = cross(a, v);
  return [v[0] * c + x[0] * s + a[0] * k * (1 - c), v[1] * c + x[1] * s + a[1] * k * (1 - c), v[2] * c + x[2] * s + a[2] * k * (1 - c)]; };
// A part turned by th about axis a through point c is drawn by a camera turned the other way: shading, hidden faces
// and depth stay right with no change to the drawing code. Cameras compose, so a gear can fold inside a pitched plane.
function rotCam(C, a, th, c) {
  if (!th) return C;
  const T = p => { const q = rotV([p[0] - c[0], p[1] - c[1], p[2] - c[2]], a, th); return [q[0] + c[0], q[1] + c[1], q[2] + c[2]]; };
  return { d: rotV(C.d, a, -th), r: rotV(C.r, a, -th), u: rotV(C.u, a, -th), P: p => C.P(T(p)), D: p => C.D(T(p)), T };
}
const CAM = { A: camera(-28, 22), B: camera(-76, 14) };
const LV = norm([-0.45, -0.55, 0.8]);
const f = n => (Math.round(n * 100) / 100).toString();
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixRaw = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
// root.VIVID (set before this file loads): tints of the ground colour go through a clean colour on the way instead of through grey.
// Blue to cream passes sky blue, blue to orange passes a deep orange. Only the submarine sets it; every other video draws exactly as before.
const VIA = { [PAL.line]: [[0, PAL.ground], [0.22, '#2a66b8'], [0.5, '#5c9ede'], [0.78, '#c3dff0'], [1, PAL.line]], [PAL.dim]: [[0, PAL.ground], [0.3, '#2468bd'], [0.65, '#4fa3e2'], [1, PAL.dim]], [PAL.lit]: [[0, PAL.ground], [0.12, '#49407c'], [0.32, '#a5532f'], [0.6, '#e07a2c'], [1, '#ff9438']] };
VIA[mixRaw(PAL.lit, PAL.ground, 0.15)] = VIA[PAL.lit]; // the hot pipes of the power plant
const VIVID = !!(typeof window !== 'undefined' && window.VIVID);
const mix = (a, b, t) => { const V = VIVID && a === PAL.ground && VIA[b]; if (!V) return mixRaw(a, b, t); t = Math.max(0, Math.min(1, t)); for (let i = 1; i < V.length; i++) if (t <= V[i][0]) return mixRaw(V[i - 1][1], V[i][1], (t - V[i - 1][0]) / (V[i][0] - V[i - 1][0])); return V[V.length - 1][1]; };
const TONE = { deep: [PAL.dim, 0.03], lo: [PAL.dim, 0.07], mid: [PAL.line, 0.10], hi: [PAL.line, 0.15], lit: [PAL.lit, 0.30] };
const SC = { deep: [PAL.dim, 0.45], lo: [PAL.dim, 0.75], mid: [PAL.line, 0.75], hi: [PAL.line, 1], lit: [PAL.lit, 1] };
const fillFor = (tone, light) => { const [c, w] = TONE[tone]; return mix(PAL.ground, c, w * (0.3 + 0.7 * light)); };
const ST = (tone, sw = 1.3, op = 1) => { const [c, o] = SC[tone]; return `stroke="${c}" stroke-opacity="${f(o * op)}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"`; };
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const circ = (cx, cy, r, n = 40, a0 = 0, a1 = 2 * Math.PI) => range(a0, a1, n).map(a => [cx + r * Math.cos(a), cy + r * Math.sin(a)]);
function hull(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const lam = n => Math.max(0, dot(n, LV));

// ---- drawing primitives, bound to a camera ------------------------------------------------
function kit(C) {
  const pts = a => a.map(p => { const q = C.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ');
  const poly = (q3, fill, st = '') => `<polygon points="${pts(q3)}" fill="${fill}" ${st}/>`;
  const line = (q3, st) => `<polyline points="${pts(q3)}" fill="none" ${st}/>`;
  const faceN = q => norm(cross(sub(q[1], q[0]), sub(q[2], q[0])));
  // a flat face, shaded by its facing; drawn only when it faces the camera
  const face = (q, tone, { sw = 1.1, op = 1, stroke = true, both = false } = {}) => {
    let n = faceN(q); if (dot(n, C.d) < 0) { if (!both) return ''; n = n.map(c => -c); }
    const fl = fillFor(tone, lam(n)); return poly(q, fl, stroke ? ST(tone, sw, op) : `stroke="${fl}" stroke-width="0.5" vector-effect="non-scaling-stroke"`);
  };
  // a cut face: ground, hatch and a strong outline
  const cut = (q, tone = 'hi', sw = 1.5) => poly(q, PAL.ground) + poly(q, 'url(#hatch)') + poly(q, 'none', ST(tone, sw));
  // extrude a 2D profile: M(u, v, w) gives world points; w0 is the face nearest the camera
  function prism(prof, M, w0, w1, tone, { cutFace = false, sw = 1.2, frontTone } = {}) {
    let n = prof.length, s = 0; for (let i = 0; i < n; i++) { const a = prof[i], b = prof[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; }
    const P = s < 0 ? prof.slice().reverse() : prof, sides = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const q = [M(a[0], a[1], w0), M(b[0], b[1], w0), M(b[0], b[1], w1), M(a[0], a[1], w1)];
      const nn = faceN(q), cen = M((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (w0 + w1) / 2), mid = M(0, 0, (w0 + w1) / 2);
      sides.push({ q, d: C.D(cen) });
    }
    sides.sort((x, y) => x.d - y.d);
    let out = '';
    for (const sd of sides) out += face(sd.q, tone, { sw: sw * 0.8 }) || face(sd.q.slice().reverse(), tone, { sw: sw * 0.8 });
    const front = P.map(p => M(p[0], p[1], w0));
    out += cutFace ? cut(front, frontTone || 'hi', sw + 0.3) : (face(front, frontTone || tone, { sw, both: true }));
    return out;
  }
  // a solid cylinder between two centres, any axis: hull band then the cap that faces the camera
  function cyl(c0, c1, r, tone, { n = 40, sw = 1.2, ribs = 0, capTone } = {}) {
    const ax = norm(sub(c1, c0)), t1 = norm(Math.abs(ax[2]) < 0.9 ? cross(ax, [0, 0, 1]) : cross(ax, [1, 0, 0])), t2 = cross(ax, t1);
    const ring = c => range(0, 2 * Math.PI, n).slice(0, n).map(a => [c[0] + r * (Math.cos(a) * t1[0] + Math.sin(a) * t2[0]), c[1] + r * (Math.cos(a) * t1[1] + Math.sin(a) * t2[1]), c[2] + r * (Math.cos(a) * t1[2] + Math.sin(a) * t2[2])]);
    const R0 = ring(c0), R1 = ring(c1);
    const all = R0.concat(R1), sp = all.map(p => C.P(p)), h = hull(sp.map((p, i) => [p[0], p[1], i]));
    // band shading: lit by the side that faces the light
    const sideN = norm(sub(C.d, ax.map(c => c * dot(C.d, ax))));
    const band = `<polygon points="${h.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${fillFor(tone, 0.35 + 0.65 * lam(sideN))}" ${ST(tone, sw)}/>`;
    const capFront = dot(ax, C.d) < 0 ? R0 : R1, capN = dot(ax, C.d) < 0 ? ax.map(c => -c) : ax;
    let ribsSvg = '';
    if (ribs) for (let k = 1; k < ribs; k++) { const c = c0.map((v, i) => v + (c1[i] - v) * k / ribs); ribsSvg += line(ring(c).filter(p => dot(sub(p, c), C.d) > -0.2 * r).concat([]), ST(tone, 0.8, 0.5)); }
    return band + ribsSvg + poly(capFront, fillFor(capTone || tone, lam(capN)), ST(capTone || tone, sw));
  }
  // helix (coil spring) along an axis, front turns drawn stronger
  function coil(c0, c1, r, turns, tone) {
    const ax = norm(sub(c1, c0)), t1 = norm(Math.abs(ax[2]) < 0.9 ? cross(ax, [0, 0, 1]) : cross(ax, [1, 0, 0])), t2 = cross(ax, t1), L = Math.hypot(...sub(c1, c0));
    const N = Math.round(turns * 24), P = [];
    for (let i = 0; i <= N; i++) { const a = i / 24 * 2 * Math.PI, s = i / N * L; P.push([0, 1, 2].map(k => c0[k] + ax[k] * s + r * (Math.cos(a) * t1[k] + Math.sin(a) * t2[k]))); }
    let back = '', front = '';
    for (let i = 0; i < N; i++) { const m = P[i].map((v, k) => (v + P[i + 1][k]) / 2), c = c0.map((v, k) => v + ax[k] * (i + 0.5) / N * L); const seg = line([P[i], P[i + 1]], ST(tone, dot(sub(m, c), C.d) > 0 ? 2.2 : 1.1, dot(sub(m, c), C.d) > 0 ? 1 : 0.5)); if (dot(sub(m, c), C.d) > 0) front += seg; else back += seg; }
    return { back, front };
  }
  return { pts, poly, line, face, cut, prism, cyl, coil, P: C.P, D: C.D };
}
const KA = kit(camera(-38, 13)), KB = kit(camera(-66, 13)), KD = kit(camera(-24, 40)), CAM_D = camera(-24, 40);
const CAM_A = camera(-38, 13), CAM_B = camera(-66, 13);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], scl = (a, k) => a.map(c => c * k);

// ---- a body of revolution along a path of stations: silhouette fill, frames and outline ------------
// st: [{c:[x,y,z], r}] in order; draws as a translucent shell. Returns { fill, frames, outline }.
// xRings: the stations are vertical rings (x planes) whose centre height and radius change along x, as for the fuselage;
// the outline is then the true silhouette of that surface (normal at right angles to the view), not the ring's own limb
function shell(K, C, st, { op = 0.5, tone = 'mid', frames = 1, sw = 1.4, xRings = false } = {}) {
  const n = st.length, up = [], dn = [], fr = []; let cap = null;
  for (let i = 0; i < n; i++) {
    if (xRings) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1), dx = st[i1].c[0] - st[i0].c[0];
      const rp = (st[i1].r - st[i0].r) / dx, zp = (st[i1].c[2] - st[i0].c[2]) / dx, r = st[i].r, d = C.d;
      const P = q => add(st[i].c, [0, r * Math.cos(q), r * Math.sin(q)]);
      const g = q => { // normal = dP/dq x dP/dx
        const u = [0, -r * Math.sin(q), r * Math.cos(q)], v = [1, rp * Math.cos(q), zp + rp * Math.sin(q)];
        return dot(cross(u, v), d); };
      const roots = []; const N = 720;
      for (let k = 0; k < N; k++) { const q0 = k / N * 2 * Math.PI, q1 = (k + 1) / N * 2 * Math.PI, g0 = g(q0), g1 = g(q1);
        if (g0 === 0 || g0 * g1 < 0) roots.push(q0 + (q1 - q0) * (g0 / (g0 - g1 || 1))); }
      // the upper-screen root goes to up, the other to dn
      if (roots.length >= 2) { const pa = P(roots[0]), pb = P(roots[1]); const sa = C.P(pa)[1], sb = C.P(pb)[1]; if (sa < sb) { up.push(pa); dn.push(pb); } else { up.push(pb); dn.push(pa); }
        // close the tip: at the first station with a silhouette, run round the nose-ward arc of its ring from dn to up
        if (up.length === 1) { const ax = sub(C.P([1, 0, 0]), C.P([0, 0, 0])), sAx = q => { const s = C.P(P(q)); return s[0] * ax[0] + s[1] * ax[1]; };
          let [qa, qb] = roots; const mid1 = (qa + qb) / 2, mid2 = mid1 + Math.PI, qm = sAx(mid1) < sAx(mid2) ? mid1 : mid2;
          const qUp = sa < sb ? roots[0] : roots[1], qDn = sa < sb ? roots[1] : roots[0];
          let d1 = qm - qDn; d1 = ((d1 % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; // signed step from qDn toward qm
          let span = qUp - qDn; span = ((span % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); if (d1 < 0) span -= 2 * Math.PI;
          cap = range(0, 1, 16).map(s => P(qDn + span * s)); } }
      if (frames && i % frames === 0 && r > 400) { const ring = range(0, 2 * Math.PI, 48).map(q => ({ p: P(q), near: g(q) !== 0 && dot([0, Math.cos(q), Math.sin(q)], d) > 0 })); fr.push(ring); }
      continue;
    }
    const a = norm(sub(st[Math.min(n - 1, i + 1)].c, st[Math.max(0, i - 1)].c));
    const t1 = norm(Math.abs(a[2]) < 0.95 ? cross([0, 0, 1], a) : cross([0, 1, 0], a)), t2 = cross(a, t1);
    const A = dot(t1, C.d), B = dot(t2, C.d), ph = Math.atan2(-A, B);
    const P = q => add(st[i].c, add(scl(t1, st[i].r * Math.cos(q)), scl(t2, st[i].r * Math.sin(q))));
    up.push(P(ph)); dn.push(P(ph + Math.PI));
    if (frames && i % frames === 0 && st[i].r > 1) {
      const ring = range(0, 2 * Math.PI, 48).map(q => ({ p: P(q), near: Math.cos(q) * A + Math.sin(q) * B > 0 }));
      fr.push(ring);
    }
  }
  if (cap) { dn.unshift(...cap.slice(0, -1).reverse()); }   // dn now starts at up[0] and runs round the tip
  const outline = up.concat(dn.slice().reverse());
  const fill = K.poly(outline, fillFor(tone, 0.6), `fill-opacity="${f(op)}"`);
  let frm = '';
  for (const ring of fr) { // near half solid, far half faint
    let near = [], far = [];
    ring.forEach(({ p, near: nr }) => (nr ? near : far).push(p));
    if (far.length > 1) frm += K.line(far, ST('deep', 0.9, 0.5));
    if (near.length > 1) frm += K.line(near, ST(tone, 0.9, 0.55));
  }
  return { fill, frames: frm, outline: K.line(up, ST(tone, sw)) + K.line(dn, ST(tone, sw)) + (xRings && up.length ? K.line([up[0], dn[0]], ST(tone, sw)) : ''), up, dn };
}
// a lathe from a profile [[s, r], ...] along an axis from c0 in direction ax
const lathe = (c0, ax, prof) => prof.map(([s, r]) => ({ c: add(c0, scl(ax, s)), r }));
// flat polygon with thickness (wings, tail): top face, bottom face, edge faces; translucent
function slab(K, top, thick, { tone = 'mid', op = 0.5, sw = 1.3 } = {}) {
  const bot = top.map((p, i) => [p[0], p[1], p[2] - (Array.isArray(thick) ? thick[i] : thick)]);
  const fl = fillFor(tone, 0.7);
  let s = K.poly(bot, fl, `fill-opacity="${f(op * 0.5)}" ${ST('deep', 0.9, 0.6)}`);
  for (let i = 0; i < top.length; i++) { const j = (i + 1) % top.length; s += K.face([top[i], top[j], bot[j], bot[i]], tone, { both: true, sw: 0.9 }).replace('<polygon', `<polygon fill-opacity="${f(op)}"`); }
  return s + K.poly(top, fl, `fill-opacity="${f(op)}" ${ST(tone, sw)}`);
}
// a cone frustum (variable-radius cylinder) between two centres
function cone(K, C, c0, c1, r0, r1, tone, { n = 40, sw = 1.2, op = 1, capTone, solid } = {}) {
  const ax = norm(sub(c1, c0)), t1 = norm(Math.abs(ax[2]) < 0.9 ? cross(ax, [0, 0, 1]) : cross(ax, [1, 0, 0])), t2 = cross(ax, t1);
  const ring = (c, r) => range(0, 2 * Math.PI, n).slice(0, n).map(a => add(c, add(scl(t1, r * Math.cos(a)), scl(t2, r * Math.sin(a)))));
  const R0 = ring(c0, r0), R1 = ring(c1, r1), sp = R0.concat(R1).map(p => C.P(p)), h = hull(sp);
  const sideN = norm(sub(C.d, ax.map(c => c * dot(C.d, ax))));
  const band = `<polygon points="${h.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${solid ? mix(solid, PAL.ground, 0.25 * (1 - lam(sideN))) : fillFor(tone, 0.35 + 0.65 * lam(sideN))}" fill-opacity="${f(op)}" ${solid ? `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : ST(tone, sw)}/>`;
  const front = dot(ax, C.d) < 0, cap = front ? R0 : R1, capN = front ? ax.map(c => -c) : ax;
  return band + K.poly(cap, solid ? mix(solid, '#ffffff', 0.15) : fillFor(capTone || tone, lam(capN)), `fill-opacity="${f(op)}" ${solid ? `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : ST(capTone || tone, sw)}`);
}

// ---- the airplane (view A) -------------------------------------------------------------------------
const AP = { L: 39470, R: 1880, Z0: 3000, xm: 19900, xn: 4300, track: 2860, dual: 430, rt: 565, wt: 420, ZW: 1950 };
// nose: a rounded radome whose tip sits a third of the way up; the crown slopes down to the windscreen, the belly stays nearly flat
const NOSE = 6200, zc = x => { if (x < NOSE) return AP.Z0 - 0.36 * (AP.R - rf(x)) - 120 * Math.pow(1 - x / NOSE, 2); if (x > 27000) { const t = (x - 27000) / (AP.L - 27000); return AP.Z0 + 1300 * Math.pow(t, 1.5); } return AP.Z0; };
const rf = x => { if (x < NOSE) { const t = x / NOSE; return AP.R * Math.pow(1 - Math.pow(1 - t, 2.1), 0.56); } if (x > 27000) { const t = (x - 27000) / (AP.L - 27000); return AP.R * Math.pow(1 - t, 0.85) * (1 - 0.13 * t) + 230 * t; } return AP.R; };
const FUS = range(0.03, 1, 48).map(u => NOSE * u * u).concat(range(NOSE + 90, AP.L, 90)).map(x => ({ c: [x, 0, zc(x)], r: rf(x) }));
const wz = y => AP.ZW + (Math.abs(y) - AP.R) * 0.105;                    // 6 degree dihedral
// wing planform, one side (s = -1 left, +1 right): leading edge root/tip, trailing edge root/kink/tip
const WING = s => [[13600, AP.R], [21300, 17150], [22600, 17150], [21500, 5800], [20900, AP.R]].map(([x, y]) => [x, s * y, wz(y) + 0]);
const ENG = s => ({ c: [11500, s * 4900, 1480], ax: [1, 0, 0] });
const NAC = [[0, 860], [120, 930], [500, 1000], [1300, 1020], [2300, 940], [3000, 760], [3150, 700]];
const PLUG = [[3150, 470], [3500, 400], [3900, 230], [4150, 60]];

function wingSvg(K, C, s, o, op) {
  const W = WING(s), th = [560, 160, 160, 300, 560].map(t => t * 0.6);
  let out = slab(K, W, th, { op, tone: o.lit && o.lit.wing ? 'lit' : 'mid' });
  const lin = (a, b, t = 'mid', w = 0.9, q = 0.7) => K.line([a, b], ST(t, w, q * op / 0.5));
  const at = (u, v) => { // u along span 0..1, v along chord 0..1 on the upper surface
    const y = lerp(AP.R, 17150, u), le = lerp(13600, 21300, u), te = u < (5800 - AP.R) / (17150 - AP.R) ? lerp(20900, 21500, (y - AP.R) / (5800 - AP.R)) : lerp(21500, 22600, (y - 5800) / (17150 - 5800));
    return [lerp(le, te, v), s * y, wz(y)];
  };
  // moving surfaces: each sits in a dark recess, so a deployed panel leaves a visible gap behind it
  const up = [0, 0, 1], cd = u => norm(sub(at(u, 1), at(u, 0))), Lc = u => Math.hypot(...sub(at(u, 1), at(u, 0)));
  const panel = (u0, u1, v0, v1, map, tone) => { const A = range(u0, u1, 6), q = A.map(u => map(u, v0)).concat(A.slice().reverse().map(u => map(u, v1)));
    return K.poly(q, fillFor(tone, 0.75), `fill-opacity="${f(tone === 'lit' ? 0.85 : Math.min(1, op * 1.6))}" ${ST(tone, 1, op / 0.5)}`); };
  const recess = (u0, u1, v0, v1) => panel(u0, u1, v0, v1, at, 'deep');
  const flapA = (o.flap || 0) * 30 * deg, flapE = o.flap || 0, slat = o.slat || 0;
  const ail = s * (o.ail || 0) * 20 * deg;                                  // + is trailing edge down
  const fsp = Math.max(0, -s * (o.ail || 0)) * 30 * deg, gsp = (o.spoiler || 0) * 50 * deg;
  const flapAt = (u, v) => { const h = at(u, 0.75), c = cd(u), L = Lc(u), r = (v - 0.75) * L; return add(add(h, scl(c, r * Math.cos(flapA) + flapE * 0.14 * L)), scl(up, -r * Math.sin(flapA) - flapE * 0.03 * L)); };
  const ailAt = (u, v) => { const h = at(u, 0.78), c = cd(u), r = (v - 0.78) * Lc(u); return add(add(h, scl(c, r * Math.cos(ail))), scl(up, -r * Math.sin(ail))); };
  const spAt = a => (u, v) => { const h = at(u, 0.6), c = cd(u), r = (v - 0.6) * Lc(u); return add(add(h, scl(c, r * Math.cos(a))), scl(up, r * Math.sin(a))); };
  const slatAt = (u, v) => { const h = at(u, 0.12), c = cd(u), L = Lc(u), r = (0.12 - v) * L, a = slat * 22 * deg; return add(sub(h, scl(c, r * Math.cos(a) + slat * 0.06 * L)), scl(up, -r * Math.sin(a) - slat * 0.025 * L)); };
  const krAt = (u, v) => { const h = at(u, 0), c = cd(u), r = v * Lc(u), b = slat * 105 * deg; return add(add(h, scl(c, r * Math.cos(b))), scl(up, -r * Math.sin(b) - 60)); };
  out += recess(0.02, 0.7, 0.75, 1) + recess(0.7, 0.92, 0.78, 1) + recess(0.3, 0.98, 0, 0.12);
  for (let k = 0; k < 6; k++) out += recess(0.08 + k * 0.085, 0.155 + k * 0.085, 0.6, 0.75);
  const Lt = key => o.lit && o.lit[key] ? 'lit' : 'mid';
  if (slat > 0.01) out += panel(0.02, 0.27, 0, 0.08, krAt, Lt('slat'));
  out += panel(0.3, 0.98, 0, 0.12, slatAt, Lt('slat'));
  out += panel(0.02, 0.36, 0.75, 1, flapAt, Lt('flap')) + panel(0.36, 0.7, 0.75, 1, flapAt, Lt('flap'));
  out += panel(0.7, 0.92, 0.78, 1, ailAt, Lt('ail'));
  for (let k = 0; k < 6; k++) { const ground = k < 2, a = Math.max(gsp, ground ? 0 : fsp); out += panel(0.08 + k * 0.085, 0.155 + k * 0.085, 0.6, 0.75, spAt(a), Lt('spoiler')); }
  // structure seen through the skin: front and rear spar, ribs, fuel tank end
  out += K.line(range(0, 1, 10).map(u => at(u, 0.15)), ST('deep', 1, 0.8)) + K.line(range(0, 1, 10).map(u => at(u, 0.65)), ST('deep', 1, 0.8));
  for (let k = 1; k < 22; k++) out += K.line([at(k / 22, 0.15), at(k / 22, 0.65)], ST('deep', 0.7, 0.5));
  out += K.line([at(0.78, 0.15), at(0.78, 0.65)], ST('lo', 1.1, 0.8));
  // blended winglet: rises 2.4 m, canted outward
  const tip = [[21300, 17150], [22600, 17150]].map(([x, y]) => [x, s * y, wz(y)]);
  const wl = [tip[0], tip[1], [23050, s * 17800, wz(17150) + 2440], [22650, s * 17800, wz(17150) + 2440]];
  const wlT = o.lit && o.lit.winglet ? 'lit' : 'mid';
  out += K.poly([tip[0], [21900, s * 17400, wz(17150) + 600], wl[3], wl[2], tip[1]], fillFor(wlT, 0.6), `fill-opacity="${f(wlT === 'lit' ? 0.85 : op)}" ${ST(wlT, 1.2)}`);
  // the swirl of air that trails off the tip: a helix running back, turning; the winglet makes it smaller
  if (o.vortex && s === -1) { const r0 = (o.lit && o.lit.winglet ? 650 : 1200) * clamp(o.vortex), c0 = [22700, s * 17700, wz(17150) + 1300], N = 600, ph = (o.t || 0) * 7, pts = [];
    for (let i = 0; i <= N; i++) { const x = i / N * 14000, r = r0 * (0.3 + 0.7 * Math.min(1, x / 2500)), a = ph - x / 330; pts.push([c0[0] + x, c0[1] + r * Math.cos(a), c0[2] + r * Math.sin(a)]); }
    out += K.line(pts, `stroke="${PAL.dim}" stroke-opacity="${f(0.95 * clamp(o.vortex))}" stroke-width="2.6" vector-effect="non-scaling-stroke" fill="none"`); }
  return out;
}
// the nacelle splits at the thrust reverser: the fixed fan cowl ahead, the translating sleeve behind it
const NAC_FIX = [[0, 860], [120, 930], [500, 1000], [1300, 1020], [1600, 1010]];
const NAC_SLV = [[1600, 1010], [2300, 940], [3000, 760], [3150, 700]];
function engineSvg(K, C, s, o, op, th) {
  const E = ENG(s), rv = clamp(o.rev || 0), slide = 650 * rv, revT = o.lit && o.lit.rev ? 'lit' : 'mid';
  const sh0 = shell(K, C, lathe(E.c, E.ax, rv > 0.002 ? NAC_FIX : NAC), { op, tone: 'mid', frames: 2 });
  const sh = rv > 0.002 ? (() => { const s1 = shell(K, C, lathe(add(E.c, [slide, 0, 0]), E.ax, NAC_SLV), { op, tone: 'mid', frames: 1 }); if (revT === 'lit') s1.outline = K.line(s1.up, ST('lit', 1.8)) + K.line(s1.dn, ST('lit', 1.8));
    // the cascade band exposed in the gap: a ring of vanes
    const cas = (() => { const rg = x => range(0, 2 * Math.PI, 40).map(a => C.P(add(E.c, [x, 985 * Math.cos(a), 985 * Math.sin(a)]))), h = hull(rg(1600).concat(rg(1600 + slide)));
      return `<polygon points="${h.map(q => f(q[0]) + ',' + f(q[1])).join(' ')}" fill="${PAL.ground}" ${ST(revT === 'lit' ? 'lit' : 'lo', 1.2)}/>`; })();
    let vanes = ''; const ax = E.ax, n = 36;
    for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, d = [0, Math.cos(a), Math.sin(a)]; if (dot(d, C.d) < -0.1) continue;
      vanes += K.line([add(E.c, [1600, 985 * d[1], 985 * d[2]]), add(E.c, [1600 + slide, 985 * d[1], 985 * d[2]])], ST(revT === 'lit' ? 'lit' : 'lo', 0.8, 0.7)); }
    for (let j = 1; j < 5; j++) { const x = 1600 + slide * j / 5; vanes += K.line(range(0, 2 * Math.PI, 48).map(a => add(E.c, [x, 985 * Math.cos(a), 985 * Math.sin(a)])).filter(q => dot(sub(q, add(E.c, [x, 0, 0])), C.d) > -50), ST(revT === 'lit' ? 'lit' : 'lo', 0.7, 0.6)); }
    // air thrown out and forward through the cascades
    let blast = '';
    if (o.blast) for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * Math.PI + 0.3, d = [0, Math.cos(a), Math.sin(a)]; if (dot(d, C.d) < -0.2) continue;
      for (let m = 0; m < 3; m++) { const u0 = (((o.t || 0) * 0.9 + m / 3 + k * 0.17) % 1), seg = range(u0, Math.min(1, u0 + 0.16), 8).map(u => C.P(add(E.c, [1600 + slide * 0.5 - 1500 * u * u, (985 + 1700 * u) * d[1], (985 + 1700 * u) * d[2]])));
        blast += `<polyline points="${seg.map(q => f(q[0]) + ',' + f(q[1])).join(' ')}" fill="none" stroke="${PAL.dim}" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="${f(clamp(o.blast) * Math.min(1, u0 * 6) * (1 - u0))}"/>`; } }
    return { fill: sh0.fill + cas + vanes + s1.fill, frames: sh0.frames + s1.frames, outline: sh0.outline + s1.outline, blast }; })() : Object.assign(sh0, { blast: '' });
  const pl = shell(K, C, lathe(E.c, E.ax, PLUG), { op, tone: 'lo', frames: 0 });
  // fan face: dark disc, spinner, 24 blades turning
  const fc = add(E.c, [60, 0, 0]);
  let fan = cone(K, C, add(E.c, [40, 0, 0]), add(E.c, [80, 0, 0]), 880, 880, 'deep', { op: 1, capTone: 'deep', sw: 1 });
  const bl = (o.fanSpin || 0) + th * 0.0;
  for (let k = 0; k < 24; k++) { const a = bl + k * 15 * deg; fan += K.line([add(fc, [0, 260 * Math.cos(a), 260 * Math.sin(a)]), add(fc, [0, 860 * Math.cos(a + 0.18), 860 * Math.sin(a + 0.18)])], ST('lo', 0.9, 0.8)); }
  fan += cone(K, C, add(E.c, [-60, 0, 0]), add(E.c, [80, 0, 0]), 40, 250, 'mid', { sw: 1 });
  // pylon up to the wing
  const py = [[12300, 1000], [14300, 1000], [16200, wz(4900) - 1480 - 150], [13900, wz(4900) - 1480 - 150]].map(([x, z]) => [x, s * 4900, 1480 + z]);
  const pyl = slab(K, py.map(p => [p[0], p[1] - 110, p[2]]), 0, { op }) + K.poly(py.map(p => [p[0], p[1] - 110, p[2]]), fillFor('mid', 0.5), `fill-opacity="${f(op)}" ${ST('mid', 1)}`);
  return { back: fan + sh.fill + sh.frames + pl.fill + pyl, front: sh.outline + pl.outline + sh.blast };
}
function tyre(K, C, c, r, w, tone, spin, { op = 1, hubR = 0.47, nuts = 10 } = {}) {
  // axle along y; tyre band, sidewall facing the camera with rim, hub, nuts and a turning tread mark
  const s = dot([0, 1, 0], C.d) > 0 ? 1 : -1, face = add(c, [0, s * w / 2, 0]);
  let out = cone(K, C, add(c, [0, -w / 2, 0]), add(c, [0, w / 2, 0]), r, r, tone, { n: 56, op });
  const ringP = (rr, a) => add(face, [rr * Math.cos(a), 0, rr * Math.sin(a)]);
  const ring = rr => range(0, 2 * Math.PI, 48).map(a => ringP(rr, a));
  // tread grooves on the band (near half only)
  for (const yy of [-0.3, -0.1, 0.1, 0.3]) { const cc = add(c, [0, yy * w, 0]); out += K.line(range(0, 2 * Math.PI, 56).map(a => add(cc, [r * Math.cos(a), 0, r * Math.sin(a)])).filter(p => dot(norm(sub(p, cc)), C.d) > 0.05), ST(tone, 0.8, 0.45)); }
  out += K.line(ring(r * 0.86), ST(tone, 0.8, 0.45)) + K.poly(ring(r * 0.55), fillFor('lo', 0.7), ST(tone, 1.3)) + K.line(ring(r * 0.5), ST(tone, 0.8, 0.6)) + K.poly(ring(r * hubR * 0.8), fillFor(tone, 0.8), ST(tone, 1.1));
  out += K.poly(ring(r * hubR * 0.45), fillFor('hi', 0.8), ST(tone, 1));
  for (let k = 0; k < nuts; k++) { const q = C.P(ringP(r * hubR * 0.6, spin + k * 2 * Math.PI / nuts)); out += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r * 0.022)}" fill="#f5ecc2" fill-opacity="0.8"/>`; }
  for (let k = 0; k < 6; k++) { const a = spin + k * Math.PI / 3; out += K.line([ringP(r * hubR * 0.85, a), ringP(r * 0.5, a)], ST(tone, 1, 0.4)); }
  return out;
}
function gearSvg(K, C, s, o, op) {
  const lit = k => o[k] ? 'lit' : 'mid', y0 = s * AP.track, x = AP.xm, zt = 1780, za = AP.rt - 25;
  const it = [];
  const put = (svg, p) => it.push({ svg, d: C.D(p) });
  put(cone(K, C, [x - 150, y0, zt], [x - 60, y0, 1250], 115, 115, lit('gear'), {}), [x - 100, y0, 1700]);
  put(cone(K, C, [x - 60, y0, 1300], [x, y0, za], 82, 82, lit('gear'), {}), [x - 30, y0, 900]);
  put(cone(K, C, [x - 120, y0, 1550], [x - 120, y0 - s * 1050, AP.ZW - 60], 45, 45, 'lo', {}), [x - 120, y0 - s * 500, 1800]);
  put(K.line([[x - 120, y0, 1350], [x - 300, y0, 1050], [x - 40, y0, 760]], ST(lit('gear'), 2.2)), [x - 200, y0, 1000]);
  put(cone(K, C, [x, y0 - AP.dual - AP.wt / 2, za], [x, y0 + AP.dual + AP.wt / 2, za], 60, 60, lit('gear'), {}), [x, y0, za]);
  for (const k of [-1, 1]) {
    const c = [x, y0 + k * AP.dual, za], spin = -(o.roll || 0) / AP.rt;
    const brakeLit = o.brake ? 'lit' : 'mid';
    put(tyre(K, C, c, AP.rt, AP.wt, o.tyre ? 'lit' : 'hi', spin, {}) , c);
    // brake housing ring on the inboard face, seen only through the gap
    put(cone(K, C, add(c, [0, -s * (AP.wt / 2 + 10), 0]), add(c, [0, -s * (AP.wt / 2 + 70), 0]), 250, 250, brakeLit, { sw: 1 }), add(c, [0, -s * 200, 0]));
  }
  return it;
}
function noseGearSvg(K, C, o, op) {
  const x = AP.xn, it = [], put = (svg, p) => it.push({ svg, d: C.D(p) }), za = 340;
  put(cone(K, C, [x + 200, 0, 1700], [x, 0, za], 70, 70, 'mid', {}), [x, 0, 900]);
  put(cone(K, C, [x, -330, za], [x, 330, za], 35, 35, 'mid', {}), [x, 0, za]);
  for (const k of [-1, 1]) { const c = [x, k * 210, za]; put(tyre(K, C, c, 345, 190, 'hi', -(o.roll || 0) / 345, { nuts: 6 }), c); }
  return it;
}
function runway(K, C, o) {
  const off = -(o.roll || 0) % 6000;
  let s = K.poly([[-9000, -6200, 0], [52000, -6200, 0], [52000, 6200, 0], [-9000, 6200, 0]], fillFor('deep', 0.3), `fill-opacity="0.5" ${ST('deep', 1, 0.5)}`);
  for (let x = -9000 + ((off % 6000) + 6000) % 6000 - 6000; x < 52000; x += 6000) if (x > -9000) s += K.poly([[x, -120, 0], [Math.min(52000, x + 3000), -120, 0], [Math.min(52000, x + 3000), 120, 0], [x, 120, 0]], 'none', ST('lo', 1, 0.6));
  for (const y of [-5800, 5800]) s += K.line([[-9000, y, 0], [52000, y, 0]], ST('lo', 1, 0.5));
  // soft shadow under the airplane
  s += K.poly(range(0, 2 * Math.PI, 40).map(a => [19500 + 20000 * Math.cos(a), 6000 * Math.sin(a), 0]), PAL.ground, 'fill-opacity="0.35"');
  return s;
}
function fuselageDetail(K, C, op, o = {}) {
  // windows, doors and cockpit glass on the near (left, y < 0) side; frames come from the shell
  const nearS = dot([0, -1, 0], C.d) > 0 ? -1 : 1, onSkin = (x, th) => { const r = rf(x); return [x, nearS * r * Math.cos(th), zc(x) + r * Math.sin(th)]; };
  let s = '';
  for (let x = 6900; x < 30500; x += 520) { if (x > 16600 && x < 18100) continue; s += K.poly([onSkin(x - 110, 0.2), onSkin(x + 110, 0.2), onSkin(x + 110, 0.36), onSkin(x - 110, 0.36)], fillFor('lo', 0.4), ST('mid', 0.8, 0.8)); }
  const door = (x0, x1, t0, t1) => K.poly([onSkin(x0, t0), onSkin(x1, t0), onSkin(x1, t1), onSkin(x0, t1)], 'none', ST('mid', 1.1, 0.9));
  s += door(5700, 6550, -0.42, 0.55) + door(30900, 31650, -0.42, 0.55) + door(16750, 17300, -0.05, 0.42) + door(17500, 18050, -0.05, 0.42);
  s += door(9200, 10400, -0.95, -0.65) + door(25000, 26000, -0.95, -0.65);       // cargo doors
  // flight-deck glass: one band of four panes (windscreen wrapping round the front, then three side windows), sill and brow
  // following the slope of the nose, thin posts between the panes
  const sill = x => 0.34 + 0.12 * Math.max(0, (2900 - x) / 900), brow = x => 0.56 + 0.3 * Math.max(0, (3100 - x) / 1050);
  const cw = [2150, 2750, 3250, 3700, 4100];
  for (let k = 0; k < 4; k++) { const x0 = cw[k] + 30, x1 = cw[k + 1] - 30, xs = range(x0, x1, 6);
    s += K.poly(xs.map(x => onSkin(x, sill(x))).concat(xs.slice().reverse().map(x => onSkin(x, brow(x) - (k === 3 ? 0.12 * (x - x0) / (x1 - x0) : 0)))), fillFor('deep', 0.4), ST('mid', 1, 0.9)); }
  s += K.line(range(800, 39000, 60).map(x => onSkin(x, -0.08)), ST('lo', 0.8, 0.45)); // cheat line
  // air data sensors on the nose: pitot probes (L-shaped, pointing forward), angle-of-attack vanes, flush static ports
  const Lt = k => o.lit && o.lit[k], nrm = (x, th) => norm([0, nearS * Math.cos(th), Math.sin(th)]);
  for (const [x, th] of [[2450, 0.05], [2650, -0.25]]) { const b = onSkin(x, th), n = nrm(x, th), e = add(b, scl(n, 260)), tip = add(e, [-420, 0, 0]), tn = Lt('pitot') ? 'lit' : 'hi';
    s += K.line([b, e, tip], `stroke="${tn === 'lit' ? PAL.lit : PAL.line}" stroke-width="${tn === 'lit' ? 7 : 4}" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"`); }
  { const x = 3300, th = -0.45, b = onSkin(x, th), n = nrm(x, th), tn = Lt('aoa') ? 'lit' : 'hi', a = (o.aoa || 0) * deg;
    const vane = [b, add(b, scl(n, 220)), add(add(b, scl(n, 220)), [380 * Math.cos(a), 0, 380 * Math.sin(a)]), add(b, [440 * Math.cos(a), 0, 440 * Math.sin(a)])];
    s += K.poly(vane, tn === 'lit' ? PAL.lit : fillFor('hi', 0.8), tn === 'lit' ? `stroke="${PAL.ground}" stroke-width="1" vector-effect="non-scaling-stroke"` : ST('hi', 1.2)); }
  for (const [x, th] of [[5300, 0.12], [5300, -0.02]]) { const b = onSkin(x, th), tn = Lt('static') ? 'lit' : 'hi', q = K.P(b);
    s += K.poly(range(0, 2 * Math.PI, 16).map(a => add(b, [110 * Math.cos(a), 0, 110 * Math.sin(a)])), tn === 'lit' ? PAL.lit : PAL.ground, ST(tn, 1.4)); }
  // electronics bay under the flight deck: the inertial reference units, each with a ring laser gyro (a triangle)
  if (o.ebay || Lt('adiru')) { const tn = Lt('adiru') ? 'lit' : 'mid';
    for (const y of [-500, 500]) { const c = [4300, y, 1700]; s += K.poly([[4050, y - 250, 1500], [4550, y - 250, 1500], [4550, y + 250, 1500], [4050, y + 250, 1500]], fillFor('mid', 0.6), ST(tn, 1.3)) +
      K.poly([[4050, y - 250, 1500], [4550, y - 250, 1500], [4550, y - 250, 1900], [4050, y - 250, 1900]], tn === 'lit' ? PAL.lit : fillFor('mid', 0.6), tn === 'lit' ? `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : ST(tn, 1.3)) +
      K.poly([[4170, y - 252, 1580], [4430, y - 252, 1580], [4300, y - 252, 1820]], 'none', tn === 'lit' ? `stroke="${PAL.ground}" stroke-width="3" vector-effect="non-scaling-stroke"` : ST('lo', 2)); } }
  return s;
}
function cabinSvg(K, C, o) {
  // cabin floor, seat rows (3 + 3), overhead bins, cockpit seats, cargo floor, wheel wells, APU
  const zf = AP.Z0 - 700, y0 = 1740;
  let s = K.poly([[4200, -y0 + 100, zf], [31500, -y0, zf], [31500, y0, zf], [4200, y0 - 100, zf]], fillFor('deep', 0.5), `fill-opacity="0.35" ${ST('deep', 0.9, 0.6)}`);
  for (let x = 7300; x < 30000; x += 790) { if (x > 16600 && x < 18300) continue; for (const sg of [-1, 1]) {
    const a = sg * 300, b = sg * 1620, h = 460, back = 650;
    s += K.poly([[x, a, zf + h], [x, b, zf + h], [x + 380, b, zf + h], [x + 380, a, zf + h]], fillFor('lo', 0.6), `fill-opacity="0.5" ${ST('lo', 0.7, 0.55)}`);
    s += K.line([[x + 380, a, zf + h], [x + 380 + 60, a, zf + h + back], [x + 380 + 60, b, zf + h + back], [x + 380, b, zf + h]], ST('lo', 0.7, 0.5)); } }
  for (const sg of [-1, 1]) s += K.line([[5000, sg * 1500, AP.Z0 + 1000], [31000, sg * 1500, AP.Z0 + 1000]], ST('deep', 0.9, 0.6)) + K.line([[5000, sg * 1150, AP.Z0 + 1450], [31000, sg * 1150, AP.Z0 + 1450]], ST('deep', 0.9, 0.5));
  for (const sg of [-1, 1]) s += K.poly([[2700, sg * 500, zf + 250], [2700, sg * 1000, zf + 250], [3150, sg * 1000, zf + 250], [3150, sg * 500, zf + 250]], fillFor('lo', 0.6), ST('lo', 0.8, 0.7)) + K.line([[3150, sg * 750, zf + 250], [3250, sg * 750, zf + 1100]], ST('lo', 1, 0.7));
  s += K.line([[6000, 0, AP.Z0 - 1500], [16000, 0, AP.Z0 - 1500]], ST('deep', 0.9, 0.5)) + K.line([[22500, 0, AP.Z0 - 1450], [30000, 0, AP.Z0 - 1300]], ST('deep', 0.9, 0.5));
  // main wheel wells in the belly, behind the wing box
  for (const sg of [-1, 1]) s += K.poly([[19300, sg * 300, AP.Z0 - 1700], [20500, sg * 300, AP.Z0 - 1700], [20500, sg * 1700, AP.Z0 - 1350], [19300, sg * 1700, AP.Z0 - 1350]], 'none', ST('deep', 1, 0.7));
  // APU in the tail cone, exhaust at the tip
  s += cone(K, CAM_A, [37000, 0, zc(37000) + 150], [38700, 0, zc(38700) + 150], 280, 200, 'lo', { op: 0.6, sw: 0.9 });
  // hydraulic brake lines from the wheel well down each gear leg
  const hl = o.hyd ? 'lit' : 'lo';
  for (const sg of [-1, 1]) s += K.line([[19900, sg * 600, AP.Z0 - 1600], [19800, sg * 1900, AP.ZW - 120], [19750, sg * AP.track - sg * 130, 1700], [19820, sg * AP.track - sg * 120, 1000], [19870, sg * AP.track - sg * 260, AP.rt + 60]], ST(hl, o.hyd ? 2.2 : 1, o.hyd ? 1 : 0.7));
  return s;
}
// ---- tail: fin with rudder, horizontal tail with elevators and stabiliser trim -----------------------------------------
// o.rud: rudder angle in degrees (+ swings the trailing edge to +y); o.elev: elevator degrees (+ trailing edge up, nose up);
// o.trim: stabiliser degrees (+ leading edge down, nose up). Lit with o.lit.rudder / elevator / trim.
const finTE = z => 38250 + (12550 - z) / (12550 - (zc(39150) + 180)) * 900;
function finSvg(K, o, op) {
  const yF = -150, zT = 12400, zB = 4900, top = [finTE(zT), zT], bot = [finTE(zB), zB], hT = [top[0] - 800, zT], hB = [bot[0] - 800, zB];
  const fin = [[30600, zc(30600) + rf(30600) - 60], [36700, 12550], [38250, 12550], top, hT, hB, bot, [39150, zc(39150) + 180]];
  let s = K.poly(fin.map(([x, z]) => [x, yF, z]), fillFor('mid', 0.6), `fill-opacity="${f(op)}" ${ST('mid', 1.3)}`);
  const H1 = [hT[0], yF, hT[1]], H2 = [hB[0], yF, hB[1]], ax = norm(sub(H2, H1)), th = (o.rud || 0) * deg;
  const turn = q => { const v = rotV(sub(q, H1), ax, th); return add(H1, v); };
  const rud = [H1, turn([top[0], yF, top[1]]), turn([bot[0], yF, bot[1]]), H2];
  const t = o.lit && o.lit.rudder ? 'lit' : 'mid';
  s += K.poly(rud, t === 'lit' ? PAL.ground : fillFor('mid', 0.7), `${t === 'lit' ? '' : `fill-opacity="${f(op)}"`} ${ST(t, t === 'lit' ? 1.8 : 1.3)}`);
  return s;
}
function tailH(K, sg, o, op) {
  const z0 = zc(36000) - 250, Z = y => z0 + Math.abs(y) * 0.12;
  const pv = [37400, 0, z0], tr = (o.trim || 0) * deg, eTh = (o.elev || 0) * deg;
  const trimT = q => add(pv, rotV(sub(q, pv), [0, 1, 0], -tr));       // + trim: leading edge down
  const stab = [[34800, 900], [37900, 7170], [38600, 7170], [37900, 900]].map(([x, y]) => trimT([x, sg * y, Z(y)]));
  const H1 = trimT([37900, sg * 900, Z(900)]), H2 = trimT([38600, sg * 7170, Z(7170)]), ax = norm(sub(H2, H1));
  const elevT = q => add(H1, rotV(sub(trimT(q), H1), ax, sg * eTh));    // + elevator: trailing edge up on both sides
  const elev = [H1, H2, elevT([38900, sg * 7170, Z(7170)]), elevT([39000, sg * 900, Z(900)])];
  const lt = k => o.lit && o.lit[k] ? 'lit' : 'mid';
  return slab(K, stab, 160, { op, tone: lt('trim') }) + slab(K, elev, 110, { op, tone: lt('elevator') });
}
// the camera that draws view A: tilted for o.pitch (degrees nose up), about the main wheels' contact point
function camFor(o = {}) {
  const C0 = o.high ? CAM_D : CAM_A, C1 = rotCam(C0, [0, 1, 0], (o.pitch || 0) * deg, [AP.xm, 0, 0]), h = o.alt || 0;
  if (!h) return C1;   // o.alt: the plane lifted h above the runway
  return { d: C1.d, r: C1.r, u: C1.u, P: p => C1.P([p[0], p[1], p[2] + h]), D: p => C1.D([p[0], p[1], p[2] + h]) };
}
function viewA(t, o = {}) {
  const K0 = o.high ? KD : KA, C0 = o.high ? CAM_D : CAM_A;
  const op = o.skin === undefined ? 0.5 : o.skin;
  let s = o.air ? '' : runway(K0, C0, o);
  const C = camFor(o), K = C === C0 ? K0 : kit(C), it = [], put = (svg, p) => it.push({ svg, d: C.D(p) });
  // gear: 1 down, 0 up; main legs fold inward about their trunnions, the nose leg folds forward
  const g = o.gearUp ? 0 : o.gear === undefined ? 1 : clamp(o.gear), fold = 1 - g;
  const mainGear = sd => { const Cg = rotCam(C, [1, 0, 0], -sd * 88 * deg * fold, [AP.xm, sd * AP.track, 1780]); return gearSvg(Cg === C ? K : kit(Cg), Cg, sd, o, op); };
  const noseGear = () => { const Cg = rotCam(C, [0, 1, 0], 90 * deg * fold, [AP.xn + 200, 0, 1700]); return noseGearSvg(Cg === C ? K : kit(Cg), Cg, o, op); };
  const F = shell(K, C, FUS, { op, frames: 9, xRings: true });
  // far wing, far engine and far gear first, then fuselage, then near side
  const sides = [1, -1].sort((a, b) => C.D([0, a * 9000, 0]) - C.D([0, b * 9000, 0]));
  const far = sides[0], near = sides[1];
  put(wingSvg(K, C, far, o, op * 0.7), [19000, far * 9000, 2500]);
  const eF = engineSvg(K, C, far, o, op * 0.8, t); put(eF.back + eF.front, [13000, far * 4900, 1500]);
  if (g > 0.001) mainGear(far).forEach(i => { i.d -= 1e5; it.push(i); });
  // horizontal stabiliser and fin
  put(tailH(K, far, o, op * 0.8), [37000, far * 4000, 4500]);
  if (g > 0.001) noseGear().forEach(i => it.push(i));
  put(F.fill + F.frames + cabinSvg(K, C, o), [20000, 0, 3000]);
  put(fuselageDetail(K, C, op, o) + F.outline, [20000, near * 1500, 3000]);
  put(finSvg(K, o, op), [36000, 0, 8000]);
  put(tailH(K, near, o, op), [37000, near * 4000, 4500]);
  if (g > 0.001) mainGear(near).forEach(i => { i.d += o.high ? -2e4 : 2e4; it.push(i); });
  put(wingSvg(K, C, near, o, op), [19000, near * 9000, 2500]);
  const eN = engineSvg(K, C, near, o, op, t); put(eN.back + eN.front, [13000, near * 4900, 1500]);
  it.sort((a, b) => a.d - b.d);
  return s + it.map(i => i.svg).join('') + (o.fuelSys ? fuelSvg(K, C, o) : '');
}
// ---- fuel system, drawn over the plane like an x-ray (view D) -----------------------------------------------------
// Three tanks: main 1 (left wing), main 2 (right wing) between the spars out to about 70% span, the centre tank in the
// wing box under the cabin floor. Two pumps per tank, a feed line along each front spar to the engine, a crossfeed pipe
// with its valve between the two sides, and the single-point refuelling panel under the right wing.
// o.fuelSys: 1 to draw; o.lit: tankL, tankC, tankR, pumps, xfeed, refuel, engPump; o.fuelFlow: 'center' | 'main' | 'cross' |
// 'suction' | 'refuel'; o.fuelLevel 0..1 fills the tanks (default 1)
const wAt = (s, u, v) => { const y = lerp(AP.R, 17150, u), le = lerp(13600, 21300, u), te = y < 5800 ? lerp(20900, 21500, (y - AP.R) / (5800 - AP.R)) : lerp(21500, 22600, (y - 5800) / (17150 - 5800));
  return [lerp(le, te, v), s * y, wz(y) + 40]; };
function fuelSvg(K, C, o) {
  const lit = k => o.lit && o.lit[k], lv = o.fuelLevel === undefined ? 1 : clamp(o.fuelLevel), t = o.t || 0, UM = 0.695;
  const fuelC = mix(PAL.ground, PAL.dim, 0.34), emptyC = mix(PAL.ground, PAL.dim, 0.1);
  let s = '';
  const tank = (outline, filled, on) => K.poly(outline, emptyC, ST(on ? 'lit' : 'lo', on ? 2.4 : 1.2)) + (filled ? K.poly(filled, fuelC, '') + K.poly(outline, 'none', ST(on ? 'lit' : 'lo', on ? 2.4 : 1.2)) : '');
  for (const sd of [-1, 1]) { const band = (u0, u1) => range(u0, u1, 8).map(u => wAt(sd, u, 0.16)).concat(range(u1, u0, 8).map(u => wAt(sd, u, 0.64)));
    s += tank(band(0.005, UM), lv > 0.01 ? band(0.005, 0.005 + (UM - 0.005) * lv) : null, lit(sd < 0 ? 'tankL' : 'tankR'));
    s += K.poly(range(0.8, 0.93, 4).map(u => wAt(sd, u, 0.2)).concat(range(0.93, 0.8, 4).map(u => wAt(sd, u, 0.6))), 'none', ST('lo', 1, 0.7)); }   // surge tank at the tip
  const zc0 = AP.ZW + 60, cx0 = 14700, cx1 = 18350, cy = AP.R - 60;
  const ctr = [[cx0, -cy, zc0], [cx1, -cy, zc0], [cx1, cy, zc0], [cx0, cy, zc0]];
  s += tank(ctr, lv > 0.01 ? [[cx1 - (cx1 - cx0) * lv, -cy, zc0], [cx1, -cy, zc0], [cx1, cy, zc0], [cx1 - (cx1 - cx0) * lv, cy, zc0]] : null, lit('tankC'));
  // pipes: main pumps -> M, centre pumps -> N (wing root), N -> M -> J (engine pylon) -> engine; crossfeed N(-1) -> valve -> N(+1)
  const N = sd => [14550, sd * (AP.R + 40), zc0], M = sd => wAt(sd, 0.07, 0.1), J = sd => wAt(sd, 0.198, 0.1), ENGP = sd => [14300, sd * 4900, 1650];
  const pumpM = sd => [wAt(sd, 0.07, 0.3), wAt(sd, 0.07, 0.5)], pumpC = sd => [16800 + 900 * 0, sd * 900, zc0];
  const pipe = (P, on) => K.line(P, ST(on ? 'lit' : 'hi', on ? 2.2 : 1.4, on ? 1 : 0.8));
  const flow = (P, col = PAL.lit) => `<polyline points="${K.pts(P)}" fill="none" stroke="${col}" stroke-width="5" vector-effect="non-scaling-stroke" stroke-dasharray="14 22" stroke-dashoffset="${f(-(t * 70) % 36)}" stroke-linecap="round"/>`;
  const ff = o.fuelFlow, feedOn = ff && ff !== 'refuel';
  for (const sd of [-1, 1]) {
    const [p1, p2] = pumpM(sd);
    s += pipe([p1, M(sd)], 0) + pipe([p2, p1], 0) + pipe([pumpC(sd), [14550, sd * 900, zc0], N(sd)], 0) + pipe([N(sd), M(sd), J(sd), [J(sd)[0] + 200, J(sd)[1], 1900], ENGP(sd)], feedOn);
  }
  // crossfeed pipe and valve: the valve turns open (a bar across the pipe when shut, along it when open)
  const xo = ff === 'cross' ? 1 : 0, vC = [14550, 0, zc0];
  s += pipe([N(-1), N(1)], lit('xfeed'));
  { const q = K.P(vC), a = xo ? 0 : Math.PI / 2, d = K.P([14550, 300, zc0]), ang = Math.atan2(d[1] - q[1], d[0] - q[0]) + a, L = 240;
    s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="230" fill="${PAL.ground}" ${ST(lit('xfeed') ? 'lit' : 'hi', 2)}/>` +
      `<line x1="${f(q[0] - L * Math.cos(ang))}" y1="${f(q[1] - L * Math.sin(ang))}" x2="${f(q[0] + L * Math.cos(ang))}" y2="${f(q[1] + L * Math.sin(ang))}" ${ST(lit('xfeed') ? 'lit' : 'hi', 3)}/>`; }
  // flowing fuel
  if (ff === 'center') for (const sd of [-1, 1]) s += flow([pumpC(sd), [14550, sd * 900, zc0], N(sd), M(sd), J(sd), [J(sd)[0] + 200, J(sd)[1], 1900], ENGP(sd)]);
  if (ff === 'main' || ff === 'suction') for (const sd of [-1, 1]) { const [p1, p2] = pumpM(sd); s += flow([p2, p1, M(sd), J(sd), [J(sd)[0] + 200, J(sd)[1], 1900], ENGP(sd)], ff === 'suction' ? PAL.dim : PAL.lit); }
  if (ff === 'cross') { const [p1, p2] = pumpM(-1); s += flow([p2, p1, M(-1), J(-1), [J(-1)[0] + 200, J(-1)[1], 1900], ENGP(-1)]) + flow([M(-1), N(-1), N(1), M(1), J(1), [J(1)[0] + 200, J(1)[1], 1900], ENGP(1)]); }
  // refuelling: the panel under the right wing, a gallery along the rear spar out to every tank
  const R = wAt(1, 0.42, 0.06), g = sd => wAt(sd, 0.02, 0.6), ge = sd => wAt(sd, 0.6, 0.6);
  s += pipe([R, wAt(1, 0.42, 0.6), ge(1), g(1), [17800, 0, zc0], g(-1), ge(-1)], lit('refuel') ? 1 : 0);
  { const q = R; s += K.poly([add(q, [-350, -350, 0]), add(q, [350, -350, 0]), add(q, [350, 350, 0]), add(q, [-350, 350, 0])], lit('refuel') ? PAL.lit : fillFor('hi', 0.8), ST(lit('refuel') ? 'lit' : 'hi', 1.6)); }
  if (ff === 'refuel') s += flow([R, wAt(1, 0.42, 0.6), ge(1)]) + flow([wAt(1, 0.42, 0.6), g(1), [17800, 0, zc0], g(-1), ge(-1)]);
  // pumps: small cans, lit when on
  const pumpOn = lit('pumps');
  const can = (p, on) => { const q = K.P(p); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="210" fill="${on ? PAL.lit : PAL.ground}" ${ST(on ? 'lit' : 'hi', 2)}/>`; };
  for (const sd of [-1, 1]) { for (const p of pumpM(sd)) s += can(p, pumpOn && ff !== 'suction' && ff !== 'center'); s += can(pumpC(sd), pumpOn && ff !== 'main' && ff !== 'suction'); }
  // the engine's own pump on the gearbox
  for (const sd of [-1, 1]) s += can(ENGP(sd), lit('engPump'));
  return s;
}

// ---- the wheel and brake, cut in half through the axle (view B) -----------------------------------
// Profiles are [r, y] polygons (r out from the axle, y along it; inboard y < 0). The front half (x < 0) is cut away:
// each part shows its hatched cut face at the top and bottom, and its back half as arcs behind.
const WB = { rt: 565, bead: 267, w: 420 };
// brake stack, inboard to outboard: pressure plate, 4 rotors (keyed to the wheel), 3 stators (keyed to the torque tube), back plate
function stack(o) {
  const sq = clamp(o.squeeze || 0), wear = clamp(o.wear || 0), gap = 9 * (1 - sq);
  const tR = 26 * (1 - 0.35 * wear), tS = 22 * (1 - 0.35 * wear), tP = 16, tB = 22;
  const parts = []; let y = 46 + 4 * (1 - sq);
  const push = (kind, t, r0, r1) => { parts.push({ kind, y0: y, y1: y + t, r0, r1 }); y += t + gap; };
  push('plate', tP, 128, 238);
  for (let k = 0; k < 4; k++) { push('rotor', tR, 150, 246); if (k < 3) push('stator', tS, 122, 232); }
  // the back plate sits on the torque tube flange: fixed position
  const end = y - gap; parts.forEach(p => { p.y0 += 262 - tB - end; p.y1 += 262 - tB - end; });
  parts.push({ kind: 'back', y0: 262 - tB, y1: 262, r0: 122, r1: 236 });
  return parts;
}
const rect = (r0, r1, y0, y1) => [[r0, y0], [r1, y0], [r1, y1], [r0, y1]];
function tyreProfile() { // hollow tyre section between the two beads
  const out = [], inn = [], N = 28;
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + Math.PI * i / N; const ry = 210 + 8 * Math.cos(a), rr = 416 + 149 * Math.cos(a) * 0; }
  const P = []; // outer contour, from inboard bead round the crown to the outboard bead
  const ell = (cy, cr, ay, ar, a0, a1, n) => range(a0, a1, n).map(a => [cr + ar * Math.sin(a), cy + ay * Math.cos(a)]);
  const o1 = [[WB.bead, 12], [300, 4]].concat(ell(210, 430, 222, 135, Math.PI * 1.0, Math.PI * 0.0, 30).map(([r, y]) => [Math.min(WB.rt, r), y])).concat([[300, 416], [WB.bead, 408]]);
  const i1 = [[WB.bead + 14, 392], [300, 398]].concat(ell(210, 430, 196, 110, 0, Math.PI, 30)).concat([[300, 22], [WB.bead + 14, 28]]);
  return o1.concat(i1);
}
function wheelProfiles() {
  return {
    rimIn: [[248, -2], [300, -2], [300, 14], [266, 18], [266, 210], [248, 210]],          // inboard wheel half
    rimOut: [[248, 210], [266, 210], [266, 402], [300, 406], [300, 422], [248, 422]],    // outboard wheel half
    web: [[248, 300], [248, 330], [150, 360], [138, 360], [138, 336], [150, 336]],
    hub: rect(96, 140, 270, 430),
    tube: rect(104, 120, 20, 262),
    flange: rect(120, 132, 240, 262),
    housing: [[100, -78], [258, -78], [258, -40], [232, -40], [232, 30], [100, 30]],
    axle: rect(0, 72, -220, 470),
  };
}
function viewB(t, o = {}) {
  const K = KB, C = CAM_B, spin = o.spin || 0, heat = clamp(o.heat || 0);
  const W3 = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];   // a = 90deg top cut, -90deg bottom cut, 0 = straight back
  const it = [], put = (svg, d) => it.push({ svg, d });
  const P = wheelProfiles(), lit = k => o[k] ? 'lit' : 'mid';
  const hot = (base) => heat > 0.02 ? mix(base, heat > 0.6 ? '#fff3d6' : '#f3a257', Math.min(1, heat * 1.2)) : null;
  // a part: back-half shell arcs at each profile vertex, then the two cut faces
  function part(prof, tone, { cutTone = 'hi', arcs = true, depth = 0, heatFill = null, op = 1 } = {}) {
    let back = '';
    if (arcs) {
      const rs = [...new Set(prof.map(p => p[0]))];
      const rr = prof.map(p => p[0]), rMin = Math.min(...rr), rMax = Math.max(...rr);
      for (const [r, y] of prof) if (r === rMax || (r === rMin && rMin > 0)) back += K.line(range(-Math.PI / 2, Math.PI / 2, 24).map(a => W3(r, y, a)), ST('lo', 0.8, 0.3 * op));
      // shaded far surface: band between the outer radius arcs at the two ends of the part
      const rmax = Math.max(...prof.map(p => p[0])), ys = prof.filter(p => p[0] === rmax).map(p => p[1]);
      if (ys.length >= 2) { const y0 = Math.min(...ys), y1 = Math.max(...ys); const A = range(-Math.PI / 2, Math.PI / 2, 24); back += K.poly(A.map(a => W3(rmax, y0, a)).concat(A.slice().reverse().map(a => W3(rmax, y1, a))), heatFill || fillFor(tone, 0.5), `fill-opacity="${f(0.55 * op)}" ${ST(tone, 0.8, 0.5 * op)}`); }
    }
    const cutF = sgn => { const q = prof.map(([r, y]) => W3(r, y, sgn * Math.PI / 2)); return heatFill ? K.poly(q, heatFill, ST(cutTone, 1.5)) : K.cut(q, cutTone, 1.5); };
    return { back, top: cutF(1), bot: cutF(-1) };
  }
  // order: axle, hub, torque tube, stack, housing, wheel halves, tyre (outermost last so its cut face sits on top)
  const layers = [];
  layers.push(part(P.axle, lit('axle')));
  layers.push(part(P.tube, lit('tube'), { cutTone: o.tube ? 'lit' : 'hi' }));
  layers.push(part(P.flange, lit('tube'), { cutTone: o.tube ? 'lit' : 'hi' }));
  for (const sp of stack(o)) {
    const key = sp.kind === 'rotor' ? 'rotors' : sp.kind === 'plate' || sp.kind === 'back' ? 'plates' : 'stators';
    const isLit = o[key] || (o.stack && true);
    const hf = hot(fillFor('mid', 0.6));
    layers.push(part(rect(sp.r0, sp.r1, sp.y0, sp.y1), isLit ? 'lit' : 'mid', { cutTone: isLit ? 'lit' : 'hi', heatFill: hf, arcs: true }));
  }
  layers.push(part(P.hub, 'mid'));
  layers.push(part(P.web, 'mid'));
  layers.push(part(P.housing, lit('housing'), { cutTone: o.housing ? 'lit' : 'hi' }));
  layers.push(part(P.rimIn, lit('wheel'), { cutTone: o.wheel ? 'lit' : 'hi' }));
  layers.push(part(P.rimOut, lit('wheel'), { cutTone: o.wheel ? 'lit' : 'hi' }));
  const tp = tyreProfile();
  layers.push(part(tp, o.tyre ? 'lit' : 'mid', { cutTone: o.tyre ? 'lit' : 'hi', arcs: false, heatFill: o.tyreHot ? mix(fillFor('mid', 0.6), '#f3a257', clamp(o.tyreHot) * 0.7) : null }));
  let s = '';
  // the gear leg holding the axle, behind everything (inboard end of the axle)
  s += cone(K, C, [0, -235, -60], [0, -235, 600], 60, 60, 'lo', { sw: 1, op: 0.45 });
  // tyre back half: outer crown and sidewalls as arcs, with tread grooves turning
  for (const y of [8, 60, 130, 210, 290, 360, 412]) { const r = y < 40 || y > 380 ? 470 : WB.rt; s += K.line(range(-Math.PI / 2, Math.PI / 2, 40).map(a => W3(r, y, a)), ST('lo', 0.9, 0.5)); }
  for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + ((spin + k * Math.PI / 8) % Math.PI + Math.PI) % Math.PI; s += K.line([W3(WB.rt, 40, a), W3(WB.rt, 380, a)], ST('lo', 0.8, 0.35)); }
  // drive keys inside the wheel barrel (the rotors lock into these) turning with the wheel
  for (let k = 0; k < 18; k++) { const a = -Math.PI / 2 + ((spin + k * Math.PI / 9) % Math.PI + Math.PI) % Math.PI; s += K.line([W3(246, 40, a), W3(246, 262, a)], ST(o.rotors ? 'lit' : 'lo', 1.2, 0.7)); }
  // torque tube splines (the stators lock into these), fixed
  for (let k = 0; k < 12; k++) { const a = -Math.PI / 2 + (k + 0.5) * Math.PI / 12; s += K.line([W3(121, 40, a), W3(121, 250, a)], ST(o.stators ? 'lit' : 'lo', 1.2, 0.7)); }
  for (const L of layers) s += L.back;
  for (const L of layers) s += L.bot;
  for (const L of layers) s += L.top;
  // pistons in the housing (top and bottom cuts): bore, piston pushing the pressure plate
  const sq = clamp(o.squeeze || 0), st0 = stack(o)[0];
  for (const sg of [1, -1]) {
    const a = sg * Math.PI / 2, r = 190;
    s += K.poly([W3(r - 24, -62, a), W3(r + 24, -62, a), W3(r + 24, 30, a), W3(r - 24, 30, a)], PAL.ground, ST('hi', 1.2));
    s += K.poly([W3(r - 21, -50, a), W3(r + 21, -50, a), W3(r + 21, st0.y0, a), W3(r - 21, st0.y0, a)], fillFor(o.pistons ? 'lit' : 'hi', 0.8), ST(o.pistons ? 'lit' : 'hi', 1.4));
    // hydraulic fluid behind the piston
    s += K.poly([W3(r - 21, -62, a), W3(r + 21, -62, a), W3(r + 21, -50, a), W3(r - 21, -50, a)], o.hyd ? '#f3a257' : fillFor('lo', 0.5), ST('hi', 0.8));
  }
  // wear pin (top only): fixed to the pressure plate, sticks out of the housing face; shorter as the stack wears
  { const a = Math.PI / 2, r = 244, yEnd = st0.y0 - 52 - 40 - 70 * (1 - clamp(o.wear || 0)) + 70;
    const pinT = o.pin ? 'lit' : 'hi';
    s += cone(K, C, W3(r, st0.y0, a), W3(r, Math.min(-78, yEnd - 40 * (1 - clamp(o.wear || 0))), a), 7, 7, pinT, { sw: 1.3 });
  }
  // fuse plug in the wheel web (top cut): melts and vents
  { const a = Math.PI / 2, pr = 205, py = 318, m = clamp(o.melt || 0);
    s += K.poly([W3(pr - 10, py - 4, a), W3(pr + 10, py - 4, a), W3(pr + 10, py + 30, a), W3(pr - 10, py + 30, a)], o.plug ? mix(fillFor('hi', 0.8), '#f3a257', 0.4 + 0.6 * m) : fillFor('hi', 0.8), ST(o.plug ? 'lit' : 'hi', 1.3));
    if (m > 0.3) for (let k = 0; k < 6; k++) { const u = ((t * 1.4 + k / 6) % 1), q = C.P(W3(pr + 30 + 220 * u, py - 60 * u + 30 * Math.sin(k), a)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(10 + 30 * u)}" fill="url(#puff)" opacity="${f((m - 0.3) * (1 - u) * 0.9)}"/>`; }
  }
  // heat glow over the stack
  if (heat > 0.05) { const c = C.P(W3(190, 150, Math.PI / 2)), c2 = C.P(W3(190, 150, -Math.PI / 2));
    for (const q of [c, c2]) s += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(110 + 40 * heat)}" ry="${f(55 + 20 * heat)}" fill="url(#flameG)" opacity="${f(heat * 0.35)}" style="mix-blend-mode:screen"/>`; }
  return s;
}

// ---- a slice through the wing (view C): airfoil, spars, fuel, slat, double-slotted flap, spoiler, airflow ------------------------
const KC = kit(camera(-16, 14)), CAM_C = camera(-16, 14);
const WC = { C: 4000, D: 1500, alpha: 4 };
const naca = x => { const m = 0.04, pp = 0.4, t = 0.11; const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  const yc = x < pp ? m / pp ** 2 * (2 * pp * x - x * x) : m / (1 - pp) ** 2 * (1 - 2 * pp + 2 * pp * x - x * x); return { u: yc + yt, l: yc - yt * 0.75, c: yc }; };
const foil = (xa, xb, n = 24) => { const xs = range(xa, xb, n).map(x => 0.5 - 0.5 * Math.cos(Math.PI * x)); // cosine spacing in x
  return xs.map(x => [x, naca(x).u]).concat(xs.slice().reverse().map(x => [x, naca(x).l])); };
const xsOf = (a, b, n = 24) => range(Math.acos(1 - 2 * a) / Math.PI, Math.acos(1 - 2 * b) / Math.PI, n).map(s => 0.5 - 0.5 * Math.cos(Math.PI * s));
const piece = (a, b, n = 20) => { const xs = xsOf(a, b, n); return xs.map(x => [x, naca(x).u]).concat(xs.slice().reverse().map(x => [x, naca(x).l])); };
const rot2 = (P, c, a) => P.map(([x, z]) => { const dx = x - c[0], dz = z - c[1]; return [c[0] + dx * Math.cos(a) - dz * Math.sin(a), c[1] + dx * Math.sin(a) + dz * Math.cos(a)]; });
const mov2 = (P, d) => P.map(([x, z]) => [x + d[0], z + d[1]]);
function wingPieces(o) {
  const sl = clamp(o.slat || 0), fl = clamp(o.flap || 0), sp = clamp(o.spoiler || 0);
  const pivot = x => [x, naca(x).c];
  let slat = piece(0, 0.13); slat = mov2(rot2(slat, [0.13, naca(0.13).u], sl * 24 * deg), [-0.05 * sl, -0.035 * sl]);
  const main = piece(0.13, 0.70).concat([]);
  // the upper skin runs on past the main box as a shroud, over the flap cove
  const shroud = xsOf(0.70, 0.76, 6).map(x => [x, naca(x).u]).concat(xsOf(0.70, 0.76, 6).reverse().map(x => [x, naca(x).u - 0.012]));
  const fT = P => mov2(rot2(P, pivot(0.72), -fl * 20 * deg), [0.11 * fl, -0.03 * fl]);
  const fore = fT(piece(0.72, 0.87));
  const aftEnd = fT([[0.87, naca(0.87).c]])[0];
  const aft = rot2(fT(piece(0.87, 1.0, 14)), aftEnd, -fl * 18 * deg).map(([x, z]) => [x + 0.02 * fl, z - 0.006 * fl]);
  const spoil = rot2(xsOf(0.58, 0.70, 8).map(x => [x, naca(x).u + 0.002]).concat(xsOf(0.58, 0.70, 8).reverse().map(x => [x, naca(x).u - 0.01])), [0.58, naca(0.58).u], sp * 50 * deg);
  return { slat, main, shroud, fore, aft, spoil };
}
function viewC(t, o = {}) {
  const K = KC, C = WC.C, D = WC.D, al = -(o.alpha === undefined ? WC.alpha : o.alpha) * deg;
  const W = P => rot2(P, [0.25, 0], al).map(([x, z]) => [x * C, z * C]);          // chord units to mm, with the angle of attack
  const M = (x, z, y) => [x, y, z];
  const pcs = wingPieces(o), lit = k => o.lit && o.lit[k];
  const parts = [['slat', pcs.slat], ['main', pcs.main], ['shroud', pcs.shroud], ['fore', pcs.fore], ['aft', pcs.aft], ['spoiler', pcs.spoil]].map(([k, P]) => [k, W(P)]);
  const toneOf = k => lit(k === 'fore' || k === 'aft' ? 'flap' : k === 'shroud' ? 'main' : k) ? 'lit' : 'mid';
  let s = '';
  // back outlines and the extruded sides of every piece, then all the cut faces in front
  for (const [k, P] of parts) s += K.line(P.concat([P[0]]).map(([x, z]) => M(x, z, D)), ST('lo', 0.9, 0.5));
  for (const [k, P] of parts) { const tn = toneOf(k);
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; const q = [M(a[0], a[1], 0), M(b[0], b[1], 0), M(b[0], b[1], D), M(a[0], a[1], D)];
      const fc = K.face(q, tn, { sw: 0.6, stroke: false }); s += fc; } }
  for (const [k, P] of parts) { const tn = toneOf(k); s += K.cut(P.map(([x, z]) => M(x, z, 0)), tn === 'lit' ? 'lit' : 'hi', 1.6);
    // a few long edges running back along the span
    for (const i of [0, Math.floor(P.length / 4), Math.floor(P.length / 2), P.length - 1]) { const a = P[i]; s += K.line([M(a[0], a[1], 0), M(a[0], a[1], D)], ST(tn === 'lit' ? 'lit' : 'lo', 0.9, 0.7)); } }
  // inside the main box: front and rear spars, fuel between them
  const box = (x0, x1, ins) => W(xsOf(x0, x1, 10).map(x => [x, naca(x).u - ins]).concat(xsOf(x0, x1, 10).reverse().map(x => [x, naca(x).l + ins])));
  if (o.fuel) s += K.poly(box(0.19, 0.61, 0.008).map(([x, z]) => M(x, z, -1)), mix(PAL.ground, PAL.dim, 0.42 * clamp(o.fuel)), ST('lo', 1, 0.9));
  for (const x0 of [0.17, 0.62]) s += K.poly(box(x0, x0 + 0.02, 0.003).map(([x, z]) => M(x, z, -2)), fillFor(lit('spar') ? 'lit' : 'hi', 0.9), ST(lit('spar') ? 'lit' : 'hi', 1.3));
  // airflow: streamlines that follow the wing and leave it pushed downward; dashes travel faster over the top
  if (o.flow) {
    const allP = parts.filter(([k]) => k !== 'spoiler' || (o.spoiler || 0) < 0.05).map(p => p[1]).flat();
    const xle = Math.min(...allP.map(p => p[0])), xte = Math.max(...allP.map(p => p[0]));
    const env0 = (x, up) => { let best = null; for (const [, P] of parts) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const z = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); if (best === null || (up ? z > best : z < best)) best = z; } } return best; };
    // sample both envelopes, bridge the gaps between pieces and smooth them, so the flow never steps
    const NS = 120, gx = range(xle, xte, NS), smooth = up => { const a = gx.map(x => env0(x, up)); for (let i = 0; i <= NS; i++) if (a[i] === null) { let l = i, r = i; while (l > 0 && a[l] === null) l--; while (r < NS && a[r] === null) r++; a[i] = a[l] !== null && a[r] !== null ? lerp(a[l], a[r], (i - l) / Math.max(1, r - l)) : (a[l] !== null ? a[l] : a[r]); }
      return a.map((_, i) => { let s = 0, w = 0; for (let k = -4; k <= 4; k++) { const j = Math.min(NS, Math.max(0, i + k)), q = Math.exp(-k * k / 8); s += a[j] * q; w += q; } return s / w; }); };
    const EU = smooth(true), EL = smooth(false);
    const env = (x, up) => { const u = (x - xle) / (xte - xle) * NS, i = Math.max(0, Math.min(NS - 1, Math.floor(u))), E = up ? EU : EL; return lerp(E[i], E[i + 1], Math.min(1, Math.max(0, u - i))); };
    const zle = env(xle + 1, true), dte = (env(xte - 1, true) + env(xte - 1, false)) / 2, slope = (dte - (env(xte - 0.12 * C, true) + env(xte - 0.12 * C, false)) / 2) / (0.12 * C);
    const lift = 0.5 + 0.5 * clamp(o.flap || 0) - 0.9 * clamp(o.spoiler || 0);
    const dwn = x => x > xte ? slope * 0.9 * C * (1 - Math.exp(-(x - xte) / (0.9 * C))) : 0;
    const line = (d, up) => { const w = Math.exp(-Math.abs(d) / (0.9 * C)), pts = [], e0 = env(xle, up), e1 = env(xte, up);
      for (let x = xle - 1.3 * C; x <= xte + 1.9 * C; x += C / 40) {
        const base = x < xle ? e0 - 0.05 * C * lift * (1 - Math.exp((x - xle) / (0.6 * C))) : x > xte ? e1 + dwn(x) : env(x, up);
        pts.push([x, w * base + (1 - w) * 0.6 * dwn(x) + (up ? d : -d)]); }
      return pts; };
    const speedUp = 1 + 0.4 * lift;
    for (const [d, up] of [[0.06, 1], [0.2, 1], [0.4, 1], [0.65, 1], [0.06, 0], [0.22, 0], [0.45, 0]]) {
      const pts = line(d * C, up), v = up ? 60 * speedUp : 60;
      s += `<polyline points="${K.pts(pts.map(([x, z]) => M(x, z, -30)))}" fill="none" stroke="${PAL.dim}" stroke-opacity="0.85" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-dasharray="22 16" stroke-dashoffset="${f(-(t * v) % 38)}" stroke-linecap="round"/>`; }
  }
  // pressure: suction pulling up on top (long near the front), a push from below
  if (o.pressure) { const k = clamp(o.pressure) * (1 + 0.6 * clamp(o.flap || 0)) * (1 - 0.85 * clamp(o.spoiler || 0));
    const arrow = (a, b, tone, sw) => { const d = norm(sub(b, a)), n = [d[2], 0, -d[0]], hl = Math.min(Math.hypot(...sub(b, a)) * 0.45, C * 0.04);
      return K.line([a, b], ST(tone, sw)) + K.poly([b, add(b, add(scl(d, -hl), scl(n, hl * 0.5))), add(b, add(scl(d, -hl), scl(n, -hl * 0.5)))], tone === 'lit' ? PAL.lit : PAL.line, ST(tone, 1)); };
    for (const x of [0.06, 0.14, 0.24, 0.35, 0.46, 0.57]) { const [p] = W([[x, naca(x).u]]), L = C * 0.32 * k * Math.pow(1 - x, 1.6) + C * 0.04 * k;
      const [q] = W([[x, naca(x).u + L / C]]); s += arrow(M(p[0], p[1], -40), M(q[0], q[1], -40), 'lit', 2.4); }
    for (const x of [0.2, 0.4, 0.6]) { const [p] = W([[x, naca(x).l]]), [q] = W([[x, naca(x).l - 0.09 * k]]); s += arrow(M(q[0], q[1], -40), M(p[0], p[1], -40), 'hi', 2); }
  }
  if (o.lift) { const a = M(0.3 * C, 0.03 * C, -60), b = M(0.3 * C, 0.03 * C + 0.42 * C * clamp(o.lift), -60), d = [0, 0, 1];
    s += K.line([a, b], `stroke="${PAL.lit}" stroke-width="7" vector-effect="non-scaling-stroke" stroke-linecap="round"`) + K.poly([add(b, [0, 0, 260]), add(b, [-150, 0, 0]), add(b, [150, 0, 0])], PAL.lit, ''); }
  return s;
}

// ---- the engine cut in half along its axis (view E): fan, core, bypass duct, thrust reverser ------------------------------
// Profiles are [x, r]: x aft from the inlet lip, r out from the axis. The front half (y < 0) is cut away: each part shows
// its hatched cut face at the top and the bottom, and its back half as arcs.
const KE = kit(camera(-14, 10)), CAM_E = camera(-14, 10), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
function viewE(t, o = {}) {
  const K = KE, rv = clamp(o.rev || 0), slide = 650 * rv, spin = o.fanSpin || 0;
  const Lt = k => o.lit && o.lit[k];
  const W3 = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)];       // a = +90deg top cut, -90deg bottom cut, 0 straight back
  const H = Math.PI / 2;
  let back = '', cuts = '';
  const part = (prof, tone, { arcs = true, fill = null, sw = 1.5 } = {}) => {
    if (arcs) { const rs = prof.map(p => p[1]), rmax = Math.max(...rs);
      for (const [x, r] of prof) if (r === rmax || r === Math.min(...rs)) back += K.line(range(-H, H, 28).map(a => W3(x, r, a)), ST('lo', 0.8, 0.35)); }
    for (const sg of [1, -1]) { const q = prof.map(([x, r]) => W3(x, r, sg * H)); cuts += fill ? K.poly(q, fill, ST(tone, sw)) : K.cut(q, tone, sw); }
  };
  const T = k => Lt(k) ? 'lit' : 'hi';
  // fixed structure: inlet and fan cowl, fan case, cascades, core cowl, core, plug, shaft
  part([[0, 860], [120, 930], [500, 1000], [1300, 1020], [1600, 1010], [1600, 985], [1500, 905], [1450, 800], [600, 790], [150, 805], [40, 830]], T('cowl'));
  part([[1600, 975], [2250, 975], [2250, 885], [1600, 885]], Lt('cascade') ? 'lit' : 'hi', { arcs: rv > 0.05 });
  part([[900, 520], [1600, 562], [2600, 545], [3150, 470], [3700, 392], [3700, 352], [3150, 380], [2600, 430], [1600, 440], [1000, 430], [900, 470]], T('core'));
  part([[1000, 330], [3700, 330], [3700, 300], [2600, 270], [1600, 220], [1000, 250]], 'mid');
  part([[3700, 330], [4000, 250], [4300, 120], [4420, 40], [4420, 0], [3700, 0]], Lt('nozzle') ? 'lit' : 'mid', { arcs: true });
  part([[420, 0], [430, 120], [500, 230], [620, 260], [3700, 120], [3700, 60], [620, 60], [420, 0]], Lt('shaft') ? 'lit' : 'mid', { arcs: false });
  // spinner and fan blades (cut silhouettes top and bottom)
  part([[0, 0], [60, 90], [200, 190], [420, 255], [560, 262], [560, 0]], 'mid', { arcs: false });
  part([[440, 262], [640, 262], [700, 785], [520, 785]], Lt('fan') ? 'lit' : 'hi', { arcs: false });
  // compressor and turbine stages inside the core: rows of short blades
  for (const [x, r0, r1] of [[1100, 260, 420], [1220, 255, 415], [1340, 245, 410], [1460, 235, 400], [1580, 225, 395], [1700, 218, 390], [2600, 270, 430], [2760, 275, 425], [2920, 285, 420], [3080, 300, 410]])
    for (const sg of [1, -1]) { const on = Lt(x < 2000 ? 'comp' : 'turb'); cuts += K.line([W3(x, r0, sg * H), W3(x + 40, r1, sg * H)], on ? ST('lit', 2.2) : ST('lo', 1.2, 0.9)); }
  // combustor: a hot band in the core
  for (const sg of [1, -1]) cuts += K.poly([[1900, 260], [2400, 260], [2400, 400], [1900, 400]].map(([x, r]) => W3(x, r, sg * H)), PAL.ground, Lt('comb') ? ST('lit', 2.2) : ST('lo', 1, 0.8)) + K.poly([[1980, 300], [2330, 300], [2330, 360], [1980, 360]].map(([x, r]) => W3(x, r, sg * H)), PAL.ground, ST('lit', 1.4));
  // fan blades in the back half, turning (the fan keeps its direction)
  for (let k = 0; k < 24; k++) { const a = ((spin + k * 2 * Math.PI / 24) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; if (Math.abs(a) > H) continue;
    back += K.line([W3(560, 265, a), W3(600, 780, a)], ST(Lt('fan') ? 'lit' : 'lo', 1, 0.6)); }
  // the translating sleeve slides aft; blocker doors swing into the duct, pulled by drag links on the core cowl
  const sl = [[1600, 1010], [2300, 940], [3000, 760], [3150, 700], [3150, 688], [2300, 768], [1640, 800], [1640, 990], [1600, 990]].map(([x, r]) => [x + slide, r]);
  // cascade vanes: curved slats that turn the air out and forward
  for (let k = 0; k < 7; k++) { const x = 1650 + k * 85; for (const sg of [1, -1]) cuts += K.line([W3(x + 40, 890, sg * H), W3(x + 10, 930, sg * H), W3(x - 30, 970, sg * H)], ST(Lt('cascade') ? 'lit' : 'hi', 1.2)); }
  part(sl, Lt('sleeve') ? 'lit' : 'hi');
  const da = rv * 76 * deg, xh = 1645 + slide, rh = 796, dl = 262, dt = 34;
  const dpt = (u, v) => [xh + u * Math.cos(da) + v * Math.sin(da), rh - u * Math.sin(da) + v * Math.cos(da)];
  const door = [dpt(0, 0), dpt(dl, 0), dpt(dl, -dt), dpt(0, -dt)];
  const dTone = Lt('door') ? 'lit' : 'hi';
  part(door, dTone, { arcs: false });
  const dEnd = dpt(0.5 * dl, -dt), anchor = [1950, 556];
  for (const sg of [1, -1]) cuts += K.line([W3(dEnd[0], dEnd[1], sg * H), W3(anchor[0], anchor[1], sg * H)], ST(dTone, 2.2));
  // airflow in the cut plane: bypass air aft (or turned out and forward), core air aft
  let air = '';
  if (o.flow) {
    const path = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 12; j++) { const u = j / 12; out.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); } out.push(pts[pts.length - 1]); return out; };
    const fwd = path([[-500, 700], [700, 680], [1600, 680], [2600, 640], [3600, 610], [4900, 600]]);
    const rev = path([[-500, 700], [700, 680], [1450, 690], [1800, 860], [1950, 1040], [1600, 1400], [1150, 1750]]);
    const w = sm((rv - 0.45) / 0.5);
    const core = path([[-500, 380], [600, 330], [1000, 380], [2600, 360], [3700, 360], [4900, 340]]);
    const dash = (P, sg, col, wdt, v, op = 1) => `<polyline opacity="${f(op)}" points="${K.pts(P.map(([x, r]) => [x, -40, sg * r]))}" fill="none" stroke="${col}" stroke-width="${wdt}" vector-effect="non-scaling-stroke" stroke-dasharray="24 16" stroke-dashoffset="${f(-(t * v) % 40)}" stroke-linecap="round"/>`;
    const head = (P, sg, col, op = 1) => { const a = P[P.length - 2], b = P[P.length - 1], A = [a[0], -40, sg * a[1]], B = [b[0], -40, sg * b[1]], d = norm(sub(B, A)), n = [-d[2], 0, d[0]];
      return `<g opacity="${f(op)}">` + K.poly([add(B, scl(d, 140)), add(B, scl(n, 90)), add(B, scl(n, -90))], col, '') + '</g>'; };
    const rc = Lt('flow') ? PAL.lit : PAL.dim;
    for (const sg of [1, -1]) { if (w < 1) air += dash(fwd, sg, PAL.dim, 3, 90, 1 - w) + head(fwd, sg, PAL.dim, 1 - w); if (w > 0) air += dash(rev, sg, rc, 3, 90, w) + head(rev, sg, rc, w); air += dash(core, sg, PAL.line, 2, 60) + head(core, sg, PAL.line); }
  }
  return back + cuts + air;
}
const viewD = (t, o = {}) => viewA(t, Object.assign({}, o, { high: 1 }));

// ---- one main landing gear leg, close up (view G) ----------------------------------------------------------------------
// Local frame: origin on the trunnion axis, x forward-aft along that axis, +y inboard, z up. The oleo strut is cut open on
// its front half: nitrogen above, oil below, the orifice plate between them, the chrome piston sliding up into it.
// o.comp 0..1 strut compressed; o.retract 0..1 leg swung inboard into the belly (88 deg); o.knee 0..1 side brace folded;
// o.jet 0..1 oil spurting through the orifice; o.lit: oil, gas, piston, links, brace, actuator, seal, orifice, hyd, wheels
const CAM_G = camera(-42, 14), KG = kit(CAM_G);
function viewG(t, o = {}) {
  const C0 = CAM_G, comp = clamp(o.comp || 0), rt = clamp(o.retract || 0), th = rt * 88 * deg, lit = k => o.lit && o.lit[k];
  const E = 330 * (1 - comp), P0 = -470 - E, zA = P0 - 700, gland = -1000;
  const C = rotCam(C0, [1, 0, 0], th, [0, 0, 0]), K = C === C0 ? KG : kit(C);
  const hv = norm([C0.d[0], C0.d[1], 0]), e1 = norm(cross([0, 0, 1], hv));          // toward the viewer, and across the screen
  const it = [], put = (svg, p, Ck = C) => it.push({ svg, d: Ck.D(p) });
  // fixed structure (camera C0): wing lower skin and the belly panel with the wheel well opening, trunnion fittings
  const KF = KG;
  { const skin = [[-1500, -2600, 380], [1500, -2600, 380], [1500, 900, 380], [-1500, 900, 380]], web = [[560, -2600, 380], [560, 900, 380], [560, 900, 1150], [560, -2600, 1150]];
    put(KF.poly(web, fillFor('mid', 0.6), `fill-opacity="0.3" ${ST('lo', 1.1)}`) + KF.poly(skin, fillFor('mid', 0.6), `fill-opacity="0.3" ${ST('mid', 1.2)}`), [0, -900, 900], C0);
    // belly skin with the round opening the outer tyre fills when the gear is up
    const zb = -690, hc = [0, 1480, zb], hole = range(0, 2 * Math.PI, 48).map(a => add(hc, [590 * Math.cos(a), 590 * Math.sin(a), 0]));
    const pan = [[-1500, 820, zb], [1500, 820, zb], [1500, 2700, zb + 120], [-1500, 2700, zb + 120]];
    put(KF.poly(pan, fillFor('mid', 0.6), `fill-opacity="0.45" ${ST('mid', 1.3)}`) + KF.poly(hole, PAL.ground, ST(lit('seal') ? 'lit' : 'hi', lit('seal') ? 3 : 1.6)) +
      KF.line(range(0, 2 * Math.PI, 48).map(a => add(hc, [640 * Math.cos(a), 640 * Math.sin(a), 0])), ST(lit('seal') ? 'lit' : 'lo', lit('seal') ? 2.2 : 1, 0.9)), [0, 1600, zb], C0);
    for (const x of [-420, 420]) put(KF.prism([[-140, -110], [140, -110], [140, 250], [-140, 250]], (u, v, w) => [x + w, u, v], -90, 90, 'mid'), [x, 0, 60], C0); }
  // the leg (camera C, turned with the retraction)
  const W3 = (z, r, a) => add(add(scl(e1, r * Math.cos(a)), scl(hv, -r * Math.sin(a))), [0, 0, z]);   // a in [0, pi]: the back half
  const BK = [], CT = [];
  const part = (prof, tone, { fill = null, arcs = true } = {}) => { let back = '', cut = '';
    if (arcs) { const rs = prof.map(p => p[1]), rmax = Math.max(...rs); for (const [z, r] of prof) if (r === rmax) back += K.line(range(0, Math.PI, 24).map(a => W3(z, r, a)), ST('lo', 0.8, 0.5));
      const zs = prof.filter(p => p[1] === rmax).map(p => p[0]); if (zs.length >= 2) { const z0 = Math.min(...zs), z1 = Math.max(...zs), A = range(0, Math.PI, 24);
        back = K.poly(A.map(a => W3(z0, rmax, a)).concat(A.slice().reverse().map(a => W3(z1, rmax, a))), tone === 'lit' ? mix(PAL.ground, PAL.lit, 0.6) : fillFor('mid', 0.45), tone === 'lit' ? ST('lit', 1) : `fill-opacity="0.7" ${ST(tone, 0.8, 0.6)}`) + back; } }
    for (const a of [0, Math.PI]) { const q = prof.map(([z, r]) => W3(z, r, a)); cut += fill ? K.poly(q, fill, ST(tone, 1.4)) : K.cut(q, tone, 1.5); }
    BK.push(back); CT.push(cut); return ''; };
  const T = k => lit(k) ? 'lit' : 'hi';
  // inside first: gas, oil, then the walls cut over them
  const zOil = -360 + 150 * comp, oilC = lit('oil') ? PAL.lit : mix(PAL.ground, PAL.dim, 0.38), gasC = lit('gas') ? mix(PAL.ground, PAL.dim, 0.62) : mix(PAL.ground, PAL.dim, 0.14);
  const slabIn = (z0, z1, r, col) => { let s = ''; const A = range(0, Math.PI, 24);
    s += K.poly(A.map(a => W3(z0, r, a)).concat(A.slice().reverse().map(a => W3(z1, r, a))), col, '');        // back wall of the volume
    s += K.poly([W3(z0, r, 0), W3(z1, r, 0), W3(z1, r, Math.PI), W3(z0, r, Math.PI)], col, ''); return s; };  // the cut plane
  // walls: outer cylinder with its top cap and gland nut, the orifice plate on its support tube, the piston tube
  part([[-60, 0], [-60, 128], [gland + 40, 128], [gland + 40, 100], [-105, 100], [-105, 0]], T('cylinder'));
  part([[gland + 40, 88], [gland + 40, 128], [gland, 128], [gland, 88]], 'hi', { arcs: false });
  part([[-420, 22], [-420, 100], [-445, 100], [-445, 22]], T('orifice'), { arcs: false });
  part([[-445, 30], [-445, 42], [P0 + 10, 42], [P0 + 10, 30]], 'mid', { arcs: false });     // orifice support tube
  part([[P0, 70], [P0, 96], [zA + 60, 96], [zA + 60, 70]], T('piston'));
  part([[P0, 30], [P0, 96], [P0 - 30, 96], [P0 - 30, 30]], T('piston'), { arcs: false });   // piston head
  // back walls, then the gas and oil inside, then the cut faces over them
  let leg = BK.join('') + slabIn(-105, zOil, 100, gasC) + slabIn(zOil, P0, 100, oilC) + slabIn(P0 - 30, zA + 80, 70, oilC);
  // nitrogen: a few small rings in the gas space
  for (let k = 0; k < 8; k++) { const z = -140 - (k % 4) / 4 * Math.max(0, -110 - zOil - 30) - 15, q = K.P(W3(z, 22 + (k * 23) % 62, Math.PI * (0.15 + 0.7 * ((k * 0.37) % 1))));
    leg += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="11" fill="none" ${ST(lit('gas') ? 'hi' : 'lo', 1, 0.8)}/>`; }
  leg += CT.join('');
  // oil spurting up through the orifice as the strut closes
  if (o.jet) { const j = clamp(o.jet); for (let k = 0; k < 7; k++) { const u = ((t * 2.2 + k / 7) % 1), q = K.P(W3(-445 + 40 + 160 * u, 12 * Math.sin(k * 2.1), Math.PI / 2));
    leg += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="11" ry="${f(26 * (1 - u) + 6)}" fill="${PAL.lit}" opacity="${f(j * (1 - u))}"/>`; } }
  put(leg, [0, 0, -600]);
  // axle, two wheels with brakes
  const axL = 430 + 210 + 40;
  put(cone(K, C, [0, -axL, zA], [0, axL, zA], 70, 70, T('piston'), {}), [0, 0, zA]);
  for (const sg of [-1, 1]) { const c = [0, sg * 430, zA]; if (o.noNear && sg === -1) continue;
    put(tyre(K, C, c, 565, 420, lit('wheels') ? 'lit' : 'hi', -(o.roll || 0) / 565, {}) + cone(K, C, add(c, [0, -sg * 220, 0]), add(c, [0, -sg * 260, 0]), 250, 250, lit('hyd') ? 'lit' : 'mid', { sw: 1 }), c); }
  // torque links on the front of the strut: upper on the cylinder, lower on the piston, hinged at an apex pointing forward
  { const fx = [-1, 0, 0], yv = [0, 1, 0], U = [-140, 0, gland - 10], Lw = [-105, 0, zA + 210], m = scl(add(U, Lw), 0.5), dd = Math.hypot(...sub(U, Lw)), Ll = 390;
    const off = Math.sqrt(Math.max(0, Ll * Ll - dd * dd / 4)), Ap = add(m, scl(fx, off));
    const lt = lit('links') ? 'lit' : 'hi'; let s = '';
    const bar = (a, b, w, y) => { const dv = norm(sub(b, a)), nv = norm(cross(dv, yv)); return [add(a, scl(nv, w)), add(b, scl(nv, w)), add(b, scl(nv, -w)), add(a, scl(nv, -w))].map(p => add(p, [0, y, 0])); };
    const ys = [-75, 75].sort((p, q) => C.D([0, p, 0]) - C.D([0, q, 0]));
    const pf = lt === 'lit' ? [PAL.lit, `stroke="${PAL.ground}" stroke-width="1.4" vector-effect="non-scaling-stroke"`] : [fillFor('hi', 0.8), ST('hi', 1.5)];
    for (const y of ys) s += K.poly(bar(U, Ap, 46, y), pf[0], pf[1]) + K.poly(bar(Ap, Lw, 46, y), pf[0], pf[1]);
    for (const p of [U, Ap, Lw]) s += cone(K, C, add(p, [0, -115, 0]), add(p, [0, 115, 0]), 34, 34, lt, { sw: 1.2, solid: lt === 'lit' ? PAL.lit : undefined });
    put(s, add(Ap, [-300, 0, 0])); }
  // brake hydraulic line down the back of the leg
  put(K.line([W3(-300, 150, Math.PI / 2), W3(gland, 150, Math.PI / 2), W3(zA + 300, 120, Math.PI / 2), [0, 200, zA + 120]], ST(lit('hyd') ? 'lit' : 'lo', lit('hyd') ? 2.4 : 1.2)), [0, 0, -900]);
  // side brace: from the leg up to the wing, folding at a knee; actuator from the body to an arm on the leg
  const legPt = p => C.T ? rotV(p, [1, 0, 0], th) : p;            // a leg point in fixed coordinates
  { const A0 = legPt([0, 140, -560]), B0 = [0, 1200, 300], L1 = 760, L2 = 760, d = Math.hypot(...sub(B0, A0)), mid = scl(add(A0, B0), 0.5);
    const kOff = Math.sqrt(Math.max(0, L1 * L1 - d * d / 4)) + 0, dirN = norm(cross(sub(B0, A0), [1, 0, 0]));
    const Kn = add(mid, scl(dirN, -Math.max(kOff, 40 + 500 * clamp(o.knee || 0))));
    const bt = lit('brace') ? 'lit' : 'mid';
    const bs = { solid: bt === 'lit' ? PAL.lit : undefined };
    put(cone(KG, C0, A0, Kn, 55, 55, bt, bs) + cone(KG, C0, Kn, B0, 55, 55, bt, bs) + cone(KG, C0, add(Kn, [-120, 0, 0]), add(Kn, [120, 0, 0]), 45, 45, bt, bs), [0, 700, 0], C0);
    const R0 = legPt([0, 230, -150]), R1 = [0, 1000, 520], at = lit('actuator') ? 'lit' : 'mid', mR = add(R1, scl(norm(sub(R0, R1)), 520));
    const as = { solid: at === 'lit' ? PAL.lit : undefined };
    put(cone(KG, C0, R1, mR, 75, 75, at, as) + cone(KG, C0, mR, R0, 40, 40, at, as), [0, 800, 300], C0); }
  // trunnion pin through the fittings
  put(cone(K, C, [-620, 0, 0], [620, 0, 0], 85, 85, T('piston'), {}), [0, 0, 0]);
  it.sort((a, b) => a.d - b.d);
  return it.map(i => i.svg).join('');
}
// ---- the flight deck (view H) ------------------------------------------------------------------------------------------
// Local frame: x to the right (captain on the left, x < 0), y forward toward the windscreen, z up from the floor. Seen from
// behind and above the seats. Screens draw live content in their own plane: PFD (horizon, speed and altitude tapes), ND
// (route map), engine display (two N1 dials). o.pitchIn / o.rollIn move the yokes (-1..1); o.thr 0..1 thrust levers (idle to
// takeoff); o.rev reverse levers up; o.flapL 0..1 flap lever; o.sbk 0..1 speedbrake lever; o.trimSpin wheel angle;
// o.bank (deg), o.pitch2 (deg) for the PFD; o.ap 1 autopilot engaged; o.spd, o.alt, o.hdg for the MCP windows.
// o.lit: yokes, levers, thrust, flapL, sbk, screens, pfd, nd, eng, mcp, cdu, trim, tiller, pedals, overhead
const CAM_H = camera(-14, 27), KH = kit(CAM_H);
function clipRect(P, x0, y0, x1, y1) {          // Sutherland-Hodgman against an axis-aligned box, 2D
  const edge = (P, inside, cut) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = inside(a), ib = inside(b);
    if (ia) out.push(a); if (ia !== ib) out.push(cut(a, b)); } return out; };
  const lx = (a, b, x) => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])], ly = (a, b, y) => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y];
  P = edge(P, p => p[0] >= x0, (a, b) => lx(a, b, x0)); if (!P.length) return P; P = edge(P, p => p[0] <= x1, (a, b) => lx(a, b, x1)); if (!P.length) return P;
  P = edge(P, p => p[1] >= y0, (a, b) => ly(a, b, y0)); if (!P.length) return P; return edge(P, p => p[1] <= y1, (a, b) => ly(a, b, y1));
}
function viewH(t, o = {}) {
  const K = KH, C = CAM_H, lit = k => o.lit && o.lit[k], it = [], put = (svg, p) => it.push({ svg, d: C.D(p) });
  const SOL = col => `fill="${col}" stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"`;
  // a flat face: centre c, unit axes u (right) and v (up on the face); F(x, y) is a point on it in mm
  const face = (c, u, v) => (x, y) => add(c, add(scl(u, x), scl(v, y)));
  const quad = (F, x0, y0, x1, y1) => [F(x0, y0), F(x1, y0), F(x1, y1), F(x0, y1)];
  // text drawn in a face's own plane
  const txt = (F, x, y, size, str, { fill = PAL.line, anchor = 'middle', w = 700 } = {}) => { const O = K.P(F(x, y)), U = sub(K.P(F(x + 1, y)), O), V = sub(K.P(F(x, y - 1)), O);
    return `<text transform="matrix(${f(U[0])} ${f(U[1])} ${f(V[0])} ${f(V[1])} ${f(O[0])} ${f(O[1])})" font-size="${size}" font-weight="${w}" text-anchor="${anchor}" fill="${fill}" font-family="Barlow Condensed">${str}</text>`; };
  const pl = (F, P2, fill, st = '') => K.poly(P2.map(([x, y]) => F(x, y)), fill, st);
  const ln = (F, P2, st) => K.line(P2.map(([x, y]) => F(x, y)), st);
  const tilt = (a) => [0, Math.cos(a), Math.sin(a)];          // a unit vector in the y-z plane, a from the floor
  // floor and side walls
  put(K.poly([[-1150, -700, 0], [1150, -700, 0], [1150, 1500, 0], [-1150, 1500, 0]], fillFor('deep', 0.5), `fill-opacity="0.5" ${ST('lo', 1)}`), [0, 0, -500]);
  for (const sx of [-1, 1]) { const x = sx * 1150; put(K.poly([[x, -700, 0], [x, 1500, 0], [x, 1500, 1350], [x, 1150, 1750], [x, -700, 1900]], fillFor('lo', 0.5), `fill-opacity="0.35" ${ST('lo', 1)}`) +
    K.poly([[x, 350, 1150], [x, 1100, 1150], [x, 1050, 1560], [x, 350, 1640]], PAL.ground, ST('mid', 1.2)) + K.poly([[x, -350, 1150], [x, 250, 1150], [x, 250, 1650], [x, -350, 1700]], PAL.ground, ST('mid', 1.2)), [x, 400, -2e4]); }
  // windscreen: two front panes each side of the centre post, leaning back, with a frame
  const wsB = 1460, wsT = 1240;
  put([[-1150, -560], [-560, -40], [40, 560], [560, 1150]].map(([x0, x1]) => K.poly([[x0, wsB, 1260], [x1, wsB, 1260], [x1, wsT, 1700], [x0, wsT, 1700]], mix(PAL.ground, PAL.dim, 0.12), ST('mid', 1.4))).join(''), [0, wsB, 1500]);
  // main instrument panel, leaning back 12 degrees, and the glareshield above it
  const pa = (90 - 12) * deg, pv = tilt(pa), pu = [1, 0, 0], PF = face([0, 1330, 930], pu, pv);
  put(K.poly(quad(PF, -1080, -330, 1080, 270), fillFor('mid', 0.5), `fill-opacity="0.85" ${ST('mid', 1.4)}`) + K.poly([PF(-260, -330), PF(260, -330), PF(260, -600), PF(-260, -600)], fillFor('mid', 0.45), `fill-opacity="0.85" ${ST('mid', 1.2)}`), [0, 1400, 900]);
  // six screens
  const scr = (cx, cy, key) => { const on = lit('screens') || lit(key), F2 = (x, y) => PF(cx + x, cy + y);
    return K.poly(quad(F2, -112, -112, 112, 112), fillFor('hi', 0.7), ST(on ? 'lit' : 'hi', on ? 2.6 : 1.4)) + K.poly(quad(F2, -100, -100, 100, 100), '#0d2350', ''); };
  const pfd = (cx, cy) => { const F2 = (x, y) => PF(cx + x, cy + y), b = (o.bank || 0) * deg, p = (o.pitch2 || 0) * 4;
    const d = [Math.cos(b), -Math.sin(b)], n = [Math.sin(b), Math.cos(b)], c0 = [-p * n[0], -p * n[1]], L = 400;
    const half = sg => [add2(c0, scl2(d, -L)), add2(c0, scl2(d, L)), add2(add2(c0, scl2(d, L)), scl2(n, sg * L)), add2(add2(c0, scl2(d, -L)), scl2(n, sg * L))];
    let s = pl(F2, clipRect(half(1), -62, -82, 62, 82), mix(PAL.ground, PAL.dim, 0.55)) + pl(F2, clipRect(half(-1), -62, -82, 62, 82), '#2a2440');
    for (const k of [-2, -1, 1, 2]) { const q = add2(c0, scl2(n, k * 20)); const a = clipRect([add2(q, scl2(d, -14 - 6 * (k % 2 === 0))), add2(q, scl2(d, 14 + 6 * (k % 2 === 0))), add2(q, scl2(d, 14 + 6 * (k % 2 === 0)))], -62, -82, 62, 82); if (a.length > 1) s += ln(F2, a.slice(0, 2), ST('hi', 1)); }
    s += ln(F2, [[-36, 0], [-12, 0], [-12, -7]], `stroke="${PAL.lit}" stroke-width="3" fill="none" vector-effect="non-scaling-stroke"`) + ln(F2, [[36, 0], [12, 0], [12, -7]], `stroke="${PAL.lit}" stroke-width="3" fill="none" vector-effect="non-scaling-stroke"`);
    s += pl(F2, [[-98, -82], [-66, -82], [-66, 82], [-98, 82]], '#0d2350', ST('lo', 1)) + pl(F2, [[66, -82], [98, -82], [98, 82], [66, 82]], '#0d2350', ST('lo', 1));
    s += txt(F2, -82, -4, 15, String(Math.round(o.spd || 250))) + txt(F2, 82, -4, 13, String(Math.round(o.alt2 || 36000)));
    return s; };
  const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]], scl2 = (a, k) => [a[0] * k, a[1] * k];
  const nd = (cx, cy) => { const F2 = (x, y) => PF(cx + x, cy + y); let s = ln(F2, range(Math.PI * 0.2, Math.PI * 0.8, 24).map(a => [80 * Math.cos(a), -70 + 120 * Math.sin(a) * 0.9]), ST('hi', 1.2));
    for (let k = 0; k < 13; k++) { const a = Math.PI * (0.2 + 0.6 * k / 12); s += ln(F2, [[80 * Math.cos(a), -70 + 108 * Math.sin(a)], [86 * Math.cos(a), -70 + 116 * Math.sin(a)]], ST('hi', 1)); }
    const sh = ((t * 6) % 40); s += ln(F2, [[0, -70], [0, -40 + 0], [20, 10], [-10, 70]], `stroke="${PAL.lit}" stroke-width="2.6" fill="none" vector-effect="non-scaling-stroke"`);
    for (const q of [[20, 10], [-10, 70]]) s += pl(F2, [[q[0], q[1] + 7], [q[0] + 6, q[1] - 5], [q[0] - 6, q[1] - 5]], 'none', ST('hi', 1.2));
    s += pl(F2, [[0, -62], [-9, -78], [9, -78]], PAL.line, '') + txt(F2, 0, 80, 13, `HDG ${String(Math.round(o.hdg === undefined ? 90 : o.hdg)).padStart(3, '0')}`); return s; };
  const eng = (cx, cy) => { const F2 = (x, y) => PF(cx + x, cy + y); let s = '';
    for (const gx of [-45, 45]) { const a0 = Math.PI * 1.15, a1 = Math.PI * -0.15, n1 = clamp(o.thr === undefined ? 0.2 : o.thr) * 0.8 + 0.18;
      s += ln(F2, range(a0, a1, 20).map(a => [gx + 34 * Math.cos(a), 35 + 34 * Math.sin(a)]), ST('hi', 1.2));
      s += pl(F2, [[gx, 35], [gx + 34 * Math.cos(lerp(a0, a1, n1)) + 2, 35 + 34 * Math.sin(lerp(a0, a1, n1))], [gx + 34 * Math.cos(lerp(a0, a1, n1)) - 2, 35 + 34 * Math.sin(lerp(a0, a1, n1)) - 2]], PAL.lit, ST('lit', 1.6));
      s += txt(F2, gx, -14, 13, (n1 * 105).toFixed(1)); }
    s += txt(F2, 0, 85, 12, 'N1') + ln(F2, [[-80, -40], [80, -40]], ST('lo', 1)); for (let k = 0; k < 4; k++) s += pl(F2, [[-80, -55 - k * 10], [-80 + 40 + 30 * ((k * 7) % 3), -55 - k * 10], [-80 + 40 + 30 * ((k * 7) % 3), -60 - k * 10], [-80, -60 - k * 10]], PAL.dim, '');
    return s; };
  let scrS = '';
  for (const [cx, key, fn] of [[-830, 'pfd', pfd], [-570, 'nd', nd], [0, 'eng', eng], [570, 'nd', nd], [830, 'pfd', pfd]]) scrS += scr(cx, -10, key) + fn(cx, -10);
  scrS += scr(0, -250 + 0, 'eng') + (() => { const F2 = (x, y) => PF(x, -250 + y); let s = ''; for (let k = 0; k < 6; k++) s += pl(F2, [[-80, 60 - k * 22], [40 - (k * 13) % 50, 60 - k * 22], [40 - (k * 13) % 50, 52 - k * 22], [-80, 52 - k * 22]], PAL.dim, ''); return s; })();
  put(scrS, [0, 1350, 950]);
  // glareshield with the mode control panel (autopilot) on its face
  { const gF = face([0, 1250, 1275], [1, 0, 0], norm([0, -0.25, 1])), mF = face([0, 1185, 1222], [1, 0, 0], norm([0, 0.45, 1]));
    let s = K.poly(quad(gF, -1100, -90, 1100, 90), fillFor('mid', 0.6), `fill-opacity="0.9" ${ST('mid', 1.3)}`) + K.poly(quad(mF, -620, -50, 620, 50), fillFor('hi', 0.6), ST(lit('mcp') ? 'lit' : 'hi', lit('mcp') ? 2.4 : 1.3));
    const win = (x, w, str) => K.poly(quad(mF, x - w / 2, -2, x + w / 2, 30), '#0d2350', ST('lo', 1)) + txt(mF, x, 6, 26, str, { fill: lit('mcp') ? PAL.lit : PAL.line });
    s += win(-420, 120, String(Math.round(o.spd || 250))) + win(-150, 110, String(Math.round(o.hdg === undefined ? 90 : o.hdg)).padStart(3, '0')) + win(130, 160, String(Math.round(o.alt2 || 36000))) + win(380, 120, '0');
    for (const x of [-540, -330, -60, 230, 470]) { const q = K.P(mF(x, -26)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="20" fill="${fillFor('hi', 0.9)}" ${ST('hi', 1.2)}/>`; }
    const ap = !!o.ap; s += K.poly(quad(mF, 520, -40, 600, 0), ap ? PAL.lit : PAL.ground, ST(ap ? 'lit' : 'hi', 1.4)) + txt(mF, 560, -27, 16, 'CMD A', { fill: ap ? PAL.ground : PAL.line });
    for (const x of [-560, -500]) s += K.poly(quad(mF, x, -40, x + 50, 0), ap && x === -560 ? PAL.lit : PAL.ground, ST('hi', 1.1));
    put(s, [0, 1200, 1260]); }
  // pedestal between the seats: throttle quadrant on top, CDUs behind it, trim wheels on its sides
  const pz = 720;
  put(K.prism([[-230, 0], [230, 0], [230, pz], [-230, pz]], (u, v, w) => [u, w, v], 420, 1300, 'mid').replace(/<polygon/g, '<polygon fill-opacity="0.6"'), [0, 400, 300]);
  { const top = face([0, 860, pz], [1, 0, 0], [0, 1, 0]); let s = K.poly(quad(top, -230, -440, 230, 440), fillFor('mid', 0.7), ST('mid', 1.2));
    for (const x of [-170, -60, 60, 170]) s += ln(top, [[x, 0], [x, 380]], ST('deep', 3));
    // CDUs: keypad and screen, sloping toward the pilots
    for (const sx of [-1, 1]) { const cF = face([sx * 115, 560, pz + 10], [1, 0, 0], norm([0, 1, 0.55]));
      s += K.poly(quad(cF, -100, -150, 100, 150), fillFor('hi', 0.6), ST(lit('cdu') ? 'lit' : 'hi', lit('cdu') ? 2.2 : 1.2)) + K.poly(quad(cF, -80, 30, 80, 135), '#0d2350', '');
      for (let r = 0; r < 6; r++) s += ln(cF, [[-70, 120 - r * 16], [-70 + 60 + ((r * 37) % 70), 120 - r * 16]], `stroke="${lit('cdu') ? PAL.lit : PAL.dim}" stroke-width="2" vector-effect="non-scaling-stroke"`);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) { const q = K.P(cF(-64 + k * 32, 0 - r * 28)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="9" fill="${fillFor('hi', 0.9)}" ${ST('lo', 0.8)}/>`; } }
    put(s, [0, 860, pz + 1]); }
  // levers: pivots under the quadrant top, handles on arms
  const lever = (x, ang, len, knob, tone, w = 90, py = 1050, pzz = pz - 120) => { const pv0 = [x, py, pzz], a = ang * deg, tip = add(pv0, [0, len * Math.sin(a), len * Math.cos(a)]);
    return cone(K, C, pv0, tip, 14, 14, tone, { solid: tone === 'lit' ? PAL.lit : undefined }) + cone(K, C, add(tip, [-w / 2, 0, 0]), add(tip, [w / 2, 0, 0]), knob, knob, tone, { solid: tone === 'lit' ? PAL.lit : undefined }); };
  const thrA = lerp(-38, 24, clamp(o.thr === undefined ? 0 : o.thr)), lv = k => (lit('levers') || lit(k)) ? 'lit' : 'hi';
  let lev = lever(-60, thrA, 300, 34, lv('thrust'), 110) + lever(60, thrA, 300, 34, lv('thrust'), 110);
  for (const x of [-60, 60]) { const a = thrA * deg, base = add([x, 1050, pz - 120], [0, 250 * Math.sin(a), 250 * Math.cos(a)]), r = clamp(o.rev || 0);
    lev += cone(K, C, add(base, [0, 50, 0]), add(base, [0, 50 - 60 * r, 70 + 60 * r]), 9, 9, lv('rev'), { solid: lv('rev') === 'lit' ? PAL.lit : undefined }); }
  lev += lever(-175, lerp(-28, 12, clamp(o.sbk || 0)), 230, 30, lv('sbk'), 70, 980, pz - 30) + lever(175, lerp(-25, 25, clamp(o.flapL || 0)), 220, 34, lv('flapL'), 80, 980, pz - 30);
  put(lev, [0, 1000, pz + 200]);
  // trim wheels on the sides of the pedestal, a white stripe turning
  for (const sx of [-1, 1]) { const c = [sx * 240, 880, 420], tt = lit('trim') ? 'lit' : 'hi', sp = o.trimSpin || 0;
    let s = cone(K, C, add(c, [-sx * 10, 0, 0]), add(c, [sx * 30, 0, 0]), 165, 165, tt, { solid: tt === 'lit' ? PAL.lit : undefined });
    for (let k = 0; k < 3; k++) { const a = sp + k * 2 * Math.PI / 3; s += K.line([add(c, [sx * 32, 40 * Math.cos(a), 40 * Math.sin(a)]), add(c, [sx * 32, 150 * Math.cos(a), 150 * Math.sin(a)])], `stroke="${tt === 'lit' ? PAL.ground : PAL.line}" stroke-width="${k === 0 ? 5 : 2}" vector-effect="non-scaling-stroke"`); }
    put(s, add(c, [sx * 100, 0, 0])); }
  // rudder pedals and control columns with yokes, one set per pilot
  for (const sx of [-1, 1]) { const cx = sx * 560, pt = lit('pedals') ? 'lit' : 'mid';
    for (const dx of [-120, 120]) put(K.prism([[-45, 0], [45, 0], [45, 260], [-45, 260]], (u, v, w) => [cx + dx + u, 1180 - v * 0.35 + w, 90 + v], 0, 30, pt), [cx + dx, 1150, 200]);
    const tl = lit('yokes') ? 'lit' : 'hi', so = tl === 'lit' ? { solid: PAL.lit } : {}, pi = (o.pitchIn || 0) * 9 * deg, ro = (o.rollIn || 0) * 35 * deg;
    const base = [cx, 980, 40], top = add(base, [0, -720 * Math.sin(-0.12 + pi), 720 * Math.cos(-0.12 + pi)]);
    let s = cone(K, C, base, top, 42, 34, tl, so);
    const hub = add(top, [0, -70, 30]), arm = a => [Math.cos(a), 0, Math.sin(a)];
    s += cone(K, C, top, hub, 30, 30, tl, so);
    const L = add(hub, scl(arm(Math.PI + ro), 190)), R = add(hub, scl(arm(ro), 190));
    s += cone(K, C, L, R, 26, 26, tl, so) + cone(K, C, L, add(L, scl(arm(Math.PI / 2 + ro), 130)), 30, 30, tl, so) + cone(K, C, R, add(R, scl(arm(Math.PI / 2 + ro), 130)), 30, 30, tl, so);
    put(s, [cx, 900, 600]);
    // seat: cushion and back, translucent so the controls show through
    const st = ST('lo', 1.1, 0.9);
    put(K.poly([[cx - 260, 150, 470], [cx + 260, 150, 470], [cx + 260, -350, 470], [cx - 260, -350, 470]], fillFor('lo', 0.6), `fill-opacity="0.45" ${st}`) +
      K.poly([[cx - 250, -350, 480], [cx + 250, -350, 480], [cx + 230, -470, 1280], [cx - 230, -470, 1280]], fillFor('lo', 0.6), `fill-opacity="0.4" ${st}`) + K.line([[cx, -360, 120], [cx, -200, 460]], ST('lo', 3, 0.7)), [cx, -300, 700]); }
  // nose wheel steering tiller by the captain's left knee
  { const c = [-1000, 760, 760], tt = lit('tiller') ? 'lit' : 'hi';
    put(cone(K, C, add(c, [0, 0, -30]), add(c, [0, 0, 10]), 120, 120, tt, { solid: tt === 'lit' ? PAL.lit : undefined }) + cone(K, C, add(c, [60, 60, 10]), add(c, [60, 60, 90]), 22, 22, tt, { solid: tt === 'lit' ? PAL.lit : undefined }), [-1000, 760, 800]); }
  it.sort((a, b) => a.d - b.d);
  return it.map(i => i.svg).join('');
}
const lib = { kit, camera, rotV, rotCam, fillFor, ST, PAL, mix, range, circ, hull, lam, norm, cross, dot, sub, add, scl, lerp, clamp, f, deg, shell, cone, slab, tyre };
const api = { lib, camFor, rotCam, viewA, viewB, viewC, viewD, viewE, viewG, viewH, KG, CAM_G, KH, CAM_H, KE, CAM_E, KC, KD, CAM_C, CAM_D, WC, stack, KA, KB, AP, CAM_A, CAM_B };
if (typeof module !== 'undefined') module.exports = api; else root.Plane = api;
})(typeof window !== 'undefined' ? window : globalThis);
