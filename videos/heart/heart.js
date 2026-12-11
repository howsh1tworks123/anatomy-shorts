// Human heart in frontal half-section, blueprint palette. Browser (window.Heart) or Node.
// The cut plane is y = 0 (x to the viewer's right = patient's left, z up); the back half lies at y < 0.
// Units are millimetres. See model.md for the numbers.
(function (root) {
const PAL = { ground: '#1c4286', line: '#f5ecc2', dim: '#a7d4e4', lit: '#f3a257' };
const AZ = 25 * Math.PI / 180, EL = 18 * Math.PI / 180;
const ca = Math.cos(AZ), sa = Math.sin(AZ), se = Math.sin(EL), ce = Math.cos(EL);
const proj = (x, y, z) => [x * ca - y * sa, (x * sa + y * ca) * se - z * ce];
// view vector (toward the viewer) for depth sorting
const VV = (() => { const v = [sa * ce, ca * ce, se]; return v; })();
const depth = (x, y, z) => x * VV[0] + y * VV[1] + z * VV[2];
const LV = (() => { const v = [-0.45, 0.6, 0.66], n = Math.hypot(...v); return v.map(c => c / n); })();
const f = n => (Math.round(n * 100) / 100).toString();
const pts = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
const TONES = { lo: [PAL.dim, 0.75, 0.07], mid: [PAL.line, 0.75, 0.10], hi: [PAL.line, 1, 0.15], lit: [PAL.lit, 1, 0.3] };
const fillFor = (tone, light) => mix(PAL.ground, tone === 'lit' ? PAL.lit : PAL.line, TONES[tone][2] * (0.25 + 0.75 * light));
const ST = (tone, sw = 1.3, op = 1) => `stroke="${TONES[tone][0]}" stroke-opacity="${f(TONES[tone][1] * op)}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"`;

// closed Catmull-Rom curve through control points
function smooth(P, per = 8) {
  const n = P.length, out = [];
  for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  return out;
}
const centroid = C => { let x = 0, z = 0; for (const p of C) { x += p[0]; z += p[1]; } return [x / C.length, z / C.length]; };

// ---- the model: section outlines (viewer coords, mm) -----------------------------------------
const OUTER = [[-44, 62], [-24, 62], [-24, 46], [-19, 47], [-18, 62], [1.5, 62], [0.5, 66], [18, 66], [18, 46], [25, 41], [37, 43], [48, 37], [53, 22], [56, 4], [55, -20], [48, -45], [36, -66], [24, -77], [16, -75], [5, -69], [-10, -64], [-26, -52], [-40, -36], [-48, -20], [-52, -4], [-53, 14], [-50, 30], [-46, 44]];
const BODY = [[-44, 40], [-28, 44], [-10, 46], [6, 46], [20, 44], [37, 43], [48, 37], [53, 22], [56, 4], [55, -20], [48, -45], [36, -66], [24, -77], [16, -75], [5, -69], [-10, -64], [-26, -52], [-40, -36], [-48, -20], [-52, -4], [-53, 14], [-50, 30]];
const RIGHT = [[-40, 61], [-28, 61], [-28, 40], [-26, 25], [-24, 8], [-20, -3], [-15, 2], [-13, 30], [-14, 44], [-14, 61], [-2, 61], [-2, 44], [-1, 30], [0, 10], [2, -10], [4, -30], [2, -50], [-4, -60], [-16, -55], [-30, -40], [-38, -24], [-36, -13], [-44, -4], [-48, 8], [-47, 25], [-40, 40]];
const LEFT = [[4, 65], [14, 65], [14, 48], [15, 28], [16, 14], [17, 10], [19, 22], [22, 34], [34, 38], [44, 32], [47, 20], [40, 9], [44, -6], [42, -28], [34, -50], [24, -62], [18, -60], [12, -45], [10, -25], [10, -5], [9, 15], [8, 30], [5, 48]];
// systole squeezes the ventricles toward a point inside the septum; atrial kick squeezes the atria
function deform(P, s, a) {
  return P.map(([x, z]) => { const wv = Math.max(0, Math.min(1, (12 - z) / 22)), wa = Math.max(0, Math.min(1, (z - 2) / 14)) * (z < 50 ? 1 : 0);
    const kv = 1 - 0.085 * s * wv, ka = 1 - 0.06 * a * wa;
    let X = 4 + (x - 4) * kv, Z = -18 + (z + 18) * (1 - 0.05 * s * wv);
    X = (X > 2 ? 30 : -34) + (X - (X > 2 ? 30 : -34)) * ka; Z = 24 + (Z - 24) * ka; return [X, Z]; });
}
// valves: hinge points (on the ring) and direction they open toward
const VALVES = {
  tricuspid: { a: [-36, -13], b: [-20, -3], side: 'R', type: 'av', len: 11 },
  mitral: { a: [17, 10], b: [40, 9], side: 'L', type: 'av', len: 13 },
  pulmonary: { a: [-14, 44], b: [-2, 44], side: 'R', type: 'sl', len: 6 },
  aortic: { a: [4, 48], b: [14, 48], side: 'L', type: 'sl', len: 6 },
};
// papillary muscle bumps on the ventricle walls (anchors for the chordae)
const PAPS = { tricuspid: [[-30, -36], [-4, -40]], mitral: [[20, -44], [38, -36]] };

// ---- cardiac cycle -------------------------------------------------------------------------
// phase 0..1 over one beat: atria squeeze 0-0.12, ventricles squeeze 0.15-0.5, relax after
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
function cycle(ph) {
  const atr = ph < 0.14 ? Math.sin(Math.PI * ph / 0.14) : 0;
  const ven = ph < 0.15 ? 0 : ph < 0.32 ? ease((ph - 0.15) / 0.17) : ph < 0.5 ? 1 - 0.15 * ease((ph - 0.32) / 0.18) : ph < 0.66 ? 0.85 * (1 - ease((ph - 0.5) / 0.16)) : 0;
  const ejecting = ph > 0.19 && ph < 0.5;            // exit valves open, inlet valves shut
  const filling = ph < 0.16 || ph > 0.58;           // inlet valves open
  const ramp = (x, a, b) => ease((x - a) / (b - a));
  const sl = ramp(ph, 0.19, 0.24) * (1 - ramp(ph, 0.47, 0.52));
  const av = 1 - ramp(ph, 0.14, 0.18) + ramp(ph, 0.57, 0.64);
  return { atr, ven, ejecting, filling, sl, av: Math.min(1, av) };
}

// ---- drawing --------------------------------------------------------------------------------
const P2 = ([x, z], y = 0) => proj(x, y, z);
const poly = (q, fill, st = '') => `<polygon points="${pts(q)}" fill="${fill}" ${st}/>`;
const pline = (q, st) => `<polyline points="${pts(q)}" fill="none" ${st}/>`;
const lam = n => Math.max(0, n[0] * LV[0] + n[1] * LV[1] + n[2] * LV[2]);
function normal3(a, b, c) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n) || 1; return n.map(c => c / L); }
// a lofted surface: contour C swept back to depth D while shrinking; outer (convex) or inner (recess)
function loft(C, D, tone, { inner = false, K = 10, shrink = 0.4, sx = 1, sz = 1 } = {}) {
  const c = centroid(C), n = C.length, items = [];
  const ring = k => { const u = k / K, d = D * Math.sin(u * Math.PI / 2), s = inner ? 1 - shrink * u * u : 1 - shrink * (1 - Math.cos(u * Math.PI / 2));
    return C.map(([x, z]) => [c[0] + (x - c[0]) * (1 - (1 - s) * sx), -d, c[1] + (z - c[1]) * (1 - (1 - s) * sz)]); };
  const R = Array.from({ length: K + 1 }, (_, k) => ring(k));
  for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) {
    const a = R[k][i], b = R[k][(i + 1) % n], b2 = R[k + 1][(i + 1) % n], a2 = R[k + 1][i];
    let nr = normal3(a, b, a2); if (inner) nr = nr.map(v => -v);
    const q = [a, b, b2, a2].map(p => proj(...p));
    const fl = fillFor(tone, lam(nr));
    items.push({ d: depth(...a2) + depth(...b), svg: poly(q, fl, `stroke="${fl}" stroke-width="0.7" vector-effect="non-scaling-stroke"`) });
  }
  items.sort((x, y) => x.d - y.d);
  return { svg: items.map(i => i.svg).join(''), back: R[K] };
}
// a tube along a 3D path, drawn as depth-sorted segments with smooth side shading
function tube(path, r, tone, { capStart = true, capEnd = true, hollow = 0 } = {}) {
  const segs = [], n = path.length;
  const scr = path.map(p => proj(...p));
  for (let i = 0; i < n - 1; i++) {
    const a = scr[i], b = scr[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * r, ny = dx / L * r;
    const pa = i > 0 ? scr[i - 1] : a, pb = i < n - 2 ? scr[i + 2] : b;
    const na = (() => { const ex = b[0] - pa[0], ey = b[1] - pa[1], l = Math.hypot(ex, ey) || 1; return [-ey / l * r, ex / l * r]; })();
    const nb = (() => { const ex = pb[0] - a[0], ey = pb[1] - a[1], l = Math.hypot(ex, ey) || 1; return [-ey / l * r, ex / l * r]; })();
    const q = [[a[0] + na[0], a[1] + na[1]], [b[0] + nb[0], b[1] + nb[1]], [b[0] - nb[0], b[1] - nb[1]], [a[0] - na[0], a[1] - na[1]]];
    const id = 'tg' + tube.n++;
    const g = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(a[0] + na[0])}" y1="${f(a[1] + na[1])}" x2="${f(a[0] - na[0])}" y2="${f(a[1] - na[1])}"><stop offset="0" stop-color="${fillFor(tone, 1)}"/><stop offset="0.45" stop-color="${fillFor(tone, 0.75)}"/><stop offset="1" stop-color="${fillFor(tone, 0.1)}"/></linearGradient>`;
    let svg = `<defs>${g}</defs>` + poly(q, `url(#${id})`, `stroke="url(#${id})" stroke-width="0.6" vector-effect="non-scaling-stroke"`);
    svg += pline([q[0], q[1]], ST(tone, 1.4)) + pline([q[3], q[2]], ST(tone, 1.4));
    segs.push({ d: depth(...path[i]) + depth(...path[i + 1]), svg });
  }
  const cap = (i, j) => { const c = scr[i], o = scr[j], dx = c[0] - o[0], dy = c[1] - o[1], L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const ry = r, rx = r * 0.45; let s = `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(ang)} ${f(c[0])} ${f(c[1])})" fill="${fillFor(tone, 0.6)}" ${ST(tone, 1.3)}/>`;
    if (hollow) s += `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * hollow)}" ry="${f(ry * hollow)}" transform="rotate(${f(ang)} ${f(c[0])} ${f(c[1])})" fill="#0b1f45" fill-opacity="0.55" ${ST(tone, 1)}/>`; return s; };
  segs.sort((x, y) => x.d - y.d);
  let o = segs.map(s => s.svg).join('');
  if (capEnd) o += cap(n - 1, n - 2);
  if (capStart) o = cap(0, 1) + o;
  return o;
}
tube.n = 0;

