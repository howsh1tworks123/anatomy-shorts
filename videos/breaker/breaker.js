// Breaker box (consumer unit), blueprint style. Millimetres, z up, the viewer in front (y < 0). Browser (window.Breaker) or Node.
// Three views:
//  U  the box with its cover off: a 2-pole main switch fed by the meter tails, a 2-pole 30 mA RCD, eight MCBs fed by a
//     copper comb busbar, two blanks, a neutral bar (top right) and an earth bar (bottom left), and eight circuit cables
//     coming in through the bottom, each split into live (to its breaker), neutral (up the right side to the neutral
//     bar) and earth (along the bottom to the earth bar). Modules are DIN size: 18 mm a pole, 90 mm tall, 45 mm nose.
//  M  one MCB cut in half down the middle: line terminal, magnetic coil with its plunger, fixed and moving contacts,
//     opening spring, latch and trip lever worked by the toggle, flexible braid, bimetal strip, arc runners and the
//     arc chute's steel splitter plates, load terminal, DIN clip. The current runs terminal, coil, contacts, braid,
//     bimetal, terminal.
//  R  how the RCD senses: live and neutral both pass through an iron ring with a sense coil wound on it; the coil
//     drives a trip relay that opens both contacts. A lamp is the load; a person touching live is the leak; the test
//     button puts a resistor from live after the ring to neutral before it.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const Ev = root.Everyday || require('../everyday-hydraulics/everyday.js');
const { kit, camera, ST, PAL, mix, range, lerp, clamp, f, deg, lam, norm, dot, sub, add, scl, cross } = Pl.lib;
const { solids } = Pr, { plane } = Ev;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const HI = PAL.lit, STEEL = mix(PAL.ground, PAL.line, 0.42), COPPER = mix(PAL.ground, PAL.line, 0.62), BRASS = mix(PAL.ground, PAL.line, 0.52);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const WIRE = { L: mix(PAL.ground, PAL.line, 0.5), N: mix(PAL.ground, PAL.dim, 0.42), E: mix(PAL.ground, PAL.dim, 0.26), S: mix(PAL.ground, PAL.line, 0.22) };

// ---- a round wire along a 3D polyline: corners filleted, drawn as its projected outline with a shine line --------
function fillet(P, rf) {
  if (P.length < 3) return P.slice(); const out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], da = sub(a, b), dc = sub(c, b), la = Math.hypot(...da), lc = Math.hypot(...dc);
    const r = Math.min(rf, la / 2.05, lc / 2.05), p0 = add(b, scl(da, r / la)), p1 = add(b, scl(dc, r / lc));
    for (let k = 0; k <= 8; k++) { const t = k / 8; out.push([0, 1, 2].map(j => (1 - t) * (1 - t) * p0[j] + 2 * (1 - t) * t * b[j] + t * t * p1[j])); }
  }
  out.push(P[P.length - 1]); return out;
}
function wire(K, P3, r, fill, { lit = false, stripe = null, rf = 9, caps = [true, true], op = 1 } = {}) {
  const Q = fillet(P3, rf).map(p => K.P(p)), L = [], R = [];
  for (let i = 0; i < Q.length; i++) {
    const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    L.push([Q[i][0] - dy * r, Q[i][1] + dx * r]); R.push([Q[i][0] + dy * r, Q[i][1] - dx * r]);
  }
  const pt = p => f(p[0]) + ',' + f(p[1]), cap = (c, d, flip) => { const a0 = Math.atan2(d[1], d[0]) + Math.PI / 2; return range(a0, a0 + Math.PI, 8).map(a => [c[0] + r * Math.cos(a) * flip, c[1] + r * Math.sin(a) * flip]); };
  const d0 = [Q[0][0] - Q[1][0], Q[0][1] - Q[1][1]], d1 = [Q[Q.length - 1][0] - Q[Q.length - 2][0], Q[Q.length - 1][1] - Q[Q.length - 2][1]];
  const nrm = d => { const n = Math.hypot(...d) || 1; return [d[0] / n, d[1] / n]; };
  const c1 = caps[1] ? cap(Q[Q.length - 1], nrm(d1), -1).reverse() : [], c0 = caps[0] ? cap(Q[0], nrm(d0), -1).reverse() : [];
  const outline = L.concat(c1.length ? c1 : [], R.slice().reverse(), c0.length ? c0 : []);
  const fl = lit ? HI : fill, cl = Q.map(pt).join(' ');
  let s = `<polygon points="${outline.map(pt).join(' ')}" fill="${fl}" ${lit ? LITS : ST('hi', 1.1, 0.85 * op)}/>`;
  if (stripe) s += `<polyline points="${cl}" fill="none" stroke="${stripe}" stroke-width="${f(r * 1.3)}" stroke-dasharray="${f(r * 1.1)} ${f(r * 1.3)}" stroke-opacity="0.55"/>`;
  const sh = L.map((p, i) => [lerp(p[0], Q[i][0], 0.45), lerp(p[1], Q[i][1], 0.45)]);
  s += `<polyline points="${sh.map(pt).join(' ')}" fill="none" stroke="${lit ? '#ffffff' : PAL.line}" stroke-opacity="${lit ? 0.5 : 0.28}" stroke-width="${f(r * 0.35)}" stroke-linecap="round"/>`;
  return s;
}
// current flowing along a centreline: moving dashes, phase th (mm)
function flowLine(K, P3, col, th, w, op = 1, rf = 9) { if (op < 0.01) return '';
  const Q = fillet(P3, rf).map(p => K.P(p));
  return `<polyline points="${Q.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="none" stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${f(w)}" stroke-dasharray="${f(w * 2.2)} ${f(w * 3.2)}" stroke-dashoffset="${f(-th)}" stroke-linecap="round"/>`; }

// text printed on a flat face: M(u, v) maps the face's own coordinates (u right, v up) to world; size in mm
function faceText(K, M, u, v, size, txt, { fill = PAL.ground, anchor = 'middle', w = 700 } = {}) {
  const o = K.P(M(u, v)), a = K.P(M(u + 1, v)), b = K.P(M(u, v + 1));
  return `<text transform="matrix(${f(a[0] - o[0])} ${f(a[1] - o[1])} ${f(o[0] - b[0])} ${f(o[1] - b[1])} ${f(o[0])} ${f(o[1])})" font-family="Barlow Condensed" font-weight="${w}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${txt}</text>`; }
