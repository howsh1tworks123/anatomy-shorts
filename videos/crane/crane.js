// Tower crane, blueprint style. Centimetres. Browser (window.Crane) or Node.
// Truth model: a hammerhead (saddle-jib) top-slewing tower crane. Lattice mast of 2 m square sections, 5 m tall, on a
// concrete pad with cast-in anchors; slewing ring and two slew drives; cab beside the jib root; tower head with pendant
// ties to a 60 m jib and an 18 m counter-jib carrying the hoist winch and concrete counterweight slabs; a trolley on the
// jib's bottom chords, hook block on 2 or 4 falls; a climbing frame with a hydraulic ram and a rail for new sections.
// Capacity 12 t on 4 falls (6 t on 2) close in, 2.5 t at the 60 m tip: a 150 t·m load moment.
// x runs along the jib when the slew angle is 0, y to the left, z up; the mast's axis is x = y = 0.
// Views:  C the whole crane (with zoomed cams), V from high up (slewing and the weathervane),
//         G the load chart: capacity against radius, with the hook's load as a dot.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const { kit, camera, rotCam, fillFor, ST, PAL, mix, range, lam, norm, cross, dot, sub, add, scl, lerp, clamp, f, deg, cone, tyre } = Pl.lib;
const { solids } = Pr;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const HI = PAL.lit, INNER = mix(PAL.ground, PAL.dim, 0.06);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const STEEL = mix(PAL.ground, PAL.line, 0.42), ROPE = mix(PAL.ground, PAL.line, 0.85), CONC = mix(PAL.ground, PAL.dim, 0.22);

// ---- the crane's numbers ---------------------------------------------------------------------------------------------
const CR = { Hs: 500, Ms: 100, N0: 11, JL: 6000, CJ: -1850, JW: 75, JH: 160, bay: 300, head: 1000,
  cwX0: -1480, cwX1: -1820, winchX: -1150, pend: [2100, 4100], maxT: 12, M: 150, falls2: 6 };
// capacity (t) at radius r (cm) for 2 or 4 falls: flat to the load moment, then M / r
const capOf = (r, f4 = 1) => Math.min(f4 ? CR.maxT : CR.falls2, CR.M / Math.max(1, r / 100));
// climbing: g is the number of sections added so far (continuous). Inside each step the ram lifts the top by one
// section (0 .. 0.5), the new section rolls into the gap (0.5 .. 0.85), then the ram draws back (0.85 .. 1).
function climbOf(g = 0) {
  const n = Math.floor(g + 1e-9), p = g - n, lift = sm(p / 0.5), roll = sm((p - 0.5) / 0.35), back = sm((p - 0.85) / 0.15);
  return { n: CR.N0 + n, lift, roll, back, p, zT: (CR.N0 + n) * CR.Hs + lift * CR.Hs, inGap: p > 0.02 };
}
const shift = (C, v) => Object.assign({}, C, { P: p => C.P(add(p, v)), D: p => C.D(add(p, v)) });
const rz = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };

