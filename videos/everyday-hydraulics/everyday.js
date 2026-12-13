// Everyday hydraulics, blueprint style. Millimetres. Browser (window.Everyday) or Node.
// Reuses plane.js's kit (Plane.lib) and the press's solids (Press.solids). Each view is one machine cut open:
//  T the second trick: oil squeezed through a small hole (a dashpot)
//  S soft-close toilet seat, with its rotary damper cut across the hinge
//  O office chair gas lift (the one that is not hydraulic)
//  D door closer, seen from above with its top half cut away
//  K twin-tube shock absorber with its spring
//  G rear-loader garbage truck: packer blade, bin tipper, tailgate and ejector
//  R barber chair: foot pump, ram and release valve
//  L hydraulic lift in a low building: car on a ram, pump unit, tank
// Oil under pressure is solid PAL.lit; resting oil is LO; gas is dotted.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const { kit, camera, fillFor, ST, PAL, mix, range, lam, norm, cross, dot, sub, add, scl, lerp, clamp, f, deg, cone, hull } = Pl.lib;
const { solids } = Pr;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const HI = PAL.lit, LO = mix(PAL.ground, PAL.dim, 0.34), INNER = mix(PAL.ground, PAL.dim, 0.06), GAS = mix(PAL.ground, PAL.dim, 0.16);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const MV = k => mix(PAL.ground, PAL.line, 0.16 + 0.22 * k);
const STEEL = mix(PAL.ground, PAL.line, 0.42);