// ================================================================== U: the box ==================================================
const CAM_U = camera(-24, 14), KU = kit(CAM_U);
const BOX = { x0: -165, x1: 165, z0: 0, z1: 300, yb: 60, yf: -48, t: 5 };
const MOD = { yb: 52, yf: -20, yn: -46, z0: 105, z1: 195, n0: 127.5, n1: 172.5 };
const DEV = [{ id: 'ms', x0: -140, p: 2 }, { id: 'rcd', x0: -102, p: 2 }]
  .concat(range(0, 7, 7).map(i => ({ id: 'mcb', i, x0: -64 + 18 * i, p: 1 })), [{ id: 'blank', x0: 82, p: 1 }, { id: 'blank', x0: 100, p: 1 }]);
DEV.forEach(d => { d.x1 = d.x0 + 18 * d.p; d.cx = (d.x0 + d.x1) / 2; });
const MCBX = i => -55 + 18 * i;                         // centre of MCB i
const RATING = ['B6', 'B6', 'B16', 'B16', 'B16', 'B20', 'B32', 'B10'];
const NBAR = { x0: 6, x1: 120, y0: 40, y1: 54, z0: 236, z1: 250 }, EBAR = { x0: -152, x1: -72, y0: 40, y1: 54, z0: 18, z1: 32 };
const NH = i => 28 + 11 * i, EH = i => -84 - 8.5 * i;    // neutral and earth bar holes for circuit i
const UP = {                                              // world points the story points at
  tails: [-122, -8, 262], ms: [-122, -46, 150], rcd: [-84, -46, 150], bus: [6, -24, 191], mcb: i => [MCBX(i), -46, 150],
  nbar: [70, 40, 243], ebar: [-112, 40, 25], cables: [10, 20, 20], test: [-73, -46, 136] };

// the route of each circuit's three conductors
const CIRC = range(0, 7, 7).map(i => { const x = MCBX(i), zn = 96 - 4 * i, xv = 126 + 3.2 * i, zt = 204 + 3 * i, ze = 42 + 3 * i;
  return {
    sheath: z => [[x, 20, -60], [x, 20, z]],
    L: [[x, 20, 30], [x, 20, 58], [x, -8, 80], [x, -8, MOD.z0 + 2]],
    N: [[x + 3, 24, 30], [x + 3, 44, 44], [x + 3, 44, zn], [xv, 44, zn], [xv, 44, zt], [NH(i), 44, zt], [NH(i), 44, NBAR.z0 + 2]],
    E: [[x - 3, 24, 30], [x - 3, 30, 36], [x - 3, 30, ze], [EH(i), 30, ze], [EH(i), 44, EBAR.z1 + 6], [EH(i), 46, EBAR.z1 - 1]] }; });