// the four valves in the cut plane: leaflets swing between shut (across the ring) and open (along the flow)
function valveSvg(v, open, tone, name) {
  const [ax, az] = v.a, [bx, bz] = v.b, mx = (ax + bx) / 2, mz = (az + bz) / 2;
  const half = Math.hypot(bx - ax, bz - az) / 2;
  const across = Math.atan2(bz - az, bx - ax);                // ring direction a -> b
  const flow = across - Math.PI / 2;                          // downstream: below the ring for these outlines
  const dir = v.type === 'av' ? flow : flow + Math.PI;        // av valves open down into the ventricle, sl up into the vessel
  let o = '';
  [[v.a, 1], [v.b, -1]].forEach(([h, sgn]) => {
    const shutAng = across + (sgn > 0 ? 0 : Math.PI);
    const shutTip = [h[0] + Math.cos(shutAng) * half * 0.98, h[1] + Math.sin(shutAng) * half * 0.98];
    const openTip = [h[0] + Math.cos(dir) * v.len + sgn * Math.cos(across) * 1.5, h[1] + Math.sin(dir) * v.len + sgn * Math.sin(across) * 1.5];
    const tip = [shutTip[0] + (openTip[0] - shutTip[0]) * open, shutTip[1] + (openTip[1] - shutTip[1]) * open];
    // leaflet as a thin curved flap: hinge -> belly -> tip -> back
    const belly = [(h[0] + tip[0]) / 2 + Math.cos(dir) * 1.6 * (1 - open) * (v.type === 'av' ? 1 : -1), (h[1] + tip[1]) / 2 + Math.sin(dir) * 1.6 * (1 - open) * (v.type === 'av' ? 1 : -1)];
    const th = v.type === 'av' ? 1.1 : 0.8;
    const nx = -(tip[1] - h[1]), nz = tip[0] - h[0], L = Math.hypot(nx, nz) || 1;
    const side = [[h[0], h[1]], belly, tip, [tip[0] + nx / L * th * 0.5, tip[1] + nz / L * th * 0.5], [belly[0] + nx / L * th, belly[1] + nz / L * th], [h[0] + nx / L * th, h[1] + nz / L * th]];
    const sm = smooth(side, 4);
    o += poly(sm.map(p => P2(p, 0.05)), fillFor(tone, 0.95), ST(tone, 1.5));
    // chordae: strings from the leaflet tip down to its papillary muscle
    if (v.type === 'av') { const pap = PAPS[name][sgn > 0 ? 0 : 1];
      for (const k of [0, 0.35, 0.7]) { const st = [tip[0] + (h[0] - tip[0]) * k * 0.4, tip[1] + (h[1] - tip[1]) * k * 0.4];
        o += pline([P2(st, 0.05), P2([pap[0] + (k - 0.35) * 3, pap[1] + 3], 0.05)], ST(tone, 0.9, 0.85)); } }
  });
  // the valve ring: a small knot of tissue at each hinge
  for (const h of [v.a, v.b]) { const c = P2(h, 0.05); o += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="1.5" fill="${fillFor(tone, 1)}" ${ST(tone, 1.2)}/>`; }
  return o;
}
function papSvg(tone) {
  let o = '';
  for (const k in PAPS) for (const p of PAPS[k]) { const blob = smooth([[p[0] - 3, p[1] - 3], [p[0] + 3, p[1] - 3], [p[0] + 2.2, p[1] + 3.5], [p[0], p[1] + 4.5], [p[0] - 2.2, p[1] + 3.5]], 5);
    o += poly(blob.map(q => P2(q, -0.4)), fillFor(tone, 0.8), ST(tone, 1.2)); }
  return o;
}

// ---- blood ---------------------------------------------------------------------------------
// streamlines in the cut plane, as control points; dashes ride them
const STREAMS = [
  { side: 'R', pts: [[-34, 70], [-34, 48], [-36, 25], [-32, 5], [-28, -10], [-24, -28], [-14, -45], [-6, -40], [-6, -10], [-7, 20], [-8, 44], [-8, 66]] },
  { side: 'R', pts: [[-44, 2], [-40, 2], [-34, 0], [-28, -10], [-28, -24], [-18, -46], [-8, -48], [-4, -20], [-9, 20], [-9, 44], [-9, 66]] },
  { side: 'R', pts: [[-31, 70], [-31, 46], [-30, 22], [-27, 3], [-25, -12], [-30, -30], [-16, -50], [-2, -34], [-5, 0], [-5, 30], [-6, 50], [-6, 66]] },
  { side: 'L', pts: [[44, 26], [38, 28], [30, 25], [27, 16], [28, 4], [32, -18], [28, -45], [22, -54], [15, -40], [12, -10], [10, 20], [9, 45], [9, 69]] },
  { side: 'L', pts: [[44, 16], [36, 18], [30, 14], [25, 6], [22, -12], [24, -40], [18, -52], [13, -28], [11, 5], [8, 40], [8, 69]] },
  { side: 'L', pts: [[42, 30], [34, 32], [26, 26], [32, 10], [38, -12], [34, -38], [24, -55], [16, -45], [13, -15], [11, 15], [10, 45], [10, 69]] },
];
function polyline(Pts, per = 10) { const out = []; for (let i = 0; i < Pts.length - 1; i++) { const p0 = Pts[Math.max(0, i - 1)], p1 = Pts[i], p2 = Pts[i + 1], p3 = Pts[Math.min(Pts.length - 1, i + 2)];
  for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } } out.push(Pts[Pts.length - 1]); return out; }
const SL = STREAMS.map(s => { const p = polyline(s.pts); const acc = [0]; for (let i = 1; i < p.length; i++) acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { side: s.side, p, acc, L: acc[acc.length - 1] }; });
// position along the stream advances in pulses: fast while the ventricles eject, slower while filling
function blood(t, beat, k) {
  let o = '';
  const flowPos = t => { const n = Math.floor(t / beat), ph = (t / beat) - n; return n * 1 + (ph < 0.5 ? 0.62 * ease(ph / 0.5) : 0.62 + 0.38 * (ph - 0.5) / 0.5); };
  const travel = flowPos(t) * 46;
  SL.forEach((s, si) => { for (let j = 0; j < 9; j++) {
    const u = ((travel + j * s.L / 9 + si * 7) % s.L), i = s.acc.findIndex(a => a >= u), p = s.p[Math.max(0, i)], q = s.p[Math.max(0, i - 2)];
    const fade = Math.min(1, u / 10) * Math.min(1, (s.L - u) / 10);
    const a = P2(p, 0.3), b = P2(q, 0.3);
    o += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${s.side === 'R' ? PAL.dim : PAL.lit}" stroke-opacity="${f(fade * k)}" stroke-width="3.6" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`; } });
  return o;
}