// a drawing plane: (u, v) -> world through M; the same helpers as the press's section, on any plane
function plane(K, M) {
  const pts = a => a.map(([u, v]) => { const q = K.P(M(u, v)); return f(q[0]) + ',' + f(q[1]); }).join(' ');
  const poly = (a, fill, st = '') => `<polygon points="${pts(a)}" fill="${fill}" ${st}/>`;
  const line = (a, col, w, extra = '') => `<polyline points="${pts(a)}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const circ = (cu, cv, r, n = 36, a0 = 0, a1 = 2 * Math.PI) => range(a0, a1, n).map(a => [cu + r * Math.cos(a), cv + r * Math.sin(a)]);
  const cut = a => K.cut(a.map(([u, v]) => M(u, v)), 'hi', 1.5);
  const cutR = (u0, u1, v0, v1) => cut(rect(u0, u1, v0, v1));
  const chan = (a, r, fill) => `<polyline points="${pts(a)}" fill="none" stroke="${PAL.line}" stroke-width="${f(2 * r + 1.6)}" stroke-linejoin="miter" stroke-linecap="butt"/>` +
    `<polyline points="${pts(a)}" fill="none" stroke="${fill}" stroke-width="${f(2 * r)}" stroke-linejoin="miter" stroke-linecap="square"/>`;
  // banded fills: along u ('u') for a part whose axis runs along v, across v ('v') for one whose axis runs along u
  const bands = (u0, u1, v0, v1, colOf, dir, N = 7) => { let s = '';
    for (let i = 0; i < N; i++) { const k = Math.sin(Math.PI * (i + 0.5) / N) * (i < N / 2 ? 1 : 0.8), col = colOf(k, i);
      const r = dir === 'u' ? rect(lerp(u0, u1, i / N), lerp(u0, u1, (i + 1) / N), v0, v1) : rect(u0, u1, lerp(v1, v0, i / N), lerp(v1, v0, (i + 1) / N));
      s += poly(r, col, `stroke="${col}" stroke-width="0.5" vector-effect="non-scaling-stroke"`); }
    return s; };
  const bore = (u0, u1, v0, v1, oil, dir = 'u') => bands(u0, u1, v0, v1, k => oil ? mix(oil, PAL.ground, 0.22 * (1 - k)) : mix(PAL.ground, PAL.dim, 0.04 + 0.12 * k), dir) + poly(rect(u0, u1, v0, v1), 'none', ST('mid', 1.1, 0.8));
  const round = (u0, u1, v0, v1, lit, dir = 'u', tone = 'hi') => bands(u0, u1, v0, v1, k => lit ? mix(PAL.lit, PAL.ground, 0.28 * (1 - k)) : mix(PAL.ground, PAL.line, (tone === 'hi' ? 0.14 : 0.08) + 0.26 * k), dir) + poly(rect(u0, u1, v0, v1), 'none', lit ? LITS : ST(tone, 1.4));
  const dotAt = (u, v, r, fill, st = '') => { const q = K.P(M(u, v)); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${fill}" ${st}/>`; };
  const ball = (u, v, r, lit) => { const q = K.P(M(u, v)), b = lit ? PAL.lit : STEEL, hl = lit ? mix(PAL.lit, '#ffffff', 0.45) : mix(PAL.ground, PAL.line, 0.55);
    return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${b}" ${lit ? LITS : ST('hi', 1.4)}/><circle cx="${f(q[0] - r * 0.33)}" cy="${f(q[1] - r * 0.33)}" r="${f(r * 0.32)}" fill="${hl}"/>`; };
  // coil spring cut in half: axis along v at u (springV) or along u at v (springU)
  const springAx = (P, a0, a1, r, turns, wire, lit) => { let s = ''; const n = Math.max(2, Math.round(turns)), da = (a1 - a0) / n;
    const col = lit ? PAL.lit : mix(PAL.ground, PAL.line, 0.55), back = lit ? mix(PAL.lit, PAL.ground, 0.35) : mix(PAL.ground, PAL.line, 0.35);
    for (let i = 0; i < n; i++) { const aa = a0 + i * da, ab = aa + da / 2; s += `<polyline points="${pts([P(aa, -r), P(ab, r)])}" fill="none" stroke="${back}" stroke-width="${f(wire * 0.8)}" stroke-linecap="round"/>`; }
    for (let i = 0; i <= n; i++) { for (const [aa, sd] of [[a0 + i * da, -r], [a0 + (i + 0.5) * da, r]]) { if ((a1 - aa) * Math.sign(da) < -0.01) continue; const q = K.P(M(...P(aa, sd))); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(wire / 2)}" fill="${col}" ${lit ? LITS : ST('hi', 1.1)}/>`; } }
    return s; };
  const springV = (u, v0, v1, r, turns, wire, lit) => springAx((a, sd) => [u + sd, a], v0, v1, r, turns, wire, lit);
  const springU = (v, u0, u1, r, turns, wire, lit) => springAx((a, sd) => [a, v + sd], u0, u1, r, turns, wire, lit);
  // gas: a fill with a scatter of fine dots that drift with t
  const gas = (u0, u1, v0, v1, t = 0, n = 24, dens = 1) => { let s = poly(rect(u0, u1, v0, v1), GAS, ''); const N = Math.round(n * dens);
    for (let i = 0; i < N; i++) { const a = (i * 0.618 + 0.13 * Math.sin(t * 1.3 + i)) % 1, b = ((i * 0.377 + 0.11) % 1 + 0.05 * Math.cos(t + i * 2)) % 1;
      s += dotAt(lerp(u0, u1, (a + 1) % 1), lerp(v0, v1, (b + 1) % 1), 1.4, PAL.dim, 'opacity="0.8"'); } return s; };
  // a gear seen face on: r pitch radius, n teeth, turned by ang
  const gear = (cu, cv, r, n, ang, lit, fill) => { const P = []; for (let i = 0; i < n * 4; i++) { const a = ang + i * Math.PI / (2 * n), rr = (i % 4 === 0 || i % 4 === 1) ? r + 2.6 : r - 2.6; P.push([cu + rr * Math.cos(a), cv + rr * Math.sin(a)]); }
    return poly(P, fill || (lit ? PAL.lit : STEEL), lit ? LITS : ST('hi', 1.3)) + dotAt(cu, cv, 3, PAL.ground, ST('hi', 1)); };
  const arrow = (a, b, col, w = 3, head = 12) => { const A = K.P(M(...a)), B = K.P(M(...b)), d = norm([B[0] - A[0], B[1] - A[1], 0]), nx = -d[1], ny = d[0];
    return `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0] - d[0] * head * 0.8)}" y2="${f(B[1] - d[1] * head * 0.8)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<polygon points="${f(B[0])},${f(B[1])} ${f(B[0] - d[0] * head + nx * head * 0.5)},${f(B[1] - d[1] * head + ny * head * 0.5)} ${f(B[0] - d[0] * head - nx * head * 0.5)},${f(B[1] - d[1] * head - ny * head * 0.5)}" fill="${col}"/>`; };
  const flow = (a, col, t, w = 3, op = 1, speed = 60) => `<polyline points="${pts(a)}" fill="none" stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${w}" stroke-dasharray="9 13" stroke-dashoffset="${f(-t * speed)}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
  return { M, pts, poly, line, rect, circ, cut, cutR, chan, bore, round, ball, springV, springU, gas, gear, dotAt, arrow, flow };
}
const XZ = (x, z, y = 0) => [x, y, z];

// ==== T: the second trick, a dashpot ===============================================================================
// A cylinder of oil on its side, a piston with one small hole; push the rod and the oil squirts through the hole.
const CAM_T = camera(-22, 15), KT = kit(CAM_T);
function viewT(t, o = {}) {
  const K = KT, S = solids(K, CAM_T), Q = plane(K, XZ), lit = k => !!(o.lit && o.lit[k]);
  const pos = clamp(o.push || 0), v = o.speed || 0, xp = 250 - 150 * pos, R = 40;
  let s = '';
  s += S.box(-30, 330, -10, 60, -70, -50, 'lo', false);                                    // bench
  s += S.half([0, 0, 0], [300, 0, 0], R + 6, 'mid', { cap: false });
  s += Q.bore(0, 300, -R, R, LO, 'v');
  s += Q.cutR(-10, 0, -R - 6, R + 6) + Q.cutR(0, 300, R, R + 6) + Q.cutR(0, 300, -R - 6, -R) + Q.cutR(300, 310, -R - 6, -6) + Q.cutR(300, 310, 6, R + 6);
  s += Q.round(xp, xp + 24, -R + 0.5, R - 0.5, lit('piston'), 'v');
  s += Q.poly(Q.rect(xp - 0.5, xp + 24.5, -3, 3), o.jet ? HI : LO, '');                     // the hole through the piston
  s += Q.round(xp + 24, 420, -7, 7, false, 'v') + S.box(420, 436, -20, 20, -24, 24, 'mid', lit('handle'));
  if (v > 0.05) { for (const z of [-24, -12, 12, 24]) s += Q.arrow([xp - 40, z * 0.9], [xp - 6, z * 0.3], PAL.line, 2.2, 9);
    s += Q.flow([[xp - 6, 0], [xp + 30, 0]], PAL.ground, t, 3, 1, 80 * v);
    for (let k = 0; k < 5; k++) { const ph = (t * 1.8 + k / 5) % 1; s += Q.dotAt(xp + 30 + 8 * ph, 3 * Math.sin(k * 2.1) * ph, 2.2, PAL.lit, `opacity="${f(v * (1 - ph))}"`); } }
  if (o.force) s += Q.arrow([520, 0], [440, 0], PAL.lit, 4 + 4 * clamp(v), 16);
  return s;
}

// ==== S: soft-close toilet seat ====================================================================================
// x forward from the hinge axis (y), z up. Lid angle a: 0 shut, 1 standing up. The damper: a drum of silicone oil on the
// hinge axis, a vane on the shaft sweeping past two fixed ribs; oil has to squeeze through the gaps at the vane tips.
const CAM_S = camera(-26, 16), KS = kit(CAM_S);
const SEAT = { L: 440, th: 22 };
function viewS(t, o = {}) {
  const K = KS, S = solids(K, CAM_S), Q = plane(K, XZ), lit = k => !!(o.lit && o.lit[k]);
  const a = clamp(o.lid === undefined ? 1 : o.lid) * 100 * deg, spd = o.lidV || 0, cold = clamp(o.cold || 0);
  const rot = ([x, z]) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
  let s = '';
  // the cistern and bowl: back half solid, cut down the middle
  const bowl = [[-260, -430], [430, -430], [430, -380], [470, -300], [490, -120], [470, -40], [440, -26], [40, -26], [30, -60], [-40, -60], [-40, 420], [-260, 420]];
  s += S.ext(bowl, ([u, v], w) => [u, w, v], 0, 190, 'lo', false, { smooth: false });
  const cav = [[80, -40], [430, -40], [452, -110], [430, -240], [340, -330], [240, -350], [180, -410], [120, -410], [110, -300], [70, -150]];
  s += Q.cut(bowl) + Q.poly(cav, INNER, ST('mid', 1)) + Q.poly([[180, -410], [120, -410], [118, -360], [185, -360]], LO, '');
  s += Q.poly([[-240, 160], [-60, 160], [-60, 400], [-240, 400]], INNER, ST('mid', 1)) + Q.poly([[-240, 160], [-60, 160], [-60, 330], [-240, 330]], LO, '');
  // seat then lid, turning together about the hinge
  for (const [z0, z1, L, key] of [[-24, -4, SEAT.L, 'seat'], [-2, 18, SEAT.L + 12, 'lid']]) {
    const prof = [[18, z0], [L, z0], [L + 6, (z0 + z1) / 2], [L, z1], [18, z1]].map(rot);
    s += S.ext(prof, ([u, v], w) => [u, w, v], 0, 175, 'mid', lit(key) || lit('lid'));
    if (key === 'seat') { const hole = [[90, z0], [L - 60, z0], [L - 60, z1], [90, z1]].map(rot); s += Q.cut(prof) + Q.poly(hole, INNER, ST('mid', 1)); }
    else s += Q.cut(prof); }
  // hinge post and the damper drum
  s += S.box(-30, 30, 0, 150, -40, -26, 'mid', false);
  const R0 = 22, R1 = 17;
  s += S.half([0, 0, 0], [0, 40, 0], R0 + 4, 'mid', { cap: true });
  s += Q.poly(Q.circ(0, 0, R0 + 4, 48), PAL.ground, '') + Q.cut(Q.circ(0, 0, R0 + 4, 48).concat(Q.circ(0, 0, R1 + 0.5, 48).reverse()));
  // oil (thicker = darker blue when cold), two fixed ribs, the vane on the shaft
  const oilC = lit('oil') ? mix(PAL.lit, PAL.ground, 0.15) : mix(LO, PAL.ground, 0.35 * cold);
  s += Q.poly(Q.circ(0, 0, R1 + 0.5, 48), oilC, '');
  for (const r0 of [90, 270]) { const A = r0 * deg; s += Q.poly([[ (R1 + 0.5) * Math.cos(A - 0.25), (R1 + 0.5) * Math.sin(A - 0.25)], [6.5 * Math.cos(A - 0.5), 6.5 * Math.sin(A - 0.5)], [6.5 * Math.cos(A + 0.5), 6.5 * Math.sin(A + 0.5)], [(R1 + 0.5) * Math.cos(A + 0.25), (R1 + 0.5) * Math.sin(A + 0.25)]], STEEL, ST('hi', 1.1)); }
  const vA = a - 10 * deg; for (const sg of [0, Math.PI]) { const A = vA + sg; s += Q.poly([[5 * Math.cos(A - 0.35), 5 * Math.sin(A - 0.35)], [(R1 - 1.2) * Math.cos(A - 0.12), (R1 - 1.2) * Math.sin(A - 0.12)], [(R1 - 1.2) * Math.cos(A + 0.12), (R1 - 1.2) * Math.sin(A + 0.12)], [5 * Math.cos(A + 0.35), 5 * Math.sin(A + 0.35)]], lit('vane') ? PAL.lit : MV(1.2), lit('vane') ? LITS : ST('hi', 1.2)); }
  s += Q.poly(Q.circ(0, 0, 5.5, 24), lit('vane') ? PAL.lit : MV(0.9), ST('hi', 1.2)) + Q.dotAt(0, 0, 1.5, PAL.ground);
  // squeezed oil: little jets through the gaps at the vane tips, as strong as the lid is fast
  if (Math.abs(spd) > 0.02) for (const sg of [0, Math.PI]) { const A = vA + sg, d = -Math.sign(spd);
    const p0 = [(R1 - 0.6) * Math.cos(A - d * 0.2), (R1 - 0.6) * Math.sin(A - d * 0.2)], p1 = [(R1 - 0.6) * Math.cos(A + d * 0.32), (R1 - 0.6) * Math.sin(A + d * 0.32)];
    s += Q.arrow(p0, p1, PAL.lit, 1.6 + 2 * clamp(Math.abs(spd)), 6); }
  return s;
}

// ==== O: office chair gas lift ======================================================================================
// z up from the floor, x across, cut at y = 0. The lift's outer body rises with the seat; its rod is clipped to the base.
// Inner tube (pressure tube) with a sealed piston on the rod; the annulus between the tubes joins the space below the
// piston at the bottom; the valve at the top joins the space above the piston to the annulus.
const CAM_O = camera(-24, 14), KO = kit(CAM_O);
function viewO(t, o = {}) {
  const K = KO, S = solids(K, CAM_O), Q = plane(K, XZ), lit = k => !!(o.lit && o.lit[k]);
  const h = clamp(o.h === undefined ? 0.5 : o.h), open = clamp(o.valve || 0), zb = 300 + 110 * h, zp = 196;  // body bottom, piston (fixed)
  let s = '';
  // five-star base with castors
  for (let i = 0; i < 5; i++) { const A = (i * 72 + 18) * deg, c = [330 * Math.cos(A), 330 * Math.sin(A)];
    if (c[1] < -40) continue; s += S.tube([0, 0, 140], [c[0], c[1], 90], 18, 'mid', false) + S.tube([c[0], c[1], 90], [c[0], c[1], 40], 9, 'hi', false) + S.tube([c[0] - 10, c[1] - 22, 28], [c[0] - 10, c[1] + 22, 28], 28, 'lo', false); }
  s += S.half([0, 0, 80], [0, 0, 300], 34, 'mid', { cap: false });
  for (let i = 0; i < 5; i++) { const A = (i * 72 + 18) * deg, c = [330 * Math.cos(A), 330 * Math.sin(A)];
    if (c[1] >= -40) continue; s += S.tube([0, 0, 140], [c[0], c[1], 90], 18, 'mid', false) + S.tube([c[0], c[1], 90], [c[0], c[1], 40], 9, 'hi', false) + S.tube([c[0] - 10, c[1] - 22, 28], [c[0] - 10, c[1] + 22, 28], 28, 'lo', false); }
  // base socket cut, the rod clip at the bottom
  s += Q.cutR(-34, -28, 80, 300) + Q.cutR(28, 34, 80, 300) + Q.cutR(-34, 34, 80, 96) + Q.round(-4, 4, 96, zp, lit('rod'));
  // the moving body: outer tube r 25, pressure tube r 17, top cap with the valve
  const zt = zb + 330;
  s += S.half([0, 0, zb], [0, 0, zt], 25, 'mid', { cap: false });
  s += Q.gas(-24, -18.5, zb + 10, zt - 22, t, 14) + Q.gas(18.5, 24, zb + 10, zt - 22, t + 3, 14);
  s += Q.gas(-17, 17, zp + 8, zt - 22, t + 1, 40) + Q.gas(-17, 17, zb + 10, zp, t + 2, 14 * (zp - zb) / 100);
  s += Q.poly(Q.rect(-24, 24, zb + 10, zb + 18), LO, '');                                          // a little oil on the seal
  s += Q.cutR(-25, -24, zb, zt) + Q.cutR(24, 25, zb, zt) + Q.cutR(-18.5, -17, zb + 14, zt - 22) + Q.cutR(17, 18.5, zb + 14, zt - 22) + Q.cutR(-25, 25, zb, zb + 10);
  s += Q.cutR(-25, 25, zt - 22, zt);
  // passages at the bottom (annulus to below the piston) and the valve at the top (above the piston to the annulus)
  s += Q.chan([[-17, zb + 13], [-24, zb + 13]], 1.4, GAS) + Q.chan([[17, zt - 24], [21, zt - 24], [21, zt - 30]], 1.6, open > 0.5 ? (lit('valve') ? PAL.lit : GAS) : GAS);
  s += Q.round(-2.5, 2.5, zt - 24 + 3 * open, zt + 14, lit('valve'));
  // piston and rod (the rod is fixed to the base; the tube slides over it)
  s += Q.round(-4, 4, zp, zb + 10, lit('rod')) + Q.poly(Q.rect(-17, 17, zp, zp + 8), lit('piston') ? PAL.lit : MV(1.2), ST('hi', 1.3));
  if (open > 0.5 && Math.abs(o.hV || 0) > 0.02) { const up = (o.hV || 0) > 0; s += Q.flow(up ? [[0, zp + 14], [0, zt - 26], [21, zt - 26], [21, zb + 30], [21, zb + 13], [0, zb + 13]] : [[0, zb + 13], [21, zb + 13], [21, zt - 26], [0, zt - 26], [0, zp + 14]], PAL.lit, t, 2, 0.9); }
  // tilt mechanism, lever, seat pan and cushion, the back
  // tilt box and seat are cut down the middle too (back half only), so the valve at the top of the lift stays in view
  s += S.box(-110, 110, 0, 100, zt, zt + 30, 'lo', false) + S.tube([110, 40, zt + 12], [200, 40, zt + 6], 5, 'hi', lit('lever')) + S.tube([200, 40, zt + 6], [222, 40, zt], 8, 'mid', lit('lever'));
  const cush = [[-250, zt + 50], [250, zt + 50], [262, zt + 80], [240, zt + 112], [-240, zt + 112], [-262, zt + 80]];
  s += S.box(-240, 240, 0, 230, zt + 30, zt + 50, 'mid', false) + S.ext(cush, ([u, v], w) => [u, w, v], 0, 240, 'mid', lit('seat'), { smooth: true });
  s += Q.cutR(-110, -25, zt, zt + 30) + Q.cutR(25, 110, zt, zt + 30) + Q.cutR(-240, 240, zt + 30, zt + 50) + (lit('seat') ? Q.poly(cush, PAL.lit, LITS) : Q.cut(cush));
  s += S.box(-30, 30, 230, 270, zt + 20, zt + 200, 'lo', false) + S.ext([[-230, 0], [230, 0], [240, 420], [-240, 420]], ([u, v], w) => [u, 270 + w + v * 0.08, zt + 200 + v], 0, 60, 'mid', false);
  return s;
}

// ==== D: door closer, from above ===================================================================================
// x along the closer body, y across it, z up; the top half is cut away at z = 0 so we look down into it.
// Rack-and-pinion: the pinion (on the arm shaft) at the origin drives a hollow piston with a rack in its window.
// Opening pushes the piston toward the spring (+x). Closing, the spring pushes it back and the oil ahead of it must
// leave through the sweep port and valve; for the last ~10 degrees the piston covers the sweep port, so only the latch
// port and valve are left. Open fast and a backcheck valve near full open chokes the flow.
const CAM_D = camera(-16, 58), KD = kit(CAM_D);
const DC = { rp: 15, x0: -150, x1: 150, bore: 21, pl: -132, pr: 30 };
function viewD(t, o = {}) {
  const K = KD, S = solids(K, CAM_D), XY = (u, v) => [u, v, 0], Q = plane(K, XY), lit = k => !!(o.lit && o.lit[k]);
  const ang = clamp(o.door || 0) * 90 * deg, d = DC.rp * ang, vel = o.doorV || 0, closing = vel < -0.01, opening = vel > 0.01;
  const L = DC.pl + d, Rr = DC.pr + d, B = DC.bore, sweepX = -126, latchX = -140, swOpen = L > sweepX + 2.5;
  let s = '';
  // the bottom half of the body below the cut, and the mounting plate on the door
  s += S.box(DC.x0 - 10, DC.x1 + 10, -40, 40, -80, -30, 'lo', false);
  s += S.ext([[DC.x0, -32], [DC.x1, -32], [DC.x1, 32], [DC.x0, 32]], ([u, v], w) => [u, v, w], -30, 0, 'mid', false);
  // cut face of the body with the bore and the return passage drilled along the wall
  s += Q.cut([[DC.x0, -32], [DC.x1, -32], [DC.x1, 32], [DC.x0, 32]]);
  const ahead = closing ? HI : LO, behind = LO;
  s += Q.bore(DC.x0 + 8, DC.x1 - 8, -B, B, null, 'v');
  s += Q.poly(Q.rect(DC.x0 + 8, L, -B, B), ahead, '') + Q.poly(Q.rect(Rr, DC.x1 - 8, -B, B), behind, '');
  s += Q.chan([[latchX, -B], [latchX, -27], [DC.x1 - 20, -27], [DC.x1 - 20, -B]], 2.4, closing ? HI : LO);
  s += Q.chan([[sweepX, -B], [sweepX, -27]], 2.4, closing && swOpen ? HI : LO);
  // adjusting screws: sweep, latch (at the end cap), backcheck near the spring end
  const screw = (x, y0, y1, key) => Q.round(x - 3.5, x + 3.5, y0, y1, lit(key), 'u') + Q.poly([[x - 3.5, y1], [x + 3.5, y1], [x, y1 + 4]], lit(key) ? PAL.lit : STEEL, ST('hi', 1));
  s += screw(sweepX - 6, -44, -30, 'sweep') + screw(latchX - 1, -44, -30, 'latch') + screw(108, -44, -30, 'backcheck');
  s += Q.chan([[108, -27], [108, -B]], 2, opening && o.door > 0.8 ? HI : LO);
  // piston: two heads joined by a frame with a window; rack teeth on one side of the window
  const PL = lit('piston');
  s += Q.round(L, L + 22, -B + 0.5, B - 0.5, PL, 'v') + Q.round(Rr - 22, Rr, -B + 0.5, B - 0.5, PL, 'v');
  s += Q.poly(Q.rect(L + 22, Rr - 22, -B + 0.5, -B + 6), PL ? PAL.lit : MV(1), ST('hi', 1.1)) + Q.poly(Q.rect(L + 22, Rr - 22, B - 6, B - 0.5), PL ? PAL.lit : MV(1), ST('hi', 1.1));
  const rk = []; for (let x = L + 24; x < Rr - 24; x += 4.7) rk.push([x, -DC.rp - 4], [x + 1.2, -DC.rp + 1.6], [x + 2.9, -DC.rp + 1.6], [x + 4.1, -DC.rp - 4]);
  s += Q.poly([[L + 22, -B + 6]].concat(rk).concat([[Rr - 22, -DC.rp - 4], [Rr - 22, -B + 6]]), lit('rack') ? PAL.lit : MV(1.3), ST('hi', 1.1));
  // check valve in the left head: lets oil past freely while opening
  s += Q.chan([[L + 2, 8], [L + 20, 8]], 1.6, opening ? HI : LO) + Q.ball(L + 11, 8, 2.6, false);
  // the spring between the right head and the end cap
  s += Q.springU(0, Rr + 2, DC.x1 - 10, 15, 6 + 0, 4.2, lit('spring'));
  // pinion and the arm shaft, the arm leaving the body
  s += Q.gear(0, 0, DC.rp, 10, -ang, lit('pinion'));
  s += S.tube([0, 0, 0], [0, 0, 26], 7, 'hi', false) + S.tube([0, 0, 26], [260 * Math.cos(-ang + 10 * deg) * 0.9, 260 * Math.sin(-ang + 10 * deg) * 0.9, 34], 4.5, 'mid', lit('arm'));
  // flow while closing: out of the left chamber, along the passage, into the spring side
  if (closing) s += Q.flow([[(swOpen ? sweepX : latchX), -B], [(swOpen ? sweepX : latchX), -27], [DC.x1 - 20, -27], [DC.x1 - 20, -B]], PAL.ground, t, 2.4, 1);
  if (opening) s += Q.flow([[L + 2, 8], [L + 20, 8], [Rr + 4, 8]], PAL.ground, t, 2.4, 1);
  return s;
}

// ==== K: twin-tube shock absorber ===================================================================================
// z up, cut at y = 0. Inner working tube full of oil, outer tube a reservoir with gas on top; piston valves and a base
// valve at the bottom. The coil spring sits around it. stroke: -1 squeezed .. 1 stretched; vel for the flow; heat 0..1.
const CAM_K = camera(-22, 12), KK = kit(CAM_K);
function viewK(t, o = {}) {
  const K = KK, S = solids(K, CAM_K), Q = plane(K, XZ), lit = k => !!(o.lit && o.lit[k]);
  const st = clamp((o.stroke || 0) * 0.5 + 0.5), v = o.vel || 0, heat = clamp(o.heat || 0), zp = 120 + 140 * st, zTop = zp + 300;
  const oil = heat > 0.02 ? mix(LO, PAL.lit, heat * 0.85) : LO;
  let s = '';
  // knuckle mount eye at the bottom, top mount at the end of the rod
  s += S.tube([0, -24, -10], [0, 24, -10], 16, 'mid', false) + S.half([0, 0, 0], [0, 0, 330], 30, 'mid', { cap: false });
  s += Q.poly(Q.rect(-27, 27, 20, 230), oil, '') + Q.gas(-27, -20.5, 230, 318, t, 12) + Q.gas(20.5, 27, 230, 318, t + 2, 12);
  s += Q.poly(Q.rect(-19, 19, 22, 318), oil, '');
  s += Q.cutR(-30, -27, 0, 330) + Q.cutR(27, 30, 0, 330) + Q.cutR(-30, 30, 0, 12) + Q.cutR(-20.5, -19, 22, 318) + Q.cutR(19, 20.5, 22, 318) + Q.cutR(-30, 30, 318, 330);
  // base valve
  s += Q.poly(Q.rect(-20.5, 20.5, 12, 22), lit('base') ? PAL.lit : MV(1.1), ST('hi', 1.2)) + Q.chan([[-10, 12], [-10, 22]], 1.6, oil) + Q.chan([[10, 12], [10, 22]], 1.6, oil);
  s += Q.chan([[-20, 15], [-27, 15]], 1.4, oil);
  // rod and piston with its two valve passages and shim stacks
  s += Q.round(-6, 6, zp + 12, zTop, lit('rod'));
  s += Q.poly(Q.rect(-19, 19, zp, zp + 12), lit('piston') ? PAL.lit : MV(1.2), lit('piston') ? LITS : ST('hi', 1.3));
  for (const x of [-11, 11]) s += Q.chan([[x, zp], [x, zp + 12]], 1.8, oil);
  s += Q.poly(Q.rect(-16, -5, zp - 2 - (v < -0.05 ? 1.5 : 0), zp), STEEL, ST('hi', 0.8)) + Q.poly(Q.rect(5, 16, zp + 12, zp + 14 + (v > 0.05 ? 1.5 : 0)), STEEL, ST('hi', 0.8));
  // seal and guide at the top of the tubes, the dust cover and the top mount on the rod
  s += Q.poly(Q.rect(-6, 6, 318, 330), PAL.ground, '') + S.half([0, 0, zTop - 140], [0, 0, zTop - 20], 40, 'lo', { cap: false });
  s += S.tube([-60, 0, zTop], [60, 0, zTop], 12, 'mid', false).slice(0, 0) + S.half([0, 0, zTop], [0, 0, zTop + 16], 70, 'mid', { cap: true });
  // coil spring from a seat on the body to the top mount
  s += S.half([0, 0, 186], [0, 0, 192], 70, 'mid', { cap: true });
  if (o.spring !== 0) s += Q.springV(0, 192, zTop, 62, 6, 11, lit('spring'));
  // flow and heat
  if (Math.abs(v) > 0.05) { const dn = v < 0; s += Q.flow(dn ? [[-11, zp - 4], [-11, zp + 16]] : [[11, zp + 16], [11, zp - 4]], PAL.ground, t, 2.4, clamp(Math.abs(v)));
    s += Q.flow(dn ? [[-10, 30], [-10, 15], [-24, 15], [-24, 200]] : [[-24, 200], [-24, 15], [-10, 15], [-10, 30]], PAL.ground, t, 2, clamp(Math.abs(v))); }
  if (heat > 0.05) for (let k = 0; k < 5; k++) { const x = 36 + k * 5, ph = (t * 0.5 + k * 0.21) % 1, z = 60 + 200 * ph;
    s += Q.line(range(0, 1, 8).map(u => [x + 3 * Math.sin(u * 6 + k + t), z + 30 * u]), PAL.lit, 2, `stroke-opacity="${f(heat * Math.sin(Math.PI * ph))}"`); }
  return s;
}

// ==== G: rear-loader garbage truck ==================================================================================
// x along the truck (rear at 0, front +x), z up, y across. Body and tailgate cut down the middle. The packer: a carriage
// on slanted guides in the tailgate, and a blade hung from it. Cycle pk: carriage down, blade sweeps through the hopper,
// carriage up into the body, blade swings back. tip: a bin on the lifter. ej: tailgate up, ejector panel back.
const CAM_G = camera(-34, 13), KG = kit(CAM_G);
const TR = { W: 1250, wr: 520, wheels: [2200, 3500, 7400] };
function packer(pk) { const u = ((pk % 1) + 1) % 1;
  const c = u < 0.25 ? 1 - sm(u / 0.25) : u < 0.5 ? 0 : u < 0.75 ? sm((u - 0.5) / 0.25) : 1;
  const b = u < 0.25 ? 0 : u < 0.5 ? sm((u - 0.25) / 0.25) : u < 0.75 ? 1 : 1 - sm((u - 0.75) / 0.25);
  return { c, b }; }
function viewG(t, o = {}) {
  const K = KG, S = solids(K, CAM_G), Q = plane(K, XZ), lit = k => !!(o.lit && o.lit[k]);
  const { c, b } = packer(o.pk || 0), tip = clamp(o.tip || 0), ej = clamp(o.ej || 0), fill = clamp(o.fill === undefined ? 0.5 : o.fill), run = !!o.pump;
  const W = TR.W, piv = [1650, 3750], ta = -42 * deg * ej, rotT = ([x, z]) => { const dx = x - piv[0], dz = z - piv[1]; return [piv[0] + dx * Math.cos(ta) - dz * Math.sin(ta), piv[1] + dx * Math.sin(ta) + dz * Math.cos(ta)]; };
  let s = '';
  // far wheels, chassis, cab
  for (const x of TR.wheels) s += S.tube([x, W - 300, 520], [x, W - 20, 520], TR.wr, 'lo', false);
  s += S.box(1200, 8200, -500, 500, 700, 1000, 'lo', false);
  s += S.ext([[6400, 1000], [8300, 1000], [8450, 1700], [8250, 2950], [6400, 2950]], ([u, v], w) => [u, w, v], -W, W, 'mid', false, { smooth: false });
  s += S.ext([[7700, 2050], [8180, 2050], [8260, 2850], [7700, 2850]], ([u, v], w) => [u, w, v], -W - 2, -W + 2, 'lo', false);
  // the body: back half solid, compacted rubbish inside, the ejector panel
  s += S.ext([[1650, 1000], [6300, 1000], [6300, 3800], [1650, 3800]], ([u, v], w) => [u, w, v], 0, W, 'mid', false);
  const ejx = lerp(6000, 2200, ej), rub = lerp(ejx - 200, 1700, 1) ;
  s += Q.poly(Q.rect(1700, 6240, 1060, 3740), INNER, ST('mid', 1));
  const top = 1060 + (3700 - 1060) * fill, xL = 1700 + (ejx - 1900) * 0 ;
  if (fill > 0.02) { const pts = [[Math.max(1700, xL), 1060], [ejx - 40, 1060], [ejx - 40, top]].concat(range(0, 1, 10).map(u => [lerp(ejx - 40, 1700 + 3600 * ej * 0.9, u), top - 120 * Math.sin(u * 9 + 1) * 0.4 - 0]));
    s += Q.poly(pts, mix(PAL.ground, PAL.dim, 0.24), ST('mid', 0.8)); for (let k = 0; k < 40; k++) { const u = (k * 0.618) % 1, w2 = (k * 0.383) % 1; s += Q.dotAt(lerp(1750 + 3600 * ej * 0.9, ejx - 80, u), lerp(1100, top - 80, w2), 3 + (k % 3), PAL.dim, 'opacity="0.55"'); } }
  s += Q.poly(Q.rect(ejx - 40, ejx, 1060, 3740), lit('ejector') ? PAL.lit : MV(1), lit('ejector') ? LITS : ST('hi', 1.3));
  s += Q.round(ejx, 6240, 2300, 2420, lit('ejector'), 'v');
  s += Q.cut([[1650, 1000], [6300, 1000], [6300, 3800], [1650, 3800], [1650, 3740], [6240, 3740], [6240, 1060], [1650, 1060]]);
  // the hydraulic pump on the gearbox, a hose back to the tailgate
  s += S.box(6200, 6500, -200, 0, 700, 900, 'hi', lit('pump') || run) + S.tube([6200, -100, 800], [1800, -100, 980], 22, 'mid', lit('hose') || run);
  // the tailgate (it turns about its top pivot when it lifts): side wall back half, hopper cut, guides, carriage, blade
  const TG = [[0, 900], [1650, 900], [1650, 3800], [600, 3900], [0, 3300]].map(rotT);
  s += S.ext(TG, ([u, v], w) => [u, w, v], 0, W, 'mid', false);
  const hop = [[60, 2000], [1500, 2000], [1500, 1100]].concat(range(0, Math.PI / 2, 12).map(a => [640 - 580 * Math.sin(a) + 0, 1100 + 900 * (1 - Math.cos(a)) * 0 + 0])).map(rotT);
  const hopC = [700, 1950], hopR = 860, hopArc = range(-170 * deg, -10 * deg, 24).map(a => [hopC[0] + hopR * Math.cos(a), hopC[1] + hopR * Math.sin(a)]);
  s += Q.poly(hopArc.concat([[1560, 1950], [1560, 3700], [660, 3760], [80, 3250], [-150, 1950]]).map(rotT), INNER, ST('mid', 1));
  s += Q.line(hopArc.map(rotT), PAL.line, 6);
  // guides and the carriage on them
  const G0 = [700, 2350], G1 = [1300, 3350], cp = [lerp(G0[0], G1[0], c), lerp(G0[1], G1[1], c)];
  s += Q.line([G0, G1].map(rotT), STEEL, 22) + Q.line([G0, G1].map(rotT), PAL.line, 3);
  // a ram drawn in the cut plane: a fixed barrel (with end caps) and a bright rod running out of it
  const ram = (a, b, len, r, on) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, nx = -uy, ny = ux, L = Math.min(len, d - 40);
    const e = [a[0] + ux * L, a[1] + uy * L], box = (p, q, w) => [[p[0] + nx * w, p[1] + ny * w], [q[0] + nx * w, q[1] + ny * w], [q[0] - nx * w, q[1] - ny * w], [p[0] - nx * w, p[1] - ny * w]];
    return Q.poly(box(e, b, r * 0.4), on ? PAL.lit : PAL.line, on ? LITS : ST('hi', 1)) + Q.poly(box(a, e, r), on ? PAL.lit : STEEL, on ? LITS : ST('hi', 1.4))
      + Q.line([[e[0] + nx * r, e[1] + ny * r], [e[0] - nx * r, e[1] - ny * r]], PAL.ground, 3) + Q.dotAt(...a, r * 0.55, PAL.ground, ST('hi', 1.2)) + Q.dotAt(...b, r * 0.5, PAL.ground, ST('hi', 1.2)); };
  // slide cylinder: from the tailgate top down to the carriage
  const sc0 = rotT([1450, 3650]), scB = rotT(cp);
  // blade on the carriage: stowed pointing back and up, swept down and forward through the hopper
  const ba = lerp(lerp(250, 210, c), 320, b) * deg, BL = 1060, tip3 = [cp[0] + BL * Math.cos(ba), cp[1] + BL * Math.sin(ba)];
  const n = [-Math.sin(ba), Math.cos(ba)], dd = [Math.cos(ba), Math.sin(ba)], bladeP = range(0, 1, 12).map(u => { const bow = 120 * Math.sin(u * Math.PI); return [cp[0] + dd[0] * BL * u + n[0] * (60 - bow), cp[1] + dd[1] * BL * u + n[1] * (60 - bow)]; })
    .concat(range(1, 0, 12).map(u => { const bow = 120 * Math.sin(u * Math.PI); return [cp[0] + dd[0] * BL * u - n[0] * (150 + bow), cp[1] + dd[1] * BL * u - n[1] * (150 + bow)]; })).map(rotT);
  s += Q.poly(bladeP, lit('blade') ? PAL.lit : MV(1.1), lit('blade') ? LITS : ST('hi', 1.6));
  // sweep cylinder: from the carriage's upper arm to the blade's lever
  const arm = [cp[0] + 380, cp[1] + 420], lev = [cp[0] + 360 * Math.cos(ba + 1.1), cp[1] + 360 * Math.sin(ba + 1.1)];
  s += Q.line([rotT(cp), rotT(arm)], STEEL, 26) + Q.line([rotT(cp), rotT(arm)], PAL.line, 2);
  s += ram(rotT(arm), rotT(lev), 300, 55, lit('sweep'));
  s += ram(sc0, scB, 650, 60, lit('slide'));
  s += Q.dotAt(...rotT(cp), 9, PAL.ground, ST('hi', 1.4));
  // rubbish in the hopper, scooped by the blade
  for (let k = 0; k < 9; k++) { const a = (-150 + k * 14) * deg, rr = hopR - 90 - 60 * (k % 2), p = [hopC[0] + rr * Math.cos(a), hopC[1] + rr * Math.sin(a)]; s += Q.dotAt(...rotT(p), 16 + (k % 3) * 5, mix(PAL.ground, PAL.dim, 0.3), ST('mid', 0.8)); }
  // tailgate cut edge, the lift cylinder for the tailgate
  s += Q.cut([[0, 900], [1650, 900], [1650, 960], [60, 960], [60, 3260], [620, 3840], [1650, 3740], [1650, 3800], [600, 3900], [0, 3300]].map(rotT));
  s += Q.line([[1720, 1300], rotT([1500, 2600])], lit('tailgate') ? PAL.lit : STEEL, 12);
  // near wheels, the bin lifter and a wheelie bin
  for (const x of TR.wheels) { s += S.tube([x, -W + 20, 520], [x, -W - 300, 520], TR.wr, 'mid', false) + S.tube([x, -W - 302, 520], [x, -W - 310, 520], 260, 'hi', false); }
  const bp = rotT([-260, 1100]), ba2 = tip * 150 * deg;
  const bin = [[0, 0], [-560, 0], [-600, 1050], [40, 1050]].map(([x, z]) => [bp[0] + x * Math.cos(ba2) + z * Math.sin(ba2), bp[1] - x * Math.sin(ba2) + z * Math.cos(ba2)]);
  s += S.ext(bin, ([u, v], w) => [u, w, v], -350, 350, 'mid', lit('bin'));
  s += Q.line([rotT([60, 1000]), [bp[0] - 200 * Math.cos(ba2), bp[1] + 300 * Math.sin(ba2) + 100]], lit('tipper') ? PAL.lit : STEEL, 10);
  if (run) s += S.flow([[6200, -101, 800], [1800, -101, 980]], PAL.ground, t, 2.6, 1);
  return s;
}

// ==== R: barber chair base ==========================================================================================
// z up, cut at y = 0. A ram in the column carries the seat; a small pump worked by the foot pedal moves oil from the
// reservoir around the column into the ram, through two check balls; the release valve lets it back.
const CAM_R = camera(-22, 13), KR = kit(CAM_R);
function viewR(t, o = {}) {
  const K = KR, S = solids(K, CAM_R), Q = plane(K, XZ), lit = k => !!(o.lit && o.lit[k]);
  const h = clamp(o.h || 0), ph = clamp(o.ph || 0), rel = clamp(o.release || 0), up = (o.hV || 0) > 0.002, dn = (o.hV || 0) < -0.002;
  const zr = 470 + 160 * h, zpp = 140 + 34 * ph;           // ram top, pump plunger top
  let s = '';
  s += S.half([0, 0, 0], [0, 0, 40], 320, 'lo', { cap: true }) + S.half([0, 0, 40], [0, 0, 470], 140, 'mid', { cap: false });
  // reservoir (annulus), the cylinder bore, oil
  s += Q.poly(Q.rect(-134, 134, 60, 400), INNER, '') + Q.poly(Q.rect(-134, -74, 60, 300 - 60 * h), LO, '') + Q.poly(Q.rect(110, 134, 60, 300 - 60 * h), LO, '');
  { const hot = clamp(h / 0.06) * (1 - rel);           // pressure in the ram: drains away downward as the release valve opens
    s += Q.poly(Q.rect(-68, 68, 60, zr - 180), LO, ''); if (hot > 0.001) s += Q.poly(Q.rect(-68, 68, 60, 60 + (zr - 240) * hot), HI, ''); }
  s += Q.cutR(-140, -134, 40, 470) + Q.cutR(134, 140, 40, 470) + Q.cutR(-140, 140, 40, 60) + Q.cutR(-74, -68, 60, 470) + Q.cutR(68, 74, 60, 470) + Q.cutR(-140, 140, 460, 470).replace(/^/, '');
  // the ram (seat column) and its seal
  s += Q.round(-66, 66, zr - 180, zr + 120, lit('ram'));
  // pump: a small bore beside the ram at x = 92, plunger worked by the pedal; check balls in, out
  s += Q.cutR(74, 110, 60, 230) + Q.bore(84, 100, 80, 210, HI && up ? HI : LO) + Q.round(85, 99, zpp, 260, lit('pump'));
  s += Q.chan([[92, 80], [92, 70], [120, 70]], 2.4, LO) + Q.ball(104, 70, 4.4, lit('balls')) + Q.chan([[86, 88], [70, 88]], 2.4, up ? HI : LO) + Q.ball(78, 88, 4.4, lit('balls'));
  // release valve: a needle between the ram space and the reservoir, opened by the lever
  s += Q.chan([[-68, 100], [-100, 100], [-100, 130]], 2.4, dn ? HI : LO) + Q.round(-106 + 8 * rel, -94 + 8 * rel, 100, 180, lit('release'), 'u');
  // pedal on its pivot, linked to the plunger
  const pv = [170, 70], pa = (-8 + 18 * (1 - ph)) * deg, pe = [pv[0] + 300 * Math.cos(pa), pv[1] + 300 * Math.sin(pa)];
  s += S.tube([pv[0], 0, pv[1]], [pe[0], 0, pe[1]], 12, 'hi', lit('pedal')) + S.box(pe[0] - 30, pe[0] + 60, -70, 70, pe[1] - 14, pe[1], 'lo', lit('pedal'));
  s += Q.line([[92, 260], [pv[0] - 30 * Math.cos(pa), pv[1] - 30 * Math.sin(pa) + 200]], STEEL, 6).slice(0, 0) + Q.line([[92, 262], [150, 262], [pv[0] - 20, pv[1] + 40 + 34 * ph]], STEEL, 6);
  // the chair on the ram: seat, back, arm, foot rest
  const zs = zr + 120;
  s += S.box(-260, 260, -260, 260, zs, zs + 40, 'lo', false) + S.ext([[-280, zs + 40], [280, zs + 40], [300, zs + 80], [270, zs + 140], [-270, zs + 140], [-300, zs + 80]], ([u, v], w) => [u, w, v], -260, 260, 'mid', lit('seat'), { smooth: true });
  s += S.ext([[-300, zs + 140], [-230, zs + 140], [-180, zs + 760], [-260, zs + 770]], ([u, v], w) => [u, w, v], -240, 240, 'mid', false);
  s += S.box(-230, 230, -300, -260, zs + 140, zs + 360, 'mid', false) + S.box(230, 520, -200, 200, zs - 200, zs - 170, 'lo', false);
  if (up) s += Q.flow([[120, 70], [92, 70], [92, 200], [92, 88], [60, 88], [0, 120]], PAL.ground, t, 2.4, 1);
  if (dn) s += Q.flow([[0, 120], [-68, 100], [-100, 100], [-100, 200]], PAL.line, t, 2.4, 1);
  return s;
}

// ==== L: a hydraulic lift in a low building =========================================================================
// x across the building, z up from the ground floor; cut at y = 0. Car on a plunger in a cylinder sunk in the ground;
// pump unit beside the shaft: tank, motor, pump, valve block, pipe to the cylinder.
const CAM_L = camera(-26, 12), KL = kit(CAM_L);
const FL = 3000, NF = 3;
function viewL(t, o = {}) {
  const K = KL, S = solids(K, CAM_L), Q = plane(K, XZ), lit = k => !!(o.lit && o.lit[k]);
  const zc = clamp(o.car || 0) * FL * 2, upF = !!o.up, dnF = !!o.down, BW = 9000, TOPZ = NF * FL;
  const oilHot = upF || (!dnF && zc > 10);
  let s = '';
  // back wall with windows, the floors, the roof; the shaft walls cut
  s += S.ext([[-BW, -1200], [BW, -1200], [BW, TOPZ + 400], [-BW, TOPZ + 400]], ([u, v], w) => [u, 1600 + w, v], 0, 40, 'lo', false);
  for (let i = 0; i < NF; i++) for (const x of [-7200, -4700, 4400, 6900]) s += S.box(x, x + 1500, 1590, 1600, i * FL + 900, i * FL + 2300, 'mid', false);
  for (let i = 0; i <= NF; i++) { const z = i * FL; s += S.box(-BW, -1300, 0, 1600, z - 250, z, 'mid', false) + S.box(1300, BW, 0, 1600, z - 250, z, 'mid', false); if (i) s += Q.cutR(-BW, -1300, z - 250, z) + Q.cutR(1300, BW, z - 250, z); }
  s += S.box(-BW, BW, 0, 1600, TOPZ, TOPZ + 400, 'mid', false) + Q.cutR(-BW, BW, TOPZ, TOPZ + 400);
  s += Q.cutR(-1500, -1300, -1200, TOPZ) + Q.cutR(1300, 1500, -1200, TOPZ);
  // guide rails on the back of the shaft, landing doors at each floor (back of the cut shaft, shown shut)
  for (const x of [-1150, 1150]) s += S.box(x - 40, x + 40, 1300, 1380, -1200, TOPZ, 'hi', false);
  for (let i = 0; i < NF; i++) s += Q.line([[-1300, i * FL + 2200], [-1300, i * FL + 20]], PAL.line, 2);
  // the ground with the pit and the cylinder well
  s += Q.cut([[-BW - 600, -250], [-1500, -250], [-1500, -1200], [-280, -1200], [-280, -2400], [-BW - 600, -2400]]) + Q.cut([[1500, -250], [BW + 600, -250], [BW + 600, -2400], [280, -2400], [280, -1200], [1500, -1200]]);
  s += Q.cutR(-280, -250, -7200, -1200) + Q.cutR(250, 280, -7200, -1200) + Q.cutR(-280, 280, -7300, -7200);
  s += Q.cut([[-BW - 600, -2400], [-280, -2400], [-280, -7400], [-BW - 600, -7400]]) + Q.cut([[280, -2400], [BW + 600, -2400], [BW + 600, -7400], [280, -7400]]);
  // oil in the cylinder, the plunger, its head and packing at the top of the cylinder
  s += Q.poly(Q.rect(-250, 250, -7200, zc - 6600), oilHot ? HI : LO, '');
  s += Q.round(-200, 200, zc - 6600, zc, lit('plunger'));
  s += Q.cutR(-360, -200, -1300, -1200) + Q.cutR(200, 360, -1300, -1200);
  // the car: platform, walls, door, handrail, ceiling light, buttons
  s += S.ext([[-1100, zc], [1100, zc], [1100, zc + 2400], [-1100, zc + 2400]], ([u, v], w) => [u, w, v], 0, 1300, 'mid', lit('car'));
  s += Q.poly(Q.rect(-1040, 1040, zc + 120, zc + 2340), INNER, '');
  s += Q.cut([[-1100, zc], [1100, zc], [1100, zc + 2400], [-1100, zc + 2400], [-1100, zc + 2340], [1040, zc + 2340], [1040, zc + 120], [-1100, zc + 120]]);
  s += Q.line([[-1000, zc + 950], [1000, zc + 950]], PAL.dim, 4, 'opacity="0.7"') + Q.poly(Q.rect(-300, 300, zc + 2280, zc + 2340), PAL.line, '') + S.box(700, 820, 1290, 1300, zc + 1100, zc + 1500, 'hi', false);
  s += S.box(-1150, 1150, -40, 1340, zc - 220, zc, 'lo', false) + Q.cutR(-1150, 1150, zc - 220, zc);
  // the pump room beside the shaft on the ground floor: tank, motor on top, pump down in the oil, valve block
  const PX = 2400;
  s += S.box(PX, PX + 2000, 300, 1200, 0, 1000, 'mid', lit('tank'));
  s += Q.poly(Q.rect(PX + 50, PX + 1950, 50, 950), INNER, '') + Q.poly(Q.rect(PX + 50, PX + 1950, 50, 760 - 300 * clamp(o.car || 0)), LO, '') + Q.cutR(PX, PX + 50, 0, 1000) + Q.cutR(PX + 1950, PX + 2000, 0, 1000) + Q.cutR(PX, PX + 2000, 950, 1000) + Q.cutR(PX, PX + 2000, -60, 0);
  s += S.half([PX + 600, 0, 1000], [PX + 600, 0, 1700], 260, 'mid', { lit: lit('motor') || upF }) + Q.round(PX + 570, PX + 630, 260, 1000, false) + Q.round(PX + 440, PX + 760, 120, 300, lit('pump') || upF);
  s += Q.chan([[PX + 760, 200], [PX + 1450, 200], [PX + 1450, 1000]], 40, upF ? HI : LO);
  s += S.box(PX + 1250, PX + 1700, 300, 700, 1000, 1400, 'hi', lit('valve') || dnF);
  const pipe = [[PX + 1650, 1000], [PX + 1650, -800], [280, -800]];
  s += Q.chan([[PX + 1650, 1000], [PX + 1650, -250]], 45, upF || dnF ? HI : LO) + Q.chan([[PX + 1650, -250], [PX + 1650, -800], [280, -800]], 45, upF || dnF ? HI : LO);
  if (upF) s += Q.flow([[PX + 600, 200], [PX + 1450, 200], [PX + 1450, 1100], [PX + 1650, 1100], ...pipe, [0, -800], [0, Math.max(-7000, zc - 6700)]], PAL.ground, t, 3, 1, 120);
  if (dnF) s += Q.flow([[0, Math.max(-7000, zc - 6700)], [0, -800], ...pipe.slice().reverse(), [PX + 1650, 1100], [PX + 1800, 600]], PAL.line, t, 3, 1, 120);
  if (o.weight) s += Q.arrow([0, zc + 3200], [0, zc + 2550], PAL.lit, 5, 24);
  return s;
}

const api = { plane, viewT, viewS, viewO, viewD, viewK, viewG, viewR, viewL, KT, KS, KO, KD, KK, KG, KR, KL, packer };
if (typeof module !== 'undefined') module.exports = api; else root.Everyday = api;
})(typeof window !== 'undefined' ? window : this);