function viewU(t, o = {}) {
  const K = KU, C = CAM_U, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const ms = clamp(o.ms || 0), rtrip = clamp(o.rtrip || 0), flow = clamp(o.flow === undefined ? 1 : o.flow), th = o.th || 0;
  const mcbLit = i => !!(o.lit && (o.lit.mcb === 'all' || (o.lit.mcb && o.lit.mcb[i])));
  const live = flow * (1 - ms) * (1 - rtrip);
  const QB = plane(K, (u, v) => [u, BOX.yb - 0.01, v]);
  let s = '';
  // back plate, with fixing holes and knockouts
  s += QB.poly(QB.rect(BOX.x0 + BOX.t, BOX.x1 - BOX.t, BOX.z0 + BOX.t, BOX.z1 - BOX.t), mix(PAL.ground, PAL.dim, 0.05), ST('lo', 1));
  for (const [u, v] of [[-140, 270], [140, 270], [-140, 22], [140, 22]]) s += QB.poly(QB.circ(u, v, 5, 20), PAL.ground, ST('lo', 1)) + QB.poly(QB.circ(u, v, 2.2, 14), mix(PAL.ground, PAL.dim, 0.15), '');
  for (const u of range(-120, 120, 6)) s += QB.line([[u, 285], [u + 8, 285]], PAL.dim, 0.6, 'stroke-opacity="0.25"');
  // walls seen from inside: right and bottom first
  s += S.box(BOX.x1 - BOX.t, BOX.x1, BOX.yf, BOX.yb, BOX.z0, BOX.z1, 'lo');
  s += S.box(BOX.x0, BOX.x1, BOX.yf, BOX.yb, BOX.z0, BOX.z0 + BOX.t, 'lo');
  // DIN rail: a hat section along the back, its ends showing past the modules
  s += S.box(-152, 152, MOD.yb, BOX.yb, 132.5, 167.5, 'mid') + S.box(-152, 152, MOD.yb - 1, MOD.yb, 132.5, 137, 'mid') + S.box(-152, 152, MOD.yb - 1, MOD.yb, 163, 167.5, 'mid');
  for (const u of [-148, 146]) s += plane(K, (a, b) => [a, MOD.yb - 1.1, b]).poly(plane(K, (a, b) => [a, MOD.yb - 1.1, b]).rect(u - 2.5, u + 2.5, 147, 153), PAL.ground, ST('mid', 0.8));
  // earth bar (straight onto the back plate) and neutral bar (on two insulating posts)
  const bar = (B, l, posts) => { let q = '';
    if (posts) for (const u of [B.x0 + 8, B.x1 - 8]) q += S.box(u - 6, u + 6, B.y1, BOX.yb, B.z0 - 2, B.z1 + 2, 'mid');
    q += S.box(B.x0, B.x1, B.y0, B.y1, B.z0, B.z1, 'hi', l);
    const QF = plane(K, (a, b) => [a, B.y0 - 0.01, b]);
    for (let u = B.x0 + 9; u < B.x1 - 4; u += posts ? 11 : 9) q += QF.poly(QF.circ(u - 1, (B.z0 + B.z1) / 2, 3.2, 14), l ? mix(HI, PAL.ground, 0.25) : STEEL, l ? LITS : ST('hi', 0.9)) + QF.line([[u - 3.2, (B.z0 + B.z1) / 2 - 0.8], [u + 1.2, (B.z0 + B.z1) / 2 + 0.8]], PAL.ground, 0.9);
    return q; };
  s += bar(EBAR, lit('ebar'), false);
  // the circuit cables: sheath below the floor first, then the floor's front lip is already drawn; earth and neutral routes (deep), sheaths inside, live (front)
  CIRC.forEach((c, i) => { s += wire(K, [[MCBX(i), 20, -45], [MCBX(i), 20, 0]], 4.6, WIRE.S, { caps: [false, false] }); });
  s += S.box(BOX.x0, BOX.x1, BOX.yf, BOX.yf + 4, BOX.z0, BOX.z0 + BOX.t, 'lo');
  CIRC.forEach((c, i) => { s += wire(K, c.E, 1.5, WIRE.E, { stripe: PAL.line, lit: lit('ew'), rf: 6 }); });
  CIRC.forEach((c, i) => { s += wire(K, c.N, 1.5, WIRE.N, { lit: lit('nw'), rf: 6 }); });
  CIRC.forEach((c, i) => { s += wire(K, [[MCBX(i), 20, BOX.z0 + BOX.t], [MCBX(i), 20, 32]], 4.6, WIRE.S, { caps: [false, true] });
    const QG = plane(K, (u, v) => [u, v, BOX.z0 + BOX.t + 0.01]); s += QG.poly(QG.circ(MCBX(i), 20, 6.5, 20), 'none', ST('mid', 1)); });
  s += bar(NBAR, lit('nbar'), true);
  // the RCD's neutral out, up and over to the neutral bar
  s += wire(K, [[-75, -8, MOD.z1 - 2], [-75, -8, 214], [12, 44, 220], [12, 44, NBAR.z0 + 2]], 2.2, WIRE.N, { lit: lit('nw') || lit('rcdN'), rf: 10 });
  CIRC.forEach((c, i) => { s += wire(K, c.L, 1.5, WIRE.L, { lit: lit('lw') || mcbLit(i) && lit('circ'), rf: 8 }); s += flowLine(K, c.L, HI, th, 1, 0.9 * live * (o.circFlow ? 1 : 0)); });
  // main switch to RCD links: neutral behind, live in front
  const linkN = [[-113, 2, MOD.z0 + 2], [-113, 2, 98], [-75, 2, 98], [-75, 2, MOD.z0 + 2]], linkL = [[-131, -8, MOD.z0 + 2], [-131, -8, 91], [-93, -8, 91], [-93, -8, MOD.z0 + 2]];
  s += wire(K, linkN, 2.6, WIRE.N, { rf: 5 }) + wire(K, linkL, 2.6, WIRE.L, { rf: 5, lit: lit('links') }) + flowLine(K, linkL, HI, th, 1.8, 0.9 * flow * (1 - ms));
  // modules, far (right) to near (left)
  const QF = y => plane(K, (u, v) => [u, y, v]);
  DEV.slice().reverse().forEach(d => {
    const l = d.id === 'mcb' ? mcbLit(d.i) : lit(d.id), x0 = d.x0 + 0.4, x1 = d.x1 - 0.4, tone = d.id === 'blank' ? 'mid' : 'hi';
    s += S.box(x0, x1, MOD.yf, MOD.yb, MOD.z0, MOD.z1, tone, l && d.id !== 'mcb' ? false : false);
    const F = QF(MOD.yf - 0.01);
    if (d.id !== 'blank') for (let p = 0; p < d.p; p++) { const cx = d.x0 + 9 + 18 * p;
      for (const z of [MOD.z1 - 9, MOD.z0 + 9]) s += F.poly(F.circ(cx, z, 3.6, 18), PAL.ground, ST('hi', 1)) + F.poly(F.circ(cx, z, 2.6, 16), l ? HI : STEEL, l ? LITS : '') + F.line([[cx - 2.2, z], [cx + 2.2, z]], PAL.ground, 1);
      s += F.line([[cx - 6, MOD.z1 - 3], [cx + 6, MOD.z1 - 3]], PAL.dim, 0.8, 'stroke-opacity="0.5"'); }
    // the nose with its toggle, window and label
    s += S.box(x0 + 0.6, x1 - 0.6, MOD.yn, MOD.yf, MOD.n0, MOD.n1, tone, l);
    const N = QF(MOD.yn - 0.01), w = x1 - x0;
    if (d.id === 'blank') { s += N.line([[x0 + 4, 150], [x1 - 4, 150]], PAL.dim, 0.8, 'stroke-opacity="0.5"'); return; }
    // label plate with the rating, ruled
    s += N.poly(N.rect(x0 + 2.5, x1 - 2.5, MOD.n0 + 3, MOD.n0 + 12), l ? mix(HI, PAL.ground, 0.25) : mix(PAL.ground, PAL.line, 0.2), ST('hi', 0.8));
    { const lab = d.id === 'mcb' ? RATING[d.i] : d.id === 'ms' ? '100 A' : '30 mA', Mf = (u, v) => [u, MOD.yn - 0.05, v];
      s += faceText(K, Mf, (x0 + x1) / 2, MOD.n0 + 4.6, 6.4, lab);
      if (d.id !== 'mcb') s += faceText(K, Mf, (x0 + x1) / 2, MOD.n1 - 7.6, 4.2, d.id === 'ms' ? 'MAIN SWITCH' : 'RCD', { fill: PAL.line, w: 600 }); }
    { const Mf = (u, v) => [u, MOD.yn - 0.05, v]; s += faceText(K, Mf, x0 + 2.6, 165, 3.6, 'I', { fill: PAL.dim, anchor: 'start' }) + faceText(K, Mf, x0 + 2.2, 133, 3.6, 'O', { fill: PAL.dim, anchor: 'start' }); }
    // on/off window
    const off = d.id === 'ms' ? ms : d.id === 'rcd' ? rtrip : 0;
    s += N.poly(N.rect(x1 - 7, x1 - 3, MOD.n1 - 9, MOD.n1 - 4), off > 0.5 ? PAL.ground : (l ? PAL.ground : PAL.line), ST('hi', 0.7));
    // RCD test button
    if (d.id === 'rcd') { const tb = clamp(o.test || 0); s += S.box(x0 + 5, x0 + 13, MOD.yn - 3 + 2.5 * tb, MOD.yn, MOD.n0 + 13, MOD.n0 + 21, 'hi', lit('test')) + faceText(K, (u, v) => [u, MOD.yn - 3.05 + 2.5 * tb, v], x0 + 9, MOD.n0 + 15.4, 5, 'T'); }
    // toggle: up is on
    const a = lerp(32, -32, off) * deg, pv = [MOD.yn + 2, 150], Lg = 18, hw = 5;
    const tip = [pv[0] - Lg * Math.cos(a), pv[1] + Lg * Math.sin(a)], base = [pv[0], pv[1]];
    const T = (u, v, yy, zz) => [u, yy, zz], nx = Math.sin(a) * hw, nz = Math.cos(a) * hw;
    const tx0 = x0 + 3, tx1 = x1 - 3, tl = d.id === 'ms' ? lit('ms') || lit('toggle') : l;
    const prof = [[base[0] + nx, base[1] + nz], [tip[0] + nx * 0.8, tip[1] + nz * 0.8], [tip[0] - nx * 0.8, tip[1] - nz * 0.8], [base[0] - nx, base[1] - nz]];
    s += S.box(tx0, tx1, MOD.yn - 1.5, MOD.yn, 138, 162, 'mid');
    s += plane(K, (u, v) => [u, v, 0]) && '';
    // the toggle as a prism along x
    { const P3 = (pp, xx) => [xx, pp[0], pp[1]], faces = [];
      for (let k = 0; k < 4; k++) { const A = prof[k], B = prof[(k + 1) % 4]; faces.push([P3(A, tx0), P3(B, tx0), P3(B, tx1), P3(A, tx1)]); }
      faces.push(prof.map(pp => P3(pp, tx0)));
      faces.sort((p, q) => C.D(p.reduce((m, v) => add(m, v), [0, 0, 0])) / p.length - C.D(q.reduce((m, v) => add(m, v), [0, 0, 0])) / q.length);
      for (const fc of faces) s += K.face(fc, tl ? 'lit' : 'hi', { both: false }) || '';
      if (tl) s += faces.map(fc => K.face(fc, 'lit') ? K.poly(fc, HI, LITS) : '').join(''); }
  });
  // the comb busbar along the top terminals, from the RCD's live out to the last MCB
  s += S.box(-97, 76, MOD.yf - 5, MOD.yf - 1, 187, 193, 'hi', lit('bus'));
  for (let i = -1; i < 8; i++) { const cx = i < 0 ? -93 : MCBX(i); s += S.box(cx - 2, cx + 2, MOD.yf - 2, MOD.yf - 0.5, 183, 187, 'hi', lit('bus')); }
  s += flowLine(K, [[-95, MOD.yf - 5.2, 190], [74, MOD.yf - 5.2, 190]], HI, th, 1.6, 0.9 * live);
  // meter tails in from the top (inside part)
  const tailL = x => [[x, -8, BOX.z1], [x, -8, MOD.z1 - 2]];
  s += wire(K, tailL(-113), 5.2, WIRE.N, { caps: [false, false], lit: lit('tails') }) + wire(K, tailL(-131), 5.2, WIRE.L, { caps: [false, false], lit: lit('tails') }) + flowLine(K, tailL(-131), HI, th, 2.6, 0.9 * flow);
  // top wall, then the tails above it, then the left wall (nearest)
  s += S.box(BOX.x0, BOX.x1, BOX.yf, BOX.yb, BOX.z1 - BOX.t, BOX.z1, 'lo');
  const QT = plane(K, (u, v) => [u, v, BOX.z1 + 0.01]);
  for (const x of [-131, -113]) s += QT.poly(QT.circ(x, -8, 8, 22), mix(PAL.ground, PAL.dim, 0.12), ST('mid', 1));
  for (const x of [-40, 20, 80]) s += QT.poly(QT.circ(x, 6, 10, 22), 'none', ST('lo', 0.9, 0.7));
  const tailU = x => [[x, -8, BOX.z1], [x, -8, BOX.z1 + 90]];
  s += wire(K, tailU(-113), 5.2, WIRE.N, { caps: [false, false], lit: lit('tails') }) + wire(K, tailU(-131), 5.2, WIRE.L, { caps: [false, false], lit: lit('tails') }) + flowLine(K, tailU(-131), HI, th, 2.6, 0.9 * flow);
  s += S.box(BOX.x0, BOX.x0 + BOX.t, BOX.yf, BOX.yb, BOX.z0, BOX.z1, 'lo');
  // cover screw bosses on the front edges
  const QE = plane(K, (u, v) => [u, BOX.yf - 0.01, v]);
  for (const [u, v] of [[BOX.x0 + 2.5, 20], [BOX.x0 + 2.5, 280], [BOX.x1 - 2.5, 20], [BOX.x1 - 2.5, 280]]) s += QE.poly(QE.circ(u, v, 1.8, 12), PAL.ground, ST('hi', 0.8));
  return s;
}