// ---- frame ---------------------------------------------------------------------------------
function render(t, opt = {}) {
  const beat = opt.beat || 1.6, ph = ((t / beat) % 1 + 1) % 1, cy = cycle(ph);
  tube.n = 0;
  const lit = opt.lit || {};
  const outer = smooth(deform(OUTER, cy.ven, cy.atr), 8), body = smooth(deform(BODY, cy.ven, cy.atr), 8);
  const right = smooth(deform(RIGHT, cy.ven, cy.atr), 8), left = smooth(deform(LEFT, cy.ven, cy.atr), 8);
  let o = '';
  // vessels that run behind the heart: descending aorta, IVC, pulmonary veins, pulmonary arteries
  o += tube([[40, -34, 62], [41, -36, 30], [41, -36, -10], [40, -35, -70]], 7.5, 'mid', { capStart: false, hollow: 0.7 });
  o += tube([[-38, -12, -6], [-38, -18, -30], [-37, -20, -70]], 8.5, 'mid', { capStart: false, hollow: 0.7 });
  for (const [z, dz] of [[30, 6], [16, -6]]) o += tube([[46, -14, z], [62, -22, z + dz * 0.4], [82, -26, z + dz]], 4.2, 'mid', { capStart: false, hollow: 0.7 });
  o += tube([[-8, -2, 64], [-9, -8, 72], [6, -22, 78], [26, -34, 76], [52, -40, 72]], 6, 'mid', { capStart: false, hollow: 0.7 });          // left pulmonary artery, under the arch
  o += tube([[-8, -6, 64], [-12, -10, 70], [-28, -14, 74], [-58, -18, 74]], 5.5, 'mid', { capStart: false, hollow: 0.7 }); // right pulmonary artery, behind the SVC and aorta
  // back half of the heart wall
  o += loft(body, 34, 'mid', { K: 14, shrink: 0.5 }).svg;
  // coronary artery and vein on the back surface (great cardiac vein in the groove)
  // stubs of the great vessels: half cylinders standing on the cut plane
  for (const [x0, x1, z0, z1] of [[-44, -24, 38, 62], [-18, 1.5, 42, 62], [0.5, 18, 40, 66]]) {
    const C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; const r = (x1 - x0) / 2;
    const n = 24, Q = [];
    for (let i = 0; i <= n; i++) { const th = Math.PI * i / n, x = (x0 + x1) / 2 - Math.cos(th) * r, y = -Math.sin(th) * r; Q.push([x, y]); }
    const strips = [];
    for (let i = 0; i < n; i++) { const [xa, ya] = Q[i], [xb, yb] = Q[i + 1]; const nr = [(xa + xb) / 2 - (x0 + x1) / 2, (ya + yb) / 2, 0].map(v => v / r);
      const q = [[xa, ya, z0], [xb, yb, z0], [xb, yb, z1], [xa, ya, z1]].map(p => proj(...p)); const fl = fillFor('mid', lam(nr));
      strips.push({ d: depth((xa + xb) / 2, (ya + yb) / 2, 0), svg: poly(q, fl, `stroke="${fl}" stroke-width="0.7" vector-effect="non-scaling-stroke"`) }); }
    strips.sort((a, b) => a.d - b.d); o += strips.map(s => s.svg).join('');
    o += pline(Q.map(([x, y]) => proj(x, y, z1)), ST('mid', 1.3));
  }
  // superior vena cava and the aortic arch continue up out of the cut
  o += tube([[-34, -4, 62], [-34, -6, 80], [-33, -6, 96]], 9.5, 'mid', { capStart: false, hollow: 0.75 });
  const arch = [[9, -4, 66], [10, -6, 76], [17, -14, 85], [30, -26, 85], [39, -33, 74], [40, -34, 62]];
  for (const [p, h] of [[[16, -13, 86], 12], [[23, -19, 88], 11], [[30, -26, 86], 11]]) o += tube([p, [p[0], p[1], p[2] + h * 0.6], [p[0] + 1, p[1], p[2] + h]], 2.8, 'mid', { capStart: false, hollow: 0.65 });
  o += tube(arch, 7.5, lit.aorta ? 'lit' : 'mid', { capStart: false, capEnd: false });
  // cut face of the muscle: outline minus the two blood spaces
  const path = C => 'M' + C.map(p => { const q = P2(p); return f(q[0]) + ' ' + f(q[1]); }).join('L') + 'Z';
  o += `<path d="${path(outer)}${path(right)}${path(left)}" fill-rule="evenodd" fill="${PAL.ground}"/>`;
  o += `<path d="${path(outer)}${path(right)}${path(left)}" fill-rule="evenodd" fill="url(#hatch)"/>`;
  o += `<path d="${path(outer)}${path(right)}${path(left)}" fill-rule="evenodd" fill="${PAL.line}" fill-opacity="0.07" ${ST('hi', 1.8)}/>`;
  // the two blood spaces, recessed into the back half
  for (const [C, tone] of [[right, 'lo'], [left, lit.left ? 'lit' : 'lo']]) {
    const id = 'cl' + (C === right ? 'R' : 'L');
    const L = loft(C, 20, tone, { inner: true, K: 7, shrink: 0.35 });
    o += `<clipPath id="${id}"><path d="${path(C)}"/></clipPath><g clip-path="url(#${id})"><path d="${path(C)}" fill="#0b1f45" fill-opacity="0.35"/>${L.svg}</g>`;
    o += `<path d="${path(C)}" fill="none" ${ST('hi', 1.8)}/>`;
  }
  // pulmonary vein openings on the back wall of the left atrium, IVC opening in the right atrium
  for (const [x, z, r] of [[38, 26, 3], [38, 15, 3], [31, 29, 2.6], [31, 18, 2.6], [-40, 0, 4.2]]) {
    const c = proj(x, -15, z); o += `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(r * 0.9)}" ry="${f(r)}" fill="#0b1f45" fill-opacity="0.6" ${ST('lo', 1.1)}/>`; }
  o += papSvg('hi');
  // valves
  const openAV = 0.04 + 0.96 * cy.av, openSL = 0.04 + 0.96 * cy.sl;
  const sm = (k, target) => target;  // instant for stills; the page eases these
  o += valveSvg(VALVES.tricuspid, opt.av ?? openAV, lit.valves ? 'lit' : 'hi', 'tricuspid') + valveSvg(VALVES.mitral, opt.av ?? openAV, lit.valves ? 'lit' : 'hi', 'mitral');
  o += valveSvg(VALVES.pulmonary, opt.sl ?? openSL, lit.valves ? 'lit' : 'hi', 'pulmonary') + valveSvg(VALVES.aortic, opt.sl ?? openSL, lit.valves ? 'lit' : 'hi', 'aortic');
  o += blood(t, beat, opt.bloodOp ?? 0.95);
  return { svg: o, phase: ph, cycle: cy };
}
const Heart = { PAL, proj, render, cycle };
if (typeof module !== 'undefined') module.exports = Heart; else root.Heart = Heart;
})(typeof window !== 'undefined' ? window : globalThis);