// ==== the crane, drawn by any camera ==================================================================================
function drawCrane(C0, t, o = {}) {
  const lit = k => !!(o.lit && o.lit[k]);
  const sl = (o.sl || 0) * deg, cl = climbOf(o.grow || 0), zT = cl.zT, zJ = zT + 150, zA = zJ + CR.head;
  const r = clamp(o.r === undefined ? 2500 : o.r, 300, CR.JL - 250), hk = o.hk === undefined ? 1200 : o.hk, f4 = o.f4 || 0;
  const Cu = rotCam(C0, [0, 0, 1], sl, [0, 0, 0]);       // the slewing top
  const K0 = kit(C0), S0 = solids(K0, C0), Ku = kit(Cu), Su = solids(Ku, Cu);
  const items = [], put = (C, c, s, bias = 0) => { if (s) items.push({ d: C.D(c) + bias, s }); };
  const tn = (k, base = 'mid') => lit(k) ? 'lit' : base;
  const lineSt = (k, base = 'mid', w = 1.1) => lit(k) ? `stroke="${HI}" stroke-width="${w + 1.2}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"` : ST(base, w);
  const bar = (S, a, b, w, tone, lt) => { // a square steel member between two points, axis-aligned or not
    const mn = [0, 1, 2].map(i => Math.min(a[i], b[i])), mx = [0, 1, 2].map(i => Math.max(a[i], b[i]));
    return S.box(mn[0] - w / 2, mx[0] + w / 2, mn[1] - w / 2, mx[1] + w / 2, mn[2] - w / 2, mx[2] + w / 2, tone, lt); };

  // ---- ground, trench and the concrete pad (fixed) ----------------------------------------------------------------
  { const G = 9000, TX = 900, TY = -100, TZ = -320;
    const s0 = K0.poly([[-G, -G, 0], [G, -G, 0], [G, G, 0], [-G, G, 0]], mix(PAL.ground, '#000000', 0.1), 'fill-opacity="0.35"');
    // ground grid, every 5 m, kept clear of the trench
    let gr = ''; for (let k = -8; k <= 8; k++) { const v = k * 1000;
      gr += K0.line([[v, -G * 0.8, 0], [v, G * 0.8, 0]], ST('deep', 0.8, 0.5)) + K0.line([[-G * 0.8, v, 0], [G * 0.8, v, 0]], ST('deep', 0.8, 0.5)); }
    put(C0, [0, 0, -1e5], s0 + gr);
    // the trench in front of the pad: back wall (soil, cut at y = TY), side wall at x = -TX, floor
    let tr = K0.poly([[-TX, -2200, TZ], [TX, -2200, TZ], [TX, TY, TZ], [-TX, TY, TZ]], mix(PAL.ground, '#000000', 0.22), ST('lo', 1));
    tr += K0.cut([[-TX, -2200, 0], [-TX, TY, 0], [-TX, TY, TZ], [-TX, -2200, TZ]], 'mid', 1.2);
    tr += K0.cut([[-TX, TY, 0], [-340, TY, 0], [-340, TY, -220], [340, TY, -220], [340, TY, 0], [TX, TY, 0], [TX, TY, TZ], [-TX, TY, TZ]], 'mid', 1.2);
    put(C0, [0, 0, -9e4], tr);
    // the pad: 6.8 m square, 2.2 m deep, top flush with the ground; cut at y = TY to show the anchors and the steel
    let pd = S0.box(-340, 340, TY, 340, -220, 0, tn('pad', 'lo'), lit('pad'));
    const PADF = [[-340, TY, 0], [340, TY, 0], [340, TY, -220], [-340, TY, -220]];
    pd += lit('pad') ? K0.poly(PADF, mix(HI, PAL.ground, 0.25), LITS) : K0.poly(PADF, CONC, ST('hi', 1.5)) + K0.poly(PADF, 'url(#hatch)');
    for (let i = 0; i < 12; i++) for (const z of [-30, -190]) { const q = K0.P([-310 + i * 56.4, TY, z]); pd += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.6" fill="${PAL.line}"/>`; }
    for (const z of [-30, -190]) pd += K0.line([[-315, TY, z], [315, TY, z]], ST('mid', 0.6, 0.5));
    // the anchors: cast-in stub legs with foot plates, cut through on this face
    for (const x of [-CR.Ms, CR.Ms]) { const c = lit('anchor') ? HI : STEEL;
      pd += K0.poly([[x - 9, TY, 15], [x + 9, TY, 15], [x + 9, TY, -150], [x - 9, TY, -150]], c, lit('anchor') ? LITS : ST('hi', 1.2));
      pd += K0.poly([[x - 40, TY, -150], [x + 40, TY, -150], [x + 40, TY, -165], [x - 40, TY, -165]], c, lit('anchor') ? LITS : ST('hi', 1.2));
      for (const z of [-50, -100]) pd += K0.line([[x - 9, TY, z], [x - 30, TY, z - 18]], ST('hi', 1.2)) + K0.line([[x + 9, TY, z], [x + 30, TY, z - 18]], ST('hi', 1.2)); }
    put(C0, [0, 0, -8e4], pd);
    // the anchors' tops on the pad, where the first section bolts on
    let at = ''; for (const x of [-CR.Ms, CR.Ms]) for (const y of [-CR.Ms, CR.Ms]) at += S0.box(x - 22, x + 22, y - 22, y + 22, 0, 14, tn('anchor', 'hi'), lit('anchor'));
    put(C0, [0, 0, -7e4], at);
  }
  // ---- the building beside the crane, rising floor by floor (fixed, behind) --------------------------------------
  if ((o.bld || 0) > 0.01) { const fl = o.bld, FH = 350, n = Math.ceil(fl), y0 = 450, y1 = 3200, x0 = -2600, x1 = 2400; let b = '';
    for (let i = 0; i < n; i++) { const z = i * FH, a = Math.min(1, fl - i); if (a <= 0) break; const op = `fill-opacity="${f(0.55 * a)}"`;
      b += K0.poly([[x0, y0, z + FH - 25], [x1, y0, z + FH - 25], [x1, y1, z + FH - 25], [x0, y1, z + FH - 25]], fillFor('lo', 0.8), `${op} ${ST('lo', 0.8, a)}`);
      b += K0.poly([[x0, y0, z + FH - 25], [x1, y0, z + FH - 25], [x1, y0, z + FH], [x0, y0, z + FH]], fillFor('lo', 0.4), `${op} ${ST('lo', 0.9, a)}`);
      for (let k = 0; k <= 8; k++) { const x = lerp(x0 + 60, x1 - 60, k / 8); b += K0.line([[x, y0 + 30, z], [x, y0 + 30, z + FH - 25]], ST('lo', 2.2, a)); } }
    put(C0, [0, 2000, -6e4], b); }
  // a tie collar from the mast to the building's edge
  if ((o.tie || 0) > 0.01) { const z = o.tieZ || 3500, a = o.tie; let s = '';
    s += S0.box(-CR.Ms - 30, CR.Ms + 30, -CR.Ms - 30, CR.Ms + 30, z - 25, z + 25, tn('tie', 'hi'), lit('tie')).replace(/<polygon/g, `<polygon opacity="${f(a)}"`);
    for (const x of [-CR.Ms, CR.Ms]) s += K0.line([[x, CR.Ms + 30, z], [x * 2.2, 450, z]], lit('tie') ? `stroke="${HI}" stroke-width="5" vector-effect="non-scaling-stroke" opacity="${f(a)}"` : ST('hi', 3.5, a));
    put(C0, [0, 300, z], s); }

  // ---- the mast: lattice sections, ladder, rest platforms (fixed) ----------------------------------------------------
  const M = CR.Ms, corners = [[-M, -M], [M, -M], [M, M], [-M, M]];
  const section = (z0, K, S, C, lk = 'mast', newS = false) => {
    const H = CR.Hs, tone = tn(lk), ws = 13, out = [];
    const faceN = (i) => { const a = corners[i], b = corners[(i + 1) % 4]; return norm([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]); };
    for (let i = 0; i < 4; i++) { const a = corners[i], b = corners[(i + 1) % 4];
      // the lattice on this face: two bays of K-bracing plus the horizontals
      const P = (u, z) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), z];
      let s = K.line([P(0, z0), P(1, z0 + H / 2), P(0, z0 + H)], lineSt(lk, 'mid', 1.3)) + K.line([P(1, z0), P(0, z0 + H / 2), P(1, z0 + H)], lineSt(lk, 'lo', 1));
      s += K.line([P(0, z0 + H / 2), P(1, z0 + H / 2)], lineSt(lk, 'lo', 1)) + K.line([P(0, z0 + 12), P(1, z0 + 12)], lineSt(lk, 'mid', 1.3));
      const c = P(0.5, z0 + H / 2); out.push({ d: C.D(c), s }); }
    for (const [x, y] of corners) { let s = S.box(x - ws / 2, x + ws / 2, y - ws / 2, y + ws / 2, z0, z0 + H, tone, lit(lk));
      // fish-plate joint and its bolts at the section's foot
      s += S.box(x - 16, x + 16, y - 16, y + 16, z0, z0 + 26, lit(lk) ? 'lit' : 'hi', lit(lk));
      out.push({ d: C.D([x, y, z0 + H / 2]) + 1, s }); }
    // the ladder up the inside, and a rest platform every other section
    if (!newS) { let s = ''; const lx = -40, ly = M - 30; s += K.line([[lx - 20, ly, z0], [lx - 20, ly, z0 + H]], ST('lo', 1)) + K.line([[lx + 20, ly, z0], [lx + 20, ly, z0 + H]], ST('lo', 1));
      for (let k = 0; k < 16; k++) s += K.line([[lx - 20, ly, z0 + 15 + k * 30], [lx + 20, ly, z0 + 15 + k * 30]], ST('lo', 0.8));
      if (Math.round(z0 / H) % 2 === 1) s += K.poly([[-M + 8, -M + 8, z0 + 30], [M - 8, -M + 8, z0 + 30], [M - 8, M - 8, z0 + 30], [-M + 8, M - 8, z0 + 30]], fillFor('lo', 0.8), `fill-opacity="0.6" ${ST('lo', 0.8)}`);
      out.push({ d: C.D([0, 0, z0 + H / 2]) - 0.5, s }); }
    // climbing lugs on the +y face, where the ram's foot catches
    if (!newS) for (const zz of [z0 + 40, z0 + H / 2 + 40]) out.push({ d: C.D([0, M, zz]) + 1.5, s: S.box(-18, 18, M, M + 14, zz, zz + 18, lk === 'mast' && lit('ram') ? 'lit' : 'hi', lk === 'mast' && lit('ram')) });
    return out; };
  for (let k = 0; k < cl.n; k++) section(k * CR.Hs, K0, S0, C0).forEach(q => items.push(q));

  // ---- the climbing frame, the ram and the new section (non-slewing, rides with the top) ----------------------------
  const Ct = shift(C0, [0, 0, cl.lift * CR.Hs]), Kt = kit(Ct), St = solids(Kt, Ct), zB = cl.n * CR.Hs;   // zB: top of the fixed mast
  if (o.frame !== 0) { const F = 165, z0 = zB - 820, z1 = zB + 60, tf = tn('frame', 'hi');
    for (const [x, y] of [[-F, -F], [F, -F], [F, F], [-F, F]]) put(Ct, [x, y, (z0 + z1) / 2], St.box(x - 11, x + 11, y - 11, y + 11, z0, z1, tf, lit('frame')), 2);
    for (const z of [z0, z0 + 420, z1 - 20]) for (let i = 0; i < 4; i++) { const a = [[-F, -F], [F, -F], [F, F], [-F, F]][i], b = [[-F, -F], [F, -F], [F, F], [-F, F]][(i + 1) % 4];
      put(Ct, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], Kt.line([[a[0], a[1], z], [b[0], b[1], z]], lit('frame') ? `stroke="${HI}" stroke-width="4" vector-effect="non-scaling-stroke"` : ST('hi', 2.6)), 2);
      put(Ct, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z0 + 200], Kt.line([[a[0], a[1], z0], [b[0], b[1], z0 + 420]], ST('mid', 1.2)), 2); }
    // working platform round the frame's foot, with a handrail
    { const P = 235, zp = z0 + 10; let s = Kt.poly([[-P, -P, zp], [P, -P, zp], [P, P, zp], [-P, P, zp]], fillFor('mid', 0.75), `fill-opacity="0.75" ${ST('mid', 1)}`);
      put(Ct, [0, 0, zp], s, -3);
      for (let i = 0; i < 4; i++) { const a = [[-P, -P], [P, -P], [P, P], [-P, P]][i], b = [[-P, -P], [P, -P], [P, P], [-P, P]][(i + 1) % 4];
        put(Ct, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zp + 50], Kt.line([[a[0], a[1], zp + 110], [b[0], b[1], zp + 110]], ST('mid', 1.2)) + Kt.line([[a[0], a[1], zp], [a[0], a[1], zp + 110]], ST('mid', 1.2)), 3); } }
    // the ram on the +y face: barrel on the frame, rod down to a climbing step on the mast
    { const y = F + 28, x = 0, zb = z1 - 40, len = 300, rodBot = zB - 820 + 40 - cl.lift * CR.Hs * (1 - cl.back) + 0; // in frame coords
      const zr = rodBot; put(Ct, [x, y, zb - len / 2], St.tube([x, y, zb], [x, y, zb - len], 24, tn('ram', 'hi'), lit('ram')), 4);
      put(Ct, [x, y, (zb - len + zr) / 2], St.tube([x, y, zb - len], [x, y, Math.min(zb - len - 1, zr)], 11, lit('ram') ? 'lit' : 'hi', lit('ram')), 4);
      put(Ct, [x, y, zr], St.box(x - 30, x + 30, y - 10, y + 18, zr - 14, zr, 'hi', lit('ram')), 4); }
    // the rail for new sections, out along +x under the jib
    { const zr = zB + 25, x1 = 760; put(Ct, [450, 0, zr], St.box(F, x1, -10, 10, zr - 22, zr, tn('rail', 'hi'), lit('rail')), 5);
      put(Ct, [x1 - 30, 0, zr - 200], Kt.line([[x1 - 10, 0, zr - 22], [F + 10, 0, zr - 260]], ST('mid', 1.6)), 5); } }
  // the new section: it hangs on the frame's rail (so it rides up with the top), then rolls into the gap
  { const pIn = cl.p > 0 && cl.p < 0.86, al = (o.rail || 0) > 0.5 ? 1 : pIn ? sm(cl.p / 0.08) : 0;
    if (al > 0.01 && cl.roll < 1) { const xr = lerp(560, 0, cl.roll), zr = zB - CR.Hs + 5, Cn = shift(Ct, [xr, 0, 0]), Kn = kit(Cn);
      let s = section(zr, Kn, solids(Kn, Cn), Cn, 'nsec', true).map(q => q.s).join('');
      // the rail trolley it hangs from
      s += Kn.line([[-40, 0, zr + CR.Hs], [0, 0, zr + CR.Hs + 60], [40, 0, zr + CR.Hs]], ST('hi', 1.6)) + Kn.line([[0, 0, zr + CR.Hs + 60], [0, 0, zr + CR.Hs + 65]], ST('hi', 3));
      items.push({ d: Cn.D([0, 0, zr + CR.Hs / 2]) + 6, s: al < 0.99 ? `<g opacity="${f(al)}">${s}</g>` : s }); } }
  // ---- the slewing top: ring, turntable, slew drives, cab, jib, counter-jib, head, pendants, hoist, trolley, hook ------
  const Cs = rotCam(shift(C0, [0, 0, 0]), [0, 0, 1], sl, [0, 0, 0]), Ks = kit(Cs), Ss = solids(Ks, Cs);
  const Cz = rotCam(shift(C0, [0, 0, 0]), [0, 0, 1], 0, [0, 0, 0]);
  // non-slewing support under the ring
  put(C0, [0, 0, zT + 20], solids(kit(C0), C0).box(-125, 125, -125, 125, zT, zT + 45, tn('slew', 'hi'), lit('slew')), 8);
  // the slewing ring: a big ball bearing with a gear ring cut on it (teeth turn with the top)
  { let s = cone(kit(C0), C0, [0, 0, zT + 45], [0, 0, zT + 75], 135, 135, lit('slew') ? 'lit' : 'hi', { n: 64, solid: lit('slew') ? HI : undefined });
    for (let i = 0; i < 48; i++) { const a = i * 2 * Math.PI / 48 + sl, p = [138 * Math.cos(a), 138 * Math.sin(a), zT + 60]; if (dot([Math.cos(a), Math.sin(a), 0], C0.d) < 0.05) continue;
      s += kit(C0).line([add(p, [0, 0, -12]), add(p, [0, 0, 12])], ST('hi', 1.2)); }
    put(C0, [0, 0, zT + 60], s, 9); }
  // upper turntable (slews)
  put(Cs, [0, 0, zT + 110], Ss.box(-140, 140, -140, 140, zT + 75, zT + 150, tn('slew', 'mid'), lit('slew')), 10);
  // two slew drives: motor, gearbox, a pinion on the ring
  for (const y of [-95, 95]) { const x = -150, c = [x, y, zT + 150];
    put(Cs, add(c, [0, 0, 60]), Ss.tube([x, y, zT + 150], [x, y, zT + 270], 26, tn('slewm', 'hi'), lit('slewm')) + Ss.tube([x, y, zT + 150], [x, y, zT + 180], 34, 'mid', false) + Ss.tube([x, y, zT + 75], [x, y, zT + 150], 14, 'hi', false), 11); }
  // jib root block, counter-jib root, tower head base
  put(Cs, [0, 0, zJ + 70], Ss.box(-160, 160, -100, 100, zJ - 10, zJ + 150, tn('head', 'mid'), lit('head')), 12);
  // ---- the jib: triangular lattice, bay by bay
  { const W = CR.JW, Hh = CR.JH, n = Math.round((CR.JL - 160) / CR.bay);
    for (let i = 0; i < n; i++) { const x0 = 160 + i * CR.bay, x1 = x0 + CR.bay, tj = tn('jib');
      const A = (x, sgn) => [x, sgn * W, zJ], T = x => [x, 0, zJ + Hh * (1 - 0.35 * sm((x - CR.JL + 900) / 900))];
      let s = '';
      for (const sg of [-1, 1]) s += Ks.line([A(x0, sg), T((x0 + x1) / 2), A(x1, sg)], lineSt('jib', 'mid', 1.2)) + Ks.line([A(x0, sg), T(x0)], lineSt('jib', 'lo', 0.9));
      s += Ks.line([A(x0, -1), A((x0 + x1) / 2, 1), A(x1, -1)], lineSt('jib', 'lo', 0.9)) + Ks.line([A(x0, -1), A(x0, 1)], lineSt('jib', 'lo', 0.9));
      s += bar(Ss, A(x0, -1), A(x1, -1), 11, tj, lit('jib')) + bar(Ss, A(x0, 1), A(x1, 1), 11, tj, lit('jib'));
      s += Ks.line([T(x0), T(x1)], lit('jib') ? `stroke="${HI}" stroke-width="4" vector-effect="non-scaling-stroke"` : ST('hi', 2.4));
      put(Cs, [(x0 + x1) / 2, 0, zJ + 60], s, 0); }
    // tip: the end frame, a limit-switch box, the rope's dead end
    const xt = 160 + n * CR.bay; put(Cs, [xt, 0, zJ + 40], Ks.line([[xt, -W, zJ], [xt, 0, zJ + Hh * 0.65], [xt, W, zJ], [xt, -W, zJ]], ST('hi', 1.6)) + Ss.box(xt - 30, xt, -25, 25, zJ - 30, zJ, tn('limit', 'hi'), lit('limit')), 1);
    // a catwalk along one bottom chord
    put(Cs, [CR.JL / 2, W + 25, zJ], Ks.line([[160, W + 30, zJ + 2], [xt, W + 30, zJ + 2]], ST('lo', 1.6)), -1); }
  // ---- the counter-jib: two beams, walkway, handrails, winch, counterweights
  { const x0 = -160, x1 = CR.CJ, W = 130;
    for (const y of [-W, W]) put(Cs, [(x0 + x1) / 2, y, zJ], Ss.box(x1, x0, y - 12, y + 12, zJ - 35, zJ + 10, tn('cj'), lit('cj')), 0);
    { let s = Ks.poly([[x0, -W, zJ + 10], [x1, -W, zJ + 10], [x1, W, zJ + 10], [x0, W, zJ + 10]], fillFor('lo', 0.8), `fill-opacity="0.55" ${ST('lo', 0.8)}`);
      for (let k = 1; k < 30; k++) { const x = lerp(x0, x1, k / 30); s += Ks.line([[x, -W, zJ + 10], [x, W, zJ + 10]], ST('lo', 0.6, 0.6)); }
      put(Cs, [(x0 + x1) / 2, 0, zJ + 10], s, -2); }
    for (const y of [-W - 10, W + 10]) { let s = Ks.line([[x0, y, zJ + 110], [x1, y, zJ + 110]], ST('mid', 1.2)) + Ks.line([[x0, y, zJ + 55], [x1, y, zJ + 55]], ST('lo', 0.8));
      for (let k = 0; k <= 10; k++) { const x = lerp(x0, x1, k / 10); s += Ks.line([[x, y, zJ + 10], [x, y, zJ + 110]], ST('mid', 1)); }
      put(Cs, [(x0 + x1) / 2, y, zJ + 60], s, 3); }
    // counterweight slabs: concrete, each with two lifting lugs
    const nb = 6, bw = (CR.cwX0 - CR.cwX1) / nb;
    for (let i = 0; i < nb; i++) { const xa = CR.cwX0 - i * bw, xb = xa - bw + 6;
      let s = Ss.box(xb, xa, -150, 150, zJ - 230, zJ + 140, tn('cw', 'lo'), lit('cw'));
      for (const y of [-80, 80]) s += Ks.line([[(xa + xb) / 2, y - 14, zJ + 140], [(xa + xb) / 2, y, zJ + 165], [(xa + xb) / 2, y + 14, zJ + 140]], ST('hi', 1.4));
      put(Cs, [(xa + xb) / 2, 0, zJ - 40], s, 4); }
    // the hoist winch: electric motor, gearbox, drum wound with rope, and the brake on the motor's far end
    { const xw = CR.winchX, zw = zJ + 75, R = 52, Lh = 110;
      let s = Ss.box(xw - 90, xw + 90, -150, 150, zJ + 10, zJ + 22, 'mid', false);
      s += Ss.tube([xw, -Lh, zw], [xw, Lh, zw], R, tn('winch', 'hi'), lit('winch'));
      for (const y of [-Lh, Lh]) s += Ss.tube([xw, y - 5, zw], [xw, y + 5, zw], R + 14, 'hi', lit('winch'));
      // wraps of rope on the drum, across its face (front half only)
      for (let k = -9; k <= 9; k++) { const y = k * 11.5, ring = range(0, 2 * Math.PI, 40).filter(a => dot(rz([Math.cos(a), 0, Math.sin(a)], sl), C0.d) > 0.02).map(a => [xw + (R + 2) * Math.cos(a), y, zw + (R + 2) * Math.sin(a)]); if (ring.length > 1) s += Ks.line(ring, lit('rope') ? `stroke="${HI}" stroke-width="1.6" vector-effect="non-scaling-stroke" fill="none"` : `stroke="${ROPE}" stroke-opacity="0.7" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"`); }
      s += Ss.box(xw - 50, xw + 50, Lh + 16, Lh + 70, zw - 45, zw + 45, 'mid', false);   // gearbox
      s += Ss.tube([xw, Lh + 70, zw], [xw, Lh + 150, zw], 40, 'mid', false);           // motor
      s += Ss.tube([xw, Lh + 150, zw], [xw, Lh + 168, zw], 46, tn('brake', 'hi'), lit('brake')); // brake disc and caliper
      s += Ss.box(xw - 16, xw + 16, Lh + 145, Lh + 175, zw + 38, zw + 62, tn('brake', 'hi'), lit('brake'));
      put(Cs, [xw, 0, zw], s, 5);
      // the electrics cabinet beside the winch: doors, hinges, a vent
      { const xc0 = xw + 170, xc1 = xw + 290; let e = Ss.box(xc0, xc1, -140, -60, zJ + 10, zJ + 160, 'mid', false);
        e += Ks.line([[(xc0 + xc1) / 2, -140.5, zJ + 20], [(xc0 + xc1) / 2, -140.5, zJ + 150]], ST('hi', 1));
        for (let k = 0; k < 4; k++) e += Ks.line([[xc0 + 12, -140.5, zJ + 120 + k * 8], [xc0 + 45, -140.5, zJ + 120 + k * 8]], ST('lo', 0.8));
        put(Cs, [(xc0 + xc1) / 2, -100, zJ + 80], e, 5.5); } } }
  // ---- the cab, on the near side of the jib root
  { const y0 = -330, y1 = -180, x0 = 40, x1 = 260, z0 = zT + 165, z1 = zT + 415; let s = Ss.box(x0 + 20, x1 - 20, y1, -100, z0 - 25, z0, "hi", false) + Ss.box(x0 + 30, x0 + 50, -150, -100, zT + 75, z0 - 25, "mid", false) + Ss.box(x1 - 50, x1 - 30, -150, -100, zT + 75, z0 - 25, "mid", false);
    s += Ss.box(x0, x1, y0, y1, z0, z1, tn('cab', 'mid'), lit('cab'));
    // windows: front and side, mullions
    const win = (q) => Ks.poly(q, mix(PAL.ground, PAL.dim, 0.3), `fill-opacity="0.8" ${ST('hi', 1.2)}`);
    s += win([[x1 + 0.5, y0 + 12, z0 + 70], [x1 + 0.5, y1 - 12, z0 + 70], [x1 + 0.5, y1 - 12, z1 - 15], [x1 + 0.5, y0 + 12, z1 - 15]]);
    s += win([[x0 + 14, y0 - 0.5, z0 + 110], [x1 - 14, y0 - 0.5, z0 + 110], [x1 - 14, y0 - 0.5, z1 - 15], [x0 + 14, y0 - 0.5, z1 - 15]]);
    s += Ks.line([[(x0 + x1) / 2, y0 - 0.6, z0 + 110], [(x0 + x1) / 2, y0 - 0.6, z1 - 15]], ST('hi', 1.2));
    // the seat and the two joysticks, seen through the side window
    s += Ks.poly([[x0 + 70, y0 + 40, z0 + 120], [x0 + 140, y0 + 40, z0 + 120], [x0 + 140, y0 + 40, z0 + 150], [x0 + 70, y0 + 40, z0 + 150]], STEEL, ST('hi', 1));
    s += Ks.poly([[x0 + 70, y0 + 40, z0 + 150], [x0 + 85, y0 + 40, z0 + 150], [x0 + 85, y0 + 40, z0 + 230], [x0 + 70, y0 + 40, z0 + 230]], STEEL, ST('hi', 1));
    for (const dx of [60, 160]) s += Ks.line([[x0 + dx, y0 + 30, z0 + 125], [x0 + dx + 8, y0 + 30, z0 + 165]], lit('cab') ? `stroke="${HI}" stroke-width="3" vector-effect="non-scaling-stroke"` : ST('hi', 2.4));
    s += Ss.box(x0 - 10, x1 + 30, y0 - 10, y1, z1, z1 + 10, 'hi', lit('cab'));      // the roof's visor
    put(Cs, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], s, 20); }
  // ---- the tower head: four legs to the apex, ladder, then the pendants
  { const b = 95, zb = zJ + 150, tp = 18; let s = ''; const L = [[-b, -b], [b, -b], [b, b], [-b, b]];
    for (let i = 0; i < 4; i++) { const [x, y] = L[i], [x2, y2] = L[(i + 1) % 4];
      s += Ks.line([[x, y, zb], [x * tp / b, y * tp / b, zA]], lit('head') ? `stroke="${HI}" stroke-width="4" vector-effect="non-scaling-stroke"` : ST('hi', 2.6));
      for (let k = 0; k < 4; k++) { const u0 = k / 4, u1 = (k + 1) / 4, sc = u => 1 - u * (1 - tp / b), z = u => zb + u * (zA - zb);
        s += Ks.line([[x * sc(u0), y * sc(u0), z(u0)], [x2 * sc(u1), y2 * sc(u1), z(u1)]], lineSt('head', 'lo', 1)) + Ks.line([[x * sc(u1), y * sc(u1), z(u1)], [x2 * sc(u1), y2 * sc(u1), z(u1)]], lineSt('head', 'lo', 0.9)); } }
    put(Cs, [0, 0, (zb + zA) / 2], s, 2);
    // apex: a cap plate, the anemometer's three cups (turning), the aircraft warning light
    let a = Ss.box(-30, 30, -30, 30, zA, zA + 20, tn('head', 'hi'), lit('head'));
    a += Ss.tube([0, 0, zA + 20], [0, 0, zA + 110], 3, 'hi', false);
    const sp = o.th !== undefined ? o.th : t * 4.5;
    for (let i = 0; i < 3; i++) { const ang = sp + i * 2 * Math.PI / 3, p = [26 * Math.cos(ang), 26 * Math.sin(ang), zA + 110];
      a += Ks.line([[0, 0, zA + 110], p], ST('hi', 1.4)); const q = Ks.P ? Ks : null; const pp = Cs.P(p);
      a += `<circle cx="${f(pp[0])}" cy="${f(pp[1])}" r="${f(Math.max(2.5, 8 * 1))}" fill="${lit('anem') ? HI : STEEL}" ${lit('anem') ? LITS : ST('hi', 1)} transform="translate(0 0)" class="cup"/>`; }
    { const lp = Cs.P([45, 0, zA + 40]), on = 0.55 + 0.45 * Math.max(0, Math.sin(t * Math.PI)), big = lit('light');
      a += Ss.tube([30, 0, zA + 10], [45, 0, zA + 30], 3, 'hi', false);
      a += `<circle cx="${f(lp[0])}" cy="${f(lp[1])}" r="${f(big ? 30 : 16)}" fill="${HI}" opacity="${f(on * 0.35)}"/><circle cx="${f(lp[0])}" cy="${f(lp[1])}" r="${f(big ? 9 : 6)}" fill="${HI}" opacity="${f(0.6 + 0.4 * on)}"/>`; }
    put(Cs, [0, 0, zA + 50], a, 30);
    // pendant ties: from the apex down to the jib's top chord and to the counter-jib's end
    let p = ''; const pst = lit('pend') ? `stroke="${HI}" stroke-width="3.5" vector-effect="non-scaling-stroke"` : ST('hi', 1.8);
    for (const x of CR.pend) p += Ks.line([[tp, 0, zA - 30], [x, 0, zJ + CR.JH]], pst);
    for (const y of [-130, 130]) p += Ks.line([[-tp, y * 0.1, zA - 30], [CR.cwX0 + 20, y, zJ + 10]], pst);
    put(Cs, [800, 0, zA - 300], p, 1); }

  // ---- the hoist rope, the trolley rope, the trolley, the hook block and the load --------------------------------------
  { const zr = zJ - 70, ropeS = (w = 1.6) => lit('rope') ? `stroke="${HI}" stroke-width="${w + 1.6}" vector-effect="non-scaling-stroke" stroke-linecap="round" fill="none"` : `stroke="${ROPE}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" fill="none"`;
    const xw = CR.winchX, zw = zJ + 75, hb = hk + 230;   // zr: trolley sheave centres; hb: hook block sheave centres
    const nf = f4 > 0.5 ? 4 : 2, Rs = nf === 4 ? 15 : 30, cs = nf === 4 ? [-30, 30] : [0];   // block sheaves
    const tsx = nf === 4 ? [-60, 0, 60] : [-60, 60], Rt = 15;                                 // trolley sheaves
    const seg = (pts, w, bias = 40) => { const m = pts[Math.floor(pts.length / 2)]; put(Cs, m, Ks.line(pts, ropeS(w)), bias); };
    // drum -> load-cell sheave on the tower head -> jib root sheave -> along under the jib to the trolley
    seg([[xw + 20, 0, zw + 52], [-60, 0, zJ + 256]], 1.6, 6); seg([[-60, 0, zJ + 256], [150, 0, zJ - 30]], 1.6, 14);
    seg([[150, 0, zJ - 30], [r + tsx[0] - Rt, 0, zr + Rt]], 1.6, 0.5);
    // falls: the rope wraps under each block sheave and over each trolley sheave in turn
    { const pts = [], fallX = nf === 4 ? [-45, -15, 15, 45] : [-30, 30];
      for (let i = 0; i < fallX.length; i++) { const x = r + fallX[i]; pts.push([x, 0, zr]); pts.push([x, 0, hb]); }
      for (let i = 0; i < fallX.length; i++) seg([[r + fallX[i], 0, zr], [r + fallX[i], 0, hb]], 1.5, 44 + i * 0.1);
      // arcs under the block sheaves
      cs.forEach(cx => seg(range(Math.PI, 2 * Math.PI, 14).map(a => [r + cx + Rs * Math.cos(a), 0, hb + Rs * Math.sin(a)]), 1.5, 47));
      if (nf === 4) seg(range(Math.PI, 0, 10).map(a => [r + Rt * Math.cos(a), 0, zr + Rt * Math.sin(a)]), 1.5, 46); }
    // from the trolley's far sheave on to the dead end at the jib tip
    seg([[r + tsx[tsx.length - 1] + Rt, 0, zr + Rt], [CR.JL - 40, 0, zJ - 30]], 1.6, 0.5);
    // the load cell sheave on the head (a pin that feels the rope's pull)
    put(Cs, [-60, 0, zJ + 230], Ss.tube([-60, -12, zJ + 230], [-60, 12, zJ + 230], 26, tn('loadcell', 'hi'), lit('loadcell')) + Ss.box(-75, -45, -22, 22, zJ + 160, zJ + 205, tn('loadcell', 'mid'), lit('loadcell')), 15);
    put(Cs, [150, 0, zJ - 30], Ss.tube([150, -10, zJ - 30], [150, 10, zJ - 30], 22, 'hi', false), 13);
    // trolley winch at the jib root: drum, motor; its rope runs out to a sheave at the tip and back to the trolley
    { const xt = 330; let q = Ss.box(xt - 50, xt + 50, -60, 120, zJ - 18, zJ - 8, 'mid', false) + Ss.tube([xt, -50, zJ - 60], [xt, 50, zJ - 60], 30, tn('twinch', 'hi'), lit('twinch')) + Ss.tube([xt, 55, zJ - 60], [xt, 120, zJ - 60], 24, 'mid', false);
      put(Cs, [xt, 0, zJ - 60], q, 6);
      const tr = lit('twinch') ? `stroke="${HI}" stroke-width="2.4" vector-effect="non-scaling-stroke" fill="none"` : ST('mid', 0.9);
      put(Cs, [(xt + r) / 2, 40, zJ - 40], Ks.line([[xt + 25, 40, zJ - 85], [r - 82, 40, zr + 30]], tr), 0.3);
      put(Cs, [(r + CR.JL) / 2, 40, zJ - 30], Ks.line([[r + 82, 40, zr + 30], [CR.JL - 60, 40, zJ - 30]], tr), 0.3); }
    // the trolley: two side plates hanging from four wheels that run on the bottom chords, sheaves between the plates
    { const tt = tn('trolley', 'mid'), tl = lit('trolley'), yP = 48;
      put(Cs, [r, yP, zr], Ss.box(r - 85, r + 85, yP, yP + 8, zr - 30, zJ + 4, tt, tl), 42.5);
      for (const y of [-CR.JW, CR.JW]) for (const dx of [-60, 60]) put(Cs, [r + dx, y, zJ + 20], Ss.tube([r + dx, y - 9, zJ + 18], [r + dx, y + 9, zJ + 18], 13, tl ? 'lit' : 'hi', tl) + Ss.tube([r + dx, Math.sign(y) * yP, zJ + 18], [r + dx, y, zJ + 18], 3, 'hi', false), y > 0 ? 42.4 : 43.4);
      tsx.forEach(dx => put(Cs, [r + dx, 0, zr], Ss.tube([r + dx, -7, zr], [r + dx, 7, zr], Rt, 'hi', false) + Ks.line([[r + dx, -yP, zr], [r + dx, yP, zr]], ST('hi', 1.4)), 43));
      put(Cs, [r, -yP, zr], Ss.box(r - 85, r + 85, -yP - 8, -yP, zr - 30, zJ + 4, tt, tl).replace(/<polygon/g, '<polygon fill-opacity="0.22"'), 43.6);
      // limit-switch striker on the trolley's nose
      put(Cs, [r + 90, 0, zr], Ss.box(r + 85, r + 100, -12, 12, zr - 5, zr + 20, tn('limit', 'hi'), lit('limit')), 43.7); }
    // the hook block: a back cheek plate, sheaves, a see-through front cheek, swivel, hook with its safety latch
    { const ht = tn('hook', 'hi'), hl = lit('hook'), bw = nf === 4 ? 75 : 55;
      put(Cs, [r, 20, hb], Ss.box(r - bw, r + bw, 14, 22, hb - 55, hb + 50, ht, hl), 43.9);
      cs.forEach(cx => put(Cs, [r + cx, 0, hb], Ss.tube([r + cx, -7, hb], [r + cx, 7, hb], Rs + 6, 'mid', hl) + (() => { const c = Cs.P([r + cx, -8, hb]); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="2.5" fill="${PAL.line}"/>`; })(), 46));
      put(Cs, [r, -20, hb], Ss.box(r - bw, r + bw, -22, -14, hb - 55, hb + 50, ht, hl).replace(/<polygon/g, '<polygon fill-opacity="0.35"') + Ks.poly([[r - bw, -22, hb + 50], [r + bw, -22, hb + 50], [r + bw, -22, hb + 40], [r - bw, -22, hb + 40]], hl ? HI : STEEL, ST('hi', 1)), 48);
      // pin bolts through the cheeks, the crosshead and the swivel
      let q = Ss.box(r - bw - 5, r + bw + 5, -24, 24, hb - 70, hb - 55, ht, hl) + Ss.tube([r, 0, hb - 70], [r, 0, hb - 100], 16, ht, hl);
      // the hook: a thick C hanging from the shank, its throat open on the +x side under a spring latch
      const hc = [r, 0, hk - 10], Ro = 40, Ri = 20, a0 = Math.PI / 2 - 0.3, a1 = 2 * Math.PI + 0.25, HF = hl ? HI : STEEL, HS = hl ? LITS : ST('hi', 1.3);
      const outer = range(a0, a1, 30).map(a => [hc[0] + Ro * Math.cos(a), 0, hc[2] + Ro * Math.sin(a)]), inner = range(a1, a0, 30).map(a => [hc[0] + Ri * Math.cos(a), 0, hc[2] + Ri * Math.sin(a)]);
      q += Ks.poly([[r - 11, 0, hb - 100], [r + 11, 0, hb - 100], [r + 11, 0, hc[2] + Ro - 4], [r - 11, 0, hc[2] + Ro - 4]], HF, HS);
      q += Ks.poly(outer.concat(inner), HF, HS);
      const tip = [hc[0] + (Ro + Ri) / 2 * Math.cos(a1), 0, hc[2] + (Ro + Ri) / 2 * Math.sin(a1)];
      q += Ks.line([[r + 11, 0, hc[2] + Ro + 6], tip], ST('hi', 2)) + (() => { const c = Cs.P([r + 11, 0, hc[2] + Ro + 6]); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="2.5" fill="${PAL.line}"/>`; })();
      put(Cs, [r, -30, hk], q, 49);
      // the load on four slings: a bundle of steel beams, or a new mast section
      if ((o.ld || 0) > 0.05 || o.carry) { const zl = o.carry ? hk - 90 : hk - 260, s2 = o.carry ? 100 : 300; let L = '';
        for (const [dx, dy] of [[-s2, -60], [s2, -60], [s2, 60], [-s2, 60]]) L += Ks.line([[r, 0, hk - 48], [r + dx * 0.9, dy, zl + 30]], ST('hi', 1.3));
        if (o.carry) section(zl - CR.Hs + 30, kit(shift(Cs, [r, 0, 0])), solids(kit(shift(Cs, [r, 0, 0])), shift(Cs, [r, 0, 0])), shift(Cs, [r, 0, 0]), 'nsec', true).forEach(it => L += it.s);
        else for (let k = 0; k < 3; k++) { const y = -55 + k * 55, z = zl - 30; L += Ss.box(r - 320, r + 320, y - 22, y + 22, z, z + 4, tn('load', 'mid'), lit('load')) + Ss.box(r - 320, r + 320, y - 3, y + 3, z + 4, z + 26, tn('load', 'mid'), lit('load')) + Ss.box(r - 320, r + 320, y - 22, y + 22, z + 26, z + 30, tn('load', 'mid'), lit('load')); }
        put(Cs, [r, 0, zl], L, 50); } } }

  // ---- overlays ----------------------------------------------------------------------------------------------------
  let ov = '';
  if ((o.lever || 0) > 0.01) { const a = o.lever, ld = o.ld || 0, za = zJ - 420, Ko = Ks;
    const A = (p, q, col, w) => { const P1 = Cs.P(p), P2 = Cs.P(q), d = norm([P2[0] - P1[0], P2[1] - P1[1], 0]), nx = -d[1], ny = d[0], hh = 16;
      return `<line x1="${f(P1[0])}" y1="${f(P1[1])}" x2="${f(P2[0] - d[0] * hh)}" y2="${f(P2[1] - d[1] * hh)}" stroke="${col}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round"/>` +
        `<polygon points="${f(P2[0])},${f(P2[1])} ${f(P2[0] - d[0] * hh * 2 + nx * hh)},${f(P2[1] - d[1] * hh * 2 + ny * hh)} ${f(P2[0] - d[0] * hh * 2 - nx * hh)},${f(P2[1] - d[1] * hh * 2 - ny * hh)}" fill="${col}"/>`; };
    const P = Cs.P([0, 0, zT]); ov += `<g opacity="${f(a)}">`;
    // the pivot: a wedge on the mast top
    const w1 = Cs.P([-140, 0, zT - 170]), w2 = Cs.P([140, 0, zT - 170]);
    ov += `<polygon points="${f(P[0])},${f(P[1])} ${f(w1[0])},${f(w1[1])} ${f(w2[0])},${f(w2[1])}" fill="${HI}" stroke="${PAL.ground}" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
    // the two arms and the weights on them
    ov += Ko.line([[CR.cwX0 - 170, 0, za], [r, 0, za]], `stroke="${PAL.line}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-dasharray="14 10"`);
    for (const x of [CR.cwX0 - 170, 0, r]) ov += Ko.line([[x, 0, za - 60], [x, 0, za + 60]], `stroke="${PAL.line}" stroke-width="3" vector-effect="non-scaling-stroke"`);
    ov += A([CR.cwX0 - 170, 0, zJ - 260], [CR.cwX0 - 170, 0, zJ - 260 - 900], HI, 6);
    if (ld > 0.05) ov += A([r, 0, hk - 320], [r, 0, hk - 320 - Math.max(250, 45 * ld)], HI, 6);
    ov += `</g>`; }
  if ((o.wind || 0) > 0.01) { const a = o.wind, dir = (o.windDir || 0) * deg, ux = [Math.cos(dir), Math.sin(dir), 0];
    ov += `<g opacity="${f(a)}">`;
    for (let i = 0; i < 26; i++) { const h = 1500 + ((i * 2731) % 5200), off = ((i * 1913) % 5000) - 2500, ph = ((t * 1300 * (0.8 + (i % 5) * 0.08) + i * 977) % 9000) - 4500;
      const c = add(scl(ux, ph), add(scl([-ux[1], ux[0], 0], off), [0, 0, h])), c2 = add(c, scl(ux, 700));
      ov += K0.line([c, c2], `stroke="${PAL.dim}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-dasharray="80 40"`); }
    ov += `</g>`; }

  items.sort((a, b) => a.d - b.d);
  return items.map(q => q.s).join('') + ov;
}


// ==== C: the whole crane ===============================================================================================
const CAM_C = camera(30, 12), KC = kit(CAM_C);
const viewC = (t, o = {}) => drawCrane(CAM_C, t, o);
// ==== V: from high up ==================================================================================================
const CAM_V = camera(25, 58), KV = kit(CAM_V);
const viewV = (t, o = {}) => drawCrane(CAM_V, t, o);

// ==== G: the load chart ================================================================================================
// A plate, x = radius (cm, 0 .. 60 m), z = tonnes x 400. Two curves (2 and 4 falls), the forbidden zone above, the dot.
const CAM_G = camera(0, 0), KG = kit(CAM_G);
function viewG(t, o = {}) {
  const K = KG, Y = 400, X1 = 6200, Zt = 13 * Y, r = clamp(o.r === undefined ? 2500 : o.r, 300, 6000), f4 = o.f4 === undefined ? 1 : o.f4, ld = lerp(o.ld || 0, 0.97 * capOf(r, 1), clamp(o.oc || 0, 0, 1));
  let s = K.poly([[-700, 0, -900], [X1 + 300, 0, -900], [X1 + 300, 0, Zt + 400], [-700, 0, Zt + 400]], fillFor('lo', 0.8), ST('mid', 1.4));
  const curve = ff => range(300, 6000, 90).map(x => [x, 0, capOf(x, ff) * Y]);
  // the zone above the 4-fall curve: no lifts there
  const c4 = curve(1); s += K.poly(c4.concat([[6000, 0, Zt], [300, 0, Zt]]), 'url(#hatch)', `opacity="${f(0.5 + 0.5 * (o.zone || 0))}"`);
  // grid and axes
  for (let x = 0; x <= 6000; x += 1000) s += K.line([[x, 0, 0], [x, 0, Zt]], ST('deep', 0.8, 0.7)) + `<text x="${f(K.P([x, 0, -350])[0])}" y="${f(K.P([x, 0, -350])[1])}" font-size="230" font-weight="700" fill="${PAL.dim}" text-anchor="middle">${x / 100}</text>`;
  for (let z = 0; z <= 12; z += 2) s += K.line([[0, 0, z * Y], [6000, 0, z * Y]], ST('deep', 0.8, 0.7)) + `<text x="${f(K.P([-120, 0, z * Y - 80])[0])}" y="${f(K.P([-120, 0, z * Y - 80])[1])}" font-size="230" font-weight="700" fill="${PAL.dim}" text-anchor="end">${z}</text>`;
  s += K.line([[0, 0, Zt], [0, 0, 0], [6200, 0, 0]], ST('hi', 2.2));
  s += `<text x="${f(K.P([6100, 0, -650])[0])}" y="${f(K.P([6100, 0, -650])[1])}" font-size="210" font-weight="800" fill="${PAL.line}" text-anchor="end" letter-spacing="10">RADIUS  M</text>`;
  s += `<text x="${f(K.P([60, 0, Zt + 120])[0])}" y="${f(K.P([60, 0, Zt + 120])[1])}" font-size="210" font-weight="800" fill="${PAL.line}" letter-spacing="10">TONNES</text>`;
  s += K.line(curve(0), `fill="none" stroke="${PAL.dim}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-dasharray="16 10"`);
  s += K.line(c4, `fill="none" stroke="${PAL.line}" stroke-width="5" vector-effect="non-scaling-stroke"`);
  // the load moment as a rectangle under the dot (weight x radius = area)
  if ((o.mom || 0) > 0.01) s += K.poly([[0, 0, 0], [r, 0, 0], [r, 0, ld * Y], [0, 0, ld * Y]], HI, `fill-opacity="${f(0.22 * o.mom)}" stroke="${HI}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-opacity="${f(o.mom)}"`);
  // the hook's load at this radius
  if (ld > 0.05) { const p = K.P([r, 0, ld * Y]), ok = ld <= capOf(r, f4 > 0.5) + 0.05;
    s += K.line([[r, 0, 0], [r, 0, ld * Y]], ST('hi', 1.2, 0.7)) + `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${ok ? 110 : 140}" fill="${ok ? HI : PAL.ground}" stroke="${HI}" stroke-width="${ok ? 2 : 6}" vector-effect="non-scaling-stroke"/>`;
    if (!ok) s += `<path d="M${f(p[0] - 70)} ${f(p[1] - 70)}L${f(p[0] + 70)} ${f(p[1] + 70)}M${f(p[0] + 70)} ${f(p[1] - 70)}L${f(p[0] - 70)} ${f(p[1] + 70)}" stroke="${HI}" stroke-width="6" vector-effect="non-scaling-stroke"/>`; }
  return s;
}

const Crane = { CR, capOf, climbOf, drawCrane, viewC, viewV, viewG, KC, KV, KG, CAM_C, CAM_V, CAM_G };
if (typeof module !== 'undefined') module.exports = Crane; else root.Crane = Crane;
})(typeof window !== 'undefined' ? window : globalThis);