// ================================================================== M: one breaker, cut in half ============================================
const CAM_M = camera(-16, 9), KM = kit(CAM_M);
const MB = { pv: [28, 30], tip0: [20.5, 56], F: [17.6, 56], coil: { u0: 6, u1: 25, v: 66, r: 5.6 }, bim: { u: 37, v0: 16, v1: 50 }, tog: [58, 45] };
const MP = {                                                    // world points the story points at
  coil: [15, 0, 66], contacts: [19, 0, 56], bim: [37.5, 0, 36], spring: [29, 0, 50], latch: [47, 0, 57], chute: [12, 0, 32],
  plunger: [26, 0, 66], toggle: [70, 0, 52], lineT: [23, 0, 80], loadT: [23, 0, 8], braid: [31, 0, 44], arc: [19, 0, 52] };
function viewM(t, o = {}) {
  const K = KM, C = CAM_M, lit = k => !!(o.lit && o.lit[k]);
  const open = clamp(o.open || 0), heat = clamp(o.heat || 0), plg = clamp(o.plunger || 0), mag = clamp(o.mag || 0), arc = clamp(o.arc || 0), split = clamp(o.split || 0);
  const I = o.I === undefined ? 1 : o.I, th = o.th || 0;
  const XZ = (u, v, y = 0) => [u, y, v], Q = plane(K, (u, v) => XZ(u, v, 0)), QB = plane(K, (u, v) => XZ(u, v, 9));
  const pr = (prof, tone, l, w0 = 0, w1 = 5, cut = false) => K.prism(prof, (u, v, w) => [u, w, v], w0, w1, l ? 'lit' : tone, { cutFace: cut && !l, frontTone: l ? 'lit' : undefined }) + (l ? `<polygon points="${prof.map(p => { const q = K.P(XZ(p[0], p[1], w0)); return f(q[0]) + ',' + f(q[1]); }).join(' ')}" fill="${HI}" ${LITS}/>` : '');
  const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const rot = (p, c, a) => { const dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
  let s = '';
  // DIN rail section behind the clip
  s += pr([[-7.5, 27.5], [0, 27.5], [0, 31], [-6, 31], [-6, 59], [0, 59], [0, 62.5], [-7.5, 62.5]], 'mid', false, -2, 14);
  // the far half of the case: its inside wall, then the cut walls round the outline
  const OUT = [[0, 0], [44, 0], [44, 22], [68, 22], [68, 68], [44, 68], [44, 90], [0, 90]];
  s += QB.poly(OUT, mix(PAL.ground, PAL.dim, 0.07), ST('lo', 1));
  for (const u of range(4, 40, 9)) s += QB.line([[u, 3], [u, 87]], PAL.dim, 0.5, 'stroke-opacity="0.18"');
  const wt = 2.4;
  const walls = [rect(0, 44, 0, wt), rect(44 - wt, 44, 0, 22), rect(44, 68, 22, 22 + wt), rect(68 - wt, 68, 22, 68), rect(44, 68, 68 - wt, 68), rect(44 - wt, 44, 68, 90), rect(0, 44, 90 - wt, 90),
    rect(0, wt, 0, 27.5), rect(0, wt, 62.5, 90), rect(0, 7, 27.5, 31), rect(0, 7, 59, 62.5)];
  for (const w of walls) s += pr(w, 'mid', false, 0, 9, true);
  // the DIN clip (slider at the bottom) and the rail slot
  s += pr(rect(2.4, 16, 2.4, 6), 'hi', false, 0, 6);
  // internal ribs of the case
  s += pr(rect(30, 41.6, 64, 66), 'mid', false, 2, 9) + pr(rect(2.4, 24, 46, 47.5), 'mid', false, 2, 9);
  // ---- line terminal (top): cage clamp, screw from the front, wire entry from the top
  const lt = lit('terminals');
  s += pr(rect(12, 34, 72, 84), 'hi', lt, 0, 6) + pr(rect(15, 31, 75, 81), 'mid', false, 0, 6.2);
  s += pr(rect(31, 41.6, 76.5, 79.5), 'hi', lt, 0, 3.5) + pr(rect(38.5, 41.6, 74.5, 81.5), 'hi', lt, 0, 6);
  // ---- the coil: a strip down from the terminal, the winding, and the plunger inside
  const co = MB.coil, cl = lit('coil') || mag > 0.5;
  s += pr([[12, 72], [12, 70], [4, 70], [4, 64], [6, 64], [6, 68], [14, 68], [14, 72]], 'hi', false, 0, 4);
  s += pr(rect(co.u0, co.u1, co.v - co.r, co.v + co.r), 'mid', false, 0, 7);
  for (let k = 0; k < 9; k++) { const u = lerp(co.u0 + 1.2, co.u1 - 1.2, k / 8); s += Q.poly(Q.rect(u - 0.9, u + 0.9, co.v - co.r, co.v + co.r), cl ? (mag > 0.5 ? HI : mix(HI, PAL.ground, 0.2)) : COPPER, cl ? LITS : ST('hi', 0.8)); }
  if (mag > 0.01) s += `<g opacity="${f(mag)}">` + [9, 13, 17].map(r => Q.line(Q.circ((co.u0 + co.u1) / 2, co.v, r, 40), HI, 0.9, 'stroke-dasharray="1.5 1.5"')).join('') + '</g>';
  const pu = 5.5 * plg;
  s += pr(rect(9 + pu, 27 + pu, co.v - 2.2, co.v + 2.2), 'hi', lit('plunger'), -0.5, 3);
  // ---- fixed contact on its carrier, which runs down into the left arc runner
  const cf = lit('contacts');
  s += pr([[4, 64], [6, 64], [6, 58], [16, 58], [16, 54], [6, 54], [5, 46], [3, 46], [4, 56]], 'hi', false, 0, 4);
  s += pr(rect(16, 18, 53.5, 58.5), 'hi', cf, 0, 4.5);
  // ---- arc chute: steel splitter plates between the runners
  const ch = lit('chute');
  s += pr(rect(2.6, 4, 20, 46), 'hi', false, 0, 6) + pr(rect(21, 22.4, 20, 44), 'hi', false, 0, 6);
  for (let k = 0; k < 8; k++) { const v = 21 + 3 * k; s += pr([[4.5, v], [20.5, v], [20.5, v + 1.1], [13.5, v + 1.1], [12.5, v + 2.2], [11.5, v + 1.1], [4.5, v + 1.1]], 'hi', ch, 0, 7); }
  s += pr(rect(4.5, 20.5, 17.5, 19.5), 'mid', false, 0, 7);
  // ---- moving contact arm on its pivot; the spring pulls it open
  const aOpen = -24 * deg * open, A = p => rot(p, MB.pv, aOpen), ml = lit('contacts') || lit('arm');
  const armP = [[27, 30], [29, 30], [24, 58], [23.4, 66.5], [21.6, 66.5], [22, 58], [21.4, 58], [21.4, 54], [22.6, 54], [25.5, 31]].map(A);
  const sp0 = A([23.3, 50]), sp1 = [35, 50];
  { const n = 7, dx = (sp1[0] - sp0[0]) / (2 * n), dy = (sp1[1] - sp0[1]) / (2 * n), nx = -(sp1[1] - sp0[1]), ny = sp1[0] - sp0[0], nl = Math.hypot(nx, ny) || 1, P = [sp0];
    for (let k = 1; k < 2 * n; k++) P.push([sp0[0] + dx * k + (k % 2 ? 1 : -1) * 1.8 * nx / nl, sp0[1] + dy * k + (k % 2 ? 1 : -1) * 1.8 * ny / nl]); P.push(sp1);
    s += Q.line(P, lit('spring') ? HI : STEEL, 0.6) + Q.dotAt(sp1[0], sp1[1], 1.4, STEEL, ST('hi', 0.8)); }
  s += pr(armP, 'hi', ml, 0, 4);
  const mc = A([20.6, 56]); s += pr(rect(mc[0] - 1, mc[0] + 1.2, mc[1] - 2.5, mc[1] + 2.5), 'hi', cf, -0.3, 4.5);
  s += Q.dotAt(MB.pv[0], MB.pv[1], 1.6, PAL.ground, ST('hi', 1));
  // ---- the flexible braid from the arm to the top of the bimetal
  const bd = 3.6 * heat, bimTop = [MB.bim.u + bd, MB.bim.v1], braid0 = A([26.5, 36]);
  { const P = range(0, 1, 14).map(k => [lerp(braid0[0], bimTop[0] - 0.5, k), lerp(braid0[1], bimTop[1] - 4, k) - 4 * Math.sin(Math.PI * k)]);
    s += Q.line(P, COPPER, 1.2) + Q.line(P, PAL.ground, 0.35, 'stroke-dasharray="0.5 0.5"'); }
  // ---- the bimetal: two layers welded together, fixed at the bottom; heat bends the top to the right
  const bl = lit('bimetal'), hc = heat > 0.05 ? mix(COPPER, HI, heat) : COPPER;
  { const N = 12, pts = k => { const s1 = k / N, v = lerp(MB.bim.v0, MB.bim.v1, s1); return [MB.bim.u + bd * s1 * s1, v]; };
    const lay = (o0, o1, fill) => { const P = range(0, N, N).map(k => { const p = pts(k); return [p[0] + o0, p[1]]; }), R = range(N, 0, N).map(k => { const p = pts(k); return [p[0] + o1, p[1]]; }); return pr(P.concat(R), 'hi', bl, 0, 5) + (bl ? '' : Q.poly(P.concat(R), fill, ST('hi', 0.9))); };
    s += lay(-1.3, 0, bl ? HI : mix(hc, PAL.ground, 0.25)) + lay(0, 1.3, bl ? mix(HI, '#ffffff', 0.25) : hc); }
  // load terminal (bottom) and its strip up to the bimetal
  s += pr([[34, 10], [34, 12], [36.2, 12], [36.2, 17], [38.6, 17], [38.6, 10]], 'hi', false, 0, 5);
  s += pr(rect(12, 34, 4, 15), 'hi', lt, 0, 6) + pr(rect(15, 31, 7, 12), 'mid', false, 0, 6.2) + pr(rect(31, 41.6, 8, 11), 'hi', lt, 0, 3.5) + pr(rect(38.5, 41.6, 6, 13), 'hi', lt, 0, 6);
  // ---- trip lever (pivot above the bimetal) and latch, worked by the toggle
  const lean = (heat > 0.85 ? (heat - 0.85) / 0.15 : 0) * 8 * deg + open * 6 * deg, LP = [42, 52], ll = lit('latch');
  const lever = [[40.5, 46.5], [41.6, 46.5], [43, 52], [46, 59], [44.8, 59.4], [41.6, 52.6]].map(p => rot(p, LP, -lean));
  s += pr(lever, 'hi', ll, 0, 4) + Q.dotAt(LP[0], LP[1], 1.2, PAL.ground, ST('hi', 0.9));
  // toggle: pivot in the nose, handle out through the front; on is up
  const ta = lerp(30, -30, open) * deg, TP = MB.tog, tl = lit('toggle');
  const handle = [[56, 42], [79, 42], [80, 48], [56, 48]].map(p => rot(p, TP, ta));
  const crankPin = rot([52, 52], TP, ta * 0.9);
  const latchPt = [lerp(47, 49.5, open), lerp(57, 61, open)];
  s += Q.line([crankPin, latchPt], STEEL, 1) + Q.line([latchPt, A([22.6, 63])], ll ? HI : STEEL, 1);
  s += Q.dotAt(latchPt[0], latchPt[1], 1.4, ll ? HI : STEEL, ST('hi', 0.8));
  s += pr(handle, 'hi', tl, 0, 5);
  s += pr(range(0, 2 * Math.PI, 18).slice(0, 18).map(a => [TP[0] + 6 * Math.cos(a), TP[1] + 6 * Math.sin(a)]), 'mid', tl, 0, 6);
  s += Q.dotAt(TP[0], TP[1], 1.3, PAL.ground, ST('hi', 0.9)) + Q.dotAt(crankPin[0], crankPin[1], 1.1, STEEL, ST('hi', 0.8));
  // ---- current: terminal, coil, fixed contact, arm, braid, bimetal, terminal
  if (I > 0.01 && open < 0.3) { const path = [[23, 78], [13, 71], [5, 70], [5, 66], [co.u0 + 1, co.v], [co.u1 - 1, co.v], [co.u1 - 1, 61], [12, 58], [17, 56], [mc[0], mc[1]], [24, 46], braid0, [bimTop[0] - 0.5, bimTop[1] - 4], [MB.bim.u + 0.6, 30], [MB.bim.u + 0.6, 16], [37.4, 12], [23, 9]];
    s += `<polyline points="${path.map(p => { const q = K.P(XZ(p[0], p[1], -0.6)); return f(q[0]) + ',' + f(q[1]); }).join(' ')}" fill="none" stroke="${I > 1.5 ? HI : PAL.line}" stroke-opacity="${f(0.85 * (1 - open / 0.3))}" stroke-width="0.4" stroke-dasharray="1 1.6" stroke-dashoffset="${f(-th)}" stroke-linecap="round"/>`; }
  // ---- the arc: first between the contacts, then driven down the runners and cut up between the plates
  if (arc > 0.01) { let g = '';
    const jag = (a, b, n, seed, amp) => { const P = [a]; for (let k = 1; k < n; k++) { const u = k / n, h = Math.sin(seed * 12.9 + k * 7.1 + t * 40) * amp; P.push([lerp(a[0], b[0], u) + h, lerp(a[1], b[1], u) + Math.cos(seed + k * 3.3 + t * 33) * amp * 0.5]); } P.push(b); return P; };
    if (split < 0.5) { const k = split / 0.5, a = [lerp(17.5, 4.2, k), lerp(56, 45, k)], b = [lerp(mc[0] - 0.6, 21.6, k), lerp(mc[1], 44, k)];
      g += `<g opacity="${f(arc)}"><circle cx="${f(K.P(XZ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -1))[0])}" cy="${f(K.P(XZ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -1))[1])}" r="9" fill="url(#arcG)"/>` + Q.line(jag(a, b, 7, 1, 0.9), '#ffffff', 1.1) + Q.line(jag(a, b, 7, 2, 1.4), HI, 0.7) + '</g>'; }
    else { const k = (split - 0.5) / 0.5, op = arc * (1 - sm((k - 0.55) / 0.45));
      g += `<g opacity="${f(op)}">`; for (let j = 0; j < 7; j++) { const v0 = 22.1 + 3 * j, v1 = v0 + 1.9, a = [lerp(13, 8 + (j % 3), 0), v0], b = [12.5 + Math.sin(j * 2.1 + t * 30) * 0.6, v1];
        const c = K.P(XZ(12.5, (v0 + v1) / 2, -1)); g += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="3.2" fill="url(#arcG)"/>` + Q.line(jag(a, b, 3, j, 0.5), '#ffffff', 0.9); } g += '</g>'; }
    s += g; }
  return s;
}

// ================================================================== R: how the RCD senses ==================================================
const CAM_R = camera(-28, 24), KR = kit(CAM_R);
const RG = { R: 52, r: 11, xl: -16, xn: 16, zt: 150, zb: -150, coilA: -62 };
const RP = {                                                    // world points the story points at
  ring: [-RG.R * Math.cos(30 * deg), -RG.R * Math.sin(30 * deg), RG.r], live: [RG.xl, 0, 110], neutral: [RG.xn, 0, 110], coil: [RG.R * Math.cos(RG.coilA * deg), RG.R * Math.sin(RG.coilA * deg), 0],
  relay: [100, 0, 40], contacts: [0, 0, 92], lamp: [0, 0, -172], person: [-88, 0, -140], test: [-76, 0, 70], earth: [-88, 0, -205] };
function viewR(t, o = {}) {
  const K = KR, C = CAM_R, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const leak = clamp(o.leak || 0), trip = clamp(o.trip || 0), test = clamp(o.test || 0), th = o.th || 0, pw = 1 - trip, imb = Math.max(leak, test) * pw;
  const XZ = (u, v) => [u, 0, v], Q = plane(K, XZ);
  let s = '';
  // floor plate the parts stand on, ruled
  const QF = plane(K, (u, v) => [u, v, -230]);
  s += QF.poly(QF.rect(-150, 150, -70, 70), mix(PAL.ground, PAL.dim, 0.05), ST('lo', 1));
  for (const u of range(-140, 140, 14)) s += QF.line([[u, -70], [u, 70]], PAL.dim, 0.5, 'stroke-opacity="0.15"');
  // the iron ring: a torus, axis vertical. Back half, then the conductors, then the front half.
  const ringPt = (a, b, rr = RG.r) => [(RG.R + rr * Math.cos(b)) * Math.cos(a), (RG.R + rr * Math.cos(b)) * Math.sin(a), rr * Math.sin(b)];
  const torusHalf = back => { let q = ''; const N = 48, M = 14;
    const cells = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a0 = 2 * Math.PI * i / N, a1 = 2 * Math.PI * (i + 1) / N, b0 = 2 * Math.PI * j / M, b1 = 2 * Math.PI * (j + 1) / M;
      const P = [ringPt(a0, b0), ringPt(a1, b0), ringPt(a1, b1), ringPt(a0, b1)], am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
      const n = [Math.cos(bm) * Math.cos(am), Math.cos(bm) * Math.sin(am), Math.sin(bm)]; if (dot(n, C.d) <= 0) continue;
      const cen = ringPt(am, bm); const isBack = Math.sin(am) > 0; if (isBack !== back) continue; cells.push({ P, n, d: C.D(cen) }); }
    cells.sort((x, y) => x.d - y.d);
    const rl = lit('ring');
    for (const c of cells) { const L = lam(c.n), col = rl ? mix(HI, PAL.ground, 0.35 * (1 - L)) : mix(PAL.ground, PAL.line, 0.12 + 0.38 * L); q += K.poly(c.P, col, `stroke="${col}" stroke-width="0.6" vector-effect="non-scaling-stroke"`); }
    return q; };
  const rim = back => { const P = range(back ? 0 : Math.PI, back ? Math.PI : 2 * Math.PI, 40); let q = '';
    for (const rr of [RG.R + RG.r, RG.R - RG.r]) { const pts = P.map(a => [rr * Math.cos(a), rr * Math.sin(a), 0]); q += K.line(pts, ST('hi', 1.2)); }
    q += K.line(range(0, 2 * Math.PI, 72).map(a => ringPt(a, Math.PI / 2)).filter(p => back ? p[1] > 0 : p[1] <= 0), ST('hi', 0.8, 0.5)); return q; };
  // the ring's laminations: rings of fine lines on its top
  const lamin = back => { let q = ''; for (const rr of [RG.R - 4, RG.R, RG.R + 4]) { const P = range(0, 2 * Math.PI, 72).map(a => [rr * Math.cos(a), rr * Math.sin(a), Math.sqrt(Math.max(0, RG.r * RG.r - (rr - RG.R) * (rr - RG.R))) + 0.1]).filter(p => back ? p[1] > 0 : p[1] <= 0); q += K.line(P, ST('mid', 0.6, 0.5)); } return q; };
  // magnetic flux round the ring: two opposite streams when balanced, one strong stream when they don't match
  const flux = (dir, col, op, back) => { if (op < 0.01) return ''; const P = range(0, 2 * Math.PI, 96).map(a => ringPt(a, Math.PI / 2, RG.r + 0.4)).filter(p => back ? p[1] > 0 : p[1] <= 0);
    return `<polyline points="${P.map(p => { const q = K.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ')}" fill="none" stroke="${col}" stroke-opacity="${f(op)}" stroke-width="2" stroke-dasharray="4 6" stroke-dashoffset="${f(dir * th * 0.6)}" stroke-linecap="round"/>`; };
  const bal = pw * (1 - imb) * clamp(o.fluxShow === undefined ? 0 : o.fluxShow);
  // sense coil on the ring, at coilA
  const coil = back => { let q = ''; const a0 = RG.coilA * deg; for (let k = 0; k < 9; k++) { const a = a0 + (k - 4) * 0.075, P = range(0, 2 * Math.PI, 20).map(b => ringPt(a, b, RG.r + 1.3));
      const seg = []; P.forEach(p => { const fr = dot(sub(p, ringPt(a, 0, 0)), C.d) > 0; if (fr !== back) seg.push(p); });
      q += K.line(P.filter(p => (dot(sub(p, [RG.R * Math.cos(a), RG.R * Math.sin(a), 0]), C.d) > 0) !== back), `stroke="${lit('coil') || imb > 0.3 ? HI : COPPER}" stroke-width="${back ? 1 : 1.8}" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"`); } return q; };
  s += torusHalf(true) + rim(true) + lamin(true) + flux(1, PAL.dim, 0.7 * bal, true) + flux(-1, PAL.dim, 0.7 * bal, true) + flux(1, HI, imb, true);
  // conductors: live down to the load, neutral back up
  const cond = (x, col, l) => wire(K, [[x, 0, RG.zt + 40], [x, 0, 102 + 10 * trip]], 3.6, col, { lit: l, caps: [false, true] }) + wire(K, [[x, 0, 86], [x, 0, -118]], 3.6, col, { lit: l, caps: [true, true] });
  // the lamp and its leads (the load), below the ring
  const lampOn = pw * clamp(o.lamp === undefined ? 1 : o.lamp);
  s += wire(K, [[RG.xl, 0, -118], [RG.xl, 0, -150], [-6, 0, -158]], 2.2, WIRE.L, { rf: 6, lit: lit('live') }) + wire(K, [[RG.xn, 0, -118], [RG.xn, 0, -150], [6, 0, -158]], 2.2, WIRE.N, { rf: 6, lit: lit('neutral') });
  { const c = K.P([0, 0, -176]), r = 15, base = K.P([0, 0, -158]);
    if (lampOn > 0.02) s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r * 2.8)}" fill="url(#lampG)" opacity="${f(lampOn)}"/>`;
    s += S.box(-8, 8, -8, 8, -162, -150, 'hi') + `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="${lampOn > 0.5 ? mix(PAL.line, '#ffffff', 0.35) : mix(PAL.ground, PAL.dim, 0.2)}" ${ST('hi', 1.3)}/>`;
    s += Q.line([[-4, -160], [-3, -172], [3, -172], [4, -160]], lampOn > 0.5 ? PAL.ground : PAL.line, 1); }
  s += cond(RG.xn, WIRE.N, lit('neutral')) + cond(RG.xl, WIRE.L, lit('live'));
  // current arrows on the wires: live flowing down (out), neutral up (back); the neutral carries less when some leaks
  const fl = pw * clamp(o.flow === undefined ? 1 : o.flow);
  s += flowLine(K, [[RG.xl, -4.2, RG.zt + 40], [RG.xl, -4.2, -150]], HI, th, 1.8, 0.95 * fl) + flowLine(K, [[RG.xn, -4.2, -150], [RG.xn, -4.2, RG.zt + 40]], PAL.line, th * (1 - 0.35 * leak), 1.8, 0.8 * fl);
  s += torusHalf(false) + rim(false) + lamin(false) + coil(false) + flux(1, PAL.dim, 0.7 * bal, false) + flux(-1, PAL.dim, 0.7 * bal, false) + flux(1, HI, imb, false);
  // sense coil leads to the trip relay
  const cp = ringPt(RG.coilA * deg + 0.35, 0, RG.r + 1.5);
  s += wire(K, [cp, [62, cp[1], 4], [86, 0, 20], [92, 0, 30]], 0.9, COPPER, { rf: 8, lit: lit('coil') || imb > 0.3 });
  // trip relay: a small solenoid whose plunger kicks the trip bar
  const rl = lit('relay') || trip > 0.5;
  s += S.box(84, 116, -14, 14, 22, 60, 'hi', false);
  s += K.cyl([100, 0, 60], [100, 0, 66 + 10 * trip], 3.5, rl ? 'lit' : 'hi');
  for (let k = 0; k < 7; k++) s += S.box(85.5, 114.5, -14.5, -13.6, 27 + 4.5 * k, 29 + 4.5 * k, 'mid');
  // the two main contacts above the ring, opened together by the trip bar
  const lift = 10 * trip, cl = lit('contacts');
  for (const x of [RG.xl, RG.xn]) { s += S.box(x - 6, x + 6, -6, 6, 92, 96, 'hi', cl) + S.box(x - 6, x + 6, -6, 6, 98 + lift, 102 + lift, 'hi', cl); }
  s += S.box(-30, 108, -3, 3, 104 + lift, 108 + lift, 'mid', lit('bar'));
  s += K.cyl([100, 0, 66 + 10 * trip], [100, 0, 104 + lift], 1.6, 'hi');
  // test button: a resistor from live after the ring to neutral before it, through a push button
  const tl = lit('test');
  const tp = [[RG.xl, 0, -60], [-76, 0, -60], [-76, 0, 52]], tq = [[-76, 0, 80 + 0], [-76, 0, 124], [RG.xn, 0, 124]];
  s += wire(K, tp, 1.2, WIRE.L, { rf: 8, lit: tl }) + wire(K, tq, 1.2, WIRE.N, { rf: 8, lit: tl });
  s += S.box(-82, -70, -6, 6, 20, 46, 'hi', tl);
  for (let k = 0; k < 4; k++) s += S.box(-82.5, -69.5, -6.5, -6, 24 + 5.5 * k, 26.5 + 5.5 * k, 'mid');
  s += S.box(-86, -66, -10, 10, 54, 62, 'hi') + S.box(-80, -72, -4, 4, 62 - 3 * test, 74 - 3 * test, 'hi', tl);
  if (test > 0.3) s += flowLine(K, tp.concat([[-76, 0, 124], [RG.xn, 0, 124]]), HI, th, 1.2, 0.9 * pw);
  // the leak: a person touching the live wire, standing on the ground (earth)
  if (o.person) { const pl = lit('person'), col = pl ? HI : PAL.line, op = clamp(o.person);
    const P2 = (u, v) => K.P([u, 0, v]), pt = p => f(p[0]) + ',' + f(p[1]), hx = -100, hand = [RG.xl - 3.8, -112];
    const head = P2(hx, -104), body = [[hx, -114], [hx, -166]], armR = [[hx, -124], [-62, -118], hand], legs = [[hx - 13, -226], [hx, -166], [hx + 13, -226]], armL = [[hx, -124], [hx - 18, -150]];
    s += `<g opacity="${f(op)}">` + `<circle cx="${f(head[0])}" cy="${f(head[1])}" r="9" fill="${PAL.ground}" stroke="${col}" stroke-width="2.6"/>` +
      [body, armR, legs, armL].map(L => `<polyline points="${L.map(p => pt(P2(...p))).join(' ')}" fill="none" stroke="${col}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    // earth symbol where the feet meet the ground
    for (let k = 0; k < 3; k++) { const w = 18 - 6 * k; s += K.line([[hx - w, 0, -232 - 5 * k], [hx + w, 0, -232 - 5 * k]], `stroke="${PAL.line}" stroke-width="2.2" fill="none"`); }
    s += '</g>';
    if (leak > 0.05) s += flowLine(K, [[hand[0], -3, hand[1]], [-62, -3, -118], [hx, -3, -124], [hx, -3, -166], [hx, -3, -228]], HI, th, 2.2, 0.95 * leak * pw, 3); }
  return s;
}

const api = { viewU, viewM, viewR, KU, KM, KR, CAM_U, CAM_M, CAM_R, UP, MP, RP, DEV, MCBX, RATING, BOX, MOD, NBAR, EBAR };
if (typeof module !== 'undefined') module.exports = api; else root.Breaker = api;
})(this);
